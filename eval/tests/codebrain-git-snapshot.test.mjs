import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,randomUUID} from 'node:crypto';
import {setTimeout as delay} from 'node:timers/promises';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,rmSync,chmodSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {inspectGitSnapshot,snapshotPasses,snapshotOutcome,snapshotMatchesFiles,derivePrHeadInventory,derivePublicPrInventory,acquirePublicPrInventory,assertPrRestInventory} from './codebrain-git-snapshot.mjs';
const HEAD='a'.repeat(40), BASE='b'.repeat(40), MERGE='c'.repeat(40);
function fixture({status='M',path='safe.js',source='const ok = 1;',head=HEAD}={}){
 const calls=[];
 const BLOB=createHash('sha1').update('blob '+Buffer.byteLength(source)+'\0').update(source).digest('hex');
 const git=args=>{
  calls.push(args);
  const cmd=args[0];
  if(cmd==='rev-parse'){
   if(args[1]==='HEAD')return Buffer.from(MERGE+'\n');
   if(args[1]==='HEAD^1')return Buffer.from(BASE+'\n');
   if(args[1]==='HEAD^2')return Buffer.from(head+'\n');
   if(args[1]==='--verify')return Buffer.from(BLOB+'\n');
  }
  if(cmd==='rev-list')return Buffer.from([MERGE,BASE,head].join(' ')+'\n');
  if(cmd==='diff')return Buffer.from(status+'\0'+path+'\0');
  if(cmd==='cat-file'&&args[1]==='-s')return Buffer.from(Buffer.byteLength(source)+'\n');
  if(cmd==='cat-file'&&args[1]==='blob')return Buffer.from(source);
  throw Error('Unexpected git command');
 };
 return {git,calls};
}
test('offline snapshot reuses CodeBrain on local Git blobs without any GitHub API',async()=>{
 const f=fixture();
 const data=await inspectGitSnapshot({repo:'example/repo',number:97,expectedHead:HEAD,expectedMerge:MERGE,expectedBase:BASE,git:f.git,ast:()=>({parsed:true,findings:[]})});
 assert.equal(data.result.checked,1);
 assert.equal(data.result.complete,true);
 assert.equal(data.result.sha,HEAD);
 assert.equal(data.merge,MERGE);
 assert.ok(f.calls.some(x=>x[0]==='diff'));
 assert.ok(f.calls.some(x=>x[0]==='cat-file'));
});
test('offline snapshot without an AST reports incomplete JavaScript coverage',async()=>{
 const f=fixture();
 const {result}=await inspectGitSnapshot({repo:'example/repo',number:97,expectedHead:HEAD,expectedMerge:MERGE,expectedBase:BASE,git:f.git});
 assert.equal(result.checked,0);
 assert.equal(result.complete,false);
 assert.equal(result.rows[0].status,'skipped');
 assert.equal(result.rows[0].reason,'heuristic-only');
 assert.equal(snapshotOutcome(result),'INCOMPLETE');
});
test('snapshot fails closed if the checked-out PR head differs from event',async()=>{
 const f=fixture({head:'e'.repeat(40)});
 await assert.rejects(()=>inspectGitSnapshot({repo:'example/repo',number:97,expectedHead:HEAD,expectedMerge:MERGE,expectedBase:BASE,git:f.git}),/head or base mismatch/);
 assert.ok(!f.calls.some(x=>x[0]==='cat-file'));
});
test('deleted files are visibly skipped, not called checked',async()=>{
 const f=fixture({status:'D'});
 const data=await inspectGitSnapshot({repo:'example/repo',number:97,expectedHead:HEAD,expectedMerge:MERGE,expectedBase:BASE,git:f.git});
 assert.equal(data.result.complete,false);
 assert.equal(data.result.checked,0);
 assert.equal(data.result.rows[0].status,'skipped');
});
test('unsafe filenames stop snapshot parsing before reading blobs',async()=>{
 const f=fixture({path:'../unsafe.js'});
 await assert.rejects(()=>inspectGitSnapshot({repo:'example/repo',number:97,expectedHead:HEAD,expectedMerge:MERGE,expectedBase:BASE,git:f.git}),/Unsupported git diff entry/);
 assert.ok(!f.calls.some(x=>x[0]==='cat-file'));
});

test('snapshot uses AST syntax results and blocks malformed JavaScript',async()=>{
 const f=fixture({path:'broken.mjs',source:'export const broken = ;'});
 let called=0;
 const data=await inspectGitSnapshot({repo:'example/repo',number:97,expectedHead:HEAD,expectedMerge:MERGE,expectedBase:BASE,git:f.git,ast:(file,source)=>{
  called++;
  assert.equal(file,'broken.mjs');
  assert.match(source,/broken/);
  return {parsed:false,findings:[{rule:'AST000',line:1}]};
 }});
 assert.equal(called,1);
 assert.equal(data.result.rows[0].reason,'ast-syntax-error');
 assert.equal(data.result.rows[0].findings[0].kind,'confirmed');
 assert.equal(data.result.blocking,true);
});
test('snapshot AST worker errors cannot be reported as successful checks',async()=>{
 const f=fixture();
 const data=await inspectGitSnapshot({repo:'example/repo',number:97,expectedHead:HEAD,expectedMerge:MERGE,expectedBase:BASE,git:f.git,ast:()=>{throw Error('worker unavailable');}});
 assert.equal(data.result.complete,false);
 assert.equal(data.result.rows[0].status,'error');
});

test('snapshot refuses green status when AST findings exceed the reporting cap',async()=>{
 const f=fixture();
 const data=await inspectGitSnapshot({repo:'example/repo',number:97,expectedHead:HEAD,expectedMerge:MERGE,expectedBase:BASE,git:f.git,ast:()=>({
  parsed:true,findings:Array.from({length:41},(_,i)=>({rule:'AST001',line:i+1}))
 })});
 assert.equal(data.result.rows[0].reason,'findings-truncated');
 assert.equal(data.result.complete,false);
 assert.equal(snapshotPasses(data.result),false);
});
test('snapshot accepts supported clean scans but rejects undisclosed analysis skips',()=>{
 const base={checked:1,blocking:false,complete:true,rows:[{file:'safe.js',status:'checked',reason:'ast',findings:[]}]};
 assert.equal(snapshotPasses(base),true);
 assert.equal(snapshotPasses({...base,complete:false,rows:[...base.rows,{file:'docs/notes.md',status:'skipped',reason:'unsupported-type',findings:[]}]}),true);
 assert.equal(snapshotPasses({...base,rows:[...base.rows,{status:'skipped',reason:'size-or-encoding'}]}),false);
 assert.equal(snapshotPasses({...base,rows:[...base.rows,{status:'error',reason:'fetch-or-analyzer-error'}]}),false);
});

test('snapshot outcome distinguishes full, intentional partial and broken scans',()=>{
 const ok={checked:1,blocking:false,complete:true,rows:[{file:'safe.js',status:'checked',reason:'ast',findings:[]}]};
 assert.equal(snapshotOutcome(ok),'COMPLETE');
 assert.equal(snapshotOutcome({...ok,complete:false,rows:[...ok.rows,{file:'docs/notes.md',status:'skipped',reason:'unsupported-type',findings:[]}]}),'PARTIAL_UNSUPPORTED');
 assert.equal(snapshotOutcome({...ok,complete:false,rows:[...ok.rows,{status:'skipped',reason:'findings-truncated'}]}),'INCOMPLETE');
 assert.equal(snapshotOutcome({...ok,complete:false,rows:[...ok.rows,{status:'error',reason:'fetch-or-analyzer-error'}]}),'INCOMPLETE');
});

test('snapshot result counters, completeness and statuses must agree before passing',()=>{
 const good={checked:1,blocking:false,complete:true,rows:[{file:'safe.js',status:'checked',reason:'ast',findings:[]}]};
 assert.equal(snapshotPasses(good),true);
 assert.equal(snapshotPasses({...good,checked:2}),false);
 assert.equal(snapshotPasses({...good,complete:false}),false);
 assert.equal(snapshotPasses({...good,rows:[...good.rows,{status:'pending',reason:'unknown'}]}),false);
 assert.equal(snapshotPasses({...good,rows:[...good.rows,{file:'docs/notes.md',status:'skipped',reason:'unsupported-type',findings:[]}]}),false);
 assert.equal(snapshotPasses({...good,complete:false,rows:[...good.rows,{file:'docs/notes.md',status:'skipped',reason:'unsupported-type',findings:[]}]}),true);
 assert.equal(snapshotOutcome({...good,checked:2}),'INCOMPLETE');
 assert.equal(snapshotPasses(null),false);
});

test('C27 snapshot reads a supported 64KB JS file rather than silently skipping it',async()=>{
 const f=fixture({path:'large.test.mjs',source:'const x=1;\n'+'// safe data\n'.repeat(5000)});
 const data=await inspectGitSnapshot({repo:'example/repo',number:97,expectedHead:HEAD,expectedMerge:MERGE,expectedBase:BASE,git:f.git,
  ast:()=>({parsed:true,findings:[]})});
 assert.equal(data.result.rows[0].status,'checked');
 assert.equal(data.result.checked,1);
 assert.equal(snapshotOutcome(data.result),'COMPLETE');
});
test('C27 unsupported files are disclosed as partial, while over-limit files still fail closed',async()=>{
 const unsupported=fixture({path:'docs/readme.md'});
 const skipped=await inspectGitSnapshot({repo:'example/repo',number:97,expectedHead:HEAD,expectedMerge:MERGE,expectedBase:BASE,git:unsupported.git});
 assert.equal(skipped.result.rows[0].reason,'unsupported-type');
 assert.equal(snapshotOutcome(skipped.result),'INCOMPLETE');
 const large=fixture({path:'too-large.js',source:'// payload\n'.repeat(7200)});
 const result=await inspectGitSnapshot({repo:'example/repo',number:97,expectedHead:HEAD,expectedMerge:MERGE,expectedBase:BASE,git:large.git});
 assert.equal(result.result.rows[0].reason,'size-or-encoding');
 assert.equal(snapshotPasses(result.result),false);
});

test('C33 falsely claiming a supported source is unsupported cannot pass offline gate',()=>{
 const base={checked:1,blocking:false,complete:false,rows:[
  {file:'safe.mjs',status:'checked',reason:'ast',findings:[]},
  {file:'eval/analyzer.mjs',status:'skipped',reason:'unsupported-type',findings:[]}
 ]};
 assert.equal(snapshotPasses(base),false);
 assert.equal(snapshotOutcome(base),'INCOMPLETE');
 for(const file of ['script.js','check.cjs','data.json','config.yaml','config.yml','tool.py']){
  assert.equal(snapshotPasses({...base,rows:[base.rows[0],{file,status:'skipped',reason:'unsupported-type',findings:[]}]}),false,file);
 }
});
test('C33 genuinely unsupported paths remain transparent partial coverage',()=>{
 const checked={file:'eval/a.js',status:'checked',reason:'ast',findings:[]};
 for(const path of ['docs/README.md','assets/logo.svg']){
  const r={checked:1,blocking:false,complete:false,rows:[
   checked,{file:path,status:'skipped',reason:'unsupported-type',findings:[]}
  ]};
  assert.equal(snapshotPasses(r),true,path);
  assert.equal(snapshotOutcome(r),'PARTIAL_UNSUPPORTED',path);
 }
});
test('C33 malformed or unsafe unsupported paths never certify partial coverage',()=>{
 const checked={file:'safe.js',status:'checked',reason:'ast',findings:[]};
 for(const path of ['../hidden.md','/absolute.md','docs\\hidden.md','',null]){
  const r={checked:1,blocking:false,complete:false,rows:[checked,
   {file:path,status:'skipped',reason:'unsupported-type',findings:[]}]};
  assert.equal(snapshotPasses(r),false,String(path));
 }
});

 test('C34 result integrity rejects duplicate paths and inconsistent findings',()=>{
 const row={file:'safe.js',status:'checked',reason:'ast',findings:[]};
 const good={checked:1,blocking:false,complete:true,rows:[row]};
 assert.equal(snapshotPasses(good),true);
 assert.equal(snapshotPasses({...good,checked:2,rows:[row,{...row}]}),false);
 for(const file of ['', '../unsafe.js',null])assert.equal(snapshotPasses({...good,rows:[{...row,file}]}),false);
 const confirmed={rule:'AST000',line:1,label:'Syntax',kind:'confirmed'};
 const heuristic={...confirmed,rule:'AST001',kind:'heuristic'};
 assert.equal(snapshotPasses({...good,rows:[{...row,findings:[heuristic]}]}),true);
 assert.equal(snapshotPasses({...good,rows:[{...row,findings:[confirmed]}]}),false);
 for(const findings of [null,[null],[{...heuristic,line:0}],[{...heuristic,kind:'unknown'}],Array(41).fill(heuristic)])assert.equal(snapshotPasses({...good,rows:[{...row,findings}]}),false);
 assert.equal(snapshotPasses({...good,complete:false,rows:[row,{file:'docs/a.md',status:'skipped',reason:'unsupported-type',findings:[heuristic]}]}),false);
 });

test('C35 every Git change must have exactly one correctly classified result row',()=>{
 const files=[{filename:'a.js',status:'modified'},{filename:'b.md',status:'added'},{filename:'c.js',status:'removed'}];
 const rows=[{file:'a.js',status:'checked',reason:'ast'},{file:'b.md',status:'skipped',reason:'unsupported-type'},{file:'c.js',status:'skipped',reason:'not-added-or-modified'}];
 assert.equal(snapshotMatchesFiles({rows},files),true);
 assert.equal(snapshotMatchesFiles({rows:[...rows].reverse()},files),true);
 for(const bad of [rows.slice(0,2),[rows[0],rows[0],rows[2]],[...rows,{file:'extra.js'}],[{...rows[0],file:'other.js'},...rows.slice(1)],[{...rows[0],status:'skipped',reason:'not-added-or-modified'},...rows.slice(1)],[...rows.slice(0,2),{...rows[2],status:'checked',reason:'ast'}]])assert.equal(snapshotMatchesFiles({rows:bad},files),false);
 assert.equal(snapshotMatchesFiles({rows},[files[0],files[0],files[2]]),false);
});
test('C35 unsupported Git status and duplicate or invalid UTF8 paths fail before blob reads',async()=>{
 for(const diff of [Buffer.from('T\0safe.js\0'),Buffer.from('M\0safe.js\0M\0safe.js\0'),Buffer.from([77,0,255,0])]){
  const f=fixture();
  await assert.rejects(()=>inspectGitSnapshot({repo:'example/repo',number:97,expectedHead:HEAD,expectedMerge:MERGE,expectedBase:BASE,git:args=>args[0]==='diff'?diff:f.git(args)}),/Unsupported git diff entry|Invalid git diff encoding/);
  assert.ok(!f.calls.some(x=>x[0]==='cat-file'));
 }
});

test('C36 correct blob bytes reach the analyzer, corrupted bytes never do',async()=>{
 for(const source of ['', 'const x=1;', '// Grüße 🌍\n']){
  const f=fixture({source});
  let calls=0;
  const data=await inspectGitSnapshot({repo:'example/repo',number:97,expectedHead:HEAD,expectedMerge:MERGE,expectedBase:BASE,git:f.git,ast:(file,actual)=>{
   calls++;assert.equal(actual,source);return {parsed:true,findings:[]};
  }});
  assert.equal(calls,1);
  assert.equal(snapshotPasses(data.result),true);
 }
 const f=fixture({source:'const x=1;'});
 for(const wrong of ['const x=2;','short']){
  let calls=0;
  const data=await inspectGitSnapshot({repo:'example/repo',number:97,expectedHead:HEAD,expectedMerge:MERGE,expectedBase:BASE,git:args=>args[0]==='cat-file'&&args[1]==='blob'?Buffer.from(wrong):f.git(args),ast:()=>{calls++;return {parsed:true,findings:[]};}});
  assert.equal(calls,0);
  assert.equal(data.result.rows[0].status,'error');
  assert.equal(snapshotPasses(data.result),false);
 }
});

test('snapshot rejects wrong base, missing base and extra merge parents before reading blobs',async()=>{
 for(const [expectedBase,extra] of [['d'.repeat(40),false],[undefined,false],[BASE,true]]){
  const f=fixture();
  await assert.rejects(()=>inspectGitSnapshot({repo:'example/repo',number:97,expectedHead:HEAD,expectedMerge:MERGE,expectedBase,git:args=>args[0]==='rev-list'&&extra?Buffer.from([MERGE,BASE,HEAD,'d'.repeat(40)].join(' ')+'\n'):f.git(args)}),/Invalid snapshot context|Invalid merge parent inventory|head or base mismatch/);
  assert.ok(!f.calls.some(x=>x[0]==='cat-file'));
 }
});
test('snapshot rejects a changed HEAD even after successful analysis',async()=>{
 const f=fixture();let reads=0;
 await assert.rejects(()=>inspectGitSnapshot({repo:'example/repo',number:97,expectedHead:HEAD,expectedMerge:MERGE,expectedBase:BASE,git:args=>args[0]==='rev-parse'&&args[1]==='HEAD'&&++reads===2?Buffer.from('d'.repeat(40)+'\n'):f.git(args)}),/HEAD changed/);
});

test('evidence separates coverage, findings and gate without claiming security',async()=>{
 const {snapshotEvidence}=await import('./codebrain-git-snapshot.mjs');
 const row={file:'a.mjs',status:'checked',reason:'ast',findings:[]};
 const result={number:97,sha:HEAD,checked:1,complete:true,blocking:false,rows:[row]};
 const context={scope:'ENDPOINT_TREE_DIFF',base:BASE,head:HEAD,result};
 const e=snapshotEvidence(context);
 assert.equal(e.coverage,'COMPLETE');
 assert.equal(e.verdict,'NO_CONFIRMED_FINDINGS');
 assert.equal(e.securityCertified,false);
 const confirmed={...row,reason:'ast-syntax-error',findings:[{kind:'confirmed',rule:'AST000',line:1,label:'Syntax'}]};
 const f=snapshotEvidence({...context,result:{...result,blocking:true,rows:[confirmed]}});
 assert.equal(f.coverage,'COMPLETE');assert.equal(f.verdict,'CONFIRMED_FINDINGS');assert.equal(f.gate,'INCOMPLETE');
 const partial=snapshotEvidence({...context,result:{...result,complete:false,rows:[row,{file:'notes.md',status:'skipped',reason:'unsupported-type',findings:[]}]}});
 assert.equal(partial.coverage,'PARTIAL_UNSUPPORTED');assert.equal(partial.counts.unsupported,1);
 assert.deepEqual(partial.excluded,{documentation:1,otherUnsupported:0});
 const mixed=snapshotEvidence({...context,result:{...result,complete:false,rows:[row,{file:'notes.md',status:'skipped',reason:'unsupported-type',findings:[]},{file:'script.sh',status:'skipped',reason:'unsupported-type',findings:[]}]}});
 assert.deepEqual(mixed.excluded,{documentation:1,otherUnsupported:1});
 assert.equal(mixed.counts.unsupported,2);assert.equal(mixed.coverage,'PARTIAL_UNSUPPORTED');assert.equal(mixed.securityCertified,false);
 const incomplete=snapshotEvidence({...context,result:{...result,complete:false,rows:[row,{file:'b.js',status:'error',reason:'fetch-or-analyzer-error',findings:[]}]}});
 assert.equal(incomplete.verdict,'INCOMPLETE');
 for(const bad of [{...context,head:BASE},{...context,result:{...result,checked:2}},{...context,result:{...result,rows:[row,row]}},{...context,scope:'SYNTHETIC_MERGE_DIFF'}])assert.throws(()=>snapshotEvidence(bad));
});

test('snapshot reports zero eligible files separately without passing the gate',async()=>{
 const {snapshotEvidence,snapshotCompletionNote}=await import('./codebrain-git-snapshot.mjs');
 const docs={file:'notes.md',status:'skipped',reason:'unsupported-type',findings:[]};
 const deleted={file:'old.mjs',status:'skipped',reason:'not-added-or-modified',findings:[]};
 const error={file:'broken.mjs',status:'error',reason:'parser-run-failed',findings:[]};
 const checked={file:'ok.mjs',status:'checked',reason:'ast',findings:[]};
 const make=(rows,count=0)=>snapshotEvidence({scope:'ENDPOINT_TREE_DIFF',base:BASE,head:HEAD,
  result:{number:97,sha:HEAD,checked:count,complete:false,blocking:false,rows}});
 for(const rows of [[docs],[deleted],[docs,deleted]]){
  const e=make(rows);
  assert.match(snapshotCompletionNote(e),/0 prüfbare Dateien/);
  assert.equal(e.schema,'neryx.scan-evidence.v1');
  assert.equal(e.coverage,'INCOMPLETE');
  assert.equal(e.gate,'INCOMPLETE');
  assert.equal(e.verdict,'INCOMPLETE');
  assert.equal(e.securityCertified,false);
 }
 for(const rows of [[error],[docs,error]])assert.equal(snapshotCompletionNote(make(rows)),'');
 assert.equal(snapshotCompletionNote(make([docs,checked],1)),'');
});

test('snapshot rejects missing or different merge identities before reading parents or blobs',async()=>{
 for(const expectedMerge of [undefined,'invalid','d'.repeat(40)]){
  const f=fixture();
  await assert.rejects(()=>inspectGitSnapshot({repo:'example/repo',number:97,expectedHead:HEAD,expectedBase:BASE,expectedMerge,git:f.git}),
   expectedMerge?.length===40?/merge snapshot identity mismatch/:/Invalid snapshot context/);
  assert.deepEqual(f.calls,expectedMerge?.length===40?[['rev-parse','HEAD']]:[]);
 }
});

function inventoryHistory(t){
 const cwd=mkdtempSync(join(tmpdir(),'neryx-inventory-'));
 t.after(()=>rmSync(cwd,{recursive:true,force:true}));
 const git=(args,maxBuffer=131072)=>execFileSync('git',['--no-replace-objects',...args],{cwd,maxBuffer,timeout:8000,
  stdio:['ignore','pipe','pipe'],env:{PATH:process.env.PATH||'/usr/bin:/bin',GIT_CONFIG_NOSYSTEM:'1',
  GIT_CONFIG_GLOBAL:'/dev/null',GIT_NO_LAZY_FETCH:'1',LANG:'C.UTF-8'}});
 const id=ref=>git(['rev-parse',ref]).toString().trim();
 const write=(path,data)=>writeFileSync(join(cwd,path),data);
 const commit=message=>{git(['add','-A']);git(['-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','-qm',message]);};
 git(['init','-q','--initial-branch=main']);
 return {cwd,git,id,write,commit};
}
const inventoryRejected={message:'PR REST inventory cannot be corroborated'};
const prMetadata=(base,head,count)=>({state:'open',base:{ref:'main',sha:base},head:{sha:head},changed_files:count});
test('real Git independently corroborates the merge-base to PR-head REST inventory',async t=>{
 const {cwd,git,id,write,commit}=inventoryHistory(t);
 write('modified.txt','before\n');write('removed.txt','old\n');commit('ancestor');
 const ancestor=id('HEAD');
 git(['branch','topic']);
 write('base-only.txt','not in PR\n');commit('base diverges');
 const base=id('HEAD');
 git(['switch','-q','topic']);
 write('modified.txt','after\n');write('added.txt','new\n');rmSync(join(cwd,'removed.txt'));commit('head diverges');
 const head=id('HEAD');
 const metadata=prMetadata(base,head,3);
 const adds={filename:'added.txt',status:'added',sha:id(head+':added.txt')};
 const mod={filename:'modified.txt',status:'modified',sha:id(head+':modified.txt')};
 const del={filename:'removed.txt',status:'removed',sha:id(ancestor+':removed.txt')};
 const rows=[mod,del,adds]; // REST order is unrelated to Git order.
 const expected=derivePrHeadInventory({base,head,git});
 const fail=inventoryRejected;
 await t.test('diverged base is excluded, additions/modifications/deletions agree',()=>{
  assert.equal(expected.mergeBase,ancestor);
  assert.notEqual(expected.mergeBase,base);
  assert.deepEqual(expected.files.map(row=>row.filename),['added.txt','modified.txt','removed.txt']);
  assert.equal(assertPrRestInventory({expected,metadata,files:rows}),'MATCHED');
 });
 const conditional=[
  ['omitted path despite self-consistent count',{metadata:{...metadata,changed_files:2},files:[mod,adds]}],
  ['wrong path at the correct count',{files:[mod,del,{...adds,filename:'unrelated.txt'}]}],
  ['duplicate path at the correct count',{files:[mod,del,mod]}],
  ['wrong status at the correct path',{files:[{...mod,status:'removed'},del,adds]}],
  ['wrong blob at the correct path',{files:[{...mod,sha:adds.sha},del,adds]}],
  ['wrong earlier blob for a deleted path',{files:[mod,{...del,sha:adds.sha},adds]}],
  ['missing earlier blob for a deleted path',{files:[mod,{...del,sha:undefined},adds]}],
  ['rename metadata is not the same Diff scope',{files:[mod,del,{...adds,status:'renamed',previous_filename:'removed.txt'}]}],
  ['stale base metadata',{metadata:{...metadata,base:{ref:'main',sha:ancestor}}}],
  ['stale head metadata',{metadata:{...metadata,head:{sha:ancestor}}}]
 ];
 for(const [name,change] of conditional)await t.test(name,()=>{
  assert.throws(()=>assertPrRestInventory({expected,metadata,files:rows,...change}),fail);
 });
 await t.test('incomplete ancestry is not an authoritative inventory',()=>{
  const shallow=mkdtempSync(join(tmpdir(),'neryx-shallow-'));
  t.after(()=>rmSync(shallow,{recursive:true,force:true}));
  // Local file transport creates an actual shallow boundary without network.
  git(['clone','-q','--depth=1','--no-tags','file://'+cwd,shallow]);
  const shallowGit=args=>git(['-C',shallow,...args]);
  assert.equal(shallowGit(['rev-parse','--is-shallow-repository']).toString().trim(),'true');
  assert.throws(()=>derivePrHeadInventory({base,head,git:shallowGit}),fail);
 });
});

test('R-05/R-09 distinguish an empty inventory from a failure without passing the run',t=>{
 const {git,id,write,commit}=inventoryHistory(t);
 write('original.txt','content\n');commit('anchor');
 const base=id('HEAD');
 git(['-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','--allow-empty','-qm','same tree']);
 const head=id('HEAD');
 const metadata=prMetadata(base,head,0), expected=derivePrHeadInventory({base,head,git});
 assert.notEqual(head,base);
 assert.equal(assertPrRestInventory({expected,metadata,files:[]}),'VALID_EMPTY');
 for(const files of [undefined,null,{}])assert.throws(()=>assertPrRestInventory({expected,metadata,files}),inventoryRejected);
 assert.throws(()=>derivePrHeadInventory({base,head:'f'.repeat(40),git}),inventoryRejected);
 assert.equal(snapshotOutcome({checked:0,blocking:false,complete:true,rows:[]}),'INCOMPLETE');
});

test('R-09 normalizes only unambiguous exact-content renames',async t=>{
 const {cwd,git,id,write,commit}=inventoryHistory(t);
 write('old name.txt','unique\n');
 write('same-a.txt','duplicate\n');
 write('same-b.txt','duplicate\n');
 write('modified-old.txt','original bytes\n');
 write('retained.txt','copy source\n');
 commit('anchor');
 const base=id('HEAD');
 git(['mv','old name.txt','new:name.txt']);commit('one exact rename');
 const exact=id('HEAD'), expected=derivePrHeadInventory({base,head:exact,git});
 const renamed={filename:'new:name.txt',previous_filename:'old name.txt',status:'renamed',sha:id(exact+':new:name.txt')};
 await t.test('space and colon paths match an exact rename',()=>{
  assert.equal(assertPrRestInventory({expected,metadata:prMetadata(base,exact,1),files:[renamed]}),'MATCHED');
 });
 await t.test('incorrect or repeated rename does not consume independent paths',()=>{
  for(const rows of [[{...renamed,previous_filename:'retained.txt'}],[{...renamed,sha:'a'.repeat(40)}],[renamed,renamed]]){
   assert.throws(()=>assertPrRestInventory({expected,metadata:prMetadata(base,exact,rows.length),files:rows}),inventoryRejected);
  }
 });
 rmSync(join(cwd,'modified-old.txt'));write('modified-new.txt','replacement bytes\n');commit('changed-content move');
 const modified=id('HEAD');
 await t.test('rename with changed content remains uncorroborated',()=>{
  const other={filename:'modified-new.txt',previous_filename:'modified-old.txt',status:'renamed',sha:id(modified+':modified-new.txt')};
  assert.throws(()=>assertPrRestInventory({expected:derivePrHeadInventory({base,head:modified,git}),
   metadata:prMetadata(base,modified,2),files:[renamed,other]}),inventoryRejected);
 });
 git(['switch','-q','--detach',base]);
 git(['mv','same-a.txt','target-a.txt']);git(['mv','same-b.txt','target-b.txt']);commit('indistinguishable moves');
 const ambiguous=id('HEAD'), dups=['a','b'].map(s=>({filename:'target-'+s+'.txt',previous_filename:'same-'+s+'.txt',status:'renamed',sha:id(ambiguous+':target-'+s+'.txt')}));
 await t.test('ambiguous identical sources remain uncorroborated',()=>{
  assert.throws(()=>assertPrRestInventory({expected:derivePrHeadInventory({base,head:ambiguous,git}),metadata:prMetadata(base,ambiguous,2),files:dups}),inventoryRejected);
 });
 git(['switch','-q','--detach',base]);
 write('copy.txt','copy source\n');commit('copy bytes');
 const copy=id('HEAD');
 await t.test('source of a copy cannot be inferred from endpoint trees',()=>{
  assert.throws(()=>assertPrRestInventory({expected:derivePrHeadInventory({base,head:copy,git}),metadata:prMetadata(base,copy,1),
   files:[{filename:'copy.txt',previous_filename:'retained.txt',status:'copied',sha:id(copy+':copy.txt')}]}),inventoryRejected);
 });
});

test('R-09 classifies true Git graph, mode and path boundaries',async t=>{
 const anchored=t=>{
  const f=inventoryHistory(t);
  f.write('mode.txt','mode only\n');f.commit('anchor');
  return {...f,base:f.id('HEAD')};
 };
 await t.test('regular executable-bit change binds the same blob at both ends',t=>{
  const {cwd,git,id,base}=anchored(t);
  chmodSync(join(cwd,'mode.txt'),0o755);
  git(['update-index','--chmod=+x','mode.txt']);
  git(['-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','-qm','mode only']);
  const head=id('HEAD'), sha=id(head+':mode.txt');
  assert.deepEqual(derivePrHeadInventory({base,head,git}).files,[{filename:'mode.txt',status:'modified',sha,beforeSha:sha,beforeMode:'100644',mode:'100755'}]);
 });
 await t.test('gitlink is not regular parser input',t=>{
  const {git,id,base}=anchored(t);
  git(['update-index','--add','--cacheinfo','160000,'+base+',module']);
  git(['-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','-qm','gitlink']);
  assert.throws(()=>derivePrHeadInventory({base,head:id('HEAD'),git}),inventoryRejected);
 });
 await t.test('control characters in a path are rejected',t=>{
  const {git,id,write,commit,base}=anchored(t);
  write('two\nlines.txt','harmless data\n');commit('unusual path');
  assert.throws(()=>derivePrHeadInventory({base,head:id('HEAD'),git}),inventoryRejected);
 });
 await t.test('two genuine merge bases fail closed',t=>{
  const {git,id,base}=anchored(t);
  const tree=id(base+'^{tree}');
  const node=parents=>git(['-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit-tree',tree,
   ...parents.flatMap(p=>['-p',p]),'-m','node '+parents.join(' ')]).toString().trim();
  const a=node([base]);
  const b=git(['-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit-tree',tree,'-p',base,'-m','different node']).toString().trim();
  const left=node([a,b]),right=node([b,a]);
  assert.equal(git(['merge-base','--all',left,right]).toString().trim().split('\n').length,2);
  assert.throws(()=>derivePrHeadInventory({base:left,head:right,git}),inventoryRejected);
 });
});

test('R-09 keeps separate limits for Git transitions and normalized REST rows',async t=>{
 for(const count of [30,31])await t.test(count+' exact renames',t=>{
  const {git,id,write,commit}=inventoryHistory(t);
  const names=Array.from({length:count},(_,i)=>'unique-'+i+'.txt');
  for(const name of names)write(name,name+' bytes\n');
  commit('sources');
  const base=id('HEAD');
  for(const name of names)git(['mv',name,'new-'+name]);
  commit('rename sources');
  const head=id('HEAD');
  if(count===31){
   assert.throws(()=>derivePrHeadInventory({base,head,git}),inventoryRejected);
   return;
  }
  const expected=derivePrHeadInventory({base,head,git});
  assert.equal(expected.files.length,60);
  const files=names.map(name=>({filename:'new-'+name,previous_filename:name,status:'renamed',sha:id(head+':new-'+name)}));
  assert.equal(assertPrRestInventory({expected,metadata:prMetadata(base,head,30),files}),'MATCHED');
  assert.throws(()=>assertPrRestInventory({expected,metadata:prMetadata(base,head,31),files:[...files,files[0]]}),inventoryRejected);
  assert.throws(()=>assertPrRestInventory({expected,metadata:prMetadata(base,head,29),files:files.slice(1)}),inventoryRejected);
 });
});

test('R-09 shallow candidate mirror can prove only an observed base ancestry',t=>{
 const {cwd,git,id,write,commit}=inventoryHistory(t);
 write('ancestor.txt','grandparent\n');commit('grandparent');
 const grandparent=id('HEAD');
 write('base.txt','unchanged\n');commit('base');
 const base=id('HEAD');
 write('head.txt','changed\n');commit('head');
 const head=id('HEAD');
 const shallow=mkdtempSync(join(tmpdir(),'neryx-shallow-ancestor-'));
 t.after(()=>rmSync(shallow,{recursive:true,force:true}));
 git(['clone','-q','--bare','--depth=2','--no-tags','file://'+cwd,shallow]);
 const mirror=args=>git(['--git-dir='+shallow,...args]);
 assert.equal(mirror(['rev-parse','--is-shallow-repository']).toString().trim(),'true');
 const expected=derivePublicPrInventory({directory:shallow,base,head});
 assert.equal(expected.mergeBase,base);
 assert.equal(expected.files[0].filename,'head.txt');
 assert.throws(()=>derivePrHeadInventory({base:grandparent,head,git:mirror,ancestorOnly:true}),inventoryRejected);
 assert.throws(()=>derivePrHeadInventory({base:head,head:base,git:mirror,ancestorOnly:true}),inventoryRejected);
});

const docker=(args,timeout=5000)=>execFileSync('/usr/bin/docker',args,{
 timeout,killSignal:'SIGKILL',maxBuffer:16384,encoding:'utf8',stdio:['ignore','pipe','pipe'],
 env:{PATH:'/usr/bin:/bin',LANG:'C.UTF-8'}
});
const runLimitedDocker=async({image,entrypoint,args,memory='64m',scratch='2m',network='none'},check)=>{
 const name='neryx-r13-'+randomUUID();
 try{
  const id=docker(['create','--name',name,'--pull','never','--platform','linux/amd64','--init','--ipc','none',
   '--network',network,'--read-only','--cap-drop','ALL','--security-opt','no-new-privileges:true','--user','65534:65534',
   '--memory',memory,'--memory-swap',memory,'--cpus','0.5','--pids-limit','16',
   '--tmpfs','/scratch:rw,noexec,nosuid,nodev,size='+scratch+',uid=65534,gid=65534,mode=0700',
   // Docker may retain its default POSIX message-queue mount with IPC none.
   '--tmpfs','/dev/mqueue:ro,noexec,nosuid,nodev,size=4k,mode=0555',
   '--env','HOME=/scratch','--env','TMPDIR=/scratch','--env','XDG_CACHE_HOME=/scratch/cache',
   '--entrypoint',entrypoint,image,...args]).trim();
  assert.match(id,/^[a-f0-9]{64}$/);
  await check(id);
 }finally{
  let removed,remaining;
  try{removed=docker(['rm','-f',name],10000);}catch{}
  try{remaining=docker(['ps','-aq','--filter','name=^/'+name+'$'],10000);}catch{}
  assert.equal(typeof removed,'string','forced cleanup must succeed');
  assert.equal(remaining?.trim(),'','cleanup verification must find no container');
 }
};

test('R-13 real Docker Git storage boundary',{skip:process.env.CODEBRAIN_DOCKER_STORAGE_PROBE!=='1',timeout:45000},async t=>{
 // Same already-pulled image as the snapshot. No GitHub network, host mounts or dependency install.
 const image='node@sha256:12f54cafa58d0e96554ae05871e29663ff7241836377dc9a7916449b8adb062c';
 const run=(source,check)=>runLimitedDocker({image,entrypoint:'/usr/local/bin/node',args:['-e',source]},check);
 await t.test('kernel refuses cumulative writes outside and beyond the assigned storage',async()=>{
  const source=`
const fs=require('node:fs'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const root='/scratch', mount=fs.statfsSync(root);
assert.equal(mount.type,0x01021994);
assert.equal(mount.bsize*mount.blocks,2*1024*1024);
const cgroup=name=>fs.readFileSync('/sys/fs/cgroup/'+name,'utf8').trim();
assert.equal(cgroup('memory.max'),'67108864');
assert.equal(cgroup('memory.swap.max'),'0');
assert.equal(cgroup('pids.max'),'16');
const [quota,period]=cgroup('cpu.max').split(/ +/).map(Number);
assert.equal(quota/period,0.5);
for(const parent of ['/','/tmp','/var/tmp','/etc','/dev','/dev/shm','/dev/mqueue','/run','/proc','/sys']){
 const path=(parent==='/'?'':parent)+'/neryx-storage-probe';
 assert.throws(()=>fs.writeFileSync(path,'',{flag:'wx'}),err=>['EACCES','EROFS','ENOENT','EPERM','ENXIO'].includes(err.code),path);
}
for(const path of ['/etc/hosts','/etc/hostname','/etc/resolv.conf']){
 assert.throws(()=>fs.accessSync(path,fs.constants.W_OK),err=>['EACCES','EROFS','ENOENT','EPERM'].includes(err.code),path);
}
const gitAvailable=fs.existsSync('/usr/bin/git');
if(gitAvailable)execFileSync('/usr/bin/git',['init','--bare','--template=','-q',root+'/repo'],{
 timeout:1500,maxBuffer:4096,stdio:['ignore','pipe','pipe'],
 env:{PATH:'/usr/bin:/bin',HOME:root,TMPDIR:root,GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:'/dev/null'}
});
const half=Buffer.alloc(1280*1024,65);
fs.writeFileSync(root+'/first',half);
assert.throws(()=>fs.writeFileSync(root+'/second',half),{code:'ENOSPC'});
assert.equal(fs.statSync(root+'/first').size,half.length);
process.stdout.write(JSON.stringify({tmpfsBytes:mount.bsize*mount.blocks,enospc:true,gitAvailable}));
`;
  await run(source,id=>{
   const cfg=JSON.parse(docker(['inspect','--format','{{json .HostConfig}}',id]));
   const mounts=JSON.parse(docker(['inspect','--format','{{json .Mounts}}',id]));
   assert.equal(cfg.ReadonlyRootfs,true);
   assert.equal(cfg.IpcMode,'none');
   assert.equal(cfg.NetworkMode,'none');
   assert.deepEqual(Object.keys(cfg.Tmpfs).sort(),['/dev/mqueue','/scratch']);
   assert.ok(cfg.Tmpfs['/scratch'].split(',').includes('rw'));
   assert.ok(cfg.Tmpfs['/dev/mqueue'].split(',').includes('ro'));
   assert.ok(mounts.every(mount=>mount.Type==='tmpfs'&&
    (mount.Destination==='/scratch'||(mount.Destination==='/dev/mqueue'&&!mount.RW))));
   const result=JSON.parse(docker(['start','-a',id]));
   assert.equal(result.tmpfsBytes,2*1024*1024);
   assert.equal(result.enospc,true);
   assert.equal(typeof result.gitAvailable,'boolean');
   console.log('NERYX_R13_TMPFS '+JSON.stringify(result));
  });
 });
 await t.test('memory cgroup rejects a bounded over-allocation',async()=>{
  const source="const blocks=[];for(let i=0;i<32;i++)blocks.push(Buffer.alloc(4*1024*1024,7));process.exit(0);";
  await run(source,async id=>{
   docker(['start',id]);
   assert.equal(docker(['wait',id]).trim(),'137');
   // Exit status alone is not OOM evidence. Allow a short delay for the
   // daemon to record the kill, without starting another container.
   const deadline=performance.now()+1500;
   let killed=false;
   do {
    const left=Math.max(1,Math.ceil(deadline-performance.now()));
    killed=docker(['inspect','--format','{{.State.OOMKilled}}',id],left).trim()==='true';
    if(!killed&&performance.now()<deadline)await delay(60);
   } while(!killed&&performance.now()<deadline);
   assert.equal(killed,true,'daemon did not confirm an OOM kill');
   console.log('NERYX_R13_CGROUP_OOM_CONFIRMED');
  });
 });
 await t.test('timed-out client is followed by daemon cleanup of a running parent and child',async()=>{
  const source="const p=require('node:child_process').spawn('/bin/sleep',['30'],{stdio:'ignore'});p.once('spawn',()=>console.log('child-ready'));setInterval(()=>{},1000);";
  await run(source,async id=>{
   docker(['start',id]);
   let ready=false;
   for(let i=0;i<20&&!ready;i++){
    ready=docker(['logs',id]).trim()==='child-ready';
    if(!ready)await delay(50);
   }
   assert.equal(ready,true);
   assert.throws(()=>docker(['wait',id],400),{code:'ETIMEDOUT'});
   assert.equal(docker(['inspect','--format','{{.State.Running}}',id]).trim(),'true');
  });
  console.log('NERYX_R13_TIMED_OUT_CONTAINER_REMOVED_AND_ABSENT');
 });
});

test('R-13 real bounded Docker Git acquisition',{skip:process.env.CODEBRAIN_DOCKER_GIT_PROBE!=='1',timeout:85000},async t=>{
 // Official linux/amd64 image, pinned to the registry manifest.
 const image='buildpack-deps@sha256:7f1df9258f51f0379175ec1c069f66b5b93b4b86c8a2e796a084cfc689262160';
 const run=(script,check,limits)=>runLimitedDocker({image,entrypoint:'/bin/bash',args:['-c',script],...limits},check);
 const setup=`
set -euo pipefail
export LANG=C PATH=/usr/bin:/bin GIT_CONFIG_NOSYSTEM=1 GIT_CONFIG_GLOBAL=/dev/null GIT_TERMINAL_PROMPT=0 GIT_NO_LAZY_FETCH=1
for path in / /tmp /var/tmp /etc /dev /dev/shm /dev/mqueue /run; do
  if [[ -w "$path" ]]; then echo "unexpected writable path: $path" >&2; exit 21; fi
done
[[ -w /scratch ]] && [[ "$(stat -f -c %T /scratch)" == tmpfs ]]
git init -q --bare --template= /scratch/objects.git
`;
 await t.test('fixed historical objects prove ancestry in the same hard-capped Git store',async()=>{
  const script=setup+`
base=8521b8f3a2cd466e236f827446e18e111face056
head=46493f2a2fb5c562532f9ee4fa62104de35e8a70
[[ "$(cat /sys/fs/cgroup/memory.max)" == 134217728 ]]
[[ "$(cat /sys/fs/cgroup/memory.swap.max)" == 0 ]]
[[ "$(cat /sys/fs/cgroup/pids.max)" == 16 ]]
read -r quota period </sys/fs/cgroup/cpu.max
[[ "$quota" =~ ^[0-9]+$ && "$period" =~ ^[0-9]+$ ]]
(( quota * 2 == period ))
SECONDS=0
for depth in 64 128; do
  left=$((30-SECONDS))
  (( left >= 1 )) || exit 22
  timeout --kill-after=3s "$left" git -C /scratch/objects.git -c fetch.fsckObjects=true -c http.followRedirects=false \\
    -c protocol.allow=never -c protocol.https.allow=always fetch -q --no-tags --no-recurse-submodules \\
    --no-write-fetch-head --depth="$depth" --filter=blob:none https://github.com/y6bkfhyp4d-star/Mein-lernbot.git "$base" "$head"
  printf 'NERYX_R13_GIT_STAGE depth=%s finalKiB=%s elapsedSeconds=%s\\n' "$depth" "$(du -sk /scratch/objects.git | cut -f1)" "$SECONDS"
  if git -C /scratch/objects.git --no-replace-objects merge-base --is-ancestor "$base" "$head"; then
    count="$(git -C /scratch/objects.git --no-replace-objects diff --raw --no-renames --no-textconv --no-ext-diff "$base" "$head" -- | wc -l)"
    [[ "$count" == 30 ]]
    printf 'NERYX_R13_GIT_PROVED depth=%s paths=%s\\n' "$depth" "$count"
    exit 0
  fi
done
echo 'NERYX_R13_GIT_INCONCLUSIVE - ancestry not proved within one budget' >&2
exit 23
`;
  await run(script,id=>{
   const cfg=JSON.parse(docker(['inspect','--format','{{json .HostConfig}}',id]));
   const mounts=JSON.parse(docker(['inspect','--format','{{json .Mounts}}',id]));
   assert.equal(cfg.ReadonlyRootfs,true);
   assert.equal(cfg.IpcMode,'none');
   assert.deepEqual(Object.keys(cfg.Tmpfs).sort(),['/dev/mqueue','/scratch']);
   assert.ok(cfg.Tmpfs['/dev/mqueue'].split(',').includes('ro'));
   assert.ok(cfg.Tmpfs['/scratch'].split(',').includes('size=64m'));
   assert.ok(mounts.every(mount=>mount.Type==='tmpfs'&&
    (mount.Destination==='/scratch'||(mount.Destination==='/dev/mqueue'&&!mount.RW))));
   const output=docker(['start','-a',id],35000);
   assert.match(output,/NERYX_R13_GIT_STAGE depth=64 /);
   assert.match(output,/NERYX_R13_GIT_PROVED depth=(64|128) paths=30/);
   console.log(output.trim());
  },{memory:'128m',scratch:'64m',network:'bridge'});
 });
 await t.test('real Git rejects a loose object beyond its small tmpfs quota',async()=>{
  await run(setup+`
if output="$(dd if=/dev/urandom bs=64K count=48 status=none | git -C /scratch/objects.git hash-object -w --stdin 2>&1)"; then
  echo 'unexpected successful oversized Git object' >&2
  exit 24
fi
case "$output" in
  *"No space left on device"*) echo NERYX_R13_GIT_OBJECT_ENOSPC ;;
  *) printf 'unexpected Git error: %s\\n' "$output" >&2; exit 25 ;;
esac
`,id=>{
   const output=docker(['start','-a',id]);
   assert.equal(output.trim(),'NERYX_R13_GIT_OBJECT_ENOSPC');
   console.log(output.trim());
  },{});
 });
});

test('container inventory frame refuses bad output and unverified cleanup',async t=>{
 const repo='y6bkfhyp4d-star/Mein-lernbot', base='b'.repeat(40),head='a'.repeat(40),sha='c'.repeat(40);
 const raw=Buffer.from(':100644 100755 '+sha+' '+sha+' M\0actual.txt\0');
 const frame=(body=raw,ids=[base,head],size=body.length)=>Buffer.concat([Buffer.from(
  ['NERYX-GIT-1',...ids,String(size),''].join('\0')),body]);
 for(const [name,wire,failed,expected] of [
  ['verified frame and cleanup',frame(),null,true],
  ['foreign head',frame(raw,[base,sha]),null,false],
  ['truncated payload',frame(raw,[base,head],raw.length+1),null,false],
  ['trailing non-inventory bytes',frame(Buffer.concat([raw,Buffer.from('noise')])),null,false],
  ['oversized daemon output',Buffer.alloc(131073),null,false],
  ['invalid UTF-8 bytes',frame(Buffer.concat([raw.subarray(0,-1),Buffer.from([255,0])])),null,false],
  ['failed fetch',frame(),'run',false],
  ['failed removal',frame(),'rm',false],
  ['leftover container',frame(),'leftover',false]
 ])await t.test(name,()=>{
  const seen=[];
  const acquire=()=>acquirePublicPrInventory({repo,base,head,invoke:(args,timeout,maxBytes)=>{
   seen.push(args[0]);
   if(args[0]===failed)throw Error('fixture aborted');
   if(args[0]==='run'){
    assert.equal(timeout,35000);assert.equal(maxBytes,131072);
    for(const flag of ['--read-only','--init','--log-driver','--pids-limit','--memory-swap'])assert.ok(args.includes(flag));
    for(const flag of ['--privileged','--mount','--volume','-v'])assert.ok(!args.includes(flag));
    assert.deepEqual(args.slice(-4),[base,head,'https://github.com/'+repo+'.git','130000']);
    return wire;
   }
   assert.equal(timeout,10000);assert.equal(maxBytes,4096);
   return Buffer.from(failed==='leftover'&&args[0]==='ps'?'id\n':'');
  }});
  if(expected)assert.deepEqual(acquire().files,[{filename:'actual.txt',status:'modified',sha,beforeSha:sha,beforeMode:'100644',mode:'100755'}]);
  else assert.throws(acquire,inventoryRejected);
  assert.deepEqual(seen,['run','rm','ps']);
 });
});

test('R-05 valid empty merge diff has evidence but cannot pass the gate',async t=>{
 const {snapshotEvidence,snapshotCompletionNote}=await import('./codebrain-git-snapshot.mjs');
 const {git,id,write,commit}=inventoryHistory(t);
 write('original.txt','content\n');commit('anchor');
 const base=id('HEAD');
 git(['-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','--allow-empty','-qm','same tree head']);
 const head=id('HEAD');
 const merge=git(['-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit-tree',id('HEAD^{tree}'),'-p',base,'-p',head,'-m','synthetic merge']).toString('utf8').trim();
 git(['checkout','-q','--detach',merge]);
 const seen=[];
 const context={repo:'example/repo',number:97,expectedHead:head,expectedMerge:merge,expectedBase:base,ast:()=>assert.fail('parser must not run')};
 const data=await inspectGitSnapshot({...context,git:args=>{seen.push(args[0]);return git(args);}});
 assert.deepEqual(seen,['rev-parse','rev-list','diff','rev-parse']);
 const e=snapshotEvidence({scope:'SYNTHETIC_MERGE_DIFF',...data});
 assert.equal(e.counts.inventory,0);
 assert.equal(e.coverage,'INCOMPLETE');
 assert.equal(e.gate,'INCOMPLETE');
 assert.equal(e.verdict,'INCOMPLETE');
 assert.equal(e.securityCertified,false);
 assert.match(snapshotCompletionNote(e),/Gültig leeres Inventar/);
 for(const replacement of [null,Buffer.from([0])])await assert.rejects(()=>inspectGitSnapshot({...context,git:args=>{
  if(args[0]!=='diff')return git(args);
  if(replacement)return replacement;
  throw Error('diff failed');
 }}),/diff failed|Invalid git diff entries/);
 assert.throws(()=>snapshotEvidence({scope:'SYNTHETIC_MERGE_DIFF',...data,result:{...data.result,complete:true}}),/Inconsistent/);
});

test('R-10 accepts file-level YAML findings, not missing locations on arbitrary evidence',async()=>{
 const {snapshotEvidence}=await import('./codebrain-git-snapshot.mjs');
 const make=rule=>({scope:'ENDPOINT_TREE_DIFF',base:BASE,head:HEAD,result:{
  number:97,sha:HEAD,checked:1,complete:true,blocking:true,rows:[
   {file:'bad.yaml',status:'checked',reason:'yaml-ast-parse',findings:[{kind:'confirmed',rule,line:null,label:'fixture'}]}
  ]
 }});
 assert.equal(snapshotEvidence(make('YAML000')).verdict,'CONFIRMED_FINDINGS');
 assert.equal(snapshotEvidence(make('YAML000')).gate,'INCOMPLETE');
 assert.throws(()=>snapshotEvidence(make('AST000')),/Invalid evidence finding/);
});

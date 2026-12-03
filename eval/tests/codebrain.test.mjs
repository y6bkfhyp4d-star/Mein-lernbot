import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync,realpathSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const blobHash=content=>createHash('sha1').update('blob '+Buffer.byteLength(content)+'\0').update(content).digest('hex');
import {inspect,render,parserEnv,runParser} from '../../.github/scripts/neryx-codebrain.mjs';

const SHA='a'.repeat(40);
function mock(files,contents={},changed=files.length){
 const blobs=new Map();
 files=files.map(f=>{
  const content=contents[f.sha]??'const value = 1;';
  const sha=blobHash(content);
  blobs.set(sha,content);
  return {...f,sha};
 });
 const pr={state:'open',base:{ref:'main'},head:{sha:SHA},changed_files:changed};
 const request=async url=>{
  let data;
  if(url.endsWith('/pulls/94'))data=pr;
  else if(url.includes('/files?'))data=files;
  else if(url.includes('/git/blobs/')){
   const content=blobs.get(url.split('/').at(-1));
   if(content===undefined)throw Error('unexpected blob');
   data={encoding:'base64',size:Buffer.byteLength(content),content:Buffer.from(content).toString('base64')};
  }else throw Error('unexpected URL');
  return {ok:true,json:async()=>data};
 };
 return {repo:'example/repo',number:94,token:'secret-never-print',request};
}
const entry=(file,sha=SHA)=>({filename:file,status:'modified',sha});
const cleanAst=()=>({parsed:true,findings:[]});
test('flags are heuristic and never show source or token',async()=>{
 const opts=mock([entry('a.js')],{[SHA]:'eval("PRIVATE-INPUT-DO-NOT-LOG")'});
 const result=await inspect(opts);
 assert.equal(result.complete,false);
 assert.equal(result.rows[0].findings[0].rule,'JS001');
 const text=render(result);
 assert.doesNotMatch(text,/PRIVATE-INPUT|secret-never-print/);
 assert.match(text,/heuristisch|Heuristischer|Heuristik/i);
});
test('scan reports fixed diagnostics for download, parser and response errors',async()=>{
 const opts=mock([entry('script.mjs')]);
 const run=()=>{throw Error('SYNTHETIC_PRIVATE_DETAIL');};
 const cases=[
  [{request:async(url,params)=>url.includes('/git/blobs/')?run():opts.request(url,params)},'blob-fetch-failed'],
  [{ast:run},'parser-run-failed'],
  [{ast:()=>null},'parser-result-invalid']
 ];
 for(const [args,reason] of cases){
  const r=await inspect({...opts,...args});
  assert.equal(r.rows[0].status,'error');
  assert.equal(r.rows[0].reason,reason);
  assert.equal(r.checked,0);
  assert.equal(r.complete,false);
  assert.equal(r.blocking,false);
  assert.doesNotMatch(render(r),/SYNTHETIC_PRIVATE_DETAIL|secret-never-print/);
 }
});
test('plain JavaScript without AST is not counted as checked',async()=>{
 for(const ext of ['js','mjs','cjs']){
  const opts=mock([entry('script.'+ext),entry('config.json','b'.repeat(40))],{['b'.repeat(40)]:'{}'});
  const partial=await inspect(opts);
  assert.equal(partial.checked,1);
  assert.equal(partial.complete,false);
  assert.equal(partial.blocking,false);
  assert.equal(partial.rows[0].status,'skipped');
  assert.equal(partial.rows[0].reason,'heuristic-only');
  assert.match(render(partial),/JavaScript ohne AST/);
  const complete=await inspect({...opts,ast:cleanAst});
  assert.equal(complete.rows[0].reason,'ast');
  assert.equal(complete.checked,2);
  assert.equal(complete.complete,true);
 }
});
test('source is never evaluated',async()=>{
 globalThis.codeBrainProbe=0;
 const opts=mock([entry('a.js')],{[SHA]:'globalThis.codeBrainProbe=5;'});
 await inspect(opts);
 assert.equal(globalThis.codeBrainProbe,0);
 delete globalThis.codeBrainProbe;
});
test('unsupported files and dangerous names make coverage incomplete',async()=>{
 const opts=mock([entry('readme.md'),entry('../attack.js'),entry('bad\n::error::hi.js')]);
 const r=await inspect(opts);
 assert.equal(r.complete,false);
 assert.equal(r.checked,0);
 assert.doesNotMatch(render(r),/::error::hi/);
});
test('ES module syntax is not incorrectly confirmed as error by vm.Script',async()=>{
 const opts=mock([entry('module.mjs')],{[SHA]:'export const x = 1;'});
 const r=await inspect(opts);
 assert.equal(r.rows[0].findings.filter(f=>f.rule==='JS000').length,0);
});
test('analyzer errors cannot pass as a clean check',async()=>{
 const opts=mock([entry('a.js')]);
 const r=await inspect({...opts,analyze:()=>{throw Error('API-KEY-DO-NOT-PRINT')}});
 assert.equal(r.complete,false);
 assert.equal(r.rows[0].status,'error');
 assert.doesNotMatch(render(r),/API-KEY/);
});
test('truncated API list must fail closed',async()=>{
 const opts=mock([entry('a.js')],{},2);
 await assert.rejects(()=>inspect(opts),/Unvollständige/);
});
test('no Gemini dependency; network failures are not concealed',async()=>{
 const opts=mock([entry('a.js')]);
 const r=await inspect({...opts,ast:cleanAst});
 assert.equal(r.complete,true);
 await assert.rejects(()=>inspect({...opts,request:async()=>({ok:false,status:503})}),/GitHub HTTP 503/);
});

test('truncated findings fail closed rather than claim full coverage',async()=>{
 const opts=mock([entry('a.js')]);
 const r=await inspect({...opts,analyze:()=>Array.from({length:41},()=>({rule:'JS001',line:1}))});
 assert.equal(r.complete,false);
 assert.equal(r.rows[0].status,'skipped');
 assert.equal(r.rows[0].reason,'findings-truncated');
 assert.match(render(r),/UNVOLLSTÄNDIG/);
});
test('markdown injection in PR filenames cannot forge headings or links',async()=>{
 const opts=mock([entry('[approved](https:evil).js'),entry('**all green**.js')]);
 const r=await inspect({...opts,ast:cleanAst});
 const report=render(r);
 assert.doesNotMatch(report,/\[approved\]\(|\*\*all green\*\*/);
 assert.equal(r.complete,true);
});
test('empty PR file lists do not produce successful reviews',async()=>{
 const opts=mock([]);
 await assert.rejects(()=>inspect(opts),/Leere oder zu große/);
});

test('valid JSON is checked and invalid JSON is reported as confirmed syntax',async()=>{
 const valid=await inspect(mock([entry('data.json')],{[SHA]:'{"ok":true}'}));
 assert.equal(valid.complete,true);
 assert.equal(valid.rows[0].findings.length,0);
 const broken=await inspect(mock([entry('data.json')],{[SHA]:'{"ok":'}));
 assert.equal(broken.rows[0].findings[0].rule,'JSON000');
 assert.equal(broken.rows[0].findings[0].kind,'confirmed');
 assert.equal(broken.blocking,true);
 assert.doesNotMatch(render(broken),/\{"ok"/);
});
test('JSON accepts a single initial UTF-8 BOM but rejects repeated or misplaced BOMs',async()=>{
 for(const source of ['\uFEFF{}','\uFEFF{"ok":true}','{"value":"\uFEFF"}']){
  const r=await inspect(mock([entry('data.json')],{[SHA]:source}));
  assert.equal(r.complete,true);
  assert.equal(r.blocking,false);
  assert.equal(r.rows[0].findings.length,0);
 }
 for(const source of ['\uFEFF\uFEFF{}',' \uFEFF{}','\uFEFF','\uFEFF{']){
  const r=await inspect(mock([entry('data.json')],{[SHA]:source}));
  assert.equal(r.complete,true);
  assert.equal(r.blocking,true);
  assert.equal(r.rows[0].findings[0].rule,'JSON000');
 }
});
test('YAML syntax is parsed and security warnings remain heuristic',async()=>{
 const r=await inspect(mock([entry('ci.yml')],{[SHA]:'on:\n  pull_request_target:\npermissions:\n  contents: write'}));
 assert.equal(r.rows[0].reason,'yaml-ast-parse');
 assert.equal(r.rows[0].status,'checked');
 assert.equal(r.complete,true);
 assert.equal(r.rows[0].findings.length,2);
 assert.match(render(r),/heuristische Warnung/);
});
test('AST adapter produces confirmed parse errors without echoing untrusted source',async()=>{
 const r=await inspect({...mock([entry('broken.mjs')]),ast:()=>({parsed:false,findings:[{rule:'AST000',line:2,message:'API-KEY-SHOULD-NOT-PRINT'}]})});
 assert.equal(r.rows[0].findings[0].kind,'confirmed');
 assert.equal(r.blocking,true);
 assert.match(render(r),/bestätigter Syntaxfehler/);
 assert.doesNotMatch(render(r),/API-KEY-SHOULD-NOT-PRINT/);
});
test('AST exceptions fail closed',async()=>{
 const r=await inspect({...mock([entry('broken.mjs')]),ast:()=>{throw Error('SECRET-NEVER-ECHO')}});
 assert.equal(r.complete,false);
 assert.equal(r.rows[0].status,'error');
 assert.doesNotMatch(render(r),/SECRET-NEVER-ECHO/);
});

test('a real syntax error is a blocking result even when file coverage is complete',async()=>{
 const r=await inspect({...mock([entry('invalid.mjs')]),ast:()=>({parsed:false,findings:[{rule:'AST000',line:1}]})});
 assert.equal(r.complete,true);
 assert.equal(r.blocking,true);
 assert.match(render(r),/Prüfung nicht bestanden/);
});
test('valid YAML without known risk is syntax-checked but not security-certified',async()=>{
 const r=await inspect(mock([entry('safe.yml')],{[SHA]:'name: example\njobs: {}'}));
 assert.equal(r.rows[0].findings.length,0);
 assert.equal(r.rows[0].status,'checked');
 assert.equal(r.complete,true);
});

test('anonymous public mode never sends an Authorization header',async()=>{
 const headers=[];
 const opts=mock([entry('public.js')]);
 const r=await inspect({...opts,ast:cleanAst,token:undefined,anonymous:true,request:async(url,options)=>{
  headers.push(options.headers);
  return opts.request(url,options);
 }});
 assert.equal(r.complete,true);
 assert.ok(headers.length>=3);
 assert.ok(headers.every(h=>!Object.hasOwn(h,'Authorization')));
});
test('no-token requests remain rejected without explicit anonymous mode',async()=>{
 const opts=mock([entry('public.js')]);
 await assert.rejects(()=>inspect({...opts,token:undefined}),/Ungültiger Auftrag/);
});

test('Python syntax checker labels confirmed syntax errors without source leakage',async()=>{
 const src='def f(:\n SECRET_IN_PYTHON = "hide"';
 const result=await inspect({...mock([entry('broken.py')],{[SHA]:src}),pythonSyntax:()=>({parsed:false,line:1})});
 assert.equal(result.complete,true);
 assert.equal(result.blocking,true);
 assert.equal(result.rows[0].findings[0].rule,'PY000');
 assert.equal(result.rows[0].findings[0].kind,'confirmed');
 assert.doesNotMatch(render(result),/SECRET_IN_PYTHON/);
});
test('mocked Python adapter success is counted as a checked file',async()=>{
 const result=await inspect({...mock([entry('safe.py')],{[SHA]:'value = 1'}),pythonSyntax:()=>({parsed:true,line:null})});
 assert.equal(result.complete,true);
 assert.equal(result.rows[0].reason,'python-ast-parse');
 assert.equal(result.rows[0].findings.length,0);
});
test('Python checker failures remain non-green and do not leak exception text',async()=>{
 const result=await inspect({...mock([entry('safe.py')]),pythonSyntax:()=>{throw Error('FAKE-SECRET')}});
 assert.equal(result.complete,false);
 assert.equal(result.rows[0].status,'error');
 assert.doesNotMatch(render(result),/FAKE-SECRET/);
});

test('real isolated Python AST parsing does not execute the submitted script',async()=>{
 const source='raise RuntimeError("THIS MUST NEVER EXECUTE")\n';
 const result=await inspect(mock([entry('real.py')],{[SHA]:source}));
 assert.equal(result.complete,true);
 assert.equal(result.blocking,false);
 assert.equal(result.rows[0].findings.length,0);
});
test('real Python parser leaves a private file marker absent after a silent input',async t=>{
 const dir=mkdtempSync(join(tmpdir(),'neryx-python-probe-'));
 t.after(()=>rmSync(dir,{recursive:true,force:true}));
 const marker=join(dir,'ordinary-marker');
 const source='from pathlib import Path\nPath('+JSON.stringify(marker)+').write_text("ordinary", encoding="utf-8")\n';
 assert.equal(existsSync(marker),false);
 const r=await inspect(mock([entry('ordinary.py')],{[SHA]:source}));
 assert.equal(r.checked,1);
 assert.equal(r.complete,true);
 assert.equal(r.rows[0].reason,'python-ast-parse');
 assert.equal(existsSync(marker),false,'input must not create the marker');
});
test('real isolated Python AST parsing catches malformed code',async()=>{
 const result=await inspect(mock([entry('real.py')],{[SHA]:'def invalid(:\n pass'}));
 assert.equal(result.complete,true);
 assert.equal(result.blocking,true);
 assert.equal(result.rows[0].findings[0].rule,'PY000');
});

test('real YAML parser confirms malformed syntax without disclosing source',async()=>{
 const r=await inspect(mock([entry('broken.yaml')],{[SHA]:'name: [never-closed\nSECRET-NEVER-SHOWN: yes'}));
 assert.equal(r.complete,true);
 assert.equal(r.blocking,true);
 assert.equal(r.rows[0].findings[0].rule,'YAML000');
 assert.equal(r.rows[0].findings[0].kind,'confirmed');
 assert.doesNotMatch(render(r),/SECRET-NEVER-SHOWN/);
});
test('YAML tags are never deserialized into Ruby objects',async()=>{
 const r=await inspect(mock([entry('tagged.yml')],{[SHA]:'--- !ruby/object:Exploit\nfield: unsafe\n'}));
 assert.equal(r.complete,true);
 assert.equal(r.rows[0].status,'checked');
 assert.equal(r.blocking,false);
});
test('YAML parser crash fails closed with no exception leakage',async()=>{
 const r=await inspect({...mock([entry('a.yaml')]),yamlSyntax:()=>{throw Error('DO-NOT-LOG-YAML-SECRET')}});
 assert.equal(r.complete,false);
 assert.equal(r.rows[0].status,'error');
 assert.doesNotMatch(render(r),/DO-NOT-LOG-YAML-SECRET/);
});

test('PR head changed during review must be rejected',async()=>{
 const opts=mock([entry('safe.js')]);
 let calls=0;
 await assert.rejects(()=>inspect({...opts,request:async(u,o)=>{
  if(u.endsWith('/pulls/94')&&++calls===2)
   return {ok:true,json:async()=>({state:'open',base:{ref:'main'},head:{sha:'b'.repeat(40)},changed_files:1})};
  return opts.request(u,o);
 }}),/PR changed during review/);
});
test('oversized encoded Git blob is skipped before decoding',async()=>{
 const opts=mock([entry('safe.js')]);
 const r=await inspect({...opts,request:async(u,o)=>{
  if(u.includes('/git/blobs/'))return {ok:true,json:async()=>({encoding:'base64',size:100,content:'A'.repeat(96001)})};
  return opts.request(u,o);
 }});
 assert.equal(r.complete,false);
 assert.equal(r.rows[0].reason,'size-or-encoding');
});

test('parser subprocess environment excludes GitHub credentials',()=>{
 const env=parserEnv();
 assert.deepEqual(Object.keys(env).sort(),['LANG','PATH']);
 assert.equal(Object.hasOwn(env,'GH_TOKEN'),false);
 assert.equal(Object.hasOwn(env,'GITHUB_TOKEN'),false);
 assert.equal(Object.hasOwn(env,'NODE_OPTIONS'),false);
});
test('AST parse failure without diagnostic cannot count as checked',async()=>{
 const opts=mock([entry('malformed.mjs')]);
 const r=await inspect({...opts,ast:()=>({parsed:false,findings:[]})});
 assert.equal(r.rows[0].status,'error');
 assert.equal(r.complete,false);
});

test('malformed base64 does not silently decode as verified Git content',async()=>{
 const opts=mock([entry('safe.js')]);
 const r=await inspect({...opts,request:async(u,o)=>{
  if(u.includes('/git/blobs/'))return {ok:true,json:async()=>({encoding:'base64',size:1,content:'YQ==::untrusted'})};
  return opts.request(u,o);
 }});
 assert.equal(r.complete,false);
 assert.equal(r.rows[0].status,'error');
 assert.equal(r.rows[0].reason,'blob-invalid');
});
test('Git blob response SHA mismatch fails closed',async()=>{
 const opts=mock([entry('safe.js')]);
 const r=await inspect({...opts,request:async(u,o)=>{
  if(u.includes('/git/blobs/'))return {ok:true,json:async()=>({sha:'b'.repeat(40),encoding:'base64',size:1,content:'YQ=='})};
  return opts.request(u,o);
 }});
 assert.equal(r.complete,false);
 assert.equal(r.rows[0].status,'error');
});
test('canonical base64 with Git blob SHA stays supported',async()=>{
 const opts=mock([entry('safe.js')],{[SHA]:'a'});
 const r=await inspect({...opts,ast:cleanAst,request:async(u,o)=>{
  if(u.includes('/git/blobs/'))return {ok:true,json:async()=>({sha:blobHash('a'),encoding:'base64',size:1,content:'YQ==\n'})};
  return opts.request(u,o);
 }});
 assert.equal(r.complete,true);
 assert.equal(r.rows[0].status,'checked');
});

test('real Response streams are parsed within bounded API body limits',async()=>{
 const opts=mock([entry('safe.js')]);
 const r=await inspect({...opts,ast:cleanAst,request:async(u,o)=>{
  const data=await (await opts.request(u,o)).json();
  return new Response(JSON.stringify(data),{status:200,headers:{'content-type':'application/json'}});
 }});
 assert.equal(r.complete,true);
 assert.equal(r.checked,1);
});
test('oversized streamed PR metadata fails closed before JSON parsing',async()=>{
 const opts=mock([entry('safe.js')]);
 await assert.rejects(()=>inspect({...opts,request:async(u,o)=>{
  if(u.endsWith('/pulls/94'))return new Response(' '.repeat(65537),{status:200});
  return opts.request(u,o);
 }}),/GitHub response too large/);
});
test('oversized streamed blob is marked as an error, never checked',async()=>{
 const opts=mock([entry('safe.js')]);
 const r=await inspect({...opts,request:async(u,o)=>{
  if(u.includes('/git/blobs/'))return new Response(' '.repeat(98305),{status:200});
  return opts.request(u,o);
 }});
 assert.equal(r.complete,false);
 assert.equal(r.rows[0].status,'error');
});
test('oversized declared Content-Length fails before accessing API JSON',async()=>{
 const opts=mock([entry('safe.js')]);
 await assert.rejects(()=>inspect({...opts,request:async(u,o)=>{
  if(u.endsWith('/pulls/94'))return {
   ok:true,
   headers:{get:key=>key==='content-length'?'65537':null},
   json:async()=>{throw Error('Must not parse oversized body');}
  };
  return opts.request(u,o);
 }}),/GitHub response too large/);
});

test('every GitHub API request carries a finite 15-second abort signal',async()=>{
 const opts=mock([entry('safe.js')]);
 const signals=[];
 const r=await inspect({...opts,ast:cleanAst,request:async(url,options)=>{
  assert.ok(options.signal instanceof AbortSignal);
  assert.equal(options.signal.aborted,false);
  signals.push(options.signal);
  return opts.request(url,options);
 }});
 assert.equal(r.complete,true);
 assert.equal(signals.length,4);
 assert.equal(new Set(signals).size,4);
 assert.match(render(r),/# NERYX CodeBrain 1\.4/);
});

test('AST result contract rejects malformed, unknown and contradictory findings',async()=>{
 const invalid=[
  {parsed:true,findings:[{rule:'AST001',line:0}]},
  {parsed:true,findings:[{rule:'AST001',line:'1'}]},
  {parsed:true,findings:[{rule:'AST999',line:1}]},
  {parsed:true,findings:[{rule:'AST000',line:1}]},
  {parsed:false,findings:[{rule:'AST001',line:1}]},
  {parsed:false,findings:[{rule:'AST000',line:1},{rule:'AST001',line:1}]},
  {parsed:true,findings:Array.from({length:42},()=>({rule:'AST001',line:1}))}
 ];
 for(const data of invalid){
  const r=await inspect({...mock([entry('invalid.mjs')]),ast:()=>data});
  assert.equal(r.complete,false);
  assert.equal(r.rows[0].status,'error');
  assert.equal(r.rows[0].reason,'parser-result-invalid');
 }
});
test('AST syntax with a source-level warning preserves both and respects the limit',async()=>{
 const syntax={rule:'AST000',line:2}, warning={rule:'SEC001',line:1};
 for(const [ext,confirmed] of [['mjs',true],['js',false]]){
  const opts=mock([entry('ordinary.'+ext)]);
  const r=await inspect({...opts,ast:()=>({parsed:false,findings:[warning,syntax]})});
  assert.equal(r.blocking,confirmed);
  assert.equal(r.complete,confirmed);
  assert.deepEqual(r.rows[0].findings.map(f=>[f.rule,f.kind]),[['AST000',confirmed?'confirmed':'heuristic'],['SEC001','heuristic']]);
  assert.match(r.rows[0].findings[1].label,/privater Schlüssel/i);
  const capped=await inspect({...opts,ast:()=>({parsed:false,findings:[...Array(40).fill(warning),syntax]})});
  assert.equal(capped.complete,false);
  assert.equal(capped.blocking,confirmed);
  assert.equal(capped.rows[0].reason,'findings-truncated');
  assert.equal(capped.rows[0].findings.length,40);
  assert.equal(capped.rows[0].findings[0].rule,'AST000');
 }
});
test('AST result contract retains valid findings and overflow sentinel',async()=>{
 const r=await inspect({...mock([entry('many.mjs')]),ast:()=>({
  parsed:true,findings:Array.from({length:41},(_,i)=>({rule:'AST001',line:i+1}))
 })});
 assert.equal(r.rows[0].reason,'findings-truncated');
 assert.equal(r.complete,false);
 const clean=await inspect({...mock([entry('valid.mjs')]),ast:()=>({parsed:true,findings:[{rule:'AST003',line:1}]})});
 assert.equal(clean.complete,true);
 assert.equal(clean.rows[0].findings[0].kind,'heuristic');
});

test('C37 API scanner independently checks bytes even if response SHA claims to match',async()=>{
 const opts=mock([entry('safe.js')],{[SHA]:'const x=1;'});
 for(const includeSha of [true,false]){
  let calls=0;
  const r=await inspect({...opts,request:async(u,o)=>{
   if(u.includes('/git/blobs/'))return {ok:true,json:async()=>({...(includeSha?{sha:u.split('/').at(-1)}:{}),encoding:'base64',size:10,content:Buffer.from('const x=2;').toString('base64')})};
   return opts.request(u,o);
  },ast:()=>{calls++;return {parsed:true,findings:[]};}});
  assert.equal(calls,0);assert.equal(r.complete,false);assert.equal(r.rows[0].status,'error');
 }
});

test('C38 duplicate API paths cannot inflate file coverage',async()=>{
 const opts=mock([entry('safe.js'),entry('safe.js')]);
 await assert.rejects(()=>inspect(opts),/Invalid or duplicate file inventory/);
});
test('C38 rename, copy and changed targets are scanned; unknown statuses stay incomplete',async()=>{
 for(const status of ['renamed','copied','changed','removed','unknown']){
  const r=await inspect({...mock([{...entry('safe.js'),status}]),ast:cleanAst});
  assert.equal(r.complete,['renamed','copied','changed'].includes(status),status);
  if(status==='unknown')assert.equal(r.rows[0].reason,'unsupported-change-status');
  if(status==='removed')assert.equal(r.rows[0].reason,'not-added-or-modified');
 }
});
test('C38 changed file count or base commit during review invalidates the report',async()=>{
 for(const change of [{changed_files:2},{base:{ref:'main',sha:'c'.repeat(40)}}]){
  const opts=mock([entry('safe.js')]);let reads=0;
  await assert.rejects(()=>inspect({...opts,request:async(u,o)=>{
   if(!u.endsWith('/pulls/94'))return opts.request(u,o);
   const data=structuredClone(await (await opts.request(u,o)).json());
   data.base.sha='b'.repeat(40);
   if(++reads===2)Object.assign(data,change);
   return {ok:true,json:async()=>data};
  }}),/PR changed during review/);
 }
});

test('C38 initial metadata remains pinned even when an adapter reuses mutable response objects',async()=>{
 const opts=mock([entry('safe.js')]);let reads=0;
 await assert.rejects(()=>inspect({...opts,request:async(u,o)=>{
  const response=await opts.request(u,o);
  if(!u.endsWith('/pulls/94'))return response;
  const data=await response.json();
  if(++reads===2)data.changed_files=2;
  return {ok:true,json:async()=>data};
 }}),/PR changed during review/);
});

test('C39 exact per-file byte boundary including multibyte UTF8',async()=>{
 for(const size of [69999,70000,70001]){
  const source='// '+'ä'.repeat(Math.floor((size-3)/2))+' '.repeat((size-3)%2);
  assert.equal(Buffer.byteLength(source),size);
  let calls=0;
  const opts=mock([entry('boundary.js')],{[SHA]:source});
  const result=await inspect({...opts,ast:(file,actual)=>{
   calls++;assert.equal(actual,source);return {parsed:true,findings:[]};
  }});
  assert.equal(calls,size<=70000?1:0);
  assert.equal(result.complete,size<=70000);
  if(size>70000)assert.equal(result.rows[0].reason,'size-or-encoding');
 }
});
test('C39 total byte budget includes repeated blobs and failed analyzers',async()=>{
 for(const extra of [0,1]){
  const files=Array.from({length:8},(_,i)=>entry('f'+i+'.js',i===7?'b'.repeat(40):SHA));
  const opts=mock(files,{[SHA]:'//'+ ' '.repeat(69998),['b'.repeat(40)]:'//'+ ' '.repeat(9998+extra)});
  let calls=0;
  const result=await inspect({...opts,ast:()=>{
   calls++;if(calls===1)throw Error('simulated parser failure');return {parsed:true,findings:[]};
  }});
  assert.equal(calls,extra?7:8);
  assert.equal(result.complete,false);
  assert.equal(result.rows[0].status,'error');
  assert.equal(result.rows[7].status,extra?'skipped':'checked');
  if(extra)assert.equal(result.rows[7].reason,'size-or-encoding');
 }
});
test('C39 thirty changed files accepted, thirty-one rejected before fetching inventory',async()=>{
 for(const count of [30,31]){
  const opts=mock(Array.from({length:count},(_,i)=>entry('f'+i+'.js')));
  let requests=0;
  const args={...opts,request:async(u,o)=>{requests++;return opts.request(u,o);},ast:()=>({parsed:true,findings:[]})};
  if(count===30){const result=await inspect(args);assert.equal(result.checked,30);assert.equal(result.complete,true);assert.equal(requests,33);}
  else{await assert.rejects(()=>inspect(args),/Leere oder zu große/);assert.equal(requests,1);}
 }
});
test('C39 findings boundary distinguishes forty from forty-one',async()=>{
 for(const count of [40,41]){
  const result=await inspect({...mock([entry('boundary.js')]),ast:()=>({parsed:true,findings:Array.from({length:count},(_,i)=>({rule:'AST001',line:i+1}))})});
  assert.equal(result.rows[0].findings.length,40);
  assert.equal(result.complete,count===40);
  assert.equal(result.rows[0].reason,count===40?'ast':'findings-truncated');
 }
});

// P1a: transport and real parser limits agree; limits are not syntax findings.
test('real Python and YAML parsers accept valid UTF-8 at the scanner byte boundary',async()=>{
 for(const extension of ['py','yaml']){
  for(const size of [60000,60001,69999,70000,70001]){
   const prefix=extension==='py'?'x = 1\n#':'x: 1\n#';
   const remaining=size-Buffer.byteLength(prefix);
   const source=prefix+'ä'.repeat(Math.floor(remaining/2))+' '.repeat(remaining%2);
   assert.equal(Buffer.byteLength(source),size);
   const r=await inspect(mock([entry('boundary.'+extension)],{[SHA]:source}));
   assert.equal(r.complete,size<=70000,extension+' '+size);
   assert.equal(r.blocking,false);
   assert.equal(r.rows[0].findings.length,0);
   assert.equal(r.rows[0].status,size<=70000?'checked':'skipped');
   if(size>70000)assert.equal(r.rows[0].reason,'size-or-encoding');
  }
 }
});

// A trusted synthetic worker deliberately ignores SIGTERM. The same launcher
// used by every real parser must enforce its deadline with SIGKILL instead.
test('parser deadline kills a direct child that ignores SIGTERM',{timeout:15000,skip:process.platform==='win32'},()=>{
 const start=performance.now();
 assert.throws(()=>runParser(process.execPath,['-e',"process.on('SIGTERM',()=>{}); process.stdout.write('ready'); setTimeout(()=>{},30000);"],'',4096),err=>{
  assert.equal(err.code,'ETIMEDOUT');
  assert.equal(err.signal,'SIGKILL');
  assert.equal(String(err.stdout),'ready');
  return true;
 });
 const elapsed=performance.now()-start;
 assert.ok(elapsed>=4500&&elapsed<12000,'deadline elapsed: '+elapsed);
});

test('all API requests reject redirects and redirected responses fail closed',async()=>{
 const opts=mock([entry('a.js')]);
 let count=0;
 const result=await inspect({...opts,ast:cleanAst,request:async(url,options)=>{
  assert.equal(options.redirect,'error');count++;return opts.request(url,options);
 }});
 assert.equal(result.complete,true);assert.equal(count,4);
 await assert.rejects(()=>inspect({...opts,request:async()=>({ok:true,redirected:true,json:async()=>{throw Error('must not read');}})}),/Unexpected GitHub redirect/);
});

test('JSON adapter is used and adapter errors or malformed output remain incomplete',async()=>{
 const opts=mock([entry('data.json')],{[SHA]:'{"ok":true}'});
 let calls=0;
 const r=await inspect({...opts,jsonSyntax:source=>{calls++;assert.equal(source,'{"ok":true}');return {parsed:true,line:null};}});
 assert.equal(calls,1);assert.equal(r.complete,true);
 for(const jsonSyntax of [()=>{throw Error('synthetic');},()=>({parsed:true,line:1})]){
  const failed=await inspect({...opts,jsonSyntax});assert.equal(failed.complete,false);assert.equal(failed.rows[0].status,'error');
 }
});

test('Ruby requires an isolated adapter; failures cannot produce checked coverage',async()=>{
 const opts=mock([entry('helper.rb')],{[SHA]:'raise "INERT"'});
 assert.equal((await inspect(opts)).complete,false);
 const ok=await inspect({...opts,rubySyntax:()=>({parsed:true,line:null})});
 assert.equal(ok.rows[0].reason,'ruby-syntax-check');assert.equal(ok.complete,true);
 const bad=await inspect({...opts,rubySyntax:()=>{throw Error('synthetic');}});
 assert.equal(bad.complete,false);assert.equal(bad.rows[0].status,'error');
});

test('Ruby syntax rejection is confirmed, but malformed adapter output remains incomplete',async()=>{
 const opts=mock([entry('helper.rb')],{[SHA]:'def broken('});
 const bad=await inspect({...opts,rubySyntax:()=>({parsed:false,line:1})});
 assert.equal(bad.complete,true);assert.equal(bad.blocking,true);assert.equal(bad.rows[0].findings[0].rule,'RB000');
 const failure=await inspect({...opts,rubySyntax:()=>({parsed:false,line:0})});
 assert.equal(failure.complete,false);assert.equal(failure.blocking,false);assert.equal(failure.rows[0].status,'error');
});

// Start the real CLI in a separate process. Only transport and Docker are mocked.
test('manual CLI process reaches the scan and fails closed on rejected input',t=>{
 const root=realpathSync(mkdtempSync(join(tmpdir(),'neryx-cli-')));
 t.after(()=>rmSync(root,{recursive:true,force:true}));
 const stage=join(root,'stage');
 mkdirSync(join(stage,'node_modules/acorn/dist'),{recursive:true});
 for(const name of ['neryx-python-syntax.py','neryx-yaml-syntax.rb','analyzer.mjs','codebrain-worker.mjs','node_modules/acorn/package.json','node_modules/acorn/dist/acorn.mjs','node_modules/acorn/dist/acorn.js'])writeFileSync(join(stage,name),'synthetic',{mode:0o644});
 const preload=join(root,'preload.mjs');
 writeFileSync(preload,[
  "import assert from 'node:assert/strict';",
  "import {createHash} from 'node:crypto';",
  "import {appendFileSync} from 'node:fs';",
  "import childProcess from 'node:child_process';",
  "import {syncBuiltinESMExports} from 'node:module';",
  "const record=value=>appendFileSync(process.env.NERYX_CLI_TRACE,value+'\\n');",
  "const invalid=process.env.NERYX_CLI_CASE==='invalid';",
  "const source=invalid?'export const = ;':'export const value = 1;';",
  "const bytes=Buffer.from(source);",
  "const sha=createHash('sha1').update('blob '+bytes.length+'\\0').update(bytes).digest('hex');",
  "const base='https://api.github.com/repos/example/repo';",
  "globalThis.fetch=async(url,options)=>{",
  " assert.equal(options.headers.Authorization,'Bearer synthetic-cli-token');",
  " let data;",
  " if(url===base+'/pulls/97'){record('pr');data={state:'open',base:{ref:'main',sha:'b'.repeat(40)},head:{sha:'a'.repeat(40)},changed_files:1};}",
  " else if(url===base+'/pulls/97/files?per_page=100'){record('files');data=[{filename:'probe.mjs',status:'modified',sha}];}",
  " else if(url===base+'/git/blobs/'+sha){record('blob');data={sha,encoding:'base64',size:bytes.length,content:bytes.toString('base64')};}",
  " else throw Error('Unexpected mock URL');",
  " return new Response(JSON.stringify(data));",
  "};",
  "childProcess.execFileSync=(exe,args,options)=>{",
  " assert.equal(exe,'/usr/bin/docker');",
  " if(args[0]==='run'){assert.deepEqual(JSON.parse(options.input),{path:'probe.mjs',source});record('docker-run');if(['combined','timeout'].includes(process.env.NERYX_CLI_CASE))throw Object.assign(Error('PRIVATE_DOCKER_DETAIL'),{code:'ETIMEDOUT'});if(process.env.NERYX_CLI_CASE==='abort')throw Object.assign(Error('PRIVATE_DOCKER_DETAIL'),{signal:'SIGKILL'});return Buffer.from(JSON.stringify(invalid?{parsed:false,findings:[{rule:'AST000',line:1}]}:{parsed:true,findings:[]}));}",
  " if(args[0]==='rm'||args[0]==='ps'){record('docker-'+args[0]);if(args[0]==='rm'&&['cleanup','combined'].includes(process.env.NERYX_CLI_CASE))throw Error('PRIVATE_DOCKER_DETAIL');return Buffer.alloc(0);}",
  " throw Error('Unexpected mock process');",
  "};",
  "syncBuiltinESMExports();"
 ].join('\n'));
 const scanner=fileURLToPath(new URL('../../.github/scripts/neryx-codebrain.mjs',import.meta.url));
 for(const mode of ['valid','invalid','cleanup','combined','timeout','abort','no-stage']){
  const trace=join(root,mode+'.trace'),summary=join(root,mode+'.md');
  writeFileSync(trace,'');
  const child=spawnSync(process.execPath,['--import',pathToFileURL(preload).href,scanner],{
   env:{PATH:process.env.PATH||'/usr/bin:/bin',LANG:'C.UTF-8',GITHUB_REPOSITORY:'example/repo',PR_NUMBER:'97',GH_TOKEN:'synthetic-cli-token',CODEBRAIN_SANDBOX_STAGE:mode==='no-stage'?join(root,'absent'):stage,GITHUB_STEP_SUMMARY:summary,NERYX_CLI_TRACE:trace,NERYX_CLI_CASE:mode},
   encoding:'utf8',timeout:10000,maxBuffer:131072
  });
  assert.ifError(child.error);
  assert.equal(child.signal,null);
  assert.equal(child.status,mode==='valid'?0:1,child.stderr);
  const report=readFileSync(summary,'utf8');
  assert.doesNotMatch(report+child.stdout+child.stderr,/synthetic-cli-token|PRIVATE_DOCKER_DETAIL/);
  if(mode==='no-stage'){
   assert.match(report,/Prüfung fehlgeschlagen: Check incomplete/);
   assert.equal(readFileSync(trace,'utf8'),'');
   continue;
  }
  assert.match(report,/PR #97 \| Commit a{40}/);
  assert.match(child.stdout,new RegExp('NERYX CodeBrain checked='+(['cleanup','combined','timeout','abort'].includes(mode)?0:1)+' total=1'));
  if(mode==='cleanup')assert.match(report,/sandbox-cleanup-failed/);
  if(mode==='timeout')assert.match(report,/sandbox-run-failed \/ sandbox-timeout; Ressourcenlimit/);
  if(mode==='abort')assert.match(report,/sandbox-run-failed; Technischer Fehler/);
  if(['timeout','abort'].includes(mode))assert.match(report,/Abdeckung: UNVOLLSTÄNDIG/);
  if(mode==='combined'){
   assert.match(report,/sandbox-parser-and-cleanup-failed \/ sandbox-timeout; Technischer Fehler/);
   assert.match(report,/Abdeckung: UNVOLLSTÄNDIG/);
  }
  assert.deepEqual(readFileSync(trace,'utf8').trim().split('\n'),['pr','files','blob','docker-run','docker-rm','docker-ps','pr']);
  if(mode==='invalid')assert.match(report,/AST000/);
  else assert.doesNotMatch(report,/AST000/);
 }
});

test('direct scanner and snapshot CLI starts still fail closed under paths with # or %',t=>{
 const root=mkdtempSync(join(tmpdir(),'neryx-cli-'));
 t.after(()=>rmSync(root,{recursive:true,force:true}));
 const copy=join(root,'with # and % chars');
 const paths=['.github/scripts/neryx-codebrain.mjs','.github/scripts/neryx-sandbox.mjs','eval/genesis/code-analyzer.mjs','eval/tests/codebrain-git-snapshot.mjs'];
 for(const path of paths){
  const dst=join(copy,path);
  mkdirSync(join(dst,'..'),{recursive:true});
  writeFileSync(dst,readFileSync(new URL('../../'+path,import.meta.url)));
 }
 const env={PATH:process.env.PATH||'/usr/bin:/bin',LANG:'C.UTF-8'};
 const cases=[[paths[0],/NERYX CodeBrain: Check incomplete/],[paths[3],/NERYX SNAPSHOT: verification incomplete/]];
 for(const [path,failure] of cases){
  const main=join(copy,path);
  const started=spawnSync(process.execPath,[main],{env,encoding:'utf8',timeout:5000});
  assert.ifError(started.error);
  assert.equal(started.status,1);
  assert.match(started.stderr,failure);
  const imported=spawnSync(process.execPath,['--input-type=module','-e','await import('+JSON.stringify(pathToFileURL(main).href)+');'],{env,encoding:'utf8',timeout:5000});
  assert.ifError(imported.error);
  assert.equal(imported.status,0,imported.stderr);
  assert.equal(imported.stdout+imported.stderr,'');
 }
});

test('R-07 Git blob UTF-8 boundary preserves BOM and isolates malformed bytes',async()=>{
 const good='b'.repeat(40);
 const invalid=Buffer.concat([Buffer.from('// NERYX-ENCODING-MARKER '),Buffer.from([0xff])]);
 const valid=Buffer.concat([Buffer.from([0xef,0xbb,0xbf]),Buffer.from('const value = "\uFFFD";')]);
 const calls=[];
 const result=await inspect({...mock([entry('bad.mjs'),entry('good.mjs',good)],{[SHA]:invalid,[good]:valid}),ast:(path,source)=>{
  calls.push(path);
  assert.deepEqual(Buffer.from(source),valid);
  return cleanAst();
 }});
 assert.deepEqual(calls,['good.mjs']);
 assert.deepEqual(result.rows.map(({status,reason,findings})=>[status,reason,findings.length]),
  [['error','source-encoding-invalid',0],['checked','ast',0]]);
 assert.equal(result.checked,1);
 assert.equal(result.complete,false);
 assert.doesNotMatch(render(result),/NERYX-ENCODING-MARKER/);
});

test('R-07 real Docker parsers preserve the scanner UTF-8 boundary',{
 skip:process.env.CODEBRAIN_DOCKER_ENCODING_PROBE!=='1',timeout:120000
},async t=>{
 const {createSandboxParsers}=await import('../../.github/scripts/neryx-sandbox.mjs');
 const parsers=createSandboxParsers({stage:process.env.CODEBRAIN_SANDBOX_STAGE});
 const matrix=[
  ['ast','mjs','export const value = "ä�";'],
  ['pythonSyntax','py','value = "ä�"\n'],
  ['rubySyntax','rb','value = "ä�"\n'],
  ['yamlSyntax','yml','value: "ä�"\n'],
  ['jsonSyntax','json','{"value":"ä�"}'],
 ];
 for(const [adapter,ext,source] of matrix){
  await t.test(ext,async()=>{
   const other='b'.repeat(40);
   const filename='bom.'+ext;
   const good=Buffer.concat([Buffer.from([0xef,0xbb,0xbf]),Buffer.from(source)]);
   const bad=Buffer.concat([good,Buffer.from([0xff])]);
   const calls=[];
   const result=await inspect({...mock([entry(filename),entry('malformed.'+ext,other)],{[SHA]:good,[other]:bad}),
    ...parsers,[adapter]:(...args)=>{
     calls.push(Buffer.from(args.at(-1)));
     return parsers[adapter](...args);
    }
   });
   assert.deepEqual(calls,[good]);
   assert.equal(result.checked,1);
   assert.equal(result.complete,false);
   assert.deepEqual(result.rows.map(({status,reason,findings})=>[status,status==='error'?reason:null,findings.length]),
    [['checked',null,0],['error','source-encoding-invalid',0]]);
  });
 }
 await t.test('json repeated BOM is a confirmed syntax finding',async()=>{
  const result=await inspect({...mock([entry('two-boms.json')],{[SHA]:'\uFEFF\uFEFF{}'}),...parsers});
  assert.equal(result.complete,true);
  assert.equal(result.blocking,true);
  assert.deepEqual(result.rows[0].findings.map(({rule,kind})=>[rule,kind]),[['JSON000','confirmed']]);
 });
});

test('R-12 YAML literal matches use their own line without becoming syntax findings',async()=>{
 const source='name: test\r\n# placeholder\r\non:\r\n  pull_request_target:\r\npermissions:\r\n  contents: write\r\nname2: ${{ github.event.action }}\r\n';
 const result=await inspect({...mock([entry('matrix.yml')],{[SHA]:source}),yamlSyntax:()=>({parsed:true,line:null})});
 assert.equal(result.blocking,false);
 assert.equal(result.complete,true);
 assert.deepEqual(result.rows[0].findings.map(({rule,line,kind})=>[rule,line,kind]),[
  ['YAML-WARN',4,'heuristic'],['YAML-WARN',6,'heuristic'],['YAML-WARN',7,'heuristic']
 ]);
 assert.match(render(result),/YAML-WARN in Zeile 4:.*heuristische Warnung/);
});

test('R-12 YAML has a file-level finding without a reliable parser position',async t=>{
 for(const line of [null,9]){
  await t.test(String(line),async()=>{
   const result=await inspect({...mock([entry('matrix.yml')],{[SHA]:'name: test\nbad: ]'}),yamlSyntax:()=>({parsed:false,line})});
   assert.equal(result.blocking,true);
   assert.equal(result.complete,true);
   assert.deepEqual(result.rows[0].findings.map(({rule,line,kind})=>[rule,line,kind]),[['YAML000',null,'confirmed']]);
   assert.match(render(result),/YAML000 auf Dateiebene:.*bestätigter Syntaxfehler/);
  });
 }
});

test('R-12 real Docker YAML distinguishes parser position and literal match',{
 skip:process.env.CODEBRAIN_DOCKER_ENCODING_PROBE!=='1',timeout:45000
},async()=>{
 const {createSandboxParsers}=await import('../../.github/scripts/neryx-sandbox.mjs');
 const parsers=createSandboxParsers({stage:process.env.CODEBRAIN_SANDBOX_STAGE});
 const choices={
  [SHA]:'name: fixture\npermissions:\n  contents: write\n',
  ['b'.repeat(40)]:'name: fixture\nsecond: ok\nbad: ]\n'
 };
 const result=await inspect({...mock([entry('valid.yml'),entry('bad.yml','b'.repeat(40))],choices),...parsers});
 assert.equal(result.complete,true);
 assert.equal(result.blocking,true);
 assert.deepEqual(result.rows.map(row=>row.findings.map(({rule,line,kind})=>[rule,line,kind])),[
  [['YAML-WARN',3,'heuristic']],[['YAML000',3,'confirmed']]
 ]);
 const text=render(result);
 assert.match(text,/YAML000 an Parserposition Zeile 3:.*bestätigter Syntaxfehler/);
 assert.match(text,/YAML-WARN in Zeile 3:.*heuristische Warnung/);
 assert.doesNotMatch(text,/name: fixture|second: ok/);
});

test('real CLI with pinned Docker parsers fails closed outside clean success',{
 skip:process.env.CODEBRAIN_DOCKER_CLI_PROBE!=='1',timeout:120000
},async t=>{
 const root=mkdtempSync(join(tmpdir(),'neryx-cli-docker-'));
 t.after(()=>rmSync(root,{recursive:true,force:true}));
 const scanner=fileURLToPath(new URL('../../.github/scripts/neryx-codebrain.mjs',import.meta.url));
 const preload=join(root,'preload.mjs');
 const token='synthetic-cli-docker-token-not-a-credential';
 const fixtures={
  clean:{'source.mjs':'export const value = 1;','source.py':'value=1\n','source.rb':'value=1\n','source.yml':'value: 1\n','source.json':'{"value":1}'},
  syntax:{'source.py':'def wrong(:\n'},
  worker:{'source.mjs':'export const value = 1;'},
  transport:{'source.py':'value=1\n'},
  oversized:{'source.py':'#'.repeat(70001)},
  stage:{}
 };
 writeFileSync(preload,`
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {appendFileSync} from 'node:fs';
import childProcess from 'node:child_process';
import {syncBuiltinESMExports} from 'node:module';
const mode=process.env.NERYX_CLI_MODE;
const token=${JSON.stringify(token)};
const data=${JSON.stringify({...fixtures,oversized:null})};
data.oversized={'source.py':'#'.repeat(70001)};
const blobs=new Map();
const files=Object.entries(data[mode]).map(([filename,value])=>{
 const bytes=Buffer.from(value);
 const sha=createHash('sha1').update('blob '+bytes.length+'\\0').update(bytes).digest('hex');
 blobs.set(sha,{sha,encoding:'base64',size:bytes.length,content:bytes.toString('base64')});
 return {filename,status:'modified',sha};
});
const record=value=>appendFileSync(process.env.NERYX_CLI_TRACE,value+'\\n');
const base='https://api.github.com/repos/example/repo';
globalThis.fetch=async(url,options)=>{
 assert.equal(options.headers.Authorization,'Bearer '+token);
 if(url===base+'/pulls/97'){
  record('pr');
  return Response.json({state:'open',base:{ref:'main',sha:'b'.repeat(40)},head:{sha:'a'.repeat(40)},changed_files:files.length});
 }
 if(url===base+'/pulls/97/files?per_page=100'){record('files');return Response.json(files);}
 const blob=blobs.get(url.slice((base+'/git/blobs/').length));
 if(url.startsWith(base+'/git/blobs/')&&blob){
  record('blob');
  return mode==='transport'?new Response(null,{status:503}):Response.json(blob);
 }
 throw Error('Unexpected fixture URL');
};
const real=childProcess.execFileSync;
childProcess.execFileSync=(exe,args,options)=>{
 assert.equal(exe,'/usr/bin/docker');
 assert.equal(Object.hasOwn(options.env,'GH_TOKEN'),false);
 assert.equal(JSON.stringify(args).includes(token),false);
 assert.ok(['run','rm','ps'].includes(args[0]));
 record('docker-'+args[0]);
 // Only the test transport supplies a harmless invalid worker request.
 return real(exe,args,mode==='worker'&&args[0]==='run'?{...options,input:'{'}:options);
};
syncBuiltinESMExports();
`);
 for(const [mode,status,checked,total,reason] of [
  ['clean',0,5,5,null],['syntax',1,1,1,'PY000'],
  ['transport',1,0,1,'blob-fetch-failed'],['oversized',1,0,1,'source-size-limit'],
  ['worker',1,0,1,'ast-worker-input-json'],
  ['stage',1,0,0,'sandbox-stage-invalid']
 ]){
  await t.test(mode,()=>{
   const trace=join(root,mode+'.trace'),summary=join(root,mode+'.md');
   writeFileSync(trace,'');
   const result=spawnSync(process.execPath,['--import',pathToFileURL(preload).href,scanner],{
    env:{PATH:process.env.PATH||'/usr/bin:/bin',LANG:'C.UTF-8',GITHUB_REPOSITORY:'example/repo',PR_NUMBER:'97',
     GH_TOKEN:token,CODEBRAIN_SANDBOX_STAGE:mode==='stage'?join(root,'absent'):process.env.CODEBRAIN_SANDBOX_STAGE,
     GITHUB_STEP_SUMMARY:summary,NERYX_CLI_TRACE:trace,NERYX_CLI_MODE:mode},
    encoding:'utf8',timeout:35000,maxBuffer:16384
   });
   assert.ifError(result.error);
   assert.equal(result.signal,null);
   assert.equal(result.status,status);
   const report=readFileSync(summary,'utf8');
   assert.equal((report+result.stdout+result.stderr+readFileSync(trace,'utf8')).includes(token),false);
   const count=mode==='clean'?5:['syntax','worker'].includes(mode)?1:0;
   const calls=readFileSync(trace,'utf8').trim().split('\n').filter(Boolean);
   const dockerCalls=['docker-run','docker-rm','docker-ps'];
   if(mode==='stage'){
    assert.match(report,/Prüfung fehlgeschlagen: Check incomplete \[sandbox-stage-invalid\]/);
    assert.deepEqual(calls,[]);
   }else{
    assert.match(result.stdout,new RegExp('checked='+checked+' total='+total));
    if(mode==='clean')assert.match(report,/alle unterstützten Dateitypen geprüft/);
    if(reason)assert.match(report,new RegExp(reason));
    if(mode==='syntax')assert.match(report,/Bestätigte Syntaxfehler gefunden/);
    if(mode==='worker'){
     assert.match(report,/sandbox-run-failed \/ ast-worker-input-json; Technischer Fehler/);
     assert.doesNotMatch(report+result.stdout+result.stderr,/AST worker failed:|AST000|SyntaxError/);
    }
    if(mode==='oversized')assert.match(report,/source-size-limit; Ressourcenlimit/);
    if(checked===0)assert.match(report,/Abdeckung: UNVOLLSTÄNDIG/);
    assert.deepEqual(calls,['pr','files',...(count?Array.from({length:count},()=>['blob',...dockerCalls]).flat():['blob']),'pr']);
   }
   const left=spawnSync('/usr/bin/docker',['ps','-aq','--filter','name=^/neryx-parser-'],{encoding:'utf8',timeout:10000,maxBuffer:4096});
   assert.ifError(left.error);
   assert.equal(left.status,0);
   assert.equal(left.stdout.trim(),'');
  });
 }
});

test('R-18 summary distinguishes coverage, syntax and security approval',async t=>{
 const opts=mock([entry('note.rb')],{[SHA]:'value = 1\n'});
 for(const [name,rubySyntax,coverage,syntax] of [
  ['complete without syntax findings',()=>({parsed:true,line:null}),/Abdeckung: alle unterstützten Dateitypen geprüft \(1 von 1 Dateien\)/,/Keine bestätigten Syntaxfehler in geprüften Dateien/],
  ['complete but syntax blocks',()=>({parsed:false,line:1}),/Abdeckung: alle unterstützten Dateitypen geprüft \(1 von 1 Dateien\)/,/Bestätigte Syntaxfehler gefunden/],
  ['no files checked',null,/Abdeckung: UNVOLLSTÄNDIG \(0 von 1 Dateien\)/,/Keine belastbare Syntaxaussage/]
 ])await t.test(name,async()=>{
  const text=render(await inspect({...opts,rubySyntax}));
  assert.match(text,coverage);
  assert.match(text,syntax);
  assert.match(text,/Syntaxprüfung für JS, Python, Ruby, JSON und YAML/);
  assert.match(text,/Keine vollständige Codefreigabe/);
  if(!rubySyntax)assert.doesNotMatch(text,/Keine bestätigten Syntaxfehler/);
 });
});

test('R-18 partial coverage limits the statement to checked files',async()=>{
 const opts=mock([entry('note.rb'),entry('notes.md','b'.repeat(40))],{[SHA]:'value = 1\n'});
 const report=render(await inspect({...opts,rubySyntax:()=>({parsed:true,line:null})}));
 assert.match(report,/Abdeckung: UNVOLLSTÄNDIG \(1 von 2 Dateien\)/);
 assert.match(report,/Keine bestätigten Syntaxfehler in geprüften Dateien/);
 assert.match(report,/unsupported-type; Nicht geprüft/);
 assert.match(report,/Keine vollständige Codefreigabe/);
});

test('R-11 real Docker parser boundary checks all five adapters',{
 skip:process.env.CODEBRAIN_DOCKER_ENCODING_PROBE!=='1',timeout:120000
},async t=>{
 const {execFileSync}=await import('node:child_process');
 const {createSandboxParsers}=await import('../../.github/scripts/neryx-sandbox.mjs');
 const docker=(args,input='',timeout=10000,maxBuffer=16384)=>execFileSync('/usr/bin/docker',args,{
  input,timeout,maxBuffer,killSignal:'SIGKILL',env:{PATH:'/usr/bin:/bin',LANG:'C.UTF-8'},stdio:['pipe','pipe','pipe']
 });
 const nesting='['.repeat(48)+'0'+']'.repeat(48);
 const matrix=[
  ['ast',`export const value = ${nesting};\n//`,'','export const = ;',192,32,131072],
  ['pythonSyntax',`value = ${nesting}\n#`,'','def wrong(:',64,16,4096],
  ['rubySyntax',`value = ${nesting}\n#`,'','def',64,16,4096],
  ['yamlSyntax',`value: ${nesting}\n#`,'','value: ]',64,16,4096],
  ['jsonSyntax',`{"value":${nesting},"padding":"`,'"}','{"value":}',192,32,4096]
 ];
 for(const [method,start,end,bad,memory,pids,maxOutput] of matrix)await t.test(method,st=>{
  const padding=70000-Buffer.byteLength(start+end);
  const input=start+'ä'.repeat(Math.floor(padding/2))+(padding%2?'a':'')+end;
  assert.equal(Buffer.byteLength(input),70000);
  const operations=[],names=[],profiles=[];
  st.after(()=>{
   for(const name of names)if(docker(['ps','-aq','--filter','name=^/'+name+'$']).length)docker(['rm','-f',name]);
  });
  const parsers=createSandboxParsers({stage:process.env.CODEBRAIN_SANDBOX_STAGE,
   invoke(args,stdin,timeout,maxBuffer){
    operations.push([args[0],timeout,maxBuffer]);
    if(args[0]==='run'){
     const name=args[args.indexOf('--name')+1];
     names.push(name);
     const result=docker(args,stdin,timeout,maxBuffer);
     profiles.push(JSON.parse(docker(['inspect','--format','{{json .HostConfig}}',name])));
     return result;
    }
    return docker(args,stdin,timeout,maxBuffer);
   }});
  const parse=source=>method==='ast'?parsers.ast('boundary.mjs',source):parsers[method](source);
  const good=parse(input),syntax=parse(bad);
  assert.equal(good.parsed,true);
  assert.equal(syntax.parsed,false);
  if(method==='ast')assert.equal(syntax.findings[0].rule,'AST000');
  assert.throws(()=>parse(input+'a'),/Invalid sandbox input/);
  assert.deepEqual(operations,Array.from({length:2},()=>[
   ['run',15000,maxOutput],['rm',10000,4096],['ps',10000,4096]
  ]).flat());
  for(const cfg of profiles){
   assert.equal(cfg.Memory,memory*1024*1024);
   assert.equal(cfg.MemorySwap,cfg.Memory);
   assert.equal(cfg.NanoCpus,500000000);
   assert.equal(cfg.PidsLimit,pids);
   assert.equal(cfg.ReadonlyRootfs,true);
   assert.equal(cfg.NetworkMode,'none');
   assert.equal(cfg.Privileged,false);
  }
  for(const name of names)assert.equal(docker(['ps','-aq','--filter','name=^/'+name+'$']).toString('utf8').trim(),'');
 });
});

test('R-10 contradictory or incomplete syntax adapter results cannot certify a file',async t=>{
 for(const [ext,adapter] of [['py','pythonSyntax'],['yml','yamlSyntax'],['rb','rubySyntax'],['json','jsonSyntax']])await t.test(ext,async()=>{
  for(const payload of [{parsed:true,line:1},{parsed:true},{parsed:true,line:null,extra:'SYNTHETIC-PRIVATE'},
                        {parsed:false,line:0},{parsed:false,line:1.5},{parsed:false,line:'2'}]){
   const result=await inspect({...mock([entry('valid.'+ext)]),[adapter]:()=>payload});
   assert.equal(result.checked,0);
   assert.equal(result.complete,false);
   assert.equal(result.blocking,false);
   assert.equal(result.rows[0].reason,'parser-result-invalid');
   assert.deepEqual(result.rows[0].findings,[]);
   assert.doesNotMatch(render(result),/SYNTHETIC-PRIVATE/);
  }
  const clean=await inspect({...mock([entry('valid.'+ext)]),[adapter]:()=>({parsed:true,line:null})});
  assert.equal(clean.checked,1);
  assert.equal(clean.complete,true);
 });
});

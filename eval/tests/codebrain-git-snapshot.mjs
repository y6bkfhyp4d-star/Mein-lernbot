// Offline verification of the GitHub Actions synthetic merge commit.
// No GitHub API, no credentials. Never execute inspected source.
import {execFileSync} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {inspect,render,gitBlobHash} from '../../.github/scripts/neryx-codebrain.mjs';
import {createSandboxParsers} from '../../.github/scripts/neryx-sandbox.mjs';
const SHA=/^[a-f0-9]{40}$/i;
const run=(args,maxBuffer=131072,binary='git')=>execFileSync(binary,['--no-replace-objects',...args],{encoding:'buffer',maxBuffer,timeout:8000,killSignal:'SIGKILL',stdio:['ignore','pipe','pipe'],env:{PATH:process.env.PATH||'/usr/bin:/bin',LANG:'C.UTF-8',GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:'/dev/null',GIT_TERMINAL_PROMPT:'0',GIT_NO_LAZY_FETCH:'1'}});
const safeFile=p=>typeof p==='string'&&p.length<241&&!/[\x00-\x1f\x7f\\]/.test(p)&&!p.startsWith('/')&&!p.split('/').some(x=>!x||x==='.'||x==='..');
// Candidate-only inventory corroboration. Unlike the synthetic-merge adapter,
// a REST PR list is compared to the PR head relative to its common ancestor.
const maxRestInventory=30, maxGitTransitions=2*maxRestInventory;
const inventoryFailure=()=>{throw Error('PR REST inventory cannot be corroborated');};
export function derivePrHeadInventory({base,head,git=run,ancestorOnly=false}={}){
 if(typeof base!=='string'||typeof head!=='string'||!SHA.test(base)||!SHA.test(head))inventoryFailure();
 base=base.toLowerCase();head=head.toLowerCase();
 try{
  const read=args=>git(args).toString('utf8').trim();
  if(read(['rev-parse','--verify',base+'^{commit}'])!==base||
   read(['rev-parse','--verify',head+'^{commit}'])!==head)inventoryFailure();
  let mergeBase;
  if(ancestorOnly){
   // A witnessed parent chain proves base is the unique merge-base even with
   // shallow boundaries elsewhere. Never use a guessed base in this pilot.
   git(['merge-base','--is-ancestor',base,head]);
   mergeBase=base;
  }else{
   if(read(['rev-parse','--is-shallow-repository'])!=='false')inventoryFailure();
   mergeBase=read(['merge-base','--all',base,head]);
  }
  if(!SHA.test(mergeBase))inventoryFailure();
  const raw=git(['diff','--raw','-z','--no-renames','--no-relative','--ignore-submodules=none',
   '--no-ext-diff','--no-textconv','--no-color','--abbrev=40',mergeBase,head,'--'],131072);
  return verifyRawGitInventory({base,head,mergeBase,raw});
 }catch{inventoryFailure();}
}
function verifyRawGitInventory({base,head,mergeBase,raw}){
 if(!Buffer.isBuffer(raw)||raw.length>131072)inventoryFailure();
 if(raw.length===0)return Object.freeze({base,head,mergeBase,files:Object.freeze([])});
 const decoded=raw.toString('utf8');
 if(!Buffer.from(decoded,'utf8').equals(raw))inventoryFailure();
 const entries=decoded.split('\0');
 if(entries.pop()!==''||entries.length===0||entries.length%2||entries.length>2*maxGitTransitions)inventoryFailure();
 const files=[],seen=new Set(),zero='0'.repeat(40);
 const regular=mode=>mode==='100644'||mode==='100755';
 for(let i=0;i<entries.length;i+=2){
  const path=entries[i+1];
  const meta=/^:([0-7]{6}) ([0-7]{6}) ([a-f0-9]{40}) ([a-f0-9]{40}) ([AMD])$/.exec(entries[i]);
  if(!meta||!safeFile(path)||seen.has(path))inventoryFailure();
  seen.add(path);
  const [,oldMode,newMode,oldSha,newSha,change]=meta;
  const before=regular(oldMode)&&oldSha!==zero, after=regular(newMode)&&newSha!==zero;
  if(change==='A'?!(oldMode==='000000'&&oldSha===zero&&after):
   change==='D'?!(before&&newMode==='000000'&&newSha===zero):!(before&&after))inventoryFailure();
  files.push(Object.freeze({filename:path,status:{A:'added',M:'modified',D:'removed'}[change],sha:change==='D'?null:newSha,beforeSha:change==='A'?null:oldSha,
   beforeMode:change==='A'?null:oldMode,mode:change==='D'?null:newMode}));
 }
 return Object.freeze({base,head,mergeBase,files:Object.freeze(files)});
}
const publicGitImage='buildpack-deps@sha256:7f1df9258f51f0379175ec1c069f66b5b93b4b86c8a2e796a084cfc689262160';
const publicGitRoot='https://github.com/y6bkfhyp4d-star/Mein-lernbot.git';
const inventoryMagic='NERYX-GIT-1';
const publicDiffCap=130000;
// The fixed container exports only authorized event IDs and bounded diff bytes.
// A successful Docker exit plus cleanup is necessary, never sufficient for REST coverage.
const publicGitScript=String.raw`
set -euo pipefail
export PATH=/usr/bin:/bin LANG=C GIT_CONFIG_NOSYSTEM=1 GIT_CONFIG_GLOBAL=/dev/null GIT_TERMINAL_PROMPT=0 GIT_NO_LAZY_FETCH=1
base="$1"
head="$2"
repo="$3"
cap="$4"
for path in / /tmp /var/tmp /etc /dev /dev/shm /dev/mqueue /run; do
 [[ ! -w "$path" ]] || exit 21
done
[[ -w /scratch ]] && [[ "$(stat -f -c %T /scratch)" == tmpfs ]]
git init -q --bare --template= /scratch/objects.git
cd /scratch/objects.git
SECONDS=0
for stage in --depth=64 --deepen=64; do
 left=$((30-SECONDS))
 (( left >= 1 )) || exit 22
 timeout --kill-after=3s "$left" git --no-replace-objects -c fetch.fsckObjects=true -c http.followRedirects=false \
  -c protocol.allow=never -c protocol.https.allow=always fetch -q --no-tags --no-recurse-submodules \
  --no-write-fetch-head "$stage" --filter=blob:none "$repo" "+$base:refs/neryx/base" "+$head:refs/neryx/head"
 [[ "$(git --no-replace-objects rev-parse --verify refs/neryx/base^{commit})" == "$base" ]]
 [[ "$(git --no-replace-objects rev-parse --verify refs/neryx/head^{commit})" == "$head" ]]
 if git --no-replace-objects merge-base --is-ancestor "$base" "$head"; then
  (ulimit -f 128; git --no-replace-objects diff --raw -z --no-renames --no-relative --ignore-submodules=none \
    --no-ext-diff --no-textconv --no-color --abbrev=40 "$base" "$head" -- > /scratch/diff)
  size="$(wc -c < /scratch/diff)"
  (( size <= cap )) || exit 24
  printf 'NERYX-GIT-1\0%s\0%s\0%s\0' "$base" "$head" "$size"
  cat /scratch/diff
  exit 0
 fi
done
exit 23
`;
function readPublicWire({wire,base,head}){
 if(!Buffer.isBuffer(wire)||wire.length>131072)inventoryFailure();
 const prefix=Buffer.from(inventoryMagic+'\0'+base+'\0'+head+'\0');
 if(!wire.subarray(0,prefix.length).equals(prefix))inventoryFailure();
 const tail=wire.subarray(prefix.length), zero=tail.indexOf(0);
 if(zero<1||zero>6)inventoryFailure();
 const length=tail.subarray(0,zero).toString('utf8');
 const raw=tail.subarray(zero+1);
 if(!/^(?:0|[1-9][0-9]{0,5})$/.test(length)||Number(length)!==raw.length||raw.length>publicDiffCap)inventoryFailure();
 return verifyRawGitInventory({base,head,mergeBase:base,raw});
}
function callPublicDocker(args,timeout,maxBuffer){
 return execFileSync('/usr/bin/docker',args,{encoding:'buffer',timeout,maxBuffer,killSignal:'SIGKILL',
  stdio:['ignore','pipe','pipe'],env:{PATH:'/usr/bin:/bin',LANG:'C.UTF-8'}});
}
export function acquirePublicPrInventory({repo,base,head,invoke=callPublicDocker,remainingWorkMs}={}){
 if(repo!=='y6bkfhyp4d-star/Mein-lernbot'||typeof base!=='string'||typeof head!=='string'||
  !SHA.test(base)||!SHA.test(head))inventoryFailure();
 base=base.toLowerCase();head=head.toLowerCase();
 // Start only if the caller's work deadline has a usable remainder.
 const remaining=remainingWorkMs===undefined?35000:remainingWorkMs();
 if(!Number.isSafeInteger(remaining)||remaining<1)inventoryFailure();
 const workTimeout=Math.min(35000,remaining);
 const name='neryx-inventory-'+randomUUID();
 let expected,removed=false,absent=false;
 try{
  const args=['run','--name',name,'--pull','never','--platform','linux/amd64','--init','--ipc','none','--network','bridge',
   '--read-only','--cap-drop','ALL','--security-opt','no-new-privileges:true','--user','65534:65534',
   '--memory','128m','--memory-swap','128m','--cpus','0.5','--pids-limit','16','--log-driver','none',
   '--tmpfs','/scratch:rw,noexec,nosuid,nodev,size=64m,uid=65534,gid=65534,mode=0700',
   '--tmpfs','/dev/mqueue:ro,noexec,nosuid,nodev,size=4k,mode=0555',
   '--env','HOME=/scratch','--env','TMPDIR=/scratch','--env','XDG_CACHE_HOME=/scratch/cache',
   '--entrypoint','/bin/bash',publicGitImage,'-c',publicGitScript,'neryx-inventory',base,head,publicGitRoot,String(publicDiffCap)];
  expected=readPublicWire({wire:invoke(args,workTimeout,131072),base,head});
 }catch{/* No source, stderr or result escapes a refused acquisition. */}
 finally{
  try{removed=Buffer.isBuffer(invoke(['rm','-f',name],10000,4096));}catch{}
  try{const r=invoke(['ps','-aq','--filter','name=^/'+name+'$'],10000,4096);absent=Buffer.isBuffer(r)&&r.toString('utf8').trim()==='';}catch{}
 }
 if(!expected||!removed||!absent)inventoryFailure();
 return expected;
}
export function derivePublicPrInventory({directory,base,head}={}){
 if(typeof directory!=='string'||!directory.startsWith('/')||/[\x00-\x1f]/.test(directory))inventoryFailure();
 const git=(args,limit)=>run(['--git-dir='+directory,...args],limit,'/usr/bin/git');
 return derivePrHeadInventory({base,head,git,ancestorOnly:true});
}
export function assertPrRestInventory({expected,metadata,files}={}){
 if(!expected||metadata?.state!=='open'||metadata.base?.ref!=='main'||
  metadata.base?.sha!==expected.base||metadata.head?.sha!==expected.head||
  !Array.isArray(files)||files.length>maxRestInventory||metadata.changed_files!==files.length)inventoryFailure();
 const remaining=new Map(expected.files.map(row=>[row.filename,row]));
 const counts=new Map();
 for(const entry of expected.files){
  if(entry.status==='modified')continue;
  const sha=entry.status==='added'?entry.sha:entry.beforeSha;
  const pair=counts.get(sha)??{added:0,removed:0};
  pair[entry.status]++;
  counts.set(sha,pair);
 }
 for(const file of files){
  const entry=remaining.get(file?.filename);
  if(!entry)inventoryFailure();
  if(file.status==='renamed'){
   const source=remaining.get(file.previous_filename), pair=counts.get(entry.sha);
   // Normalize only an unchanged one-to-one delete/add pair with verified IDs.
   if(source?.status!=='removed'||entry.status!=='added'||source.beforeSha!==entry.sha||
    file.sha!==entry.sha||pair?.added!==1||pair?.removed!==1)inventoryFailure();
   remaining.delete(source.filename);
  }else{
   // A deletion binds the earlier ID only; it is not eligible for content scan.
   const sha=entry.status==='removed'?entry.beforeSha:entry.sha;
   if(file.status!==entry.status||file.sha!==sha||Object.hasOwn(file,'previous_filename'))inventoryFailure();
  }
  remaining.delete(entry.filename);
 }
 if(remaining.size)inventoryFailure();
 return expected.files.length===0?'VALID_EMPTY':'MATCHED';
}
export async function inspectGitSnapshot({repo,number,expectedHead,expectedBase,expectedMerge,git=run,ast=null,pythonSyntax,yamlSyntax,jsonSyntax,rubySyntax}){
 if(!/^[\w.-]+\/[\w.-]+$/.test(repo||'')||!Number.isSafeInteger(number)||number<1||number>1000000||!SHA.test(expectedHead||'')||!SHA.test(expectedBase||'')||!SHA.test(expectedMerge||''))throw Error('Invalid snapshot context');
 const txt=args=>git(args).toString('utf8').trim();
 const merge=txt(['rev-parse','HEAD']);
 if(!SHA.test(merge)||merge.toLowerCase()!==expectedMerge.toLowerCase())throw Error('PR merge snapshot identity mismatch');
 const parents=txt(['rev-list','--parents','-n','1',merge]).split(' ');
 if(parents.length!==3||parents.some(x=>!SHA.test(x))||parents[0]!==merge)throw Error('Invalid merge parent inventory');
 const [,base,head]=parents;
 if(base.toLowerCase()!==expectedBase.toLowerCase()||head.toLowerCase()!==expectedHead.toLowerCase())throw Error('PR merge snapshot head or base mismatch');
 const diff=git(['diff','--no-ext-diff','--no-textconv','--name-status','-z','--no-renames',base,merge],131072);
 if(!Buffer.isBuffer(diff))throw Error('Invalid git diff output');
 if(diff.length===0){
  if(txt(['rev-parse','HEAD'])!==merge)throw Error('Snapshot HEAD changed during inspection');
  return {result:{number,sha:head,rows:[],checked:0,complete:false,blocking:false},merge,base,head};
 }
 const decoded=diff.toString('utf8');
 if(!Buffer.from(decoded,'utf8').equals(diff))throw Error('Invalid git diff encoding');
 const entries=decoded.split('\0');
 if(entries.at(-1)!=='')throw Error('Invalid git diff output');
 entries.pop();
 if(entries.length===0||entries.length%2)throw Error('Invalid git diff entries');
 const files=[];
 const paths=new Set();
 for(let i=0;i<entries.length;i+=2){
  const [status,path]=[entries[i],entries[i+1]];
  if(!/^[AMD]$/.test(status)||!safeFile(path)||paths.has(path))throw Error('Unsupported git diff entry');
  paths.add(path);
  let sha='0'.repeat(40);
  if(status==='A'||status==='M'){
   sha=txt(['rev-parse','--verify',merge+':'+path]);
   if(!SHA.test(sha))throw Error('Invalid git blob SHA');
  }
  files.push({filename:path,status:status==='A'?'added':status==='M'?'modified':'removed',sha});
 }
 if(files.length>30)throw Error('Snapshot has too many changes');
 const pr={state:'open',base:{ref:'main'},head:{sha:head},changed_files:files.length};
 const prefix='https://api.github.com/repos/'+repo;
 const request=async(url,options)=>{
  if(url===prefix+'/pulls/'+number)return new Response(JSON.stringify(pr));
  if(url===prefix+'/pulls/'+number+'/files?per_page=100')return new Response(JSON.stringify(files));
  if(!url.startsWith(prefix+'/git/blobs/'))throw Error('Unexpected snapshot transport request');
  const sha=url.slice((prefix+'/git/blobs/').length);
  if(!SHA.test(sha))throw Error('Invalid snapshot blob ID');
  if(!files.some(f=>f.sha===sha))throw Error('Blob not in changed file list');
  const size=Number(txt(['cat-file','-s',sha]));
  if(!Number.isSafeInteger(size)||size<0)throw Error('Invalid git blob size');
  const bytes=size>70000?Buffer.alloc(0):git(['cat-file','blob',sha],73728);
  if(size<=70000&&bytes.length!==size)throw Error('Git blob length mismatch');
  if(size<=70000){
   const actual=gitBlobHash(bytes);
   if(actual!==sha.toLowerCase())throw Error('Git blob content hash mismatch');
  }
  const payload={sha,encoding:'base64',size,content:bytes.toString('base64')};
  return new Response(JSON.stringify(payload));
 };
 const result=await inspect({repo,number,anonymous:true,request,ast,pythonSyntax,yamlSyntax,jsonSyntax,rubySyntax});
 if(txt(['rev-parse','HEAD'])!==merge)throw Error('Snapshot HEAD changed during inspection');
 if(!snapshotMatchesFiles(result,files))throw Error('Snapshot result file mismatch');
 return {result,merge,base,head};
}
// Compare scanner output against the independently enumerated Git changes.
export function snapshotMatchesFiles(result,files){
 if(!Array.isArray(files)||!files.length||!Array.isArray(result?.rows)||result.rows.length!==files.length)return false;
 const expected=new Map();
 for(const f of files){
  if(!safeFile(f?.filename)||expected.has(f.filename)||!['added','modified','removed'].includes(f.status))return false;
  expected.set(f.filename,f.status);
 }
 for(const row of result.rows){
  if(!row||!expected.has(row.file))return false;
  const removed=expected.get(row.file)==='removed';
  const deletion=row.status==='skipped'&&row.reason==='not-added-or-modified';
  if(removed!==deletion||(!removed&&row.reason==='not-added-or-modified'))return false;
  expected.delete(row.file);
 }
 return expected.size===0;
}
// Unsupported or deleted files remain disclosed; truncated or failed supported scans cannot pass.
function validEvidenceFinding(f){
 return !!f&&typeof f.rule==='string'&&!!f.rule&&typeof f.label==='string'&&
  ['confirmed','heuristic'].includes(f.kind)&&(
   (Number.isSafeInteger(f.line)&&f.line>0)||
   (f.line===null&&((f.rule==='YAML000'&&f.kind==='confirmed')||(f.rule==='YAML-WARN'&&f.kind==='heuristic')))
  );
}
export const snapshotPasses=r=>{
 if(!r||!Array.isArray(r.rows)||typeof r.complete!=='boolean'||typeof r.blocking!=='boolean')return false;
 const seen=new Set();
 for(const row of r.rows){
  if(!row||!safeFile(row.file)||seen.has(row.file)||!Array.isArray(row.findings)||row.findings.length>40)return false;
  seen.add(row.file);
  if(row.findings.some(f=>!validEvidenceFinding(f)))return false;
  if(row.status==='skipped'&&row.findings.length)return false;
 }
 if(r.blocking!==r.rows.some(x=>x.findings.some(f=>f.kind==='confirmed')))return false;
 const checked=r.rows.filter(x=>x?.status==='checked').length;
 if(!checked||checked!==r.checked||r.complete!==r.rows.every(x=>x?.status==='checked')||r.blocking)return false;
 return r.rows.every(x=>x?.status==='checked'||
  (x?.status==='skipped'&&typeof x.file==='string'&&safeFile(x.file)&&(
   (x.reason==='unsupported-type'&&!/\.(?:js|mjs|cjs|json|ya?ml|py|rb)$/i.test(x.file))||
   x.reason==='not-added-or-modified'
  )));
};
// Intentional unsupported skips are distinct from incomplete attempted scans.
export const snapshotOutcome=r=>!snapshotPasses(r)?'INCOMPLETE':r.complete?'COMPLETE':'PARTIAL_UNSUPPORTED';
// Coverage and findings are separate dimensions; a confirmed finding does
// not erase the fact that a file was examined. Never certify a security review.
export function snapshotEvidence({scope,base,head,result,merge}){
 if(!['ENDPOINT_TREE_DIFF','SYNTHETIC_MERGE_DIFF'].includes(scope)||!SHA.test(base||'')||!SHA.test(head||'')||
 (scope==='SYNTHETIC_MERGE_DIFF'?!SHA.test(merge||''):merge!==undefined)||
 result?.sha!==head||!Number.isSafeInteger(result.number)||result.number<1||result.number>1000000||
 !Array.isArray(result.rows)||(result.rows.length===0&&scope!=='SYNTHETIC_MERGE_DIFF')||result.rows.length>30)throw Error('Invalid evidence context');
 const counts={inventory:result.rows.length,checked:0,unsupported:0,deleted:0,incomplete:0,confirmed:0,heuristic:0};
 const excluded={documentation:0,otherUnsupported:0};
 const seen=new Set();
 for(const row of result.rows){
  if(!row||!safeFile(row.file)||seen.has(row.file)||!['checked','skipped','error'].includes(row.status)||
   typeof row.reason!=='string'||!/^[a-z-]{1,48}$/.test(row.reason)||!Array.isArray(row.findings)||row.findings.length>40)throw Error('Invalid evidence row');
  seen.add(row.file);
  if(row.status==='checked')counts.checked++;
  else if(row.status==='skipped'&&row.reason==='unsupported-type'&&!/\.(?:js|mjs|cjs|json|ya?ml|py|rb)$/i.test(row.file)&&!row.findings.length){
   counts.unsupported++;
   if(/\.md$/i.test(row.file))excluded.documentation++;
   else excluded.otherUnsupported++;
  }
  else if(row.status==='skipped'&&row.reason==='not-added-or-modified'&&!row.findings.length)counts.deleted++;
  else counts.incomplete++;
  for(const f of row.findings){
   if(!validEvidenceFinding(f))throw Error('Invalid evidence finding');
   counts[f.kind]++;
  }
 }
 if(result.checked!==counts.checked||result.complete!==(counts.inventory>0&&counts.checked===counts.inventory)||result.blocking!==(counts.confirmed>0))throw Error('Inconsistent evidence counters');
 const coverage=counts.incomplete||!counts.checked?'INCOMPLETE':counts.unsupported||counts.deleted?'PARTIAL_UNSUPPORTED':'COMPLETE';
 return Object.freeze({schema:'neryx.scan-evidence.v1',scope,base,head,...(merge?{merge}:{}),number:result.number,coverage,
  verdict:coverage==='INCOMPLETE'?'INCOMPLETE':counts.confirmed?'CONFIRMED_FINDINGS':'NO_CONFIRMED_FINDINGS',
  gate:snapshotOutcome(result),counts:Object.freeze(counts),excluded:Object.freeze(excluded),securityCertified:false});
}
// Reporting only: a skip-only inventory does not make the gate pass.
export function snapshotCompletionNote({counts}){
 if(counts.inventory===0)return 'Gültig leeres Inventar: 0 prüfbare Dateien; Gate bleibt INCOMPLETE.';
 return counts.inventory>0&&counts.checked===0&&counts.incomplete===0&&counts.unsupported+counts.deleted===counts.inventory
  ?'0 prüfbare Dateien (nur nicht unterstützte oder gelöschte Dateien); Gate bleibt INCOMPLETE.'
  :'';
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{
  const number=Number(process.env.CODEBRAIN_PR_NUMBER);
  const parsers=createSandboxParsers({stage:process.env.CODEBRAIN_SANDBOX_STAGE});
  const data=await inspectGitSnapshot({repo:process.env.GITHUB_REPOSITORY,number,expectedHead:process.env.CODEBRAIN_PR_HEAD_SHA,expectedBase:process.env.CODEBRAIN_PR_BASE_SHA,expectedMerge:process.env.CODEBRAIN_PR_MERGE_SHA,...parsers});
  const evidence=snapshotEvidence({scope:'SYNTHETIC_MERGE_DIFF',...data});
  const note=snapshotCompletionNote(evidence);
  console.log('NERYX_SCAN_EVIDENCE '+JSON.stringify(evidence));
  if(note)console.log('NERYX SNAPSHOT: '+note);
  console.log('NERYX SNAPSHOT: OS sandbox active for Python, YAML, JSON, Ruby and Acorn');
  console.log('NERYX SNAPSHOT ONLY: merge='+data.merge+' PR-head='+data.head+' files='+data.result.rows.length+' checked='+data.result.checked+' skipped='+data.result.rows.filter(x=>x.status==='skipped').length+' errors='+data.result.rows.filter(x=>x.status==='error').length+' complete='+data.result.complete+' outcome='+snapshotOutcome(data.result));
  // C27: path and reason are sanitized, source content is never logged.
  for(const row of data.result.rows.filter(x=>x.status!=='checked')){
   const safeName=typeof row.file==='string'&&safeFile(row.file)?row.file:'[invalid-path]';
   const safeReason=typeof row.reason==='string'&&/^[a-z-]{1,48}$/.test(row.reason)?row.reason:'unknown';
   console.log('NERYX SNAPSHOT EXCEPTION: '+row.status+' '+safeReason+' '+safeName);
  }
  // Bounded diagnostic metadata only; never print source or parser exceptions.
  for(const row of data.result.rows){
   for(const finding of row.findings){
    console.log('NERYX SNAPSHOT FINDING '+JSON.stringify({file:row.file.replace(/[^\p{L}\p{N} ./_-]/gu,'_').slice(0,240),rule:finding.rule,line:finding.line,kind:finding.kind}));
   }
  }
  if(process.env.GITHUB_STEP_SUMMARY){
   const {appendFileSync}=await import('node:fs');
   appendFileSync(process.env.GITHUB_STEP_SUMMARY,'# NERYX CodeBrain: lokaler PR-Merge-Snapshot (ohne GitHub API)\n\n**Kein Live-API-Nachweis, kein unabhängiger Sicherheitsreview.**\n\n'+'**Snapshot-Abdeckung: '+snapshotOutcome(data.result)+'** (COMPLETE=alle geprüft; PARTIAL_UNSUPPORTED=nur ausdrücklich ausgelassene Dateien; INCOMPLETE=keine vollständige Prüfung möglich).\n\n'+(note?note+'\n\n':'')+render(data.result));
  }
  if(!snapshotPasses(data.result))process.exitCode=1;
 }catch{
  console.error('NERYX SNAPSHOT: verification incomplete');
  process.exitCode=1;
 }
}

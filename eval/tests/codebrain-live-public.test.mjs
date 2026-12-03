// Credential-free, unprivileged, opt-in smoke against the triggering public PR.
// Caution: the pull_request workflow runs test code from the PR checkout, but has
// permissions: {} and no secrets. It is NOT a privileged trusted-code review.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createSandboxParsers} from '../../.github/scripts/neryx-sandbox.mjs';
import {inspect,render} from '../../.github/scripts/neryx-codebrain.mjs';
import {githubRateLimitDiagnostic,formatGithubRateLimitDiagnostic,isPublicApiRateLimit} from './codebrain-rate-limit-diagnostics.mjs';
import {appendFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {assertPrRestInventory,acquirePublicPrInventory} from './codebrain-git-snapshot.mjs';
import {requestWithRateLimitRetry} from './codebrain-rate-limit-retry.mjs';

// Only this unprivileged diagnostic adds a transport-level inventory check.
// The shared scanner independently checks row count, uniqueness and PR metadata.
const notCorroborated=()=>{throw Error('PR REST inventory cannot be corroborated');};
class PublicBudgetError extends Error{
 constructor(kind){super('Public scan resource budget exceeded: '+kind);this.kind=kind;}
}
function publicScanBudget({now=()=>performance.now(),ms=60_000,byteLimit=6*1024*1024,requestLimit=34,waitFor=delay}={}){
 const expires=now()+ms;
 let bytes=0,requests=0,failure;
 const stop=kind=>{failure??=new PublicBudgetError(kind);throw failure;};
 const remaining=()=>{
  if(failure)throw failure;
  const left=Math.floor(expires-now());
  if(left<1)stop('deadline');
  return left;
 };
 return Object.freeze({
  remaining,
  startRequest(){
   const timeout=Math.min(15_000,remaining());
   if(requests>=requestLimit)stop('requests');
   requests++;
   return AbortSignal.timeout(timeout);
  },
  charge(count){
   remaining();
   bytes+=count;
   if(bytes>byteLimit)stop('response-bytes');
  },
  async sleep(wait){
   if(wait>=remaining())stop('deadline');
   if(requests>=requestLimit)stop('requests');
   await waitFor(wait);
   remaining();
  },
  stats:()=>({bytes,requests})
 });
}
function acquireWithinWorkDeadline(context,budget){
 try{
  return acquirePublicPrInventory({...context,remainingWorkMs:budget.remaining});
 }finally{
  // Do not return an inventory or hide deadline expiry during Git or cleanup.
  // Container cleanup has its own bounds and does not consult the work clock.
  budget.remaining();
 }
}
async function boundedPublicResponse(response,limit,{json=false,budget}={}){
 const length=Number(response.headers.get('content-length'));
 if(!response.body||length>limit){
  await response.body?.cancel().catch(()=>{});
  notCorroborated();
 }
 const reader=response.body.getReader(), chunks=[];
 let total=0;
 try{
  while(true){
   budget?.remaining();
   const {done,value}=await reader.read();
   if(done)break;
   budget?.charge(value.byteLength);
   total+=value.byteLength;
   if(total>limit)notCorroborated();
   chunks.push(value);
  }
  budget?.remaining();
  const bytes=Buffer.concat(chunks,total);
  const object=json?JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)):undefined;
  return {object,response:new Response(bytes,{status:response.status,headers:response.headers})};
 }catch(err){
  await reader.cancel().catch(()=>{});
  if(err instanceof PublicBudgetError)throw err;
  budget?.remaining();
  notCorroborated();
 }
}
function publicRequest({repo,number,fetchResponse=fetch,onRetry,expected,onInventory,budget}){
 const base='https://api.github.com/repos/'+repo;
 const pr=base+'/pulls/'+number, inventory=pr+'/files?per_page=100';
 let metadata;
 return async(url,options)=>{
  assert.ok(url.startsWith(base+'/'));
  const headers=new Headers(options.headers);
  assert.ok(!headers.has('Authorization'),'Anonymous smoke must not send bearer tokens');
  headers.set('User-Agent','NERYX-CodeBrain-public-smoke');
  const response=await requestWithRateLimitRetry(
   ()=>fetchResponse(url,{headers,credentials:'omit',redirect:'error',signal:budget?budget.startRequest():AbortSignal.timeout(15000)}),
   budget?{onRetry,sleep:budget.sleep,maxWaitMs:Math.min(20_000,budget.remaining())}:{onRetry}
  );
  // No server-provided URL is followed. With the scanner's 30-file cap this
  // request must fit one 100-entry page; partial success is not a valid list.
  if(url===inventory&&response.ok&&(response.status!==200||response.headers.has('Link'))){
   await response.body?.cancel().catch(()=>{});
   if(expected)notCorroborated();
   throw Error('Unexpected public GitHub inventory pagination or status');
  }
  try{budget?.remaining();}catch(err){await response.body?.cancel().catch(()=>{});throw err;}
  if(budget&&(!response.ok||response.redirected)){
   await response.body?.cancel().catch(()=>{});
   return response;
  }
  if(expected&&response.ok&&(url===pr||url===inventory)){
   if(response.redirected||response.status!==200)notCorroborated();
   const bounded=await boundedPublicResponse(response,url===pr?65536:4194304,{json:true,budget});
   if(url===pr){
    const value=bounded.object;
    if(value?.state!=='open'||value.base?.ref!=='main'||value.base?.sha!==expected.base||
     value.head?.sha!==expected.head||!Number.isInteger(value.changed_files))notCorroborated();
    if(!metadata)metadata=value;
   }else{
    const outcome=assertPrRestInventory({expected,metadata,files:bounded.object});
    onInventory?.(outcome);
    if(outcome!=='MATCHED')notCorroborated();
   }
   return bounded.response;
  }
  if(budget&&response.ok&&url.startsWith(base+'/git/blobs/'))return (await boundedPublicResponse(response,98304,{budget})).response;
  return response;
 };
}

test('public REST inventory contract (simulated transport)',async t=>{
 const repo='fixture/snapshot',number=1;
 const initial={state:'open',head:{sha:'a'.repeat(40)},base:{ref:'main',sha:'b'.repeat(40)},changed_files:1};
 const row={filename:'README.txt',status:'modified',sha:'c'.repeat(40)};
 const duplicate={...initial,changed_files:2};
 const invalidResponse={message:'Unexpected public GitHub inventory pagination or status'};
 const scenarios=[
  ['positive: one response, stable metadata',{},null,3],
  ['unexpected pagination', {headers:{Link:'<https://example.invalid/page2>; rel="next"'}},invalidResponse,2],
  ['empty pagination header is still present',{headers:{Link:''}},invalidResponse,2],
  ['partial success status',{status:206},invalidResponse,2],
  ['quota response is not a successful inventory',{status:403},{message:'GitHub HTTP 403'},2],
  ['rate-limit status is preserved',{status:429},{message:'GitHub HTTP 429'},2],
  ['truncated count',{rows:[]},{message:'Unvollständige Dateiliste'},2],
  ['duplicate paths at correct count',{first:duplicate,rows:[row,row]},{message:'Invalid or duplicate file inventory'},2],
  ['head changed during review',{final:{...initial,head:{sha:'d'.repeat(40)}}},{message:'PR changed during review'},3],
  ['base changed during review',{final:{...initial,base:{ref:'main',sha:'d'.repeat(40)}}},{message:'PR changed during review'},3],
  ['file count changed during review',{final:{...initial,changed_files:2}},{message:'PR changed during review'},3]
 ];
 for(const [name,config,error,expectedRequests] of scenarios)await t.test(name,async()=>{
  const paths=[];
  const request=publicRequest({repo,number,fetchResponse:async(url,options)=>{
   assert.equal(options.redirect,'error');
   assert.equal(options.credentials,'omit');
   assert.equal(options.headers.has('Authorization'),false);
   const path=new URL(url).pathname+new URL(url).search;
   paths.push(path);
   const pr='/repos/'+repo+'/pulls/'+number;
   if(paths.length===1){assert.equal(path,pr);return Response.json(config.first??initial);}
   if(paths.length===2){
    assert.equal(path,pr+'/files?per_page=100');
    return Response.json(config.rows??[row],{status:config.status??200,headers:config.headers});
   }
   assert.equal(path,pr);
   return Response.json(config.final??initial);
  }});
  const result=inspect({repo,number,anonymous:true,request});
  if(error)await assert.rejects(result,error);
  else assert.deepEqual((await result).rows.map(x=>x.file),[row.filename]);
  assert.equal(paths.length,expectedRequests);
 });
});

test('public inventory pilot blocks inconsistent data before scanner completion',async t=>{
 const repo='fixture/snapshot',number=97;
 const base='b'.repeat(40),head='a'.repeat(40),sha='c'.repeat(40);
 const metadata={state:'open',head:{sha:head},base:{ref:'main',sha:base},changed_files:1};
 const row={filename:'README.txt',status:'modified',sha};
 const expected={base,head,files:[row]};
 const reject={message:'PR REST inventory cannot be corroborated'};
 for(const [name,first,files,want,requests] of [
  ['matched exact response is passed to the scanner',metadata,[row],null,3],
  ['mismatched blob fails before any scan',metadata,[{...row,sha:base}],reject,2],
  ['missing path fails before any scan',metadata,[],reject,2],
  ['different event head is not scanned',{...metadata,head:{sha:base}},[row],reject,1],
  ['over-limit inventory cannot be buffered',metadata,[{...row,patch:'x'.repeat(4194304)}],reject,2]
 ])await t.test(name,async()=>{
  let count=0,outcome;
  const request=publicRequest({repo,number,expected,onInventory:value=>{outcome=value;},fetchResponse:async url=>{
   count++;
   return Response.json(url.endsWith('/files?per_page=100')?files:first);
  }});
  const scan=inspect({repo,number,anonymous:true,request});
  if(want){await assert.rejects(scan,want);assert.equal(outcome,undefined);}
  else{assert.equal((await scan).rows[0].file,row.filename);assert.equal(outcome,'MATCHED');}
  assert.equal(count,requests);
 });
});

test('R-13 public candidate budgets cannot become successful scan results',async t=>{
 const repo='fixture/snapshot',number=97;
 const base='b'.repeat(40),head='a'.repeat(40),source='{}';
 const sha=createHash('sha1').update('blob '+Buffer.byteLength(source)+'\0'+source).digest('hex');
 const metadata={state:'open',head:{sha:head},base:{ref:'main',sha:base},changed_files:1};
 const row={filename:'fixture.json',status:'modified',sha};
 const inventory=[row], expected={base,head,files:inventory};
 const blob={sha,size:Buffer.byteLength(source),encoding:'base64',content:Buffer.from(source).toString('base64')};
 const size=value=>Buffer.byteLength(JSON.stringify(value));
 const exactBytes=2*size(metadata)+size(inventory)+size(blob);
 for(const [name,limit,kind,fetches,parses] of [
  ['at exact decoded bytes and request caps',{byteLimit:exactBytes,requestLimit:4},null,4,1],
  ['blob crosses cumulative byte cap',{byteLimit:size(metadata)+size(inventory)+size(blob)-1},'response-bytes',3,0],
  ['final metadata request would exceed cap',{requestLimit:3},'requests',3,1],
  ['deadline passes in a synchronous parser',{ms:5},'deadline',3,1]
 ])await t.test(name,async()=>{
  let now=0,requests=0,parsed=0;
  const budget=publicScanBudget({now:()=>now,...limit});
  const request=publicRequest({repo,number,expected,budget,fetchResponse:async url=>{
   requests++;
   return Response.json(url.endsWith('/files?per_page=100')?inventory:url.includes('/git/blobs/')?blob:metadata);
  }});
  const scan=inspect({repo,number,anonymous:true,request,jsonSyntax:()=>{
   parsed++;
   if(kind==='deadline')now=5;
   return {parsed:true,line:null};
  }});
  if(kind)await assert.rejects(scan,{message:'Public scan resource budget exceeded: '+kind});
  else{
   assert.equal((await scan).complete,true);
   assert.deepEqual(budget.stats(),{bytes:exactBytes,requests:4});
  }
  assert.equal(requests,fetches);
  assert.equal(parsed,parses);
 });
});

test('R-13 discarded HTTP responses release their bodies and retries use the same cap',async t=>{
 const repo='fixture/snapshot',number=97,url='https://api.github.com/repos/'+repo+'/pulls/97';
 for(const requestLimit of [1,2])await t.test(requestLimit===1?'retry is refused at the request cap':'retry counts but cancelled bodies are not decoded',async()=>{
  let called=0,cancelled=0,slept=0;
  const budget=publicScanBudget({now:()=>slept,ms:2000,requestLimit,waitFor:async ms=>{slept+=ms;}});
  const request=publicRequest({repo,number,budget,fetchResponse:async()=>{
   called++;
   const body=new ReadableStream({cancel(){cancelled++;}});
   return called===1?new Response(body,{status:429,headers:{'retry-after':'1'}}):new Response(body,{status:503});
  }});
  if(requestLimit===1)await assert.rejects(request(url,{headers:{}}),{message:'Public scan resource budget exceeded: requests'});
  else assert.equal((await request(url,{headers:{}})).status,503);
  assert.equal(called,requestLimit);
  assert.equal(cancelled,requestLimit);
  assert.equal(slept,requestLimit===1?0:1000);
  assert.deepEqual(budget.stats(),{bytes:0,requests:requestLimit});
 });
});

test('anonymously inspect triggering public PR via GitHub REST API', {skip:process.env.CODEBRAIN_LIVE_PUBLIC!=='1'}, async(t)=>{
 const repo=process.env.GITHUB_REPOSITORY;
 const number=Number(process.env.CODEBRAIN_PR_NUMBER);
 if(!/^[\w.-]+\/[\w.-]+$/.test(repo||'')||!Number.isSafeInteger(number)||number<1)throw Error('Invalid triggering PR context');
 const headers=[];
 let denial=null;
 const pilot=number===97;
 const budget=pilot?publicScanBudget():undefined;
 let expected, inventoryOutcome;
 if(pilot){
  try{
   expected=acquireWithinWorkDeadline({repo,
    base:process.env.CODEBRAIN_PR_BASE_SHA,head:process.env.CODEBRAIN_PR_HEAD_SHA},budget);
  }catch(error){
   if(error instanceof PublicBudgetError){
    console.warn('::warning::NERYX PUBLIC SCAN INCOMPLETE - resource budget: '+error.kind);
    if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,
     '## Optional public API probe: INCOMPLETE (resource budget)\n\n');
    throw error;
   }
   console.warn('::warning::NERYX INVENTORY INCONCLUSIVE - container acquisition, ancestry or cleanup not verified');
   notCorroborated();
  }
 }
 const transport=publicRequest({repo,number,expected,budget,onInventory:value=>{inventoryOutcome=value;},
  onRetry:ms=>console.log('NERYX public API: one bounded retry after '+ms+' ms')});
 const request=async(url,options)=>{
  headers.push(url);
  const response=await transport(url,options);
  if(response.status===403||response.status===429)denial=githubRateLimitDiagnostic(response);
  return response;
 };
 const parsers=createSandboxParsers({stage:process.env.CODEBRAIN_SANDBOX_STAGE,remainingRunMs:budget?.remaining});
 let result;
 try{
  result=await inspect({repo,number,anonymous:true,request,...parsers});
  budget?.remaining();
 }catch(err){
  // A budget exception inside a per-file adapter may be converted into a row.
  // Recheck the latched whole-scan state before classifying the run.
  let resource=err instanceof PublicBudgetError?err:undefined;
  try{budget?.remaining();}catch(failure){resource=failure;}
  if(resource instanceof PublicBudgetError){
   console.warn('::warning::NERYX PUBLIC SCAN INCOMPLETE - resource budget: '+resource.kind);
   if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,
    '## Optional public API probe: INCOMPLETE (resource budget)\n\n');
   throw resource;
  }
  if(/^GitHub HTTP (?:403|429)$/.test(String(err?.message))&&isPublicApiRateLimit(denial)){
   // A skipped optional probe is never a verified live result.
   const detail=formatGithubRateLimitDiagnostic(denial);
   console.warn('::warning::NERYX PUBLIC API INCONCLUSIVE - anonymous quota exhausted; offline snapshot is a separate gate');
   console.log('NERYX PUBLIC API RATE LIMIT: '+detail);
   if(process.env.GITHUB_STEP_SUMMARY)
    appendFileSync(process.env.GITHUB_STEP_SUMMARY,
     '## Optional public API probe: INCONCLUSIVE (not verified)\n\n'+
     'Anonymous GitHub throttling prevented live verification. Offline snapshot results are independent.\n\n');
   t.skip('INCONCLUSIVE: evidenced GitHub API rate limit; no live verification');
   return;
  }
  if(pilot&&String(err?.message)==='PR REST inventory cannot be corroborated'){
   console.warn('::warning::NERYX INVENTORY INCONCLUSIVE - '+(inventoryOutcome==='VALID_EMPTY'?'verified empty inventory; no scan':'Git and REST had no verified agreement'));
   if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,
    '## Public inventory: INCONCLUSIVE (no complete scan)\n\n');
  }
  throw err;
 }
 if(pilot){
  assert.equal(inventoryOutcome,'MATCHED');
  console.log('NERYX_PUBLIC_INVENTORY_MATCHED head='+expected.head+' base='+expected.base+' Git transitions='+expected.files.length);
  const usage=budget.stats();
  console.log('NERYX_PUBLIC_BUDGET_USAGE requests='+usage.requests+' decodedResponseBytes='+usage.bytes);
 }
 assert.equal(result.number,number);
 assert.match(result.sha,/^[a-f0-9]{40}$/i);
 assert.ok(result.rows.length>=1,'The changed-file list must not be empty');
 assert.equal(result.rows.length,result.checked+result.rows.filter(x=>x.status!=='checked').length);
 assert.ok(result.rows.every(x=>['checked','partial','skipped','error'].includes(x.status)));
 assert.ok(headers.some(u=>u.endsWith('/pulls/'+number+'/files?per_page=100')));
 const report=render(result);
 assert.ok(report.includes('PR #'+number));
 assert.equal(report.includes('UNVOLLSTÄNDIG'),!result.complete);
 assert.doesNotMatch(report,/Bearer |ghp_|github_pat_/);
 if(process.env.GITHUB_STEP_SUMMARY)
  appendFileSync(process.env.GITHUB_STEP_SUMMARY,
   '## Optional public API probe: REACHABLE (not a security approval)\n\n'+
   'The live public API responded; this does not certify source correctness or scanner coverage.\n\n');
 console.log('Public API smoke: PR='+number+' real files='+result.rows.length+', checked='+result.checked+', partial='+result.rows.filter(x=>x.status==='partial').length+', skipped='+result.rows.filter(x=>x.status==='skipped').length+', errors='+result.rows.filter(x=>x.status==='error').length+', complete='+result.complete);
});

test('R-13 one work deadline bounds Git without taking away cleanup',async t=>{
 const repo='y6bkfhyp4d-star/Mein-lernbot',base='b'.repeat(40),head='a'.repeat(40);
 const wire=Buffer.from(['NERYX-GIT-1',base,head,'0',''].join('\0'));
 for(const [name,start,during,outcome] of [
  ['time available; accept only after cleanup',25,null,null],
  ['insufficient time before start',100,null,'deadline'],
  ['Git uses up shared deadline',25,'run','deadline'],
  ['cleanup outlives deadline, even valid inventory rejected',75,'rm','deadline']
 ])await t.test(name,()=>{
  let now=0;
  const budget=publicScanBudget({now:()=>now,ms:100});
  now=start;
  const calls=[];
  const acquire=()=>acquireWithinWorkDeadline({repo,base,head,invoke:(args,ms)=>{
   calls.push([args[0],ms]);
   if(during===args[0])now=100;
   return args[0]==='run'?wire:Buffer.alloc(0);
  }},budget);
  if(outcome)assert.throws(acquire,{message:'Public scan resource budget exceeded: '+outcome});
  else assert.deepEqual(acquire().files,[]);
  assert.deepEqual(calls,start===100?[]:[['run',100-start],['rm',10000],['ps',10000]]);
 });
});

test('R-13 real Docker timeout retains the independent cleanup path',{
 skip:process.env.CODEBRAIN_DOCKER_DEADLINE_PROBE!=='1',timeout:30000
},t=>{
 const calls=[];
 const budget=publicScanBudget({ms:2000});
 const docker=(args,timeout,maxBuffer)=>execFileSync('/usr/bin/docker',args,{
  timeout,maxBuffer,encoding:'buffer',killSignal:'SIGKILL',stdio:['ignore','pipe','pipe']
 });
 let childTimeout=false,seenRunning=false,name;
 t.after(()=>{
  if(name&&docker(['ps','-aq','--filter','name=^/'+name+'$'],1000,4096).length)
   docker(['rm','-f',name],10000,4096);
 });
 assert.throws(()=>acquireWithinWorkDeadline({repo:'y6bkfhyp4d-star/Mein-lernbot',
  base:'b'.repeat(40),head:'a'.repeat(40),invoke:(args,timeout,maxBuffer)=>{
   calls.push(args[0]);
   if(args[0]==='run'){
    name=args[args.indexOf('--name')+1];
    assert.ok(timeout<=2000&&timeout>0);
    // Stand-in for a slow acquisition, not an actual Git/REST failure.
    // Use only the already-pulled Python image and disable all networking.
    const entry=args.indexOf('--entrypoint');
    args[args.indexOf('--network')+1]='none';
    args.splice(entry,args.length-entry,'--entrypoint','/bin/sleep',
     'python@sha256:a61cbd76a882645de7f91423329fe43a67eed60d7da24f9e5331414bb3618b20','5');
    try{return docker(args,timeout,maxBuffer);}catch(error){
     childTimeout=error.code==='ETIMEDOUT';throw error;
    }
   }
   assert.equal(timeout,10000);
   if(args[0]==='rm')seenRunning=docker(['ps','-q','--filter','name=^/'+args[2]+'$'],1000,4096).length>0;
   const result=docker(args,timeout,maxBuffer);
   if(args[0]==='ps')assert.equal(result.toString('utf8').trim(),'');
   return result;
  }},budget),{message:'Public scan resource budget exceeded: deadline'});
 assert.equal(childTimeout,true);
 assert.equal(seenRunning,true);
 assert.deepEqual(calls,['run','rm','ps']);
 assert.equal(docker(['ps','-aq','--filter','name=^/'+name+'$'],1000,4096).toString('utf8').trim(),'');
 console.log('NERYX_R13_WORK_DEADLINE_CLEANUP_CONFIRMED');
});

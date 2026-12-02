// Credential-free, unprivileged, opt-in smoke against the triggering public PR.
// Caution: the pull_request workflow runs test code from the PR checkout, but has
// permissions: {} and no secrets. It is NOT a privileged trusted-code review.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createSandboxParsers} from '../../.github/scripts/neryx-sandbox.mjs';
import {inspect,render} from '../../.github/scripts/neryx-codebrain.mjs';
import {githubRateLimitDiagnostic,formatGithubRateLimitDiagnostic,isPublicApiRateLimit} from './codebrain-rate-limit-diagnostics.mjs';
import {appendFileSync} from 'node:fs';
import {requestWithRateLimitRetry} from './codebrain-rate-limit-retry.mjs';

// Only this unprivileged diagnostic adds a transport-level inventory check.
// The shared scanner independently checks row count, uniqueness and PR metadata.
function publicRequest({repo,number,fetchResponse=fetch,onRetry}){
 const base='https://api.github.com/repos/'+repo;
 const inventory=base+'/pulls/'+number+'/files?per_page=100';
 return async(url,options)=>{
  assert.ok(url.startsWith(base+'/'));
  const headers=new Headers(options.headers);
  assert.ok(!headers.has('Authorization'),'Anonymous smoke must not send bearer tokens');
  headers.set('User-Agent','NERYX-CodeBrain-public-smoke');
  const response=await requestWithRateLimitRetry(
   ()=>fetchResponse(url,{headers,credentials:'omit',redirect:'error',signal:AbortSignal.timeout(15000)}),
   {onRetry}
  );
  // No server-provided URL is followed. With the scanner's 30-file cap this
  // request must fit one 100-entry page; partial success is not a valid list.
  if(url===inventory&&response.ok&&(response.status!==200||response.headers.has('Link'))){
   await response.body?.cancel().catch(()=>{});
   throw Error('Unexpected public GitHub inventory pagination or status');
  }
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

test('anonymously inspect triggering public PR via GitHub REST API', {skip:process.env.CODEBRAIN_LIVE_PUBLIC!=='1'}, async(t)=>{
 const repo=process.env.GITHUB_REPOSITORY;
 const number=Number(process.env.CODEBRAIN_PR_NUMBER);
 if(!/^[\w.-]+\/[\w.-]+$/.test(repo||'')||!Number.isSafeInteger(number)||number<1)throw Error('Invalid triggering PR context');
 const headers=[];
 let denial=null;
 const transport=publicRequest({repo,number,onRetry:ms=>console.log('NERYX public API: one bounded retry after '+ms+' ms')});
 const request=async(url,options)=>{
  headers.push(url);
  const response=await transport(url,options);
  if(response.status===403||response.status===429)denial=githubRateLimitDiagnostic(response);
  return response;
 };
 const parsers=createSandboxParsers({stage:process.env.CODEBRAIN_SANDBOX_STAGE});
 let result;
 try{
  result=await inspect({repo,number,anonymous:true,request,...parsers});
 }catch(err){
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
  throw err;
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

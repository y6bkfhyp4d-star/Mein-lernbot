import test from 'node:test';
import assert from 'node:assert/strict';
import {createSandboxParsers,validateSandboxStage,sandboxErrorReason,verifyParserImageReference,planVerifiedParserImageStart} from '../../.github/scripts/neryx-sandbox.mjs';
import {tmpdir} from 'node:os';
import {createHash,generateKeyPairSync,sign} from 'node:crypto';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync,symlinkSync,linkSync,chmodSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
function stageFor(t){
 const stage=mkdtempSync(join(tmpdir(),'neryx-stage-'));
 t.after(()=>rmSync(stage,{recursive:true,force:true}));
 mkdirSync(join(stage,'node_modules/acorn/dist'),{recursive:true});
 for(const file of ['neryx-python-syntax.py','neryx-yaml-syntax.rb','analyzer.mjs','codebrain-worker.mjs','node_modules/acorn/package.json','node_modules/acorn/dist/acorn.mjs','node_modules/acorn/dist/acorn.js'])writeFileSync(join(stage,file),'synthetic',{mode:0o644});
 return stage;
}
test('candidate sandbox uses fixed restrictions and cleans up after success',t=>{
 const calls=[];
 const p=createSandboxParsers({stage:stageFor(t),invoke:(args,input,timeout,max)=>{calls.push({args,input,timeout,max});return Buffer.from(args[0]==='ps'?'':'{"parsed":true,"line":null}');}});
 assert.deepEqual(p.pythonSyntax('x=1'),{parsed:true,line:null});
 assert.equal(calls.length,3);
 const a=calls[0].args;
 for(const flag of ['--network','none','--read-only','--cap-drop','ALL','--pull','never','--user','65534:65534'])assert.ok(a.includes(flag));
 assert.deepEqual(calls[1].args,['rm','-f',a[a.indexOf('--name')+1]]);
 assert.equal(calls[0].input,'x=1');
 assert.deepEqual(calls[2].args,['ps','-a','--filter','name=^/'+a[a.indexOf('--name')+1]+'$','--format','{{.Names}}']);
});
test('candidate sandbox rejects failures, invalid results and cleanup errors without fallback',t=>{
 for(const mode of ['run','invalid','cleanup']){
  let calls=0;
  const p=createSandboxParsers({stage:stageFor(t),invoke:args=>{calls++;if(mode==='run'&&args[0]==='run'||mode==='cleanup'&&args[0]==='rm')throw Error('synthetic');return Buffer.from(args[0]==='ps'?'':mode==='invalid'?'{"parsed":false,"line":0}':'{"parsed":true,"line":null}');}});
  const reason={run:'sandbox-run-failed',invalid:'sandbox-result-invalid',cleanup:'sandbox-cleanup-failed'}[mode];
  assert.throws(()=>p.yamlSyntax('x: 1'),error=>sandboxErrorReason(error)===reason&&!error.message.includes('synthetic'));
  assert.equal(calls,3);
 }
});

test('stage rejects extra files, symlinks, hardlinks and missing required files',t=>{
 const stage=stageFor(t);
 assert.equal(validateSandboxStage(stage),stage);
 const extra=join(stage,'unexpected.txt');
 writeFileSync(extra,'synthetic');
 assert.throws(()=>validateSandboxStage(stage),/Invalid sandbox stage/);
 rmSync(extra);
 const optional=join(stage,'node_modules/acorn/README.md');
 symlinkSync(join(stage,'analyzer.mjs'),optional);
 assert.throws(()=>validateSandboxStage(stage),/Invalid sandbox stage/);
 rmSync(optional);
 linkSync(join(stage,'analyzer.mjs'),optional);
 assert.throws(()=>validateSandboxStage(stage),/Invalid sandbox stage/);
 rmSync(optional);
 rmSync(join(stage,'analyzer.mjs'));
 assert.throws(()=>validateSandboxStage(stage),/Invalid sandbox stage/);
});
test('stage rejects group or world writable directories before starting Docker',t=>{
 const stage=stageFor(t);
 const calls=[];
 const launch=createSandboxParsers({stage,invoke:args=>{calls.push(args[0]);return Buffer.from('');}});
 for(const [path,mode] of [[stage,0o775],[join(stage,'node_modules/acorn/dist'),0o757]]){
  chmodSync(path,mode);
  try{
   assert.throws(()=>validateSandboxStage(stage),/Invalid sandbox stage/);
   assert.throws(()=>launch.pythonSyntax('x = 1'),e=>sandboxErrorReason(e)==='sandbox-stage-invalid');
  }finally{chmodSync(path,0o755);}
 }
 assert.deepEqual(calls,[]);
 assert.equal(validateSandboxStage(stage),stage);
});
test('stage is checked again before each container invocation',t=>{
 const stage=stageFor(t);
 const calls=[];
 const p=createSandboxParsers({stage,invoke:args=>{calls.push(args[0]);return Buffer.from('{"parsed":true,"line":null}');}});
 writeFileSync(join(stage,'unexpected.txt'),'synthetic');
 assert.throws(()=>p.pythonSyntax('x=1'),/Sandbox parser or cleanup failed/);
 assert.deepEqual(calls,[]);
});
test('launcher rejects changed stage bytes of the same size without starting Docker',t=>{
 const stage=stageFor(t);
 const worker=join(stage,'codebrain-worker.mjs');
 const calls=[];
 const p=createSandboxParsers({stage,invoke:args=>{calls.push(args[0]);return Buffer.from(args[0]==='run'?'{"parsed":true,"line":null}':'');}});
 writeFileSync(worker,'alternate');
 assert.equal(validateSandboxStage(stage),stage,'metadata alone accepts this fixture');
 assert.throws(()=>p.pythonSyntax('x = 1'),e=>sandboxErrorReason(e)==='sandbox-stage-invalid');
 assert.deepEqual(calls,[]);
});
test('launcher rejects a replaced symbolic link before starting Docker',t=>{
 const stage=stageFor(t),second=stageFor(t);
 const worker=join(stage,'codebrain-worker.mjs');
 const calls=[];
 const p=createSandboxParsers({stage,invoke:args=>{calls.push(args[0]);return Buffer.from('');}});
 rmSync(worker);
 symlinkSync(join(second,'codebrain-worker.mjs'),worker);
 assert.throws(()=>p.pythonSyntax('x = 1'),e=>sandboxErrorReason(e)==='sandbox-stage-invalid');
 assert.deepEqual(calls,[]);
});
test('launcher rejects unexpected stdout even alongside a valid parser result',t=>{
 for(const [method,result] of [
  ['ast',{parsed:true,findings:[]}],['pythonSyntax',{parsed:true,line:null}],['rubySyntax',{parsed:true,line:null}]
 ]){
  const calls=[];
  const parsers=createSandboxParsers({stage:stageFor(t),invoke:args=>{
   calls.push(args[0]);
   return Buffer.from(args[0]==='run'?'NERYX_INERT_STDOUT\n'+JSON.stringify(result):'');
  }});
  const args=method==='ast'?['ordinary.mjs','const value = 1;']:['ordinary'];
  assert.throws(()=>parsers[method](...args),e=>sandboxErrorReason(e)==='sandbox-result-invalid');
  assert.deepEqual(calls,['run','rm','ps']);
 }
});
test('sandbox withholds results when cleanup verification fails or finds a remaining container',t=>{
 for(const mode of ['remaining','query-failure','timeout']){
  const calls=[];
  const p=createSandboxParsers({stage:stageFor(t),invoke:args=>{
   calls.push(args[0]);
   if(args[0]==='run'&&mode==='timeout')throw Object.assign(Error('synthetic timeout'),{code:'ETIMEDOUT'});
   if(args[0]==='ps'){
    if(mode==='query-failure')throw Error('synthetic query failure');
    return Buffer.from(mode==='remaining'?'neryx-parser-synthetic\n':'');
   }
   return Buffer.from('{"parsed":true,"line":null}');
  }});
  assert.throws(()=>p.pythonSyntax('x=1'),/Sandbox parser or cleanup failed/);
  assert.deepEqual(calls,['run','rm','ps']);
 }
});

test('JSON sandbox uses restricted Node container and validates result',t=>{
 const calls=[];
 const p=createSandboxParsers({stage:stageFor(t),invoke:(args,input)=>{calls.push({args,input});return Buffer.from(args[0]==='ps'?'':'{"parsed":false,"line":1}');}});
 assert.deepEqual(p.jsonSyntax('{'),{parsed:false,line:1});
 assert.equal(calls[0].input,'{');
 for(const flag of ['--network','none','--read-only','--cap-drop','ALL','--user','65534:65534'])assert.ok(calls[0].args.includes(flag));
 assert.ok(calls[0].args.includes('/usr/local/bin/node'));
 assert.deepEqual(calls.map(x=>x.args[0]),['run','rm','ps']);
});

test('Ruby sandbox accepts bounded syntax rejection but not parser infrastructure failures',t=>{
 const p=createSandboxParsers({stage:stageFor(t),invoke:args=>Buffer.from(args[0]==='ps'?'':'{"parsed":false,"line":1}')});
 assert.deepEqual(p.rubySyntax('def broken('),{parsed:false,line:1});
 const bad=createSandboxParsers({stage:stageFor(t),invoke:args=>{if(args[0]==='run')throw Error('synthetic failure');return Buffer.from('');}});
 assert.throws(()=>bad.rubySyntax('x=1'),/Sandbox parser or cleanup failed/);
});

// Independent security oracle: do not derive expected flags or pins from the launcher.
const pinnedPython='python@sha256:a61cbd76a882645de7f91423329fe43a67eed60d7da24f9e5331414bb3618b20';
const pinnedRuby='ruby@sha256:a9ec8f8f22bdcfff3747e9080fedce2b86f487bdec856ca56464ec63603e49c9';
const pinnedNode='node@sha256:12f54cafa58d0e96554ae05871e29663ff7241836377dc9a7916449b8adb062c';
const expectedParsers={
 python:{method:'pythonSyntax',image:pinnedPython,entry:'/usr/local/bin/python3',memory:'64m',pids:'16',tail:['-I','-S','/parser/neryx-python-syntax.py']},
 ruby:{method:'rubySyntax',image:pinnedRuby,entry:'/usr/local/bin/ruby',memory:'64m',pids:'16',tail:['--disable-gems','-W0','-e'],inline:true},
 yaml:{method:'yamlSyntax',image:pinnedRuby,entry:'/usr/local/bin/ruby',memory:'64m',pids:'16',tail:['-W0','/parser/neryx-yaml-syntax.rb']},
 json:{method:'jsonSyntax',image:pinnedNode,entry:'/usr/local/bin/node',memory:'192m',pids:'32',tail:['--max-old-space-size=96','-e'],inline:true},
 js:{method:'ast',image:pinnedNode,entry:'/usr/local/bin/node',memory:'192m',pids:'32',tail:['--max-old-space-size=96','/parser/codebrain-worker.mjs']}
};
function captureRun(factory,stage,language){
 const calls=[];
 const result=language==='js'?{parsed:true,findings:[]}:{parsed:true,line:null};
 const parsers=factory({stage,invoke:(args,input,timeout,max)=>{
  calls.push({args:[...args],input,timeout,max});
  return Buffer.from(args[0]==='ps'||args[0]==='rm'?'':JSON.stringify(result));
 }});
 const source='synthetic';
 const actual=language==='js'?parsers.ast('probe.mjs',source):parsers[expectedParsers[language].method](source);
 assert.deepEqual(actual,result);
 return calls;
}
function assertRunContract(calls,stage,language){
 assert.equal(calls.length,3);
 const spec=expectedParsers[language],run=calls[0],name=run.args[3];
 assert.match(name,/^neryx-parser-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
 const expected=['run','-i','--name',name,'--pull','never','--platform','linux/amd64',
  '--network','none','--read-only','--cap-drop','ALL','--security-opt','no-new-privileges:true',
  '--user','65534:65534','--memory',spec.memory,'--memory-swap',spec.memory,'--cpus','0.5',
  '--pids-limit',spec.pids,'--tmpfs','/tmp:rw,noexec,nosuid,nodev,size=1m',
  '--mount','type=bind,source='+stage+',target=/parser,readonly','--entrypoint',spec.entry,spec.image,...spec.tail];
 if(spec.inline){
  assert.equal(run.args.length,expected.length+1);
  assert.equal(typeof run.args.at(-1),'string');
  assert.ok(run.args.at(-1).length>0);
  assert.deepEqual(run.args.slice(0,-1),expected,'exact Docker arguments');
 }else assert.deepEqual(run.args,expected,'exact Docker arguments');
 assert.equal(run.input,language==='js'?JSON.stringify({path:'probe.mjs',source:'synthetic'}):'synthetic');
 assert.equal(run.timeout,15000);
 assert.equal(run.max,language==='js'?131072:4096);
 assert.deepEqual(calls[1],{args:['rm','-f',name],input:'',timeout:10000,max:4096});
 assert.deepEqual(calls[2],{args:['ps','-a','--filter','name=^/'+name+'$','--format','{{.Names}}'],input:'',timeout:10000,max:4096});
}
for(const language of Object.keys(expectedParsers))test('exact sandbox security contract: '+language,t=>{
 const stage=stageFor(t);
 assertRunContract(captureRun(createSandboxParsers,stage,language),stage,language);
});

// Source-level mutation checks run in CI with mock invoke only. Every mutated
// launcher must still produce a result; the independent argv oracle must reject it.
// A source refactor that changes an anchor requires an explicit mutation review.
const securityMutations=[
 ['network',"'--network','none'","'--network','bridge'"],
 ['read-only',"'--read-only',",''],
 ['capabilities',"'--cap-drop','ALL'","'--cap-drop','NET_RAW'"],
 ['user',"'--user','65534:65534'","'--user','0:0'"],
 ['pull',"'--pull','never'","'--pull','always'"],
 ['no-new-privileges',"'--security-opt','no-new-privileges:true',",''],
 ['memory and swap',"'--memory',spec.memory,'--memory-swap',spec.memory","'--memory','512m','--memory-swap','1024m'"],
 ['cpu',"'--cpus','0.5'","'--cpus','2'"],
 ['pids',"'--pids-limit',spec.pids","'--pids-limit','1024'"],
 ['tmpfs noexec','/tmp:rw,noexec,nosuid,nodev,size=1m','/tmp:rw,nosuid,nodev,size=1m'],
 ['read-only bind mount',"target=/parser,readonly'","target=/parser,readwrite'"],
 ['image digest',pinnedPython,'python:latest'],
 ['platform',"'--platform','linux/amd64'","'--platform','linux/arm64'"]
];
for(const [name,before,after] of securityMutations)test('sandbox mutation rejected: '+name,async t=>{
 const source=readFileSync(new URL('../../.github/scripts/neryx-sandbox.mjs',import.meta.url),'utf8');
 assert.equal(source.split(before).length,2,'mutation anchor must be unique: '+name);
 const mutantDir=mkdtempSync(join(tmpdir(),'neryx-sandbox-mutant-'));
 t.after(()=>rmSync(mutantDir,{recursive:true,force:true}));
 const mutantPath=join(mutantDir,'sandbox.mjs');
 writeFileSync(mutantPath,source.replace(before,()=>after),{mode:0o600});
 const mutant=await import(pathToFileURL(mutantPath).href);
 const stage=stageFor(t),calls=captureRun(mutant.createSandboxParsers,stage,'python');
 assert.throws(()=>assertRunContract(calls,stage,'python'),{code:'ERR_ASSERTION',message:/exact Docker arguments/});
});

const referenceDigest=bytes=>createHash('sha256').update(bytes).digest('hex');
const referenceWire=data=>Buffer.from(JSON.stringify(data)+'\n');
function referenceFixture(parser='node-acorn'){
 const bases={'node-acorn':pinnedNode,'python-ast':pinnedPython,'yaml-psych':pinnedRuby};
 const observation={schema:'neryx.parser-image-reference.v2',parser,platform:'linux/amd64',buildCommit:'a'.repeat(40),
  parserVersion:{'node-acorn':'8.15.0','python-ast':'3.12.16','yaml-psych':'5.2.2'}[parser],baseImage:bases[parser],inputsSha256:'b'.repeat(64),imageId:'sha256:'+'c'.repeat(64)};
 const referenceBytes=referenceWire(observation);
 return {expectedParser:parser,expectedBuildCommit:observation.buildCommit,referenceBytes,trustedReferenceSha256:referenceDigest(referenceBytes),observation};
}
test('image reference accepts matching canonical evidence for all three parser profiles',()=>{
 for(const profile of ['node-acorn','python-ast','yaml-psych']){
  const args=referenceFixture(profile);
  const accepted=verifyParserImageReference(args);
  assert.deepEqual(accepted,args.observation);
  assert.ok(Object.isFrozen(accepted));
 }
});
test('image reference rejects missing or changed observations and anchors',()=>{
 const args=referenceFixture();
 const fields={buildCommit:'d'.repeat(40),parserVersion:'9.0.0',imageId:'sha256:'+'d'.repeat(64),inputsSha256:'d'.repeat(64),
  baseImage:pinnedPython,platform:'linux/arm64',parser:'python-ast',schema:'other'};
 const failure={message:'Parser image reference verification failed'};
 for(const [key,value] of Object.entries(fields)){
  const { [key]:ignored,...incomplete}=args.observation;
  assert.throws(()=>verifyParserImageReference({...args,observation:{...args.observation,[key]:value}}),failure);
  assert.throws(()=>verifyParserImageReference({...args,observation:incomplete}),failure);
 }
 for(const change of [{referenceBytes:undefined},{trustedReferenceSha256:undefined},{trustedReferenceSha256:'f'.repeat(64)},
  {observation:undefined},{expectedBuildCommit:undefined},{expectedBuildCommit:'d'.repeat(40)},{expectedParser:'python-ast'},{observation:{...args.observation,extra:true}}]){
  assert.throws(()=>verifyParserImageReference({...args,...change}),failure);
 }
 const altered={...args.observation,imageId:'sha256:'+'d'.repeat(64)};
 assert.throws(()=>verifyParserImageReference({...args,referenceBytes:referenceWire(altered),observation:altered}),failure);
});
test('image reference rejects noncanonical or disallowed references even when hashed',()=>{
 const args=referenceFixture();
 const fail={message:'Parser image reference verification failed'};
 const valid=args.referenceBytes.toString('utf8');
 const cases=[Buffer.from(valid.replace('"schema":','"parser":"node-acorn","schema":')),Buffer.from(' '+valid),
  Buffer.from([255]),Buffer.alloc(2049),referenceWire({...args.observation,baseImage:pinnedPython}),
  referenceWire({...args.observation,imageId:'not-a-digest'}),referenceWire({...args.observation,parserVersion:'unversioned'}),
  referenceWire({...args.observation,schema:'neryx.parser-image-reference.v1'})];
 for(const referenceBytes of cases)assert.throws(()=>verifyParserImageReference({
  ...args,referenceBytes,trustedReferenceSha256:referenceDigest(referenceBytes)
 }),fail);
});

test('image reference rejects a stale build even when the stale evidence and pin agree',()=>{
 const args=referenceFixture('python-ast');
 assert.throws(()=>verifyParserImageReference({...args,expectedBuildCommit:'d'.repeat(40)}),{message:'Parser image reference verification failed'});
});


function proofFixture(profile){
 const ref=referenceFixture(profile);
 const approver=generateKeyPairSync('ed25519'), builder=generateKeyPairSync('ed25519');
 const unrelated=generateKeyPairSync('ed25519');
 const pem=pair=>pair.publicKey.export({type:'spki',format:'pem'});
 const acceptedPolicy={schema:'neryx.parser-approval.draft.v1',state:'active',generation:'3',repositoryId:'1234',
  workflowPath:'.github/workflows/parser-build.yml',workflowCommit:'d'.repeat(40),
  sourceRef:'refs/heads/main',buildCommit:ref.expectedBuildCommit,runId:'4567',runAttempt:'2',parser:ref.expectedParser,
  referenceSha256:ref.trustedReferenceSha256,attestorPublicKey:pem(builder)};
 const statement={schema:'neryx.parser-image-build-proof.draft.v2',approvalGeneration:'3',repositoryId:'1234',
  workflowPath:'.github/workflows/parser-build.yml',workflowCommit:'d'.repeat(40),sourceRef:'refs/heads/main',
  buildCommit:'a'.repeat(40),runId:'4567',runAttempt:'2',referenceSha256:ref.trustedReferenceSha256,
  imageId:ref.observation.imageId};
 const envelope=(fields,key=builder.privateKey)=>{
  const proofBytes=referenceWire(fields);
  return {proofBytes,signatureBytes:sign(null,proofBytes,key)};
 };
 const approval=(fields,key=approver.privateKey)=>{
  const policyBytes=referenceWire(fields);
  return {policyBytes,policySignature:sign(null,policyBytes,key)};
 };
 const signed=approval(acceptedPolicy);
 const anchor=(s,generation='3')=>({generation,policySha256:referenceDigest(s.policyBytes),publicKey:pem(approver)});
 return {ref,statement,acceptedPolicy,envelope,approval,anchor,unrelated,args:{
  trustAnchor:anchor(signed),referenceBytes:ref.referenceBytes,observation:ref.observation,...signed,...envelope(statement)
 }};
}
for(const profile of ['node-acorn','python-ast','yaml-psych'])test('image build proof and approval matrix: '+profile,()=>{
 const {ref,statement,acceptedPolicy,envelope,approval,anchor,unrelated,args}=proofFixture(profile);
 const launch=planVerifiedParserImageStart(args);
 assert.deepEqual(launch,{parser:profile,platform:'linux/amd64',imageId:ref.observation.imageId});
 assert.ok(Object.isFrozen(launch));
 const fail={message:'Parser image build proof verification failed'};
 const bad=Buffer.from(args.signatureBytes);bad[0]^=1;
 const modified={...args.observation,imageId:'sha256:'+'e'.repeat(64)};
 const revoked=approval({...acceptedPolicy,state:'revoked'});
 const old=approval({...acceptedPolicy,generation:'2'});
 const newer=approval({...acceptedPolicy,generation:'4'});
 const wrongRoot=approval(acceptedPolicy,unrelated.privateKey);
 const cases=[
  {proofBytes:undefined},{signatureBytes:undefined},{signatureBytes:bad},{policyBytes:undefined},
  {policySignature:undefined},{trustAnchor:undefined},envelope(statement,unrelated.privateKey),
  {proofBytes:Buffer.alloc(2049)},{observation:modified},{referenceBytes:referenceWire(modified),observation:modified},
  wrongRoot,{...revoked,trustAnchor:anchor(revoked)},{...old,trustAnchor:anchor(old)},
  {...newer,trustAnchor:anchor(newer,'4')},newer,
  {trustAnchor:{...args.trustAnchor,generation:'4'}}
 ];
 for(const change of cases)assert.throws(()=>planVerifiedParserImageStart({...args,...change}),fail);
 const fields={repositoryId:'9876',workflowPath:'.github/workflows/different.yml',workflowCommit:'e'.repeat(40),
  sourceRef:'refs/pull/97/merge',buildCommit:'e'.repeat(40),runId:'4566',runAttempt:'1',approvalGeneration:'2',
  referenceSha256:'e'.repeat(64),imageId:'sha256:'+'e'.repeat(64)};
 for(const [key,value] of Object.entries(fields)){
  assert.throws(()=>planVerifiedParserImageStart({...args,...envelope({...statement,[key]:value})}),fail,key);
 }
});

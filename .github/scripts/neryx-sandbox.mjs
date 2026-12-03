// Candidate sandbox launcher. Fixed images, no shell, no fallback.
import {execFileSync} from 'node:child_process';
import {createHash,createPublicKey,randomUUID,verify as verifySignature} from 'node:crypto';
import {realpathSync,lstatSync,readdirSync,constants,openSync,fstatSync,readSync,closeSync} from 'node:fs';
import {join} from 'node:path';

export const astLabels=Object.freeze({AST000:'Syntaxfehler',AST001:'Dynamische Ausführung',AST002:'Dynamische Kompilierung',AST003:'HTML-Zuweisung',AST004:'Speicherlöschung',AST005:'document.write',AST006:'Mögliche doppelte Funktion',AST007:'Unbekanntes Importziel',SEC001:'Möglicher privater Schlüssel'});
// The same bounded AST contract applies to real workers and injected test adapters.
export function validateAstResult(data){
 if(!data||typeof data!=='object'||typeof data.parsed!=='boolean'||!Array.isArray(data.findings)||data.findings.length>41)throw Error('Bad AST result');
 for(const finding of data.findings){
  if(!finding||typeof finding!=='object'||!Object.hasOwn(astLabels,finding.rule)||!Number.isSafeInteger(finding.line)||finding.line<1)throw Error('Bad AST finding');
 }
 const syntax=data.findings.filter(f=>f.rule==='AST000').length;
 if((data.parsed&&syntax!==0)||(!data.parsed&&(syntax!==1||data.findings.some(f=>f.rule!=='AST000'&&f.rule!=='SEC001'))))throw Error('Inconsistent AST parse result');
 return data;
}
// Non-AST parsers share the same result contract at both trust boundaries.
export function validateSyntaxResult(language,data){
 if(!data||typeof data.parsed!=='boolean'||Object.keys(data).sort().join(',')!=='line,parsed')throw Error('Bad parser result');
 const {parsed,line}=data;
 const valid=parsed ? line===null : language==='ruby'||language==='json' ? line===1 :
  (language==='yaml'&&line===null)||(Number.isSafeInteger(line)&&line>0);
 if(!valid)throw Error('Bad parser result');
 return data;
}
const specs=Object.freeze({
 python:{image:'python@sha256:a61cbd76a882645de7f91423329fe43a67eed60d7da24f9e5331414bb3618b20',entry:'/usr/local/bin/python3',args:['-I','-S','/parser/neryx-python-syntax.py'],memory:'64m',pids:'16'},
 ruby:{image:'ruby@sha256:a9ec8f8f22bdcfff3747e9080fedce2b86f487bdec856ca56464ec63603e49c9',entry:'/usr/local/bin/ruby',args:['--disable-gems','-W0','-e',"require 'json'; STDIN.binmode; s=STDIN.read(70001) || ''.b; raise 'input-limit' if s.bytesize>70000; s.force_encoding(Encoding::UTF_8); raise 'encoding' unless s.valid_encoding?; begin; RubyVM::InstructionSequence.compile(s,'<source>','<source>',1); result={parsed:true,line:nil}; rescue SyntaxError; result={parsed:false,line:1}; end; STDOUT.write(JSON.generate(result))"],memory:'64m',pids:'16'},
 yaml:{image:'ruby@sha256:a9ec8f8f22bdcfff3747e9080fedce2b86f487bdec856ca56464ec63603e49c9',entry:'/usr/local/bin/ruby',args:['-W0','/parser/neryx-yaml-syntax.rb'],memory:'64m',pids:'16'},
 json:{image:'node@sha256:12f54cafa58d0e96554ae05871e29663ff7241836377dc9a7916449b8adb062c',entry:'/usr/local/bin/node',args:['--max-old-space-size=96','-e',"const fs=require('node:fs');const b=Buffer.alloc(70001);let n=0;while(n<b.length){const k=fs.readSync(0,b,n,b.length-n,null);if(!k)break;n+=k;}if(n>70000)process.exit(1);let parsed=true;try{JSON.parse(new TextDecoder('utf-8',{fatal:true,ignoreBOM:false}).decode(b.subarray(0,n)));}catch(e){if(!(e instanceof SyntaxError))throw e;parsed=false;}process.stdout.write(JSON.stringify({parsed,line:parsed?null:1}));"],memory:'192m',pids:'32'},
 js:{image:'node@sha256:12f54cafa58d0e96554ae05871e29663ff7241836377dc9a7916449b8adb062c',entry:'/usr/local/bin/node',args:['--max-old-space-size=96','/parser/codebrain-worker.mjs'],memory:'192m',pids:'32'}
});
// Candidate-only verifier. The caller must obtain the pin from a separately trusted
// source and measure the observation. This function does not authenticate either source.
const referenceProfiles=Object.freeze({'node-acorn':'js','python-ast':'python','yaml-psych':'yaml'});
const referenceFields=['schema','parser','platform','buildCommit','parserVersion','baseImage','inputsSha256','imageId'];
const isLowerHex=(x,len)=>typeof x==='string'&&x.length===len&&/^[a-f0-9]+$/.test(x);
export function verifyParserImageReference({expectedParser,expectedBuildCommit,referenceBytes,trustedReferenceSha256,observation}={}){
 const fail=()=>{throw Error('Parser image reference verification failed');};
 if(typeof expectedParser!=='string'||!Object.hasOwn(referenceProfiles,expectedParser)||
  !(referenceBytes instanceof Uint8Array)||referenceBytes.byteLength<1||referenceBytes.byteLength>2048||
  !isLowerHex(trustedReferenceSha256,64)||!isLowerHex(expectedBuildCommit,40))fail();
 const bytes=Buffer.from(referenceBytes);
 if(createHash('sha256').update(bytes).digest('hex')!==trustedReferenceSha256)fail();
 let reference;
 try{reference=JSON.parse(new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes));}
 catch{fail();}
 const shape=data=>data&&typeof data==='object'&&!Array.isArray(data)&&
  Object.keys(data).length===referenceFields.length&&referenceFields.every(k=>Object.hasOwn(data,k));
 if(!shape(reference)||!shape(observation)||
  reference.schema!=='neryx.parser-image-reference.v2'||reference.parser!==expectedParser||
  reference.platform!=='linux/amd64'||reference.baseImage!==specs[referenceProfiles[expectedParser]].image||
  reference.buildCommit!==expectedBuildCommit||!isLowerHex(reference.inputsSha256,64)||
  typeof reference.parserVersion!=='string'||!/^\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(reference.parserVersion)||
  typeof reference.imageId!=='string'||!/^sha256:[a-f0-9]{64}$/.test(reference.imageId))fail();
 const canonical=Object.fromEntries(referenceFields.map(k=>[k,reference[k]]));
 if(!bytes.equals(Buffer.from(JSON.stringify(canonical)+'\n'))||
  referenceFields.some(k=>observation[k]!==canonical[k]))fail();
 return Object.freeze(canonical);
}
// Synthetic authority boundary only. The pin and key must be obtained independently of the candidate.
const failBuildProof=()=>{throw Error('Parser image build proof verification failed');};
const isBoundedDecimal=(value,max)=>typeof value==='string'&&value.length<=max&&/^[1-9][0-9]*$/.test(value);
function requireEd25519Signature(pem,bytes,signature){
 if(typeof pem!=='string'||pem.length>512||!pem.startsWith('-----BEGIN PUBLIC KEY-----\n')||
  !(signature instanceof Uint8Array)||signature.byteLength!==64)failBuildProof();
 let valid=false;
 try{
  const key=createPublicKey(pem);
  valid=key.asymmetricKeyType==='ed25519'&&verifySignature(null,bytes,key,Buffer.from(signature));
 }catch{failBuildProof();}
 if(!valid)failBuildProof();
}
function verifyDraftApproval(trustAnchor,policyBytes,policySignature){
 if(!trustAnchor||!isLowerHex(trustAnchor.policySha256,64)||!isBoundedDecimal(trustAnchor.generation,20)||
  !(policyBytes instanceof Uint8Array)||policyBytes.byteLength<1||policyBytes.byteLength>4096)failBuildProof();
 const bytes=Buffer.from(policyBytes);
 if(createHash('sha256').update(bytes).digest('hex')!==trustAnchor.policySha256)failBuildProof();
 requireEd25519Signature(trustAnchor.publicKey,bytes,policySignature);
 let policy;
 try{policy=JSON.parse(new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes));}
 catch{failBuildProof();}
 const fields=['schema','state','generation','repositoryId','workflowPath','workflowCommit','sourceRef','buildCommit',
  'runId','runAttempt','parser','referenceSha256','attestorPublicKey'];
 if(!policy||typeof policy!=='object'||Array.isArray(policy)||
  Object.keys(policy).length!==fields.length||!fields.every(key=>Object.hasOwn(policy,key))||
  policy.schema!=='neryx.parser-approval.draft.v1'||policy.state!=='active'||policy.generation!==trustAnchor.generation)failBuildProof();
 const canonical=Object.fromEntries(fields.map(key=>[key,policy[key]]));
 if(!bytes.equals(Buffer.from(JSON.stringify(canonical)+'\n')))failBuildProof();
 return canonical;
}
// Draft only. A protected caller must resolve the authoritative current pin before
// creating a verifier. An untrusted caller controlling this argument remains out of scope.
function copyDraftTrustAnchor(currentTrustAnchor){
 const {publicKey,policySha256,generation}=currentTrustAnchor??{};
 if(typeof publicKey!=='string'||publicKey.length>512||!publicKey.startsWith('-----BEGIN PUBLIC KEY-----\n')||
  !isLowerHex(policySha256,64)||!isBoundedDecimal(generation,20))failBuildProof();
 return Object.freeze({publicKey,policySha256,generation});
}
export function createDraftParserImageVerifier(currentTrustAnchor){
 const anchor=copyDraftTrustAnchor(currentTrustAnchor);
 return evidence=>planVerifiedParserImageStart(anchor,evidence);
}
// Candidate-only contract. A protected synchronous resolver must either return the
// authoritative current pin or fail; cached approvals are not an authority.
// The consumer is a trusted dependency. This is not a Docker adapter or an atomic
// revocation barrier: a production launcher must coordinate that final handoff.
export function createDraftParserImageHandoff({resolveCurrentAnchor,consumeVerifiedImage}={}){
 if(typeof resolveCurrentAnchor!=='function'||typeof consumeVerifiedImage!=='function')failBuildProof();
 const resolve=()=>{
  try{return copyDraftTrustAnchor(resolveCurrentAnchor());}catch{failBuildProof();}
 };
 return evidence=>{
  const before=resolve();
  const verified=planVerifiedParserImageStart(before,evidence);
  const current=resolve();
  if(current.generation!==before.generation||current.policySha256!==before.policySha256||
   current.publicKey!==before.publicKey)failBuildProof();
  return consumeVerifiedImage(verified);
 };
}
function planVerifiedParserImageStart(trustAnchor,{policyBytes,policySignature,referenceBytes,observation,proofBytes,signatureBytes}={}){
 const fail=failBuildProof;
 const numeric=isBoundedDecimal;
 const trustedPolicy=verifyDraftApproval(trustAnchor,policyBytes,policySignature);
 if(!trustedPolicy||!numeric(trustedPolicy.repositoryId,20)||!numeric(trustedPolicy.runId,20)||
  !numeric(trustedPolicy.runAttempt,6)||!isLowerHex(trustedPolicy.workflowCommit,40)||
  trustedPolicy.sourceRef!=='refs/heads/main'||typeof trustedPolicy.workflowPath!=='string'||
  trustedPolicy.workflowPath.length>128||!/^\.github\/workflows\/[a-z0-9._-]+\.ya?ml$/.test(trustedPolicy.workflowPath)||
  typeof trustedPolicy.attestorPublicKey!=='string'||trustedPolicy.attestorPublicKey.length>512||
  !trustedPolicy.attestorPublicKey.startsWith('-----BEGIN PUBLIC KEY-----\n')||
  !(proofBytes instanceof Uint8Array)||proofBytes.byteLength<1||proofBytes.byteLength>2048||
  !(signatureBytes instanceof Uint8Array)||signatureBytes.byteLength!==64)fail();
 const proof=Buffer.from(proofBytes), signature=Buffer.from(signatureBytes);
 let reference;
 try{reference=verifyParserImageReference({
  expectedParser:trustedPolicy.parser,expectedBuildCommit:trustedPolicy.buildCommit,
  trustedReferenceSha256:trustedPolicy.referenceSha256,referenceBytes,observation
 });}catch{fail();}
 const expected={schema:'neryx.parser-image-build-proof.draft.v2',approvalGeneration:trustedPolicy.generation,repositoryId:trustedPolicy.repositoryId,
  workflowPath:trustedPolicy.workflowPath,workflowCommit:trustedPolicy.workflowCommit,sourceRef:trustedPolicy.sourceRef,
  buildCommit:reference.buildCommit,runId:trustedPolicy.runId,runAttempt:trustedPolicy.runAttempt,
  referenceSha256:trustedPolicy.referenceSha256,imageId:reference.imageId};
 if(!proof.equals(Buffer.from(JSON.stringify(expected)+'\n')))fail();
 let valid=false;
 try{
  const key=createPublicKey(trustedPolicy.attestorPublicKey);
  valid=key.asymmetricKeyType==='ed25519'&&verifySignature(null,proof,key,signature);
 }catch{fail();}
 if(!valid)fail();
 // Never take a tag, a path or Docker arguments from evidence. Caller integration is separate.
 return Object.freeze({parser:reference.parser,platform:reference.platform,imageId:reference.imageId});
}
const env=()=>({PATH:'/usr/bin:/bin',LANG:'C.UTF-8'});
function docker(args,input,timeout,maxBuffer){
 return execFileSync('/usr/bin/docker',args,{input,timeout,maxBuffer,killSignal:'SIGKILL',env:env(),stdio:['pipe','pipe','pipe']});
}
const stageFiles=new Set(['neryx-python-syntax.py','neryx-yaml-syntax.rb','analyzer.mjs','codebrain-worker.mjs','node_modules/acorn/package.json','node_modules/acorn/CHANGELOG.md','node_modules/acorn/LICENSE','node_modules/acorn/README.md','node_modules/acorn/bin/acorn','node_modules/acorn/dist/acorn.js','node_modules/acorn/dist/acorn.mjs','node_modules/acorn/dist/acorn.d.ts','node_modules/acorn/dist/acorn.d.mts','node_modules/acorn/dist/bin.js']);
const stageDirs=new Set(['node_modules','node_modules/acorn','node_modules/acorn/bin','node_modules/acorn/dist']);
const requiredFiles=['neryx-python-syntax.py','neryx-yaml-syntax.rb','analyzer.mjs','codebrain-worker.mjs','node_modules/acorn/package.json','node_modules/acorn/dist/acorn.mjs','node_modules/acorn/dist/acorn.js'];
// Compare the enumerated entry with the descriptor before and after bounded reading.
const identity=st=>[st.dev,st.ino,st.uid,st.gid,st.mode];
const fileState=st=>JSON.stringify([...identity(st),st.nlink,st.size,st.mtimeMs,st.ctimeMs]);
function fingerprintFile(path,entry,fail){
 const fd=openSync(path,constants.O_RDONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK);
 try{
  const expected=fileState(entry);
  if(fileState(fstatSync(fd))!==expected)fail();
  const bytes=Buffer.alloc(entry.size+1);
  let length=0;
  while(length<bytes.length){
   const count=readSync(fd,bytes,length,bytes.length-length,null);
   if(!count)break;
   length+=count;
  }
  if(length!==entry.size||fileState(fstatSync(fd))!==expected)fail();
  return createHash('sha256').update(bytes.subarray(0,length)).digest('hex');
 }finally{closeSync(fd);}
}
function inspectSandboxStage(stage,content){
 const fail=()=>{throw Error('Invalid sandbox stage');};
 if(typeof stage!=='string'||!stage.startsWith('/')||/[,\r\n]/.test(stage))fail();
 const root=realpathSync(stage);
 if(root!==stage||root==='/')fail();
 const uid=process.getuid?.();
 if(!Number.isInteger(uid))fail();
 const found=new Set();
 const manifest=content?createHash('sha256'):null;
 let total=0;
 function walk(relative){
  const dir=relative?join(root,relative):root;
  const directory=lstatSync(dir);
  if(!directory.isDirectory()||directory.uid!==uid||(directory.mode&0o022))fail();
  manifest?.update(JSON.stringify(['dir',relative,...identity(directory)])+'\n');
  const names=readdirSync(dir).sort();
  if(names.length>32)fail();
  for(const name of names){
   const path=relative?relative+'/'+name:name;
   const st=lstatSync(join(root,path));
   if(st.isDirectory()&&stageDirs.has(path)){walk(path);continue;}
   if(!st.isFile()||st.uid!==uid||st.nlink!==1||!stageFiles.has(path)||st.size>1048576||(st.mode&0o022))fail();
   total+=st.size;
   if(total>4194304)fail();
   if(manifest)manifest.update(JSON.stringify(['file',path,...identity(st),fingerprintFile(join(root,path),st,fail)])+'\n');
   found.add(path);
  }
 }
 walk('');
 if(requiredFiles.some(path=>!found.has(path)))fail();
 return {root,fingerprint:manifest?.digest('hex')};
}
export const validateSandboxStage=stage=>inspectSandboxStage(stage,false).root;
// Export only fixed diagnostic codes, never subprocess errors or output.
const sandboxFailures=new WeakMap();
function sandboxFailure(reason,detail){
 const error=Error('Sandbox parser or cleanup failed');
 sandboxFailures.set(error,Object.freeze({reason,...(detail?{detail}:{})}));
 return error;
}
export const sandboxErrorReason=error=>sandboxFailures.get(error)?.reason;
export const sandboxErrorDiagnostic=error=>sandboxFailures.get(error);
const workerPhases=['input-read','input-size','input-json','input-shape','source-size','analysis','output'];
const workerRecords=new Map(workerPhases.map(phase=>['AST worker failed: '+phase+'\n','ast-worker-'+phase]));
const resourceDiagnostics=new Set(['sandbox-timeout','sandbox-output-limit','sandbox-work-budget','ast-worker-input-size','ast-worker-source-size']);
const processDiagnostics=new Set([...workerRecords.values(),...resourceDiagnostics]);
export const isSandboxProcessDiagnostic=value=>processDiagnostics.has(value);
export const isSandboxResourceDiagnostic=value=>resourceDiagnostics.has(value);
function processDiagnostic(language,error){
 if(error?.code==='ETIMEDOUT')return 'sandbox-timeout';
 if(error?.code==='ENOBUFS')return 'sandbox-output-limit';
 // The trusted JS worker's entire fixed stderr record is matched, never echoed.
 // Unrecognized, mixed or oversized output is just a generic process failure.
 if(language==='js'&&error?.status===1&&Buffer.isBuffer(error.stderr)&&error.stderr.length<=64)
  return workerRecords.get(error.stderr.toString('utf8'));
}
export function createSandboxParsers({stage,invoke=docker,remainingRunMs}){
 // This baseline detects later changes; trust in initial bytes comes from stage creation.
 let root,fingerprint;
 try{({root,fingerprint}=inspectSandboxStage(stage,true));}catch{throw sandboxFailure('sandbox-stage-invalid');}
 function parse(language,source,path){
  if(typeof source!=='string'||Buffer.byteLength(source)>70000)throw Error('Invalid sandbox input');
  if(language==='js'&&(typeof path!=='string'||path.length>240))throw Error('Invalid sandbox path');
  const spec=specs[language],name='neryx-parser-'+randomUUID();
  const input=language==='js'?JSON.stringify({path,source}):source;
  if(Buffer.byteLength(input)>130000)throw Error('Invalid sandbox transport size');
  const args=['run','-i','--name',name,'--pull','never','--platform','linux/amd64',
   '--network','none','--read-only','--cap-drop','ALL','--security-opt','no-new-privileges:true',
   '--user','65534:65534','--memory',spec.memory,'--memory-swap',spec.memory,'--cpus','0.5',
   '--pids-limit',spec.pids,'--tmpfs','/tmp:rw,noexec,nosuid,nodev,size=1m',
   '--mount','type=bind,source='+root+',target=/parser,readonly','--entrypoint',spec.entry,spec.image,...spec.args];
  let data,detail,reason='sandbox-stage-invalid',attempted=false,cleanupFailed=false;
  try{
   if(inspectSandboxStage(root,true).fingerprint!==fingerprint)throw Error('Invalid sandbox stage');
   reason='sandbox-run-failed';
   const available=remainingRunMs===undefined?15000:remainingRunMs();
   if(!Number.isSafeInteger(available)||available<1){detail='sandbox-work-budget';throw Error('No sandbox run budget');}
   attempted=true;
   // Only the run uses the caller's remaining budget. Cleanup keeps its independent limits.
   const raw=invoke(args,input,Math.min(15000,available),language==='js'?131072:4096);
   reason='sandbox-result-invalid';
   data=JSON.parse(raw.toString('utf8'));
   if(language==='js'){
    if(Object.keys(data).sort().join(',')!=='findings,parsed'||data.findings.some(f=>Object.keys(f).sort().join(',')!=='line,rule'))throw Error('Bad AST shape');
    validateAstResult(data);
   }else validateSyntaxResult(language,data);
   reason=null;
  }catch(error){
   if(attempted&&reason==='sandbox-run-failed')detail=processDiagnostic(language,error);
  }
  finally{
   if(attempted){
    try{invoke(['rm','-f',name],'',10000,4096);}catch{cleanupFailed=true;}
    try{
     const remaining=invoke(['ps','-a','--filter','name=^/'+name+'$','--format','{{.Names}}'],'',10000,4096);
     if(remaining.toString('utf8').trim()!=='')cleanupFailed=true;
    }catch{cleanupFailed=true;}
   }
  }
  if(cleanupFailed)throw sandboxFailure(reason?'sandbox-parser-and-cleanup-failed':'sandbox-cleanup-failed',detail);
  if(reason)throw sandboxFailure(reason,detail);
  return data;
 }
 return Object.freeze({rubySyntax:source=>parse('ruby',source),jsonSyntax:source=>parse('json',source),pythonSyntax:source=>parse('python',source),yamlSyntax:source=>parse('yaml',source),ast:(path,source)=>parse('js',source,path)});
}

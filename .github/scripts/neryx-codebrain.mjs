import {analyzeSource} from '../../eval/genesis/code-analyzer.mjs';
import {appendFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
export function gitBlobHash(bytes){
 return createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
}
import {execFileSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createSandboxParsers,validateAstResult,astLabels,sandboxErrorDiagnostic,isSandboxProcessDiagnostic,isSandboxResourceDiagnostic} from './neryx-sandbox.mjs';
export {validateAstResult};

// PR contents are fetched as inert blobs, never checked out or executed.
const okPath=p=>typeof p==='string'&&p.length<241&&!/[\x00-\x1f\x7f\\]/.test(p)&&!p.startsWith('/')&&!p.split('/').some(x=>!x||x==='.'||x==='..');
const clean=s=>String(s).replace(/[^\p{L}\p{N} ./_-]/gu,'_').slice(0,240);
const scanFailures=new WeakMap();
function scanFailure(code,message){
 const error=Error(message);
 scanFailures.set(error,code);
 return error;
}
const rowReasons=new Set([
 'unsupported','invalid-path','not-added-or-modified','unsupported-change-status','unsupported-type','invalid-sha',
 'blob-fetch-failed','blob-invalid','size-or-encoding','source-encoding-invalid','parser-run-failed','parser-result-invalid',
 'python-ast-parse','ruby-parser-unavailable','ruby-syntax-check','json-parse','yaml-ast-parse','ambiguous-js-parser-rejection',
 'ast','ast-syntax-error','heuristic-only','findings-truncated','sandbox-stage-invalid','sandbox-run-failed',
 'sandbox-result-invalid','sandbox-parser-and-cleanup-failed','sandbox-cleanup-failed'
]);
const inputDiagnostics=new Set(['source-size-limit','scan-source-budget','blob-encoding-invalid','github-response-limit']);
const isRowDiagnostic=value=>inputDiagnostics.has(value)||isSandboxProcessDiagnostic(value);
function rowDiagnosis(row){
 const reason=rowReasons.has(row.reason)?row.reason:'scan-incomplete';
 const detail=isRowDiagnostic(row.detail)?row.detail:null;
 const classification=reason==='unsupported-type'||reason==='not-added-or-modified'?'Nicht geprüft':
  reason==='heuristic-only'||reason==='ambiguous-js-parser-rejection'?'Heuristischer Prüfpfad':
  reason==='findings-truncated'||detail==='source-size-limit'||detail==='scan-source-budget'||detail==='github-response-limit'||
   (reason==='sandbox-run-failed'&&isSandboxResourceDiagnostic(detail))?'Ressourcenlimit':
  row.status==='checked'?'Geprüft':'Technischer Fehler';
 return reason+(detail?' / '+detail:'')+'; '+classification;
}
export const parserEnv=()=>({PATH:process.env.PATH||'/usr/bin:/bin',LANG:'C.UTF-8'});
// Bound the direct parser process even if it ignores SIGTERM. This does not
// isolate or terminate arbitrary descendants; external sandboxing is separate.
export function runParser(executable,args,input,maxBuffer){
 return execFileSync(executable,args,{input,timeout:5000,killSignal:'SIGKILL',maxBuffer,windowsHide:true,stdio:['pipe','pipe','pipe'],env:parserEnv()});
}
const pythonSyntaxDefault=source=>{
 const helper=fileURLToPath(new URL('./neryx-python-syntax.py',import.meta.url));
 const output=runParser('python3',['-I','-S',helper],source,4096);
 const parsed=JSON.parse(output.toString('utf8'));
 if(typeof parsed.parsed!=='boolean')throw Error('invalid python result');
 return parsed;
};
const yamlSyntaxDefault=source=>{
 const helper=fileURLToPath(new URL('./neryx-yaml-syntax.rb',import.meta.url));
 const output=runParser('ruby',['-W0',helper],source,4096);
 const parsed=JSON.parse(output.toString('utf8'));
 if(typeof parsed.parsed!=='boolean')throw Error('invalid YAML result');
 return parsed;
};
// Shared isolated AST parser for trusted manual and unprivileged snapshot scanning.
export const astWorkerDefault=(path,source)=>{
 const helper=fileURLToPath(new URL('../../eval/genesis-ast/codebrain-worker.mjs',import.meta.url));
 const output=runParser(process.execPath,['--max-old-space-size=128',helper],JSON.stringify({path,source}),131072);
 const result=JSON.parse(output.toString('utf8'));
 return validateAstResult(result);
};
const labels={JS001:'Dynamische Ausführung',JS002:'Dynamische Kompilierung',JS003:'HTML-Zuweisung',JS004:'Speicherlöschung',JS005:'document.write',JS006:'Mögliche doppelte Funktion',SEC001:'Möglicher privater Schlüssel'};

export async function inspect({repo,number,token,request=fetch,analyze=analyzeSource,ast=null,anonymous=false,pythonSyntax=pythonSyntaxDefault,yamlSyntax=yamlSyntaxDefault,rubySyntax=null,jsonSyntax=source=>{try{JSON.parse(source.replace(/^\uFEFF/,''));return {parsed:true,line:null};}catch(e){if(!(e instanceof SyntaxError))throw e;return {parsed:false,line:1};}}}){
 if(!/^[\w.-]+\/[\w.-]+$/.test(repo)||!Number.isInteger(number)||number<1||number>1000000||(!anonymous&&!token))throw scanFailure('scan-invalid-context','Ungültiger Auftrag');
 const base='https://api.github.com/repos/'+repo;
 const get=async path=>{
  const response=await request(base+path,{headers:{...(anonymous?{}:{Authorization:'Bearer '+token}),Accept:'application/vnd.github+json'},redirect:'error',signal:AbortSignal.timeout(15000)});
  if(response.redirected===true)throw scanFailure('github-redirect-rejected','Unexpected GitHub redirect');
  if(!response.ok){
   const status=response.status;
   throw scanFailure('github-http-error',Number.isInteger(status)&&status>=100&&status<=599?'GitHub HTTP '+status:'GitHub HTTP error');
  }
  // GitHub file-list responses include patches; bound transport bytes before JSON.parse.
  // Limits: PR metadata 64 KiB, file list 4 MiB, individual blobs 96 KiB.
  const limit=path.includes('/git/blobs/')?98304:path.includes('/files?')?4194304:65536;
  if(response.headers?.get){
   const length=Number(response.headers.get('content-length'));
   if(Number.isFinite(length)&&length>limit)throw scanFailure('github-response-limit','GitHub response too large');
  }
  if(response.body?.getReader){
   const reader=response.body.getReader();
   const chunks=[];let total=0;
   try{
    while(true){
     const {done,value}=await reader.read();
     if(done)break;
     total+=value.byteLength;
     if(total>limit)throw scanFailure('github-response-limit','GitHub response too large');
     chunks.push(value);
    }
   }catch(e){await reader.cancel().catch(()=>{});throw e;}
   return JSON.parse(Buffer.concat(chunks,total).toString('utf8'));
  }
  // Compatibility with in-memory mock responses used by offline contract tests.
  return response.json();
 };
 const pr=await get('/pulls/'+number);
 if(pr?.state!=='open'||pr?.base?.ref!=='main'||!/^[a-f0-9]{40}$/i.test(pr?.head?.sha||''))throw scanFailure('scan-pr-ineligible','PR nicht geeignet');
 if(!Number.isInteger(pr.changed_files)||pr.changed_files<1||pr.changed_files>30)throw scanFailure('scan-inventory-count','Leere oder zu große Dateiliste');
 const initialHead=pr.head.sha, initialBase=pr.base.sha, initialCount=pr.changed_files;
 const files=await get('/pulls/'+number+'/files?per_page=100');
 if(!Array.isArray(files)||files.length!==initialCount)throw scanFailure('scan-inventory-incomplete','Unvollständige Dateiliste');
 const seen=new Set();
 for(const f of files){
  if(!f||typeof f.filename!=='string'||seen.has(f.filename))throw scanFailure('scan-inventory-invalid','Invalid or duplicate file inventory');
  seen.add(f.filename);
 }
 const rows=[];let used=0;
 for(const f of files){
  const path=f?.filename;
  const row={file:okPath(path)?path:'[invalid-path]',status:'skipped',reason:'unsupported',findings:[]};
  rows.push(row);
  if(!okPath(path)){row.reason='invalid-path';continue;}
  if(f.status==='removed'){row.reason='not-added-or-modified';continue;}
  if(!['added','modified','renamed','copied','changed'].includes(f.status)){row.reason='unsupported-change-status';continue;}
  if(!/\.(js|mjs|cjs|json|yml|yaml|py|rb)$/.test(path)){row.reason='unsupported-type';continue;}
  if(!/^[a-f0-9]{40}$/i.test(f.sha||'')){row.reason='invalid-sha';continue;}
  let failure='blob-fetch-failed';
  try{
   const blob=await get('/git/blobs/'+f.sha);
   failure='blob-invalid';
   if(blob.encoding!=='base64'||typeof blob.content!=='string'||!Number.isInteger(blob.size)||blob.size<0){
    row.reason='size-or-encoding';row.detail='blob-encoding-invalid';continue;
   }
   if(blob.content.length>96000||blob.size>70000){row.reason='size-or-encoding';row.detail='source-size-limit';continue;}
   if(used+blob.size>500000){row.reason='size-or-encoding';row.detail='scan-source-budget';continue;}
   // Buffer.from(..., 'base64') silently ignores invalid characters: reject corruption.
   if(blob.sha!==undefined&&blob.sha!==f.sha)throw Error('Blob SHA mismatch');
   const encoded=blob.content.replace(/[\r\n]/g,'');
   if(!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(encoded))throw Error('Invalid base64');
   const bytes=Buffer.from(encoded,'base64');
   if(bytes.length!==blob.size||bytes.includes(0)||bytes.toString('base64')!==encoded)throw Error('Invalid bytes');
   if(gitBlobHash(bytes)!==f.sha.toLowerCase())throw Error('Git blob content hash mismatch');
   failure='source-encoding-invalid';
   const source=bytes.toString('utf8');
   if(!Buffer.from(source,'utf8').equals(bytes))throw Error('Invalid UTF8');
   used+=bytes.length;
   let matches=[];
   failure='parser-run-failed';
   if(/\.py$/.test(path)){
    const parsed=pythonSyntax(source);
    failure='parser-result-invalid';
    if(!parsed||typeof parsed.parsed!=='boolean')throw Error('invalid python syntax result');
    if(!parsed.parsed)matches=[{rule:'PY000',line:Number.isInteger(parsed.line)&&parsed.line>0?parsed.line:1,label:'Python-Syntaxfehler',kind:'confirmed'}];
    row.reason='python-ast-parse';
   }else if(/\.rb$/.test(path)){
    if(typeof rubySyntax!=='function'){row.status='error';row.reason='ruby-parser-unavailable';continue;}
    const parsed=rubySyntax(source);
    failure='parser-result-invalid';
    if(!parsed||typeof parsed.parsed!=='boolean'||(parsed.parsed?parsed.line!==null:parsed.line!==1))throw Error('Ruby syntax not verified');
    if(!parsed.parsed)matches=[{rule:'RB000',line:1,label:'Ruby-Syntaxfehler (Dateiebene)',kind:'confirmed'}];
    row.reason='ruby-syntax-check';
   }else if(/\.json$/.test(path)){
    const parsed=jsonSyntax(source);
    failure='parser-result-invalid';
    if(!parsed||typeof parsed.parsed!=='boolean'||(parsed.parsed?parsed.line!==null:parsed.line!==1))throw Error('invalid JSON syntax result');
    if(!parsed.parsed){
     matches=[{rule:'JSON000',line:1,label:'JSON-Syntaxfehler',kind:'confirmed'}];
    }
    row.reason='json-parse';
   }else if(/\.ya?ml$/.test(path)){
    // Psych.parse_stream creates an AST only: no YAML object deserialization.
    const parsed=yamlSyntax(source);
    failure='parser-result-invalid';
    if(!parsed||typeof parsed.parsed!=='boolean')throw Error('invalid YAML syntax result');
    // A parser position is not a root-cause location. Do not invent a
    // position when the adapter has none or line conventions are ambiguous.
    const conventionalLines=!/[\u0085\u2028\u2029]/.test(source);
    const lineAt=offset=>1+(source.slice(0,offset).match(/\r\n|[\r\n]/g)?.length??0);
    if(!parsed.parsed){
     const line=conventionalLines&&Number.isSafeInteger(parsed.line)&&parsed.line>=1&&parsed.line<=lineAt(source.length)?parsed.line:null;
     matches.push({rule:'YAML000',line,label:'YAML-Syntaxfehler',kind:'confirmed'});
    }
    const markers=[[/pull_request_target\s*:/,'CI-Trigger pull_request_target'],[/\b(?:contents|actions|pull-requests)\s*:\s*write\b/,'CI-Schreibrechte'],[/\$\{\{[^\n]*github\.event\./,'Unvertrauenswürdiger Event-Ausdruck']];
    for(const [re,label] of markers){
     const match=re.exec(source);
     if(match)matches.push({rule:'YAML-WARN',line:conventionalLines?lineAt(match.index):null,label,kind:'heuristic'});
    }
    row.reason='yaml-ast-parse';
   }else if(ast){
    const raw=ast(path,source);
    failure='parser-result-invalid';
    const data=validateAstResult(raw);
    // A .js file can be JSX, Flow, or another dialect. No authoritative
    // language-mode metadata is available; do not assert a universal syntax error.
    const ambiguous=!data.parsed&&path.endsWith('.js');
    const findings=data.parsed?data.findings:[...data.findings.filter(f=>f.rule==='AST000'),...data.findings.filter(f=>f.rule!=='AST000')];
    matches=findings.map(v=>({
     rule:v.rule,line:v.line,
     label:ambiguous&&v.rule==='AST000'?'Acorn lehnt getestete JS-Modi ab; Dialekt unbekannt':astLabels[v.rule],
     kind:!ambiguous&&v.rule==='AST000'?'confirmed':'heuristic'
    }));
    row.reason=ambiguous?'ambiguous-js-parser-rejection':data.parsed?'ast':'ast-syntax-error';
   }else{
    // JS000 from vm.Script is unreliable for ESM; never report it as confirmed syntax.
    const raw=analyze(path,source);
    failure='parser-result-invalid';
    matches=raw.filter(v=>v.rule!=='JS000').map(v=>({rule:v.rule,line:v.line,label:labels[v.rule]||'Heuristischer Hinweis',kind:'heuristic'}));
    row.reason='heuristic-only';
   }
   row.status=row.reason==='heuristic-only'||row.reason==='ambiguous-js-parser-rejection'?'skipped':'checked';
   row.findings=matches.slice(0,40).map(v=>({rule:v.rule,line:v.line,label:v.label,kind:v.kind}));
   if(matches.length>40){row.status='skipped';row.reason='findings-truncated';}
  }catch(error){
   const diagnostic=sandboxErrorDiagnostic(error);
   const transportCode=scanFailures.get(error);
   row.status='error';row.reason=diagnostic?.reason??failure;
   if(diagnostic?.detail)row.detail=diagnostic.detail;
   else if(transportCode==='github-response-limit')row.detail=transportCode;
  }
 }
 const fresh=await get('/pulls/'+number);
 if(fresh?.head?.sha!==initialHead||fresh?.state!=='open'||fresh?.base?.ref!=='main'||fresh?.changed_files!==initialCount||fresh?.base?.sha!==initialBase)throw scanFailure('scan-pr-changed','PR changed during review');
 return {number,sha:initialHead,rows,checked:rows.filter(x=>x.status==='checked').length,complete:rows.every(x=>x.status==='checked'),blocking:rows.some(x=>x.findings.some(f=>f.kind==='confirmed'))};
}
export function render(r){
 const lines=['# NERYX CodeBrain 1.4','','Keine API-KI. Syntaxprüfung für JS, Python, Ruby, JSON und YAML; Sicherheitswarnungen bleiben heuristisch. Keine vollständige Codefreigabe.','','PR #'+r.number+' | Commit '+r.sha,'','**Abdeckung: '+(r.complete?'alle unterstützten Dateitypen geprüft':'UNVOLLSTÄNDIG')+' ('+r.checked+' von '+r.rows.length+' Dateien)**'];
 if(r.rows.some(x=>x.reason==='heuristic-only'))lines.push('JavaScript ohne AST: nur heuristische Hinweise, keine bestätigte Syntaxprüfung.');
 const syntax=r.blocking?'Bestätigte Syntaxfehler gefunden: Prüfung nicht bestanden.':r.checked>0?
  'Keine bestätigten Syntaxfehler in geprüften Dateien festgestellt.':'Keine belastbare Syntaxaussage: keine Datei vollständig geprüft.';
 lines.push('**'+syntax+'**','','| Datei | Status | Hinweise |','|---|---|---|');
 for(const x of r.rows){
  lines.push('| '+clean(x.file)+' | '+clean(x.status)+' ('+rowDiagnosis(x)+') | '+x.findings.length+' |');
  for(const v of x.findings){
   const position=Number.isSafeInteger(v.line)&&v.line>0?(v.rule==='YAML000'?' an Parserposition Zeile ':' in Zeile ')+v.line:' auf Dateiebene';
   lines.push('- '+clean(v.rule)+position+': '+clean(v.label)+' ('+(v.kind==='confirmed'?'bestätigter Syntaxfehler':'heuristische Warnung')+')');
  }
 }
 lines.push('','Ein grüner Lauf garantiert weder Korrektheit noch Sicherheit.');
 return lines.join('\n')+'\n';
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{
  const parsers=createSandboxParsers({stage:process.env.CODEBRAIN_SANDBOX_STAGE});
  const r=await inspect({repo:process.env.GITHUB_REPOSITORY,number:Number(process.env.PR_NUMBER),token:process.env.GH_TOKEN,...parsers});
  const summary=render(r);
  if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,summary);
  else console.log(summary);
  console.log('NERYX CodeBrain checked='+r.checked+' total='+r.rows.length);
  if(!r.complete||r.blocking)process.exitCode=1;
 }catch(e){
  const code=sandboxErrorDiagnostic(e)?.reason??scanFailures.get(e)??'scan-incomplete';
  const detail=(code==='github-http-error'?e.message:'Check incomplete')+' ['+code+']';
  console.error('NERYX CodeBrain: '+detail);
  if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,'# NERYX CodeBrain\n\nPrüfung fehlgeschlagen: '+detail+'\n');
  process.exitCode=1;
 }
}

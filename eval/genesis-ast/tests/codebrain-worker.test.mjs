import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {existsSync,mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {astWorkerDefault} from '../../../.github/scripts/neryx-codebrain.mjs';
// A file marker is observable across process boundaries even if execution
// produces the same valid AST result and exits normally.
function canary(t,prefix=''){
 const dir=mkdtempSync(join(tmpdir(),'neryx-worker-canary-'));
 t.after(()=>rmSync(dir,{recursive:true,force:true}));
 const marker=join(dir,'neryx-executed');
 const payload='process.getBuiltinModule("node:fs").writeFileSync('+JSON.stringify(marker)+',"executed")';
 assert.equal(existsSync(marker),false);
 return {dir,marker,source:prefix+'eval('+JSON.stringify(payload)+');'};
}
function assertInert(marker){
 assert.equal(existsSync(marker),false,'source executed in a child process');
}
function assertParsed(output){
 assert.equal(output.parsed,true);
 assert.ok(output.findings.some(x=>x.rule==='AST001'));
}
test('separate AST worker safely parses ES modules without executing source',t=>{
 const {source,marker}=canary(t,'export const x = 1; ');
 assertParsed(astWorkerDefault('untrusted.mjs',source));
 assertInert(marker);
});
test('separate AST worker leaves a cross-process marker untouched for script-compatible source',t=>{
 const {source,marker}=canary(t);
 assertParsed(astWorkerDefault('untrusted.mjs',source));
 assertInert(marker);
});
test('real AST worker leaves a private marker absent for plain module code',t=>{
 const dir=mkdtempSync(join(tmpdir(),'neryx-worker-plain-'));
 t.after(()=>rmSync(dir,{recursive:true,force:true}));
 const marker=join(dir,'ordinary-marker');
 const source='import {writeFileSync} from "node:fs";\nwriteFileSync('+JSON.stringify(marker)+',"ordinary");\n';
 assert.equal(existsSync(marker),false);
 const result=astWorkerDefault('ordinary.mjs',source);
 assert.equal(result.parsed,true);
 assert.equal(existsSync(marker),false,'input must not create the marker');
});
test('separate AST worker parses an exit canary without terminating with its exit code',()=>{
 assertParsed(astWorkerDefault('untrusted.mjs','eval("process.exit(73)");'));
});
test('separate AST worker returns only fixed field names, never source contents',()=>{
 const output=astWorkerDefault('unsafe.mjs','eval("FAKE_TOKEN_NEVER_PRINT");');
 assert.doesNotMatch(JSON.stringify(output),/FAKE_TOKEN_NEVER_PRINT/);
 assert.ok(output.findings.some(x=>x.rule==='AST001'));
});
test('separate AST worker recognizes confirmed parse errors',()=>{
 const output=astWorkerDefault('broken.mjs','export const = ;');
 assert.equal(output.parsed,false);
 assert.equal(output.findings[0].rule,'AST000');
});
test('real AST worker preserves syntax before placeholder warnings at the finding cap',()=>{
 const source='// -----BEGIN PRIVATE KEY-----\n'.repeat(43)+'export const = ;';
 const output=astWorkerDefault('ordinary.mjs',source);
 assert.equal(output.parsed,false);
 assert.equal(output.findings.length,41);
 assert.deepEqual(output.findings[0],{rule:'AST000',line:44});
 assert.ok(output.findings.slice(1).every(f=>f.rule==='SEC001'));
});
test('separate AST worker bounds finding output to a maximum of 41',()=>{
 const output=astWorkerDefault('many.js','eval("x");'.repeat(55));
 assert.equal(output.findings.length,41);
});

test('AST worker rejects inputs above 70 KB including multibyte UTF-8',()=>{
 assert.throws(()=>astWorkerDefault('oversized.mjs','a'.repeat(70001)));
 assert.throws(()=>astWorkerDefault('oversized.mjs','ä'.repeat(35001)));
});
test('AST worker caps raw stdin bytes before JSON parsing',()=>{
 const helper=new URL('../codebrain-worker.mjs',import.meta.url);
 const output=spawnSync(process.execPath,[fileURLToPath(helper)],{
  input:' '.repeat(130001),encoding:'utf8',timeout:2500,maxBuffer:16384
 });
 assert.equal(output.status,1);
 assert.equal(output.stderr,'AST worker failed: input-size\n');
 assert.equal(output.stdout,'');
});


test('AST worker distinguishes invalid JSON, request shape and source size without echoing input',()=>{
 const helper=fileURLToPath(new URL('../codebrain-worker.mjs',import.meta.url));
 const cases=[['{"PRIVATE_INPUT', 'input-json'],[JSON.stringify({path:'PRIVATE_INPUT',source:42}),'input-shape'],[JSON.stringify({path:'sample.mjs',source:'ä'.repeat(35001)}),'source-size']];
 for(const [input,phase] of cases){
  const child=spawnSync(process.execPath,[helper],{input,encoding:'utf8',timeout:2500,maxBuffer:16384});
  assert.ifError(child.error);
  assert.equal(child.signal,null);
  assert.equal(child.status,1);
  assert.equal(child.stdout,'');
  assert.equal(child.stderr,'AST worker failed: '+phase+'\n');
 }
});

// Positive control: only the fixed synthetic canary may be executed by this
// temporary worker copy. It still returns the normal AST result, proving that
// the shared non-execution assertion, not a crash, detects the regression.
test('non-execution oracle rejects a successful but source-executing worker mutation',t=>{
 const {dir,marker,source}=canary(t);
 const worker=new URL('../codebrain-worker.mjs',import.meta.url);
 const analyzer=new URL('../analyzer.mjs',import.meta.url);
 const original=readFileSync(worker,'utf8');
 const importAnchor="from './analyzer.mjs';";
 const executionAnchor=' const r=analyzeAST(path,source);';
 assert.equal(original.split(importAnchor).length,2);
 assert.equal(original.split(executionAnchor).length,2);
 const mutant=original.replace(importAnchor,()=> 'from '+JSON.stringify(analyzer.href)+';')
  .replace(executionAnchor,()=> ' if(source==='+JSON.stringify(source)+') eval(source);\n'+executionAnchor);
 const mutantPath=join(dir,'worker.mjs');
 writeFileSync(mutantPath,mutant,{mode:0o600});
 const expected=astWorkerDefault('untrusted.mjs',source);
 assertParsed(expected);
 assertInert(marker);
 const child=spawnSync(process.execPath,['--max-old-space-size=128',mutantPath],{
  input:JSON.stringify({path:'untrusted.mjs',source}),encoding:'utf8',timeout:5000,maxBuffer:131072,
  env:{PATH:process.env.PATH||'/usr/bin:/bin',LANG:'C.UTF-8'},cwd:dir
 });
 assert.ifError(child.error);
 assert.equal(child.signal,null);
 assert.equal(child.status,0,child.stderr);
 assert.deepEqual(JSON.parse(child.stdout),expected);
 assert.equal(readFileSync(marker,'utf8'),'executed');
 assert.throws(()=>assertInert(marker),{code:'ERR_ASSERTION',message:/source executed in a child process/});
});

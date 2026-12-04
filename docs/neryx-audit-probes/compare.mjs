import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const args=process.argv.slice(2);
if(args.length!==1)throw Error('Usage: node compare.mjs <trusted candidate checkout>');
const root=resolve(args[0]);
const file=name=>fileURLToPath(new URL(name,import.meta.url));
const parser=resolve(root,'.github/scripts/neryx-yaml-syntax.rb');
const {inspect,gitBlobHash}=await import(pathToFileURL(resolve(root,'.github/scripts/neryx-codebrain.mjs')));
function ruby(file,source){
 return JSON.parse(execFileSync(process.env.RUBY_EXE||'ruby',[file],{encoding:'utf8',input:source,timeout:5000,maxBuffer:16384}));
}
let legacyMatches=0;
for(const [name,source,expect] of JSON.parse(readFileSync(file('quality-cases.json'),'utf8'))){
 const path=name==='non-workflow config'?'settings.yml':'.github/workflows/test.yml';
 const blob=gitBlobHash(Buffer.from(source)); const head='a'.repeat(40);
 const r=await inspect({repo:'example/repo',number:94,token:'fixture',yamlSyntax:s=>ruby(parser,s),request:async url=>{
   let data;
   if(url.endsWith('/pulls/94'))data={state:'open',base:{ref:'main'},head:{sha:head},changed_files:1};
   else if(url.includes('/files?'))data=[{filename:path,status:'modified',sha:blob}];
   else if(url.endsWith('/git/blobs/'+blob))data={encoding:'base64',size:Buffer.byteLength(source),content:Buffer.from(source).toString('base64')};
   else throw new Error('unexpected fixture URL');
   return {ok:true,json:async()=>data};
 }});
 const old=r.rows[0].findings.some(x=>x.kind==='confirmed')?null:r.rows[0].findings.filter(x=>x.label.includes('CI-Trigger')||x.label==='CI-Schreibrechte').map(x=>[x.label.includes('CI-Trigger')?'event':'write',x.line]);
 const current=path.startsWith('.github/workflows/')?ruby(file('structural.rb'),source):[];
 assert.deepEqual(current,expect,name);
 if(JSON.stringify(old)===JSON.stringify(expect))legacyMatches++;
 console.log(name==='missing position for unsupported line conventions'?'CRLF position':name, 'legacy', JSON.stringify(old), 'structured', JSON.stringify(current));
}
console.log('labelled fixture matches:',legacyMatches,'of 10 legacy, 10 of 10 structured');

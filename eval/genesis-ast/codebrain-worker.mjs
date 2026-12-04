// Trusted child worker. Receives inert JavaScript text, parses only, never imports source.
import {readSync} from 'node:fs';
import {analyzeAST} from './analyzer.mjs';
// Only fixed phase codes go to stderr; stdout remains the parser JSON contract.
let phase='input-read';
try{
 const maxInput=130000,buffer=Buffer.alloc(maxInput+1);
 let size=0;
 while(size<buffer.length){
  const n=readSync(0,buffer,size,buffer.length-size,null);
  if(n===0)break;
  size+=n;
 }
 phase='input-size';
 if(size>maxInput)throw Error();
 const body=buffer.toString('utf8',0,size);
 phase='input-json';
 const request=JSON.parse(body);
 phase='input-shape';
 if(!request||typeof request.path!=='string'||typeof request.source!=='string')throw Error();
 const {path,source}=request;
 phase='source-size';
 if(Buffer.byteLength(source,'utf8')>70000)throw Error();
 phase='analysis';
 const r=analyzeAST(path,source);
 // A syntax diagnostic must survive the cap even with many source-level notices.
 const findings=r.parsed?r.findings:[...r.findings.filter(f=>f.rule==='AST000'),...r.findings.filter(f=>f.rule!=='AST000')];
 const output={parsed:r.parsed,findings:findings.slice(0,41).map(({rule,line})=>({rule,line}))};
 phase='output';
 process.stdout.write(JSON.stringify(output));
}catch{
 process.stderr.write('AST worker failed: '+phase+'\n');
 process.exitCode=1;
}

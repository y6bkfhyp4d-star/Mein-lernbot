import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,mkdtempSync,mkdirSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync,spawnSync} from 'node:child_process';

const root=new URL('../../',import.meta.url);
const read=path=>readFileSync(fileURLToPath(new URL(path,root)),'utf8');

test('manual CodeBrain workflow stays read-only, default-branch gated, secret-free',()=>{
 const text=read('.github/workflows/neryx-codebrain.yml');
 assert.match(text,/^\s*workflow_dispatch:/m);
 assert.doesNotMatch(text,/^\s*pull_request_target:/m);
 assert.match(text,/^\s*contents: read$/m);
 assert.match(text,/^\s*pull-requests: read$/m);
 assert.doesNotMatch(text,/^\s*(?:contents|pull-requests|actions): write$/m);
 assert.doesNotMatch(text,/secrets\s*\./);
 assert.match(text,/github\.ref == 'refs\/heads\/main'/);
 assert.match(text,/^\s+ref: \$\{\{ github\.sha \}\}$/m);
 assert.match(text,/persist-credentials: false/);
 assert.match(text,/npm ci --ignore-scripts/);
 assert.doesNotMatch(text,/npm (?:install|ci)(?![^\n]*--ignore-scripts)/);
 assert.doesNotMatch(text,/pull_request_target|sudo |curl .*\|.*sh|eval\s+/);
 assert.match(text,/timeout-minutes:/);
});
test('public smoke workflow has no token permissions, secrets, or privileged trigger',()=>{
 const text=read('.github/workflows/neryx-codebrain-public-smoke.yml');
 assert.match(text,/permissions: \{\}/);
 assert.match(text,/^\s*pull_request:/m);
 assert.doesNotMatch(text,/^\s*pull_request_target:/m);
 assert.doesNotMatch(text,/secrets\s*\.|github\.token|GH_TOKEN|GITHUB_TOKEN/);
 assert.doesNotMatch(text,/npm install/);
 assert.doesNotMatch(text,/npm ci(?![^\n]*--ignore-scripts)/);
 assert.match(text,/working-directory: eval\/genesis-ast/);
 assert.match(text,/npm ci --ignore-scripts --no-audit --no-fund/);
 assert.match(text,/persist-credentials: false/);
 assert.match(text,/timeout-minutes:/);
 assert.match(text,/CODEBRAIN_LIVE_PUBLIC: '1'/);
 assert.match(text,/cancel-in-progress: true/);
 assert.match(text,/codebrain-rate-limit-retry\.test\.mjs/);
 assert.match(text,/codebrain-rate-limit-diagnostics\.test\.mjs/);
 assert.match(text,/timeout-minutes: 5/);
 assert.match(text,/CODEBRAIN_PR_NUMBER: \$\{\{ github\.event\.pull_request\.number \}\}/);
 assert.match(text,/codebrain-snapshot-smoke:/);
 assert.match(text,/fetch-depth: 2/);
 assert.match(text,/codebrain-git-snapshot\.test\.mjs/);
 assert.match(text,/CODEBRAIN_PR_HEAD_SHA: \$\{\{ github\.event\.pull_request\.head\.sha \}\}/);
 assert.match(text,/node eval\/tests\/codebrain-git-snapshot\.mjs/);
 assert.match(text,/ruby -c \.github\/scripts\/neryx-yaml-syntax\.rb/);
 assert.doesNotMatch(text,/open PR 97/);
});
test('Python and YAML parser helpers do not run or deserialize analyzed source',()=>{
 const py=read('.github/scripts/neryx-python-syntax.py');
 const rb=read('.github/scripts/neryx-yaml-syntax.rb');
 assert.match(py,/ast\.parse\(/);
 assert.doesNotMatch(py,/\b(?:eval|exec|compile)\s*\(/);
 assert.match(rb,/Psych\.parse_stream\(/);
 assert.doesNotMatch(rb,/\b(?:unsafe_load|load_file|eval|system|exec|spawn)\s*\(/);
});

 // Decode only scalar/map/sequence AST nodes, never construct Ruby objects.
 // Reject aliases, tags and duplicate keys rather than guessing their semantics.
 const decoder=String.raw`
 require 'psych'
 require 'json'
 def decode(n)
   case n
   when Psych::Nodes::Mapping
     raise 'tag' if n.tag || n.anchor
     out={}
     n.children.each_slice(2) do |k,v|
       raise 'key' unless k.is_a?(Psych::Nodes::Scalar) && !k.tag && !k.anchor
       raise 'duplicate or merge key' if out.key?(k.value) || k.value == '<<'
       out[k.value]=decode(v)
     end
     out
   when Psych::Nodes::Sequence
     raise 'tag' if n.tag || n.anchor
     n.children.map { |c| decode(c) }
   when Psych::Nodes::Scalar
     raise 'tag' if n.tag || n.anchor
     n.value
   else
     raise 'unsupported node'
   end
 end
 stream=Psych.parse_stream(STDIN.read(70001))
 raise 'document count' unless stream.children.length == 1
 puts JSON.generate(decode(stream.children.first.root))
 `;
 function workflowStructure(source){
   assert.ok(Buffer.byteLength(source)<=70000);
   return JSON.parse(execFileSync('ruby',['-W0','-e',decoder],{
     input:source,timeout:5000,killSignal:'SIGKILL',maxBuffer:262144,
     stdio:['pipe','pipe','pipe'],env:{PATH:process.env.PATH||'/usr/bin:/bin',LANG:'C.UTF-8'}
   }).toString('utf8'));
 }
 function checkStructure(source,manual){
   const w=workflowStructure(source);
   const mapping=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
   assert.ok(mapping(w)&&mapping(w.on)&&mapping(w.permissions)&&mapping(w.jobs));
   assert.deepEqual(Object.keys(w.on),[manual?'workflow_dispatch':'pull_request']);
   assert.deepEqual(w.permissions,manual?{contents:'read','pull-requests':'read'}:{});
   const ids=manual?['codebrain-manual']:['codebrain-public-smoke','codebrain-snapshot-smoke','parser-image-helpers','parser-image-helpers-compare'];
   assert.deepEqual(Object.keys(w.jobs).sort(),ids.sort());
   assert.equal(Object.hasOwn(w,'env'),false);
   for(const [id,job] of Object.entries(w.jobs)){
     assert.ok(mapping(job));
     // No alternate runner, job-level permissions, services or environment secrets.
     // Only the two fixed helper jobs may add output/dependency wiring.
     const build=id==='parser-image-helpers',compare=id==='parser-image-helpers-compare';
     const allowed=new Set(['name','if','runs-on','timeout-minutes','steps',
       ...(build?['strategy','outputs']:[]),...(compare?['needs']:[])]);
     assert.ok(Object.keys(job).every(k=>allowed.has(k)),id+' unexpected job key');
     assert.equal(job['runs-on'],'ubuntu-24.04');
     assert.equal(job['timeout-minutes'],'5');
     if(manual)assert.equal(job.if,"github.ref == 'refs/heads/main'");
     else if(build){
       assert.equal(job.if,'github.event.pull_request.number == 97');
       assert.deepEqual(job.strategy,{'fail-fast':'false',matrix:{slot:['a','b']}});
       assert.deepEqual(job.outputs,{
         a:"${{ matrix.slot == 'a' && steps.build.outputs.record || '' }}",
         b:"${{ matrix.slot == 'b' && steps.build.outputs.record || '' }}"
       });
     }else if(compare){
       assert.equal(job.if,"${{ !cancelled() && needs.parser-image-helpers.result != 'skipped' }}");
       assert.deepEqual(job.needs,['parser-image-helpers']);
     }else assert.equal(Object.hasOwn(job,'if'),false);
     assert.ok(Array.isArray(job.steps)&&job.steps.length>0);
     for(const step of job.steps){
       assert.ok(mapping(step));
       assert.ok(Object.keys(step).every(k=>['name','uses','with','run','working-directory','env',...(build?['id']:[])].includes(k)));
       if(Object.hasOwn(step,'id'))assert.equal(step.id,'build');
       if(build)assert.equal(Object.hasOwn(step,'env'),false);
       if(compare)assert.deepEqual(step.env,{
         A:'${{ needs.parser-image-helpers.outputs.a }}',
         B:'${{ needs.parser-image-helpers.outputs.b }}',
         BUILD_STATUS:'${{ needs.parser-image-helpers.result }}'
       });
       assert.notEqual(Object.hasOwn(step,'uses'),Object.hasOwn(step,'run'));
       if(step.uses){
         assert.ok(mapping(step.with));
         if(step.uses==='actions/checkout@08c6903cd8c0fde910a37f88322edcfb5dd907a8'){
           assert.equal(step.with['persist-credentials'],'false');
           if(manual)assert.equal(step.with.ref,'${{ github.sha }}');
           else assert.equal(Object.hasOwn(step.with,'ref'),false);
           assert.ok(Object.keys(step.with).every(k=>['ref','persist-credentials','fetch-depth'].includes(k)));
         }else{
           assert.equal(step.uses,'actions/setup-node@49933ea5288caeca8642d1e84afbd3f7d6820020');
           assert.deepEqual(step.with,{'node-version':'22'});
         }
         assert.equal(Object.hasOwn(step,'env'),false);
       }
     }
   }
 }
 test('workflow structural policy checks both real workflows',()=>{
   checkStructure(read('.github/workflows/neryx-codebrain.yml'),true);
   checkStructure(read('.github/workflows/neryx-codebrain-public-smoke.yml'),false);
 });
 test('workflow structural policy rejects permission overrides and ambiguous YAML',()=>{
   const source=read('.github/workflows/neryx-codebrain-public-smoke.yml');
   for(const changed of [
     source.replace('permissions: {}','permissions: {contents: write}'),
     source.replace('permissions: {}','permissions: {}\npermissions: {}'),
     source.replace('    runs-on: ubuntu-24.04','    permissions: {contents: write}\n    runs-on: ubuntu-24.04'),
     source.replace('    runs-on: ubuntu-24.04','    runs-on: self-hosted'),
     source.replace('permissions: {}','permissions: &p {}'),
     source.replace('permissions: {}','permissions: !custom {}'),
     source.replace('  pull_request:','  pull_request_target:'),
     source.replace('persist-credentials: false','persist-credentials: true'),
     source.replace('node-version: \'22\'','node-version: \'22\'\n          token: fake')
   ]){
     assert.notEqual(changed,source);
     assert.throws(()=>checkStructure(changed,false));
   }
 });

test('offline snapshot must receive the event base and head identities',()=>{
 const w=workflowStructure(read('.github/workflows/neryx-codebrain-public-smoke.yml'));
 const scan=w.jobs['codebrain-snapshot-smoke'].steps.find(s=>s.run==='node eval/tests/codebrain-git-snapshot.mjs');
 assert.equal(scan.env.CODEBRAIN_PR_BASE_SHA,'${{ github.event.pull_request.base.sha }}');
 assert.equal(scan.env.CODEBRAIN_PR_HEAD_SHA,'${{ github.event.pull_request.head.sha }}');
 assert.equal(scan.env.CODEBRAIN_PR_MERGE_SHA,'${{ github.sha }}');
});

test('manual scanner requires sandbox adapters and stages images before token-bearing scan',()=>{
 const w=workflowStructure(read('.github/workflows/neryx-codebrain.yml'));
 const steps=w.jobs['codebrain-manual'].steps;
 const i=steps.findIndex(s=>s.run==='node .github/scripts/neryx-codebrain.mjs');
 assert.ok(i>0);
 assert.match(steps[i-1].run,/docker pull --platform linux\/amd64/);
 assert.match(steps[i-1].run,/CODEBRAIN_SANDBOX_STAGE/);
 assert.equal(Object.hasOwn(steps[i-1],'env'),false);
 const cli=read('.github/scripts/neryx-codebrain.mjs').split('if(process.argv[1]&&import.meta.url===')[1];
 assert.match(cli,/createSandboxParsers\(\{stage:process.env.CODEBRAIN_SANDBOX_STAGE\}\)/);
 assert.match(cli,/token:process.env.GH_TOKEN,\.\.\.parsers/);
 assert.doesNotMatch(cli,/astWorkerDefault|pythonSyntaxDefault|yamlSyntaxDefault/);
});

test('public live probe requires sandbox adapters before inspecting external blobs',()=>{
 const w=workflowStructure(read('.github/workflows/neryx-codebrain-public-smoke.yml'));
 const steps=w.jobs['codebrain-public-smoke'].steps;
 const i=steps.findIndex(s=>s.run==='node --test eval/tests/codebrain-live-public.test.mjs');
 assert.ok(i>0);
 assert.match(steps[i-1].run,/CODEBRAIN_SANDBOX_STAGE/);
 assert.match(steps[i-1].run,/docker pull --platform linux\/amd64/);
 const live=read('eval/tests/codebrain-live-public.test.mjs');
 assert.match(live,/createSandboxParsers\(\{stage:process.env.CODEBRAIN_SANDBOX_STAGE,remainingRunMs:budget\?\.remaining\}\)/);
 assert.match(live,/anonymous:true,request,\.\.\.parsers/);
 assert.doesNotMatch(live,/astWorkerDefault|pythonSyntaxDefault|yamlSyntaxDefault/);
});

test('manual checkout binds the dispatch SHA and verifies HEAD before scanner execution',()=>{
 const steps=workflowStructure(read('.github/workflows/neryx-codebrain.yml')).jobs['codebrain-manual'].steps;
 const i=steps.findIndex(s=>s.name==='Verify immutable dispatch checkout');
 assert.equal(i,1);
 assert.equal(steps[0].with.ref,'${{ github.sha }}');
 assert.deepEqual(steps[i].env,{EXPECTED_SHA:'${{ github.sha }}'});
 assert.equal(steps[i].run,'test "$(git rev-parse HEAD)" = "$EXPECTED_SHA"');
});

test('public smoke filter includes the files that supply its parser and workflow checks',()=>{
 const source=read('.github/workflows/neryx-codebrain-public-smoke.yml');
 const block=source.match(/^    paths:\n((?:      - '[^'\n]+'\n)+)/m);
 assert.ok(block,'missing trigger paths');
 const paths=new Set([...block[1].matchAll(/^      - '([^']+)'$/gm)].map(m=>m[1]));
 for(const source of [".github/scripts/neryx-codebrain.mjs",".github/scripts/neryx-sandbox.mjs",".github/scripts/neryx-python-syntax.py",".github/scripts/neryx-yaml-syntax.rb",".github/workflows/neryx-codebrain.yml",".github/workflows/neryx-codebrain-public-smoke.yml","eval/genesis/code-analyzer.mjs","eval/genesis-ast/**","eval/tests/codebrain-workflow-security.test.mjs"])assert.ok(paths.has(source),'missing filter: '+source);
 const checks=source.split('\n').find(line=>line.includes('run: node --test eval/tests/codebrain.test.mjs'));
 assert.match(checks??'',/\beval\/tests\/codebrain-workflow-security\.test\.mjs\b/);
});

test('manual stage reads parser inputs and npm metadata from the dispatch commit',()=>{
 const steps=workflowStructure(read('.github/workflows/neryx-codebrain.yml')).jobs['codebrain-manual'].steps;
 const run=steps.find(s=>s.name==='Prepare pinned sandbox images and minimal trusted parser stage')?.run;
 assert.match(run,/for source in \.github\/scripts\/neryx-python-syntax\.py \.github\/scripts\/neryx-yaml-syntax\.rb eval\/genesis-ast\/analyzer\.mjs eval\/genesis-ast\/codebrain-worker\.mjs; do/);
 assert.match(run,/git --no-replace-objects cat-file blob "\$GITHUB_SHA:\$source"/);
 assert.match(run,/for name in package\.json package-lock\.json; do/);
 assert.match(run,/git --no-replace-objects cat-file blob "\$GITHUB_SHA:eval\/genesis-ast\/\$name"/);
 assert.match(run,/cd "\$deps" && npm ci --ignore-scripts --no-audit --no-fund/);
 assert.match(run,/cp -R "\$deps\/node_modules\/acorn" "\$stage\/node_modules\/"/);
 assert.doesNotMatch(run,/cp.*(?:\.github\/scripts\/|eval\/genesis-ast\/)/);
});

test('helper pilot keeps mount-free runtime controls and commit-bound inputs',()=>{
 const jobs=workflowStructure(read('.github/workflows/neryx-codebrain-public-smoke.yml')).jobs;
 const run=jobs['parser-image-helpers'].steps.find(s=>s.id==='build').run;
 for(const fixed of ['git --no-replace-objects cat-file blob','--no-cache','--pull never','--network none','--read-only',
  '--cap-drop ALL','--security-opt no-new-privileges:true','--user 65534:65534','--memory-swap "$mem"','--cpus 0.5',
  '--pids-limit 16','noexec,nosuid,nodev','timeout --kill-after=5s 15s'])assert.ok(run.includes(fixed),fixed);
 assert.doesNotMatch(run,/--mount|--volume|--push/);
});

test('candidate Git inventory mirror is bounded, detached from checkout config and has no credentials',()=>{
 const steps=workflowStructure(read('.github/workflows/neryx-codebrain-public-smoke.yml')).jobs['codebrain-public-smoke'].steps;
 const before=steps.find(s=>s.name==='Acquire bounded public Git ancestry for the PR 97 inventory pilot');
 const live=steps.find(s=>s.run==='node --test eval/tests/codebrain-live-public.test.mjs');
 assert.ok(steps.indexOf(before)<steps.indexOf(live));
 assert.equal(before.env.CODEBRAIN_PR_HEAD_SHA,live.env.CODEBRAIN_PR_HEAD_SHA);
 assert.equal(before.env.CODEBRAIN_PR_BASE_SHA,live.env.CODEBRAIN_PR_BASE_SHA);
 for(const key of ['env -i','init --bare --template=','GIT_CONFIG_NOSYSTEM=1','GIT_CONFIG_GLOBAL=/dev/null',
  'fetch.fsckObjects=true','http.followRedirects=false','protocol.allow=never','protocol.https.allow=always',
  '--no-recurse-submodules','--depth=64','--filter=blob:none','timeout --kill-after=3s 30s','ulimit -f 65536']){
  assert.ok(before.run.includes(key),key);
 }
});

test('R-13 Git acquisition refuses an oversized sample even with a small final store',async t=>{
 const steps=workflowStructure(read('.github/workflows/neryx-codebrain-public-smoke.yml')).jobs['codebrain-public-smoke'].steps;
 const script=steps.find(s=>s.name==='Acquire bounded public Git ancestry for the PR 97 inventory pilot').run;
 for(const overflow of [false,true])await t.test(overflow?'peak exceeds cap':'in-budget positive control',t=>{
  const root=mkdtempSync(join(tmpdir(),'neryx-git-budget-'));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  const bin=join(root,'bin');
  mkdirSync(bin);
  writeFileSync(join(bin,'timeout'),"#!/usr/bin/bash\ntrap 'exit 143' TERM\nsleep 0.4\n",{mode:0o700});
  writeFileSync(join(bin,'du'),"#!/usr/bin/bash\nif [[ ! -e \"$DU_STATE\" ]]; then touch \"$DU_STATE\"; printf '%s\\t%s\\n' \"$DU_FIRST\" \"$3\"; else printf '188\\t%s\\n' \"$3\"; fi\n",{mode:0o700});
  const envFile=join(root,'env');
  const result=spawnSync('/usr/bin/bash',['-c',script],{
   env:{PATH:bin+':/usr/bin:/bin',LANG:'C.UTF-8',CODEBRAIN_PR_NUMBER:'97',GITHUB_REPOSITORY:'fixture/repo',
    CODEBRAIN_PR_BASE_SHA:'a'.repeat(40),CODEBRAIN_PR_HEAD_SHA:'b'.repeat(40),RUNNER_TEMP:root,GITHUB_ENV:envFile,
    DU_STATE:join(root,'state'),DU_FIRST:overflow?'65537':'180'},timeout:4000,maxBuffer:16384,encoding:'utf8'
  });
  assert.ifError(result.error);
  assert.equal(result.status,overflow?1:0,result.stderr);
  assert.equal(existsSync(envFile),!overflow);
  assert.match(result.stdout,/NERYX_INVENTORY_GIT_STORE_KIB=188/);
  assert.ok(result.stdout.includes('NERYX_INVENTORY_GIT_SAMPLED_PEAK_KIB='+(overflow?'65537':'188')));
 });
});

test('R-13 real timeout forwards cancellation to ordinary Git-style child processes',t=>{
 const root=mkdtempSync(join(tmpdir(),'neryx-process-group-'));
 t.after(()=>rmSync(root,{recursive:true,force:true}));
 const leader=[
  'trap \'wait "$child" || true; touch "$ROOT/leader-stopped"; exit 143\' TERM',
  '/usr/bin/bash -c "$WORKER" &',
  'child=$!',
  'wait "$child"'
 ].join('\n');
 const worker=[
  'trap \'touch "$ROOT/worker-stopped"; exit 0\' TERM',
  'touch "$ROOT/ready"',
  'while true; do sleep 0.1; done'
 ].join('\n');
 const launcher=[
  '/usr/bin/timeout --kill-after=0.5s 3s /usr/bin/bash -c "$LEADER" &',
  'supervisor=$!',
  'for ((i=0;i<100;i++)); do [[ -f "$ROOT/ready" ]] && break; sleep 0.01; done',
  'if [[ ! -f "$ROOT/ready" ]]; then kill -TERM "$supervisor" 2>/dev/null || true; wait "$supervisor"; exit 41; fi',
  'kill -TERM "$supervisor" || exit 42',
  'status=0; wait "$supervisor" || status=$?',
  '[[ "$status" != 0 && -f "$ROOT/worker-stopped" && -f "$ROOT/leader-stopped" ]]'
 ].join('\n');
 const result=spawnSync('/usr/bin/bash',['-c',launcher],{
  env:{PATH:'/usr/bin:/bin',LANG:'C',ROOT:root,LEADER:leader,WORKER:worker},
  timeout:5000,maxBuffer:16384,encoding:'utf8'
 });
 assert.ifError(result.error);
 assert.equal(result.status,0,result.stderr);
});

test('real storage quota probe stays in the already isolated snapshot job',()=>{
 const jobs=workflowStructure(read('.github/workflows/neryx-codebrain-public-smoke.yml')).jobs;
 const step=jobs['codebrain-snapshot-smoke'].steps.find(step=>step.name==='Prove Git storage boundary with real Docker (candidate only)');
 assert.deepEqual(step.env,{CODEBRAIN_DOCKER_STORAGE_PROBE:'1'});
 assert.equal(step.run,"node --test --test-name-pattern='R-13 real Docker Git storage boundary' eval/tests/codebrain-git-snapshot.test.mjs");
 assert.ok(!jobs['codebrain-public-smoke'].steps.some(step=>step.env?.CODEBRAIN_DOCKER_STORAGE_PROBE));
});

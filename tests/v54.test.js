/* V47 autonomous self-development engine */
const fs=require('fs'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
let pass=0,fail=0;function check(n,c){console.log(c?'PASS':'FAIL',n);c?pass++:fail++;}
const a=html.indexOf('/*V47-START*/'),b=html.indexOf('/*V47-END*/');
check('V47 engine present',a>0&&b>a);
eval(html.slice(a,b));const A=DOMA_AUTO;
const ma=html.indexOf('/*V46-START*/'),mb=html.indexOf('/*V46-END*/');
eval(html.slice(ma,mb));const M=DOMA_MEM;const mem=M.seedMemory();
check('version v54',html.includes('var DOMA_VERSION="v59"'));
check('sw v54',fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8').includes('doma-v59'));
check('panel wired',html.includes('id="drawerAuto"')&&html.includes('id="autoBg"')&&html.includes('openSelfDevelopment'));
check('repo write honestly BLOCKED in UI',html.includes('BLOCKED: static frontend'));
check('no token stored claim',!html.includes('github_token')&&A.report(A.emptyState()).repoWrite.startsWith('BLOCKED'));
const req=mem.requirements.find(x=>x.id==='REQ-AUTO-001');
check('REQ-AUTO-001 seeded in_progress/reported',!!req&&req.implementation_status==='in_progress'&&req.verification_status==='reported');
check('V47 version seeded reported',mem.versions.some(x=>x.version==='V47'&&M.confidenceOf(x)==='reported'));
const merged=M.migrate(JSON.parse(JSON.stringify(mem)));
check('merge idempotent',merged.requirements.filter(x=>x.id==='REQ-AUTO-001').length===1&&merged.versions.filter(x=>x.version==='V47').length===1);
/* inspection discovers unspecified defects + blocked requirements */
let st=A.emptyState();
const demo=A.demoExperiment(st,{mem:mem,probes:{serviceWorker:true,mic:false,storage:true}});
check('inspection found workspace syntax defect',demo.findings.some(f=>f.id==='ws-syntax-demo/app.js'));
check('inspection found blocked requirements',demo.findings.some(f=>f.status==='BLOCKED'&&f.needsApproval));
check('inspection found device-untested',demo.findings.some(f=>f.needsDevice));
check('demo js fixed and parses',A.jsSyntaxError(demo.after['demo/app.js'])===null&&demo.after['demo/app.js']!==demo.before['demo/app.js']);
check('demo html doctype+lang/dir fixed',/<!doctype html>/i.test(demo.after['demo/index.html'])&&/lang=/.test(demo.after['demo/index.html'])&&/dir=/.test(demo.after['demo/index.html']));
check('all checks pass after repair',demo.checks.every(c=>c.pass));
check('attempts recorded passed',demo.attempts.length>=2&&demo.attempts.every(x=>x.result==='passed'));
check('diff recorded',demo.attempts.some(x=>x.diff&&x.diff.includes('+')));
check('checkpoints created',demo.checkpoints.length>=2);
check('next task prepared without prompt',!!demo.nextPrepared);
check('tasks persistent prioritized',st.tasks.length>5&&st.tasks[0].score>=st.tasks[st.tasks.length-1].score);
/* persistence save/reload */
const backing={};const storage={getItem:k=>backing[k]||null,setItem:(k,v)=>{backing[k]=v;}};
A.saveState(st,storage);
const re=A.loadState(storage);
check('state survives reload',re.tasks.length===st.tasks.length&&re.attempts.length===st.attempts.length&&A.wsRead(re,'demo/app.js')===A.wsRead(st,'demo/app.js'));
check('resume: no fixable pending after demo',A.pickNext(re)===null);
/* rollback */
let st2=A.emptyState();A.wsWrite(st2,'x.js','var a=1;\n');
const cp=A.checkpoint(st2,'before');A.wsWrite(st2,'x.js','var a=2;\n');
A.restore(st2,cp.id);
check('rollback restores file',A.wsRead(st2,'x.js')==='var a=1;\n');
/* failed repair rolls back and stops */
let st3=A.emptyState();
A.wsWrite(st3,'bad.js','function f( {\n'); /* unbalanceable */
const r3=A.runLoop(st3,{mem:null,probes:{}},{maxCycles:3});
check('unfixable syntax not faked',A.wsRead(st3,'bad.js')==='function f( {\n');
check('failure recorded + stop reason',st3.attempts.length===1&&/rolled-back/.test(st3.attempts[0].result)&&!!st3.stopReason);
/* planner/executor separation: controlled planner patch, labelled */
let st4=A.emptyState();A.wsWrite(st4,'p.js','function g(){\n');
const r4=A.runLoop(st4,{mem:null,probes:{}},{planner:(task,state)=>({path:'p.js',content:'function g(){return 1;}\n'})});
check('ai-planner patch applied+tested',A.jsSyntaxError(A.wsRead(st4,'p.js'))===null&&st4.attempts[0].planner==='ai-planner');
/* owner stop */
let st5=A.emptyState();st5.settings.stopped=true;st5.stopReason='owner stopped';
A.wsWrite(st5,'s.js','function h(){\n');
const r5=A.runLoop(st5,{mem:null,probes:{}},{});
check('owner stop prevents loop',r5.stopped===true&&r5.log.length===0);
/* secret redaction repair */
let st6=A.emptyState();A.wsWrite(st6,'cfg.js','var api_key = "abcd1234efgh5678";\n');
A.runLoop(st6,{mem:null,probes:{}},{maxCycles:2});
check('secret literal redacted',!A.wsRead(st6,'cfg.js').includes('abcd1234efgh5678'));
/* path safety */
check('path traversal rejected',!A.validPath('../etc/passwd')&&!A.validPath('/abs.js')&&A.validPath('demo/app.js'));
let threw=false;try{A.wsWrite(A.emptyState(),'../x.js','x');}catch(e){threw=true;}
check('write traversal throws',threw);
/* rename/diff */
let st7=A.emptyState();A.wsWrite(st7,'a.md','hello\n');A.wsRename(st7,'a.md','b.md');
check('rename works',A.wsRead(st7,'b.md')==='hello\n'&&A.wsRead(st7,'a.md')===null);
check('diff shows change',A.diffText('a\n','b\n').includes('+ b'));
console.log(`v54: ${pass} PASS / ${fail} FAIL`);
process.exit(fail?1:0);

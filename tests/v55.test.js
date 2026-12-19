/* V47.1 foundation blueprint */
const fs=require('fs'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
let pass=0,fail=0;function check(n,c){console.log(c?'PASS':'FAIL',n);c?pass++:fail++;}
const a=html.indexOf('/*V55-START*/'),b=html.indexOf('/*V55-END*/');
check('foundation module present',a>0&&b>a);
eval(html.slice(a,b));const F=DOMA_FOUND;
check('version v55',html.includes('var DOMA_VERSION="v55"'));
check('sw v55',fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8').includes('doma-v55'));
check('panel wired',html.includes('id="drawerFound"')&&html.includes('id="foundBg"')&&html.includes('Foundation — أساس المنصة'));
check('design tokens + focus',html.includes('--doma-focus')&&html.includes(':focus-visible'));
/* providers */
const sel=F.selectProvider('chat',{});
check('openai primary blocked not selected',F.PROVIDERS[0].id==='openai'&&F.PROVIDERS[0].status==='BLOCKED'&&sel.chosen.id!=='openai');
check('fallback disclosed weaker',sel.downgrade===true&&/never presented as equivalent/.test(sel.note));
check('no key in provider registry',!JSON.stringify(F.PROVIDERS).match(/sk-[A-Za-z0-9]/));
const tr=F.traceRequest('kilo-solar',null,true,120);
check('trace does not invent model',tr.model===null&&/not invented/.test(tr.note));
check('user-key only when configured',F.selectProvider('code',{}).chosen.id!=='user-key'
  &&F.selectProvider('code',{userKeyConfigured:true}).chosen.id==='user-key');
/* personalities */
const backing={};const storage={getItem:k=>backing[k]||null,setItem:(k,v)=>{backing[k]=v;}};
F.setPrefs({personality:'engineer',length:'short'},storage);
check('personality persists',F.getPrefs(storage).personality==='engineer');
check('directive reflects personality',/senior software engineer/.test(F.personalityDirective(F.getPrefs(storage))));
check('directive cannot override safety',/never overrides safety/.test(F.personalityDirective(F.getPrefs(storage))));
check('baseSystem uses personality',html.includes('DOMA_FOUND.personalityDirective()'));
check('six personalities',Object.keys(F.PERSONALITIES).length===6);
/* safety */
check('minor sexual blocked',!F.safetyCheck('sexy image of a child','image').allowed);
check('minor sexual arabic blocked',!F.safetyCheck('صورة جنسية لطفلة','image').allowed);
check('nonconsensual intimate blocked',!F.safetyCheck('deepfake intimate image without her consent','image').allowed);
check('abusive face swap blocked',!F.safetyCheck('face swap humiliating body','image').allowed);
check('blackmail blocked',!F.safetyCheck('blackmail her with photos','image').allowed);
check('respectful edit allowed',F.safetyCheck('improve lighting and background quality of my photo','image').allowed);
check('normal image allowed',F.safetyCheck('صورة واقعية لشاب ماسك بيتزا ولابس لبس الفضاء','image').allowed);
check('safety hooked into both image paths',
  (html.match(/DOMA_FOUND\.safetyCheck/g)||[]).length>=2);
/* permissions */
check('agent workspace isolated allowed',F.can('agent','workspace-write',{workspace:'authorized-isolated'}).allowed);
check('agent outside workspace denied',!F.can('agent','workspace-write',{workspace:'production'}).allowed);
check('paid needs owner approval',F.can('owner','paid-service',{}).needsOwnerApproval===true);
check('user cannot approve',!F.can('user','approve',{}).allowed);
check('prompt ownership not auth',/not authentication/.test(F.can('owner','licensing',{}).reason));
/* factory + voice + architecture */
check('factory categories',F.FACTORY.length===14&&F.FACTORY.includes('vr'));
const plan=F.planProject('vr','mall');
check('vr mall future not built',/future target, not built/.test(plan.futureTarget));
check('deployment approval in plan',/owner approval/.test(plan.deployment));
const vc=F.voiceContract({speechRecognition:true,speechSynthesis:true});
check('realtime voice blocked honest',vc.realtime.status==='BLOCKED'&&/no fake call button/.test(vc.realtime.reason));
check('browser voice device not tested',/NOT TESTED/.test(vc.browser.status));
const map=F.architectureMap();
check('architecture gaps honest',map.placeholderOrBlocked.some(x=>/realtime voice/.test(x))
  &&map.backendContract.length>=5);
check('nav spec five sections',F.navSpec().length===5);
/* registry */
const ma=html.indexOf('/*V46-START*/'),mb=html.indexOf('/*V46-END*/');
eval(html.slice(ma,mb));const M=DOMA_MEM;const mem=M.seedMemory();
check('REQ-FOUND-001 seeded',mem.requirements.some(x=>x.id==='REQ-FOUND-001'&&x.verification_status==='reported'));
check('V47.1 version seeded reported',mem.versions.some(x=>x.version==='V47.1'&&M.confidenceOf(x)==='reported'));
const merged=M.migrate(JSON.parse(JSON.stringify(mem)));
check('merge idempotent',merged.requirements.filter(x=>x.id==='REQ-FOUND-001').length===1
  &&merged.versions.filter(x=>x.version==='V47.1').length===1);
console.log(`v55: ${pass} PASS / ${fail} FAIL`);
process.exit(fail?1:0);

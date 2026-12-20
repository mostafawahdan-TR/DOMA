/* v72: engineering/skills UI wiring + answer-quality log. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
let pass=0,fail=0;const check=(n,c)=>{c?pass++:(fail++,console.log('FAIL',n));};
const blocks=[];let outside='',rest=html;
while(true){const o=rest.search(/<script(?=[\s>])/i);if(o<0){outside+=rest;break;}
outside+=rest.slice(0,o);const te=rest.indexOf('>',o);
const c=rest.toLowerCase().indexOf('</script',te);
blocks.push(rest.slice(te+1,c));rest=rest.slice(rest.indexOf('>',c)+1);}
let bad=0;blocks.forEach(b=>{try{new vm.Script(b);}catch(e){bad++;}});
check('all blocks compile, no leak',bad===0&&!outside.includes('frame.style.display'));
check('drawer skills button + modal present',
  html.includes('id="drawerSkills"')&&html.includes('id="skillsBg"')&&html.includes('id="skillsModal"'));
check('REC/CORE/VOICE/SKILLS/awareness preserved',
  ['DOMA_REC','DOMA_CORE','DOMA_VOICE','DOMA_SKILLS','DOMA_PROJECT_AWARENESS','persistLocal']
  .every(m=>html.includes(m)));
check('finishAssistant records eval',html.includes('DOMA_ENG_UI.recordEval(lu'));
const seg=blocks.filter(b=>b.includes('DOMA_EVAL=')||b.includes('DOMA_SKILLS=')||b.includes('DOMA_ENG_UI=')).join('\n');
const store={};const ctx={console,localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>{store[k]=v;}},
 document:{getElementById:()=>null}};
vm.createContext(ctx);vm.runInContext(seg,ctx);
const ui=ctx.DOMA_ENG_UI;
check('skills html lists starter with status+limits',
  ui.skillsHtml('').includes('Conversation')&&ui.skillsHtml('').includes('tested'));
check('skills search filters',ui.skillsHtml('voice').includes('Voice')&&!ui.skillsHtml('voice').includes('Finance'));
check('skills html escapes xss',!ui.esc('<img onerror=x>').includes('<img'));
check('discovery honest blockers',ui.discoveryHtml().includes('realtime-voice'));
let e=ui.recordEval('إيه أطول نهر؟','أطول نهر في العالم هو النيل وطوله حوالي 6650 كيلومتر تقريبًا.',{});
check('eval records pass-ish arabic',e&&e.score>=55&&ui.evalLog().length===1);
e=ui.recordEval('سؤال عربي','as an ai كنموذج لغوي مش أبلكيشن',{});
check('eval flags generic identity',e.issues.includes('generic-model-identity'));
for(let i=0;i<60;i++)ui.recordEval('q','answer words here ok',{});
check('eval log capped 50',ui.evalLog().length===50);
check('no secrets in eval log',!/api[_-]?key|secret|password/i.test(store['doma-eval-log-v1']||''));
console.log('v72:',pass,'PASS /',fail,'FAIL');process.exit(fail?1:0);

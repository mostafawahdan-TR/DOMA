/* V46.4 language quality: directive, garble v2, fixed-model routing, registry */
const fs=require('fs'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
let pass=0,fail=0;function check(n,c){console.log(c?'PASS':'FAIL',n);c?pass++:fail++;}
function extract(name,next){const a=html.indexOf('function '+name),b=html.indexOf('function '+next,a);return html.slice(a,b);}
eval(extract('langDirective','pollinationsChat'));
eval(extract('isGarbledReply','parseMultiTasks'));
/* language directive */
check('egyptian detected',/Egyptian Arabic/.test(langDirective('عامل إيه النهاردة؟ عايز أفتح مشروع')));
check('fusha on request',/Modern Standard Arabic/.test(langDirective('اشرح لي بالفصحى ما هو التضخم')));
check('english stays english',/English only/.test(langDirective('How are you today?')));
check('mixed code-switch',/code-switching/.test(langDirective('عايز أعمل launch plan للمنتج بتاعي وقياس conversion rate و retention و churn كل أسبوع')));
check('plain arabic register',/clear Arabic/.test(langDirective('ما هي عاصمة اليابان؟')));
check('empty no directive',langDirective('')==='');
/* garble v2 */
check('stray CJK in arabic flagged',isGarbledReply('الضوء الأبيض بتاع الشمس其实 مكون من جميع ألوان قوس قزح السبعة المعروفة'));
check('many stray foreign flagged (old cap removed)',isGarbledReply('كلام عربي طويل هنا للتجربة والفحص الدقيق其实其实其实其实其实 وباقي الكلام العربي هنا'));
check('fused arabic-latin word flagged',isGarbledReply('أنا مش متصل دلوقتي مconnectedش بالإنترنت ومحتاج مساعدة في المشكلة دي بسرعة'));
check('clean egyptian not flagged',!isGarbledReply('أهلاً بيك، عامل إيه النهاردة؟ أنا جاهز أساعدك في أي حاجة تحتاجها.'));
check('technical english terms not flagged',!isGarbledReply('هنستخدم API و JSON و JavaScript عشان نبني التطبيق، وهنخزن البيانات في localStorage على الجهاز.'));
check('code block not flagged',!isGarbledReply('جرب الكود ده:\n```js\nconst x = "helloWorldExample"; // تعليق\n```\nوهيشتغل معاك تمام.'));
check('legit japanese substantial not flagged',!isGarbledReply('こんにちは、元気ですか？今日はいい天気ですね。ありがとうございます。'));
check('replacement char flagged',isGarbledReply('كلام عربي فيه حرف � تالف هنا'));
check('long english word not flagged',!isGarbledReply('My recommendation is to compare responsibilities carefully before deciding.'));
check('arabic conjunction + english term not flagged',!isGarbledReply('هنستخدم GraphQL وresolvers عشان نجيب البيانات المطلوبة بالظبط من الخادم بسرعة وكفاءة.'));
check('url not flagged',!isGarbledReply('المصدر هنا https://example.com/some-very-long-path-name-here وراجع التفاصيل بنفسك') );
/* routing: fixed models before routers, temperature, bounded retry */
const ask=html.slice(html.indexOf('function askAI'),html.indexOf('function askFast'));
check('solar fixed first',ask.indexOf('{id:"kilo-solar"')<ask.indexOf('{id:"kilo-auto"')&&ask.indexOf('kilo-solar')>0);
check('nemotron fixed second',ask.indexOf('{id:"kilo-nemotron"')<ask.indexOf('{id:"kilo-auto"'));
check('no openrouter-first swap',!/free\[0\]=free\[1\];free\[1\]=t;\}\s*$/.test(ask)&&ask.includes('if(heavy)'));
check('language directive injected',ask.includes('langDirective(lastUser)'));
check('garbled never shown on last attempt',!ask.includes('&&idx<attempts.length){'));
check('retry bounded to one extra round',ask.includes('if(round<1)'));
check('garbled engines skipped in round 2',ask.includes('!garbledIds[x.id]'));
check('attempt trace recorded',ask.includes('attempts:trace')&&ask.includes('servedModel'));
check('temperature 0.6 kilo',html.includes('{model:model,stream:true,temperature:0.6,messages:messages}'));
check('served model captured from stream',html.includes('DOMA_LAST_SERVED_MODEL=j.model'));
check('free engines registry fixed models',html.includes('"kilo-solar"')&&html.includes('upstage/solar-mini-4-5-free')&&html.includes('nvidia/nemotron-3.5-super-vl:free'));
/* registry */
const a=html.indexOf('/*V46-START*/'),b=html.indexOf('/*V46-END*/');
eval(html.slice(a,b));const M=DOMA_MEM;
const m=M.seedMemory();
const r=m.requirements.find(x=>x.id==='REQ-LANG-001');
check('single REQ-LANG-001',m.requirements.filter(x=>x.id==='REQ-LANG-001').length===1&&m.requirements.length===30);
check('still in_progress/reported',r.implementation_status==='in_progress'&&r.verification_status==='reported');
check('linked V46.4',r.linked_releases.includes('V46.4'));
check('v52 tests linked',r.tests.some(t=>t.id==='tests/v52.test.js'));
check('V46.4 version seeded reported',m.versions.some(x=>x.version==='V46.4'&&M.confidenceOf(x)==='reported'));
/* existing registry: additive merge, owner edits preserved, idempotent */
const old=M.seedMemory();
const or=old.requirements.find(x=>x.id==='REQ-LANG-001');
or.title='OWNER TITLE KEEP';or.linked_releases=['V46.1'];or.tests=or.tests.slice(0,1);or.evidence=or.evidence.slice(0,1);
old.versions=old.versions.filter(x=>x.version!=='V46.4');
const merged=M.migrate(JSON.parse(JSON.stringify(old)));
const mr=merged.requirements.find(x=>x.id==='REQ-LANG-001');
check('merge adds V46.4 link/test/evidence',mr.linked_releases.includes('V46.4')&&mr.tests.some(t=>t.id==='tests/v52.test.js')&&mr.evidence.length>=2);
check('merge preserves owner title/status',mr.title==='OWNER TITLE KEEP'&&mr.verification_status==='reported');
const merged2=M.migrate(JSON.parse(JSON.stringify(merged)));
const mr2=merged2.requirements.find(x=>x.id==='REQ-LANG-001');
check('merge idempotent',merged2.requirements.length===30&&mr2.evidence.length===mr.evidence.length&&mr2.tests.length===mr.tests.length);
/* save/reload */
const backing={};const store={getItem:k=>backing[k]||null,setItem:(k,v)=>{backing[k]=v;}};
M.saveMemory(merged,store);const re=M.loadMemory(store);
check('reload keeps REQ-LANG-001 V46.4',re.requirements.find(x=>x.id==='REQ-LANG-001').linked_releases.includes('V46.4'));
check('SW/DOMA_VERSION v52',html.includes('var DOMA_VERSION="v55"')&&fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8').includes('doma-v55'));
console.log('V52: '+pass+' PASS / '+fail+' FAIL');
process.exit(fail?1:0);

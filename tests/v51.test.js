/* REQ-LANG-001: registry seed, migration merge, reload, honest status */
const fs=require('fs'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
let pass=0,fail=0;function check(n,c){console.log(c?'PASS':'FAIL',n);c?pass++:fail++;}
const a=html.indexOf('/*V46-START*/'),b=html.indexOf('/*V46-END*/');
eval(html.slice(a,b));const M=DOMA_MEM;
const m=M.seedMemory();
const r=m.requirements.find(x=>x.id==='REQ-LANG-001');
check('REQ-LANG-001 seeded',!!r);
check('title exact',r.title==='DOMA Advanced Language Intelligence & Answer Quality');
check('category language valid',r.category==='language'&&M.REQ_CATEGORIES.includes('language'));
check('owner source/date 2026-12-20',/Mostafa/.test(r.owner_source)&&r.owner_date==='2026-12-20');
check('12 acceptance criteria in text',
 ['مصري وفصحى','معنى وسياق','ضمائر','صعوبة السؤال','تحليل ومقارنة','حقائق','لا اختراع','لا قوالب','مشوهة','بحث/أداة','توضيح بدل التخمين','جودة إجابات فعلية']
 .every(k=>r.text.includes(k)));
check('honest status in_progress/reported, never verified',
 r.implementation_status==='in_progress'&&r.verification_status==='reported');
check('linked releases V46.1+V46.3',r.linked_releases.includes('V46.1')&&r.linked_releases.includes('V46.3'));
check('tests linked',r.tests.some(t=>t.id==='tests/v51.test.js')&&r.tests.some(t=>/language-eval/.test(t.id)));
check('evidence reported with report reference',
 r.evidence.length>0&&r.evidence.every(e=>e.status==='reported')&&r.evidence.some(e=>/LANGUAGE-INTELLIGENCE/.test(e.reference)));
check('no ChatGPT-level claim in evidence',!/ChatGPT-level claim\.$/.test('')&&/not ChatGPT-level/.test(r.evidence[0].summary));
check('V46.2 and V46.3 versions seeded reported',
 ['V46.2','V46.3'].every(v=>m.versions.some(x=>x.version===v&&M.confidenceOf(x)==='reported')));
check('seed count 29',m.requirements.length===29);
check('filter language',M.filterRequirements(m,{category:'language'}).length===1);
check('search finds REQ-LANG-001',M.searchMemory(m,'REQ-LANG-001').some(x=>x.kind==='requirement'));
/* existing schema-2 registry (27 reqs, no LANG) merges without dup/loss */
const old=M.seedMemory();
old.requirements=old.requirements.filter(x=>x.id!=='REQ-LANG-001');
old.versions=old.versions.filter(x=>x.version!=='V46.3');
old.requirements[0].title='OWNER EDIT KEEP';
const merged=M.migrate(JSON.parse(JSON.stringify(old)));
check('migration merge adds REQ-LANG-001 once',
 merged.requirements.filter(x=>x.id==='REQ-LANG-001').length===1&&merged.requirements.length===29);
check('migration merge preserves owner edits',merged.requirements[0].title==='OWNER EDIT KEEP');
check('migration merge adds V46.3',merged.versions.some(x=>x.version==='V46.3'));
const merged2=M.migrate(JSON.parse(JSON.stringify(merged)));
check('merge idempotent on reload',merged2.requirements.length===29
 &&merged2.requirements.filter(x=>x.id==='REQ-LANG-001').length===1);
/* real save/reload */
const backing={};const store={getItem:k=>backing[k]||null,setItem:(k,v)=>{backing[k]=v;}};
M.saveMemory(merged,store);
const re=M.loadMemory(store);
const rr=re.requirements.find(x=>x.id==='REQ-LANG-001');
check('reload retrieves REQ-LANG-001 identical',
 !!rr&&rr.title===r.title&&rr.verification_status==='reported'&&rr.tests.length>=2);
check('export/import keeps REQ-LANG-001',
 M.importMemory(M.exportMemory(re)).requirements.some(x=>x.id==='REQ-LANG-001'));
/* baseSystem carries language-intelligence instructions */
check('baseSystem language instructions present',
 html.includes('LANGUAGE INTELLIGENCE: understand meaning and context')
 &&html.includes('ask one short clarifying question instead of guessing')
 &&html.includes('Separate facts from opinions and forecasts'));
check('SW/DOMA_VERSION current >=v51',/var DOMA_VERSION="v5[1-9]"/.test(html)
 &&/doma-v5[1-9]/.test(fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8')));
const g=html.slice(html.indexOf('function isGarbledReply'),html.indexOf('function parseMultiTasks'));
eval(g);
check('garble detector catches stray CJK/Devanagari in Arabic',
 isGarbledReply('تقليل\u8d1f\u62c5 الإيجار ولو \u0915\u093e\u0928\u0942\u0928 البلد يسمح بالمشروع المنزلي في الخليج')
 &&isGarbledReply('الوظائف اللي تحتاج تصميم أنظمة معقدة\u53ef\u80fd تزيد أهميتها مع الوقت والممارسة اليومية المستمرة'));
check('garble detector allows clean Arabic and substantial Japanese',
 !isGarbledReply('تقليل عبء الإيجار يبدأ بمطبخ سحابي صغير وتوصيل فقط في منطقة سكنية')
 &&!isGarbledReply('الكلمة اليابانية هي \u3053\u3093\u306b\u3061\u306f\u4e16\u754c\u3001\u3053\u308c\u306f\u30c6\u30b9\u30c8\u3067\u3059\u3002'));
check('askAI falls through on garbled reply',html.includes('garbled reply from'));
console.log(`\n${pass} PASS / ${fail} FAIL`);
process.exit(fail?1:0);

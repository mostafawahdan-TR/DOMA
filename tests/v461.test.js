/* V46.1 Natural Conversation Intelligence: intent before tools.
   Conversation must route to the model with ZERO tool calls; search
   only on actual current/external intent; unrelated results are
   rejected and never labelled LIVE VERIFIED. */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
let pass = 0, fail = 0;
function check(n, c) { console.log((c ? 'PASS' : 'FAIL'), n); if (c) pass++; else fail++; }

const a = html.indexOf('/*V461-START*/'), b = html.indexOf('/*V461-END*/');
check('conversation block present', a > 0 && b > a);
eval(html.slice(a, b));
const C = classifyConversationIntent;
const hist = [
  { role: 'user', content: 'اشرح لي الذكاء الاصطناعي' },
  { role: 'assistant', content: 'الذكاء الاصطناعي هو...' }
];

/* --- must NOT trigger search: zero tool calls --- */
const noTool = [
  'أهلاً ممكن سؤال؟', 'أهلاً، ممكن سؤال؟', 'عامل إيه؟', 'صباح الخير',
  'مساء الخير', 'السلام عليكم', 'أخبارك إيه؟', 'إيه أخبارك النهاردة؟',
  'Can I ask you something?', 'How are you?', 'Thanks, that helped.',
  'شكرًا جدًا', 'معلش', 'أنا مش فاهم النقطة دي', 'أنا تعبان النهاردة',
  'النهاردة يوم حلو', 'نفسي في برجر', 'سمعت الأخبار؟', 'هههه نكتة حلوة',
  'اشرح لي يعني إيه ذكاء اصطناعي', 'إيه رأيك في السفر لوحدك؟',
  'What is photosynthesis?', 'ليه السماء زرقا؟'
];
for (const t of noTool) {
  const r = C(t, hist);
  check('zero-tool: ' + t, r.tool === null && r.mode === 'chat');
}
/* the exact acceptance case */
const exact = C('أهلاً ممكن سؤال؟', []);
check('exact case conversation, zero tools',
  exact.kind === 'conversation' && exact.tool === null);

/* follow-ups and references use context, not search */
for (const t of ['ليه؟', 'كمل', 'اشرح أكتر', 'قصدك إيه؟', 'والثاني؟',
                 'why?', 'explain more', 'تمام وبعدين']) {
  const r = C(t, hist);
  check('follow-up no tool: ' + t, r.tool === null && r.followUp === true);
}
check('topic change conversational',
  C('بالمناسبة، أنا بحب القهوة', hist).topicChange === true &&
  C('بالمناسبة، أنا بحب القهوة', hist).tool === null);
check('mixed-language greeting no tool',
  C('Hello، عامل إيه؟', hist).tool === null);
check('mixed-language general no tool',
  C('اشرح لي يعني إيه machine learning', hist).tool === null);

/* --- must trigger search / news / weather --- */
const toolCases = [
  ['ابحث عن تاريخ البرجر وهات مصادر', 'search'],
  ['دور لي على أحدث أخبار الذكاء الاصطناعي', 'search'],
  ['آخر أخبار العالم بالعربي', 'news'],
  ['أخبار الكويت الاقتصادية', 'news'],
  ['Tell me about the recent news', 'news'],
  ['سعر الدولار النهاردة', 'search'],
  ['أفضل مطاعم برجر في الكويت', 'search'],
  ['طقس الكويت النهاردة إيه؟', 'weather'],
  ['what is the weather in Kuwait today', 'weather'],
  ['مين كسب الماتش النهاردة؟', 'search'],
  ['search for the official price', 'search']
];
for (const [t, tool] of toolCases)
  check('tool ' + tool + ': ' + t, C(t, hist).tool === tool);

/* creation is not search */
check('script request not search',
  C('اكتب سكربت عن أخبار اليوم', hist).tool === null);
check('calculation routed', C('احسب 25 في 4', hist).tool === 'calculator');

/* routing accuracy over the labelled set */
const labelled = noTool.map(t => [t, null]).concat(toolCases);
const correct = labelled.filter(([t, tool]) => C(t, hist).tool === tool).length;
check('routing accuracy ' + correct + '/' + labelled.length,
  correct === labelled.length);

/* detectIntent integration: conversation never becomes search mode */
const di = html.match(/function detectIntent[\s\S]*?\n}\nfunction imageSubject/);
eval(di[0].replace(/\nfunction imageSubject$/, ''));
check('detectIntent greeting -> chat', detectIntent('أهلاً ممكن سؤال؟', []).mode === 'chat');
check('detectIntent tired today -> chat', detectIntent('أنا تعبان النهاردة', hist).mode === 'chat');
check('detectIntent news -> search', detectIntent('آخر أخبار العالم', []).mode === 'search');
check('detectIntent script preserved', detectIntent('اكتب سكربت عن اليابان', []).mode === 'script');
check('sendText has no keyword search override',
  !/mode="search";\}\n  else if\(intent\.mode==="chat"/.test(html) &&
  html.includes('Intent-based routing only'));

/* context: history reaches the model, corrections preserved */
const cm = html.match(/function contextMessages[\s\S]*?\n}\n\/\* Live assistant/);
global.systemFor = () => 'SYS';
eval(cm[0].replace(/\n\/\* Live assistant$/, ''));
const conv = { messages: [
  { role: 'user', content: 'أنا اسمي أحمد' },
  { role: 'assistant', content: 'أهلاً أحمد' },
  { role: 'user', content: 'لا، اسمي محمد، صححها' },
  { role: 'assistant', content: 'تمام يا محمد' },
  { role: 'user', content: 'فاكر اسمي؟' }
]};
const msgs = contextMessages(conv, 'chat');
check('context keeps full multi-turn history',
  msgs.length === 6 && msgs[3].content.includes('محمد') &&
  msgs[5].content === 'فاكر اسمي؟');

/* search relevance: unrelated rejected, never LIVE VERIFIED */
const ar = html.match(/function arFold[\s\S]*?\n}\n/); eval(ar[0]);
const st = html.match(/var SEARCH_STOP=[\s\S]*?function rankSources[\s\S]*?\n}\n\n\/\* ===== Multi-task/);
eval(st[0].replace(/\n\n\/\* ===== Multi-task$/, ''));
const ranked = rankSources([
  { title: 'شيلي برجر', url: 'https://x/1', desc: 'طبق', source: 'ويكيبيديا' },
  { title: 'كرة القدم', url: 'https://x/2', desc: 'رياضة', source: 'موقع' }
], 'تاريخ البرجر', {});
check('unrelated result rejected', ranked.length === 1 && ranked[0].url === 'https://x/1');
check('all-unrelated returns empty, not evidence',
  rankSources([{ title: 'كرة القدم', url: 'https://x/2', desc: 'رياضة', source: 'موقع' }],
    'تاريخ البرجر', {}).length === 0);
check('dated news headlines kept by recency',
  rankSources([{ title: 'خبر عالمي', url: 'https://x/3', desc: '', source: 'سكاي',
    date: new Date().toISOString() }], 'news world عالم', { news: true }).length === 1);

const ef = html.match(/var DOMA_EVIDENCE=[\s\S]*?function evidenceFooter[\s\S]*?\n}\n/);
eval(ef[0]);
check('zero-hit source not LIVE VERIFIED',
  !evidenceFooter([{ url: 'https://x', _hits: 0, _relevant: false }], true)
    .includes('LIVE_VERIFIED'));
check('relevant retrieved source LIVE VERIFIED',
  evidenceFooter([{ url: 'https://x', _hits: 2, _relevant: true }], false)
    .includes('LIVE_VERIFIED'));
check('no sources not LIVE VERIFIED',
  !evidenceFooter([], false).includes('LIVE_VERIFIED ('));

/* identity + Enter preserved, version bumped */
check('SW v52', fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').includes('doma-v58'));
check('version v52 canonical', html.includes('var DOMA_VERSION="v58"'));
check('Enter newline preserved', html.includes('composerKeyAction'));
check('identity preserved', html.includes('DOMA_IDENTITY'));
check('conversation-first system guidance',
  html.includes('CONVERSATION FIRST'));


/* --- multimodal: image generation/edit intent --- */
const accept='ابعتلي صورة واقعية لشاب ماسك بيتزا ولابس لبس الفضاء ووراه منظر العلم الأمريكي الشهير على القمر ومكتوب بشكل ستايلش بيتزتنا من برا الغلاف الجوي';
const acc=C(accept,[]);
check('acceptance prompt IMAGE_GENERATION', acc.kind==='image-generation'&&acc.tool==='imageGen');
check('acceptance never weather/search', acc.tool!=='weather'&&acc.tool!=='search'&&acc.tool!=='news');
const spec=buildImagePromptSpec(accept);
check('spec style photorealistic', spec.style==='photorealistic');
check('spec objects pizza', /بيتزا/.test(spec.objects));
check('spec clothing space suit', /الفضاء/.test(spec.clothing));
check('spec background flag/moon', /العلم/.test(spec.scene)&&/القمر/.test(spec.scene));
check('spec exact Arabic slogan preserved', spec.text==='بيتزتنا من برا الغلاف الجوي');
check('spec instructions exact text', spec.instructions.includes('بيتزتنا من برا الغلاف الجوي'));
const imgCases=[
 ['اعمل صورة لقطة لابسة نضارة','imageGen'],
 ['أنشئ صورة واقعية لمدينة مستقبلية','imageGen'],
 ['ارسم رسمه لبحر وقت الغروب','imageGen'],
 ['صمم بوستر مكتوب عليه أهلاً بالعالم','imageGen'],
 ['generate an image of a robot holding coffee','imageGen'],
 ['create a realistic illustration of Cairo at night','imageGen'],
 ['ابعتلي صوره واقعيه لاسد ماسك ورده','imageGen'],
 ['اعملي صورة فيها text "DOMA"','imageGen'],
 ['عدّل الصورة دي وغيّر الخلفية','imageEdit'],
 ['edit this image and change the background','imageEdit'],
 ['ابعتلي صورة أبو الهول','imageSearch'],
 ['طقس الكويت النهاردة إيه؟','weather'],
 ['اعمل صورة لشاب في طقس ممطر ووراه سحاب','imageGen']
];
for(const [t,tool] of imgCases)check('multimodal '+tool+': '+t,C(t,[]).tool===tool);
check('image never weather in labelled set',
  imgCases.filter(([t])=>/صورة|صوره|رسمه|بوستر|image|illustration/.test(t))
    .every(([t])=>C(t,[]).tool!=='weather'));
check('detectIntent acceptance gen', detectIntent(accept,[]).imgMode==='gen');
check('provider registry honest',
  DOMA_IMAGE_PROVIDERS.some(p=>p.id==='pollinations-image'&&p.configured)
  &&DOMA_IMAGE_PROVIDERS.some(p=>p.kind==='edit'&&!p.configured)
  &&DOMA_IMAGE_PROVIDERS.some(p=>p.paid&&!p.configured));
check('edit honesty in code', html.includes('no image-edit provider is configured'));
check('image blob validated', html.includes('image provider returned non-image'));

console.log('V461: ' + pass + ' PASS / ' + fail + ' FAIL / 0 SKIPPED');
process.exit(fail ? 1 : 0);

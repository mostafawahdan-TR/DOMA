/* DOMA Phase 2 tests — run: node tests/phase2.test.js
   Extraction boundary (documented): the MULTI block (cleanReply,
   parseMultiTasks, taskKind, task runners, doMulti) and the PHASE2 block
   (memory logic, CSV, URL safety, vision/OCR adapters, DOMA_PROVIDERS,
   DOMA_TOOLS, DOMA_ORCHESTRATOR) are extracted verbatim from index.html
   and evaluated with the browser/network dependencies stubbed below.
   Nothing here touches the network or a real DOM/localStorage. */
const fs = require('fs');
const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');

function extract(startMark, endMark) {
  const a = html.indexOf(startMark), b = html.indexOf(endMark);
  if (a < 0 || b < 0 || b <= a) { console.error('extract fail', startMark); process.exit(1); }
  return html.slice(a, b + endMark.length);
}

/* ---- stubs for browser/network deps referenced by the extracted code ---- */
const store = {};
global.localStorage = {
  getItem: k => (k in store ? store[k] : null),
  setItem: (k, v) => { store[k] = String(v); },
  removeItem: k => { delete store[k]; }
};
global.window = {};
global.isAr = () => true;
global.S = { imgSize: 'sq', imgStyle: 'photo' };
global.baseSystem = () => 'You are DOMA.';
global.imageSubject = t => t.replace(/^.*?(صور حقيقية|صورة|صور)\s*(ل|عن)?\s*/, '').trim() || t;
global.toEnglishPrompt = t => Promise.resolve(t);
global.newsSearch = () => Promise.resolve([]);
global.placesTask = () => Promise.resolve('places-stub');
global.currencyTask = () => Promise.resolve('1 USD = 0.3070 KWD');
global.generateImage = () => Promise.reject(new Error('stub'));
global.findRealImages = () => Promise.resolve([
  { title: 'Cat', thumb: 't', full: 'f', page: 'p', source: 'Wikimedia Commons · CC BY' }]);
global.webSearch = () => Promise.resolve([
  { title: 'Result', url: 'https://example.com', desc: 'd', source: 'Wikipedia', date: '2026-12-19' }]);
global.extractDocText = () => Promise.resolve('');
global.toggleMic = () => {};
global.speak = () => {};
global.keyCfg = () => ({});
global.streamChat = () => Promise.reject(new Error('stub vision down'));
global.loadScriptOnce = () => Promise.reject(new Error('stub no CDN'));
global.fetchTimeout = () => Promise.reject(new Error('stub no network'));
let askFastCalls = [];
global.askFast = prompt => {
  askFastCalls.push(prompt);
  return new Promise(res => setTimeout(() => res('إجابة: ' + prompt.slice(-30)), 30));
};
global.askAI = messages => Promise.resolve('synthesis [1]');

eval(extract('/*MULTI-START*/', '/*MULTI-END*/'));
eval(extract('/*PHASE2-START*/', '/*PHASE2-END*/'));

let fail = 0;
function check(name, cond, extra) {
  console.log((cond ? 'PASS' : 'FAIL'), name, extra || '');
  if (!cond) fail++;
}
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

(async function main() {
  /* ---- registry shape ---- */
  const wantTools = ['news', 'places', 'currency', 'imageGen', 'general',
    'webSearch', 'urlRead', 'imageSearch', 'memory', 'vision'];
  check('registry has all tools', wantTools.every(t => DOMA_TOOLS[t]),
    Object.keys(DOMA_TOOLS).join(','));
  check('every tool declares the full contract', wantTools.every(t => {
    const x = DOMA_TOOLS[t];
    return x.name === t && x.description && x.when && x.inputs && x.outputs
      && typeof x.timeoutMs === 'number' && typeof x.retry === 'number'
      && typeof x.parallel === 'boolean' && typeof x.run === 'function';
  }));
  check('imageGen/memory/vision are non-parallel',
    !DOMA_TOOLS.imageGen.parallel && !DOMA_TOOLS.memory.parallel && !DOMA_TOOLS.vision.parallel);

  /* ---- providers ---- */
  const wantProviders = ['text', 'search', 'vision', 'stt', 'tts',
    'imageGen', 'imageSearch', 'places', 'files', 'currency'];
  check('providers complete', wantProviders.every(p =>
    DOMA_PROVIDERS[p] && DOMA_PROVIDERS[p].name), Object.keys(DOMA_PROVIDERS).join(','));

  /* ---- taskKind routing ---- */
  const kinds = [
    ['هات آخر أخبار الكويت', 'news'],
    ['أفضل مطاعم برجر في الكويت', 'places'],
    ['سعر صرف الدولار مقابل الدينار', 'currency'],
    ['سعر الدولار النهاردة', 'currency'],
    ['اعمل صورة لقطة على البحر', 'imageGen'],
    ['هات صور حقيقية لأبو الهول', 'imageSearch'],
    ['ابحث عن سعر آيفون 17 الرسمي', 'webSearch'],
    ['سعر منتج كذا في السوق', 'webSearch'],
    ['لخص الرابط ده https://example.com/page', 'urlRead'],
    ['افتكر إن اسمي مصطفى', 'memory'],
    ['اوقف الذاكرة', 'memory'],
    ['عدّل من ذاكرتك 2: بحب القهوة', 'memory'],
    ['إيه عاصمة اليابان؟', 'general']
  ];
  kinds.forEach(([t, exp]) => check('taskKind: ' + t, taskKind(t) === exp, '-> ' + taskKind(t)));

  /* ---- parseMultiTasks ---- */
  const tasks = parseMultiTasks('نفذ:\n1. هات أخبار اليوم\n2. سعر صرف الدولار\n3. اعمل صورة لبحر');
  check('parseMultiTasks parses 3 numbered tasks', tasks && tasks.length === 3
    && tasks[0].n === 1 && /أخبار/.test(tasks[0].text));
  check('parseMultiTasks rejects single task', parseMultiTasks('1. حاجة واحدة بس هنا') === null);
  check('parseMultiTasks rejects plain text', parseMultiTasks('ازيك عامل إيه') === null);

  /* ---- cleanReply across languages ---- */
  check('cleanReply keeps Japanese', cleanReply('كلمة يابانية: ありがとう') === 'كلمة يابانية: ありがとう');
  check('cleanReply keeps Chinese', cleanReply('你好世界') === '你好世界');
  check('cleanReply keeps Hebrew', cleanReply('שלום עולם') === 'שלום עולם');
  check('cleanReply keeps Korean', cleanReply('안녕하세요') === '안녕하세요');
  check('cleanReply strips replacement char', cleanReply('نص� سليم') === 'نص سليم');
  check('cleanReply collapses blank lines', cleanReply('أ\n\n\n\nب') === 'أ\n\nب');
  check('isGarbledReply flags stray CJK in long Arabic',
    isGarbledReply('ده نص عربي طويل جدًا بيتكلم عن السفر والبلاد والمدن المختلفة حول العالم あ') === true);
  check('isGarbledReply allows real Japanese answer',
    isGarbledReply('ありがとうございます') === false);

  /* ---- memory logic ---- */
  check('memParse add', eq(memParseCommand('افتكر إن اسمي مصطفى'), { action: 'add', value: 'اسمي مصطفى' }));
  check('memParse disable', memParseCommand('اوقف الذاكرة').action === 'disable');
  check('memParse enable', memParseCommand('شغل الذاكرة').action === 'enable');
  check('memParse edit', eq(memParseCommand('عدّل من ذاكرتك 2: بحب الشاي'),
    { action: 'edit', index: 2, value: 'بحب الشاي' }));
  check('memParse non-command', memParseCommand('ازيك') === null);

  let st = memApply([], true, memParseCommand('افتكر إن اسمي مصطفى'), true);
  check('memApply add saves', eq(st.list, ['اسمي مصطفى']) && /حفظتها/.test(st.reply));
  st = memApply(st.list, st.enabled, memParseCommand('افتكر إن بحب القهوة'), true);
  st = memApply(st.list, st.enabled, memParseCommand('عدّل من ذاكرتك 2: بحب الشاي'), true);
  check('memApply edit one item', eq(st.list, ['اسمي مصطفى', 'بحب الشاي']) && /عدّلت/.test(st.reply));
  st = memApply(st.list, st.enabled, memParseCommand('عدّل من ذاكرتك 9: x'), true);
  check('memApply edit missing index is honest', /ما فيش/.test(st.reply) && st.list.length === 2);
  st = memApply(st.list, st.enabled, memParseCommand('اوقف الذاكرة'), true);
  check('memApply disable', st.enabled === false && st.list.length === 2);
  const before = st.list.slice();
  st = memApply(st.list, st.enabled, memParseCommand('افتكر إن سر جديد'), true);
  check('memApply add while disabled saves nothing',
    eq(st.list, before) && /موقوفة/.test(st.reply));
  st = memApply(st.list, st.enabled, memParseCommand('إيه اللي فاكره عني؟'), true);
  check('memApply list while disabled notes it is off', /موقوفة/.test(st.reply));
  st = memApply(st.list, st.enabled, memParseCommand('شغل الذاكرة'), true);
  check('memApply enable', st.enabled === true);
  st = memApply(st.list, st.enabled, memParseCommand('امسح من ذاكرتك 1'), true);
  check('memApply delete one by number', eq(st.list, ['بحب الشاي']));
  st = memApply(st.list, st.enabled, memParseCommand('امسح ذاكرتك'), true);
  check('memApply delete all', eq(st.list, []));

  /* memHandleCommand against stubbed localStorage */
  check('memHandleCommand add', /حفظتها/.test(memHandleCommand('افتكر إن بحب السفر')));
  check('memHandleCommand persisted', eq(memLoad(), ['بحب السفر']));
  memHandleCommand('اوقف الذاكرة');
  check('memHandleCommand disable persisted + respected',
    memEnabled() === false && /موقوفة/.test(memHandleCommand('افتكر إن حاجة تانية'))
    && eq(memLoad(), ['بحب السفر']));
  memHandleCommand('شغل الذاكرة');
  check('memHandleCommand enable persisted', memEnabled() === true);
  check('memHandleCommand non-command returns null', memHandleCommand('صباح الخير') === null);

  /* ---- CSV ---- */
  const csv = parseCsv('name,price,qty\n"a, b",10,2\nc,20,3\nd,30,4\n');
  check('parseCsv headers/rows', eq(csv.headers, ['name', 'price', 'qty']) && csv.rowCount === 3);
  check('parseCsv quoted comma cell', csv.rows[0][0] === 'a, b');
  const priceStats = csv.numeric.find(n => n.column === 'price');
  check('parseCsv numeric stats', priceStats && priceStats.min === 10
    && priceStats.max === 30 && priceStats.avg === 20);
  check('parseCsv semicolon delimiter', parseCsv('a;b\n1;2\n3;4\n').delimiter === ';');
  check('csvSummaryText mentions rows/columns',
    /عدد الصفوف/.test(csvSummaryText('x.csv', 'a,b\n1,2\n', true)));

  /* ---- URL safety / extraction ---- */
  check('extractUrl', extractUrl('شوف https://example.com/a?b=1 ده') === 'https://example.com/a?b=1');
  check('isSafePublicUrl allows public', isSafePublicUrl('https://example.com/x') === true);
  check('isSafePublicUrl blocks localhost', isSafePublicUrl('http://localhost:8080/') === false);
  check('isSafePublicUrl blocks 127.0.0.1', isSafePublicUrl('http://127.0.0.1/') === false);
  check('isSafePublicUrl blocks 192.168', isSafePublicUrl('http://192.168.1.1/') === false);
  check('isSafePublicUrl blocks 10.x', isSafePublicUrl('http://10.0.0.5/') === false);
  check('isSafePublicUrl blocks 172.16', isSafePublicUrl('http://172.16.0.1/') === false);
  check('isSafePublicUrl blocks metadata 169.254', isSafePublicUrl('http://169.254.169.254/') === false);
  check('isSafePublicUrl blocks non-http', isSafePublicUrl('file:///etc/passwd') === false);
  check('stripHtmlToText', stripHtmlToText('<p>Hello <b>world</b></p><script>x()</script>') === 'Hello world');
  check('untrustedWrap labels data', /UNTRUSTED_EXTERNAL_CONTENT/.test(untrustedWrap('web-page', 'x')));

  /* ---- orchestrator: parallel independent, ordered results ---- */
  askFastCalls = [];
  const t0 = Date.now();
  const entries = await DOMA_ORCHESTRATOR.run([
    { n: 1, text: 'إيه عاصمة فرنسا؟' },
    { n: 2, text: 'إيه عاصمة إيطاليا؟' },
    { n: 3, text: 'إيه عاصمة إسبانيا؟' }
  ], null, null);
  const elapsed = Date.now() - t0;
  check('orchestrator returns results in task order',
    entries.length === 3 && entries[0].task.n === 1 && entries[2].task.n === 3
    && entries.every(e => e.result.text.length > 0));
  check('orchestrator runs independent tasks in parallel (<85ms for 3x30ms)',
    elapsed < 85, elapsed + 'ms');

  /* dependent task receives earlier context and runs after */
  askFastCalls = [];
  const dep = await DOMA_ORCHESTRATOR.run([
    { n: 1, text: 'إيه عاصمة فرنسا؟' },
    { n: 2, text: 'وبعدين قارنها بعاصمة إيطاليا بناءً على النتيجة اللي فوق' }
  ], null, null);
  check('orchestrator dependent task gets context',
    dep.length === 2 && askFastCalls.some(p => /استخدم نتيجة/.test(p)));

  /* plan mapping */
  const plan = DOMA_ORCHESTRATOR.plan([
    { n: 1, text: 'هات أخبار اليوم' },
    { n: 2, text: 'اعمل صورة لبحر' },
    { n: 3, text: 'هات صور حقيقية لبحر' }
  ]);
  check('orchestrator plan maps tools',
    eq(plan.map(p => p.kind), ['news', 'imageGen', 'imageSearch']));

  /* tool runs through the registry (stubs) */
  const ws = await DOMA_TOOLS.webSearch.run({ text: 'سعر آيفون', signal: null });
  check('webSearch tool returns cited text + sources',
    /synthesis/.test(ws.text) && ws.sources.length === 1 && ws.sources[0].date === '2026-12-19');
  const isr = await DOMA_TOOLS.imageSearch.run({ text: 'هات صور حقيقية لقطة', signal: null });
  check('imageSearch tool returns images with source',
    isr.images.length === 1 && /Wikimedia/.test(isr.images[0].source));
  const mem = await DOMA_TOOLS.memory.run({ text: 'إيه اللي فاكره عني؟', signal: null });
  check('memory tool lists saved memory', /بحب السفر/.test(mem.text));
  const vis = await DOMA_TOOLS.vision.run({ text: 'اوصف', signal: null });
  check('vision tool without image is honest', /مفيش صورة/.test(vis.text));

  /* timeout policy */
  const slowTool = { name: 'slow', timeoutMs: 20, retry: 0, parallel: true,
    run: () => new Promise(res => setTimeout(() => res({ text: 'late' }), 200)) };
  let timedOut = false;
  try { await DOMA_ORCHESTRATOR.runTool(slowTool, { text: 'x', signal: null }); }
  catch (e) { timedOut = /timeout/.test(e.message); }
  check('runTool enforces timeoutMs', timedOut);

  /* retry policy */
  let tries = 0;
  const flaky = { name: 'flaky', timeoutMs: 1000, retry: 1, parallel: true,
    run: () => (++tries === 1 ? Promise.reject(new Error('boom'))
                              : Promise.resolve({ text: 'ok' })) };
  const flakyRes = await DOMA_ORCHESTRATOR.runTool(flaky, { text: 'x', signal: null });
  check('runTool retries once then succeeds', flakyRes.text === 'ok' && tries === 2);

  console.log(fail ? ('\n' + fail + ' FAILURES') : '\nALL PHASE2 TESTS PASSED');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('TEST CRASH', e); process.exit(1); });

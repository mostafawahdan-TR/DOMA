/* V46.1 application-path verification with instrumented adapters.
   Exercises the REAL sendText -> runRequest -> doChat/doSearch/
   doImageGen/weather-branch code extracted from index.html.
   Adapters (askAI/webSearch/generateImage/fetchTimeout) are spies:
   this proves routing + call counts, NOT real-provider success.
   Real-provider evidence is recorded separately in the report. */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
let pass = 0, fail = 0;
function check(n, c) { console.log((c ? 'PASS' : 'FAIL'), n); if (c) pass++; else fail++; }
function grab(re) { const m = html.match(re); if (!m) throw new Error('extract ' + re); return m[0]; }

/* ---- instrumented adapters + DOM/state stubs ---- */
let calls = [], trace = [];
function spy(name, impl) {
  return function (...args) { calls.push(name); return impl(...args); };
}
global.localStorage = { getItem: () => null, setItem: () => {} };
global.S = { mode: 'chat', imgMode: 'gen', imgSize: 'sq', imgStyle: 'photo' };
global.busy = false; global.pendingVision = null; global.attachments = [];
global.abortCtl = null; global.currentId = null;
let conv = null;
global.currentConv = () => conv;
global.ensureConv = (text, mode) => {
  if (!conv) conv = { id: 'c1', title: text.slice(0, 70), mode, messages: [] };
  return conv;
};
global.save = () => {}; global.renderHistory = () => {}; global.renderThread = () => {};
global.setBusy = v => { global.busy = v; };
global.isAr = () => true;
global.t = () => ({ searching: 'searching', thinking: 'thinking', errAll: 'err',
  errImage: 'img err', translatePrompt: 'tp', genImage: 'gen', waitingImg: 'wait',
  seconds: 's', retry: 'retry' });
global.$ = () => ({ click() { calls.push('dom-click'); } });
global.document = { querySelectorAll: () => [] };
global.URL.createObjectURL = () => 'blob:stub';
global.memHandleCommand = () => null;
global.extractUrl = () => null;
global.untrustedWrap = (k, v) => v;
global.systemFor = () => 'SYS';
global.liveBubble = () => ({
  status() {}, stream() {}, html() {}, remove() {},
  error(msg) { calls.push('live-error:' + msg); }
});
global.finishAssistant = (c, msg) => { c.messages.push(msg); };
global.doVision = spy('vision', () => Promise.resolve());
global.doMulti = spy('multi', () => Promise.resolve());
global.doUrlRead = spy('urlRead', () => Promise.resolve());
global.doBooks = spy('books', () => Promise.resolve());
global.doImageFind = spy('imageFind', () => Promise.resolve());

let askImpl = msgs => Promise.resolve('أهلاً بيك، طبعاً اتفضل اسألني.');
global.askAI = spy('askAI', (msgs, onToken) => askImpl(msgs, onToken));
global.webSearch = spy('webSearch', () => Promise.resolve(rankSources([
  { title: 'تضخم الكويت يرتفع', url: 'https://example.com/kuwait-inflation',
    desc: 'أحدث بيانات التضخم في الكويت', source: 'مصدر', date: '2026-12-19' },
  { title: 'كرة القدم العالمية', url: 'https://example.com/football',
    desc: 'رياضة', source: 'موقع', date: '2026-12-19' }
], 'تضخم الكويت', {})));
global.normalizeSearchQuery = q => ({ query: q, lang: 'ar', egyptian: true, kind: 'research' });
global.toEnglishPrompt = spy('toEnglishPrompt', t => Promise.resolve('EN: ' + t));
global.generateImage = spy('generateImage', prompt => Promise.resolve({
  blob: new Blob(['x'.repeat(2048)], { type: 'image/jpeg' }),
  url: 'https://image.example/x.jpg', prompt, provider: 'pollinations-image'
}));
global.fetchTimeout = spy('fetchTimeout', url => Promise.resolve({
  json: () => Promise.resolve(url.includes('geocoding')
    ? { results: [{ name: 'Kuwait City', latitude: 29.37, longitude: 47.98 }] }
    : { current: { temperature_2m: 21, relative_humidity_2m: 40, wind_speed_10m: 12 },
        daily: { temperature_2m_max: [26], temperature_2m_min: [15] } })
}));

/* ---- real application code ---- */
eval(html.slice(html.indexOf('/*V45.1-START*/'), html.indexOf('/*V45.1-END*/')));
eval(html.slice(html.indexOf('/*V461-START*/'), html.indexOf('/*V461-END*/')));
eval(grab(/function detectIntent[\s\S]*?\n}\nfunction imageSubject[\s\S]*?\n}\n/));
eval(grab(/function arFold[\s\S]*?\n}\n/));
eval(grab(/var SEARCH_STOP=[\s\S]*?function rankSources[\s\S]*?\n}\n\n\/\* ===== Multi-task/)
  .replace(/\n\n\/\* ===== Multi-task$/, ''));
eval(grab(/function cleanReply[\s\S]*?\n}\nfunction isRefusalReply[\s\S]*?\n}\n/));
eval(grab(/function parseMultiTasks[\s\S]*?\n}\nfunction taskKind/)
  .replace(/\nfunction taskKind$/, ''));
eval(grab(/var DOMA_EVIDENCE=[\s\S]*?function evidenceFooter[\s\S]*?\n}\n/));
eval(grab(/function contextMessages[\s\S]*?\n}\n\/\* Live assistant/)
  .replace(/\n\/\* Live assistant$/, ''));
eval(grab(/function doChat[\s\S]*?\n}\nfunction doSearch/)
  .replace(/\nfunction doSearch$/, ''));
eval(grab(/function doSearch[\s\S]*?\n}\nfunction doBooks/)
  .replace(/\nfunction doBooks$/, ''));
eval(grab(/function wrapOverlayText[\s\S]*?\nfunction toEnglishPrompt/).replace(/\nfunction toEnglishPrompt$/,''));
eval(grab(/function doImageGen[\s\S]*?\n}\nfunction doImageFind/)
  .replace(/\nfunction doImageFind$/, ''));
eval(grab(/function runRequest[\s\S]*?\n}\nfunction sendText/)
  .replace(/\nfunction sendText$/, ''));
eval(grab(/function sendText[\s\S]*?\n}\nfunction sendFromComposer/)
  .replace(/\nfunction sendFromComposer$/, ''));

const tick = () => new Promise(r => setTimeout(r, 30));
async function runCase(name, text, setup) {
  calls = []; conv = null; global.busy = false; global.pendingVision = null;
  if (setup) setup();
  const route = classifyConversationIntent(text, conv ? conv.messages : []);
  sendText(text);
  await tick(); await tick();
  const last = conv && conv.messages[conv.messages.length - 1];
  trace.push({ case: name, message: text, intent: route.kind, tool: route.tool,
    confidence: route.confidence, reason: route.reason,
    calls: calls.slice(), reply: last ? String(last.content).slice(0, 120) : null });
  return { route, last, calls: calls.slice() };
}

(async () => {
  /* A: greetings, zero unrelated tools */
  let r = await runCase('A-ar', 'أهلاً ممكن سؤال؟');
  check('A arabic greeting natural reply', /اتفضل/.test(r.last.content));
  check('A arabic zero unrelated tools',
    r.calls.join() === 'askAI');
  askImpl = () => Promise.resolve('Of course, go ahead and ask.');
  r = await runCase('A-en', 'Can I ask you something?');
  check('A english greeting reply', /go ahead/i.test(r.last.content));
  check('A english zero unrelated tools', r.calls.join() === 'askAI');

  /* B: image generation, zero weather/search */
  askImpl = () => Promise.resolve('x');
  r = await runCase('B-image',
    'ابعتلي صورة واقعية لشاب ماسك بيتزا ولابس لبس الفضاء ووراه منظر العلم الأمريكي الشهير على القمر ومكتوب بشكل ستايلش بيتزتنا من برا الغلاف الجوي');
  check('B routed IMAGE_GENERATION', r.route.tool === 'imageGen');
  check('B image provider adapter called once',
    r.calls.filter(c => c === 'generateImage').length === 1);
  check('B zero weather/search/askAI',
    !r.calls.includes('fetchTimeout') && !r.calls.includes('webSearch') &&
    !r.calls.includes('askAI'));
  check('B image returned to conversation', !!(r.last.genImage && r.last.genImage.url));
  check('B exact slogan preserved for local overlay',
    r.last.genImage.overlayText === 'بيتزتنا من برا الغلاف الجوي');
  check('B provider prompt forbids rendered letters',
    /no text, no letters/.test(r.last.genImage.prompt));

  /* B failure honesty */
  const realGen = global.generateImage;
  global.generateImage = spy('generateImage', () => Promise.reject(new Error('HTTP 402')));
  r = await runCase('B-fail', 'اعمل صورة لقطة لابسة نضارة');
  check('B provider failure honest, no fake image',
    r.calls.some(c => c.startsWith('live-error')) && !(r.last && r.last.genImage));
  global.generateImage = realGen;

  /* C: weather */
  r = await runCase('C-weather', 'طقس الكويت النهاردة إيه؟');
  check('C routed WEATHER', r.route.tool === 'weather');
  check('C weather provider called, zero image/search',
    r.calls.filter(c => c === 'fetchTimeout').length === 2 &&
    !r.calls.includes('generateImage') && !r.calls.includes('webSearch'));
  check('C weather reply with data', /21°C/.test(r.last.content));

  /* D: research with relevance rejection + evidence label */
  askImpl = msgs => Promise.resolve('التضخم في الكويت [1].');
  r = await runCase('D-research', 'ابحث عن أحدث تضخم في الكويت وهات مصادر');
  check('D routed RESEARCH/search', r.route.tool === 'search');
  check('D search adapter called', r.calls.includes('webSearch'));
  check('D unrelated source rejected in path',
    r.last.sources.length === 1 && /kuwait-inflation/.test(r.last.sources[0].url));
  check('D evidence label LIVE_VERIFIED for relevant only',
    /LIVE_VERIFIED/.test(r.last.content));

  /* E: multi-turn context actually passed to model adapter */
  let seen = null;
  askImpl = msgs => {
    seen = msgs.map(m => m.content).join('\n');
    return Promise.resolve(/مشروع/.test(seen) && /الخليج/.test(seen)
      ? 'مخاطر مشروعك في الخليج: التكاليف والمنافسة والتراخيص.'
      : 'مش عارف السياق');
  };
  calls = []; conv = null; global.busy = false;
  sendText('أنا بفكر أفتح مشروع'); await tick(); await tick();
  sendText('عايز أبدأ في الخليج'); await tick(); await tick();
  const before = calls.length;
  sendText('طب إيه المخاطر؟'); await tick(); await tick();
  const last = conv.messages[conv.messages.length - 1];
  trace.push({ case: 'E-context', message: 'طب إيه المخاطر؟',
    calls: calls.slice(before), reply: last.content });
  check('E context preserved across turns',
    /مشروع/.test(seen) && /الخليج/.test(seen) && /مخاطر مشروعك/.test(last.content));
  check('E zero search tools', !calls.includes('webSearch') &&
    !calls.includes('generateImage') && !calls.includes('fetchTimeout'));

  console.log('TRACE ' + JSON.stringify(trace));
  console.log('V461-PATH: ' + pass + ' PASS / ' + fail + ' FAIL / 0 SKIPPED');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('PATH_FAIL', e); process.exit(1); });

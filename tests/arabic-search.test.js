/* DOMA V37 Arabic search tests — run: node tests/arabic-search.test.js
   Extracts the MULTI block (normalization, news planning, ranking,
   newsTask) verbatim from index.html with network/model deps stubbed.
   Live-provider evidence is in the V37 report, not here. */
const fs = require('fs');
const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
function extract(a, b) {
  const i = html.indexOf(a), j = html.indexOf(b);
  if (i < 0 || j <= i) { console.error('extract fail'); process.exit(1); }
  return html.slice(i, j + b.length);
}
global.isAr = () => true;
global.memParseCommand = () => null;
global.extractUrl = () => null;
global.S = { imgSize: 'sq', imgStyle: 'photo' };
let newsStub = [];
global.newsSearch = (q, plan) => Promise.resolve(newsStub);
global.askFast = prompt => Promise.resolve(
  '1. شرح عربي واضح للخبر الأول من غير إضافة معلومة جديدة\n' +
  '2. شرح عربي واضح للخبر التاني من غير إضافة معلومة جديدة\n' +
  '3. شرح عربي واضح للخبر التالت من غير إضافة معلومة جديدة');
eval(extract('/*MULTI-START*/', '/*MULTI-END*/'));

let fail = 0;
function check(name, cond, extra) {
  console.log((cond ? 'PASS' : 'FAIL'), name, extra || '');
  if (!cond) fail++;
}

(async function main() {
  /* ---- normalization: commands stripped, subject preserved ---- */
  const cases = [
    ['ابحث عن تاريخ البرجر وهات لي 5 مصادر موثوقة.', 'تاريخ البرجر', 'research', 5],
    ['دور لي على أحدث أخبار الذكاء الاصطناعي النهارده.', null, 'news', 0],
    ['هات آخر 3 أخبار عالمية بالعربي مع المصادر والتواريخ.', null, 'news', 3],
    ['عايز أعرف آخر أخبار الكويت الاقتصادية.', null, 'news', 0],
    ['ابحث عن تكلفة المعيشة في البرتغال وقارن بين لشبونة وبورتو.',
      'تكلفة المعيشة في البرتغال وقارن بين لشبونة وبورتو', 'research', 0],
    ['Find the latest developments in artificial intelligence and cite your sources.',
      null, 'news', 0],
    ['أنا عايز أعمل burger restaurant in Kuwait، ابحث عن المنافسين وهات مصادر.',
      null, 'research', 0],
    ['قولي آخر أخبار مصر', null, 'news', 0],
    ['هات معلومات عن سعر آيفون 17', 'سعر آيفون 17', 'research', 0],
    ['اعمل بحث عن تاريخ الأهرامات', 'تاريخ الأهرامات', 'research', 0]
  ];
  cases.forEach(([input, query, kind, count]) => {
    const n = normalizeSearchQuery(input);
    check('normalize: ' + input.slice(0, 34),
      (query === null || n.query === query) && n.kind === kind && n.count === count,
      '-> "' + n.query + '" ' + n.kind + ' count=' + n.count);
  });

  const mixed = normalizeSearchQuery('أنا عايز أعمل burger restaurant in Kuwait، ابحث عن المنافسين وهات مصادر.');
  check('mixed lang detected', mixed.lang === 'mixed', mixed.lang);
  check('english query built for burger history',
    /history/.test(normalizeSearchQuery('ابحث عن تاريخ البرجر').englishQuery || ''));
  check('english query built for Portugal cost of living',
    /cost of living/.test(normalizeSearchQuery('تكلفة المعيشة في البرتغال لشبونة بورتو').englishQuery || ''));

  /* ---- news planning / language selection ---- */
  const world = newsPlan('هات آخر 3 أخبار عالمية بالعربي مع المصادر والتواريخ.');
  check('world news plan', world.world && world.lang === 'ar' && world.count === 3 && world.hl === 'ar');
  const kw = newsPlan('عايز أعرف آخر أخبار الكويت الاقتصادية.');
  check('kuwait econ plan', kw.gl === 'KW' && kw.lang === 'ar' && /الكويت/.test(kw.topic), kw.topic);
  const ai = newsPlan('دور لي على أحدث أخبار الذكاء الاصطناعي النهارده.');
  check('ai news today plan', ai.today && /الذكاء الاصطناعي/.test(ai.topic), ai.topic);
  const en = newsPlan('Find the latest developments in artificial intelligence and cite your sources.');
  check('english news plan', en.lang === 'en' && en.hl === 'en' && /artificial intelligence/.test(en.topic), en.topic);

  /* ---- ranking: relevance beats source, dedupe, wiki penalty ---- */
  const ranked = rankSources([
    { title: 'شيلي برجر', url: 'https://ar.wikipedia.org/wiki/x', desc: 'طبق', source: 'ويكيبيديا' },
    { title: 'History of the hamburger', url: 'https://en.wikipedia.org/wiki/History', desc: 'history burger', source: 'Wikipedia' },
    { title: 'History of the hamburger', url: 'https://en.wikipedia.org/wiki/History/', desc: 'dup', source: 'Wikipedia' },
    { title: 'Unrelated page', url: 'https://example.com/z', desc: 'nothing', source: 'Example' }
  ], 'تاريخ البرجر history hamburger', {});
  check('rank: relevant english first, dup+irrelevant dropped',
    ranked.length >= 1 && /History of the hamburger/.test(ranked[0].title)
    && ranked.every(s => s.title !== 'Unrelated page'),
    ranked.map(s => s.title).join(' | '));

  /* ---- newsTask: Arabic summary over English headlines ---- */
  newsStub = [
    { title: 'Chip war escalates - DW', url: 'https://dw.com/a', date: '2026-12-19 18:59', source: 'DW.com' },
    { title: 'AI models get cheaper - Reuters', url: 'https://reuters.com/b', date: '2026-12-19 10:00', source: 'Reuters' },
    { title: 'New AI law proposed - BBC', url: 'https://bbc.com/c', date: '2026-12-18 09:00', source: 'BBC' }
  ];
  const arNews = await newsTask('هات آخر 3 أخبار عالمية بالعربي مع المصادر والتواريخ.');
  check('arabic news: arabic intro + original title + source + date + explanation',
    /آخر الأخبار العالمية/.test(arNews) && /Chip war escalates/.test(arNews)
    && /DW\.com/.test(arNews) && /2026-12-19/.test(arNews)
    && /شرح عربي واضح/.test(arNews) && /https:\/\/dw\.com\/a/.test(arNews));
  const enNews = await newsTask('latest world news');
  check('english news stays english', /Latest news/.test(enNews) && !/شرح عربي/.test(enNews));
  newsStub = [];
  const noNews = await newsTask('آخر أخبار الكويت');
  check('no news: honest, no invented headlines', /مش هخترع/.test(noNews));

  /* ---- routing ---- */
  check('competitors+sources -> webSearch',
    taskKind('أنا عايز أعمل burger restaurant in Kuwait، ابحث عن المنافسين وهات مصادر') === 'webSearch');
  check('compare capitals stays general',
    taskKind('وبعدين قارنها بعاصمة إيطاليا بناءً على النتيجة اللي فوق') === 'general');
  check('cost of living -> webSearch',
    taskKind('ابحث عن تكلفة المعيشة في البرتغال وقارن بين لشبونة وبورتو') === 'webSearch');

  console.log(fail ? ('\n' + fail + ' FAILURES') : '\nALL ARABIC SEARCH TESTS PASSED');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('TEST CRASH', e); process.exit(1); });

/* DOMA V41 continuous-engineering regression tests. node tests/v41.test.js
   Code-level only (category A). Real-device tests remain NOT TESTED. */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
let fail = 0;
function check(name, cond) {
  console.log((cond ? 'PASS' : 'FAIL'), name);
  if (!cond) fail++;
}
/* --- safeHttpUrl: external/synced URLs cannot become javascript: hrefs --- */
eval(html.match(/function safeHttpUrl\(u\)\{[\s\S]*?\n\}/)[0]);
for (const u of ['javascript:alert(1)', 'JaVaScRiPt:alert(1)',
  'data:text/html,<script>alert(1)</script>', 'vbscript:msgbox',
  '//evil.example/x', 'not a url', '', null, undefined,
  'java\tscript:alert(1)'])
  check('safeHttpUrl blocks ' + JSON.stringify(u), safeHttpUrl(u) === '');
check('safeHttpUrl allows https',
  safeHttpUrl('https://example.com/a?b=1') === 'https://example.com/a?b=1');
check('safeHttpUrl allows http',
  safeHttpUrl('http://example.com/') === 'http://example.com/');
/* Every external-data href/src render path goes through safeHttpUrl. */
check('sourcesHtml uses safeHttpUrl', /src-card" href="'\+esc\(safeHttpUrl\(s\.url\)/.test(html));
check('booksHtml uses safeHttpUrl', /esc\(safeHttpUrl\(b\.url\)/.test(html) &&
  /esc\(safeHttpUrl\(b\.cover\)\)/.test(html));
check('imagesGridHtml uses safeHttpUrl',
  (html.match(/safeHttpUrl\(im\./g) || []).length >= 3 &&
  html.includes('imageDownloadBtnHtml(im.full||im.thumb,im.title)'));
check('genImage uses safeHttpUrl',
  (html.match(/safeHttpUrl\(msg\.genImage\.url\)/g) || []).length >= 1 &&
  html.includes('imageDownloadBtnHtml(msg.genImage.url'));
check('image download button sanitizes url via safeHttpUrl',
  html.includes('esc(safeHttpUrl(url)||"")') &&
  html.includes('var safe=(typeof safeHttpUrl==="function")?safeHttpUrl(url):url;'));
check('no raw esc(url) href remains',
  !/href="'\+esc\((s|b|im|msg)\./.test(html));
/* Synced history ids are escaped inside attributes. */
check('hist ids escaped in attributes',
  /data-hist="'\+esc\(h\.id\)/.test(html) && /data-del="'\+esc\(h\.id\)/.test(html));
/* --- PDF worker integrity (pinned version + SHA-384 verify + blob) --- */
check('pdf worker pinned 3.11.174',
  html.includes('pdf.js/3.11.174/pdf.worker.min.js'));
check('pdf worker SRI recorded',
  /PDF_WORKER_SRI="sha384-[A-Za-z0-9+/=]+"/.test(html));
check('pdf worker verified before use',
  /crypto\.subtle\.digest\("SHA-384"/.test(html) &&
  /integrity mismatch/.test(html) &&
  /workerSrc=r\[1\]/.test(html));
check('pdf worker not loaded unverified',
  !/workerSrc=\s*\n?\s*"https:/.test(html));
/* --- Zip-bomb guard covers docx/xlsx, not only pptx --- */
check('zipGuard caps entries and expanded size',
  /names\.length>2000/.test(html) && /total>80000000/.test(html));
check('docx guarded', /zipGuard\(f\)\.then[\s\S]{0,120}mammoth/.test(html));
check('xlsx guarded', /zipGuard\(f\)\.then[\s\S]{0,120}xlsx/.test(html));
/* --- SSRF: extra edge cases beyond V40 --- */
eval(html.match(/function isSafePublicUrl\(u\)\{[\s\S]*?\n\}/)[0]);
for (const u of ['https://0.0.0.0/', 'https://[::]/', 'https://[fd00::1]/',
  'https://192.0.0.1/', 'https://198.18.0.1/', 'https://224.0.0.1/',
  'https://example.com@127.0.0.1/', 'ftp://example.com/'])
  check('SSRF blocks ' + u, isSafePublicUrl(u) === false);
check('SSRF allows public https', isSafePublicUrl('https://example.com/') === true);
/* --- No secrets / no eval regressions --- */
check('no eval/document.write', !/\beval\(|document\.write/.test(html));
check('no service-role key in client', !/service_role/.test(html));
console.log(fail ? fail + ' FAILURES' : 'ALL PASS');
process.exit(fail ? 1 : 0);

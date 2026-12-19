/* DOMA V39 diagnostics-honesty + security regression tests.
   node tests/v39.test.js — code-level only; device features stay
   NOT TESTED until the owner runs diagnostics on his phone. */
const fs = require('fs');
const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
function extract(a, b) {
  const i = html.indexOf(a), j = html.indexOf(b);
  if (i < 0 || j <= i) { console.error('extract fail', a); process.exit(1); }
  return html.slice(i, j + b.length);
}
const store = {};
global.localStorage = {
  getItem: k => (k in store ? store[k] : null),
  setItem: (k, v) => { store[k] = String(v); },
  removeItem: k => { delete store[k]; }
};
global.isAr = () => true;
global.esc = s => String(s).replace(/[&<>"]/g, '');
global.isStandaloneApp = () => false;
global.memEnabled = () => true;
global.memLoad = () => [];
global.memSave = () => {};
global.document = { getElementById: () => null, querySelectorAll: () => [] };
global.navigator = { userAgent: 'test', onLine: true };
eval(extract('/*DIAG-START*/', '/*DIAG-END*/'));
/* isSafePublicUrl lives outside the DIAG block */
const urlFn = html.match(/function isSafePublicUrl\(u\)\{[\s\S]*?\n\}/)[0];
eval(urlFn);

let fail = 0;
function check(name, cond, extra) {
  console.log((cond ? 'PASS' : 'FAIL'), name, extra || '');
  if (!cond) fail++;
}

/* Report redaction: no transcripts, no file names */
const rep = diagReportText({
  'speech-ar': { status: 'PASS', detail: 'سمع: كلام خاص جدا' },
  files: { status: 'PARTIAL', detail: 'my-secret-budget.pdf — 120 حرف اتقرأ' },
  ocr: { status: 'PARTIAL', detail: 'إنجليزي: ✓، عربي: ✗ — اتقرأ: DOMA 123' }
}, { date: '2026-12-19', device: 'phone' });
check('report redacts spoken transcript', !rep.includes('كلام خاص') && rep.includes('[redacted]'));
check('report redacts file names', !rep.includes('my-secret-budget') && rep.includes('[file.pdf]'));
check('report redacts OCR text', !rep.includes('DOMA 123'));
check('report keeps statuses', rep.includes('speech-ar: PASS') && rep.includes('files: PARTIAL'));
check('sanitize caps length', diagSanitizeDetail('x'.repeat(500)).length <= 240);

/* Honest statuses: no false PASS in diagnostics code */
check('offline PASS only when actually offline',
  html.includes('diagSet(id,(!online&&keys.length)?"PASS":"PARTIAL"'));
check('pwa PASS only installed + service worker',
  html.includes('diagSet(id,(reg&&standalone)?"PASS":"PARTIAL"'));
check('files test is PARTIAL for a single type',
  html.includes('ده يثبت نوع الملف ده بس'));
check('ocr PASS requires Arabic and English',
  html.includes('(enOk&&arOk)?"PASS":"PARTIAL"') && html.includes('دومة'));
check('diagnostics screen re-renders prior results',
  html.includes('var r=diagResults[t.id]'));

/* SSRF guard */
check('public https allowed', isSafePublicUrl('https://example.com/page') === true);
check('loopback blocked', isSafePublicUrl('http://127.0.0.1/admin') === false);
check('private v4 blocked',
  !isSafePublicUrl('http://192.168.1.1/') && !isSafePublicUrl('http://10.0.0.5/') &&
  !isSafePublicUrl('http://172.16.0.1/'));
check('metadata link-local blocked', isSafePublicUrl('http://169.254.169.254/latest') === false);
check('CGNAT blocked', isSafePublicUrl('http://100.64.0.1/') === false);
check('multicast/reserved blocked', isSafePublicUrl('http://224.0.0.1/') === false);
check('ipv6 loopback/link-local/ULA blocked',
  !isSafePublicUrl('http://[::1]/') && !isSafePublicUrl('http://[fe80::1]/') &&
  !isSafePublicUrl('http://[fd00::1]/'));
check('ipv4-mapped loopback blocked',
  !isSafePublicUrl('http://[::ffff:127.0.0.1]/') && !isSafePublicUrl('http://[::ffff:7f00:1]/'));
check('non-http schemes blocked',
  !isSafePublicUrl('file:///etc/passwd') && !isSafePublicUrl('javascript:alert(1)'));
check('localhost/.local blocked',
  !isSafePublicUrl('http://localhost:8080/') && !isSafePublicUrl('http://printer.local/'));

/* Sync defense-in-depth + no secrets */
check('sync pull filters by user_id', html.includes('user_id=eq.'));
check('no secret keys in client',
  !/sb_secret|service_role|sk-[A-Za-z0-9]{20,}/.test(html));
check('markdown escapes before inline formatting',
  html.includes('var lines=esc(src).split') && html.includes('rel="noopener noreferrer"'));
check('no eval/document.write', !/\beval\s*\(|document\.write/.test(html));

console.log(fail ? ('FAILURES: ' + fail) : 'ALL PASS');
process.exit(fail ? 1 : 0);

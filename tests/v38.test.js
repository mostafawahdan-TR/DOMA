/* DOMA V38 diagnostics/privacy tests — node tests/v38.test.js
   Extracts DIAG block verbatim; browser/device APIs stubbed.
   These are code-level tests: mic/camera/gallery are NOT verified here. */
const fs = require('fs');
const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
function extract(a, b) {
  const i = html.indexOf(a), j = html.indexOf(b);
  if (i < 0 || j <= i) { console.error('extract fail'); process.exit(1); }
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
global.memEnabled = () => store['doma-memory-enabled'] !== '0';
global.memLoad = () => [];
global.memSave = () => {};
global.document = { getElementById: () => null, querySelectorAll: () => [] };
global.navigator = { userAgent: 'test', onLine: true };
eval(extract('/*DIAG-START*/', '/*DIAG-END*/'));

let fail = 0;
function check(name, cond, extra) {
  console.log((cond ? 'PASS' : 'FAIL'), name, extra || '');
  if (!cond) fail++;
}
check('11 diagnostic tests defined', DIAG_TESTS.length === 11, DIAG_TESTS.length);
check('mic/camera/gallery present',
  ['mic-permission','camera','gallery','gallery-multi','speech-ar','speech-en','ocr','files','pwa','offline']
    .every(id => DIAG_TESTS.some(t => t.id === id)));
check('status normalization', diagNormStatus('pass') === 'PASS' &&
  diagNormStatus('bogus') === 'NOT TESTED' && diagNormStatus('') === 'NOT TESTED');
const rep = diagReportText({camera:{status:'PASS',detail:'ok'}},
  {date:'2026-12-19', device:'phone'});
check('report has all tests + statuses',
  rep.includes('camera: PASS — ok') && rep.includes('mic-permission: NOT TESTED') &&
  rep.split('\n').length === 4 + 11);
check('report never invents PASS for untested',
  !/mic-permission: PASS/.test(diagReportText({}, {})));
const inv = privacyInventory();
check('inventory covers local + cloud + visitor counter',
  inv.length >= 8 && inv.some(r => /doma_visits/.test(r.key+r.where)) &&
  inv.some(r => /Supabase/.test(r.where)) && inv.some(r => r.essential));
check('sync default on, opt-out persists',
  syncEnabled() === true && (syncSetEnabled(false), syncEnabled() === false) &&
  (syncSetEnabled(true), syncEnabled() === true));
const priv = privacySettingsHtml(true);
check('privacy UI: no-analytics + no-training + controls',
  /مش بنجمع محتوى/.test(priv) && /تدريب/.test(priv) &&
  /privMemToggle/.test(priv) && /privSyncToggle/.test(priv) && /privDiag/.test(priv));
check('help text exists for device tests',
  ['mic-permission','camera','gallery','files','offline'].every(id => diagHelp(id).length > 5));
check('settings wires privacy + diagnostics in index',
  html.includes('privacySettingsHtml(ar)') && html.includes('bindPrivacySettings()') &&
  html.includes('openDiagnostics'));
check('sync respects opt-out in scheduleSync/syncNow',
  /scheduleSync\(\)\{\s*\n\s*if\(!cloudReady\(\) \|\| !authSession \|\| !syncEnabled\(\)\)/.test(html) &&
  html.includes('المزامنة موقوفة من الإعدادات'));
check('composer dir=auto for mixed text', html.includes('id="input" rows="1" dir="auto"'));
check('no new paid keys/endpoints added in DIAG block',
  !/api[_-]?key|sk-|secret/i.test(extract('/*DIAG-START*/', '/*DIAG-END*/')));
console.log(fail ? ('FAILURES: ' + fail) : 'ALL PASS');
process.exit(fail ? 1 : 0);

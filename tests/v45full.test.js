/* DOMA V45 full: task evidence, JSON backup, fin completion, catalog completion.
   Owner-device features remain NOT TESTED (no device report). */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
let fail = 0, pass = 0;
function check(n, c) { console.log((c ? 'PASS' : 'FAIL'), n); if (c) pass++; else fail++; }
function near(a, b) { return a !== null && Math.abs(a - b) < 0.005; }
function throws(fn) { try { fn(); return false; } catch (e) { return true; } }
const a = html.indexOf('/*V44-START*/'), b = html.indexOf('/*V44-END*/');
eval(html.slice(a, b));
const start = html.indexOf('var DOMA_ENG=(function(){');
const end = html.indexOf('if(typeof window!=="undefined")window.DOMA_ENG=DOMA_ENG;');
eval(html.slice(start, end));
const E = DOMA_ENG;

/* Phase 4 task evidence */
const ws = E.emptyWorkspace();
const r = E.builderCreateProject(ws, { name: 'مشروع دليل', description: 'تطبيق ويب لإدارة المهام إضافة وتعديل وحذف' });
E.approveSpec(ws, r.project.id, {});
const t0 = ws.tasks[0];
check('task fields', t0.title && t0.priority && Array.isArray(t0.files) &&
  Array.isArray(t0.dependencies) && t0.acceptance_criteria.length &&
  t0.required_tests.length && Array.isArray(t0.evidence));
check('complete agent-says-done rejected', throws(() =>
  E.setTaskStatus(ws, t0.id, 'Completed', { evidence: { summary: 'done', criteria_met: ['x'] } })));
check('complete no reference rejected', throws(() =>
  E.completeTask(t0, { type: 'artifact', summary: 's', criteria_met: ['x'] })));
check('complete bad type rejected', throws(() =>
  E.completeTask(t0, { type: 'trust-me', summary: 's', reference: 'r', criteria_met: ['x'] })));
E.setTaskStatus(ws, t0.id, 'Testing');
check('Testing status', E.findTask(ws, t0.id).status === 'Testing');
check('Blocked needs reason', throws(() => E.setTaskStatus(ws, t0.id, 'Blocked', {})));
E.setTaskStatus(ws, t0.id, 'Blocked', { blocked_reason: 'waiting on owner device report' });
check('blocked listed with reason', E.blockedTasks(ws, r.project.id).length === 1 &&
  E.blockedTasks(ws, r.project.id)[0].blocked_reason.includes('device'));
E.setTaskStatus(ws, t0.id, 'In Progress');
E.completeTask(t0, { type: 'passing-test', summary: 'tests pass', reference: 'runGeneratedTests',
  criteria_met: t0.acceptance_criteria, tests: ['add task'] });
check('completed with evidence + timestamp', t0.status === 'Completed' &&
  t0.evidence.length === 1 && !!t0.completed_at);
E.reopenTask(ws, t0.id, 'regression');
check('reopen works', t0.status === 'In Progress' && t0.completed_at === null &&
  t0.reopened_count === 1 && t0.evidence.length === 1);
const nt = E.addTask(ws, { project_id: r.project.id, title: 'مهمة جديدة', priority: 'high' });
E.updateTask(ws, nt.id, { title: 'مهمة معدلة', files: ['app.js'] });
check('task create/edit', nt.title === 'مهمة معدلة' && nt.files[0] === 'app.js');

/* Phase 5 JSON export/import (12 cases + round trip) */
E.generateProjectFiles(ws, r.project.id);
E.runGeneratedTests(ws, r.project.id);
E.builderCheckpoint(ws, r.project.id, 'before-backup');
const backup = E.exportProject(ws, r.project.id);
check('1 export full fields', backup.formatVersion === 1 && backup.exportedAt &&
  backup.project && backup.spec && backup.tasks.length && backup.artifacts.length &&
  backup.checkpoints.length && backup.history.length && backup.testResults);
const wsEmpty = E.emptyWorkspace();
const re = E.builderCreateProject(wsEmpty, { name: 'فارغ', description: 'موقع بسيط' });
check('2 export no artifacts', E.exportProject(wsEmpty, re.project.id).artifacts.length === 0);
check('3 export multiple artifacts', backup.artifacts.length >= 6);
const json = E.exportProjectJson(ws, r.project.id);
const ws2 = E.emptyWorkspace();
const imp = E.importProject(ws2, json, { mode: 'new' });
check('4 import valid', imp.project.name === 'مشروع دليل' && imp.artifacts >= 6);
const rt = E.exportProject(ws2, imp.project.id);
check('round-trip integrity', rt.project.name === backup.project.name &&
  rt.tasks.length === backup.tasks.length &&
  rt.artifacts.map(x => x.path).join() === backup.artifacts.map(x => x.path).join() &&
  rt.artifacts[0].content === backup.artifacts[0].content &&
  JSON.stringify(rt.spec.core_features) === JSON.stringify(backup.spec.core_features));
const old = JSON.parse(json); old.formatVersion = 1;
check('5 import older supported v1', !!E.importProject(E.emptyWorkspace(), old, {}).project);
check('6 malformed JSON rejected', throws(() => E.importProject(E.emptyWorkspace(), '{nope', {})));
const badVer = JSON.parse(json); badVer.formatVersion = 99;
check('7 unsupported version rejected', throws(() => E.importProject(E.emptyWorkspace(), badVer, {})));
const badPath = JSON.parse(json); badPath.artifacts[0].path = '../escape.js';
check('8 invalid artifact path rejected', throws(() => E.importProject(E.emptyWorkspace(), badPath, {})));
const absPath = JSON.parse(json); absPath.artifacts[0].path = '/etc/passwd';
check('8b absolute path rejected', throws(() => E.importProject(E.emptyWorkspace(), absPath, {})));
const big = JSON.parse(json); big.artifacts[0].content = 'x'.repeat(600 * 1024);
check('9 oversized artifact rejected', throws(() => E.importProject(E.emptyWorkspace(), big, {})));
const secret = JSON.parse(json); secret.project.api_key = 'should-not-travel';
check('10 secret-like field rejected', throws(() => E.importProject(E.emptyWorkspace(), secret, {})));
const withSecret = E.exportProject(ws, r.project.id);
check('export strips secrets', E.findSecretFields(withSecret).length === 0 &&
  !JSON.stringify(withSecret).includes('api_key'));
const dup = E.importProject(ws2, json, { mode: 'new' });
check('11 duplicate import renamed copy', dup.renamed && dup.project.id !== imp.project.id &&
  ws2.projects.length === 2);
const before = JSON.stringify(ws2.projects.map(p => p.id));
throws(() => E.importProject(ws2, '{broken', {}));
check('12 existing preserved after failed import',
  JSON.stringify(ws2.projects.map(p => p.id)) === before);
check('replace needs explicit confirm', throws(() =>
  E.importProject(ws2, json, { mode: 'replace' })));
const ws3 = E.emptyWorkspace(); E.importProject(ws3, json, {});
const rep = E.importProject(ws3, json, { mode: 'replace', confirmReplace: true });
check('replace with confirm', ws3.projects.length === 1 && rep.mode === 'replace');
check('imported JS inert (no exec on import)', (() => {
  const evil = JSON.parse(json);
  evil.artifacts = [{ path: 'app.js', content: 'globalThis.__pwned=1', type: 'text/javascript' }];
  E.importProject(E.emptyWorkspace(), evil, {});
  return !globalThis.__pwned;
})());
check('arabic preserved in JSON', json.includes('مشروع دليل') &&
  E.parseBackupJson(json).project.name === 'مشروع دليل');

/* Phase 2 fin completion */
const base = { sellingPrice: 25, productCost: 5, landedCost: 0, shippingCost: 4,
  marketplaceFeePct: 5, fixedExpenses: 1200 };
[['A', 30, 400, 42.50, -1157.50], ['B', 70, 1000, 32.50, -1167.50],
 ['C', 120, 1800, -30, -1230]].forEach(([n, o, ad, ca, net]) => {
  const m = DOMA_FIN.uiModel(Object.assign({}, base, { orders: o, advertisingSpend: ad }));
  check('mandatory scenario ' + n, near(m.result.marketplaceFee, 1.25) &&
    near(m.result.contributionPerOrder, 14.75) &&
    near(m.result.contributionAfterAdvertising, ca) && near(m.result.netProfit, net));
});
const full = DOMA_FIN.uiModel({ sellingPrice: 100, productCost: 20, manufacturingCost: 5,
  packagingCost: 2, customsCost: 3, shippingCost: 10, marketplaceFeePct: 10,
  paymentFeePct: 2, taxPct: 5, vatPct: 15, otherVariablePerOrder: 1,
  orders: 10, advertisingSpend: 50, fixedExpenses: 100,
  initialInventory: 500, setupCosts: 200, availableCapital: 2000 });
check('landed components summed', near(full.result.inputs.landedCost, 30));
check('total variable per order', near(full.result.totalVariableCostPerOrder,
  30 + 10 + 10 + 2 + 5 + 15 + 1));
check('vat separate from tax', near(full.result.vatPerOrder, 15) && near(full.result.taxPerOrder, 5));
check('remaining capital + ROI', near(full.result.remainingCapital,
  2000 - 500 - 200 + full.result.netProfit) && full.result.roi !== null);
check('break-even revenue', near(full.result.breakEvenRevenue,
  full.result.breakEvenOrders * 100));
check('double-count warning', DOMA_FIN.uiModel(Object.assign({}, base,
  { landedCost: 5 })).warnings.length === 1);
check('currency mismatch rejected', !DOMA_FIN.uiModel(Object.assign({}, base,
  { currency: 'USD', costCurrency: 'KWD' })).result.ok);
check('huge value rejected', !DOMA_FIN.uiModel(Object.assign({}, base,
  { sellingPrice: 1e13 })).result.ok);
check('negative rejected', !DOMA_FIN.uiModel(Object.assign({}, base,
  { shippingCost: -1 })).result.ok);
check('zero orders/ads ok', DOMA_FIN.uiModel(Object.assign({}, base,
  { orders: 0, advertisingSpend: 0 })).result.ok);
const cust = DOMA_FIN.scenarios(Object.assign({}, base,
  { orders: 30, advertisingSpend: 400,
    customScenarios: [{ name: 'mine', orders: 82, advertisingSpend: 0 }] }));
check('custom scenario editable + estimate label', cust.length === 4 &&
  cust[3].name === 'mine' && cust[3].estimate === true);
check('fin UI new fields', html.includes('manufacturingCost') &&
  html.includes('availableCapital') && html.includes('customOrders'));

/* Phase 3 catalog completion */
const wsc = E.emptyWorkspace();
const rc = E.builderCreateProject(wsc, { name: 'متجر التخزين',
  description: 'Create a professional online catalog for a home storage brand with categories and contact',
  template_family: 'business-catalog',
  business: { name: 'تخزين بيت', industry: 'home storage', audience: 'families',
    purpose: 'sell organizers', language: 'ar', brand_color: '#00aa88',
    contact: 'hello@example.com', whatsapp: '+965 9999 8888', cta_label: 'تسوق الآن' },
  products: [{ name: 'صندوق تخزين', price: 9.5, currency: 'KWD', category: 'صناديق', description: 'كبير' },
             { name: 'رف', price: 4, currency: 'KWD', category: 'رفوف', description: 'خشب' }] });
E.approveSpec(wsc, rc.project.id, {});
const arts = E.generateProjectFiles(wsc, rc.project.id);
const idx = arts.find(x => x.path === 'index.html').content;
check('catalog nav/hero/footer/seo/semantic', idx.includes('<nav') && idx.includes('hero') &&
  idx.includes('<footer') && idx.includes('og:title') && idx.includes('<main'));
check('catalog categories/sort/detail/contact/whatsapp/cta',
  idx.includes('catSel') && idx.includes('sortSel') && idx.includes('detail') &&
  idx.includes('hello@example.com') && idx.includes('wa.me/96599998888') &&
  idx.includes('تسوق الآن') && arts.find(x => x.path === 'styles.css').content.includes('#00aa88'));
const tc = E.runGeneratedTests(wsc, rc.project.id);
check('catalog tests pass', tc.passed === tc.total);
const mod = { exports: {} };
new Function('module', 'exports', arts.find(x => x.path === 'app.js').content)(mod, mod.exports);
const cat = mod.exports.createCatalog(null);
check('filter+sort work', cat.filter('صناديق').length === 1 &&
  cat.sort(cat.list(), 'price-asc')[0].price === 4 &&
  cat.categories().length === 2);
const wse = E.emptyWorkspace();
const rce = E.builderCreateProject(wse, { name: 'Empty Shop', description: 'business catalog',
  template_family: 'business-catalog' });
E.approveSpec(wse, rce.project.id, {});
const ae = E.generateProjectFiles(wse, rce.project.id);
check('empty catalog no invented contact/prices',
  ae.find(x => x.path === 'index.html').content.includes('not provided yet') &&
  ae.find(x => x.path === 'products.json').content.trim() === '[]');
check('preview sandbox intact', E.PREVIEW_SANDBOX === 'allow-scripts' &&
  E.previewDocument(wsc, rc.project.id).includes("connect-src 'none'"));
check('builder export/import UI', html.includes('pbExport') && html.includes('pbImport') &&
  html.includes('data-pb-complete') && html.includes('pbBusiness'));
check('SW v46', fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').includes('doma-v53'));
console.log(pass + ' PASS / ' + fail + ' FAIL / 0 SKIPPED');
process.exit(fail ? 1 : 0);

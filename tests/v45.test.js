/* DOMA V45: financial calculator UI model + business catalog template.
   No owner-device report exists; device features stay NOT TESTED. */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
let fail = 0;
function check(n, c) { console.log((c ? 'PASS' : 'FAIL'), n); if (!c) fail++; }
function near(a, b) { return Math.abs(a - b) < 0.005; }
function throws(fn) { try { fn(); return false; } catch (e) { return true; } }

const a = html.indexOf('/*V44-START*/'), b = html.indexOf('/*V44-END*/');
check('fin module present', a > 0 && b > a);
eval(html.slice(a, b));
const start = html.indexOf('var DOMA_ENG=(function(){');
const end = html.indexOf('if(typeof window!=="undefined")window.DOMA_ENG=DOMA_ENG;');
eval(html.slice(start, end));
const E = DOMA_ENG;

/* UI wiring */
check('fin drawer button', html.includes('id="drawerFin"'));
check('fin modal', html.includes('id="finModal"'));
check('fin UI uses DOMA_FIN.uiModel', html.includes('DOMA_FIN.uiModel'));
check('fin UI uses DOMA_FIN.scenarios', html.includes('DOMA_FIN.scenarios'));
check('builder template select', html.includes('id="pbTemplate"'));
check('builder products input', html.includes('id="pbProducts"'));

/* UI model matches engine exactly (mandatory V44 numbers via UI fields) */
const base = { sellingPrice: 25, productCost: 5, landedCost: 0, shippingCost: 4,
  marketplaceFeePct: 5, fixedExpenses: 1200, orders: 30, advertisingSpend: 400 };
const m = DOMA_FIN.uiModel(base);
const direct = DOMA_FIN.compute({ sellingPrice: 25, landedCost: 5, shippingCost: 4,
  marketplaceFeePct: 5, fixedExpenses: 1200, orders: 30, advertisingSpend: 400 });
check('ui net matches engine', m.result.ok && near(m.result.netProfit, direct.netProfit));
check('ui scenario A net -1157.50', near(m.result.netProfit, -1157.50));
check('ui fee 1.25 contribution 14.75',
  near(m.result.marketplaceFee, 1.25) && near(m.result.contributionPerOrder, 14.75));
check('gross vs contribution distinct',
  near(m.result.grossMarginPerOrder, 20) && m.result.grossMarginPerOrder !== m.result.contributionPerOrder);
check('operating result exposed', near(m.operatingResult, 42.50));
check('break-even ad limit', near(m.breakEvenAdLimit, 30 * 14.75 - 1200));
check('cash flow net = net profit', near(m.result.cashFlow.net, m.result.netProfit));
check('tax missing reported, not assumed',
  m.missingInputs.some(x => x.includes('taxPct')) &&
  m.excludedCosts.some(x => x.includes('tax')));
check('explicit tax applied', near(
  DOMA_FIN.uiModel(Object.assign({}, base, { taxPct: 10 })).result.taxPerOrder, 2.5));
check('CAC derives ad spend', near(
  DOMA_FIN.uiModel({ sellingPrice: 25, productCost: 5, shippingCost: 4,
    orders: 10, cac: 3 }).result.contributionAfterAdvertising,
  10 * 16 - 30));
check('fx only with explicit rate',
  DOMA_FIN.uiModel(Object.assign({}, base, { fxTo: 'KWD' })).conversion === null &&
  DOMA_FIN.uiModel(Object.assign({}, base, { fxTo: 'KWD' })).missingInputs
    .some(x => x.includes('fxRate')));
check('fx explicit converts', near(
  DOMA_FIN.uiModel(Object.assign({}, base, { fxTo: 'KWD', fxRate: 0.31 }))
    .conversion.result, -1157.50 * 0.31));
const scen = DOMA_FIN.scenarios(base);
check('3 scenarios', scen.length === 3 && scen[1].name === 'base');
check('scenario base matches ui', near(scen[1].netProfit, m.result.netProfit));
check('pessimistic worse than base', scen[0].netProfit < scen[1].netProfit);
check('optimistic better than base', scen[2].netProfit > scen[1].netProfit);
check('missing required reported',
  DOMA_FIN.uiModel({}).result.ok === false);

/* Business catalog template */
const ws = E.emptyWorkspace();
const r = E.builderCreateProject(ws, { name: 'متجر العطور',
  description: 'عايز صفحة هبوط وكتالوج منتجات لبيزنس عطور',
  products: [{ name: 'عطر أ', price: 19.5, currency: 'KWD', description: 'وصف' }] });
check('catalog family detected', E.detectTemplateFamily(r.project, r.spec) === 'business-catalog');
E.approveSpec(ws, r.project.id, {});
const arts = E.generateProjectFiles(ws, r.project.id);
check('catalog files generated', arts.length === 7 &&
  arts.some(x => x.path === 'products.json'));
const app = arts.find(x => x.path === 'app.js').content;
check('user product seeded, price user-entered', app.includes('عطر أ') && app.includes('19.5'));
check('template labelled deterministic',
  arts.find(x => x.path === 'README.md').content.includes('deterministic template'));
const t = E.runGeneratedTests(ws, r.project.id);
check('catalog logic tests pass', t.passed === t.total && t.total >= 8);
check('preview sandbox opaque', E.PREVIEW_SANDBOX === 'allow-scripts' &&
  !E.PREVIEW_SANDBOX.includes('allow-same-origin'));
const doc = E.previewDocument(ws, r.project.id);
check('preview CSP no network', doc.includes("connect-src 'none'"));
const zip = E.zipStore(arts.map(x => ({ path: x.path, content: x.content })));
check('zip magic', zip[0] === 0x50 && zip[1] === 0x4b);
fs.writeFileSync('/tmp/doma-v52-catalog.zip', Buffer.from(zip));

/* empty catalog: no invented products/prices */
const ws2 = E.emptyWorkspace();
const r2 = E.builderCreateProject(ws2, { name: 'Shop',
  description: 'business landing page with product catalog',
  template_family: 'business-catalog' });
E.approveSpec(ws2, r2.project.id, {});
const arts2 = E.generateProjectFiles(ws2, r2.project.id);
check('empty seed no invented products',
  arts2.find(x => x.path === 'products.json').content.trim() === '[]');
check('empty state present',
  arts2.find(x => x.path === 'index.html').content.includes('No products yet'));
check('invalid product price rejected', throws(() =>
  E.builderCreateProject(E.emptyWorkspace(), { name: 'x', description: 'catalog',
    products: [{ name: 'y', price: -3 }] })));
check('unknown template rejected', throws(() =>
  E.builderCreateProject(E.emptyWorkspace(), { name: 'x', description: 'y',
    template_family: 'nope' })));
/* isolation + task template still works */
const ws3 = E.emptyWorkspace();
const rt = E.builderCreateProject(ws3, { name: 'مهامي',
  description: 'تطبيق ويب لإدارة المهام إضافة وتعديل وحذف' });
check('task family preserved', E.detectTemplateFamily(rt.project, rt.spec) === 'task-app');
E.approveSpec(ws3, rt.project.id, {});
E.generateProjectFiles(ws3, rt.project.id);
const tt = E.runGeneratedTests(ws3, rt.project.id);
check('task tests still pass', tt.passed === tt.total);
check('project isolation', E.projectArtifacts(ws, rt.project.id).length === 0);
check('SW v45', fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').includes('doma-v52'));
console.log(fail ? fail + ' FAIL' : 'ALL PASS');
process.exit(fail ? 1 : 0);

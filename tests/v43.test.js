/* DOMA V43 Project Builder tests. Local/real generated-logic execution only;
   cloud execution stays BLOCKED, no device test is claimed. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
let fail = 0;
function check(name, cond) { console.log((cond ? 'PASS' : 'FAIL'), name); if (!cond) fail++; }
function throws(fn) { try { fn(); return false; } catch (e) { return true; } }

const start = html.indexOf('var DOMA_ENG=(function(){');
const end = html.indexOf('if(typeof window!=="undefined")window.DOMA_ENG=DOMA_ENG;');
check('engineering core present', start > 0 && end > start);
eval(html.slice(start, end));
const E = DOMA_ENG;

/* UI integration (static wiring evidence; not a device test) */
check('builder UI drawer button present', html.includes('id="drawerBuilder"'));
check('builder modal present', html.includes('id="builderModal"'));
check('builder UI connected to DOMA_ENG', html.includes('E.builderCreateProject'));
check('preview sandbox has no allow-same-origin',
  E.PREVIEW_SANDBOX === 'allow-scripts' && !html.includes('allow-same-origin'));

/* End-to-end: natural language -> spec -> approve -> plan -> files -> tests */
const ws = E.emptyWorkspace();
const r = E.builderCreateProject(ws, { name: 'تطبيق مهامي',
  description: 'عايز تطبيق ويب لإدارة المهام فيه قائمة مهام وإضافة وتعديل وحذف وإكمال',
  platforms: ['web'] });
check('arabic project created with spec', !!r.project.id && !!r.spec.summary);
check('spec not auto-approved', r.spec.approved === false);
check('generate before approval refused',
  throws(() => E.generateProjectFiles(ws, r.project.id)));
const approved = E.approveSpec(ws, r.project.id, { summary: 'تطبيق مهام معتمد' });
check('spec approval + plan tasks', approved.spec.approved && approved.tasks.length >= 5);
check('workflow stages honest after planning',
  E.stageMap(ws, r.project.id).Planning.status === 'Completed' &&
  E.stageMap(ws, r.project.id)['File Generation'].status === 'Pending');
check('stage Completed needs evidence',
  throws(() => E.setStage(ws, r.project.id, 'Delivery', 'Completed', '')));
const arts = E.generateProjectFiles(ws, r.project.id);
check('real files generated', arts.length === 6 &&
  arts.every(a => a.content.length > 50));
check('artifact manifest complete', E.artifactManifest(ws, r.project.id).length === 6);
check('README + manifest + report present',
  ['README.md','manifest.json','PROJECT-REPORT.md'].every(p =>
    arts.some(a => a.path === p)));
const summary = E.runGeneratedTests(ws, r.project.id);
check('generated app local tests all pass', summary.passed === summary.total && summary.total >= 8);
check('test kind labelled LOCAL', summary.kind === 'LOCAL');
check('tests stage completed with evidence',
  E.stageMap(ws, r.project.id).Tests.status === 'Completed');

/* ZIP export: real archive bytes */
const zip = E.zipStore(arts.map(a => ({ path: a.path, content: a.content })));
check('zip magic PK', zip[0] === 0x50 && zip[1] === 0x4b);
fs.writeFileSync('/tmp/doma-v55-proof.zip', Buffer.from(zip));
check('zip written for external unzip verification', zip.length > 1000);
check('zip rejects traversal path',
  throws(() => E.zipStore([{ path: '../evil.js', content: 'x' }])));
check('artifact rejects secret path',
  throws(() => E.createArtifact({ project_id: r.project.id, path: '.env', content: 'x' })));

/* Preview isolation */
const doc = E.previewDocument(ws, r.project.id);
check('preview has restrictive CSP', doc.includes("default-src 'none'") &&
  doc.includes("connect-src 'none'"));
check('preview inlines generated app', doc.includes('createStore'));

/* Multi-project isolation + English input */
const r2 = E.builderCreateProject(ws, { name: 'Shop',
  description: 'Build an ecommerce platform with products and orders for customers',
  category: 'ecommerce' });
check('english project category', r2.project.project_type === 'ecommerce');
check('project isolation artifacts',
  E.projectArtifacts(ws, r2.project.id).length === 0 &&
  E.projectArtifacts(ws, r.project.id).length === 6);
check('invalid input rejected',
  throws(() => E.builderCreateProject(ws, { name: '', description: 'x' })) &&
  throws(() => E.builderCreateProject(ws, { name: 'x', description: '' })));

/* Persistence / recovery / checkpoint */
const mem = { _d: {}, getItem(k) { return this._d[k] || null; },
  setItem(k, v) { this._d[k] = v; } };
const chk = E.builderCheckpoint(ws, r.project.id, 'after-tests');
check('checkpoint captures stage + artifacts',
  chk.project_state.artifacts.length === 6 && !!chk.project_state.stages);
E.saveWorkspace(ws, mem);
const restored = E.loadWorkspace(mem);
check('recovery after refresh restores projects/artifacts',
  restored.projects.length === 2 &&
  E.projectArtifacts(restored, r.project.id).length === 6 &&
  restored.specs[r.project.id].approved === true);
check('orphan artifact workspace rejected', throws(() => {
  const bad = E.emptyWorkspace();
  bad.artifacts.push({ id: 'a', project_id: 'ghost', path: 'x.js', content: '' });
  E.validateWorkspace(bad); }));

/* Agents / execution honesty / cancellation / retry */
check('agent contracts honest active flags',
  E.AGENT_CONTRACTS.some(a => a.id === 'backend-engineer' && !a.active) &&
  E.AGENT_CONTRACTS.some(a => a.id === 'test-engineer' && a.active));
check('execution providers labelled',
  E.executionProviders().some(p => p.kind === 'REAL' && !p.available) &&
  E.executionProviders().some(p => p.kind === 'SIMULATED') &&
  E.executionProviders().some(p => p.kind === 'LOCAL' && p.available));
check('cloud still BLOCKED', E.cloudExecutionStatus().status === 'BLOCKED');

(async () => {
  let denied = false;
  try { await E.runAgent('file-generator',
    { project: r.project, spec: r.spec }, { permissions: [] }); }
  catch (e) { denied = /permission denied/.test(e.message); }
  check('agent permission denial enforced', denied);
  const gen = await E.runAgent('file-generator',
    { project: r.project, spec: r.spec }, { permissions: ['write-artifacts'] });
  check('file-generator agent real run', gen.ok && gen.files.length === 6);
  let cancelled = false;
  try { await E.runWithCancellation(() => 1, { cancelled: true }); }
  catch (e) { cancelled = /cancelled/.test(e.message); }
  check('execution cancellation works', cancelled);
  let attempts = 0;
  const recovered = await E.retryWithBackoff(() => {
    attempts++; if (attempts < 3) { const e = new Error('down'); e.status = 503; throw e; }
    return 'ok'; }, { maxAttempts: 3, baseMs: 1, sleep: () => Promise.resolve() });
  check('retry recovers within limit', recovered === 'ok' && attempts === 3);
  check('SW v44', fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').includes('doma-v55'));
  console.log(fail ? ('FAILURES: ' + fail) : 'ALL V43 TESTS PASSED');
  process.exit(fail ? 1 : 0);
})();

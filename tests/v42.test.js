/* DOMA V42 engineering-core tests. node tests/v42.test.js
   Code-level + simulated provider drills only. No real device, no paid
   provider, no cloud sandbox is claimed by these tests. */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
let fail = 0;
function check(name, cond) {
  console.log((cond ? 'PASS' : 'FAIL'), name);
  if (!cond) fail++;
}
function throws(fn) { try { fn(); return false; } catch (e) { return true; } }

/* Extract the real DOMA_ENG module from the shipped page. */
const start = html.indexOf('var DOMA_ENG=(function(){');
const end = html.indexOf('if(typeof window!=="undefined")window.DOMA_ENG=DOMA_ENG;');
check('engineering core present in index.html', start > 0 && end > start);
eval(html.slice(start, end));
const E = DOMA_ENG;

/* --- B1 data model --- */
const p1 = E.createProject({ name: 'منصة متاجر', project_type: 'ecommerce' });
const p2 = E.createProject({ name: 'لعبة', project_type: 'game-2d' });
check('project ids unique/stable shape', p1.id !== p2.id && !!p1.created_at);
check('invalid project rejected', throws(() => E.createProject({})));
check('invalid project type rejected',
  throws(() => E.createProject({ name: 'x', project_type: 'nope' })));
const t1 = E.createTask({ project_id: p1.id, title: 'هيكل', acceptance_criteria: ['يعمل'] });
check('task defaults Pending/normal', t1.status === 'Pending' && t1.priority === 'normal');
check('invalid task status rejected',
  throws(() => E.createTask({ project_id: p1.id, title: 'x', status: 'Done-ish' })));
check('complete without evidence rejected', throws(() => E.completeTask(t1, null)));
check('complete with empty criteria rejected',
  throws(() => E.completeTask(t1, { summary: 'ok', criteria_met: [] })));
E.completeTask(t1, { summary: 'اتعمل', criteria_met: ['يعمل'], tests: ['t'] });
check('complete with evidence works', t1.status === 'Completed' && !!t1.result);
const mile = E.createMilestone({ project_id: p1.id, title: 'MVP' });
const dec = E.createDecision({ project_id: p1.id, decision: 'ويب أولًا', reason: 'أسرع' });
const chk = E.createCheckpoint({ project_id: p1.id, checkpoint_name: 'بداية',
  completed_tasks: [t1.id], pending_tasks: [], next_action: 'التالي' });
check('milestone/decision/checkpoint created', !!(mile.id && dec.id && chk.id && chk.timestamp));

/* --- workspace isolation + recovery --- */
const ws = E.emptyWorkspace();
ws.projects.push(p1, p2); ws.tasks.push(t1,
  E.createTask({ project_id: p2.id, title: 'مهمة لعبة' }));
ws.milestones.push(mile); ws.decisions.push(dec); ws.checkpoints.push(chk);
const mem = { _v: null, getItem() { return this._v; }, setItem(k, v) { this._v = v; } };
E.saveWorkspace(ws, mem);
const loaded = E.loadWorkspace(mem);
check('workspace save/load recovery', loaded.projects.length === 2 && loaded.tasks.length === 2);
const bundle = E.projectBundle(loaded, p1.id);
check('project isolation: bundle has only own tasks',
  bundle.tasks.length === 1 && bundle.tasks[0].project_id === p1.id);
check('unknown project bundle null', E.projectBundle(loaded, 'nope') === null);
check('orphan task workspace rejected', throws(() =>
  E.validateWorkspace({ projects: [p1], tasks: [{ id: 'x', project_id: 'ghost' }] })));
check('corrupt storage recovers empty',
  E.loadWorkspace({ getItem: () => '{broken' }).projects.length === 0);

/* --- B2 intake --- */
const spec = E.intake('عايز أعمل منصة إلكترونية عالمية فيها متاجر وعلامات تجارية من دول مختلفة، حسابات تجار وعملاء، منتجات وطلبات ولوحة تحكم، وتكون قابلة لإضافة تجربة VR مستقبلًا.');
check('intake category ecommerce', spec.category === 'ecommerce');
check('intake roles merchant+customer+admin',
  ['تاجر', 'عميل', 'مدير نظام'].every(r => spec.user_roles.includes(r)));
check('intake features products/orders/VR',
  spec.core_features.includes('منتجات') && spec.core_features.includes('طلبات') &&
  spec.core_features.some(f => /VR/.test(f)));
check('intake separates assumptions from confirmed',
  Array.isArray(spec.assumptions) && Array.isArray(spec.confirmed_requirements) &&
  spec.missing_critical_decisions.length > 0);
check('spec validates', E.validateSpec(spec) === true);
check('empty intake rejected', throws(() => E.intake('  ')));
const spec2 = E.intake('أنشئ لي مشروع ويب صغير لإدارة المهام، يحتوي على صفحة رئيسية وقائمة مهام وإضافة وتعديل وحذف المهام.');
check('task-app intake features', ['قائمة مهام', 'إضافة مهمة', 'تعديل', 'حذف']
  .every(f => spec2.core_features.includes(f)));

/* --- B4 planner --- */
const plan = E.planProject(p1, spec);
check('planner tasks have deps chain + criteria + tests',
  plan.tasks.length >= 5 && plan.tasks[1].dependencies[0] === plan.tasks[0].id &&
  plan.tasks.every(t => t.acceptance_criteria.length && t.required_tests.length));
check('planner milestones created', plan.milestones.length === spec.milestones.length);

/* --- B3 repository intelligence on the real DOMA repo file list --- */
function walk(dir, base, out) {
  for (const name of fs.readdirSync(dir)) {
    if (name === 'release' || name === 'node_modules') continue;
    const full = path.join(dir, name), rel = base ? base + '/' + name : name;
    if (fs.statSync(full).isDirectory()) walk(full, rel, out); else out.push(rel);
  }
  return out;
}
const repoFiles = walk(ROOT, '', []);
const repo = E.analyzeRepository(repoFiles);
check('repo analysis real file count', repo.file_count === repoFiles.length && repo.file_count > 20);
check('repo analysis finds entry + tests + PWA',
  repo.entry_points.includes('index.html') && repo.test_scripts.length >= 7 &&
  repo.frameworks.includes('PWA'));
check('repo analysis flags sensitive names',
  E.analyzeRepository(['index.html', '.env', 'config/secret.key']).sensitive_files.length === 2);
check('repo analysis empty rejected', throws(() => E.analyzeRepository([])));

/* --- Agent foundation --- */
check('two real agents registered', !!E.agents.planner && !!E.agents['repo-analyzer']);
check('agent result validation', throws(() => E.validateAgentResult({}, { ok: true })));

(async () => {
  const denied = await E.runAgent('planner', { description: 'موقع' }, { permissions: [] })
    .then(() => false).catch(() => true);
  check('agent permission boundary enforced', denied);
  const planned = await E.runAgent('planner',
    { name: 'مهام', description: 'مشروع ويب لإدارة المهام فيه قائمة مهام وإضافة وتعديل وحذف' },
    { permissions: ['read-spec', 'write-plan'] });
  check('planner agent real run', planned.ok && planned.tasks.length >= 5 && planned.log.length === 1);
  const analyzed = await E.runAgent('repo-analyzer', { files: repoFiles },
    { permissions: ['read-repo-list'] });
  check('repo-analyzer agent real run', analyzed.ok && analyzed.report.file_count > 20);

  /* --- Execution architecture honesty --- */
  const cloud = E.cloudExecutionStatus();
  check('cloud execution honestly BLOCKED', cloud.available === false && cloud.status === 'BLOCKED');
  const adapter = E.testExecutionAdapter();
  const sim = await adapter.run({ command: 'npm test' });
  check('test adapter simulated only', adapter.real === false && sim.simulated === true);
  check('execution planes documented',
    ['control', 'execution', 'storage', 'browser_testing', 'model_gateway']
      .every(k => !!E.EXECUTION_PLANES[k]));
  check('self-improvement cycle has approval gate',
    E.SELF_IMPROVEMENT_CYCLE.includes('APPROVAL IF REQUIRED'));

  /* --- A1 provider failure drills (simulated, declared) --- */
  const cases = [
    [{ status: 429 }, 'rate-limit'], [{ status: 500 }, 'provider-down'],
    [{ status: 502 }, 'provider-down'], [{ status: 503 }, 'provider-down'],
    [new Error('timeout'), 'timeout'], [new Error('Unexpected token in JSON'), 'bad-response'],
    [new Error('empty response'), 'empty'], [new Error('Failed to fetch'), 'offline']];
  for (const [err, kind] of cases) {
    const c = E.classifyProviderError(err);
    check('drill classify ' + kind, c.kind === kind && !!c.ar && !!c.en);
  }
  let tries = 0;
  const recovered = await E.retryWithBackoff(() => {
    tries++; if (tries < 3) throw { status: 503 }; return 'ok';
  }, { baseMs: 1, sleep: () => Promise.resolve() });
  check('retry recovers after 503s', recovered === 'ok' && tries === 3);
  let tries2 = 0;
  const capped = await E.retryWithBackoff(() => { tries2++; throw { status: 429 }; },
    { baseMs: 1, maxAttempts: 3, sleep: () => Promise.resolve() })
    .then(() => false).catch(() => true);
  check('retry capped, no infinite loop, no fake success', capped && tries2 === 3);
  let tries3 = 0;
  await E.retryWithBackoff(() => { tries3++; throw new Error('Failed to fetch'); },
    { sleep: () => Promise.resolve() }).catch(() => {});
  check('offline not retried blindly', tries3 === 1);

  /* --- A2 large conversation render performance (synthetic) --- */
  eval(html.match(/function esc\(s\)\{[\s\S]*?\n\}/)[0]);
  global.t = () => ({ run: 'Run' });
  eval(html.match(/function highlightCode\(code\)\{[\s\S]*?\n\}/)[0]);
  eval(html.match(/function renderMath\(tex,block\)\{[\s\S]*?\n\}/)[0]);
  eval(html.match(/function mdInline\(s\)\{[\s\S]*?\n\}/)[0]);
  eval(html.match(/function renderMarkdown\(text\)\{[\s\S]*?\n\}/)[0]);
  const msgs = [];
  for (let i = 0; i < 500; i++)
    msgs.push('## رسالة ' + i + '\nنص عربي مختلط English **bold** و $x^2$ ورابط https://example.com/' + i +
      '\n- عنصر\n```js\nconst a=' + i + ';\n```');
  const t0 = Date.now();
  let outLen = 0;
  for (const m of msgs) outLen += renderMarkdown(m).length;
  const ms = Date.now() - t0;
  console.log('PERF renderMarkdown 500 mixed msgs:', ms, 'ms, output', outLen, 'chars');
  check('500-msg markdown render completes <5s', ms < 5000 && outLen > 100000);
  check('markdown escapes injected html',
    !renderMarkdown('<script>alert(1)</script>').includes('<script>'));

  /* --- A4 security regression anchors still present --- */
  check('safeHttpUrl present', html.includes('function safeHttpUrl'));
  check('pdf worker SRI present', /PDF_WORKER_SRI="sha384-/.test(html));
  check('zipGuard present', html.includes('function zipGuard'));
  check('no service-role key in client', !/service[_-]?role/i.test(html.replace(/no service-role[^\n]*/gi, '')));
  check('eng core has no secrets/owner data',
    !/(sk-[A-Za-z0-9]{10,}|ghp_[A-Za-z0-9]{10,})/.test(html.slice(start, end)));
  check('SW v44', fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').includes('doma-v56'));

  console.log(fail ? ('FAILURES: ' + fail) : 'ALL V42 TESTS PASSED');
  process.exit(fail ? 1 : 0);
})();

/* DOMA V40 hardening regression tests. node tests/v40.test.js
   Code-level only: A automated. Device tests remain NOT TESTED. */
const fs = require('fs'), path = require('path'), os = require('os'),
      crypto = require('crypto'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
let fail = 0;
function check(name, cond, extra) {
  console.log((cond ? 'PASS' : 'FAIL'), name, extra || '');
  if (!cond) fail++;
}
/* --- SSRF alternate encodings --- */
eval(html.match(/function isSafePublicUrl\(u\)\{[\s\S]*?\n\}/)[0]);
for (const u of ['https://2130706433/', 'https://0x7f000001/',
  'https://0177.0.0.1/', 'https://127.1/', 'https://localhost./',
  'https://foo.localhost/', 'https://[::ffff:7f00:1]/',
  'https://169.254.169.254/latest/meta-data/', 'https://10.0.0.5/',
  'https://[fe80::1]/', 'javascript:alert(1)'])
  check('SSRF blocks ' + u, isSafePublicUrl(u) === false);
for (const u of ['https://example.com/page', 'https://8.8.8.8/',
  'https://sub.domain.co.uk/x?y=1'])
  check('SSRF allows ' + u, isSafePublicUrl(u) === true);
/* --- XSS regression (markdown escapes before formatting) --- */
global.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g,
  c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
global.t = () => ({ run: 'Run' });
eval(html.match(/function highlightCode[\s\S]*?\n\}\nfunction renderMath/)[0]
  .replace(/\nfunction renderMath$/, ''));
eval(html.match(/function renderMath[\s\S]*?\n\}\nfunction mdInline/)[0]
  .replace(/\nfunction mdInline$/, ''));
eval(html.match(/function mdInline[\s\S]*?\n\}\nfunction renderMarkdown/)[0]
  .replace(/\nfunction renderMarkdown$/, ''));
eval(html.match(/function renderMarkdown[\s\S]*?\n\}\n<\/script>/)[0]
  .replace(/\n<\/script>$/, ''));
const x1 = renderMarkdown('<img src=x onerror=alert(1)>');
check('XSS img onerror escaped', !x1.includes('<img') && x1.includes('&lt;img'));
const x2 = renderMarkdown('[click](javascript:alert(1))');
check('XSS javascript link not linked', !x2.includes('href="javascript:'));
const x3 = renderMarkdown('[ok](https://example.com)');
check('https link noopener noreferrer',
  x3.includes('rel="noopener noreferrer"'));
const x4 = renderMarkdown('```html\n<script>alert(1)</script>\n```');
check('code block script escaped, iframe sandboxed',
  !x4.includes('<script>alert') && x4.includes('sandbox="allow-scripts"'));
/* --- CDN SRI pinned --- */
check('CDN SRI map present with 5 pinned libs + pdf worker (V41)',
  (html.match(/"sha384-[A-Za-z0-9+/]/g) || []).length === 6);
check('tesseract pinned exact 5.1.1',
  html.includes('tesseract.js@5.1.1') && !html.includes('tesseract.js@5/'));
check('CDN loader retries after failure',
  html.includes('delete docLibs[src]'));
/* --- file limits --- */
check('attachment batch cap', html.includes('MAX_ATTACH_FILES=10'));
check('pptx zip-bomb guard', html.includes('uncompressedSize>5000000'));
/* --- service worker allowlist --- */
check('SW v44', sw.includes("doma-v45"));
check('SW caches shell allowlist only',
  sw.includes('isShell(url)') && sw.includes('self.registration.scope'));
check('SW never caches cross-origin',
  sw.includes('url.origin !== self.location.origin'));
/* --- artifact-only release --- */
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'doma-release-'));
execFileSync('node', [path.join(ROOT, 'tools/build-release.js'), out],
  { stdio: 'pipe' });
function walk(d, b) {
  return fs.readdirSync(d, { withFileTypes: true }).flatMap(e =>
    e.isDirectory() ? walk(path.join(d, e.name), b + e.name + '/')
                    : [b + e.name]);
}
const present = walk(out, '');
check('release has required runtime files',
  ['index.html', 'sw.js', 'assets/manifest.webmanifest',
   'download.html', 'DOMA.apk.b64', 'THIRD_PARTY_NOTICES.md',
   'release-manifest.json'].every(f => present.includes(f)));
check('release excludes tests/docs/supabase/maps/secrets',
  !present.some(p => /(^|\/)tests\//.test(p) || /(^|\/)supabase\//.test(p) ||
    /\.map$/.test(p) || /\.env/.test(p) ||
    (/\.md$/.test(p) && p !== 'THIRD_PARTY_NOTICES.md')));
const man = JSON.parse(fs.readFileSync(path.join(out, 'release-manifest.json'), 'utf8'));
check('release manifest SW matches', man.serviceWorker === 'doma-v45');
check('release manifest hashes verify', man.files.every(f =>
  crypto.createHash('sha256')
    .update(fs.readFileSync(path.join(out, f.path))).digest('hex') === f.sha256));
const out2 = fs.mkdtempSync(path.join(os.tmpdir(), 'doma-release2-'));
execFileSync('node', [path.join(ROOT, 'tools/build-release.js'), out2],
  { stdio: 'pipe' });
check('release build reproducible (identical manifest)',
  fs.readFileSync(path.join(out, 'release-manifest.json'), 'utf8') ===
  fs.readFileSync(path.join(out2, 'release-manifest.json'), 'utf8'));
console.log(fail ? fail + ' FAIL' : 'ALL PASS');
process.exit(fail ? 1 : 0);

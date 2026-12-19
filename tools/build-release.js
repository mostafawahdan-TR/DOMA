#!/usr/bin/env node
/* DOMA artifact-only release builder (V40, PREPARED ONLY).
   Builds an isolated release directory containing ONLY approved
   production assets, plus a reproducible manifest with SHA-256 hashes.
   It does NOT deploy anything and does not change the live Pages
   workflow. Usage: node tools/build-release.js [outputDir]            */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..');
const OUT = path.resolve(process.argv[2] || path.join(ROOT, 'release'));
/* Approved production assets. Anything not listed never enters a release. */
const ALLOW = [
  'index.html', 'sw.js', 'download.html', 'DOMA.apk.b64',
  'assets/manifest.webmanifest', 'assets/icon.svg',
  'assets/icon-72.png', 'assets/icon-96.png', 'assets/icon-128.png',
  'assets/icon-144.png', 'assets/icon-152.png', 'assets/icon-180.png',
  'assets/icon-192.png', 'assets/icon-384.png', 'assets/icon-512.png',
  'assets/icon-maskable-192.png', 'assets/icon-maskable-512.png',
];
const REQUIRED = ['index.html', 'sw.js', 'assets/manifest.webmanifest'];
const FORBIDDEN = [/\.map$/, /(^|\/)tests\//, /(^|\/)supabase\//, /\.md$/,
  /(^|\/)\.github\//, /\.env/, /secret/i, /credential/i];
function fail(m) { console.error('RELEASE BUILD FAILED: ' + m); process.exit(1); }
fs.rmSync(OUT, { recursive: true, force: true });
const entries = [];
for (const rel of ALLOW) {
  if (FORBIDDEN.some(rx => rx.test(rel))) fail('allowlist contains forbidden ' + rel);
  const src = path.join(ROOT, rel);
  if (!fs.existsSync(src)) {
    if (REQUIRED.includes(rel)) fail('required runtime file missing: ' + rel);
    continue;
  }
  const buf = fs.readFileSync(src);
  const dest = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, buf);
  entries.push({ path: rel, bytes: buf.length,
    sha256: crypto.createHash('sha256').update(buf).digest('hex') });
}
/* Third-party notices ship with the artifact (licenses require them). */
const notices = fs.readFileSync(path.join(__dirname, 'THIRD_PARTY_NOTICES.md'));
fs.writeFileSync(path.join(OUT, 'THIRD_PARTY_NOTICES.md'), notices);
entries.push({ path: 'THIRD_PARTY_NOTICES.md', bytes: notices.length,
  sha256: crypto.createHash('sha256').update(notices).digest('hex') });
entries.sort((a, b) => a.path.localeCompare(b.path));
const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
const manifest = {
  product: 'DOMA',
  serviceWorker: (sw.match(/doma-v\d+/) || ['unknown'])[0],
  builtFrom: 'artifact-only allowlist (tools/build-release.js)',
  files: entries,
};
fs.writeFileSync(path.join(OUT, 'release-manifest.json'),
  JSON.stringify(manifest, null, 2) + '\n');
/* Verify: nothing forbidden slipped in, required files present. */
function walk(d, base) {
  return fs.readdirSync(d, { withFileTypes: true }).flatMap(e =>
    e.isDirectory() ? walk(path.join(d, e.name), base + e.name + '/')
                    : [base + e.name]);
}
const present = walk(OUT, '');
for (const p of present)
  if (p !== 'THIRD_PARTY_NOTICES.md' && FORBIDDEN.some(rx => rx.test(p)))
    fail('forbidden file in release: ' + p);
for (const r of REQUIRED) if (!present.includes(r)) fail('missing ' + r);
console.log('Release built at ' + OUT + ' — ' + present.length +
  ' files, SW ' + manifest.serviceWorker);
present.forEach(p => console.log('  ' + p));

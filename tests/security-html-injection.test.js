/* Preview HTML-injection regression tests.
 * Run with: node tests/security-html-injection.test.js
 * Exercises the actual markdown-rendering helpers extracted from preview/index.html.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'preview', 'index.html'), 'utf8');

let pass = 0, fail = 0;
function check(name, condition) {
  if (condition) pass++;
  else { fail++; console.error('FAIL:', name); }
}
function extractFunction(name) {
  const re = new RegExp('function ' + name + '\\s*\\([^)]*\\)\\s*\\{[\\s\\S]*?\\n\\}');
  const match = html.match(re);
  if (!match) throw new Error('Missing function: ' + name);
  return match[0];
}

const sandbox = { t: () => ({ run: 'Run' }) };
vm.createContext(sandbox);
vm.runInContext([
  extractFunction('esc'),
  extractFunction('renderMath'),
  extractFunction('mdInline'),
  extractFunction('highlightCode'),
  extractFunction('renderMarkdown')
].join('\n'), sandbox);

const payloads = [
  '<img src=x onerror=alert(1)>',
  '<svg onload=alert(1)>',
  '</p><script>alert(1)</script>',
  '<iframe srcdoc="<script>alert(1)</script>"></iframe>'
];
for (const payload of payloads) {
  const rendered = sandbox.renderMarkdown(payload);
  check('raw HTML payload is escaped: ' + payload.slice(0, 24),
    !rendered.includes('<img') && !rendered.includes('<svg') &&
    !rendered.includes('<script') && !rendered.includes('<iframe'));
  check('escaped payload remains visible as text',
    rendered.includes('&lt;'));
}

const fenced = sandbox.renderMarkdown('```html\n<img src=x onerror=alert(1)>\n```');
check('HTML code fence escapes executable markup',
  !fenced.includes('<img') && fenced.includes('&lt;img'));
check('runnable code preview is sandboxed without same-origin',
  /<iframe sandbox="allow-scripts"/.test(fenced) &&
  !/<iframe[^>]*allow-same-origin/i.test(fenced));

const javascriptLink = sandbox.renderMarkdown('[click](javascript:alert(1))');
check('javascript URL is not emitted as an href',
  !/href="javascript:/i.test(javascriptLink));

const hostileHttpsLink = sandbox.renderMarkdown('[click](https://example.test/" onmouseover="alert(1))');
check('quoted URL text cannot break the generated link attribute',
  !/href="https:\/\/example\.test\/"\s+onmouseover=/i.test(hostileHttpsLink));

const mathPayload = sandbox.renderMarkdown('$x^2 + <img src=x onerror=alert(1)>$');
check('math input cannot inject an HTML element',
  !mathPayload.includes('<img') && mathPayload.includes('&lt;img'));

console.log('security-html-injection:', pass, 'PASS /', fail, 'FAIL');
process.exit(fail ? 1 : 0);

/* DOMA V45.1: Enter=newline, Ctrl+Enter/Send button sends, identity
   source of truth. Mobile keyboard itself remains NOT TESTED here. */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
let fail = 0, pass = 0;
function check(n, c) { console.log((c ? 'PASS' : 'FAIL'), n); if (c) pass++; else fail++; }

/* Stubs mirroring real registries/config shapes */
global.KEY_ENGINES = [
  { id: 'gemini', name: 'Google Gemini', defModel: 'gemini-2.5-flash' },
  { id: 'groq', name: 'Groq', defModel: 'llama-3.3-70b-versatile' }
];
let cfgs = {};
global.keyCfg = id => cfgs[id] || {};
global.DOMA_SEARCH_PROVIDERS = [
  { id: 'wikipedia-ar', configured: true },
  { id: 'google-news-rss-via-rss2json', configured: true },
  { id: 'brave-search', configured: false }
];
global.DOMA_TOOLS = { news: {}, webSearch: {}, currency: {} };
const a = html.indexOf('/*V45.1-START*/'), b = html.indexOf('/*V45.1-END*/');
check('identity block present', a > 0 && b > a);
eval(html.slice(a, b));

/* Composer keys */
check('Enter is newline', composerKeyAction({ key: 'Enter' }) === 'newline');
check('Shift+Enter is newline', composerKeyAction({ key: 'Enter', shiftKey: true }) === 'newline');
check('Ctrl+Enter sends', composerKeyAction({ key: 'Enter', ctrlKey: true }) === 'send');
check('Cmd+Enter sends', composerKeyAction({ key: 'Enter', metaKey: true }) === 'send');
check('composing Enter ignored', composerKeyAction({ key: 'Enter', ctrlKey: true, isComposing: true }) === null);
check('other keys ignored', composerKeyAction({ key: 'a' }) === null);
const g = createSendGuard(600);
check('send guard first ok', g.tryAcquire(1000) === true);
check('rapid duplicate blocked', g.tryAcquire(1100) === false);
check('later send ok', g.tryAcquire(2000) === true);

/* Static wiring: no Enter-submit handler remains on composer */
check('composer uses composerKeyAction', html.includes('if(composerKeyAction(e)==="send")'));
check('old Enter-send handler gone', !html.includes('e.key==="Enter"&&!e.shiftKey'));
check('send button wired', html.includes('$("sendBtn").addEventListener("click",sendFromComposer)'));
check('send guard wired', html.includes('DOMA_SEND_GUARD.tryAcquire()'));
check('empty does not send and send arrow never starts mic (owner 02:40)',
  html.includes('send arrow never starts the mic')&&
  !html.includes('if(!text&&!attachments.length){ toggleMic(); return; }'));
check('textarea dir=auto preserved', html.includes('<textarea id="input" rows="1" dir="auto"'));
check('hint ar updated', html.includes('Enter لسطر جديد'));
check('hint en updated', html.includes('Enter for a new line'));
check('attachments preserved', html.includes('clearAttachments(); updateSendBtn();'));
check('mic preserved', html.includes('$("micBtn").addEventListener("click",toggleMic)'));
check('multiline preserved (trim ends only)', html.includes('text=(text||"").trim();'));

/* Identity */
const snap = identitySnapshot();
check('product DOMA', snap.product === 'DOMA');
check('version v52 canonical', snap.version === 'v58' && DOMA_VERSION === 'v58');
check('owner named, no legal entity invented',
  snap.owner.nameAr === 'مصطفى وهدان' && snap.legalEntity === null);
check('unknown provider disclosed (no engine yet)',
  snap.activeProvider.known === false && snap.activeProvider.provider === null);
const arUnknown = identityAnswer('أي نموذج بيشغلك؟', true);
check('ar unknown model honest', arUnknown.includes('مش هخمن') && arUnknown.includes('مصطفى وهدان'));
check('ar distinguishes owner vs provider', arUnknown.includes('مختلف عن شركة النموذج'));
DOMA_LAST_ENGINE = { id: 'kilo-auto', at: Date.now() };
const ap = identityActiveProvider();
check('actual free provider reported', ap.known && /Kilo/.test(ap.provider) && ap.model === 'kilo-auto/free');
DOMA_LAST_ENGINE = { id: 'pollinations', at: Date.now() };
check('model not fabricated when unexposed',
  identityActiveProvider().model === null &&
  identityAnswer('what model are you?', false).includes('exact model name is not exposed'));
cfgs = { gemini: { key: 'x', model: 'gemini-custom', enabled: true } };
DOMA_LAST_ENGINE = null;
check('user-key provider+model from config',
  identityActiveProvider().provider === 'Google Gemini' &&
  identityActiveProvider().model === 'gemini-custom');
cfgs = {};
check('search providers from registry',
  snap.searchProviders.configured.includes('wikipedia-ar') &&
  snap.searchProviders.blocked.includes('brave-search'));
check('tools from registry', snap.tools.includes('webSearch'));
const en = identityAnswer('Who developed you and what are your sources?', false);
check('en identity + sources distinction',
  en.includes('Mostafa Wahdan') && en.includes('internal knowledge') &&
  en.includes('live web search') && en.includes('Not every answer'));
const arSrc = identityAnswer('إيه مصدر معلوماتك؟', true);
check('ar sources distinction', arSrc.includes('معرفة النموذج الداخلية') && arSrc.includes('بحث حي'));
check('identity questions detected ar/en',
  isIdentityQuestion('مين طورك؟') && isIdentityQuestion('Who made you?') &&
  isIdentityQuestion('أي نموذج ذكاء اصطناعي بيشغلك؟'));
check('non-identity not hijacked',
  !isIdentityQuestion('إيه مصدر الخبر ده؟') && !isIdentityQuestion('اكتب لي سكربت عن اليابان'));
check('prompt block canonical + no invent',
  identityPromptBlock().includes('IDENTITY (canonical') &&
  identityPromptBlock().includes('Never invent'));
check('baseSystem injects identity', html.includes('identityPromptBlock()'));
check('sendText identity branch', html.includes('isIdentityQuestion(text)'));
check('last engine tracked', html.includes('DOMA_LAST_ENGINE={id:a.id'));
check('SW v52', fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').includes('doma-v58'));
console.log(`\nv451: ${pass} PASS / ${fail} FAIL`);
process.exit(fail ? 1 : 0);

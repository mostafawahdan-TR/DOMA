# DOMA Preview HTML Sink Inventory

- Date: 2027-01-01
- Source: `main:preview/index.html`
- Source blob SHA: `e5a68f314dc1fc56affa123e47f9a2edd14cc05d`
- Source lines: 13102
- Direct `.innerHTML =` assignment lines found by this scan: 105
- Scope: static inventory only; a hit is not automatically exploitable. Every source/value must be traced before severity is assigned.
- Runtime/browser tests: NOT RUN in this report.

## Complete line inventory

| Line | Source excerpt (base64 assets elided) |
|---:|---|
| 2863 | `inner.style.display="none"; inner.innerHTML="";` |
| 2868 | `inner.innerHTML=conv.messages.map(function(msg,idx){` |
| 2899 | `$("empty").innerHTML=mascotHtml()` |
| 2932 | `$("pinnedList").innerHTML=pinned.length?pinned.map(histItemHtml).join("")` |
| 2936 | `$("histList").innerHTML=shown.length?shown.map(histItemHtml).join("")` |
| 2941 | `va.innerHTML="<span>"+esc(showAllHistory?(isAr()?"عرض أقل":"Show less"):"View all")+"</span>"+icon("chev",17);` |
| 2947 | `$("archivedList").innerHTML=archived.map(histItemHtml).join("");` |
| 2952 | `$("bottomNav").innerHTML=CORE_MODES.map(function(id){` |
| 2958 | `$("drawerModes").innerHTML=MODES.map(function(m){` |
| 2963 | `$("drawerShare").innerHTML=icon("share",21)+"<span>"` |
| 2969 | `$("drawerInstall").innerHTML=icon("download",17)+"<span>"+esc(L("احصل على تطبيق DOMA","Get DOMA app"))+"</span>";` |
| 2999 | `$("plusMenu").innerHTML='<div id="plusMain">'+main+'</div><div id="plusMore">'+more+"</div>";` |
| 3012 | `var _cc=currentConv(); if(_cc&&_cc.messages.length){box.innerHTML="";box.classList.remove("show");return;}` |
| 3033 | `box.innerHTML=h;` |
| 3060 | `$("themeBtn").innerHTML=icon(S.theme==="dark"?"sun":"moon",20);` |
| 3061 | `$("drawerSettings").innerHTML=icon("gear",21);` |
| 3066 | `$("drawerQuickSearch").innerHTML=icon("search",19);` |
| 3069 | `$("newChatBtn").innerHTML=icon("edit",24);` |
| 3072 | `$("histToggle").innerHTML=icon("menu",22);` |
| 3074 | `$("shareBtn").innerHTML=icon("share",21);` |
| 3076 | `$("searchBtn").innerHTML=icon("search",21);` |
| 3078 | `$("topNewChat").innerHTML=icon("edit",21);` |
| 3080 | `$("plusBtn").innerHTML=icon("plus",24);` |
| 3082 | `$("voiceConvBtn").innerHTML=icon("ear",21);` |
| 3131 | `box.innerHTML=attachments.map(function(a,i){` |
| 3493 | `btn.innerHTML=icon(busy?"stop":"send",21);` |
| 3550 | `el.innerHTML='<div class="who"><img src="[inline-base64-asset]" alt="">DOMA</div>'` |
| 3557 | `body.innerHTML='<div class="status-line"><span class="spin"></span>'+esc(txt)+"</div>"+(extraHtml\\|\\|"");` |
| 3565 | `body.innerHTML=renderMarkdown(typeof cleanReply==="function"?cleanReply(latest):latest);` |
| 3569 | `html:function(h){body.innerHTML=h;scrollThread(false);},` |
| 3571 | `body.innerHTML='<div class="err-box">'+esc(msg)` |
| 5520 | `el.innerHTML='<div class="body"><div class="err-box">'+(isAr()?"انتهت مهلة الطلب، المحركات ما ردتش. جرّب تاني.":"Request timed out, engines did not respond. Try again.")+' <button type="button" class="retry-btn">'+esc(t().retry)+"</butto...` |
| 5717 | `$("micBtn").innerHTML=icon(recording?"stop":"dictate",21);` |
| 5953 | `$("infoModal").innerHTML="<h2>"+L("شارك DOMA","Share DOMA")+"</h2>"` |
| 5988 | `btn.innerHTML='<span class="spin"></span><span>'+L("جارٍ فتح التثبيت…","Opening install…")+'</span>';` |
| 5993 | `btn.innerHTML=icon("download",22)+"<span>"+installLabel()+"</span>";` |
| 6001 | `if(btn)btn.innerHTML=icon("check",22)` |
| 6151 | `$("installModal").innerHTML=` |
| 6326 | `$("settingsModal").innerHTML="<h2>"+(ar?"تشخيص المحركات — معاينة محلية":"Provider diagnostics — local preview")+"</h2>"` |
| 6481 | `$("settingsModal").innerHTML="<h2>"+(ar?"تشخيص الجهاز":"Device diagnostics")+"</h2>"` |
| 6656 | `el.innerHTML='<div class="account-menu-head"><div><strong>'+esc(name)+'</strong><div class="sub" dir="ltr">'+esc(email)+'</div><small>'+(u?(ar?"مسجل الدخول":"Signed in"):(ar?"غير مسجل الدخول":"Signed out"))+' · '+(ar?"الخطة المجانية":"Fr...` |
| 6773 | `$("settingsModal").innerHTML=` |
| 6874 | `$("infoModal").innerHTML="<h2>"+(ar?"مشروع جديد":"New project")+"</h2>"` |
| 6903 | `$("infoModal").innerHTML="<h2>"+(ar?"إعادة تسمية المحادثة":"Rename conversation")+"</h2>"` |
| 6922 | `$("infoModal").innerHTML="<h2>"+(ar?"الموصلات":"Connectors")+"</h2>"` |
| 7884 | `'  function render(){list.innerHTML="";var items=store.list();',` |
| 8020 | `'  function refreshCats(){var cur=catSel.value;catSel.innerHTML="";',` |
| 8024 | `'  function render(){grid.innerHTML="";',` |
| 8035 | `'      view.onclick=function(){detail.innerHTML="";var dh=document.createElement("h3");dh.textContent=p.name;',` |
| 8793 | `box.innerHTML=h;` |
| 8848 | `var box2=el("pbPreviewBox");box2.innerHTML="";box2.appendChild(f);` |
| 8952 | `box.innerHTML=h;` |
| 8962 | `if(!r.ok){out.innerHTML="<p>"+esc(DOMA_FIN.format(r,a))+"</p>";return;}` |
| 8970 | `out.innerHTML="<pre dir=\"auto\">"+esc(DOMA_FIN.format(r,a))+"</pre>"` |
| 9768 | `box.innerHTML=h;` |
| 9774 | `el("reqList").innerHTML=list.length?list.map(function(r){` |
| 9816 | `el("memResults").innerHTML=r.length?r.map(function(x){` |
| 9827 | `el("memPreview").innerHTML="<pre>"+escH(JSON.stringify(preview.extracted,null,2))+"</pre>"` |
| 9846 | `el("memPreview").innerHTML="<p>"+(a?"اترفض، ما اتحفظش حاجة.":"Rejected, nothing saved.")+"</p>";});` |
| 10267 | `box.innerHTML=h;` |
| 10268 | `function out(txt){el("autoOut").innerHTML='<pre dir="auto" style="white-space:pre-wrap">'+escH(txt)+"</pre>";}` |
| 10479 | `el("foundModal").innerHTML="<h2>🏗 "+(ar?"أساس المنصة — Foundation":"Foundation — أساس المنصة")+"</h2>"` |
| 11051 | `div.innerHTML="<h3>"+(ar?"المظهر واللغة والصوت والشخصية":"Appearance, language, voice & personality")+"</h3>"` |
| 11191 | `account.innerHTML='<strong>'+esc(ar?"الخطة المجانية":"Free plan")+'</strong><div>'+esc(actualName\\|\\| (ar?"زائر":"Guest"))+'</div>'+(email?'<small dir="ltr">'+esc(email)+"</small>":'<small>'+esc(ar?"غير مسجل الدخول":"Signed out")+'</small>');` |
| 11199 | `modal.innerHTML="";shell.appendChild(nav);shell.appendChild(pane);modal.appendChild(shell);` |
| 11543 | `m.innerHTML='<h2>🧩 '+(ar?"المهارات والهندسة":"Skills & Engineering")+'</h2>'` |
| 11555 | `document.getElementById("skillsList").innerHTML=skillsHtml(inp.value);});` |
| 11734 | `var d=document.createElement('div');d.className='doma-fill';d.innerHTML=content[i];sec.appendChild(d);}` |
| 11789 | `if(i==='14'&&!sec.querySelector('.doma-plans')){var d=document.createElement('div');d.innerHTML=plans;sec.appendChild(d);}` |
| 11790 | `if((i==='13'\\|\\|i==='12')&&!sec.querySelector('.doma-policy')){var d2=document.createElement('div');d2.innerHTML=policy;sec.appendChild(d2);}` |
| 11820 | `<script id="doma-settings-doc-v19">(function(){var DOC={"12": "<h4>حول DOMA</h4><p>المنتج: DOMA AI — المالك والمطوّر: Mostafa Mahmoud Wahdan — الشركة: Aura LLC, Wyoming, USA (Aura 8). تاريخ الوثيقة: 26 ديسمبر 2026.</p><p>الاتجاه: FREE AC...` |
| 11848 | `d.innerHTML='<div style="display:flex;height:100%"><div style="width:300px;overflow:auto;border-inline-end:1px solid #334;padding:16px"><button id="domaSettingsClose" style="padding:10px 16px;border-radius:12px;cursor:pointer">إغلاق الإع...` |
| 11851 | `function show(i){body.innerHTML='<h2>'+sections[i][0]+'</h2><p>'+sections[i][1]+'</p>';}` |
| 11875 | `var d=document.createElement('div');d.className='doma-extra';d.innerHTML=extra[map[title.textContent]];body.appendChild(d);}` |
| 11910 | `d.innerHTML='<h3>Sign in</h3><input placeholder="Gmail / الإيميل" style="display:block;width:90%;padding:12px;margin:8px 0;border-radius:10px"><input type="password" placeholder="Password" style="display:block;width:90%;padding:12px;marg...` |
| 11912 | `d.innerHTML='<h3>اللغة</h3>'+['العربية','English','हिन्दी','اردو'].map(function(l){return '<button style="padding:10px 18px;margin:6px;border-radius:999px;cursor:pointer">'+l+'</button>';}).join('');` |
| 11914 | `d.innerHTML='<h3>Free — $0</h3><p>حصة متجددة كل 24 ساعة Rolling 24 Hours.</p><h3>Pro — خصم 50% لمدة 12 شهر</h3><p>شهري: $7.99 بدل $15.98. سنوي: $95.88 بدل $191.76 في السنة الأولى، وبعد 12 شهر يرجع السعر المرجعي.</p><button style="padding...` |
| 11916 | `d.innerHTML='<p>DOMA تطبيق ذكاء اصطناعي عربي أولًا: محادثة وبحث وكتابة وبرمجة وملفات وصور وصوت، بجزء Free وجزء Pro وجزء Business. الشركة المطوّرة: Aura LLC — Wyoming, USA. المالك والمطوّر: Mostafa Mahmoud Wahdan.</p>';` |
| 11952 | `d.innerHTML='<p>'+goals[title.textContent]+'</p>';body.appendChild(d);}` |
| 11965 | `d.innerHTML='<p><strong>DOMA</strong> برنامج ذكاء اصطناعي عربي أولًا للمحادثة والبحث والكتابة والبرمجة والملفات والصور والصوت.</p><p><strong>المالك:</strong> Aura LLC — Wyoming, USA. <strong>البراند:</strong> Aura 8. <strong>المطوّر:</st...` |
| 11967 | `d.innerHTML='<h3>سياسة الاستخدام والشروط</h3><p>باستخدامك DOMA فأنت توافق على الاستخدام العادل: حصة لكل مستخدم، تنبيهات عند 50% و75% و90%، وإيقاف العمليات عند 100% حتى التجديد أو الترقية دون إغلاق حسابك.</p><p>يُحظر مطلقًا استغلال الأطفا...` |
| 11969 | `d.innerHTML='<p><strong>التفاصيل:</strong> محادثاتك وملفاتك خاصة بك، لا بيع للبيانات، عزل كامل بين المستخدمين، حماية الجلسات وتسجيل الدخول، لا مفاتيح سرية في الواجهة، إبلاغك عند استخدام مزود خارجي، وحقك في حذف بياناتك في أي وقت.</p>';` |
| 11971 | `d.innerHTML='<p><strong>التفاصيل:</strong> الذاكرة محلية على جهازك حاليًا وتساعد DOMA تفهم سياقك وتفضيلاتك. تقدر تشوفها وتمسحها أو تصدّرها، والمزامنة السحابية اختيارية بعد تسجيل الدخول.</p>';` |
| 11973 | `d.innerHTML='<p>اختر لغتك: العربية، English، हिन्दी (هندي)، اردو (أردو).</p>';` |
| 12051 | `d.innerHTML='<div class="body">وعليكم السلام ورحمة الله وبركاته يا مصطفى، أنا دوما. اسألني عن أي حاجة وأنا أرد عليك.</div>';` |
| 12076 | `sizes.forEach(function(z){var b=document.createElement('button');b.style.cssText='padding:14px;border-radius:14px;cursor:pointer;min-width:130px';b.innerHTML='<b>'+z[0]+'</b><br>'+z[1]+'<br>'+z[2];` |
| 12119 | `body.innerHTML='<h2>'+sections[k].t+'</h2>'+sections[k].h;panel.style.display='block';` |
| 12132 | `d.innerHTML='<label>المدة بالثواني<input id="domaVideoDuration" type="number" value="69" style="'+F+'"></label><label>عدد المشاهد<input id="domaVideoScenes" type="number" value="5" style="'+F+'"></label><p id="domaVideoDurMeta"></p>';` |
| 12409 | `acc.setAttribute('aria-label','Account');acc.innerHTML=ICON.person;` |
| 12420 | `home.innerHTML='<h2>عندك أفكار جديدة<br>نستكشفها؟</h2><div class="doma-suggest">'` |
| 12443 | `ct.innerHTML='<button type="button" class="active" id="domaModeChat">Chat</button>'` |
| 12466 | `head.innerHTML='<span class="doma-side-name">DOMA</span>'` |
| 12479 | `rows.innerHTML=''` |
| 12507 | `chat.innerHTML=ICON.edit+'<span>Chat</span>';` |
| 12590 | `box.innerHTML='<div class="doma-side-label">DOMA</div>';` |
| 12599 | `h.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/><path d="M12 8v4l3 2"/></svg><span>History</span>';` |
| 12619 | `box.innerHTML='<button type="button" disabled style="padding:12px;border-radius:14px;border:1px solid #334;background:#101828;color:#9aa0aa;font-size:14px">بوابة الدفع — غير مفعّلة بعد، مفيش دفع حقيقي دلوقتي</button>'` |
| 12671 | `st.innerHTML='المحرك: <b>بيفحص الاتصال…</b>';` |
| 12677 | `st.innerHTML='المحرك: <b>متصل</b> ('+((Date.now()-t0)/1000).toFixed(1)+' ثانية)';` |
| 12680 | `st.innerHTML='المحرك: <b>غير متصل من هنا</b> — افتح دوما من Chrome أو التطبيق، عارض الملفات بيمنع الاتصال';` |
| 12692 | `row.innerHTML='<button type="button" data-lang="ar">العربية</button><button type="button" data-lang="en">English</button>';` |
| 12798 | `row.innerHTML='<label style="display:block;font-size:13px;margin-bottom:6px">محرك صور DOMA الخاص (لينك الـworker بتاعنا)</label>'` |
| 12829 | `row.innerHTML='<label style="display:flex;gap:10px;align-items:center;font-size:13.5px;cursor:pointer">'` |
| 12876 | `row.innerHTML='<label style="display:flex;gap:10px;align-items:center;font-size:13.5px;cursor:pointer">'` |
| 13100 | `<script id="doma-master-sanitizer">window.domaSanitizeHtml=function(html){try{var d=new DOMParser().parseFromString(String(html\\|\\|""),"text/html");d.querySelectorAll("script,style,iframe,object,embed,form,input,meta,base,link").forEach(fu...` |

## Counter reconciliation note

The literal scan in this report finds 105 `innerHTML` assignment lines in the fetched `main` blob. Open audit PR #22 records 106. This one-item discrepancy is unresolved; do not silently choose either count. Re-run the exact committed audit script from PR #22 against the exact source revision and reconcile its matching rule before treating the total as canonical.

## Initial priority notes

- High-priority review: raw HTML APIs/callbacks and any data-derived attributes or markup, especially `liveBubble().html(h)` (line 3569), `liveBubble().status(txt, extraHtml)` (line 3557), and attachment `src` interpolation (lines 3131-3135).
- The chat path escapes user message text at line 2870. Assistant Markdown starts with `esc(src)` in `renderMarkdown()` at line 1351; preserve formatting and RTL while regression-testing this boundary.
- The homemade helper at line 13100 has no call sites in the fetched `main` file. It does not protect other sinks.
- Static templates and icon assignments should be separated from untrusted data sinks during manual review; do not mass-replace all `innerHTML` uses.

## Required next steps

1. Trace all callers of the two `liveBubble()` raw HTML methods.
2. Validate URL schemes for every interpolated `src`/`href`; attachment object URLs need an explicit allowlist.
3. Classify each inventory row as constant template, escaped dynamic template, sanitized rich HTML, or unsafe/unresolved.
4. Add browser regression cases for malicious HTML, event handlers, `javascript:` and `data:` URLs, SVG, Markdown, math, code fences, imported history, and attachment previews.
5. Apply narrowly scoped fixes on a fresh security branch and run real browser and existing regression tests.
6. Keep issue #7 open until evidence, independent review, and owner acceptance are complete.

## Reproducibility

Fetch the exact `main` source blob SHA above and rerun a literal scan for `.innerHTML =`. This list is tied to that source revision; line numbers will change with later commits.

## Follow-up reconciliation (2027-01-01)

A fresh fetch of `main:preview/index.html` returned the same source blob SHA `e5a68f314dc1fc56affa123e47f9a2edd14cc05d` and 13,102 lines.

Three distinct metrics must not be conflated:

- Literal occurrences of the token `innerHTML`: **108**.
- Assignment expressions matching `innerHTML\\s*=`: **105**.
- Inventory rows/lines recorded in this report: **105**.

The existing `preview/reports/doma-master-audit.mjs` uses `count('innerHTML')`, which counts every token occurrence, not assignment sinks. It therefore measures a different thing from the 105 assignment expressions. Its current companion metrics on this exact source are: `outerHTML` token occurrences 2; `localStorage` 100; `serviceWorker.register` 0; `DOMPurify` 0; secret-key regex matches 0. The 106 figure in the earlier audit remains unexplained and must be traced to its exact script, source revision, and matching rule before being accepted.

The same fresh source fetch still contains `window.DOMA_BUILD="preview-v141-phase1-20261229"` (line 13099), not a v149 build marker. This does not alone prove what GitHub Pages is currently serving, but the source marker cannot substantiate the reported v149 live verification. Verify the deployed response independently and then update the marker in a controlled Preview-only change if appropriate.

No production/root file was modified. This follow-up changes only this audit document on `audit/html-sink-inventory-20270101`.


## Caller and data-flow trace (2027-01-01)

Reviewed the exact source blob `e5a68f314dc1fc56affa123e47f9a2edd14cc05d` (13,102 lines). This is a static source trace; no browser execution was performed.

### `liveBubble()` raw HTML methods

- `liveBubble().html(h)`: exactly **one direct call site** in the current source, inside `doBooks()` (source lines 3721-3725). Its value is `renderMarkdown(partial) + booksHtml(books)`.
- `renderMarkdown()` first applies `esc(src)` before Markdown parsing. Markdown-generated HTML is built from escaped text; links are restricted by the Markdown link patterns to `http(s)` syntax, and link labels remain escaped. Code-fence content passes through `highlightCode()`; the code preview iframe is sandboxed with `allow-scripts` and no `allow-same-origin`. This is a promising boundary, but needs malicious-input browser tests and review of `highlightCode()` before calling it proven safe.
- `booksHtml()` escapes title, author, source, URL attributes and only emits cover images/links when `safeHttpUrl()` accepts the destination. The URL helper accepts only `http:` and `https:`.
- Therefore the single current `.html()` caller is **not presently an obvious direct injection path from the book metadata or Markdown text**, but remains a raw-HTML sink whose safety depends on the complete renderer and browser behavior. Keep it in the regression suite.

### `liveBubble().status(txt, extraHtml)`

- `txt` is escaped with `esc(txt)` before insertion.
- The optional `extraHtml` is concatenated raw. Current call sites pass only fixed, literal `<div class="img-skel">…</div>` markup from `doImageGen()` (four status updates) and the output of `booksHtml(books)` from `doBooks()`. No dynamic user text is passed as `extraHtml` in the reviewed source.
- Current reviewed call-site count: **5 calls with a second argument** (four image skeleton updates and one books result); all other status calls pass status text only.
- This is currently constrained by call-site construction, not by the method contract. Safer design: replace `extraHtml` with structured status variants or DOM nodes; until then, retain an explicit allowlist/constant-only rule and tests.

### Attachment preview URL

- `handleFiles()` creates image preview URLs only after `validateImageUpload(file)` accepts the file, using `URL.createObjectURL(f)` (source lines 3380-3394 in this baseline; re-check line numbers against the exact file if changed).
- The object URL is stored as `attachments[].url`; `renderAttachChips()` interpolates it directly into an image `src` without escaping or scheme validation (lines 3127-3135).
- The currently observed producer is browser-generated `blob:` URL, not an arbitrary remote/user-supplied URL. Thus the immediate exploitability is lower than an unconstrained URL sink, but the sink relies on an implicit invariant. Make the invariant explicit by validating the `blob:` URL form or by creating the image element with DOM APIs and assigning the generated object URL to `img.src`; never broaden this to arbitrary schemes. Continue revoking URLs on removal/clear.

### Revised triage

1. **Keep open / harden**: raw `liveBubble().html()` and `status(extraHtml)` APIs; current callers appear constrained, but the API permits arbitrary HTML and should be narrowed.
2. **Harden invariant**: attachment chip image URL; current producer is `URL.createObjectURL()` after image validation, but renderer does not enforce that contract.
3. **Test before closure**: Markdown escaping/rendering, code highlighting and sandboxed preview; include `<script>`, event-handler attributes, SVG payloads, `javascript:`/ `data:` URLs, malformed Markdown links, and hostile imported book metadata.
4. **No remediation committed in this update**: this is documentation-only on `audit/html-sink-inventory-20270101`; `main`, `preview/index.html`, production, credentials, and deployment remain unchanged.


### Renderer helper follow-up

A subsequent static read of `highlightCode()` confirms that both matched tokens and untouched code segments are passed through `esc()` before being wrapped in syntax-highlighting spans. `renderMath()` receives text that has already passed through `esc(src)` in `renderMarkdown()`; the generated `sup`/`sub` tags are renderer-owned markup. This reduces the concern for direct markup breakout in those helpers, but does not replace browser regression tests for malformed input, entity handling, link parsing, and sandbox behavior. No browser test was run.

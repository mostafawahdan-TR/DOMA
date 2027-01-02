# DOMA Preview — Complete HTML Sink Inventory (generated static evidence)

**Source:** `preview/index.html` on `main`  
**Source blob SHA:** `fde6fa6392319afc668c73f4a6e60968e8d75335`  
**Generated:** 2027-01-02  
**Method:** full-file literal scan, one record per source line containing `innerHTML` or `outerHTML`. This is a source inventory, not a vulnerability verdict or proof of runtime reachability.

## Exact source counters

| Metric | Count |
|---|---:|
| source_ref | main |
| source_blob_sha | fde6fa6392319afc668c73f4a6e60968e8d75335 |
| lines | 13101 |
| innerHTML | 108 |
| outerHTML | 2 |
| unique_sink_lines | 108 |
| localStorage | 100 |
| insertAdjacentHTML | 0 |
| documentWrite | 0 |
| evalCalls | 0 |
| domaSanitizeHtmlMentions | 1 |
| domaSanitizeHtmlCallSyntax | 0 |
| domPurify | 0 |
| scriptBlocks | 118 |

**Important:** classification labels below are heuristic triage hints only. No line is declared safe based on escaping patterns alone. HTML context, attribute context, URL schemes, SVG, parser behavior, trusted-template construction and data provenance require manual review and adversarial tests.

## Complete occurrence list

| Source line | Matches | Automated triage hint | Source excerpt (truncated; embedded base64 redacted) |
|---:|---:|---|---|
| 2863 | 1 | CLEARING ONLY — no HTML payload | `inner.style.display="none"; inner.innerHTML="";` |
| 2868 | 1 | DYNAMIC RENDERER / COLLECTION — HIGH-PRIORITY REVIEW | `inner.innerHTML=conv.messages.map(function(msg,idx){` |
| 2892 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `+'<model-viewer class="mascot" animation-name="DOMA HeartAction" src="data:model/gltf-binary;base64,[BASE64_REDACTED]" alt="DOMA" autoplay camera-controls disable-zoom style="width:120px;height:120px" onerror="this.outer` |
| 2899 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `$("empty").innerHTML=mascotHtml()` |
| 2932 | 1 | DYNAMIC RENDERER / COLLECTION — HIGH-PRIORITY REVIEW | `$("pinnedList").innerHTML=pinned.length?pinned.map(histItemHtml).join("")` |
| 2936 | 1 | DYNAMIC RENDERER / COLLECTION — HIGH-PRIORITY REVIEW | `$("histList").innerHTML=shown.length?shown.map(histItemHtml).join("")` |
| 2941 | 1 | ESCAPED INTERPOLATION PRESENT — verify every interpolation/context | `va.innerHTML="<span>"+esc(showAllHistory?(isAr()?"عرض أقل":"Show less"):"View all")+"</span>"+icon("chev",17);` |
| 2947 | 1 | DYNAMIC RENDERER / COLLECTION — HIGH-PRIORITY REVIEW | `$("archivedList").innerHTML=archived.map(histItemHtml).join("");` |
| 2952 | 1 | DYNAMIC RENDERER / COLLECTION — HIGH-PRIORITY REVIEW | `$("bottomNav").innerHTML=CORE_MODES.map(function(id){` |
| 2958 | 1 | DYNAMIC RENDERER / COLLECTION — HIGH-PRIORITY REVIEW | `$("drawerModes").innerHTML=MODES.map(function(m){` |
| 2963 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `$("drawerShare").innerHTML=icon("share",21)+"<span>"` |
| 2969 | 1 | ESCAPED INTERPOLATION PRESENT — verify every interpolation/context | `$("drawerInstall").innerHTML=icon("download",17)+"<span>"+esc(L("احصل على تطبيق DOMA","Get DOMA app"))+"</span>";` |
| 2999 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `$("plusMenu").innerHTML='<div id="plusMain">'+main+'</div><div id="plusMore">'+more+"</div>";` |
| 3012 | 1 | CLEARING ONLY — no HTML payload | `var _cc=currentConv(); if(_cc&&_cc.messages.length){box.innerHTML="";box.classList.remove("show");return;}` |
| 3033 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `box.innerHTML=h;` |
| 3060 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `$("themeBtn").innerHTML=icon(S.theme==="dark"?"sun":"moon",20);` |
| 3061 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `$("drawerSettings").innerHTML=icon("gear",21);` |
| 3066 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `$("drawerQuickSearch").innerHTML=icon("search",19);` |
| 3069 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `$("newChatBtn").innerHTML=icon("edit",24);` |
| 3072 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `$("histToggle").innerHTML=icon("menu",22);` |
| 3074 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `$("shareBtn").innerHTML=icon("share",21);` |
| 3076 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `$("searchBtn").innerHTML=icon("search",21);` |
| 3078 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `$("topNewChat").innerHTML=icon("edit",21);` |
| 3080 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `$("plusBtn").innerHTML=icon("plus",24);` |
| 3082 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `$("voiceConvBtn").innerHTML=icon("ear",21);` |
| 3131 | 1 | DYNAMIC RENDERER / COLLECTION — HIGH-PRIORITY REVIEW | `box.innerHTML=attachments.map(function(a,i){` |
| 3493 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `btn.innerHTML=icon(busy?"stop":"send",21);` |
| 3550 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `el.innerHTML='<div class="who"><img src="data:image/png;base64,[BASE64_REDACTED]" alt="">DOMA</div>'` |
| 3557 | 1 | ESCAPED INTERPOLATION PRESENT — verify every interpolation/context | `body.innerHTML='<div class="status-line"><span class="spin"></span>'+esc(txt)+"</div>"+(extraHtml&#124;&#124;"");` |
| 3565 | 1 | DYNAMIC RENDERER / COLLECTION — HIGH-PRIORITY REVIEW | `body.innerHTML=renderMarkdown(typeof cleanReply==="function"?cleanReply(latest):latest);` |
| 3569 | 1 | DYNAMIC RENDERER / COLLECTION — HIGH-PRIORITY REVIEW | `html:function(h){body.innerHTML=h;scrollThread(false);},` |
| 3571 | 1 | ESCAPED INTERPOLATION PRESENT — verify every interpolation/context | `body.innerHTML='<div class="err-box">'+esc(msg)` |
| 5520 | 1 | ESCAPED INTERPOLATION PRESENT — verify every interpolation/context | `el.innerHTML='<div class="body"><div class="err-box">'+(isAr()?"انتهت مهلة الطلب، المحركات ما ردتش. جرّب تاني.":"Request timed out, engines did not respond. Try again.")+' <button type="button" class="retry-btn">'+esc(t(` |
| 5717 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `$("micBtn").innerHTML=icon(recording?"stop":"dictate",21);` |
| 5953 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `$("infoModal").innerHTML="<h2>"+L("شارك DOMA","Share DOMA")+"</h2>"` |
| 5988 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `btn.innerHTML='<span class="spin"></span><span>'+L("جارٍ فتح التثبيت…","Opening install…")+'</span>';` |
| 5993 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `btn.innerHTML=icon("download",22)+"<span>"+installLabel()+"</span>";` |
| 6001 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `if(btn)btn.innerHTML=icon("check",22)` |
| 6151 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `$("installModal").innerHTML=` |
| 6326 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `$("settingsModal").innerHTML="<h2>"+(ar?"تشخيص المحركات — معاينة محلية":"Provider diagnostics — local preview")+"</h2>"` |
| 6481 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `$("settingsModal").innerHTML="<h2>"+(ar?"تشخيص الجهاز":"Device diagnostics")+"</h2>"` |
| 6656 | 1 | ESCAPED INTERPOLATION PRESENT — verify every interpolation/context | `el.innerHTML='<div class="account-menu-head"><div><strong>'+esc(name)+'</strong><div class="sub" dir="ltr">'+esc(email)+'</div><small>'+(u?(ar?"مسجل الدخول":"Signed in"):(ar?"غير مسجل الدخول":"Signed out"))+' · '+(ar?"ال` |
| 6773 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `$("settingsModal").innerHTML=` |
| 6845 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `downloadText("DOMA.html","<!doctype html>\n"+document.documentElement.outerHTML);` |
| 6874 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `$("infoModal").innerHTML="<h2>"+(ar?"مشروع جديد":"New project")+"</h2>"` |
| 6903 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `$("infoModal").innerHTML="<h2>"+(ar?"إعادة تسمية المحادثة":"Rename conversation")+"</h2>"` |
| 6922 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `$("infoModal").innerHTML="<h2>"+(ar?"الموصلات":"Connectors")+"</h2>"` |
| 7884 | 1 | CLEARING ONLY — no HTML payload | `'  function render(){list.innerHTML="";var items=store.list();',` |
| 8020 | 1 | CLEARING ONLY — no HTML payload | `'  function refreshCats(){var cur=catSel.value;catSel.innerHTML="";',` |
| 8024 | 1 | CLEARING ONLY — no HTML payload | `'  function render(){grid.innerHTML="";',` |
| 8035 | 1 | CLEARING ONLY — no HTML payload | `'      view.onclick=function(){detail.innerHTML="";var dh=document.createElement("h3");dh.textContent=p.name;',` |
| 8793 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `box.innerHTML=h;` |
| 8848 | 1 | CLEARING ONLY — no HTML payload | `var box2=el("pbPreviewBox");box2.innerHTML="";box2.appendChild(f);` |
| 8952 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `box.innerHTML=h;` |
| 8962 | 1 | ESCAPED INTERPOLATION PRESENT — verify every interpolation/context | `if(!r.ok){out.innerHTML="<p>"+esc(DOMA_FIN.format(r,a))+"</p>";return;}` |
| 8970 | 1 | ESCAPED INTERPOLATION PRESENT — verify every interpolation/context | `out.innerHTML="<pre dir=\"auto\">"+esc(DOMA_FIN.format(r,a))+"</pre>"` |
| 9768 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `box.innerHTML=h;` |
| 9774 | 1 | DYNAMIC RENDERER / COLLECTION — HIGH-PRIORITY REVIEW | `el("reqList").innerHTML=list.length?list.map(function(r){` |
| 9816 | 1 | DYNAMIC RENDERER / COLLECTION — HIGH-PRIORITY REVIEW | `el("memResults").innerHTML=r.length?r.map(function(x){` |
| 9827 | 1 | ESCAPED INTERPOLATION PRESENT — verify every interpolation/context | `el("memPreview").innerHTML="<pre>"+escH(JSON.stringify(preview.extracted,null,2))+"</pre>"` |
| 9846 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `el("memPreview").innerHTML="<p>"+(a?"اترفض، ما اتحفظش حاجة.":"Rejected, nothing saved.")+"</p>";});` |
| 10267 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `box.innerHTML=h;` |
| 10268 | 1 | ESCAPED INTERPOLATION PRESENT — verify every interpolation/context | `function out(txt){el("autoOut").innerHTML='<pre dir="auto" style="white-space:pre-wrap">'+escH(txt)+"</pre>";}` |
| 10479 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `el("foundModal").innerHTML="<h2>🏗 "+(ar?"أساس المنصة — Foundation":"Foundation — أساس المنصة")+"</h2>"` |
| 11051 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `div.innerHTML="<h3>"+(ar?"المظهر واللغة والصوت والشخصية":"Appearance, language, voice & personality")+"</h3>"` |
| 11191 | 1 | ESCAPED INTERPOLATION PRESENT — verify every interpolation/context | `account.innerHTML='<strong>'+esc(ar?"الخطة المجانية":"Free plan")+'</strong><div>'+esc(actualName&#124;&#124; (ar?"زائر":"Guest"))+'</div>'+(email?'<small dir="ltr">'+esc(email)+"</small>":'<small>'+esc(ar?"غير مسجل الدخول":"Signe` |
| 11199 | 1 | CLEARING ONLY — no HTML payload | `modal.innerHTML="";shell.appendChild(nav);shell.appendChild(pane);modal.appendChild(shell);` |
| 11227 | 2 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `[["ev"+"al(","eval"],["innerHTML","innerHTML-sink"],["docu"+"ment.write","doc-write"],` |
| 11543 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `m.innerHTML='<h2>🧩 '+(ar?"المهارات والهندسة":"Skills & Engineering")+'</h2>'` |
| 11555 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `document.getElementById("skillsList").innerHTML=skillsHtml(inp.value);});` |
| 11734 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `var d=document.createElement('div');d.className='doma-fill';d.innerHTML=content[i];sec.appendChild(d);}` |
| 11789 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `if(i==='14'&&!sec.querySelector('.doma-plans')){var d=document.createElement('div');d.innerHTML=plans;sec.appendChild(d);}` |
| 11790 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `if((i==='13'&#124;&#124;i==='12')&&!sec.querySelector('.doma-policy')){var d2=document.createElement('div');d2.innerHTML=policy;sec.appendChild(d2);}` |
| 11820 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `<script id="doma-settings-doc-v19">(function(){var DOC={"12": "<h4>حول DOMA</h4><p>المنتج: DOMA AI — المالك والمطوّر: Mostafa Mahmoud Wahdan — الشركة: Aura LLC, Wyoming, USA (Aura 8). تاريخ الوثيقة: 26 ديسمبر 2026.</p><p` |
| 11848 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `d.innerHTML='<div style="display:flex;height:100%"><div style="width:300px;overflow:auto;border-inline-end:1px solid #334;padding:16px"><button id="domaSettingsClose" style="padding:10px 16px;border-radius:12px;cursor:po` |
| 11851 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `function show(i){body.innerHTML='<h2>'+sections[i][0]+'</h2><p>'+sections[i][1]+'</p>';}` |
| 11875 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `var d=document.createElement('div');d.className='doma-extra';d.innerHTML=extra[map[title.textContent]];body.appendChild(d);}` |
| 11910 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `d.innerHTML='<h3>Sign in</h3><input placeholder="Gmail / الإيميل" style="display:block;width:90%;padding:12px;margin:8px 0;border-radius:10px"><input type="password" placeholder="Password" style="display:block;width:90%;` |
| 11912 | 1 | DYNAMIC RENDERER / COLLECTION — HIGH-PRIORITY REVIEW | `d.innerHTML='<h3>اللغة</h3>'+['العربية','English','हिन्दी','اردو'].map(function(l){return '<button style="padding:10px 18px;margin:6px;border-radius:999px;cursor:pointer">'+l+'</button>';}).join('');` |
| 11914 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `d.innerHTML='<h3>Free — $0</h3><p>حصة متجددة كل 24 ساعة Rolling 24 Hours.</p><h3>Pro — خصم 50% لمدة 12 شهر</h3><p>شهري: $7.99 بدل $15.98. سنوي: $95.88 بدل $191.76 في السنة الأولى، وبعد 12 شهر يرجع السعر المرجعي.</p><butt` |
| 11916 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `d.innerHTML='<p>DOMA تطبيق ذكاء اصطناعي عربي أولًا: محادثة وبحث وكتابة وبرمجة وملفات وصور وصوت، بجزء Free وجزء Pro وجزء Business. الشركة المطوّرة: Aura LLC — Wyoming, USA. المالك والمطوّر: Mostafa Mahmoud Wahdan.</p>';` |
| 11952 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `d.innerHTML='<p>'+goals[title.textContent]+'</p>';body.appendChild(d);}` |
| 11965 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `d.innerHTML='<p><strong>DOMA</strong> برنامج ذكاء اصطناعي عربي أولًا للمحادثة والبحث والكتابة والبرمجة والملفات والصور والصوت.</p><p><strong>المالك:</strong> Aura LLC — Wyoming, USA. <strong>البراند:</strong> Aura 8. <st` |
| 11967 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `d.innerHTML='<h3>سياسة الاستخدام والشروط</h3><p>باستخدامك DOMA فأنت توافق على الاستخدام العادل: حصة لكل مستخدم، تنبيهات عند 50% و75% و90%، وإيقاف العمليات عند 100% حتى التجديد أو الترقية دون إغلاق حسابك.</p><p>يُحظر مطلق` |
| 11969 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `d.innerHTML='<p><strong>التفاصيل:</strong> محادثاتك وملفاتك خاصة بك، لا بيع للبيانات، عزل كامل بين المستخدمين، حماية الجلسات وتسجيل الدخول، لا مفاتيح سرية في الواجهة، إبلاغك عند استخدام مزود خارجي، وحقك في حذف بياناتك في` |
| 11971 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `d.innerHTML='<p><strong>التفاصيل:</strong> الذاكرة محلية على جهازك حاليًا وتساعد DOMA تفهم سياقك وتفضيلاتك. تقدر تشوفها وتمسحها أو تصدّرها، والمزامنة السحابية اختيارية بعد تسجيل الدخول.</p>';` |
| 11973 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `d.innerHTML='<p>اختر لغتك: العربية، English، हिन्दी (هندي)، اردو (أردو).</p>';` |
| 12051 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `d.innerHTML='<div class="body">وعليكم السلام ورحمة الله وبركاته يا مصطفى، أنا دوما. اسألني عن أي حاجة وأنا أرد عليك.</div>';` |
| 12076 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `sizes.forEach(function(z){var b=document.createElement('button');b.style.cssText='padding:14px;border-radius:14px;cursor:pointer;min-width:130px';b.innerHTML='<b>'+z[0]+'</b><br>'+z[1]+'<br>'+z[2];` |
| 12119 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `body.innerHTML='<h2>'+sections[k].t+'</h2>'+sections[k].h;panel.style.display='block';` |
| 12132 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `d.innerHTML='<label>المدة بالثواني<input id="domaVideoDuration" type="number" value="69" style="'+F+'"></label><label>عدد المشاهد<input id="domaVideoScenes" type="number" value="5" style="'+F+'"></label><p id="domaVideoD` |
| 12409 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `acc.setAttribute('aria-label','Account');acc.innerHTML=ICON.person;` |
| 12420 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `home.innerHTML='<h2>عندك أفكار جديدة<br>نستكشفها؟</h2><div class="doma-suggest">'` |
| 12443 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `ct.innerHTML='<button type="button" class="active" id="domaModeChat">Chat</button>'` |
| 12466 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `head.innerHTML='<span class="doma-side-name">DOMA</span>'` |
| 12479 | 1 | CLEARING ONLY — no HTML payload | `rows.innerHTML=''` |
| 12507 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `chat.innerHTML=ICON.edit+'<span>Chat</span>';` |
| 12590 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `box.innerHTML='<div class="doma-side-label">DOMA</div>';` |
| 12599 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `h.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/><path d="M12 8v4l3 2"/></svg><span` |
| 12619 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `box.innerHTML='<button type="button" disabled style="padding:12px;border-radius:14px;border:1px solid #334;background:#101828;color:#9aa0aa;font-size:14px">بوابة الدفع — غير مفعّلة بعد، مفيش دفع حقيقي دلوقتي</button>'` |
| 12671 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `st.innerHTML='المحرك: <b>بيفحص الاتصال…</b>';` |
| 12677 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `st.innerHTML='المحرك: <b>متصل</b> ('+((Date.now()-t0)/1000).toFixed(1)+' ثانية)';` |
| 12680 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `st.innerHTML='المحرك: <b>غير متصل من هنا</b> — افتح دوما من Chrome أو التطبيق، عارض الملفات بيمنع الاتصال';` |
| 12692 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `row.innerHTML='<button type="button" data-lang="ar">العربية</button><button type="button" data-lang="en">English</button>';` |
| 12798 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `row.innerHTML='<label style="display:block;font-size:13px;margin-bottom:6px">محرك صور DOMA الخاص (لينك الـworker بتاعنا)</label>'` |
| 12829 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `row.innerHTML='<label style="display:flex;gap:10px;align-items:center;font-size:13.5px;cursor:pointer">'` |
| 12876 | 1 | MIXED / MANUAL TRUST-BOUNDARY REVIEW | `row.innerHTML='<label style="display:flex;gap:10px;align-items:center;font-size:13.5px;cursor:pointer">'` |
| 13088 | 2 | DYNAMIC RENDERER / COLLECTION — HIGH-PRIORITY REVIEW | `<script id="doma-master-sanitizer">window.domaSanitizeHtml=function(html){try{var d=new DOMParser().parseFromString(String(html&#124;&#124;""),"text/html");d.querySelectorAll("script,style,iframe,object,embed,form,input,meta,base,` |

## Triage rules and limitations

- `CLEARING ONLY` means the assignment is visibly an empty string on that line; it does not establish safety of other writes to the same element.
- `STATIC TEMPLATE CANDIDATE` means a simple literal assignment was detected; it still requires checking whether markup is fixed and whether later DOM behavior is safe.
- `ESCAPED INTERPOLATION PRESENT` does not prove all inserted values are escaped for their exact HTML/attribute/URL context.
- `DYNAMIC RENDERER / COLLECTION` marks high-priority review candidates, not confirmed vulnerabilities.
- `MIXED / MANUAL TRUST-BOUNDARY REVIEW` must be traced to data sources and runtime reachability.
- Literal counters may include comments, test strings, embedded documents or code samples; they are not equivalent to distinct exploitable vulnerabilities.

## Current Phase 1 disposition

- Inventory generation is complete for the exact source blob above: all matched source lines are enumerated.
- Security classification and data-flow tracing remain open; this file does not claim the 108 `innerHTML` occurrences or 2 `outerHTML` occurrences are remediated.
- The original 279-item owner source has not been reconciled into the repository; therefore no fabricated 279-item completion percentage is reported.
- No application code, `main`, Production, database, secrets, billing or deployment was changed by this inventory operation.

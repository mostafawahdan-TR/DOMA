# DOMA Preview HTML Sink Inventory — 2027-01-02

## Scope and method
- Source: `preview/index.html` fetched from `main` at `c4b855fc2182e7f2d6a7aa13fe5e697c82be83b5`.
- Method: literal source scan for `innerHTML` and `outerHTML`; line numbers refer to that exact fetched file snapshot.
- Total literal matches: 110 (108 `innerHTML`, 2 `outerHTML`).
- Unique source lines containing at least one match: 108.
- This is an inventory, not a vulnerability count. A line may contain multiple matches; snippets are truncated to 260 characters.
- No sink is marked safe/unsafe until its input provenance, trust boundary, encoding context, and runtime reachability are reviewed.

## Occurrences
- **L2863** (1 match): `inner.style.display="none"; inner.innerHTML="";`
- **L2868** (1 match): `inner.innerHTML=conv.messages.map(function(msg,idx){`
- **L2892** (1 match): `+'<model-viewer class="mascot" animation-name="DOMA HeartAction" src="data:model/gltf-binary;base64,Z2xURgIAAABYmgoAPHcAAEpTT057ImFzc2V0Ijp7ImdlbmVyYXRvciI6Iktocm9ub3MgZ2xURiBCbGVuZGVyIEkvTyB2NS4zLjQzIiwidmVyc2lvbiI6IjIuMCJ9LCJzY2VuZSI6NSwic2NlbmVzIjpbeyJuYW1l`
- **L2899** (1 match): `$("empty").innerHTML=mascotHtml()`
- **L2932** (1 match): `$("pinnedList").innerHTML=pinned.length?pinned.map(histItemHtml).join("")`
- **L2936** (1 match): `$("histList").innerHTML=shown.length?shown.map(histItemHtml).join("")`
- **L2941** (1 match): `va.innerHTML="<span>"+esc(showAllHistory?(isAr()?"عرض أقل":"Show less"):"View all")+"</span>"+icon("chev",17);`
- **L2947** (1 match): `$("archivedList").innerHTML=archived.map(histItemHtml).join("");`
- **L2952** (1 match): `$("bottomNav").innerHTML=CORE_MODES.map(function(id){`
- **L2958** (1 match): `$("drawerModes").innerHTML=MODES.map(function(m){`
- **L2963** (1 match): `$("drawerShare").innerHTML=icon("share",21)+"<span>"`
- **L2969** (1 match): `$("drawerInstall").innerHTML=icon("download",17)+"<span>"+esc(L("احصل على تطبيق DOMA","Get DOMA app"))+"</span>";`
- **L2999** (1 match): `$("plusMenu").innerHTML='<div id="plusMain">'+main+'</div><div id="plusMore">'+more+"</div>";`
- **L3012** (1 match): `var _cc=currentConv(); if(_cc&&_cc.messages.length){box.innerHTML="";box.classList.remove("show");return;}`
- **L3033** (1 match): `box.innerHTML=h;`
- **L3060** (1 match): `$("themeBtn").innerHTML=icon(S.theme==="dark"?"sun":"moon",20);`
- **L3061** (1 match): `$("drawerSettings").innerHTML=icon("gear",21);`
- **L3066** (1 match): `$("drawerQuickSearch").innerHTML=icon("search",19);`
- **L3069** (1 match): `$("newChatBtn").innerHTML=icon("edit",24);`
- **L3072** (1 match): `$("histToggle").innerHTML=icon("menu",22);`
- **L3074** (1 match): `$("shareBtn").innerHTML=icon("share",21);`
- **L3076** (1 match): `$("searchBtn").innerHTML=icon("search",21);`
- **L3078** (1 match): `$("topNewChat").innerHTML=icon("edit",21);`
- **L3080** (1 match): `$("plusBtn").innerHTML=icon("plus",24);`
- **L3082** (1 match): `$("voiceConvBtn").innerHTML=icon("ear",21);`
- **L3131** (1 match): `box.innerHTML=attachments.map(function(a,i){`
- **L3493** (1 match): `btn.innerHTML=icon(busy?"stop":"send",21);`
- **L3550** (1 match): `el.innerHTML='<div class="who"><img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMAAAADACAIAAADdvvtQAAApKUlEQVR4nO2dd5xkV3Xnz7n3vlSxc09P1iiMRoNQQAJJCK9EkMAyZkkyZokGsbAL9vJZzMcEY+MIxgl7jW0WG/ExDmtkLxibNQjxAQkhI1BAOU+e7unu6q6qV1Uv3XvO/vG6e/JMV+hUXd9PzefTM`
- **L3557** (1 match): `body.innerHTML='<div class="status-line"><span class="spin"></span>'+esc(txt)+"</div>"+(extraHtml||"");`
- **L3565** (1 match): `body.innerHTML=renderMarkdown(typeof cleanReply==="function"?cleanReply(latest):latest);`
- **L3569** (1 match): `html:function(h){body.innerHTML=h;scrollThread(false);},`
- **L3571** (1 match): `body.innerHTML='<div class="err-box">'+esc(msg)`
- **L5520** (1 match): `el.innerHTML='<div class="body"><div class="err-box">'+(isAr()?"انتهت مهلة الطلب، المحركات ما ردتش. جرّب تاني.":"Request timed out, engines did not respond. Try again.")+' <button type="button" class="retry-btn">'+esc(t().retry)+"</button></div></div>";`
- **L5717** (1 match): `$("micBtn").innerHTML=icon(recording?"stop":"dictate",21);`
- **L5953** (1 match): `$("infoModal").innerHTML="<h2>"+L("شارك DOMA","Share DOMA")+"</h2>"`
- **L5988** (1 match): `btn.innerHTML='<span class="spin"></span><span>'+L("جارٍ فتح التثبيت…","Opening install…")+'</span>';`
- **L5993** (1 match): `btn.innerHTML=icon("download",22)+"<span>"+installLabel()+"</span>";`
- **L6001** (1 match): `if(btn)btn.innerHTML=icon("check",22)`
- **L6151** (1 match): `$("installModal").innerHTML=`
- **L6326** (1 match): `$("settingsModal").innerHTML="<h2>"+(ar?"تشخيص المحركات — معاينة محلية":"Provider diagnostics — local preview")+"</h2>"`
- **L6481** (1 match): `$("settingsModal").innerHTML="<h2>"+(ar?"تشخيص الجهاز":"Device diagnostics")+"</h2>"`
- **L6656** (1 match): `el.innerHTML='<div class="account-menu-head"><div><strong>'+esc(name)+'</strong><div class="sub" dir="ltr">'+esc(email)+'</div><small>'+(u?(ar?"مسجل الدخول":"Signed in"):(ar?"غير مسجل الدخول":"Signed out"))+' · '+(ar?"الخطة المجانية":"Free plan")+'</small></di`
- **L6773** (1 match): `$("settingsModal").innerHTML=`
- **L6845** (1 match): `downloadText("DOMA.html","<!doctype html>\n"+document.documentElement.outerHTML);`
- **L6874** (1 match): `$("infoModal").innerHTML="<h2>"+(ar?"مشروع جديد":"New project")+"</h2>"`
- **L6903** (1 match): `$("infoModal").innerHTML="<h2>"+(ar?"إعادة تسمية المحادثة":"Rename conversation")+"</h2>"`
- **L6922** (1 match): `$("infoModal").innerHTML="<h2>"+(ar?"الموصلات":"Connectors")+"</h2>"`
- **L7884** (1 match): `'  function render(){list.innerHTML="";var items=store.list();',`
- **L8020** (1 match): `'  function refreshCats(){var cur=catSel.value;catSel.innerHTML="";',`
- **L8024** (1 match): `'  function render(){grid.innerHTML="";',`
- **L8035** (1 match): `'      view.onclick=function(){detail.innerHTML="";var dh=document.createElement("h3");dh.textContent=p.name;',`
- **L8793** (1 match): `box.innerHTML=h;`
- **L8848** (1 match): `var box2=el("pbPreviewBox");box2.innerHTML="";box2.appendChild(f);`
- **L8952** (1 match): `box.innerHTML=h;`
- **L8962** (1 match): `if(!r.ok){out.innerHTML="<p>"+esc(DOMA_FIN.format(r,a))+"</p>";return;}`
- **L8970** (1 match): `out.innerHTML="<pre dir=\"auto\">"+esc(DOMA_FIN.format(r,a))+"</pre>"`
- **L9768** (1 match): `box.innerHTML=h;`
- **L9774** (1 match): `el("reqList").innerHTML=list.length?list.map(function(r){`
- **L9816** (1 match): `el("memResults").innerHTML=r.length?r.map(function(x){`
- **L9827** (1 match): `el("memPreview").innerHTML="<pre>"+escH(JSON.stringify(preview.extracted,null,2))+"</pre>"`
- **L9846** (1 match): `el("memPreview").innerHTML="<p>"+(a?"اترفض، ما اتحفظش حاجة.":"Rejected, nothing saved.")+"</p>";});`
- **L10267** (1 match): `box.innerHTML=h;`
- **L10268** (1 match): `function out(txt){el("autoOut").innerHTML='<pre dir="auto" style="white-space:pre-wrap">'+escH(txt)+"</pre>";}`
- **L10479** (1 match): `el("foundModal").innerHTML="<h2>🏗 "+(ar?"أساس المنصة — Foundation":"Foundation — أساس المنصة")+"</h2>"`
- **L11051** (1 match): `div.innerHTML="<h3>"+(ar?"المظهر واللغة والصوت والشخصية":"Appearance, language, voice & personality")+"</h3>"`
- **L11191** (1 match): `account.innerHTML='<strong>'+esc(ar?"الخطة المجانية":"Free plan")+'</strong><div>'+esc(actualName|| (ar?"زائر":"Guest"))+'</div>'+(email?'<small dir="ltr">'+esc(email)+"</small>":'<small>'+esc(ar?"غير مسجل الدخول":"Signed out")+'</small>');`
- **L11199** (1 match): `modal.innerHTML="";shell.appendChild(nav);shell.appendChild(pane);modal.appendChild(shell);`
- **L11227** (2 matches): `[["ev"+"al(","eval"],["innerHTML","innerHTML-sink"],["docu"+"ment.write","doc-write"],`
- **L11543** (1 match): `m.innerHTML='<h2>🧩 '+(ar?"المهارات والهندسة":"Skills & Engineering")+'</h2>'`
- **L11555** (1 match): `document.getElementById("skillsList").innerHTML=skillsHtml(inp.value);});`
- **L11734** (1 match): `var d=document.createElement('div');d.className='doma-fill';d.innerHTML=content[i];sec.appendChild(d);}`
- **L11789** (1 match): `if(i==='14'&&!sec.querySelector('.doma-plans')){var d=document.createElement('div');d.innerHTML=plans;sec.appendChild(d);}`
- **L11790** (1 match): `if((i==='13'||i==='12')&&!sec.querySelector('.doma-policy')){var d2=document.createElement('div');d2.innerHTML=policy;sec.appendChild(d2);}`
- **L11820** (1 match): `<script id="doma-settings-doc-v19">(function(){var DOC={"12": "<h4>حول DOMA</h4><p>المنتج: DOMA AI — المالك والمطوّر: Mostafa Mahmoud Wahdan — الشركة: Aura LLC, Wyoming, USA (Aura 8). تاريخ الوثيقة: 26 ديسمبر 2026.</p><p>الاتجاه: FREE ACCESS FIRST — PROPRIETAR`
- **L11848** (1 match): `d.innerHTML='<div style="display:flex;height:100%"><div style="width:300px;overflow:auto;border-inline-end:1px solid #334;padding:16px"><button id="domaSettingsClose" style="padding:10px 16px;border-radius:12px;cursor:pointer">إغلاق الإعدادات</button>'+nav+'</`
- **L11851** (1 match): `function show(i){body.innerHTML='<h2>'+sections[i][0]+'</h2><p>'+sections[i][1]+'</p>';}`
- **L11875** (1 match): `var d=document.createElement('div');d.className='doma-extra';d.innerHTML=extra[map[title.textContent]];body.appendChild(d);}`
- **L11910** (1 match): `d.innerHTML='<h3>Sign in</h3><input placeholder="Gmail / الإيميل" style="display:block;width:90%;padding:12px;margin:8px 0;border-radius:10px"><input type="password" placeholder="Password" style="display:block;width:90%;padding:12px;margin:8px 0;border-radius:`
- **L11912** (1 match): `d.innerHTML='<h3>اللغة</h3>'+['العربية','English','हिन्दी','اردو'].map(function(l){return '<button style="padding:10px 18px;margin:6px;border-radius:999px;cursor:pointer">'+l+'</button>';}).join('');`
- **L11914** (1 match): `d.innerHTML='<h3>Free — $0</h3><p>حصة متجددة كل 24 ساعة Rolling 24 Hours.</p><h3>Pro — خصم 50% لمدة 12 شهر</h3><p>شهري: $7.99 بدل $15.98. سنوي: $95.88 بدل $191.76 في السنة الأولى، وبعد 12 شهر يرجع السعر المرجعي.</p><button style="padding:12px 24px;border-radiu`
- **L11916** (1 match): `d.innerHTML='<p>DOMA تطبيق ذكاء اصطناعي عربي أولًا: محادثة وبحث وكتابة وبرمجة وملفات وصور وصوت، بجزء Free وجزء Pro وجزء Business. الشركة المطوّرة: Aura LLC — Wyoming, USA. المالك والمطوّر: Mostafa Mahmoud Wahdan.</p>';`
- **L11952** (1 match): `d.innerHTML='<p>'+goals[title.textContent]+'</p>';body.appendChild(d);}`
- **L11965** (1 match): `d.innerHTML='<p><strong>DOMA</strong> برنامج ذكاء اصطناعي عربي أولًا للمحادثة والبحث والكتابة والبرمجة والملفات والصور والصوت.</p><p><strong>المالك:</strong> Aura LLC — Wyoming, USA. <strong>البراند:</strong> Aura 8. <strong>المطوّر:</strong> مصطفى محمود.</p>'`
- **L11967** (1 match): `d.innerHTML='<h3>سياسة الاستخدام والشروط</h3><p>باستخدامك DOMA فأنت توافق على الاستخدام العادل: حصة لكل مستخدم، تنبيهات عند 50% و75% و90%، وإيقاف العمليات عند 100% حتى التجديد أو الترقية دون إغلاق حسابك.</p><p>يُحظر مطلقًا استغلال الأطفال، والمحتوى الإباحي الص`
- **L11969** (1 match): `d.innerHTML='<p><strong>التفاصيل:</strong> محادثاتك وملفاتك خاصة بك، لا بيع للبيانات، عزل كامل بين المستخدمين، حماية الجلسات وتسجيل الدخول، لا مفاتيح سرية في الواجهة، إبلاغك عند استخدام مزود خارجي، وحقك في حذف بياناتك في أي وقت.</p>';`
- **L11971** (1 match): `d.innerHTML='<p><strong>التفاصيل:</strong> الذاكرة محلية على جهازك حاليًا وتساعد DOMA تفهم سياقك وتفضيلاتك. تقدر تشوفها وتمسحها أو تصدّرها، والمزامنة السحابية اختيارية بعد تسجيل الدخول.</p>';`
- **L11973** (1 match): `d.innerHTML='<p>اختر لغتك: العربية، English، हिन्दी (هندي)، اردو (أردو).</p>';`
- **L12051** (1 match): `d.innerHTML='<div class="body">وعليكم السلام ورحمة الله وبركاته يا مصطفى، أنا دوما. اسألني عن أي حاجة وأنا أرد عليك.</div>';`
- **L12076** (1 match): `sizes.forEach(function(z){var b=document.createElement('button');b.style.cssText='padding:14px;border-radius:14px;cursor:pointer;min-width:130px';b.innerHTML='<b>'+z[0]+'</b><br>'+z[1]+'<br>'+z[2];`
- **L12119** (1 match): `body.innerHTML='<h2>'+sections[k].t+'</h2>'+sections[k].h;panel.style.display='block';`
- **L12132** (1 match): `d.innerHTML='<label>المدة بالثواني<input id="domaVideoDuration" type="number" value="69" style="'+F+'"></label><label>عدد المشاهد<input id="domaVideoScenes" type="number" value="5" style="'+F+'"></label><p id="domaVideoDurMeta"></p>';`
- **L12409** (1 match): `acc.setAttribute('aria-label','Account');acc.innerHTML=ICON.person;`
- **L12420** (1 match): `home.innerHTML='<h2>عندك أفكار جديدة<br>نستكشفها؟</h2><div class="doma-suggest">'`
- **L12443** (1 match): `ct.innerHTML='<button type="button" class="active" id="domaModeChat">Chat</button>'`
- **L12466** (1 match): `head.innerHTML='<span class="doma-side-name">DOMA</span>'`
- **L12479** (1 match): `rows.innerHTML=''`
- **L12507** (1 match): `chat.innerHTML=ICON.edit+'<span>Chat</span>';`
- **L12590** (1 match): `box.innerHTML='<div class="doma-side-label">DOMA</div>';`
- **L12599** (1 match): `h.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/><path d="M12 8v4l3 2"/></svg><span>History</span>';`
- **L12619** (1 match): `box.innerHTML='<button type="button" disabled style="padding:12px;border-radius:14px;border:1px solid #334;background:#101828;color:#9aa0aa;font-size:14px">بوابة الدفع — غير مفعّلة بعد، مفيش دفع حقيقي دلوقتي</button>'`
- **L12671** (1 match): `st.innerHTML='المحرك: <b>بيفحص الاتصال…</b>';`
- **L12677** (1 match): `st.innerHTML='المحرك: <b>متصل</b> ('+((Date.now()-t0)/1000).toFixed(1)+' ثانية)';`
- **L12680** (1 match): `st.innerHTML='المحرك: <b>غير متصل من هنا</b> — افتح دوما من Chrome أو التطبيق، عارض الملفات بيمنع الاتصال';`
- **L12692** (1 match): `row.innerHTML='<button type="button" data-lang="ar">العربية</button><button type="button" data-lang="en">English</button>';`
- **L12798** (1 match): `row.innerHTML='<label style="display:block;font-size:13px;margin-bottom:6px">محرك صور DOMA الخاص (لينك الـworker بتاعنا)</label>'`
- **L12829** (1 match): `row.innerHTML='<label style="display:flex;gap:10px;align-items:center;font-size:13.5px;cursor:pointer">'`
- **L12876** (1 match): `row.innerHTML='<label style="display:flex;gap:10px;align-items:center;font-size:13.5px;cursor:pointer">'`
- **L13088** (2 matches): `<script id="doma-master-sanitizer">window.domaSanitizeHtml=function(html){try{var d=new DOMParser().parseFromString(String(html||""),"text/html");d.querySelectorAll("script,style,iframe,object,embed,form,input,meta,base,link").forEach(function(e){e.remove()});`

## Required classification for every occurrence
1. Sink type and exact operation.
2. Data source (constant / user input / provider output / stored history / URL / file metadata / external page).
3. Whether data is escaped, sanitized, or trusted by construction.
4. Whether scriptable markup or event attributes can reach the sink.
5. Runtime path and user interaction that reaches it.
6. Decision: replace with DOM/text APIs, apply context-appropriate sanitization, or document trusted-static use.
7. Regression test ID and evidence.

## Status
**UNCLASSIFIED — do not interpret the count as 110 exploitable vulnerabilities or as remediation.** The current static scan found a sanitizer definition but no direct sanitizer call sites. All occurrences remain pending individual review.

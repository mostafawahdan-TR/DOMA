/* V47.4: owner Mac screenshots 02:40 (v57).
   1) «الفيل الأفريقي» image search returned villas (free-model translation
      turned elephant into villa; no relevance filter).
   2) Broken image card showed the browser "?" icon (no onerror).
   3) Composer kept the sent text (late dictation result refilled it /
      voice-loop send never cleared it).
   4) Repeated «لقيت لك 12 صورة» assistant turn. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
let pass=0,fail=0;function check(n,c){console.log(c?'PASS':'FAIL',n);c?pass++:fail++;}

/* extract the pure helpers and run them */
const seg=html.slice(html.indexOf('var IMG_AR_TERMS'),html.indexOf('function findRealImages'));
const ctx={};vm.createContext(ctx);vm.runInContext(seg,ctx);
const plan=ctx.imageQueryPlan('الفيل الأفريقي هو ده الفيل الأفريقي');
check('elephant subject -> African elephant query',plan.query==='African elephant');
check('elephant plan deterministic (model bypassed)',plan.deterministic===true&&plan.head==='elephant');
check('lion subject -> lion',ctx.imageQueryPlan('أسد').query==='lion');
check('explicit villa stays villa',ctx.imageQueryPlan('فيلا').head==='villa');
check('villa result rejected for elephant',
  ctx.imageRelevant({title:'The African Villa',page:'https://x'},plan)===false);
check('el jem villa forum rejected',
  ctx.imageRelevant({title:'el jem museum african villa forum'},plan)===false);
check('Villa Lewaro rejected',
  ctx.imageRelevant({title:'Villa Lewaro Irvington from northeast'},plan)===false);
check('elephant result kept',
  ctx.imageRelevant({title:'African elephant in the savanna'},plan)===true);
check('Loxodonta synonym kept',
  ctx.imageRelevant({title:'Loxodonta africana'},plan)===true);
check('unknown subject: no filter invented',
  ctx.imageRelevant({title:'anything'},ctx.imageQueryPlan('حاجة غريبة'))===true);
check('findRealImages applies relevance filter',
  html.includes('imageRelevant(im,plan)'));
check('doImageFind bypasses model for deterministic plan',
  html.includes('plan.deterministic&&plan.query?Promise.resolve(plan.query)'));
check('model translation cannot override known head noun',
  html.includes('qEn.toLowerCase().indexOf(plan.head)<0'));

/* broken images */
check('image card hides itself on error',
  html.includes("onerror=\"var c=this.closest(\\'.img-card\\');if(c)c.style.display=\\'none\\'\""));
check('generated image hides on error',
  html.includes('class="gen-img"')&&/gen-img[^>]*onerror=/.test(html));

/* composer clear */
check('send invalidates late dictation refill',
  html.includes('recToken++; voiceSuppress=true; recBase="";'));
check('dictation onresult respects token/suppress',
  html.includes('if(myToken!==recToken||voiceSuppress)return;'));
check('native voice callback respects suppress',
  html.includes('window.__domaVoice=function(text){if(voiceSuppress)return;'));
check('sendText clears composer holding sent text (voice loop)',
  html.includes('_inp.value.trim()===text')&&html.includes('_inp.value="";autoGrow();updateSendBtn();'));
check('composer still clears on normal send',
  html.includes('input.value=""; autoGrow();'));
check('Enter behavior untouched (Ctrl/Cmd+Enter sends)',
  html.includes('composerKeyAction(e)==="send"'));

/* duplicate turn */
check('finishAssistant drops identical consecutive assistant turn',
  html.includes('duplicate turn dropped'));

/* version + registry */
check('version v58',html.includes('var DOMA_VERSION="v59"'));
check('sw v58',fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8').includes('doma-v59'));
check('V47.4 registry seed',html.includes('"V47.4"')&&
  html.includes('DOMA-V57-1-IMAGE-RELEVANCE-COMPOSER-FIX-2026-12-20.md'));

/* structure: every script block compiles, no leaked code (v57 lesson) */
const blocks=[];let outside='',rest=html;
while(true){
  const open=rest.search(/<script(?=[\s>])/i);
  if(open<0){outside+=rest;break;}
  outside+=rest.slice(0,open);
  const tagEnd=rest.indexOf('>',open);
  const close=rest.toLowerCase().indexOf('</script',tagEnd);
  blocks.push(rest.slice(tagEnd+1,close));
  rest=rest.slice(rest.indexOf('>',close)+1);
}
let allCompile=true;
blocks.forEach(function(b){try{new vm.Script(b);}catch(e){allCompile=false;}});
check('every script block compiles',allCompile);
check('no leaked code outside scripts',!/frame\.style\.display/.test(outside));

/* understanding before tools (owner clarification): correction and
   source questions are conversation with context, not tool runs */
const cseg=html.slice(html.indexOf('function convFold'),
  html.indexOf('function extractImageText'));
const cctx={};vm.createContext(cctx);vm.runInContext(cseg,cctx);
const hist=[{role:'user',content:'هات صور الفيل الأفريقي'},
  {role:'assistant',content:'لقيت لك 12 صورة حقيقية'}];
const corr=cctx.classifyConversationIntent('الفيل الأفريقي هو ده الفيل الأفريقي',hist);
check('correction statement is conversation, no tool',
  corr.kind==='conversation'&&!corr.tool&&corr.reason==='correction-statement');
const src=cctx.classifyConversationIntent('أنت بتجيب المعلومات دي منين',hist);
check('source question is conversation, no tool',
  src.kind==='conversation'&&!src.tool&&src.reason==='source-question');
check('explicit image request still image search',
  cctx.classifyConversationIntent('هات صور الفيل الأفريقي',hist).tool==='imageSearch');
check('explicit sources request still search',
  cctx.classifyConversationIntent('ابحث عن مصادر عن البرتغال',hist).tool==='search');
check('conversation overrides tool section mode',
  html.includes('if(!vis&&convIntent.kind==="conversation")mode="chat";'));
check('source question answered from actual previous sources',
  html.includes('function sourceAnswerFor(conv)')&&
  html.includes('convIntent.reason==="source-question"'));

/* composer icons: mic=dictate, ear=voice conversation, arrow=send */
check('mic button is dictation with clear title',
  html.includes('تسجيل/إملاء — دوس ابدأ، دوس تاني وقف وحط النص')&&
  html.includes('icon(recording?"stop":"dictate",21)'));
check('ear button is voice conversation',
  html.includes('icon("ear",21)')&&
  html.includes('محادثة صوتية — دوس واتكلم وDOMA يرد بصوت'));
check('send arrow always send (never talk/mic)',
  html.includes('btn.innerHTML=icon(busy?"stop":"send",21)')&&
  html.includes('send arrow never starts the mic'));
check('recording status line clear, not permanent clutter',
  html.includes('id="recStatus"')&&
  html.includes('بيسجل… دوس المايك للإيقاف وحط النص، أو سهم الإرسال للإرسال على طول')&&
  html.includes('rs.style.display=recording?"block":"none"'));
check('record-stop-send flow: send stops recording + clears',
  html.includes('recToken++; voiceSuppress=true; recBase="";')&&
  html.includes('if(recording)stopRecording();')&&
  html.includes('input.value=""; autoGrow();'));

console.log(`v58: ${pass} PASS / ${fail} FAIL`);
process.exit(fail?1:0);

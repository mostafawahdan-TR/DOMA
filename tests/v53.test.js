/* V46.5 exact in-image text overlay (REQ-IMG-001) */
const fs=require('fs'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
let pass=0,fail=0;function check(n,c){console.log(c?'PASS':'FAIL',n);c?pass++:fail++;}
function extract(name,next){const a=html.indexOf('function '+name),b=html.indexOf('function '+next,a);return html.slice(a,b);}
eval(extract('wrapOverlayText','toEnglishPrompt'));
const plan=planTextOverlay(1024,1024,'بيتزتنا من برا الغلاف الجوي');
check('arabic slogan plan rtl',plan&&plan.rtl===true&&plan.text==='بيتزتنا من برا الغلاف الجوي');
check('banner inside image bottom',plan.bannerY>0&&plan.bannerY+plan.bannerH===1024&&plan.bannerH<=1024*0.34);
check('font readable size',plan.fontSize>=28&&plan.lineHeight>plan.fontSize);
check('empty text no overlay',planTextOverlay(1024,1024,'  ')===null);
check('bad dims no overlay',planTextOverlay(0,1024,'نص')===null);
const long=planTextOverlay(832,1472,'هذا شعار عربي طويل جدا يحتاج التفافا على أكثر من سطر واحد داخل الصورة المولدة بشكل واضح ومقروء تماما');
check('long text wraps <=3 lines',long.lines.length>=2&&long.lines.length<=3);
check('wrap preserves words',wrapOverlayText(x=>x.length*10,'one two three four',70).join(' ')==='one two three four');
check('english plan ltr',planTextOverlay(1024,1024,'Fresh Pizza').rtl===false);
(async()=>{
  const blob={size:5000,type:'image/jpeg'};
  check('no text returns same blob',await overlayTextOnImage(blob,'')===blob);
  check('no document returns same blob',await overlayTextOnImage(blob,'بيتزتنا')===blob);
  /* provider must not render letters; overlay applied in both paths */
  check('provider told no letters',html.includes('no text, no letters, no words anywhere in the image'));
  check('old calligraphy prompt gone',!html.includes('large stylish Arabic calligraphy banner'));
  check('overlay in doImageGen',(html.match(/overlayTextOnImage\(res\.blob,spec\.text\)/g)||[]).length===1);
  check('overlay in imageTask',(html.match(/overlayTextOnImage\(res\.blob,imgText\)/g)||[]).length===1);
  check('overlay failure falls back to original',html.includes('.catch(function(){return blob;})'));
  check('version v53',html.includes('var DOMA_VERSION="v54"'));
  const sw=fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8');
  check('sw v53',sw.includes("doma-v54"));
  const a=html.indexOf('/*V46-START*/'),b=html.indexOf('/*V46-END*/');
  eval(html.slice(a,b));const M=DOMA_MEM;const m=M.seedMemory();
  const r=m.requirements.find(x=>x.id==='REQ-IMG-001');
  check('REQ-IMG-001 linked V46.5 + v53 test',r.linked_releases.includes('V46.5')&&r.tests.some(t=>t.id==='tests/v53.test.js'));
  check('still reported not verified',r.verification_status==='reported');
  check('V46.5 version seeded reported',m.versions.some(x=>x.version==='V46.5'&&M.confidenceOf(x)==='reported'));
  const merged=M.migrate(JSON.parse(JSON.stringify(m)));
  check('merge idempotent no dup version',merged.versions.filter(x=>x.version==='V46.5').length===1);
  console.log(`v53: ${pass} PASS / ${fail} FAIL`);
  process.exit(fail?1:0);
})();

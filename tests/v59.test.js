/* V47.5: owner screenshot 02:50 (v58).
   1) Generated image: elephant standing on another elephant (no realism
      constraints in the generation prompt).
   2) No working image download (cross-origin <a download> opens a tab).
   3) Composer icons: duplicate ears, white ear instead of a clear send
      arrow (mic/wave icon paths were copies of the ear path). */
const fs=require('fs'),path=require('path'),vm=require('vm');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
let pass=0,fail=0;function check(n,c){console.log(c?'PASS':'FAIL',n);c?pass++:fail++;}

/* pure helpers */
const seg=html.slice(html.indexOf('function imageFileName'),
  html.indexOf('function generateImage'));
const ctx={console};vm.createContext(ctx);vm.runInContext(seg,ctx);
check('filename from subject with ext',ctx.imageFileName('African elephant','https://x/y.png')==='african-elephant.png');
check('filename default jpg',ctx.imageFileName('','https://image.pollinations.ai/prompt/x?width=1')==='doma-image.jpg');
check('filename sanitized',ctx.imageFileName('a/b c!','https://x/y.jpeg')==='a-b-c.jpg');
const rp=ctx.realisticImagePrompt('an African elephant in the savanna');
check('realism: natural anatomy',rp.includes('natural anatomy and proportions'));
check('realism: exact subject and count',rp.includes('exactly the requested subject and count'));
check('realism: no stacking by default',rp.includes('no animal or person standing on, stacked on or overlapping another'));
check('realism: no fused bodies',rp.includes('no duplicated, merged or fused bodies'));
const rpStack=ctx.realisticImagePrompt('a cat standing on a dog, funny');
check('explicit stacking request kept',!rpStack.includes('no animal or person standing on'));
check('explicit stacking still anatomy-safe',rpStack.includes('natural anatomy'));
check('generateImage applies realism prompt',
  html.includes('var full=realisticImagePrompt(promptEn)'));
check('download fetches blob and saves with filename',
  html.includes('function downloadImageFile(url,filename)')&&
  html.includes('a.href=URL.createObjectURL(blob);a.download=name;'));
check('download falls back to opening source on CORS failure',
  html.includes('window.open(safe,"_blank","noopener,noreferrer")'));
check('download button html carries url+name',
  html.includes('data-img-download="1"')&&html.includes('data-name="'));
check('generated image has download button under it',
  html.includes('imageDownloadBtnHtml(msg.genImage.url,msg.genImage.subject'));
check('real photo card has download button',
  html.includes('imageDownloadBtnHtml(im.full||im.thumb,im.title)'));
check('no cross-origin download anchor left for images',
  !/rel="noopener noreferrer" download>/.test(html));
check('delegated download click handler wired',
  html.includes('closest("[data-img-download]")')&&
  html.includes('downloadImageFile(b.getAttribute("data-url"),b.getAttribute("data-name"))'));
check('download button prominent styled',html.includes('.img-download-btn{'));

/* icons distinct */
const iconsSeg=html.slice(html.indexOf('var ICONS = {'),html.indexOf('function icon(name'));
const ictx={};vm.createContext(ictx);vm.runInContext(iconsSeg,ictx);
const I=ictx.ICONS;
check('mic icon is a microphone, not ear',I.mic!==I.ear&&I.mic.includes('<rect'));
check('wave icon is bars, not ear',I.wave!==I.ear);
check('ear used once (voice conversation)',html.includes('$("voiceConvBtn").innerHTML=icon("ear",21)'));
check('send icon is clear arrow-up',I.send.includes('M12 20V5'));
check('send button always arrow/stop',html.includes('btn.innerHTML=icon(busy?"stop":"send",21)'));
check('mic button dictation icon',html.includes('icon(recording?"stop":"dictate",21)'));

/* structure: every script block compiles, no leaked code (v57 guard) */
const blocks=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
let bad=0;blocks.forEach(b=>{try{new vm.Script(b);}catch(e){bad++;}});
check('all script blocks compile ('+blocks.length+')',bad===0);
const noScript=html.replace(/<script>[\s\S]*?<\/script>/g,'');
check('no leaked code text',!noScript.includes('frame.style.display'));
check('version v59',html.includes('var DOMA_VERSION="v59"'));
check('sw v59',fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8').includes('doma-v59'));
check('registry V47.5 seed reported',html.includes('version:"V47.5"')&&html.includes('service_worker:"doma-v59"'));

console.log(`v59: ${pass} PASS / ${fail} FAIL`);
process.exit(fail?1:0);

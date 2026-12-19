/* V47.3 urgent fix: blank page + leaked code (owner screenshot 02:31).
   Root cause was the V56 module inserted inside a string literal in the
   main script, splitting it: main script syntax-broken, init() never ran,
   and the tail of the main script rendered as page text.
   This suite parses index.html the way a browser does (a script element's
   content ends at the first </script>) and fails if any block does not
   compile or any code leaks outside script elements. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
let pass=0,fail=0;function check(n,c){console.log(c?'PASS':'FAIL',n);c?pass++:fail++;}

/* browser-faithful script extraction */
const blocks=[];let outside='',rest=html;
while(true){
  const open=rest.search(/<script(?=[\s>])/i);
  if(open<0){outside+=rest;break;}
  outside+=rest.slice(0,open);
  const tagEnd=rest.indexOf('>',open);
  const close=rest.toLowerCase().indexOf('</script',tagEnd);
  if(close<0){blocks.push(rest.slice(tagEnd+1));rest='';break;}
  blocks.push(rest.slice(tagEnd+1,close));
  const closeEnd=rest.indexOf('>',close);
  rest=rest.slice(closeEnd+1);
}
check('script blocks extracted',blocks.length>=17);
let allCompile=true;
blocks.forEach(function(b,i){
  try{new vm.Script(b);}catch(e){allCompile=false;console.log('  block',i,'syntax fail:',e.message.split('\n')[0]);}
});
check('every script block compiles (no extraction artifact)',allCompile);
check('no leaked code text outside scripts',
  !/frame\.style\.display/.test(outside)&&!/runBtn\.textContent/.test(outside)&&!/input=\$\("input"\)/.test(outside));
check('no stray script markers in page text',!/<\/script/.test(outside));

/* the exact string literal that was split is intact again */
check('srcdoc string literal intact',
  html.includes('+"<\\/script></body></html>";'));

/* V56 module sits in its own script element, after the main init script */
const initBlock=blocks.findIndex(b=>b.includes('DOMContentLoaded')&&b.includes('init()'));
const v56Block=blocks.findIndex(b=>b.includes('/*V56-START*/'));
check('main init script present',initBlock>=0);
check('V56 module in separate later script block',v56Block>initBlock);
check('voice UI wiring in own block after V56',
  blocks.findIndex(b=>b.includes('Voice conversation UI wiring'))>v56Block);
check('main script still defines init + composer wiring',
  blocks[initBlock].includes('function init(')&&blocks[initBlock].includes('var input=$("input")'));

/* DOM the owner saw blank: content + composer + icons must exist in markup */
['id="input"','id="sendBtn"','id="micBtn"','id="voiceConvBtn"','id="threadInner"','id="plusBtn"']
  .forEach(function(id){check('markup has '+id,html.includes(id));});
/* icons are JS-rendered by renderChrome()/icon() — the blank circles in the
   screenshot were init() never running; assert that render path is intact */
check('icon render path intact (renderChrome fills composer icons)',
  html.includes('$("plusBtn").innerHTML=icon("plus",24)')&&
  /function icon\(/.test(html)&&html.includes('renderChrome();'));

check('version v57',html.includes('var DOMA_VERSION="v57"'));
check('sw v57',fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8').includes('doma-v57'));
check('V47.3 registry seed',html.includes('"V47.3"')&&html.includes('DOMA-V56-1-BLANK-CODE-LEAK-FIX-2026-12-20.md'));
console.log(`v57: ${pass} PASS / ${fail} FAIL`);
process.exit(fail?1:0);

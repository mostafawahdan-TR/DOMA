/* v68: localStorage quota recovery — strip old embedded images, keep text. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
let pass=0,fail=0;const check=(n,c)=>{c?pass++:(fail++,console.log('FAIL',n));};
const blocks=[];let outside='',rest=html;
while(true){const o=rest.search(/<script(?=[\s>])/i);if(o<0){outside+=rest;break;}
outside+=rest.slice(0,o);const te=rest.indexOf('>',o);
const c=rest.toLowerCase().indexOf('</script',te);
blocks.push(rest.slice(te+1,c));rest=rest.slice(rest.indexOf('>',c)+1);}
let bad=0;blocks.forEach(b=>{try{new vm.Script(b);}catch(e){bad++;}});
check('all blocks compile, no leak',bad===0&&!outside.includes('frame.style.display'));
check('REC/CORE/VOICE preserved',html.includes('DOMA_REC')&&html.includes('DOMA_CORE')&&html.includes('DOMA_VOICE')&&html.includes('recComposerEdited'));
const main=blocks.find(b=>b.includes('function trimEmbeddedImages'));
const seg=main.slice(main.indexOf('var saveWarned'),main.indexOf('function t(){'));
const big='data:image/png;base64,'+'A'.repeat(60000);
function mkCtx(limit){
  const store={};let toasts=[];
  const ctx={console,LS_KEY:'k',isAr:()=>true,toast:m=>toasts.push(m),
    S:{lang:'ar',history:[
      {id:'new',title:'new',messages:[{role:'assistant',content:'newest reply',images:[{thumb:big,full:big}]}]},
      {id:'old',title:'old',messages:[{role:'assistant',content:'old important text',images:[{thumb:big,full:'https://x.example/a.jpg'}]}]}
    ]},
    localStorage:{setItem:(k,v)=>{if(v.length>limit)throw new Error('QuotaExceeded');store[k]=v;},
                  getItem:k=>store[k]||null}};
  vm.createContext(ctx);vm.runInContext(seg,ctx);
  return {ctx,store,toasts};
}
let r=mkCtx(130000);
check('save recovers after trim',r.ctx.save()===true);
check('old text kept',JSON.parse(r.store.k).history[1].messages[0].content==='old important text');
check('old embedded stripped, remote kept',JSON.parse(r.store.k).history[1].messages[0].images[0].thumb===''&&JSON.parse(r.store.k).history[1].messages[0].images[0].full==='https://x.example/a.jpg');
check('newest image kept first stage',JSON.parse(r.store.k).history[0].messages[0].images[0].thumb===big);
check('honest toast shown',r.toasts.length===1);
r=mkCtx(2000);
check('save recovers stage2',r.ctx.save()===true&&JSON.parse(r.store.k).history[0].messages[0].content==='newest reply');
r=mkCtx(10);
check('impossible quota returns false',r.ctx.save()===false);
console.log('v68:',pass,'PASS /',fail,'FAIL');
process.exit(fail?1:0);

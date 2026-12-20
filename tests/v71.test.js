/* v71: cloud-merge persist must use quota recovery without sync loop. */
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
check('REC/CORE/VOICE/SKILLS preserved',html.includes('DOMA_REC')&&html.includes('DOMA_CORE')&&html.includes('DOMA_VOICE')&&html.includes('DOMA_SKILLS'));
check('sync merge uses persistLocal, no silent direct write',
  html.includes('persistLocal(); /* quota recovery')&&
  !html.includes('try{ localStorage.setItem(LS_KEY,JSON.stringify(S)); }catch(e){}'));
const main=blocks.find(b=>b.includes('function trimEmbeddedImages'));
const seg=main.slice(main.indexOf('var saveWarned'),main.indexOf('function t(){'));
check('persistLocal itself never schedules sync',
  !seg.slice(seg.indexOf('function persistLocal'),seg.indexOf('function save()')).includes('scheduleSync'));
const big='data:image/png;base64,'+'A'.repeat(60000);
function mkCtx(limit){
  const store={};let toasts=[],syncs=0;
  const ctx={console,LS_KEY:'k',isAr:()=>true,toast:m=>toasts.push(m),
    scheduleSync:()=>{syncs++;},
    S:{lang:'ar',history:[
      {id:'new',title:'new',messages:[{role:'assistant',content:'newest reply',images:[{thumb:big}]}]},
      {id:'old',title:'old',messages:[{role:'assistant',content:'old important text',images:[{thumb:big,full:'https://x.example/a.jpg'}]}]}
    ]},
    localStorage:{setItem:(k,v)=>{if(v.length>limit)throw new Error('QuotaExceeded');store[k]=v;},
                  getItem:k=>store[k]||null}};
  vm.createContext(ctx);vm.runInContext(seg,ctx);
  return {ctx,store,toasts,get syncs(){return syncs;}};
}
let r=mkCtx(70000);
check('persistLocal recovers after trim (sync-merge path)',r.ctx.persistLocal()===true);
check('persistLocal does not schedule sync',r.syncs===0);
check('old text kept, embedded stripped, remote kept',
  JSON.parse(r.store.k).history[1].messages[0].content==='old important text'&&
  JSON.parse(r.store.k).history[1].messages[0].images[0].thumb===''&&
  JSON.parse(r.store.k).history[1].messages[0].images[0].full==='https://x.example/a.jpg');
r=mkCtx(1000000);
check('save() persists and schedules sync once',r.ctx.save()===true&&r.syncs===1);
r=mkCtx(10);
check('impossible quota: save false, no sync scheduled',r.ctx.save()===false&&r.syncs===0);
check('impossible quota warns honestly',r.toasts.length===1);
console.log('v71:',pass,'PASS /',fail,'FAIL');
process.exit(fail?1:0);

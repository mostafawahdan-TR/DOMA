const fs=require('fs'),path=require('path'),vm=require('vm');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
let pass=0,fail=0;const check=(n,c)=>{c?pass++:(fail++,console.log('FAIL',n));};
const blocks=[];let rest=html;
while(true){const o=rest.search(/<script(?=[\s>])/i);if(o<0)break;const te=rest.indexOf('>',o);
const c=rest.toLowerCase().indexOf('</script',te);blocks.push(rest.slice(te+1,c));rest=rest.slice(rest.indexOf('>',c)+1);}
let bad=0;blocks.forEach(b=>{try{new vm.Script(b);}catch(e){bad++;}});
check('compile',bad===0);
const ctx={console,window:{}};vm.createContext(ctx);
vm.runInContext(blocks.find(b=>b.includes('DOMA_CODE_INTEL')),ctx);
const C=ctx.window.DOMA_CODE_INTEL,E=ctx.window.DOMA_EVAL;
const files={'a.js':'function alpha(){return beta();} function beta(){return 1;} alpha(); var DOMA_X=(function(){})();',
 'b.js':'function gamma(){alpha();} eval("x")'};
const idx=C.indexFiles(files);
check('index symbols/modules',idx.symbols.alpha&&idx.symbols.DOMA_X&&idx.stats.functions===3);
check('search ranked',C.search(idx,'alp')[0].symbol.name==='alpha');
check('impact callers',C.impact(idx,'alpha',files).files.length===2);
check('risk scan',idx.risks.some(r=>r.kind==='eval'));
check('complexity',C.complexity('if(a&&b){for(;;){}}').branches>=3);
check('plan gates',C.planTask('alpha fix',idx).gates.length===3);
check('eval good ar',E.score('اشرح الفيل','الفيل الأفريقي حيوان ضخم يعيش في السافانا وله خرطوم طويل').verdict!=='fail');
check('eval garble',E.score('اشرح','ответ عربي طويل كفاية للاختبار هنا').issues.includes('foreign-script-garble'));
check('eval sources',E.score('ابحث','رد من غير مصادر طويل كفاية هنا تماما',{needsSources:true}).issues.includes('missing-sources'));
check('eval compare',E.compare('اشرح الفيل','كنموذج لغوي مش أبلكيشن','الفيل الأفريقي حيوان ضخم يعيش في السافانا الأفريقية').improved);
console.log('v70:',pass,'PASS /',fail,'FAIL');process.exit(fail?1:0);

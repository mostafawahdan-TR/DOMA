/* DOMA V44 search intelligence, evidence & financial accuracy tests. */
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
let fail=0;
function check(n,c){console.log((c?'PASS':'FAIL'),n);if(!c)fail++;}
function near(a,b){return Math.abs(a-b)<0.005;}
const a=html.indexOf('/*V44-START*/'),b=html.indexOf('/*V44-END*/');
check('v44 module present',a>0&&b>a);
eval(html.slice(a,b));
/* providers truth */
check('keyless providers configured',DOMA_SEARCH_PROVIDERS.filter(p=>!p.keyRequired).every(p=>p.configured));
check('key providers blocked not operational',DOMA_SEARCH_PROVIDERS.filter(p=>p.keyRequired).every(p=>!p.configured&&p.blocked));
check('brave/tavily/serper/places blocked',['brave-search','tavily','serper','google-places'].every(id=>DOMA_SEARCH_PROVIDERS.find(p=>p.id===id).configured===false));
/* evidence */
check('live verified class',classifyEvidence({liveRetrieved:true,sourceUrl:'https://x'})==='LIVE_VERIFIED');
check('source verified class',classifyEvidence({sourceUrl:'https://x'})==='SOURCE_VERIFIED');
check('model knowledge class',classifyEvidence({})==='MODEL_KNOWLEDGE');
check('estimate class',classifyEvidence({estimate:true})==='ESTIMATE');
check('requires confirmation class',classifyEvidence({needsConfirmation:true,liveRetrieved:true,sourceUrl:'https://x'})==='REQUIRES_CONFIRMATION');
check('footer live',evidenceFooter([{url:'https://x'}],false).includes('LIVE_VERIFIED'));
check('footer no source',evidenceFooter([],true).includes('REQUIRES_CONFIRMATION'));
/* search runner: success, cache, dedupe, timeout partial, failure, empty, malformed */
(async()=>{
 let calls=0;
 const runner=createSearchRunner(async q=>{calls++;return[{title:q,url:'https://example.com'}];},{ttlMs:60000});
 const r1=await runner.run('ابحث عن الكويت');
 const r2=await runner.run('ابحث عن الكويت');
 check('runner success + cache hit no repeat call',r1.length===1&&r2===r1&&calls===1);
 let calls2=0;
 const runner2=createSearchRunner(async()=>{calls2++;await new Promise(r=>setTimeout(r,30));return[1];});
 const [d1,d2]=await Promise.all([runner2.run('same'),runner2.run('same')]);
 check('duplicate query deduped in-flight',calls2===1&&d1===d2);
 const runner3=createSearchRunner(async(q,o)=>{o.onPartial([{title:'partial'}]);await new Promise(r=>setTimeout(r,200));return[1,2];});
 const partial=await runner3.run('slow',{overallTimeoutMs:30});
 check('overall timeout returns partial, no infinite wait',partial.timedOut===true&&partial[0].title==='partial');
 const runner4=createSearchRunner(async()=>{throw new Error('provider down');});
 let threw=false; try{await runner4.run('x');}catch(e){threw=true;}
 check('provider failure surfaces, no fake success',threw);
 const runner5=createSearchRunner(async()=>[]);
 check('empty results handled',(await runner5.run('nothing')).length===0);
 const runner6=createSearchRunner(async()=>{throw new SyntaxError('bad json');});
 let malformed=false; try{await runner6.run('x');}catch(e){malformed=e instanceof SyntaxError;}
 check('malformed response surfaces',malformed);
 /* cache expiration */
 let c7=0; const runner7=createSearchRunner(async()=>{c7++;return[c7];},{ttlMs:20});
 await runner7.run('q'); await new Promise(r=>setTimeout(r,35)); await runner7.run('q');
 check('cache expires',c7===2);
 /* progress stages are real callbacks */
 const stages=[]; const runner8=createSearchRunner(async()=>[1]);
 await runner8.run('q',{onProgress:s=>stages.push(s)});
 check('progress stages preparing/contacting/verifying/done',JSON.stringify(stages)===JSON.stringify(['preparing','contacting','verifying','done']));
 /* financial mandatory */
 const base={sellingPrice:25,landedCost:5,shippingCost:4,marketplaceFeePct:5,fixedExpenses:1200,currency:'USD'};
 const A=finCompute({...base,orders:30,advertisingSpend:400});
 const B=finCompute({...base,orders:70,advertisingSpend:1000});
 const C=finCompute({...base,orders:120,advertisingSpend:1800});
 check('fee 1.25',near(A.marketplaceFee,1.25));
 check('contribution per order 14.75',near(A.contributionPerOrder,14.75));
 check('A after ad 42.50',near(A.contributionAfterAdvertising,42.50));
 check('A net -1157.50',near(A.netProfit,-1157.50));
 check('B after ad 32.50',near(B.contributionAfterAdvertising,32.50));
 check('B net -1167.50',near(B.netProfit,-1167.50));
 check('C after ad -30',near(C.contributionAfterAdvertising,-30));
 check('C net -1230',near(C.netProfit,-1230));
 check('gross vs contribution distinct',near(A.grossMarginPerOrder,20)&&A.grossMarginPerOrder!==A.contributionPerOrder);
 const zero=finCompute({...base,orders:0,advertisingSpend:0});
 check('zero orders/ad net = -fixed',near(zero.netProfit,-1200)&&zero.customerAcquisitionCost===null);
 const full=finCompute({...base,marketplaceFeePct:100,orders:10,advertisingSpend:0});
 check('100% fee contribution negative, no break-even',full.contributionPerOrder<0&&full.breakEvenOrders===null);
 check('negative input rejected',finCompute({...base,sellingPrice:-1}).ok===false);
 check('invalid input rejected',finCompute({...base,sellingPrice:'abc'}).ok===false);
 check('missing cost rejected with name',finCompute({sellingPrice:25}).errors.includes('missing:landedCost'));
 check('fee over 100 rejected',finCompute({...base,marketplaceFeePct:101}).ok===false);
 const conv=finConvert(100,0.31,'USD','KWD');
 check('currency conversion explicit rate',conv.ok&&near(conv.result,31));
 check('bad conversion rejected',finConvert(100,0,'USD','KWD').ok===false);
 const be=finCompute({...base,orders:0,advertisingSpend:0});
 check('break-even ceil(1200/14.75)=82',be.breakEvenOrders===82);
 const vat=finCompute({...base,taxPct:15,orders:10,advertisingSpend:0});
 check('explicit tax input applied per order',near(vat.taxPerOrder,3.75));
 const ret=finCompute({...base,orders:100,advertisingSpend:0,returnsPct:10});
 check('returns reduce kept orders',near(ret.keptOrders,90));
 check('format exposes formula/evidence/excluded',finFormat(A,false).includes('ESTIMATE')&&finFormat(A,true).includes('مساهمة'));
 check('cash flow net equals net profit',near(A.cashFlow.net,A.netProfit));
 /* wiring */
 check('webSearch uses runner cache/dedupe',html.includes('_searchRunner.run(q,opts)'));
 check('doSearch real progress stages',html.includes('Contacting providers')&&html.includes('Verifying returned sources'));
 check('doSearch evidence instruction',html.includes('REQUIRES CONFIRMATION for prices'));
 check('SW v44',fs.readFileSync(path.join(ROOT,'sw.js'),'utf8').includes('doma-v47'));
 console.log(fail?('FAILURES '+fail):'ALL PASS');
 process.exit(fail?1:0);
})();

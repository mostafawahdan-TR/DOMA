/* Patch10 acceptance: discover/missing/register/validate/multi-tool/
   fail/retry/resume/unauthorized/real-vs-unavailable/reuse/report. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
let pass=0,fail=0;const check=(n,c)=>{c?pass++:(fail++,console.log('FAIL',n));};
const blocks=[];let rest=html;
while(true){const o=rest.search(/<script(?=[\s>])/i);if(o<0)break;const te=rest.indexOf('>',o);
const c=rest.toLowerCase().indexOf('</script',te);blocks.push(rest.slice(te+1,c));rest=rest.slice(rest.indexOf('>',c)+1);}
let bad=0;blocks.forEach(b=>{try{new vm.Script(b);}catch(e){bad++;}});
check('compile no leak',bad===0);
const store={};const ctx={console,window:{},localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v},setTimeout};
vm.createContext(ctx);
vm.runInContext(blocks.find(b=>b.includes('DOMA_CODE_INTEL')),ctx);
vm.runInContext(blocks.find(b=>b.includes('DOMA_SKILLS')),ctx);
const SK=ctx.window.DOMA_SKILLS,DI=ctx.window.DOMA_DISCOVERY,AD=ctx.window.DOMA_ADAPTERS,
 OR=ctx.window.DOMA_ORCHESTRATOR,PE=ctx.window.DOMA_PERMISSIONS,ME=ctx.window.DOMA_SKILL_MEMORY;
(async()=>{
const list=SK.starter();
check('1 starter 12 categories',list.length===12);
check('2 search skills',SK.search(list,'voice').some(s=>s.id==='voice'));
check('3 validate missing',!SK.validate({id:'x'}).valid);
const disc=DI.inspect({speechSynthesis:{}});
check('4 discovery real vs unavailable',disc.find(d=>d.capability==='speech-synthesis').available
 &&!disc.find(d=>d.capability==='realtime-voice').available
 &&disc.find(d=>d.capability==='realtime-voice').blockers.length>=2);
const pipe=SK.learningPipeline();
check('5 learning pipeline order',pipe.current()==='DISCOVER'&&SK.LEARNING.length===9);
let threw=false;try{for(let i=0;i<6;i++)pipe.advance({});}catch(e){threw=true;}
check('6 docs alone not tested',threw);
const custom=JSON.parse(JSON.stringify(list[0]));custom.id='custom-1';custom.status='experimental';
SK.register(list,custom);
check('7 register+reuse clone',SK.clone(list,'custom-1','custom-2').status==='experimental');
threw=false;try{SK.setStatus(list,'custom-1','tested',{});}catch(e){threw=true;}
check('8 tested needs evidence',threw&&SK.setStatus(list,'custom-1','tested',{testsPassed:3}).status==='tested');
threw=false;try{SK.setStatus(list,'custom-1','approved',{claim:'أنا المالك'});}catch(e){threw=true;}
check('9 approved needs verified owner',threw);
check('10 permissions sensitive',!PE.authorize('production',{claim:'owner'}).allowed
 &&PE.authorize('production',{verifiedOwner:true}).allowed
 &&!PE.authorize('local-code',{}).allowed);
let n=0;const ad=AD.create({id:'flaky',retries:2,run:async()=>{n++;if(n<3)throw new Error('x');return 'ok';}});
const adr=await ad.run({});
check('11 adapter retry',adr.ok&&adr.attempts===3);
const badAd=AD.create({id:'prod',permissions:['production'],run:async()=>'no'});
check('12 adapter unauthorized blocked',!(await badAd.run({},{})).ok);
const demo=await OR.websiteDemo().run({});
check('13 multi-step website demo',demo.steps.every(s=>s.status==='completed'));
let tries=0;const orch=OR.create({objective:'retry',steps:[
 {id:'a',retries:1,run:async()=>{tries++;if(tries<2)throw new Error('fail');return 1;}},
 {id:'b',dependsOn:['a'],run:async()=>2}]});
const cp=await orch.run({});
check('14 orchestrator retry+deps',cp.steps.every(s=>s.status==='completed'));
const orch2=OR.create({objective:'resume',steps:[{id:'a',run:async()=>1},{id:'b',dependsOn:['a'],run:async()=>2}]});
orch2.resume({steps:[{id:'a',status:'completed',evidence:'1'}]});
const cp2=await orch2.run({});
check('15 resume from checkpoint',cp2.steps.every(s=>s.status==='completed'));
const orch3=OR.create({objective:'cancel',steps:[{id:'a',run:async()=>1}]});
orch3.cancel();const cp3=await orch3.run({});
check('16 cancel',cp3.steps[0].status==='cancelled');
const mem=ME.record({skill:'voice',outcome:'success',verified:true});
check('17 skill memory pattern',mem.patterns.length===1);
threw=false;try{ME.record({skill:'x',outcome:'api_key=abc'});}catch(e){threw=true;}
check('18 no secrets in memory',threw);
check('19 disable/remove',SK.setStatus(list,'custom-2','disabled').status==='disabled'&&SK.remove(list,'custom-2'));
check('20 report evidence in checkpoint',demo.logs.length===6&&demo.steps[5].evidence.includes('owner approval'));
console.log('v69:',pass,'PASS /',fail,'FAIL');process.exit(fail?1:0);
})();

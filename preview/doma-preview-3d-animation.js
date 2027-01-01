/* DOMA Preview 3D motion layer — preserves the original GLB and welcome-heart pose.
   The source GLB has mostly static STEP clips. This adds continuous skeletal motion
   after AnimationMixer updates, without replacing the character or changing layout. */
import * as THREE from 'three';

(function boot(){
  const started=performance.now();
  const timer=setInterval(()=>{
    const mixer=window.DOMA_THREE_MIXER;
    const actions=window.DOMA_THREE_ACTIONS;
    const bones=window.DOMA_THREE_BONES;
    if(!mixer||!actions||!bones||!bones.root||!bones.head||!bones.arm_L||!bones.arm_R)return;
    clearInterval(timer);
    if(window.__DOMA_PREVIEW_3D_MOTION__)return;
    window.__DOMA_PREVIEW_3D_MOTION__=true;

    const names=Object.keys(actions);
    const presets={
      welcome:{head:.042,arms:.040,legs:.008,breath:.009,frequency:1.35},
      idle:{head:.038,arms:.030,legs:.010,breath:.009,frequency:1.45},
      working:{head:.052,arms:.105,legs:.018,breath:.005,frequency:2.8},
      listening:{head:.105,arms:.014,legs:.006,breath:.004,frequency:1.15},
      thinking:{head:.082,arms:.052,legs:.008,breath:.004,frequency:1.05},
      speaking:{head:.060,arms:.090,legs:.010,breath:.005,frequency:2.2},
      celebrating:{head:.085,arms:.19,legs:.065,breath:.004,frequency:3.2}
    };
    const aliases={
      welcome:"welcome",heart:"heart",idle:"welcome",
      working:"DOMA_RIGAction",listening:"listening",
      thinking:"thinking",speaking:"explaining",explaining:"explaining",
      celebrate:"celebrate",celebrating:"celebrate",thumbs:"thumbs"
    };
    const diag={
      engine:"DOMA_PROCEDURAL_BONE_LAYER_V1",
      loaded:true,source:"original DOMA GLB",
      clips:names,bones:Object.keys(bones),
      state:"welcome",frames:0,changedBones:0,maxDelta:0,
      movingBones:[],errors:[],
      faceRigAvailable:false,eyeBlinkAvailable:false,
      note:"The GLB has no morph targets or eyelid bones; eye blinking requires a face-rig asset update."
    };
    window.DOMA_ANIMATION_DIAGNOSTICS=diag;
    if(new URLSearchParams(location.search).has("domaDebug")){
      const panel=document.createElement("pre");
      panel.id="doma-preview-motion-debug";
      panel.style.cssText="position:fixed;right:8px;bottom:8px;z-index:2147483647;width:min(320px,92vw);max-height:34vh;overflow:auto;margin:0;padding:9px;border:1px solid #36baff;border-radius:9px;background:rgba(3,8,28,.94);color:#e6f6ff;font:10px/1.4 ui-monospace,monospace;white-space:pre-wrap;direction:ltr;text-align:left;pointer-events:none";
      document.body.appendChild(panel);
      setInterval(()=>{panel.textContent="DOMA LIVE BONE MOTION\\n"+JSON.stringify({engine:diag.engine,loaded:diag.loaded,attached:diag.attached,state:diag.state,frames:diag.frames,changedBones:diag.changedBones,maxDelta:diag.maxDelta,movingBones:diag.movingBones,clips:diag.clips,faceRigAvailable:diag.faceRigAvailable,eyeBlinkAvailable:diag.eyeBlinkAvailable,errors:diag.errors},null,1)},500);
    }

    let state="welcome",active=actions.welcome||actions.heart||null;
    let base=null,captureAt=performance.now()+450,motionEpoch=performance.now();
    let lastStateAt=performance.now(),frameNo=0;
    const originalUpdate=mixer.update.bind(mixer);
    const targetNames=["root","head","arm_L","arm_R","leg_L","leg_R"];
    const capture=()=>{
      const out={};
      targetNames.forEach(name=>{
        const b=bones[name];if(!b)return;
        out[name]={q:b.quaternion.clone(),p:b.position.clone()};
      });
      return out;
    };
    const eulerQ=(x,y,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z,"XYZ"));
    const reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const factor=reduced ? 0.25 : 1;

    mixer.update=function(delta){
      originalUpdate(delta);
      const now=performance.now();
      if(!base&&now>=captureAt)base=capture();
      if(!base)return this;
      const p=presets[state]||presets.welcome;
      const t=(now-motionEpoch)/1000;
      const wave=Math.sin(t*p.frequency);
      const slow=Math.sin(t*.72);
      const head=bones.head;
      if(head&&base.head){
        head.quaternion.copy(base.head.q).multiply(eulerQ(
          wave*p.head*.55*factor,
          slow*p.head*.34*factor,
          Math.sin(t*.83)*p.head*.42*factor
        ));
      }
      [["arm_L",-1],["arm_R",1]].forEach(([name,side],i)=>{
        const b=bones[name],b0=base[name];if(!b||!b0)return;
        const phase=t*p.frequency;
        const swing=Math.sin(phase)*p.arms*factor;
        b.quaternion.copy(b0.q).multiply(eulerQ(
          swing*.58,Math.sin(phase*.55)*p.arms*.12*factor,
          side*swing*.72
        ));
      });
      [["leg_L",-1],["leg_R",1]].forEach(([name,side],i)=>{
        const b=bones[name],b0=base[name];if(!b||!b0)return;
        const swing=Math.sin(t*2.1+i*Math.PI)*p.legs*factor;
        b.quaternion.copy(b0.q).multiply(eulerQ(swing,0,side*swing*.10));
      });
      const root=bones.root;
      if(root&&base.root){
        // Always derive root motion from the captured baseline.
        // Never accumulate per-frame offsets, which causes long-run vertical drift.
        root.position.copy(base.root.p);
        root.position.y=base.root.p.y+Math.sin(t*2.0)*p.breath*factor;
      }
      let changed=0,max=0;const moving=[];
      targetNames.forEach(name=>{
        const b=bones[name],b0=base[name];if(!b||!b0)return;
        const q=b.quaternion.angleTo(b0.q);
        const pos=b.position.distanceTo(b0.p);
        const d=Math.max(q,pos);
        if(d>1e-5){changed++;moving.push(name);}
        if(d>max)max=d;
      });
      diag.frames=++frameNo;
      diag.changedBones=changed;
      diag.maxDelta=Number(max.toFixed(7));
      diag.movingBones=moving;
      diag.state=state;
      diag.lastFrameAt=Math.round(now);
      return this;
    };

    function setState(next){
      const requested=String(next||"welcome").toLowerCase();
      const clipName=aliases[requested]||"welcome";
      const action=actions[clipName];
      if(action){
        if(active&&active!==action){
          action.reset().setLoop(THREE.LoopRepeat,Infinity).fadeIn(.38).play();
          active.crossFadeTo(action,.38,false);
        }else{
          action.reset().setLoop(THREE.LoopRepeat,Infinity).play();
        }
        active=action;
      }else if(requested!=="welcome"&&actions.welcome){
        const fallback=actions.welcome;
        if(active&&active!==fallback){fallback.reset().fadeIn(.35).play();active.crossFadeTo(fallback,.35,false);}
        else fallback.reset().play();
        active=fallback;
      }
      state=presets[requested]?requested:
        (requested==="heart"?"welcome":
        requested==="explaining"?"speaking":
        requested==="celebrate"?"celebrating":
        requested==="thumbs"?"celebrating":"welcome");
      base=null;captureAt=performance.now()+460;motionEpoch=performance.now();lastStateAt=performance.now();
      diag.state=state;diag.changedBones=0;diag.movingBones=[];
      return state;
    }
    window.domaCharacterState=setState;
    window.domaSetMascotState=setState;

    document.addEventListener("focusin",e=>{
      if(e.target&&/^(TEXTAREA|INPUT)$/.test(e.target.tagName))setState("listening");
    });
    document.addEventListener("click",e=>{
      const b=e.target&&e.target.closest?e.target.closest("button"):null;
      if(!b)return;
      const label=(b.id+" "+b.className+" "+b.getAttribute("aria-label")+" "+b.textContent).toLowerCase();
      if(/mic|voice|record/.test(label))setState("listening");
      else if(/send|إرسال/.test(label))setState("thinking");
    },true);
    const thread=document.getElementById("threadInner");
    if(thread&&window.MutationObserver){
      let speakTimer;
      new MutationObserver(records=>{
        if(!records.some(r=>r.addedNodes&&r.addedNodes.length))return;
        setState("speaking");
        clearTimeout(speakTimer);
        speakTimer=setTimeout(()=>setState("idle"),2400);
      }).observe(thread,{childList:true,subtree:true});
    }
    setState("welcome");
    diag.attached=true;
    console.info("[DOMA] procedural skeletal animation attached",diag);
  },100);
  setTimeout(()=>{
    if(!window.__DOMA_PREVIEW_3D_MOTION__){
      clearInterval(timer);
      window.DOMA_ANIMATION_DIAGNOSTICS={loaded:false,errors:["DOMA Three.js rig was not ready within 12 seconds."]};
      console.error("[DOMA] animation layer could not attach");
    }
  },12000);
})();
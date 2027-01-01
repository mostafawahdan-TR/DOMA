import * as THREE from 'three';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const bin=atob(window.DOMA_FINAL_3D_PARTS.join('')),arr=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);const url=URL.createObjectURL(new Blob([arr],{type:'model/gltf-binary'}));
let id=document.getElementById('domaIdentity');
if(!id){
  id=document.createElement('div');
  id.id='domaIdentity';
  id.style.cssText='position:fixed;top:54px;left:50%;transform:translateX(-50%);z-index:61;display:flex;flex-direction:column;align-items:center;gap:6px;pointer-events:none';
  const name=document.createElement('div');
  name.id='domaIdentityName';
  name.textContent='دوما DOMA';
  id.appendChild(name);
  document.body.appendChild(id);
  console.info('DOMA IDENTITY CREATED BY THREE CONTROLLER');
}
const old=document.getElementById('domaFinal3D');if(old)old.remove();
const canvas=document.createElement('canvas');canvas.id='domaFinal3D';canvas.width=240;canvas.height=300;canvas.style.cssText='width:120px;height:150px;display:block';id.insertBefore(canvas,id.firstChild);
const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});canvas.addEventListener('webglcontextlost',()=>console.error('WEBGL CONTEXT LOST'));canvas.addEventListener('webglcontextrestored',()=>console.warn('WEBGL CONTEXT RESTORED'));renderer.setPixelRatio(Math.min(devicePixelRatio,2));const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(35,120/150,.1,100);camera.position.set(0,0,3.2);scene.add(new THREE.AmbientLight(0xffffff,2.2));const light=new THREE.DirectionalLight(0xffffff,2);light.position.set(1,2,3);scene.add(light);
new GLTFLoader().load(url,gltf=>{scene.add(gltf.scene);const box=new THREE.Box3().setFromObject(gltf.scene),c=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3());gltf.scene.position.sub(c);const scale=1.55/Math.max(size.x,size.y,size.z);gltf.scene.scale.setScalar(scale);
console.log('DOMA GLB',gltf.animations.map(c=>({name:c.name,duration:c.duration,tracks:c.tracks.length,armTracks:c.tracks.filter(t=>t.name.includes('arm_R')).map(t=>t.name)})));const boneCheck=gltf.scene.getObjectByName('arm_R');console.log('arm_R_FOUND',!!boneCheck,boneCheck&&boneCheck.type,boneCheck&&boneCheck.parent&&boneCheck.parent.name);const mixer=new THREE.AnimationMixer(gltf.scene),actions={};gltf.animations.forEach(clip=>actions[clip.name]=mixer.clipAction(clip));let current=null;
window.domaCharacterState=st=>{const next=actions[st];if(!next||next===current)return;next.reset().play();if(current)current.crossFadeTo(next,.35,false);current=next;console.log('DOMA animation',st);};
const bone=gltf.scene.getObjectByName('arm_R');
console.log('DOMA BONE CHECK', {found:!!bone,type:bone&&bone.type,parent:bone&&bone.parent&&bone.parent.name});
const gl=renderer.getContext();
console.log('DOMA RENDERER CONTEXT', {canvasConnected:canvas.isConnected,width:canvas.width,height:canvas.height,clientWidth:canvas.clientWidth,clientHeight:canvas.clientHeight,webglVersion:gl&&gl.getParameter(gl.VERSION),renderer:gl&&gl.getParameter(gl.RENDERER),contextLost:gl&&gl.isContextLost()});
window.DOMA_RUNTIME_DIAGNOSTICS={loaded:true,clipNames:gltf.animations.map(c=>c.name),boneFound:!!bone,boneSnapshots:[],renderCount:0,startedAt:null,rendererContext:{supported:!!gl,version:gl&&gl.getParameter(gl.VERSION),renderer:gl&&gl.getParameter(gl.RENDERER),contextLost:gl&&gl.isContextLost()}};
if(new URLSearchParams(location.search).has('domaDebug')){
  const panel=document.createElement('pre');
  panel.id='doma-runtime-debug-panel';
  panel.style.cssText='position:fixed;left:6px;bottom:6px;z-index:2147483647;width:min(340px,94vw);max-height:42vh;overflow:auto;margin:0;padding:9px;border:1px solid #35b9ff;border-radius:8px;background:rgba(2,8,24,.94);color:#d8f4ff;font:10px/1.4 monospace;white-space:pre-wrap;overflow-wrap:anywhere;pointer-events:none;text-align:left;direction:ltr';
  document.body.appendChild(panel);
  setInterval(()=>{
    const d=window.DOMA_RUNTIME_DIAGNOSTICS;
    panel.textContent='DOMA 3D RUNTIME\\n'+JSON.stringify({loaded:d.loaded,clips:d.clipNames,boneFound:d.boneFound,snapshots:d.boneSnapshots.map(x=>({label:x.label,actionTime:x.actionTime,quaternion:x.quaternion})),boneMotion:d.boneMotion,renderCount:d.renderCount,renderHealth:d.renderHealth,webgl:d.rendererContext},null,1);
  },500);
}
const clock=new THREE.Clock();let renderCount=0,startedAt=null;const sampled={};
function snapshot(label){
  if(!bone)return null;
  bone.updateMatrixWorld(true);
  const value={label,atMs:Math.round(performance.now()-startedAt),mixerTime:mixer.time,actionTime:current?current.time:null,isRunning:current?current.isRunning():false,position:bone.position.toArray(),quaternion:bone.quaternion.toArray(),rotation:bone.rotation.toArray(),matrixWorld:bone.matrixWorld.elements.slice()};
  window.DOMA_RUNTIME_DIAGNOSTICS.boneSnapshots.push(value);
  console.log('DOMA BONE SNAPSHOT',value);
  return value;
}
function arrayDelta(a,b){if(!a||!b||a.length!==b.length)return null;return Math.max(...a.map((v,i)=>Math.abs(v-b[i])));}
function loop(){
  requestAnimationFrame(loop);
  const delta=clock.getDelta();
  mixer.update(delta);
  gltf.scene.updateMatrixWorld(true);
  renderer.render(scene,camera);
  renderCount++;
  if(startedAt===null){startedAt=performance.now();window.DOMA_RUNTIME_DIAGNOSTICS.startedAt=startedAt;snapshot('0ms');}
  const elapsed=performance.now()-startedAt;
  if(!sampled.one&&elapsed>=1000){sampled.one=true;snapshot('1000ms');}
  if(!sampled.three&&elapsed>=3000){
    sampled.three=true;
    const final=snapshot('3000ms');
    const first=window.DOMA_RUNTIME_DIAGNOSTICS.boneSnapshots[0];
    const second=window.DOMA_RUNTIME_DIAGNOSTICS.boneSnapshots[1];
    const motion={position:Math.max(arrayDelta(first&&first.position,second&&second.position)||0,arrayDelta(first&&first.position,final&&final.position)||0),quaternion:Math.max(arrayDelta(first&&first.quaternion,second&&second.quaternion)||0,arrayDelta(first&&first.quaternion,final&&final.quaternion)||0),rotation:Math.max(arrayDelta(first&&first.rotation,second&&second.rotation)||0,arrayDelta(first&&first.rotation,final&&final.rotation)||0),matrixWorld:Math.max(arrayDelta(first&&first.matrixWorld,second&&second.matrixWorld)||0,arrayDelta(first&&first.matrixWorld,final&&final.matrixWorld)||0)};
    motion.detected=Object.values(motion).some(v=>typeof v==='number'&&v>1e-5);
    window.DOMA_RUNTIME_DIAGNOSTICS.boneMotion=motion;
    console.log('DOMA BONE MOTION RESULT',motion);
  }
  window.DOMA_RUNTIME_DIAGNOSTICS.renderCount=renderCount;
  if(renderCount%120===0){
    const health={renderCount,canvasConnected:canvas.isConnected,canvasWidth:canvas.width,canvasHeight:canvas.height,clientWidth:canvas.clientWidth,clientHeight:canvas.clientHeight,contextLost:gl.isContextLost(),mixerTime:mixer.time,action:current&&current.getClip().name,actionTime:current&&current.time,actionRunning:current&&current.isRunning()};
    window.DOMA_RUNTIME_DIAGNOSTICS.renderHealth=health;
    console.log('DOMA RENDER HEALTH',health);
  }
}
window.domaCharacterState('welcome');
loop();},undefined,e=>console.error('DOMA GLB error',e));
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t||!window.domaCharacterState)return;const x=(t.id+' '+t.className).toLowerCase();window.domaCharacterState(/mic|voice/.test(x)?'listening':/send/.test(x)?'thinking':'explaining')});

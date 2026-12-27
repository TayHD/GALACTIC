import {machineDescription,machineLabel} from './armory/machines.js';
import './style.css';
import { createTrooper } from './model/index.js';
import { batchModel } from './model/batch.js';
import { makeStudio } from './studio.js';
import { createCamera } from './camera.js';
import { armory } from './armory/editor.js';
import { byVariant, equipment } from './armory/catalog.js';
import { exportGLB } from './bake.js';
import { riggedSubject,canDetach,detachedWeapon,profileFor } from './rig/index.js';
import { poseBatch } from './rig/pose.js';

const byId=id=>document.getElementById(id);
const canvas=byId('scene');
const viewer=byId('viewer');
const views=[...document.querySelectorAll('button[data-view]')];
const crest=byId('crest');

// Eight radial spokes and an interrupted inner ring.
crest.innerHTML='<circle r="22" fill="none" stroke="currentColor" stroke-width="3.4"/>'+
  Array.from({length:8},(_,i)=>`<path transform="rotate(${45*i})" d="M-1.75-22V-17H-4.6L-3.7-13.7H-1.8L-1.3-9H1.3L1.8-13.7H3.7L4.6-17H1.75V-22Z"/>`).join('')+
  '<circle r="9" fill="none" stroke="currentColor" stroke-width="3.8"/>';

byId('hex').innerHTML='<path fill="none" stroke="currentColor" stroke-width="2.7" d="M0-23 20-11.5V11.5L0 23-20 11.5V-11.5Z M0-9 8-4.5V4.5L0 9-8 4.5V-4.5Z"/>'+
  Array.from({length:6},(_,i)=>'<path transform="rotate('+(60*i)+')" d="M-1.6-23h3.2L2.9-9.3 0-11-2.9-9.3zM-1-20h2v10h-2Z"/>').join('');
let toastTimeout;
function toast(text) {
  clearTimeout(toastTimeout);
  byId('toast').textContent=text;
  byId('toast').hidden=false;
  toastTimeout=setTimeout(()=>byId('toast').hidden=true,2500);
}

function showState(state) {
  if('view' in state) {
    viewer.dataset.view=state.view;
    views.forEach((b,i)=>b.setAttribute('aria-pressed',i===state.view));
  }
  if('rotating' in state) byId('turntable').setAttribute('aria-checked',state.rotating);
  if('zoomMin' in state) {
    byId('zoom-in').disabled=state.zoomMin;
    byId('zoom-out').disabled=state.zoomMax;
  }
}

function setUpFullscreen() {
  const button=byId('fullscreen');
  function status() {
    const active=!!document.fullscreenElement||viewer.classList.contains('focus-mode');
    button.setAttribute('aria-label',button.title=active?'Exit fullscreen':'Enter fullscreen');
    button.querySelector('use').setAttribute('href',active?'#contract':'#expand');
  }
  button.onclick=async()=>{
    if(document.fullscreenElement) await document.exitFullscreen();
    else if(viewer.classList.contains('focus-mode')) viewer.classList.remove('focus-mode');
    else {
      try {await document.documentElement.requestFullscreen();}
      catch {viewer.classList.add('focus-mode');}
    }
    status();
  };
  document.addEventListener('fullscreenchange',status);
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape') {viewer.classList.remove('focus-mode');status();}
  });
}

function busy(message='') {
  byId('busy').hidden=!message;
  byId('busy').querySelector('span').textContent=message;
}
const afterPaint=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
function setUpExport(getModel,camera,studio) {
  const menu=byId('formats'),button=byId('export');
  function open(isOpen) {
    button.setAttribute('aria-expanded',isOpen);
    menu.hidden=!isOpen;
    if(isOpen) {
      const {trooper}=getModel();
      menu.querySelector('[data-format="rigged"]').hidden=!profileFor(trooper.config);
      menu.querySelector('[data-format="weapon"]').hidden=!canDetach(trooper.config);
      menu.querySelector('button:not([hidden])').focus({preventScroll:true});
    }
  }
  button.onclick=()=>open(menu.hidden);
  for(const event of ['pointerdown','focusin'])document.addEventListener(event,e=>{
    if(!e.target.closest('.export-wrap')) open(false);
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!menu.hidden) { open(false); button.focus(); }
  });
  for(const item of menu.querySelectorAll('button')) {
    item.addEventListener('click',async()=>{
      const format=item.dataset.format;
      open(false);
      button.disabled=true;
      try {
        const {trooper,id}=getModel();
        const name=byVariant[id].name;
        const custom=JSON.stringify(trooper.config)!==JSON.stringify(byVariant[id].spec);
        const mode=format==='rigged'||format==='weapon'?'-'+format:'';
        const slug=name.toLowerCase().replace(/[^a-z0-9]+/g,'-')+(custom?'-custom':'')+mode;
        busy(format==='png'?'Rendering snapshot…':'Baking textures…');
        await afterPaint();
        let file;
        if(format!=='png') {
          const subject=format==='rigged'?riggedSubject(trooper.config):
            format==='weapon'?detachedWeapon(trooper.config):trooper;
          const title=format!=='weapon'?name:trooper.config.machine?machineLabel(trooper.config,'weapon'):
            equipment.weapon.find(([w])=>w===trooper.config.weapon)[1];
          const buffer=await exportGLB(subject,studio,{name:title,id,custom,format});
          file=new Blob([buffer],{type:'model/gltf-binary'});
        } else file=await camera.capture();
        if(!file) throw new Error('Empty file');
        const link=document.createElement('a');
        link.href=URL.createObjectURL(file);
        link.download=slug+(format==='png'?'.png':'.glb');
        link.click();
        setTimeout(()=>URL.revokeObjectURL(link.href),30000);
        toast(format==='png'?'Snapshot saved':'Model exported');
      } catch(error) {
        console.error(error);
        toast('Could not export this file');
      } finally {busy();button.disabled=false;}
    });
  }
}

function poseInspector(studio,camera,getModel) {
  const open=byId('rig'),menu=byId('poses'),options=byId('pose-options'),toggle=byId('show-bones');
  let pose='display';
  function visible(state) {
    menu.hidden=!state;
    open.setAttribute('aria-expanded',String(state));
    if(state)options.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
  }
  function choose(next) {
    if(next===pose)return;
    const {trooper}=getModel();
    const {config,model}=trooper;
    const original=next==='display';
    const subject=original?trooper:riggedSubject(config);
    const mode=original||config.machine?subject.config:{...config,weapon:'unarmed'};
    const batch=original?batchModel(model):poseBatch(subject,next);
    studio.replace(batch,mode);
    pose=next;
    open.classList.toggle('inspecting',!original);
    for(const option of options.children)option.setAttribute('aria-pressed',option.dataset.pose===pose);
    views[2].disabled=mode.weapon==='unarmed';
    if(original)toggle.checked=false;
    studio.showBones(toggle.checked);
    camera.configure(mode);
    camera.select(0,false);
  }
  open.onclick=()=>visible(menu.hidden);
  toggle.onchange=()=>{
    if(toggle.checked&&pose==='display')choose('bind');
    studio.showBones(toggle.checked);
    camera.invalidate();
  };
  for(const event of ['pointerdown','focusin'])document.addEventListener(event,e=>{
    if(!e.target.closest('.rig-wrap'))visible(false);
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!menu.hidden) { visible(false);open.focus(); }
  });
  return config=>{
    visible(false);
    pose='display';
    toggle.checked=false;
    open.classList.remove('inspecting');
    studio.showBones(false);
    const profile=profileFor(config);
    open.parentElement.hidden=!profile;
    if(!profile)return;
    byId('rig-name').textContent=profile.name;
    byId('rig-description').textContent=profile.hint;
    options.replaceChildren();
    for(const [key,label] of [['display','Loadout'],...profile.poses]) {
      const item=document.createElement('button');
      item.dataset.pose=key;
      item.textContent=label;
      item.setAttribute('aria-pressed',key===pose);
      item.onclick=()=>{choose(key);visible(false);open.focus({preventScroll:true});};
      options.append(item);
    }
  };
}

function start() {
  let trooper=createTrooper(),id='p1';
  const studio=makeStudio(canvas,batchModel(trooper.model),trooper.config);
  const camera=createCamera(studio,canvas,showState,trooper.config);
  const resetPose=poseInspector(studio,camera,()=>({trooper,id}));
  resetPose(trooper.config);
  let nextFrame;
  const editor=armory({
    getModel:()=>({id,trooper}),
    change(spec,nextID) {
      const weapon=spec.machine?machineDescription(spec):equipment.weapon.find(([code])=>code===spec.weapon)[1];
      canvas.setAttribute('aria-label',byVariant[nextID].name+', '+weapon+'. Drag to rotate, scroll to zoom, right-drag to pan. Use arrows to rotate and R to reset.');
      views[2].disabled=spec.weapon==='unarmed';
      cancelAnimationFrame(nextFrame);
      nextFrame=requestAnimationFrame(()=>{
        const next=createTrooper(spec);
        resetPose(next.config);
        studio.replace(batchModel(next.model),next.config);
        trooper=next;
        id=nextID;
        editor.inspect();
        camera.configure(next.config);
        camera.invalidate();
      });
    },
    wear(value) {
      trooper.config.wear=value;
      studio.wear(value);
      camera.invalidate(75);
    },
    drawerChanged:camera.editing,toast
  });
  views.forEach((button,i)=>button.onclick=()=>camera.select(i));
  byId('turntable').onclick=camera.turntable;
  byId('zoom-in').onclick=()=>camera.zoom(.81);
  byId('zoom-out').onclick=()=>camera.zoom(1/.81);
  byId('reset-view').onclick=camera.reset;
  setUpFullscreen();
  setUpExport(()=>({trooper,id}),camera,studio);
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();
    byId('load').hidden=false;
  });
  canvas.addEventListener('webglcontextrestored',()=>location.reload());
  requestAnimationFrame(()=>{byId('load').hidden=true;});
}

requestAnimationFrame(()=>requestAnimationFrame(()=>{
  try {start();}
  catch(error) {
    console.error(error);
    byId('error').textContent='The viewer needs WebGL 2. Please open this file in a browser with hardware acceleration enabled.';
    byId('error').hidden=false;
    byId('load').hidden=byId('interface').hidden=true;
  }
}));

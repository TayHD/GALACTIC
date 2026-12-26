import {machineDescription} from './armory/machines.js';
import './style.css';
import { createTrooper } from './model/index.js';
import { batchModel } from './model/batch.js';
import { makeStudio } from './studio.js';
import { createCamera } from './camera.js';
import { armory } from './armory/editor.js';
import { byVariant, equipment } from './armory/catalog.js';
import { exportGLB } from './bake.js';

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
    if(isOpen) menu.querySelector('button').focus({preventScroll:true});
  }
  button.onclick=()=>open(menu.hidden);
  document.addEventListener('pointerdown',e=>{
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
        const slug=name.toLowerCase().replace(/[^a-z0-9]+/g,'-')+(custom?'-custom':'');
        busy(format==='glb'?'Baking textures…':'Rendering snapshot…');
        await afterPaint();
        let file;
        if(format==='glb') {
          const buffer=await exportGLB(trooper,studio,{name,id,custom});
          file=new Blob([buffer],{type:'model/gltf-binary'});
        } else file=await camera.capture();
        if(!file) throw new Error('Empty file');
        const link=document.createElement('a');
        link.href=URL.createObjectURL(file);
        link.download=slug+'.'+format;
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

function start() {
  let trooper=createTrooper(),id='p1';
  const studio=makeStudio(canvas,batchModel(trooper.model),trooper.config);
  const camera=createCamera(studio,canvas,showState,trooper.config);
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

import {fitGeometry,fitPositions} from './framing.js';
import {useField,fieldEnvelope} from './machines/deflector.js';
import {chassis} from './armory/machines.js';
import {Vector3} from 'three';
import {clamp,mix} from './model/geometry.js';

const FOV=21;
const focal=2*Math.tan(FOV*Math.PI/360);
const arc=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));

// Camera view offsets reserve space for labels without skewing the pose.
export function preset(id,w,h,spec,drawer,model,orbit) {
  const mobile=w<=620 && h>540;
  const tablet=w/h<=1.1 && h>540;
  const landscape=h<=540;
  const bottomPanel=drawer && w<=920 && !landscape;
  const space=drawer && !bottomPanel ? drawer.right+6 : 0;
  const area=w-space;
  const tall=['finder','aerial'].includes(spec.optic);
  const top=bottomPanel?64:mobile?Math.min(h*.19,144):tablet?98:landscape?18:h*.05;
  const bottom=bottomPanel?h-drawer.top+8:mobile?(h<651?180:211):
      landscape?(drawer?14:64):Math.min(154,Math.max(99,.041*h+78));
  const available=Math.max(h-top-bottom,h*.28);
  const aspect=area/h;
  const subjectHeight=Math.min(available,area*(mobile?1.49:tablet?1.36:1.23));
  const sy=(top+available*.5)/h;
  const sx=drawer?(space+.48*area)/w:tablet?.5:.515;
  const viewport=bottomPanel?available/h:1;
  if(model?.userData.joints&&id===0&&!useField(spec)&&!chassis[spec.machine]?.orbitFit) {
    const left=drawer&&!bottomPanel?space:tablet||mobile?8:w*.287;
    const right=bottomPanel?8:mobile?54:landscape?65:92;
    const room=w-left-right;
    const cx=(left+room*.5)/w;
    return fitGeometry(model,{a:spec.machine?-.48:-.18,b:.06,x:0,y:.9,z:0,sx:cx,sy},
      room*.94,available*.95,h,focal);
  }
  if(spec.machine) {
    const [a,b,x,y,z,width,height,clearance=.09]=chassis[spec.machine].frame(spec,id);
    const wide=width>height*.87;
    const right=mobile?56:landscape?61:Math.max(w*.034,24)+73;
    const center=drawer&&!bottomPanel
      ? (space+(area-right)*.504)/w
      : bottomPanel?.5:mobile?(wide?.454:.497):tablet?(wide?.493:.521):wide?.594:.548;
    const left=drawer&&!bottomPanel?space+9:tablet?14:landscape?w*.291:w*.294;
    const limit=2*Math.min(w*center-left,w*(1-center)-(bottomPanel?9:right));
    const bound=mobile&&!bottomPanel?Math.max(w*.72,limit):Math.max(.38*area,limit);
    const zoom=id>0;
    const fh=zoom&&!bottomPanel&&!mobile?h*.89:available;
    const fw=zoom&&!bottomPanel&&!mobile?Math.max(bound,area*.64):bound;
    if(!zoom&&model) {
      // Reserve the caption and side controls. A phone's caption sits
      // above a wide machine, freeing up the full width of the canvas.
      const phone=mobile&&!bottomPanel;
      // A long diagonal handheld can cross the phone controls even
      // when the rest of the body clears them. Keep both tips visible.
      const sideMargin=phone&&chassis[spec.machine].reserveControls;
      const centerX=sideMargin?(w+left-right)/2/w:phone&&wide?.484:center;
      const centerY=phone?Math.max(.499,sy):sy;
      const allowedWidth=sideMargin?w-left-right:phone&&wide?w*.866:fw*.948;
      const allowedHeight=phone?Math.min(fh*.906,Math.max(h*.37,2*(h*(1-centerY)-191))):fh*.949;
      return fitGeometry(useField(spec)?fieldEnvelope():model,
        {a:orbit?.a??a,b:orbit?.b??b,x,y,z,sx:centerX,sy:centerY},allowedWidth,allowedHeight,h,focal,!!orbit);
    }
    return {a,b,x,y,z,sx:center,sy:zoom&&!bottomPanel&&!mobile?.471:sy,
      r:Math.max(height*h/fh,width*h/fw)/focal+clearance};
  }
  if(id===0&&model&&['rotary','rifle','rps6','dc17mSniper','pistols'].includes(spec.weapon)) {
    const left=drawer&&!bottomPanel?space:tablet?9:w*.24;
    const right=bottomPanel?9:mobile?42:landscape?58:83;
    const room=w-left-right;
    return fitGeometry(model,{a:-.055,b:.04,x:0,y:.94,z:0,
      sx:(left+room*.5)/w,sy},room*.952,subjectHeight*.978,h,focal);
  }
  switch(id) {
    case 1: {
      const range=tall?1.78:1.54;
      return {a:-.32,b:.048,r:Math.max(range/viewport,(tall?.49:.42)/(aspect*focal)),
        x:0,y:tall?1.67:1.641,z:.051,sx:drawer?sx:mobile?.5:tablet?.535:.56,
        sy:bottomPanel?sy:mobile?.447:tablet?.42:.43};
    }
    case 2: {
const handheld=model?.userData.handheld;
      if(handheld) {
        const [a,b]=({rps6:[-1.08,.115],rotary:[.297,.164],pistols:[-.105,.08]})[spec.weapon]||[.226,.095];
        const left=drawer&&!bottomPanel?space+9:tablet?11:w*.27;
        const right=bottomPanel?10:mobile?44:landscape?62:99;
        const room=w-left-right;
        const cy=bottomPanel?sy:mobile?.46:.457;
        const pose={a,b,x:0,y:1.11,z:.15,sx:(left+.5*room)/w,sy:cy};
        const frame=fitPositions(handheld,pose,room*.916,available*.636,h,focal);
        // Short carbines and dual handguns need some context around the grip.
        frame.r=Math.max(frame.r,1.72/viewport);
        return frame;
      }
      return {a:.235,b:.095,r:Math.max(1.94/viewport,(tablet?.735:1.22)/(aspect*focal)),
        x:.046,y:1.151,z:.27,sx:drawer?sx:tablet?.485:.598,sy:bottomPanel?sy:mobile?.46:.45};
    }
    default:
      return {a:-.055,b:.04,r:(tall?1.93:1.858)*h/(subjectHeight*focal)+.112,
        x:0,y:tall?.972:.934,z:0,sx,sy};
  }
}

export function createCamera(studio,canvas,display,spec) {
  const {camera,software}=studio;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let w=0,h=0,view=0,current,goal,rotating=false,flight=null,frame=0;
  let dirty=true,movingUntil=0,lastTime=0,pixelRatio=1;
  let editing=false;
  let subject=studio.scene.children[0];
  const memo=new Map();
  const presetFor=(id,withPanel=editing,angle)=>{
    const rect=withPanel?document.getElementById('drawer').getBoundingClientRect():null;
    if(id===0&&angle&&chassis[spec.machine]?.orbitFit)return preset(id,w,h,spec,rect,subject,angle);
    const key=[id,w,h,rect?.top,rect?.right].join('/');
    if(!memo.has(key))memo.set(key,preset(id,w,h,spec,rect,subject));
    return {...memo.get(key)};
  };
  const pointers=new Map();
  const wake=()=>{ if(!frame) frame=requestAnimationFrame(tick); };
  const invalidate=(motion=0)=>{
    dirty=true;
    movingUntil=motion?performance.now()+motion:0;
    wake();
  };
  const setTurntable=value=>{
    rotating=value;
    display({rotating});
    invalidate();
  };
  const cancel=()=>{
    flight=null;
    if(rotating) setTurntable(false);
  };
  function select(id,animated=true) {
    if(id===2 && spec.weapon==='unarmed') id=0;
    view=id;
    display({view});
    fly(presetFor(id),animated);
  }
  function fly(dest,animated) {
    if(animated && current && !reduced.matches) {
      flight={start:performance.now(),from:{...current}};
      goal=dest;
      goal.a=current.a+arc(current.a,goal.a);
    } else { current=dest; flight=null; }
    invalidate();
  }
  // Keep the angle, panning and relative zoom while moving between the
  // open and closed builder, or while switching gear in a close-up.
  function reframe(nextSpec,panel) {
    const src=flight?goal:current;
    const before=presetFor(view,editing,src);
    const switchChassis=spec.machine!==nextSpec.machine;
    spec=nextSpec;
    subject=studio.scene.children[0];
    memo.clear();
    editing=panel;
    if(switchChassis||view===2 && spec.weapon==='unarmed') {select(0,false);return;}
    const after=presetFor(view,editing,src);
    for(const k of ['a','b','x','y','z']) after[k]+=src[k]-before[k];
    after.r=Math.max(.51,after.r*src.r/before.r);
    fly(after,false);
  }
  function size() {
    memo.clear();
    w=Math.max(1,canvas.clientWidth); h=Math.max(1,canvas.clientHeight);
    pixelRatio=Math.min(devicePixelRatio,2,Math.sqrt((software?1700000:4100000)/(w*h)));
    studio.resize(Math.round(w*pixelRatio),Math.round(h*pixelRatio));
    select(view,false);
  }
  function render(fast=false,stage=true) {
    const {a,b,r,x,y,z,sx,sy}=current;
    // Portrait views of long hulls can put the tail past the studio's
    // normal far plane, especially with the rig controls visible.
    camera.far=Math.max(24,r+5);
    camera.setViewOffset(w,h,w*(.5-sx),h*(.5-sy),w,h);
    camera.position.set(x+r*Math.sin(a)*Math.cos(b),y+r*Math.sin(b),z+r*Math.cos(a)*Math.cos(b));
    camera.lookAt(x,y,z);
    camera.updateMatrixWorld();
    studio.render(fast,stage);
    display({zoomMin:r<=.511,zoomMax:r>=Math.max(11.5,presetFor(0).r*1.25)-.001});
  }
  let finishTimer;
  function tick(time) {
    frame=0;
    const step=Math.min(.16,(time-lastTime)/1000);
    lastTime=time;
    if(flight) {
      const t=clamp((time-flight.start)/(software?480:620));
      for(const k in goal) current[k]=mix(flight.from[k],goal[k],t*t*(3-2*t));
      if(t>=1) flight=null;
    } else if(rotating) orbit(current.a+step*.35,current.b);
    const motion=!!flight||rotating||time<movingUntil;
    if(dirty||motion) {
      render(motion);
      dirty=false;
      if(motion) {
        dirty=true;
        clearTimeout(finishTimer);
        if(flight||rotating) wake();
        else finishTimer=setTimeout(wake,Math.max(2,movingUntil-time+5));
      }
    }
  }
  function zoom(factor) {
    cancel();
    current.r=clamp(current.r*factor,.51,Math.max(11.5,presetFor(0).r*1.25));
    invalidate(150);
  }
  // A wide hull can become taller than the window when viewed from
  // above. Keep the user's zoom and pan relative to the current angle.
  function orbit(a,b) {
    if(view===0&&chassis[spec.machine]?.orbitFit) {
      const before=presetFor(0,editing,current);
      const after=presetFor(0,editing,{a,b});
      for(const k of ['x','y','z'])current[k]+=after[k]-before[k];
      current.r=Math.max(.51,current.r*after.r/before.r);
    }
    current.a=a;
    current.b=b;
  }
  function rotate(dx,dy) {
    cancel();
    const limit=chassis[spec.machine]?.orbitFit?Math.PI/2-.0001:0;
    orbit(current.a-dx,clamp(current.b+dy,limit?-limit:-1.18,limit||1.48));
    invalidate(130);
  }
  function pan(dx,dy) {
    cancel();
    const up=new Vector3().setFromMatrixColumn(camera.matrixWorld,1);
    const shift=new Vector3().setFromMatrixColumn(camera.matrixWorld,0)
      .multiplyScalar(-dx).addScaledVector(up,dy).multiplyScalar(current.r*focal/h);
    current.x=clamp(current.x+shift.x,-1.35,1.35);
    current.y=clamp(current.y+shift.y,-.05,1.91);
    current.z=clamp(current.z+shift.z,-1.35,1.35);
    invalidate(130);
  }
  function pointerInfo() {
    const [a,b]=[...pointers.values()];
    if(!b) return a;
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)};
  }
  const coords=e=>({x:e.clientX,y:e.clientY});
  canvas.addEventListener('pointerdown',e=>{
    cancel();
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,coords(e));
  });
  canvas.addEventListener('pointermove',e=>{
    if(!pointers.has(e.pointerId)) return;
    const before=pointerInfo();
    pointers.set(e.pointerId,coords(e));
    const after=pointerInfo();
    const dx=after.x-before.x,dy=after.y-before.y;
    if(pointers.size>1) {
      if(before.d&&after.d) zoom(before.d/after.d);
      pan(dx,dy);
    } else if((e.buttons&6)||e.shiftKey) pan(dx,dy);
    else rotate(dx*4.8/Math.min(w,h),dy*3.15/h);
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])
    canvas.addEventListener(type,e=>pointers.delete(e.pointerId));
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();
    zoom(Math.exp(clamp(e.deltaY*(e.deltaMode?16:1)*.0013,-.5,.5)));
  },{passive:false});
  canvas.addEventListener('dblclick',()=>select(view));
  window.addEventListener('resize',size);
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||e.target.closest('input,select,textarea')) return;
    const keys={
      '1':()=>select(0),'2':()=>select(1),'3':()=>select(2),
      '+':()=>zoom(.84),'=':()=>zoom(.84),'-':()=>zoom(1/.84),
      'r':()=>{setTurntable(false);select(0);},
      ArrowLeft:()=>rotate(.12,0),ArrowRight:()=>rotate(-.12,0),
      ArrowUp:()=>rotate(0,.09),ArrowDown:()=>rotate(0,-.09)
    };
    if(Object.hasOwn(keys,e.key)) {e.preventDefault();keys[e.key]();}
  });
  function capture() {
    const factor=Math.min(4,Math.max(pixelRatio,Math.min(2400/Math.max(w,h),Math.sqrt(4800000/(w*h)))));
    const previous=current;
    const fit=presetFor(view,editing,current);
    let output=view===0?Math.max(2.06,1.46*h/w)/focal:presetFor(view,false).r;
    if(spec.machine) {
      const [,,,,,width,height,clearance=.09]=chassis[spec.machine].frame(spec,view);
      output=Math.max(height,width*h/w)*1.094/focal+clearance;
    }
    if(view===0&&(subject?.userData.joints||spec.machine)) {
      const full=fitGeometry(useField(spec)?fieldEnvelope():subject,fit,w*.912,h*.91,h,focal);
      current={...current,r:Math.max(.51,current.r*full.r/fit.r),sx:.5,sy:.5,
        x:full.x+current.x-fit.x,y:full.y+current.y-fit.y,z:full.z+current.z-fit.z};
    } else current={...current,r:Math.max(.51,current.r*output/fit.r),sx:.5,sy:.5};
    studio.resize(Math.round(w*factor),Math.round(h*factor));
    render(false,false);
    const image=new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
    studio.resize(Math.round(w*pixelRatio),Math.round(h*pixelRatio));
    current=previous;
    invalidate();
    return image;
  }
  size();
  return {select,zoom,invalidate,capture,render,
    configure:next=>reframe(next,editing),
    editing:open=>reframe(spec,open),
    reset:()=>{setTurntable(false);select(0);},
    turntable:()=>setTurntable(!rotating)
  };
}

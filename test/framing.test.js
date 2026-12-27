import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera} from 'three';
import {machines,chassis} from '../src/armory/machines.js';
import {batchModel} from '../src/model/batch.js';
import {createMachine} from '../src/machines/index.js';
import {useField,fieldEnvelope} from '../src/machines/deflector.js';
import {fitGeometry} from '../src/framing.js';
import {preset} from '../src/camera.js';

const sizes=[[1440,900],[1280,720],[1024,768],[820,1180],[390,844],[320,568],[840,390],[1920,1080]];
const camera=new PerspectiveCamera(21,1,.045,24);
const focal=2*Math.tan(21*Math.PI/360);
function bounds(subject,pose,w,h) {
  const {a,b,x,y,z,r,sx=.5,sy=.5}=pose;
  camera.setViewOffset(w,h,w*(.5-sx),h*(.5-sy),w,h);
  camera.position.set(x+r*Math.sin(a)*Math.cos(b),y+r*Math.sin(b),z+r*Math.cos(a)*Math.cos(b));
  camera.lookAt(x,y,z);
  camera.updateMatrixWorld();
  const e=camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse).elements;
  let l=1,t=1,rgt=0,bt=0;
  for(const mesh of subject.children) {
    const p=mesh.geometry.attributes.position.array;
    for(let i=0;i<p.length;i+=3) {
      const X=p[i],Y=p[i+1],Z=p[i+2];
      const den=e[3]*X+e[7]*Y+e[11]*Z+e[15];
      const xx=(e[0]*X+e[4]*Y+e[8]*Z+e[12])/den*.5+.5;
      const yy=.5-(e[1]*X+e[5]*Y+e[9]*Z+e[13])/den*.5;
      l=Math.min(l,xx);t=Math.min(t,yy);rgt=Math.max(rgt,xx);bt=Math.max(bt,yy);
    }
  }
  return [l,t,rgt,bt];
}
test('full presets, builder mode and export fit the viewport',t=>{
  let count=0;
  for(const {id,spec} of machines) {
    const model=batchModel(createMachine(spec).model);
    for(const [w,h] of sizes) {
      const isBottom=w<=920&&h>540;
      const drawer={right:Math.min(364,w*.47)+10,top:h*.54-10};
      for(const panel of [null,drawer,'export']) {
        let pose=preset(0,w,h,spec,panel==='export'?null:panel,model);
        if(panel==='export') {
          pose=fitGeometry(useField(spec)?fieldEnvelope():model,{...pose,sx:.5,sy:.5},w*.912,h*.91,h,focal);
        }
        const [l,top,rgt,b]=bounds(useField(spec)?fieldEnvelope():model,pose,w,h);
        const left=!isBottom&&panel===drawer?drawer.right/w:0;
        const bottom=isBottom&&panel===drawer?drawer.top/h:1;
        const why=id+' '+w+'x'+h+' '+(panel===drawer?'drawer':panel||'regular')+' '+[l,top,rgt,b].map(x=>x.toFixed(3)).join(' ');
        assert.ok(l>=left-.003&&rgt<=1.001&&top>=-.001&&b<=bottom+.001,why);
        if(!panel&&w<=620&&h>540&&chassis[spec.machine].reserveControls) {
          assert.ok(l*w>=13.99&&rgt*w<=w-55.99,why+' phone controls');
        }
        count++;
      }
    }
  }
  t.diagnostic(count+' fits checked with actual Three.js projection matrices');
});

test('orbit acceleration agrees with the full scan in both orientations',()=>{
  const model=batchModel(createMachine(chassis.vulture.spec).model);
  for(const [w,h] of [[1440,900],[390,844]]) {
    for(const [a,b] of [[0,0],[1.52,.32],[Math.PI,-.37],[2.3,1.57],[-.381,-1.57]]) {
      const args=[model,{a,b,x:.2,y:.75,z:.1},w*.7,h*.6,h,focal];
      assert.deepEqual(fitGeometry(...args,true),fitGeometry(...args));
    }
  }
  const p=model.children[0].geometry.attributes.position;
  p.setXYZ(0,-4,-5,-9);
  p.needsUpdate=true;
  const changed=[model,{a:0,b:0,x:0,y:0,z:0},700,560,800,focal];
  assert.deepEqual(fitGeometry(...changed,true),fitGeometry(...changed));
});

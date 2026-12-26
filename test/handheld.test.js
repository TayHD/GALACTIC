import assert from 'node:assert/strict';
import test from 'node:test';
import {equipment,configuration} from '../src/armory/catalog.js';
import {partStudy,studies} from '../src/armory/sources.js';
import {handheld,compareHandheld} from '../src/references/handheld.js';
import {detachedWeapon,canDetach} from '../src/rig/index.js';
import {createTrooper} from '../src/model/index.js';
import {batchModel} from '../src/model/batch.js';
import {preset} from '../src/camera.js';
import {PerspectiveCamera,Vector3} from 'three';

function checkFrame(buffers,pose,w,h,id,drawer) {
  const {a,b,x,y,z,r,sx,sy}=pose;
  const camera=new PerspectiveCamera(21,w/h,.045,24);
  camera.setViewOffset(w,h,w*(.5-sx),h*(.5-sy),w,h);
  camera.position.set(x+r*Math.sin(a)*Math.cos(b),y+r*Math.sin(b),z+r*Math.cos(a)*Math.cos(b));
  camera.lookAt(x,y,z);
  camera.updateMatrixWorld();
  const p=new Vector3();
  let xmin=w,xmax=0,ymin=h,ymax=0;
  for(const buf of buffers)for(let i=0;i<buf.length;i+=3) {
    p.fromArray(buf,i).project(camera);
    xmin=Math.min(xmin,(1+p.x)*w/2);
    xmax=Math.max(xmax,(1+p.x)*w/2);
    ymin=Math.min(ymin,(1-p.y)*h/2);
    ymax=Math.max(ymax,(1-p.y)*h/2);
  }
  const bottom=drawer&&w<=920&&h>540;
  const start=drawer&&!bottom?drawer.right:0,end=bottom?drawer.top:h;
  assert.ok(xmin>=start&&xmax<=w&&ymin>=0&&ymax<=end,
    id+' '+w+'×'+h+' at '+[xmin,xmax,ymin,ymax].map(Math.round).join(','));
}

test('every handheld has distinct studies, measured views and matching carried and exported parts',()=>{
  for(const [code,label,id] of equipment.weapon) {
    const config={...configuration(id),weapon:code};
    if(code==='unarmed'){
      assert.equal(canDetach(config),false);
      assert.equal(partStudy('weapon',code),undefined);
      continue;
    }
    const [refs,review,limits]=handheld[code];
    assert.ok(review&&limits);
    const keys=refs.split(' ');
    assert.ok(new Set(keys.map(k=>studies[k].url)).size>=3,label+' studies');
    assert.equal(partStudy('weapon',code).url,studies[keys[0]].url);
    const prop=detachedWeapon(config);
    const worn=createTrooper(config);
    const {rows}=compareHandheld(prop);
    const fitted=compareHandheld(worn);
    assert.ok(rows.length>=4);
    for(const [i,{label:point,within,study,value}] of rows.entries()) {
      assert.ok(keys.includes(study));
      assert.ok(within,label+' '+point+' '+value);
      assert.ok(Math.abs(value-fitted.rows[i].value)<1e-5,label+' '+point+' mismatch after detaching');
    }
    const batch=batchModel(worn.model);
    const pieces=batch.userData.handheld;
    assert.ok(pieces?.length,label);
    const body=batch.children.map(m=>m.geometry.attributes.position.array);
    for(const [w,h] of [[1440,900],[390,844],[320,568],[842,390],[1024,768],[820,1180]]) {
      for(const panel of [null,{right:Math.min(361,w*.46),top:h*.54}]) {
        checkFrame(pieces,preset(2,w,h,config,panel,batch),w,h,label+' equipment',panel);
        checkFrame(body,preset(0,w,h,config,panel,batch),w,h,label+' full',panel);
      }
    }
  }
});

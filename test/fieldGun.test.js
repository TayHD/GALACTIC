import test from 'node:test';
import assert from 'node:assert/strict';
import {Matrix4,Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {references} from '../src/armory/sources.js';
import {compareProportions} from '../src/references/measure.js';
import {riggedSubject} from '../src/rig/index.js';
import {poseBatch} from '../src/rig/pose.js';
import {UNIT} from '../src/model/materials.js';
import {bore,brow,gunMeters,hood,stern} from '../src/vehicles/fieldGun.js';

const subject=()=>riggedSubject(configuration('fieldGun'));
const meters=s=>gunMeters/(s.model.userData.dimensions.display*UNIT);
const ground=s=>new Vector3(...s.model.userData.dimensions.datum).multiplyScalar(UNIT);
const near=(a,b,e=1e-4)=>assert.ok(Math.abs(a-b)<e,a+' vs '+b);

// Vertices of one assembly in the units of the sculpture, in its own frame.
function points(model,part) {
  const root=model.getObjectByName(part),out=[],inverse=root.matrixWorld.clone().invert();
  root.traverse(o=>{
    if(!o.isMesh||(part==='Gun head'&&inside(o,'Gun tube')))return;
    const m=new Matrix4().multiplyMatrices(inverse,o.matrixWorld),p=o.geometry.attributes.position;
    for(let i=0;i<p.count;i++)out.push(new Vector3().fromBufferAttribute(p,i).applyMatrix4(m));
  });
  return out;
}
function inside(o,name) {
  for(let p=o;p;p=p.parent)if(p.name===name)return true;
  return false;
}

test('the field gun keeps the pivots, muzzle and split that the game drives',()=>{
  const s=subject(),k=meters(s),{rig}=s;
  assert.deepEqual(rig.bones.map(b=>b.name),['root','base','head','tube','muzzle','crew_seat']);
  const at=name=>rig.bone(name).getWorldPosition(new Vector3()).sub(ground(s)).multiplyScalar(k).toArray();
  const expect={head:[0,2.08,0],tube:[0,2.08,0],muzzle:[0,2.08,2.36],crew_seat:[0,.54,-2.05]};
  for(const [name,p] of Object.entries(expect))at(name).forEach((v,i)=>near(v,p[i]));
  const {keys}=references('fieldGun');
  assert.ok(keys.length>=3);
  const {rows}=compareProportions(s);
  assert.ok(rows.length>=5);
  for(const row of rows)assert.ok(row.within&&keys.includes(row.study),row.label+' '+row.value+' target '+row.target);
});

test('recoil moves the tube 17 cm down the bore and every pose changes the mesh',()=>{
  const s=subject(),k=meters(s);
  const box=pose=>{const b=poseBatch(s,pose);b.updateMatrixWorld(true);let z=-9;for(const m of b.children){const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++)z=Math.max(z,p.getZ(i)*k);}return z;};
  const rest=box('bind');
  near(rest,2.36,.01);
  near(rest-box('fire'),.17,.002);
  // The lower lip swings forward as the tube dips, so that pose moves least.
  for(const pose of ['high','low','slew'])assert.ok(rest-box(pose)>.05,pose);
});

test('the tube clears the hood and floor and the head clears the fire control',()=>{
  const {model}=subject(),tube=points(model,'Gun tube');
  // Roof over the bore, skipping the open middle of the brow.
  const roof=(x,z)=>{
    const u=(z-stern)/(brow-stern);
    let best=Infinity;
    for(let v=.37;v<=.63;v+=.01){const p=hood(u,v,-2);if(Math.abs(p[0]-x)<4)best=Math.min(best,p[1]);}
    return best;
  };
  for(const pitch of [-.45,-.2,0,.15,.31])for(const slide of [0,-bore.recoil]) {
    for(let i=0;i<tube.length;i+=3) {
      const p=tube[i].clone();p.z+=slide;p.applyAxisAngle(new Vector3(1,0,0),pitch);
      if(p.z>-140&&p.z<120&&Math.abs(p.x)<95)assert.ok(p.y>-102,'floor '+pitch+' '+p.toArray());
      if(p.z>-150&&p.z<60)assert.ok(p.y<roof(p.x,p.z),'hood '+pitch+' '+p.toArray());
    }
  }
  let reach=0;
  for(const p of points(model,'Gun head'))if(p.z<0)reach=Math.max(reach,Math.hypot(p.x,p.z));
  assert.ok(reach<270,'head sweep '+reach);
});

test('solid parts stay close to the collision boxes in the game',()=>{
  // [x, z, bottom, top, half width, half depth] in metres.
  const {model}=subject(),m=v=>v*gunMeters;
  const over=(part,test,dy=0)=>points(model,part).reduce((d,p)=>Math.max(d,test(m(p.x),m(p.y+dy),m(p.z))),0);
  assert.ok(over('Gun head',(x,y)=>Math.max(Math.abs(x)-.91,y-2.51),bore.pivot)<.15);
  assert.ok(over('Crew station',(x,y)=>Math.max(Math.abs(x)-.48,y-2.44))<.1);
  assert.ok(over('Mount armor',(x,y,z)=>Math.max(Math.abs(x)-1.06,y-1.48,Math.abs(z)-1.06))<.1);
});

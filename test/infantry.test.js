import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {extent} from '../src/references/measure.js';
import {detachedWeapon,riggedSubject} from '../src/rig/index.js';
import {facingAway} from './facing.mjs';
import {facets} from '../src/machines/sheet.js';
import {reliefOf} from '../src/model/matter.js';
import {group} from '../src/model/geometry.js';

const band=(root,low,high,accept=()=>true)=>{
  const box=new Box3(),v=new Vector3();
  root.traverseVisible(part=>{
    if(!part.isMesh||!accept(part))return;
    const p=part.geometry.attributes.position;
    for(let i=0;i<p.count;i++) {
      v.fromBufferAttribute(p,i).applyMatrix4(part.matrixWorld);
      if(v.y>=low&&v.y<=high)box.expandByPoint(v);
    }
  });
  return box;
};

test('clone shin has a slim ankle, a deep calf and a clear knee seal',()=>{
  const {model}=riggedSubject(configuration('p1'));
  const height=extent(model).max.y;
  const leg=model.getObjectByName('Left leg'),shin=leg.getObjectByName('Greave');
  const depth=t=>band(shin,(t-.012)*height,(t+.012)*height,o=>o.material.name==='Ivory plastoid').getSize(new Vector3());
  assert.ok(depth(.2).z/depth(.1).z>1.35);
  assert.ok(depth(.2).x/depth(.1).x>1.3);
  // The cap stays narrower than the seal, so the joint reads from the front.
  const cap=band(leg.getObjectByName('Knee'),0,3,o=>o.parent.name==='Knee shell').getSize(new Vector3());
  const seal=band(leg.getObjectByName('Knee'),0,3,o=>o.material.name==='Graphite seals').getSize(new Vector3());
  assert.ok(cap.x<seal.x*.95&&cap.y>cap.x*1.35);
});

test('squad leader collar ends above the ports of the back unit',()=>{
  const {model}=riggedSubject({...configuration('p1'),optic:'finder',shoulder:'arc'});
  const ports=extent(model.getObjectByName('Four-port insert'));
  const rear=band(model,ports.min.y,ports.max.y,o=>o.material.name==='Pauldron piping'||o.material.name==='Graphite'&&o.parent===model.getObjectByName('Equipment'));
  assert.ok(rear.isEmpty()||rear.min.z>ports.min.z||rear.min.y>ports.max.y-.03,'collar crosses the port plate');
});

test('B1 legs taper from a deep calf to a slim ankle and the receiver is a capsule',()=>{
  const {model}=riggedSubject(configuration('b1'));
  const height=extent(model.getObjectByName('Cranial casting')).max.y;
  const leg=model.getObjectByName('Left leg'),shin=leg.getObjectByName('Lower leg');
  const cast=o=>o.material.name==='Cast shell'&&o.parent===shin;
  const width=t=>band(shin,(t-.03)*height,(t+.03)*height,cast).getSize(new Vector3()).x;
  assert.ok(width(.235)>width(.09)*1.7);
  const casing=model.getObjectByName('Receiver casing'),all=extent(casing);
  // Cut the casing's own faces. Vertices alone miss a long flat side.
  const slice=t=>{
    const y=all.min.y+(all.max.y-all.min.y)*t,a=new Vector3(),b=new Vector3(),box=new Box3();
    const {geometry,matrixWorld}=casing.children.find(o=>o.isMesh&&o.material.name==='Cast shell');
    const p=geometry.attributes.position,k=geometry.index;
    for(let i=0;i<k.count;i+=3)for(let j=0;j<3;j++) {
      a.fromBufferAttribute(p,k.getX(i+j)).applyMatrix4(matrixWorld);
      b.fromBufferAttribute(p,k.getX(i+(j+1)%3)).applyMatrix4(matrixWorld);
      if((a.y<=y)!==(b.y<=y))box.expandByPoint(a.lerp(b,(y-a.y)/(b.y-a.y)));
    }
    return box.getSize(new Vector3()).z;
  };
  // Parallel faces between the domes, unlike the earlier wedge.
  assert.ok(Math.abs(slice(.35)-slice(.7))<.012);
});

test('faceted castings face outward whichever way a ring is listed',()=>{
  const ring=z=>[[-1,-1,z],[1,-1,z],[1,1,z],[-1,1,z]];
  for(const flip of [false,true]) {
    const rings=[0,1,2].map(z=>flip?ring(z).reverse():ring(z));
    const {position,normal}=facets(group(null,'Test'),{name:'Test'},rings).geometry.attributes;
    const p=new Vector3(),n=new Vector3(),center=new Vector3(0,0,1);
    for(let i=0;i<position.count;i++) {
      p.fromBufferAttribute(position,i).sub(center);
      assert.ok(n.fromBufferAttribute(normal,i).dot(p)>.5);
    }
  }
});

test('B2 arms carry the weight of the chest without moving a finger joint',()=>{
  const {model,rig}=riggedSubject({...configuration('b2'),posture:'rest'});
  const height=extent(model.getObjectByName('Integrated sensor head')).max.y;
  const frame=name=>model.getObjectByName('Right arm').getObjectByName(name);
  const local=(part,basis)=>extent(part,undefined,basis.matrixWorld.clone().invert()).getSize(new Vector3()).multiplyScalar(basis.getWorldScale(new Vector3()).x);
  const fore=frame('Weapon mount'),sleeve=fore.children.find(o=>o.isMesh&&o.material.name==='Cast shell');
  assert.ok(local(sleeve,fore).x/height>.095);
  const hand=frame('Manipulator');
  assert.ok(local(hand,hand).x/height>.075);
  const gap=rig.bone('index_01_r').getWorldPosition(new Vector3()).distanceTo(rig.bone('outer_01_r').getWorldPosition(new Vector3()));
  assert.ok(Math.abs(gap/rig.model.scale.x-44)<.01);
});

test('destroyer shell stays end inside the arch and the hips seat in the sphere',()=>{
  for(const id of ['droideka','ddkSniper']) {
    const {model}=riggedSubject(configuration(id));
    const shell=model.getObjectByName('Dorsal carapace');
    const center=shell.getWorldPosition(new Vector3()),v=new Vector3();
    const radius=part=>{
      let far=0;
      part.traverseVisible(o=>{
        if(!o.isMesh)return;
        const p=o.geometry.attributes.position;
        for(let i=0;i<p.count;i++) {
          v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).sub(center);
          if(v.z<-.1)far=Math.max(far,Math.hypot(v.y,v.z));
        }
      });
      return far;
    };
    const stays=model.getObjectByName('Head cradle').children.filter(o=>o.name==='Strut');
    for(const stay of stays)assert.ok(radius(stay)<radius(shell)-.008,id+' stay pierces the shell');
    const hub=model.getObjectByName('Drive sphere').children[0];
    for(const axle of model.children.filter(o=>o.name==='Shaft'))
      assert.ok(extent(axle).intersectsBox(extent(hub)),id+' hip floats');
  }
});

test('clone soles touch the ground and no lug leaves the outline of the boot',()=>{
  const {model}=riggedSubject(configuration('p1'));
  for(const side of ['Left','Right']) {
    const boot=model.getObjectByName(side+' leg').getObjectByName('Boot');
    const all=extent(boot),lugs=band(boot,all.min.y,all.min.y+.006,o=>o.material.name==='Rubber tread');
    const welt=band(boot,0,1,o=>o.material.name==='Boot welt');
    assert.ok(Math.abs(all.min.y)<.0015);
    for(const axis of ['x','z'])assert.ok(lugs.min[axis]>=welt.min[axis]&&lugs.max[axis]<=welt.max[axis],side+' '+axis);
  }
});

test('feet keep the outline the game plants them on',()=>{
  for(const [id,name,joint,toe,heel,ankle] of [['p1','Boot','foot_l',.1891,.0740,.0823],
    ['b1','Pedal','ankle_l',.2233,.0791,.1079],['b2','Foot','ankle_l',.2347,.0808,.1048]]) {
    const {model,rig,exportScale=1}=riggedSubject(configuration(id));
    const foot=model.getObjectByName('Left leg').getObjectByName(name);
    const pin=rig.bone(joint).getWorldPosition(new Vector3());
    const ahead=new Vector3(0,0,1).transformDirection(foot.matrixWorld).setY(0).normalize();
    let front=-1,back=1;
    const v=new Vector3();
    foot.traverseVisible(o=>{
      if(!o.isMesh)return;
      const p=o.geometry.attributes.position;
      for(let i=0;i<p.count;i++) {
        const z=v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).sub(pin).dot(ahead);
        front=Math.max(front,z);
        back=Math.min(back,z);
      }
    });
    const level=pin.y-extent(foot).min.y;
    for(const [value,target] of [[front,toe],[-back,heel],[level,ankle]])
      assert.ok(Math.abs(value*exportScale-target)<.002,id+' '+value*exportScale+' vs '+target);
  }
});

// The game bakes the rigged body with its bind gloves and a loose rifle.
// It also ships a squad leader that is not a preset of its own.
const leader={optic:'finder',shoulder:'arc'};
for(const [label,build] of [
  ['clone',()=>riggedSubject(configuration('p1'))],
  ['squad leader',()=>riggedSubject({...configuration('p1'),...leader})],
  ['DC-15A',()=>detachedWeapon(configuration('p1'))],
  ['E-5',()=>detachedWeapon(configuration('b1'))],
  ['rolling droideka',()=>riggedSubject(configuration('ddkWheel'))],
  ['sniper droideka',()=>riggedSubject(configuration('ddkSniper'))]
])test('exported '+label+' has no inside-out part',()=>{
  const faults=[...facingAway(build().model)].map(([name,share])=>name+' '+(100*share).toFixed(2)+'%');
  assert.deepEqual(faults,[]);
});

test('clone joints and fasteners are relief, so the far versions can drop them',()=>{
  const {model}=riggedSubject(configuration('p1'));
  const count={seam:0,stud:0};
  let triangles=0;
  model.traverseVisible(o=>{
    if(!o.isMesh)return;
    const kind=reliefOf(o);
    if(!kind)return;
    count[kind]++;
    triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
  });
  assert.ok(count.seam>=60&&count.stud>=100,JSON.stringify(count));
  // The game spends at most 14% of 68,000 triangles on them.
  assert.ok(triangles<19000,'relief '+triangles);
});

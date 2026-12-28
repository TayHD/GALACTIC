import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {references} from '../src/armory/sources.js';
import {baseBoxes as republic} from '../src/field/base/boxes.js';
import {droidBoxes} from '../src/field/separatist/boxes.js';
import {lander} from '../src/field/separatist/lander.js';
import {createMachine} from '../src/machines/index.js';
import {batchModel} from '../src/model/batch.js';
import {createTrooper} from '../src/model/index.js';
import {UNIT} from '../src/model/materials.js';
import {facingAway} from './facing.mjs';

const baseBoxes={...republic,...droidBoxes};
// Triangles of the near, mid and far level for each size of each building.
const pieces={
  baseTower:{key:'size',full:[8800,3500,1400],small:[8800,3500,1400]},
  baseDomes:{key:'set',ten:[24500,7000,3200],three:[8400,2400,1100]},
  baseBarracks:{key:'set',fifteen:[29500,13200,5900],four:[11000,5600,2200]},
  baseArch:{key:'span',one:[7200,2100,700],wide:[7200,2100,700]},
  basePad:{key:'size',gunship:[8800,3700,1800],fighter:[6200,2600,1400]},
  baseHut:{key:'arm',closed:[3300,1800,900],open:[3300,1800,900]},
  baseComms:{key:'part',one:[7000,2900,1400]},
  baseGenerator:{key:'part',one:[6000,2700,1400]},
  baseDock:{key:'part',one:[3900,2800,600]},
  basePallet:{key:'load',full:[1900,850,400],empty:[750,550,350]},
  sepLander:{key:'part',one:[60000,20000,5000]},
  sepStaps:{key:'form',row:[11500,5000,2600],one:[2900,1250,650]},
  sepShuttle:{key:'deck',tiled:[24500,5300,2200],none:[21700,3900,1800]},
  sepCrate:{key:'form',stack:[7000,1850,1700],cube:[1200,300,260],long:[1250,350,310],flat:[1300,400,360]},
  sepHologram:{key:'part',one:[2200,800,400]},
  sepTower:{key:'part',one:[26500,9000,2900]},
  sepHall:{key:'doors',open:[29000,6300,1800],closed:[29000,6300,1800]},
  sepPerch:{key:'part',one:[11800,5700,2000]},
  sepShield:{key:'part',one:[15000,5700,2800]},
  baseBowser:{key:'part',one:[8300,4200,2600]},
  baseLamp:{key:'part',one:[1100,500,260]},
  baseWall:{key:'part',run:[1400,500,100],end:[520,300,100]},
  baseLightFrame:{key:'set',wide:[3700,1300,350],narrow:[3200,1300,350]}
};
const each=run=>{for(const [id,{key,...sizes}] of Object.entries(pieces))for(const [size,limits] of Object.entries(sizes))run(id,{...configuration(id),[key]:size},size,limits);};
const points=(config,skip)=>{
  const s=createMachine(config),k=1/(s.model.userData.dimensions.display*UNIT*1000),out=[];
  for(const o of batchModel(s.model).children){
    if(skip?.test(o.material.name))continue;
    const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++)out.push(new Vector3().fromBufferAttribute(p,i).multiplyScalar(k));
  }
  return out;
};
const range=(list,a)=>list.reduce(([l,h],p)=>[Math.min(l,p[a]),Math.max(h,p[a])],[1e9,-1e9]);

test('Base buildings stay in budget, keep their outline and stand on the ground',()=>{
  each((id,config,size,limits)=>{
    const studio=points({...config,detail:'studio'}),why=[id,size].join(' ');let last=Infinity;
    for(const [i,detail] of ['near','mid','far'].entries()) {
      const n=batchModel(createMachine({...config,detail}).model).children.reduce((t,o)=>t+o.geometry.index.count/3,0);
      assert.ok(n<=limits[i]&&n<last,why+' '+detail+' '+n);last=n;
      const list=points({...config,detail});
      // Ladders, straps and door sills may go at a distance. The walls may not.
      for(const a of ['x','z']){const [p,q]=[range(studio,a),range(list,a)];p.forEach((v,j)=>assert.ok(Math.abs(v-q[j])<.8,why+' '+detail+' '+a+' '+v+' '+q[j]));}
      const [low,high]=range(list,'y');// Parked STAPs hover a hand above the ground. Everything else stands.
      assert.ok(id==='sepStaps'?low>.05&&low<.15:low>-.12&&low<.05,why+' foot '+low);
      assert.ok(Math.abs(high-range(studio,'y')[1])<.15,why+' top '+high);
    }
  });
});

test('Boxes hold the walls of a building and reach no further than it does',()=>{
  each((id,config,size)=>{
    const boxes=baseBoxes[id][size],list=points({...config,detail:'near'});
    const inside=(p,[x,y,z,w,h,d,yaw=0],grow)=>{
      const a=-yaw*Math.PI/180,u=p.x-x,v=p.z-z,px=u*Math.cos(a)+v*Math.sin(a),pz=v*Math.cos(a)-u*Math.sin(a);
      return Math.abs(px)<w/2+grow&&Math.abs(p.y-y)<h/2+grow&&Math.abs(pz)<d/2+grow;
    };
    // At chest height every outer point lies in a box or within a step of one.
    for(const p of list)if(p.y>1&&p.y<2.2)assert.ok(boxes.some(b=>inside(p,b,.75)),[id,size,p.toArray().map(n=>n.toFixed(2))].join(' '));
    for(const a of ['x','y','z']){
      const [l,h]=range(list,a),i='xyz'.indexOf(a);
      for(const b of boxes)if(!b[6])assert.ok(b[i]-b[i+3]/2>l-.35&&b[i]+b[i+3]/2<h+.35,id+' '+size+' '+a);
    }
  });
});

test('Base buildings show no face from behind, name three studies and glow by material',()=>{
  each((id,config,size)=>{
    for(const detail of ['studio','near','mid','far'])
      assert.deepEqual([...facingAway(createTrooper({...config,detail}).model).keys()],[],[id,size,detail].join(' '));
    assert.ok(references(id,config).keys.length>=3,id);
    const {model}=createMachine(config);let light=0;const glow=new Set();
    model.traverse(o=>{if(o.isLight)light++;if(o.isMesh&&o.material.emissive.getHex())glow.add(o.material.name);});
    assert.equal(light,0);assert.ok(glow.size,id);
  });
});

test('A squad can walk through the barracks and under the hangar arch',()=>{
  const free=(boxes,x,z)=>!boxes.some(b=>Math.abs(x-b[0])<b[3]/2+.35&&Math.abs(z-b[2])<b[5]/2&&b[1]-b[4]/2<2.2);
  for(const [set,x] of [['fifteen',0],['four',-4]])for(let z=-14;z<=14;z+=.5)
    assert.ok(free(baseBoxes.baseBarracks[set],x,z)&&!free(baseBoxes.baseBarracks[set],x+3,0),set+' '+z);
  for(let x=-6;x<=6;x+=.5)assert.ok(free(baseBoxes.baseArch.one,x,0),'arch '+x);
  // A gunship of 17.4 by 6 m clears the wide arch, 19 m lie between the sills.
  const wide=baseBoxes.baseArch.wide;
  for(const [x,y,,w,h] of wide)assert.ok(Math.abs(x)-w/2>8.75||y-h/2>6.04,'wide '+x+' '+y);
  for(const p of points({...configuration('baseArch'),span:'wide',detail:'near'})) {
    if(p.y>.1)assert.ok(Math.abs(p.x)>8.75||p.y>6.05,'wide hull '+p.toArray());
    if(p.y>.1&&p.y<1.05)assert.ok(Math.abs(p.x)>9.35,'wide sill '+p.toArray());
    if(Math.abs(p.x)<2&&p.y>.1)assert.ok(p.y>9,'wide crown '+p.y);
  }
  // Nothing in the model fills the passage above the sill either.
  for(const [set,x] of [['fifteen',0],['four',-4]])for(const detail of ['near','far'])
    for(const p of points({...configuration('baseBarracks'),set,detail}))
      assert.ok(!(Math.abs(p.x-x)<1.3&&p.y>.15&&p.y<2.8),set+' '+p.toArray());
});

test('Droids march through the open hall, and two Vultures fit the perch',()=>{
  const {sepHall,sepPerch}=droidBoxes,hit=(boxes,x,y,z,r)=>boxes.some(b=>!b[6]&&Math.abs(x-b[0])<b[3]/2+r&&Math.abs(y-b[1])<b[4]/2&&Math.abs(z-b[2])<b[5]/2+r);
  for(const x of [-1.8,-.6,.6,1.8])for(let z=-2;z<4;z+=.25) assert.ok(!hit(sepHall.open,x,1,z,.35),'open '+x+' '+z);
  assert.ok(hit(sepHall.closed,0,1,0,.35));
  for(const p of points({...configuration('sepHall'),detail:'near'}))assert.ok(!(Math.abs(p.x)<2.4&&p.y>.3&&p.y<3.6&&p.z>-1.9),'gate '+p.toArray());
  // A walking Vulture is 6.1 m wide, 3.1 m deep and 6.5 m high.
  const near=points({...configuration('sepPerch'),detail:'near'});
  for(const x of [7.6,-7.6]) {
    assert.ok(!sepPerch.one.some(b=>Math.abs(b[0]-x)<b[3]/2+3&&b[1]-b[4]/2<6.5&&Math.abs(b[0])>1),'perch box');
    for(const p of near)assert.ok(!(Math.abs(p.x-x)<3&&Math.abs(p.z)<1.5&&p.y>.25&&p.y<6.45),'perch '+p.toArray());
  }
});

test('Two MTTs drive out of the landing craft side walls clear, and wings hang high',()=>{
  const {deck,rampFoot}=lander,near=points({...configuration('sepLander'),detail:'near'});
  // The MTT is 15.1 m wide and 13.3 m high. It drives level on the deck.
  for(const p of near)if(p.z>-15&&p.z<120)assert.ok(!(Math.abs(p.x)<7.75&&p.y>deck+.35&&p.y<deck+13.8),'way out '+p.toArray());
  for(const b of droidBoxes.sepLander.one) {
    const open=b[1]-b[4]/2>16||b[1]+b[4]/2<=deck+.01||Math.abs(b[0])-b[3]/2>8.5||b[2]+b[5]/2<=-15;
    assert.ok(open,'box '+b);
  }
  for(const p of near)if(Math.abs(p.x)>36||p.z< -45||p.z>rampFoot+1)assert.ok(p.y>26,'wing '+p.toArray());
  const range2=a=>range(near,a),[x0,x1]=range2('x'),[,y1]=range2('y'),[z0,z1]=range2('z');
  assert.ok(Math.abs(x1-x0-370)<.5&&Math.abs(y1-61)<.5&&Math.abs(z1-z0-210)<6,[x1-x0,y1,z1-z0].join(' '));
});

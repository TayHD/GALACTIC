import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {MATTER,causeOf,finishOf,matterOf,reliefOf,response} from '../src/model/matter.js';
import {makeMaterials} from '../src/model/materials.js';
import {grainStock} from '../src/model/finishMaps.js';
import {tooling,metal} from '../src/machines/hardware.js';
import {batchModel} from '../src/model/batch.js';
import {tube,cylinder,box} from '../src/model/geometry.js';

test('stored material ids keep their order',()=>{
  assert.deepEqual(MATTER,['auto','armor','paint','alloy','steel','cast','rubber','cloth','leather','glass','lamp','recess','bronze','coat']);
});

test('clone kit separates plate, cloth, rubber, metal and glass',()=>{
  const m=makeMaterials({color:'#996036',helmet:'phaseTwo'});
  const types=Object.fromEntries(Object.entries(m).map(([k,v])=>[k,matterOf(v)]));
  assert.equal(types.armor,'armor');assert.equal(types.inlay,'armor');
  assert.equal(types.fabric,'cloth');assert.equal(types.gasket,'rubber');
  assert.equal(types.glove,'leather');assert.equal(types.lens,'glass');
  assert.equal(types.metal,'steel');assert.equal(types.alloy,'alloy');
  assert.equal(types.recess,'recess');assert.equal(types.light,'lamp');
});

test('droid shells are bare metal or paint by their metallic value',()=>{
  const heavy={},tank={};
  tooling(heavy,0x87888b,0x737479,0x504e51,.66);
  tooling(tank,0x88523b,0x6d402e,0x463835,.34);
  assert.equal(matterOf(heavy.skin),'alloy');
  assert.equal(matterOf(tank.skin),'paint');
});

test('responses are physical and explicit tags win',()=>{
  const m=makeMaterials({color:'#996036',helmet:'phaseTwo'});
  for(const mat of Object.values(m)) {
    const {type,roughness,metalness,color}=response(mat);
    assert.ok(roughness>.05&&roughness<=1,mat.name);
    if(['armor','paint','rubber','cloth','leather','recess'].includes(type))assert.equal(metalness,0,mat.name);
    if(['alloy','steel','bronze'].includes(type)) {
      assert.equal(metalness,1,mat.name);
      assert.ok(color.r*.3+color.g*.6+color.b*.1>.1,mat.name+' reflects nothing');
    }
  }
  const tagged=metal('Cast shell',0x404040);
  tagged.userData.matter='rubber';
  assert.equal(response(tagged).type,'rubber');
  tagged.userData.matter='jelly';
  assert.throws(()=>matterOf(tagged),/jelly/);
});

test('a vehicle names its undercoat, smudges and satin',()=>{
  const g=new T.Group();
  assert.equal(finishOf(g),null);
  g.userData.finish={undercoat:'#efded1',cloud:.7};
  assert.deepEqual(finishOf(g),{undercoat:'#efded1',cloud:.7,satin:0});
  g.userData.finish={cloud:3};assert.throws(()=>finishOf(g),/0 to 1/);
  g.userData.finish={gloss:1};assert.throws(()=>finishOf(g),/gloss/);
  const red=metal('Red panel',0x7a3630);red.userData.matter='coat';
  assert.equal(response(red).metalness,0);
});

test('joints and rivets are found, hoses and trim are not',()=>{
  const g=new T.Group(),m={};
  tooling(m);
  assert.equal(reliefOf(tube(g,m.under,[[0,0,0],[0,9,0]],1.4)),'seam');
  assert.equal(reliefOf(tube(g,m.under,[[0,0,0],[0,9,0]],6)),null);
  assert.equal(reliefOf(tube(g,m.edge,[[0,0,0],[0,9,0]],1.4)),null);
  assert.equal(reliefOf(cylinder(g,m.under,[0,0,0],3,5)),'stud');
  assert.equal(reliefOf(cylinder(g,m.under,[0,0,0],30,5)),null);
  const forced=box(g,m.skin,[0,0,0],[4,4,4]);
  forced.userData.relief='seam';
  assert.equal(reliefOf(forced),'seam');
  // Every vertex of a batch belongs to one part, in order.
  for(const mesh of batchModel(g,true).children) {
    const {parts,ranges}=mesh.geometry.userData;
    assert.equal(parts.length,ranges.length);
    let next=0;
    for(const p of parts){assert.equal(p.first,next);next=p.end;}
    assert.equal(next,mesh.geometry.attributes.position.count);
  }
});

test('grain stock is four square layers with a level mean slope',()=>{
  const bytes=grainStock(),layer=256*256*4;
  assert.equal(bytes.length,4*layer);
  for(let l=0;l<4;l++)for(const k of [0,1]) {
    let sum=0;
    for(let i=l*layer+k;i<(l+1)*layer;i+=4)sum+=bytes[i];
    assert.ok(Math.abs(sum/65536-128)<1.5,'layer '+l+' leans');
  }
});

test('wear follows the assembly a part belongs to',()=>{
  const root=new T.Group(),m={};
  tooling(m);
  const at=(...names)=>names.reduce((g,name)=>{const c=new T.Group();c.name=name;g.add(c);return c;},root);
  const part=(...names)=>causeOf(box(at(...names),m.skin,[0,0,0],[4,4,4]),root);
  assert.equal(part('Heavy laser','Barrel').tip,true);
  assert.ok(part('Pod housing','Exhaust block').soot>.5);
  assert.ok(part('Left leg','Boot').scuff>part('Left leg','Knee').scuff);
  assert.ok(part('Command hatch','Lid hinge').scuff>.5);
  // The nearest name wins. A hatch on a gun is still a hatch.
  assert.equal(part('Long cannon','Upper hatch').soot,undefined);
  assert.equal(part('Hull skin'),null);
  // Toe is an angle on a Vulture's leg, and an outrigger is no trigger.
  assert.equal(part('Hip pin','Toe','Upper wing','Outrigger','Root plate'),null);
  assert.equal(part('Blade','Blade shell').scuff,1);
  assert.equal(part('Blade','Weapon spar').tip,true);
  assert.ok(part('Tread and toe').scuff>.5);
  const g=at('Hull skin');g.userData.cause={soot:.2};
  assert.deepEqual(causeOf(box(g,m.skin,[0,0,0],[4,4,4]),root),{soot:.2});
});

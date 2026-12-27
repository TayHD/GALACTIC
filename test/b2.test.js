import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration,variants} from '../src/armory/catalog.js';
import {restoreBuild} from '../src/armory/builds.js';
import {references} from '../src/armory/sources.js';
import {createMachine} from '../src/machines/index.js';
import {compareProportions,extent} from '../src/references/measure.js';
import {origin} from '../src/rig/skin.js';

const units=variants.filter(v=>v.spec.machine==='b2');

test('B2 landmarks exclude flight equipment and the forearm modules',()=>{
  for(const {id} of units) {
    const subject=createMachine(configuration(id));
    const {keys}=references(id),{rows}=compareProportions(subject);
    assert.ok(rows.length>=6,id);
    for(const row of rows) {
      assert.ok(keys.includes(row.study),id+' '+row.study);
      assert.ok(row.within,id+' '+row.label+' '+row.value);
    }
    for(const side of ['Left','Right']) {
      const leg=subject.model.getObjectByName(side+' leg');
      const foot=leg.getObjectByName('Foot');
      assert.ok(Math.abs(extent(foot).min.y)<1e-6,id+' sole contact');
      assert.ok(extent(foot.getObjectByName('Toe cap')).min.y>0,id+' toe cap');
    }
    const before=rows.slice(0,6).map(r=>r.value);
    const pack=subject.model.getObjectByName('Twin dorsal boosters')||subject.model.getObjectByName('Repulsor unit');
    if(pack)pack.position.y+=800;
    subject.weapon.position.y+=700;
    assert.deepEqual(compareProportions(subject).rows.slice(0,6).map(r=>r.value),before);
  }
});

test('B2 arm positions preserve link lengths and pivot pairs',()=>{
  for(const posture of ['aim','rest','salvo']) {
    const {model}=createMachine({...configuration('b2'),posture});
    for(const side of ['Left','Right']) {
      const arm=model.getObjectByName(side+' arm');
      const at=name=>origin(arm.getObjectByName(name));
      const elbow=at('Elbow bearing');
      assert.ok(Math.abs(at('Shoulder bearing').distanceTo(elbow)-235)<1e-6);
      assert.ok(at('Weapon mount').distanceTo(elbow)<1e-6);
      assert.ok(at('Upper arm').distanceTo(elbow)<1e-6);
    }
  }
});

test('B2 flight packs have independent evidence',()=>{
  const jet=references('b2rp').parts.find(p=>p.slot==='pack');
  const pods=references('b2Boost').parts.find(p=>p.slot==='pack');
  assert.ok(!jet.keys.includes('b2Pods'));
  assert.ok(pods.keys.includes('b2Pods'));
  for(const id of ['b2acm','b2ha'])assert.ok(!references(id).keys.includes('b2Twin'));
});

test('old B2 saves resolve the original left arm and new saves preserve both selections',()=>{
  for(const [id,posture,expected] of [['b2','aim','hand'],['b2ha','salvo','ha'],
    ['b2rp','rest','hand'],['b2Boost','rest','triple'],['b2acm','rest','hand']]) {
    const spec={...configuration(id),posture};
    delete spec.leftArm;
    assert.equal(restoreBuild({id,spec}).spec.leftArm,expected,id);
    spec.leftArm='quad';
    assert.deepEqual(restoreBuild({id,spec}),{id,spec});
  }
});

test('changing stance leaves different right and left modules in place',()=>{
  for(const [weapon,leftArm] of [['ha','quad'],['acm','twin'],['quad','triple']]) {
    const spec={...configuration('b2'),weapon,leftArm};
    let reference;
    for(const posture of ['rest','aim','salvo']) {
      const subject=createMachine({...spec,posture});
      const {rows}=compareProportions(subject);
      const parts=references('b2',spec).parts;
      assert.equal(parts.length,2);
      const modules={ha:'Arm launcher',acm:'Heavy arm cannon',twin:'Paired wrist blasters',
        triple:'Triple wrist blaster',quad:'Four-port wrist blaster'};
      for(const [side,slot,kind] of [['Right','weapon',weapon],['Left','leftArm',leftArm]]) {
        const arm=subject.model.getObjectByName(side+' arm');
        const mount=arm.getObjectByName(modules[kind]);
        assert.ok(mount,side+' '+kind);
        if(kind==='triple'||kind==='quad') {
          const four=kind==='quad';
          assert.equal(mount.children.filter(o=>o.name==='Recessed port').length,four?4:3);
          assert.equal(parts.find(p=>p.slot===slot).keys.includes('droidMod'),four);
        }
      }
      const results=rows.map(r=>r.value.toFixed(3));
      reference??=results;
      assert.deepEqual(results,reference);
      for(const row of rows)assert.ok(row.within,row.label+' '+row.value);
    }
  }
});

test('the existing chest indicator glows independently of the B2 optics',()=>{
  for(const {id} of units) {
    const {model,m,config}=createMachine(configuration(id));
    const beacon=model.getObjectByName('Status light');
    if(config.pack==='jet') {
      assert.equal(beacon,undefined);
      assert.equal(m.core.emissiveIntensity,3.7);
      continue;
    }
    const lens=beacon.children.at(-1);
    assert.equal(lens.material,m.statusLens);
    assert.deepEqual(lens.position.toArray(),[0,0,7]);
    assert.deepEqual(beacon.position.toArray(),[114,1003,67]);
    assert.equal(m.statusLens.emissive.getHex(),0xff001a);
    assert.ok(m.statusLens.emissiveIntensity>=4&&m.statusLens.emissiveIntensity<=6);
    assert.ok(m.statusEdge.emissiveIntensity>0&&m.statusEdge.emissiveIntensity<1);
    const brow=model.getObjectByName('Polished brow');
    assert.equal(brow.children.filter(o=>o.material===m.hot).length,2);
    assert.equal(m.hot.emissiveIntensity,2.08);
    assert.equal(m.hot.emissive.getHex(),0xff0801);
    const count=mat=>{
      let n=0;
      model.traverse(o=>{if(o.material===mat)n++;});
      return n;
    };
    assert.equal(count(m.statusLens),2);
    assert.equal(count(m.statusEdge),1);
  }
});

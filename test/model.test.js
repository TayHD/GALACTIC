import {chassis,machines,validMachine} from '../src/armory/machines.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3} from 'three';
import {createTrooper} from '../src/model/index.js';
import {batchModel} from '../src/model/batch.js';
import {makeAtlas} from '../src/model/atlas.js';
import {microSurface} from '../src/model/materials.js';
import {variants,configuration,equipment,finishOptions,byVariant,categories} from '../src/armory/catalog.js';
import {referenceIDs,referenceURL} from '../src/armory/sources.js';

function verifyData(data,id) {
  if(data.machine) assert.ok(validMachine(data),id+' machine configuration');
  else for(const k of Object.keys(equipment)) {
    const values=k==='extras'?data.extras:[data[k]];
    for(const v of values) assert.ok(equipment[k].some(row=>row[0]===v),id+' '+k+' '+v);
  }
  assert.match(data.color,/^#[0-9a-fA-F]{6}$/);
  assert.ok(finishOptions.some(([id])=>id===data.base));
  assert.ok(data.wear>=0&&data.wear<=1);
}

test('the catalog, parts and variants have reference entries',()=>{
  assert.equal(Object.keys(byVariant).length,variants.length);
  assert.ok(variants.length>=92);
  for(const choices of [...Object.values(equipment),finishOptions]) {
    assert.equal(new Set(choices.map(row=>row[0])).size, choices.length);
    for(const row of choices) assert.ok(referenceIDs.includes(row.at(-1)),row.join(' '));
  }
  for(const model of Object.values(chassis)) {
    assert.ok(machines.some(row=>row.spec.machine===model.model),model.model+' no selectable preset');
    for(const {rows} of Object.values(model.slots)) {
      assert.equal(new Set(rows.map(row=>row[0])).size,rows.length);
      for(const row of rows) {
        assert.ok(referenceIDs.includes(row[2]),model.model+' source '+row[2]);
        assert.match(referenceURL(row[2]),/^https:\/\//);
      }
    }
    for(let view=0;view<3;view++){
      const frame=model.frame(model.spec,view);
      assert.ok(frame.length>=7&&frame.every(Number.isFinite),model.model+' view '+view);
    }
  }
  const seen=new Set();
  for(const v of variants) {
    assert.ok(referenceIDs.includes(v.source),v.id);
    assert.ok(categories.includes(v.category),v.id);
    assert.match(referenceURL(v.source),/^https:\/\//);
    assert.ok(!referenceURL(v.source).includes('undefined'));
    assert.ok(!seen.has(v.name),v.name);
    seen.add(v.name);
    verifyData(v.spec,v.id);
  }
});

test('the model configuration is independent of preset data',()=>{
  const data=configuration('p1');
  data.wear=.95;
  data.extras.push('pouches');
  assert.equal(configuration('p1').extras.length,0);
  assert.equal(configuration('p1').wear,.64);
});

test('the micro-surface field is repeatable and all four mask channels have contrast',()=>{
  const a=microSurface(), b=microSurface();
  assert.deepEqual(a.image.data,b.image.data);
  for(let i=0;i<4;i++) {
    let lo=255,hi=0;
    for(let j=i;j<a.image.data.length;j+=4) {
      const n=a.image.data[j];lo=Math.min(lo,n);hi=Math.max(hi,n);
    }
    assert.ok(hi-lo>110);
  }
  a.dispose(); b.dispose();
});

function checkMesh(g,id,checkUnit=true) {
  const {position,normal}=g.attributes;
  assert.ok(position.count>0,id);
  assert.equal(position.count,normal.count);
  for(const a of Object.values(g.attributes)) {
    for(const n of a.array) if(!Number.isFinite(n))assert.fail(id+' invalid coordinate');
  }
  for(const v of g.index.array) if(v>=position.count)assert.fail(id+' invalid index');
  if(checkUnit) for(let i=0;i<normal.count;i++){
    const mag=normal.getX(i)**2+normal.getY(i)**2+normal.getZ(i)**2;
    if(Math.abs(mag-1)>.0001)assert.fail(id+' bad unit normal at '+i);
  }
}
function validateModel(spec,id) {
  const {model}=createTrooper(spec);
  const batch=batchModel(model);
  const b=new Box3().setFromObject(batch);
  assert.ok(spec.machine?b.min.y>-.046&&b.min.y<.42:Math.abs(b.min.y)<.021,id+' ground '+b.min.y);
  assert.ok(b.max.y>(spec.machine?.26:1.66)&&b.max.y<2.4,id+' height '+b.max.y);
  assert.ok(b.max.x<1.78&&b.min.x>-1.78,id+' width');
  assert.ok(b.max.z<1.78&&b.min.z>-1.78,id+' depth');
  let tris=0;
  for(const mesh of batch.children) {
    assert.ok(mesh.isMesh&&mesh.material.isMeshStandardMaterial);
    const g=mesh.geometry;
    checkMesh(g,id+' / '+mesh.name);
    assert.equal(g.attributes.stencil.count,g.attributes.position.count);
    assert.equal(g.attributes.margin.count,g.attributes.position.count);
    tris+=g.index.count/3;
  }
  assert.ok(tris>(spec.machine?10000:30000)&&tris<(spec.machine?825000:450000),id+' faces '+tris);
  return tris;
}

test('instantiate and inspect every preset',t=>{
  const counts=[];
  for(const {id} of variants) counts.push(validateModel(configuration(id),id));
  t.diagnostic(variants.length+' loadouts checked, '+Math.min(...counts)+' to '+Math.max(...counts)+' triangles');
});

test('a mixed configuration and extreme combinations build cleanly',()=>{
  for(const [i,{id}] of variants.slice(0,3).entries()) {
    const spec=configuration(id,(i%2));
    Object.assign(spec,{
      waist:i===1?'canvas':'split',shoulder:i===2?'poncho':'arc',optic:'binocs',helmet:i===1?'katarn':'arf',
      body:i===0?'scout':'katarn',pack:i===1?'scuba':'jet',weapon:['unarmed','pistols','rotary'][i],
      extras:equipment.extras.map(([v])=>v),pattern:'digital',color:'#0746ab',base:'black'
    });
    validateModel(spec,'combination '+i);
  }
});

test('atlas coverage, geometry and texture coordinates',()=>{
  for(const [id,size] of [['p1',4096],['arcPhase',2048],['rc',4096],['droideka',4096],['b1',2048]]) {
    const mesh=batchModel(createTrooper(configuration(id)).model,true);
    const {coverage,charts}=makeAtlas(mesh,size);
    assert.ok(coverage>.60&&coverage<=1, id+' coverage '+coverage);
    assert.ok(charts>250);
    for(const m of mesh.children) {
      const g=m.geometry;
      checkMesh(g,id+' export '+m.name);
      assert.equal(g.attributes.position.count,g.attributes.uv.count);
      for(const v of g.attributes.uv.array) if(v<0||v>1)assert.fail(id+' bad UV coordinates');
    }
  }
});

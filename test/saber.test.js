import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../src/armory/catalog.js';
import {createMachine} from '../src/machines/index.js';
import {compareProportions} from '../src/references/measure.js';

test('the Saber keeps its measured shape and carries its fittings inside the plates',()=>{
  for(const id of ['saber','saberBeam']) {
    const unit=createMachine(configuration(id)),{rows}=compareProportions(unit),count=n=>unit.model.getObjectsByProperty('name',n).length;
    assert.ok(rows.length>=20);
    for(const row of rows)assert.ok(row.within,id+' '+row.label+' '+row.value+' target '+row.target);
    // No raised boxes. Every opening lies below the face of its plate.
    for(const name of ['Access panel','Louver bank','Service bay','Pressure slot','Deck catch'])assert.equal(count(name),0,name);
    for(const [name,n] of [['Inset hatch',14],['Louver well',16],['Launcher doors',2],['Runner latch',4]])assert.ok(count(name)>=n,name+' '+count(name));
  }
});

test('the Saber wears the paint of the AT-TE',()=>{
  const paint=id=>{const m={};createMachine(configuration(id)).model.traverse(o=>{if(o.isMesh&&o.material.vertexColors)m[o.material.name]=o.material.color.getHex();});return m;};
  const a=paint('saber'),b=paint('atteHeavy');
  for(const name of ['Hull enamel','Oxblood paint','Oxblood line'])assert.equal(a[name],b[name],name);
});

import assert from 'node:assert/strict';
import test from 'node:test';
import {Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {chassis} from '../src/armory/machines.js';
import {references} from '../src/armory/sources.js';
import {createMachine} from '../src/machines/index.js';
import {chassisScale} from '../src/model/exportScale.js';
import {compareProportions,extent} from '../src/references/measure.js';

test('the same AAT hull scale holds at every bearing and hatch setting',()=>{
  for(const id of ['aat','ddt']) {
    const {slots}=chassis[id];
    for(const [hatch] of slots.hatch.rows)for(const [bearing] of slots.bearing.rows) {
      const config={...configuration(id),bearing,hatch};
      const unit=createMachine(config),{model,head,weapon,exportScale}=unit;
      const find=n=>model.getObjectByName(n);
      const {keys,body,parts}=references(id,config);
      const {rows}=compareProportions(unit);
      const tank=id==='aat',open=hatch==='open';
      assert.equal(rows.length,tank?12:11);
      assert.equal(body.length,tank?5:1);
      assert.equal(parts.find(p=>p.slot==='hatch').keys.length,tank?(open?1:3):0);
      for(const r of rows)assert.ok(keys.includes(r.study)&&r.within,r.label+' '+r.value);
      const bow=extent(find('Armored bow'));
      const rear=extent(find('Aft plate'));
      assert.ok(Math.abs((bow.max.z-rear.min.z)*exportScale-9.19)<.0001);
      assert.equal(exportScale,chassisScale('aat'));
      assert.ok(extent(model).min.y*exportScale>.55);
      assert.equal(!!find('Rear flotation deck'),!tank);
      if(!tank) {
        assert.ok(extent(find('Rear flotation deck')).min.z<rear.min.z);
        assert.ok(extent(find('Launcher tube')).min.y>extent(find('Repulsorlift chassis')).max.y);
      }
      const direction=new Vector3(0,0,1).transformDirection(weapon.matrixWorld);
      assert.ok(direction.z>0);
      if(tank&&bearing==='slew')assert.ok(direction.x<-.6);
      if(bearing==='rise'||bearing==='high')assert.ok(direction.y>.14);
      assert.equal(weapon.parent,head);
      assert.equal(model.getObjectsByProperty('name','Launch chamber').length,6);
      for(const yoke of model.getObjectsByProperty('name','Sponson')) {
        assert.equal(yoke.getObjectsByProperty('name','Light blaster').length,3);
      }
      assert.equal(find('Lid hinge').rotation.x<0,open);
      assert.equal(!!find('B1 commander'),open);
      if(open) {
        const crew=find('B1 commander');
        assert.ok(Math.abs(crew.scale.x*exportScale-chassisScale('b1'))<1e-9);
        assert.equal(crew.parent,find('Cupola').parent);
        assert.equal(crew.parent.parent,head);
        assert.ok(extent(crew).max.y>extent(find('Cupola'),p=>p.name==='Lid hinge').max.y);
      }
    }
  }
});

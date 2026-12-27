import test from 'node:test';
import assert from 'node:assert/strict';
import {Quaternion,Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {fieldMesh} from '../src/machines/deflector.js';
import {createMachine} from '../src/machines/index.js';
import {compareProportions,extent} from '../src/references/measure.js';
import {profileFor,riggedSubject} from '../src/rig/index.js';
import {poseBatch} from '../src/rig/pose.js';
import {batchModel} from '../src/model/batch.js';
import {makeAtlas} from '../src/model/atlas.js';

test('destroyer tripod contacts the floor and checks only fitted equipment',()=>{
  for(const id of ['droideka','ddkField','ddkSniper']) {
    const machine=createMachine(configuration(id));
    const legs=machine.model.children.filter(o=>o.name==='Talon');
    assert.equal(legs.length,3);
    for(const leg of legs)assert.ok(Math.abs(extent(leg).min.y)<.0005);
    const {rows}=compareProportions(machine);
    assert.equal(rows.length,5);
    for(const row of rows)assert.ok(row.within,id+' '+row.label);
  }
  const open=createMachine({...configuration('ddkSniper'),armor:'open'});
  assert.ok(!compareProportions(open).rows.some(row=>row.label==='Mantlet width'));
});

test('folded destroyer clears the roll circle and rests on the central claw',()=>{
  const machine=createMachine(configuration('ddkWheel'));
  const {model}=machine;
  const center=model.getObjectByName('Dorsal carapace').getWorldPosition(new Vector3());
  const p=new Vector3();
  let radius=0;
  // Sweeping all vertices about X also checks the intermediate angles
  // that would be missed by sampling just a few poses.
  model.traverseVisible(part=>{
    if(!part.isMesh)return;
    const positions=part.geometry.attributes.position;
    for(let i=0;i<positions.count;i++) {
      p.fromBufferAttribute(positions,i).applyMatrix4(part.matrixWorld).sub(center);
      radius=Math.max(radius,Math.hypot(p.y,p.z));
    }
  });
  assert.ok(radius<=center.y+.0005,'hardware projects through the floor during roll');
  const support=extent(model.getObjectByName('Talon'));
  assert.ok(Math.abs(support.min.y)<.0005);
  const a=extent(model.getObjectByName('Left cannon'));
  const b=extent(model.getObjectByName('Right cannon'));
  assert.ok(Math.abs(a.min.y-b.min.y)<1e-6);
  assert.ok(Math.abs(a.max.x+b.min.x)<1e-6);
  const {unit,rows}=compareProportions(machine);
  assert.equal(unit,'% of wheel height');
  assert.equal(rows.length,2);
  for(const row of rows)assert.ok(row.within,row.label+' '+row.value);
});


test('destroyer checks move the weighted mesh and restore every bind transform',()=>{
  for(const id of ['droideka','ddkField','ddkSniper','ddkWheel']) {
    const config=configuration(id),subject=riggedSubject(config);
    const {rig}=subject;
    const bind=rig.bones.map(b=>b.matrixWorld.clone());
    assert.equal(rig.bone('talon_l').parent,rig.bone('coxa_l'));
    assert.equal(rig.bone('spine_11').parent,rig.bone('spine_10'));
    assert.equal(rig.bone('cradle').parent,rig.bone('spine_11'));
    for(const [key] of profileFor(config).poses) {
      if(key==='bind'&&id!=='ddkField')continue;
      const batch=poseBatch(subject,key);
      if(id==='ddkField') {
        const field=fieldMesh(),p=new Vector3();
        let far=0;
        for(const mesh of batch.children) {
          const positions=mesh.geometry.attributes.position;
          for(let i=0;i<positions.count;i++) {
            far=Math.max(far,p.fromBufferAttribute(positions,i).distanceTo(field.position));
          }
        }
        assert.ok(far<field.geometry.parameters.radius-.01,key+' exceeds field clearance');
        if(key==='bind')continue;
      }
      const floor=extent(batch).min.y;
      assert.ok(Math.abs(floor)<.0005,id+' '+key+' floor '+floor);
      const joint=name=>batch.userData.joints.find(j=>j.name===name).position;
      const rest=name=>new Vector3().setFromMatrixPosition(rig.bone(name).matrixWorld);
      rig.bones.forEach((bone,i)=>assert.ok(bone.matrixWorld.equals(bind[i]),bone.name));
      if(key==='lift') {
        assert.ok(joint('talon_l').y-rest('talon_l').y>.2);
        assert.ok(joint('talon_r').equals(rest('talon_r')));
      } else if(key==='track') {
        for(const side of ['_l','_r']) {
          const wrist='wrist'+side,elbow='elbow'+side;
          assert.ok(joint(wrist).y-rest(wrist).y>.07);
          assert.ok(Math.abs(joint(wrist).distanceTo(joint(elbow))-rest(wrist).distanceTo(rest(elbow)))<1e-6);
        }
      } else if(key==='sight')assert.ok(extent(batch).max.z>1.35);
      else {
        assert.ok(joint('drive').distanceTo(rest('drive'))>.4);
        assert.ok(Math.abs(joint('roll_axis').distanceTo(joint('drive'))-
          rest('roll_axis').distanceTo(rest('drive')))<1e-6);
      }
    }
  }
});

test('tracking aligns both sliding rods, also on the shielded chassis',()=>{
  const {rig}=riggedSubject(configuration('ddkField'));
  rig.testPose('track');
  for(const suffix of ['_l','_r']) {
    const ends=['sleeve','rod'].map(name=>rig.bone(name+suffix));
    const [a,b]=ends.map(bone=>bone.getWorldPosition(new Vector3()));
    const axis=b.sub(a).normalize();
    for(const end of ends) {
      const direction=new Vector3(0,1,0).applyQuaternion(end.getWorldQuaternion(new Quaternion()));
      assert.ok(direction.dot(axis)>.999999);
    }
  }
});

test('the destroyer atlas preserves rigid carriers and flexible spine weights',()=>{
  const {model,rig}=riggedSubject(configuration('droideka'));
  const batch=batchModel(model,true,rig);
  makeAtlas(batch,2048);
  const used=new Set();
  let flex=0;
  for(const mesh of batch.children) {
    const {skinIndex,skinWeight,position}=mesh.geometry.attributes;
    assert.ok(skinIndex.array instanceof Uint16Array);
    assert.equal(position.count,skinWeight.count);
    assert.equal(position.count,skinIndex.count);
    for(let i=0;i<position.count;i++) {
      const joint=rig.bones[skinIndex.getX(i)].name;
      used.add(joint);
      const w=skinWeight.getX(i),v=skinWeight.getY(i);
      if(w<0||v<0||!(Math.abs(w+v-1)<1e-6))assert.fail('bad weights at '+i);
      if(v>0) {
        const a=rig.bones[skinIndex.getX(i)],b=rig.bones[skinIndex.getY(i)];
        const [parent,child]=a.parent===b?[b,a]:[a,b];
        assert.ok(w>=v&&child.parent===parent);
        assert.ok(/^(spine_|shoulder_|elbow_)/.test(parent.name),parent.name);
        flex++;
      }
    }
  }
  assert.ok(flex>1000);
  for(const bone of rig.bones.slice(1))assert.ok(used.has(bone.name),bone.name);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Raycaster,Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {references} from '../src/armory/sources.js';
import {UNIT} from '../src/model/materials.js';
import {profileFor,riggedSubject} from '../src/rig/index.js';
import {poseBatch} from '../src/rig/pose.js';
import {compareProportions} from '../src/references/measure.js';

function subject(id,options={},count) {
  const spec={...configuration(id),...options};
  const s=riggedSubject(spec);
  const library=references(id,spec);
  assert.ok(library.keys.length>=3);
  assert.equal(s.model.userData.dimensions.metersPerUnit,.001);
  const {rows}=compareProportions(s);
  assert.ok(rows.length>0);
  if(count!==undefined)assert.equal(rows.length,count);
  for(const row of rows){
    assert.ok(library.keys.includes(row.study),row.study);
    assert.ok(row.within,id+' / '+row.label+' '+row.value+' target '+row.target);
  }
  return s;
}

// Check every vertex, including nested joints and mirrored carries,
// against a fresh build at the requested endpoint. Inverse bind drift and
// a reversed latch can hide in the whole-prop bounds.
function equivalent(a,b,flexible=false) {
  assert.equal(a.children.length,b.children.length);
  let error=0;
  const used=new Set();
  for(const [i,mesh] of a.children.entries()){
    const {position,skinIndex,skinWeight}=mesh.geometry.attributes;
    const target=b.children[i].geometry.attributes.position;
    assert.equal(position.count,target.count);
    for(let j=0;j<position.count;j++){
      const k=skinIndex.getX(j);
      assert.ok(k>0);
      used.add(k);
      if(flexible&&skinWeight.getY(j)>0){
        const second=skinIndex.getY(j);
        assert.ok(Math.abs(k-second)===1&&second>0);
        assert.ok(Math.abs(skinWeight.getX(j)+skinWeight.getY(j)-1)<1e-6);
        assert.ok(skinWeight.getX(j)>=skinWeight.getY(j));
        for(const joint of [k,second])assert.match(a.userData.joints[joint].name,/_lead_\d+$/);
        used.add(second);
      }else assert.equal(skinWeight.getX(j),1);
      error=Math.max(error,Math.abs(position.getX(j)-target.getX(j)),
        Math.abs(position.getY(j)-target.getY(j)),Math.abs(position.getZ(j)-target.getZ(j)));
    }
  }
  assert.ok(error<1e-6,'Maximum vertex error '+error);
  assert.equal(used.size,a.userData.joints.length-1);
}

function bounds(s,b,keys) {
  const u=s.model.userData.dimensions.display*UNIT;
  const box=new Box3(),v=new Vector3();
  for(const mesh of b.children){
    const {position,skinIndex}=mesh.geometry.attributes;
    for(let i=0;i<position.count;i++){
      if(!keys||keys.includes(b.userData.joints[skinIndex.getX(i)].name))
        box.expandByPoint(v.fromBufferAttribute(position,i).divideScalar(u));
    }
  }
  assert.ok(!box.isEmpty());
  return box;
}

test('Supply crate lid, catches and both handles carry the complete mesh to all endpoints',()=>{
  const closed=subject('cube',{},12),open=subject('cube',{handles:'in',lid:'open'},8);
  const secured=subject('cube',{handles:'in'},11);
  assert.equal(closed.rig.bones.length,7);
  const a=poseBatch(closed),b=poseBatch(open);
  equivalent(poseBatch(closed,'open'),b);
  equivalent(poseBatch(open,'carry'),a);
  equivalent(poseBatch(open,'secure'),poseBatch(secured));
  const bin=bounds(closed,a);
  assert.ok(Math.abs(bin.min.y)<.001&&Math.abs(bin.max.y-704)<.001);
  assert.ok(bounds(open,b,['cube_lid']).max.z< -321);
  assert.ok(bounds(open,b,['cube_latch_l','cube_latch_r']).max.y<650);
  const empty=subject('cube',{inside:'empty'});
  equivalent(poseBatch(empty,'open'),poseBatch(subject('cube',{inside:'empty',lid:'open',handles:'in'})));
});

test('Portable cover folds the two supports independently, inside the end posts',()=>{
  const deployed=subject('wall',{},13),folded=subject('wall',{feet:'up'},13);
  const a=poseBatch(deployed),b=poseBatch(folded);
  assert.equal(deployed.rig.bones.length,4);
  equivalent(poseBatch(deployed,'fold'),b);
  equivalent(poseBatch(folded,'deploy'),a);
  const wall=bounds(deployed,a,['wall']);
  assert.ok(Math.abs(wall.min.y)<.001);
  for(const s of ['l','r']){
    const key=['wall_shoe_'+s];
    const inUse=bounds(deployed,a,key),stowed=bounds(folded,b,key);
    assert.ok(Math.abs(inUse.min.y)<.001&&inUse.min.z< -711);
    assert.ok(stowed.max.y>452&&stowed.min.y>25);
    assert.ok(stowed.min.z> -421&&stowed.min.x>wall.min.x&&stowed.max.x<wall.max.x);
  }
  const left=bounds(deployed,a,['wall_shoe_l']);
  const right=bounds(deployed,a,['wall_shoe_r']);
  assert.ok(left.min.x-right.max.x>1700);
});

test('Ammunition case releases both levers and lifts only the requested insert',()=>{
  for(const contents of ['full','empty']){
    const closed=subject('ammo',{contents},31),open=subject('ammo',{lid:'open',contents},15);
    const a=poseBatch(closed),b=poseBatch(open),released=poseBatch(closed,'release');
    assert.equal(closed.rig.bones.length,contents==='full'?10:5);
    equivalent(poseBatch(closed,'open'),b);
    equivalent(poseBatch(open,'secure'),a);
    const handles=['ammo_latch_l','ammo_latch_r'];
    assert.ok(Math.abs(bounds(closed,a).min.y)<.001);
    assert.ok(Math.abs(bounds(closed,a).max.y-352)<.001);
    assert.ok(bounds(closed,released,handles).max.z>306);
    assert.ok(bounds(closed,released,handles).min.y>10);
    assert.ok(bounds(open,b,['ammo_lid']).max.z< -184);
    if(contents==='empty')continue;
    const load=poseBatch(closed,'issue');
    for(let i=1;i<=5;i++){
      const key=['ammo_insert_'+i];
      const fitted=bounds(open,b,key),lifted=bounds(closed,load,key);
      assert.ok(fitted.max.y<196&&fitted.min.y>49);
      assert.ok(Math.abs(lifted.max.y-fitted.max.y-(i===3?116:0))<.001);
      assert.ok(Math.abs(lifted.min.x-fitted.min.x)<.001);
    }
  }
});

test('Cargo lid lifts, clears the tub and rests behind two removable trays',()=>{
  const shut=subject('cargo',{},27),lifted=subject('cargo',{lid:'lifted'},14);
  const open=subject('cargo',{lid:'aside'},14);
  assert.equal(shut.rig.bones.length,5);
  equivalent(poseBatch(shut,'lifted'),poseBatch(lifted));
  equivalent(poseBatch(shut,'aside'),poseBatch(open));
  equivalent(poseBatch(open,'closed'),poseBatch(shut));
  const full=poseBatch(shut),clear=poseBatch(shut,'clear'),off=poseBatch(open);
  const lid=['cargo_lid'],tub=bounds(shut,full,['cargo']);
  assert.ok(Math.abs(tub.min.y)<.001);
  assert.ok(bounds(shut,clear,lid).min.y>tub.max.y);
  const removed=bounds(open,off,lid);
  assert.ok(removed.max.z<tub.min.z-80&&Math.abs(removed.min.y)<.001);
  const check=poseBatch(open,'unpack');
  for(const s of ['l','r']){
    const tray=['cargo_tray_'+s],old=bounds(open,off,tray);
    assert.ok(old.max.y<bounds(shut,full,lid).min.y);
    assert.ok(Math.abs(bounds(open,check,tray).min.y-old.min.y-(s==='l'?241:0))<.001);
  }
  const empty=subject('cargo',{bins:'none'});
  assert.equal(empty.rig.bones.length,3);
  equivalent(poseBatch(empty,'aside'),poseBatch(subject('cargo',{bins:'none',lid:'aside'})));
});

// A lip or switch can be higher than the stacking surface. Project each
// mesh against a translated copy, excluding parts outside the contact
// height. Count the pads so that a hovering upper crate cannot pass.
test('Closed stacks clear raised locks and land on every pad',()=>{
  for(const [id,pitch,n] of [['cargo',694,8],['cube',701.39,4]]){
    const {model}=subject(id);
    const frame=model.getObjectByName(id),base=frame.matrixWorld.clone().invert();
    const bottom=[],top=[];
    frame.traverseVisible(o=>{
      if(!o.isMesh)return;
      o.geometry.computeBoundingBox();
      const b=o.geometry.boundingBox.clone().applyMatrix4(base.clone().multiply(o.matrixWorld));
      const item={name:o.parent.name+' / '+o.name,b};
      if(b.max.y>=pitch-.01)top.push(item);
      if(b.min.y<20)bottom.push(item);
    });
    const contacts=new Set();
    for(const a of top)for(const b of bottom){
      const t=b.b.clone().translate(new Vector3(0,pitch-.02,0));
      if(!a.b.intersectsBox(t))continue;
      const overlap=a.b.max.y-t.min.y;
      assert.ok(overlap<.03,id+' '+a.name+' meets '+b.name+' depth '+overlap);
      contacts.add(b);
    }
    assert.equal(contacts.size,n,id);
  }
});

test('Coolant drum opens above the rim and clears the manifold seat',()=>{
  const closed=subject('garDrum',{},16),lifted=subject('garDrum',{cap:'raise'},15);
  const off=subject('garDrum',{cap:'off'},15);
  const released=subject('garDrum',{cap:'off',ports:'free'},11);
  const a=poseBatch(closed),b=poseBatch(lifted),c=poseBatch(off),d=poseBatch(released);
  assert.equal(closed.rig.bones.length,4);
  equivalent(poseBatch(closed,'raise'),b);
  equivalent(poseBatch(closed,'off'),c);
  equivalent(poseBatch(closed,'service'),d);
  equivalent(poseBatch(released,'seat'),a);
  const cap=['drum_cap'],mount=['drum_manifold'],vessel=bounds(closed,a,['drum']);
  assert.ok(bounds(lifted,b,cap).min.y>vessel.max.y);
  assert.ok(bounds(off,c,cap).max.x<vessel.min.x-40);
  assert.ok(Math.abs(bounds(off,c,cap).min.y)<.001&&Math.abs(vessel.min.y)<.001);
  const seated=bounds(closed,a,mount);
  assert.ok(Math.abs(seated.min.z-256)<.001&&seated.max.y<520);
  assert.ok(Math.abs(bounds(released,d,mount).min.z-seated.min.z-118)<.001);
});

test('Water cask has two working rings and a removable stopper',()=>{
  const seated=subject('water',{},16);
  assert.equal(seated.rig.bones.length,5);
  const up=subject('water',{rings:'up'},14),a=poseBatch(seated),b=poseBatch(up);
  equivalent(poseBatch(seated,'carry'),b);
  equivalent(poseBatch(up,'seat'),a);
  const open=subject('water',{plug:'open'}),lifted=subject('water',{plug:'raise'});
  equivalent(poseBatch(seated,'open'),poseBatch(open));
  equivalent(poseBatch(seated,'raise'),poseBatch(lifted));
  for(const sign of [-1,1]){
    const joint=['water_ring_'+(sign>0?'front':'back')];
    const old=bounds(seated,a,joint),carrying=bounds(up,b,joint);
    assert.ok(old.min.y<431&&carrying.min.y>477);
    assert.ok((sign===1?carrying.max.z:-carrying.min.z)>238);
  }
  const key=['water_plug'];
  assert.ok(bounds(lifted,poseBatch(lifted),key).min.y>630);
  const plug=bounds(open,poseBatch(open),key);
  assert.ok(Math.abs(plug.min.y-559)<.001&&plug.max.x< -48);
});

test('Medical chest seats all twelve feet and carries only the packs resting on the lid',()=>{
  for(const load of ['top','inside','empty']){
    const shut=subject('medcase',{load},load==='top'?27:23);
    const open=subject('medcase',{load,lid:'open'},22);
    const high=subject('medcase',{load,lid:'raise'},22);
    const full=poseBatch(shut),off=poseBatch(open),raised=poseBatch(high);
    const tub=['medcase'],lid=['medcase_lid'];
    assert.equal(shut.rig.bones.length,load==='empty'?3:5);
    equivalent(poseBatch(shut,'raise'),raised);
    equivalent(poseBatch(shut,'open'),off);
    equivalent(poseBatch(open,'seat'),full);
    const ground=bounds(shut,full,tub),cover=bounds(open,off,lid);
    assert.ok(Math.abs(ground.min.y)<.001&&Math.abs(cover.min.y)<.001);
    const feet=shut.model.getObjectsByProperty('name','Insulator foot');
    assert.equal(feet.length,12);
    for(const foot of feet){
      assert.ok(Math.abs(new Box3().setFromObject(foot,true).min.y)<1e-6);
    }
    assert.ok(cover.max.z<ground.min.z-40);
    assert.ok(bounds(high,raised,lid).min.y>ground.max.y+250);
    const clear=bounds(shut,poseBatch(shut,'clear'),lid);
    assert.ok(Math.abs(clear.max.z-cover.max.z)<.001);
    assert.ok(Math.abs(clear.min.y-bounds(high,raised,lid).min.y)<.001);
    if(load==='empty')continue;
    const lifted=poseBatch(shut,'issue');
    for(const j of [1,2]){
      const key=['medcase_pack_'+j];
      const initial=bounds(shut,full,key),rest=bounds(open,off,key);
      const offset=load==='top'?308:0;
      assert.ok(Math.abs(initial.min.y-(load==='top'?539:114.5))<.001);
      assert.ok(Math.abs(rest.min.y-initial.min.y+offset)<.001);
      assert.ok(Math.abs(rest.min.z-initial.min.z+(load==='top'?606:0))<.001);
      assert.ok(Math.abs(bounds(shut,lifted,key).min.y-rest.min.y-(j===1?240:0))<.001);
    }
  }
});

test('Blast screen keeps the sight opening clear with the visor parked below it',()=>{
  const full=subject('screen',{},27);
  const low=subject('screen',{window:'low'},26),shut=subject('screen',{window:'closed'},26);
  const packed=subject('screen',{window:'closed',foot:'up',handle:'up'},26);
  const a=poseBatch(full),b=poseBatch(low),c=poseBatch(shut),d=poseBatch(packed);
  assert.equal(full.rig.bones.length,5);
  equivalent(poseBatch(full,'low'),b);
  equivalent(poseBatch(full,'closed'),c);
  equivalent(poseBatch(full,'pack'),d);
  equivalent(poseBatch(packed,'stand'),a);
  const foot=['screen_platform'],visor=['screen_visor'];
  const platform=bounds(full,a,foot);
  assert.ok(Math.abs(platform.min.y)<.001&&platform.min.z< -565);
  assert.ok(bounds(packed,d,foot).max.y>470);
  assert.ok(Math.abs(bounds(shut,c,visor).min.y-bounds(full,a,visor).min.y-323)<.001);
  const u=full.model.userData.dimensions.display*UNIT;
  const line=new Raycaster();
  for(const batch of [a,b,c]){
    batch.updateMatrixWorld(true);
    const clear=(x,y)=>{
      line.set(new Vector3(x,y,300).multiplyScalar(u),new Vector3(0,0,-1));
      return line.intersectObjects(batch.children,false).length===0;
    };
    for(const x of [-312,-174,0,174,312]){
      assert.equal(clear(x,1605),false);
      assert.equal(clear(x,1500),batch!==c);
      assert.equal(clear(x,1350),batch===a);
      assert.equal(clear(x,1212),false);
    }
    for(const x of [-411,411])assert.equal(clear(x,1416),false);
  }
});

test('Power lead releases as a unit and bends without pulling the socket off the housing',()=>{
  const on=subject('power',{},27),free=subject('power',{lead:'free'},28);
  const down=subject('power',{handles:'down',lead:'free'},26);
  const bare=subject('power',{lead:'bare'},28);
  assert.equal(on.rig.bones.length,18);
  assert.equal(bare.rig.bones.length,4);
  const a=poseBatch(on),b=poseBatch(free),c=poseBatch(down);
  equivalent(poseBatch(on,'release'),b,true);
  equivalent(poseBatch(free,'connect'),a,true);
  equivalent(poseBatch(free,'rest'),c,true);
  equivalent(poseBatch(down,'carry'),b,true);
  equivalent(poseBatch(bare,'rest'),poseBatch(subject('power',{handles:'down',lead:'bare'})));
  const routed=poseBatch(on,'route'),shoe=['power'],cap=['power_plug'];
  const end=['power_lead_12'];
  const plug=bounds(on,a,cap),point=bounds(on,a,end);
  assert.ok(Math.abs(bounds(free,b,cap).min.z-plug.min.z-98)<.001);
  assert.ok(bounds(on,routed,cap).equals(plug));
  assert.ok(bounds(on,a,shoe).equals(bounds(on,routed,shoe)));
  assert.ok(bounds(on,routed,end).max.z>point.max.z+67);
  assert.ok(Math.abs(bounds(on,routed,end).min.y)<.001);
  assert.ok(Math.abs(bounds(on,routed).min.y)<.001);
  assert.ok(Math.abs(bounds(on,a,shoe).min.y)<.001);
  // Verify that the hose really has blended rings and a continuous
  // parent chain. A rigid hose can also match the release endpoint.
  let blends=0;
  for(const mesh of a.children){
    const {skinWeight}=mesh.geometry.attributes;
    for(let j=0;j<skinWeight.count;j++)if(skinWeight.getY(j)>0)blends++;
  }
  assert.ok(blends>8000);
  for(let j=0;j<=12;j++)assert.equal(on.rig.bone('power_lead_'+j).parent.name,
    j?'power_lead_'+(j-1):'power_plug');
});

test('Rig inspector omits controls for removed loads',()=>{
  for(const [id,opt,pose] of [['power',{lead:'bare'},'route'],['ammo',{contents:'empty'},'issue'],
    ['cargo',{bins:'none'},'unpack'],['medcase',{load:'empty'},'issue']]){
    const has=cfg=>profileFor({...configuration(id),...cfg}).poses.some(([key])=>key===pose);
    assert.ok(has({}));
    assert.ok(!has(opt));
    assert.ok(has({}));
  }
});

test('Cargo pallet has four fork channels, sixteen through holes and four independent eyes',()=>{
  const flat=subject('garPallet',{},24),raised=subject('garPallet',{eyes:'up'},24);
  const a=poseBatch(flat),b=poseBatch(raised);
  assert.equal(flat.rig.bones.length,6);
  equivalent(poseBatch(flat,'up'),b);
  equivalent(poseBatch(raised,'flat'),a);
  for(let i=1;i<=4;i++){
    const names=['pallet_eye_'+i];
    assert.ok(bounds(flat,a,names).max.y<202);
    assert.ok(bounds(raised,b,names).max.y>255);
  }
  assert.ok(Math.abs(bounds(flat,a).min.y)<.001);
  assert.ok(Math.abs(bounds(flat,a).max.y-202)<.001);
  const u=flat.model.userData.dimensions.display*UNIT,ray=new Raycaster();
  const clear=(p,d)=>{
    ray.set(new Vector3(...p).multiplyScalar(u),new Vector3(...d));
    return !ray.intersectObject(flat.model,true).length;
  };
  // 180 mm blades enter from either side of the two crossing channels.
  for(const sign of [-1,1])for(const dx of [-90,0,90])for(const y of [10,60,100]){
    const x=sign*378+dx;
    assert.ok(clear([x,y,900],[0,0,-1]));
    assert.ok(clear([900,y,x],[-1,0,0]));
  }
  for(const x of [-204,-68,68,204])for(const z of [-204,-68,68,204]){
    assert.ok(clear([x,260,z],[0,-1,0]));
    assert.ok(!clear([x+47,260,z],[0,-1,0]));
  }
});

test('Pallet loads have separate joints, no overhang and firm contact under every container',()=>{
  const deck=subject('garPallet');
  const u=deck.model.userData.dimensions.display*UNIT;
  const ray=new Raycaster();
  const supported=(x,z)=>{
    ray.set(new Vector3(x,270,z).multiplyScalar(u),new Vector3(0,-1,0));
    const hit=ray.intersectObject(deck.model,true)[0];
    return !!hit&&Math.abs(hit.point.y/u-202)<.01;
  };
  for(const [load,checks,joints,n] of [['crates',35,30,4],['cases',51,14,2],['fluids',56,36,9]]){
    const flat=subject('garPallet',{load},checks);
    const raised=subject('garPallet',{load,eyes:'up'},checks);
    assert.equal(raised.rig.bones.length,joints);
    equivalent(poseBatch(flat,'up'),poseBatch(raised));
    const boxes=[];
    for(const o of raised.model.getObjectByName('pallet').children){
      if(!o.userData.fieldId)continue;
      const {x,z}=o.position;
      const {machine}=o.userData.fieldConfig;
      const body=new Box3().setFromObject(o,true);
      assert.ok(Math.abs(body.min.y/u-202)<.001);
      for(const axis of ['x','z'])assert.ok(body.min[axis]/u>=-860&&body.max[axis]/u<=860);
      for(const previous of boxes)assert.ok(!body.intersectsBox(previous));
      boxes.push(body);
      if(machine==='cube'||machine==='cargo'){
        const cube=machine==='cube';
        for(const dx of cube?[-274,274]:[-491,-268,268,491])
          for(const dz of cube?[-274,274]:[-149,149])
            for(const i of [-12,12])for(const j of [-12,12]){
              assert.ok(supported(x+dx+i,z+dz+j),o.name+' '+[dx,dz,i,j]);
            }
      }else{
        const r=machine==='water'?144:169;
        const covered=Array.from({length:16},(_,j)=>{
          const t=j*Math.PI/8;
          return supported(x+r*Math.sin(t),z+r*Math.cos(t));
        });
        // No continuous unsupported sector may reach half the ring.
        assert.ok(covered.filter(Boolean).length>=8);
        assert.ok(!covered.concat(covered).map(Number).join('').includes('00000000'));
      }
    }
    assert.equal(boxes.length,n);
  }
});

test('Command table lifts the entire rim while the optical head rotates independently',()=>{
  for(const display of ['relief','off']){
    const low=subject('holo',{height:'low',display},36),high=subject('holo',{display},32);
    assert.equal(high.rig.bones.length,4);
    assert.equal(high.rig.bone('holo_rotor').parent.name,'holo_lift');
    const a=poseBatch(low),b=poseBatch(high),turn=poseBatch(high,'turn');
    equivalent(poseBatch(low,'high'),b);
    equivalent(poseBatch(high,'low'),a);
    assert.ok(bounds(low,a,['holo']).equals(bounds(high,b,['holo'])));
    assert.ok(Math.abs(bounds(low,a).min.y)<.001);
    const deck=bounds(low,a,['holo_lift']);
    assert.ok(Math.abs(deck.max.x-deck.min.x-2541)<.001);
    assert.ok(Math.abs(bounds(high,b,['holo_lift']).max.y-deck.max.y-286)<.001);
    const lit=display==='relief';
    assert.equal(!!high.model.getObjectByName('Terrain projection'),lit);
    assert.ok(lit?bounds(high,b).max.y>1498:bounds(high,b).max.y<991);
    const optic=b.userData.joints.findIndex(j=>j.name==='holo_rotor');
    assert.ok(optic>0);
    // The check pose is a 90° turn about the vertical axis of the optic.
    const p=new Vector3(),q=new Vector3();
    for(const [i,mesh] of b.children.entries()){
      const {position,skinIndex}=mesh.geometry.attributes;
      for(let j=0;j<position.count;j++){
        p.fromBufferAttribute(position,j);
        q.fromBufferAttribute(turn.children[i].geometry.attributes.position,j);
        if(skinIndex.getX(j)===optic)p.set(p.z,p.y,-p.x);
        assert.ok(q.distanceTo(p)<1e-6);
      }
    }
  }
});

test('Cable reel retracts its brake before turning the barrel and winding',()=>{
  for(const cable of ['full','bare']){
    const total=cable==='full'?15:11;
    const lock=subject('reel',{cable},total);
    const free=subject('reel',{cable,lock:'free'},total);
    const turn=subject('reel',{cable,lock:'turn'},total);
    assert.equal(lock.rig.bones.length,4);
    const a=poseBatch(lock),b=poseBatch(free),c=poseBatch(turn);
    equivalent(poseBatch(lock,'free'),b);
    equivalent(poseBatch(free,'turn'),c);
    equivalent(poseBatch(turn,'set'),a);
    const shoe=['reel_release'],drum=['reel_drum'];
    assert.ok(Math.abs(bounds(free,b,shoe).min.x-bounds(lock,a,shoe).min.x-28)<.001);
    assert.ok(bounds(free,b,shoe).min.x>bounds(turn,c,drum).max.x);
    assert.ok(bounds(lock,a,['reel']).equals(bounds(turn,c,['reel'])));
    for(const batch of [a,b,c]){
      assert.ok(Math.abs(bounds(lock,batch).min.y)<.001);
      assert.ok(bounds(lock,batch,drum).min.y>65);
    }
    assert.equal(!!lock.model.getObjectByName('Line socket'),cable==='full');
  }
});

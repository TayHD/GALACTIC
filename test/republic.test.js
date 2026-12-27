import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Triangle,Vector3} from 'three';
import {UNIT} from '../src/model/materials.js';
import {references} from '../src/armory/sources.js';
import {configuration} from '../src/armory/catalog.js';
import {riggedSubject} from '../src/rig/index.js';
import {poseBatch} from '../src/rig/pose.js';
import {compareProportions} from '../src/references/measure.js';

const rigged=(id,changes={})=>riggedSubject({...configuration(id),...changes});
const joint=(batch,key)=>batch.userData.joints.find(row=>row.name===key).position;
function bounds(batch,key) {
  const index=batch.userData.joints.findIndex(row=>row.name===key);
  const box=new Box3(),p=new Vector3();
  for(const mesh of batch.children) {
    const {position,skinIndex,skinWeight}=mesh.geometry.attributes;
    for(let i=0;i<position.count;i++){
      if(skinIndex.getX(i)!==index)continue;
      assert.equal(skinWeight.getX(i),1,key);
      box.expandByPoint(p.fromBufferAttribute(position,i));
    }
  }
  assert.ok(!box.isEmpty(),key+' has no vertices');
  return box;
}
function compare(subject,n) {
  const {rows}=compareProportions(subject);
  assert.equal(rows.length,n);
  for(const row of rows)assert.ok(row.within,row.label+' '+row.value);
}

test('AT-TE silhouette and loaded tripod stance use the weighted support geometry',()=>{
  const walker=rigged('atte');
  assert.equal(walker.rig.bones.length,41);
  compare(walker,16);
  const helmet=new Box3().setFromObject(walker.head,true).expandByScalar(6*UNIT);
  const face=new Triangle();
  walker.model.getObjectByName('Cannon hood').traverse(o=>{
    if(!o.isMesh)return;
    const {attributes:{position},index}=o.geometry;
    const at=(p,i)=>p.fromBufferAttribute(position,index?index.getX(i):i).applyMatrix4(o.matrixWorld);
    for(let i=0;i<(index?.count||position.count);i+=3){
      at(face.a,i);
      at(face.b,i+1);
      at(face.c,i+2);
      assert.ok(!helmet.intersectsTriangle(face),'splinter shield clips helmet');
    }
  });
  const before=poseBatch(walker);
  const step=poseBatch(walker,'step');
  const floor=(batch,leg)=>bounds(batch,leg).min.y/UNIT;
  for(const s of ['l','r'])for(const part of ['fore_ankle','aft_ankle','main_pad']) {
    const leg=part+'_'+s;
    assert.ok(Math.abs(floor(before,leg))<.02,leg);
    const raised=(part==='main_pad')===(s==='r');
    assert.ok(raised?floor(step,leg)>26:Math.abs(floor(step,leg))<.02,leg);
  }
  // Both ram axes must still lie on the line between the pivots.
  for(const b of [before,step]) {
    const rod=joint(b,'rod_r'),housing=joint(b,'jack_r');
    const arm=housing.clone().sub(rod),l=arm.length()/UNIT;
    assert.ok(l<428&&l>228,'insertion length '+l);
    for(const key of ['rod_r','jack_r']){
      const midpoint=bounds(b,key).getCenter(new Vector3());
      const offset=midpoint.sub(rod).cross(arm).length()/arm.length()/UNIT;
      assert.ok(offset<16,'off axis '+offset);
    }
  }
  const target=poseBatch(walker,'target');
  assert.ok(bounds(target,'recoil').max.y>bounds(before,'recoil').max.y+.087);
  assert.equal(joint(before,'driver_yaw').distanceTo(joint(target,'driver_yaw')),0);
  walker.model.getObjectByName('Hind pad').position.z+=250;
  const reach=compareProportions(walker).rows.find(row=>row.label==='Ankle spacing');
  assert.ok(!reach.within);
});
test('AT-TE accepts an empty seat, alternative stances and traverse settings',()=>{
  for(const stance of ['staggered','splay']) {
    const walker=rigged('atte',{crew:'empty',stance,turret:'turn',fire:'split'});
    compare(walker,11);
    assert.equal(poseBatch(walker,'target').userData.joints.length,41);
  }
});

function liftClearance(batch,frame,lift) {
  // Every point on a triangle lies inside its XZ box. In each vertical
  // column bound the uppermost point of any walker triangle and the
  // lowermost point of any carrier triangle. Rewind the vertical lift,
  // leaving the arms open. Positive clearance covers the whole ascent.
  const width=432,n=width**2;
  const ceiling=new Float32Array(n).fill(-Infinity);
  const floor=new Float32Array(n).fill(Infinity);
  const start=batch.userData.joints.findIndex(r=>r.name==='chassis');
  const inv=frame.matrixWorld.clone().invert();
  const a=new Vector3(),b=new Vector3(),c=new Vector3();
  const index=x=>Math.floor(x/8)+width/2;
  for(const mesh of batch.children){
    const {index:faces,attributes:{position,skinIndex}}=mesh.geometry;
    const point=(p,i)=>p.fromBufferAttribute(position,faces.getX(i)).applyMatrix4(inv);
    for(let i=0;i<faces.count;i+=3){
      const cargo=skinIndex.getX(faces.getX(i))>=start;
      point(a,i);point(b,i+1);point(c,i+2);
      const x0=index(Math.min(a.x,b.x,c.x)),x1=index(Math.max(a.x,b.x,c.x));
      const z0=index(Math.min(a.z,b.z,c.z)),z1=index(Math.max(a.z,b.z,c.z));
      for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
        const k=z*width+x;
        if(cargo)ceiling[k]=Math.max(a.y,b.y,c.y,ceiling[k]);
        else floor[k]=Math.min(a.y,b.y,c.y,floor[k]);
      }
    }
  }
  let clearance=Infinity,cell;
  for(let k=0;k<n;k++){
    const gap=floor[k]-ceiling[k]-lift;
    if(gap<clearance){clearance=gap;cell=k;}
  }
  const x=(cell%width-width/2)*8,z=(Math.floor(cell/width)-width/2)*8;
  assert.ok(Number.isFinite(clearance)&&clearance>0,'interference near '+[x,z]+' gap '+clearance);
  return clearance;
}

test('LAAT/c hoist aligns both caps, carries a rigid walker and can separate above it',t=>{
  const ship=rigged('laatc');
  compare(ship,12);
  const frame=ship.model.getObjectByName('LAAT/c');
  const bearing=frame.getObjectsByProperty('name','Lifting seat');
  const unit=frame.scale.y*UNIT;
  const {rig}=ship;
  assert.equal(rig.bones.length,54);
  for(const cap of bearing){
    const seat=cap.getWorldPosition(new Vector3());
    const id=seat.x<0?'magnet_r':'magnet_l';
    const pad=rig.bone(id).getWorldPosition(new Vector3());
    assert.ok(pad.distanceTo(seat)<1e-7,'attachment '+id);
  }
  const before=poseBatch(ship);
  const clear=poseBatch(ship,'clear');
  const delta=(batch,key)=>joint(batch,key).clone().sub(joint(before,key)).divideScalar(unit);
  assert.ok(delta(clear,'magnet_l').x>150&&delta(clear,'magnet_r').x< -150);
  assert.ok(delta(clear,'chassis').length()<1e-6);
  assert.ok(delta(clear,'main_drive_l').length()<1e-6);
  const lift=delta(clear,'airframe').y;
  const gap=liftClearance(clear,frame,lift);
  t.diagnostic('Full lift clearance at open clamps, conservative lower bound '+gap.toFixed(2)+' cm');
  const carry=poseBatch(ship,'carry');
  for(const id of ['magnet_l','magnet_r','fore_ankle_l','aft_ankle_r','chassis','driver_pitch']){
    assert.ok(delta(carry,id).distanceTo(delta(carry,'airframe'))<1e-5,id);
  }
});

test('LAAT/c also exports without a walker or pilot',()=>{
  for(const load of ['empty','open']){
    const ship=rigged('laatc',{load,crew:'empty'});
    compare(ship,load==='open'?11:12);
    assert.equal(ship.rig.bones.length,14);
    assert.ok(!ship.model.getObjectByName('Flight crew'));
    assert.ok(!ship.rig.lookup.has('chassis'));
    const closed=poseBatch(ship,'carry'),opened=poseBatch(ship,'clear');
    assert.ok(bounds(opened,'magnet_l').min.x-bounds(closed,'magnet_l').min.x>.12);
  }
});

test('ARC-170 foils, canopy hinges and gear reach the same stops from either configuration',()=>{
  const flight=rigged('arc170');
  const parked=rigged('arc170',{gear:'land',foils:'closed',dome:'seated',turret:'turn',crew:'empty'});
  const down=rigged('arc170',{gear:'land'});
  compare(flight,16);
  compare(parked,15);
  compare(down,19);
  assert.equal(flight.rig.bones.length,23);
  assert.equal(parked.rig.bones.length,24);
  assert.ok(!parked.model.getObjectByName('Flight crew'));
  assert.equal(flight.model.getObjectsByProperty('name','Flight crew').length,3);
  const unit=flight.model.userData.dimensions.display*UNIT;
  const service=poseBatch(flight,'service'),attack=poseBatch(parked,'attack');
  const rest=poseBatch(flight),land=poseBatch(parked);
  const same=(name,a,b)=>{
    const x=bounds(a,name),y=bounds(b,name);
    assert.ok(Math.max(x.min.distanceTo(y.min),x.max.distanceTo(y.max))<.01*unit,name);
  };
  for(const side of ['l','r']) {
    const top='foil_top_'+side,low='foil_bottom_'+side;
    same(top,service,land);
    same(low,attack,rest);
    const delta=(pose,bone)=>bounds(pose,bone).getCenter(new Vector3()).y-joint(pose,'airframe').y;
    assert.ok(delta(attack,top)>80*unit&&delta(attack,low)< -80*unit);
    assert.ok(delta(service,top)<30*unit&&delta(service,low)> -30*unit);
  }
  for(const id of ['front','l','r']){
    const shoe='skid_'+id;
    same(shoe,service,land);
    same(shoe,attack,rest);
    assert.ok(Math.abs(bounds(service,shoe).min.y)<.001*unit,shoe+' floor');
    assert.ok(bounds(attack,shoe).min.y>unit*175,shoe+' folded');
    const distance=batch=>joint(batch,shoe).distanceTo(joint(batch,'gear_'+id));
    assert.ok(Math.abs(distance(service)-distance(attack))<1e-6);
  }
  for(const name of ['pilot_hood','observer_hood','tail_hood']){
    const open=bounds(service,name),closed=bounds(rest,name);
    assert.ok(Math.abs(open.getCenter(new Vector3()).x)>35*unit);
    assert.ok(Math.abs(closed.getCenter(new Vector3()).x)<12*unit);
  }
  assert.ok(bounds(attack,'barrel_upper').min.x< -65*unit);
  assert.ok(bounds(attack,'barrel_lower').max.x>51*unit);
  assert.ok(bounds(attack,'service_dome').max.y>630*unit);
});

test('V-19 wing roots, keel compressor and pads follow three different axes',()=>{
  const open=rigged('torrent'),closed=rigged('torrent',{wings:'up',crew:'empty',drive:'idle'});
  assert.equal(open.rig.bones.length,14);
  compare(open,16);
  compare(closed,11);
  const unit=open.model.userData.dimensions.display*UNIT;
  const hangar=poseBatch(open,'hangar'),sweep=poseBatch(open,'swing'),flight=poseBatch(closed,'flight');
  const a=poseBatch(open),b=poseBatch(closed);
  const relative=(batch,key,base)=>joint(batch,key).clone().sub(joint(batch,base)).divideScalar(unit);
  const axis=pose=>relative(pose,'compressor_keel','center_fin');
  assert.ok(axis(flight).y< -330&&axis(flight).z>250);
  assert.ok(axis(sweep).y< -250&&axis(sweep).z< -330);
  assert.ok(axis(hangar).y>330&&axis(hangar).z< -250);
  for(const pose of [flight,sweep,hangar]){
    assert.ok(Math.abs(axis(pose).length()-axis(a).length())<.001);
    assert.ok(new Box3().setFromObject(pose,true).min.y>=-.001*unit);
  }
  // The blasters are children of the wing roots. Recoil only changes Z.
  for(const s of ['l','r']){
    const tip=batch=>relative(batch,'blaster_'+s,'wing_'+s);
    assert.ok(Math.abs(tip(flight).x)>430);
    assert.ok(tip(flight).y< -365);
    assert.ok(Math.abs(tip(hangar).x)<21);
    assert.ok(tip(hangar).y>572);
    assert.ok(Math.abs(tip(flight).z-tip(a).z+9)<.01);
    assert.ok(tip(hangar).distanceTo(tip(b))<.01);
  }
  for(const name of ['wing_l','wing_r','center_fin','pad_l','pad_r','pad_front']){
    for(const [x,y] of [[hangar,b],[flight,a]]) {
      const p=bounds(x,name),q=bounds(y,name);
      assert.ok(p.min.distanceTo(q.min)<.01*unit&&p.max.distanceTo(q.max)<.01*unit,name);
    }
    if(name.startsWith('pad_'))assert.ok(Math.abs(bounds(hangar,name).min.y)<.001*unit);
  }
  assert.ok(bounds(sweep,'center_fin').min.y>.08);
});

test('BTL-B crew, elevation, recoil and level three-point gear use the exported rigid weights',()=>{
  const ship=rigged('btlb');
  const ground=rigged('btlb',{gear:'land',turret:'track',dome:'open',crew:'empty'});
  const unit=ship.model.userData.dimensions.display*UNIT;
  compare(ship,27);
  compare(ground,27);
  assert.equal(ship.rig.bones.length,14);
  assert.equal(ground.rig.bones.length,13);
  const stations=ship.model.getObjectsByProperty('name','Flight crew');
  assert.equal(stations.length,2);
  assert.ok(!ground.model.getObjectByName('Flight crew'));
  const carrier=o=>ship.rig.rules.get(o)||carrier(o.parent);
  assert.deepEqual(stations.map(carrier),['airframe','turret_yaw']);
  assert.equal(ship.rig.bone('turret_pitch').parent.name,'turret_yaw');
  const rest=poseBatch(ship),park=poseBatch(ship,'service');
  const defense=poseBatch(ground,'attack'),travel=poseBatch(ground,'travel');
  const parked=poseBatch(ground),flight=poseBatch(ship,'attack');
  for(const id of ['front','l','r']){
    const pad='pad_'+id,arm='strut_'+id;
    const delta=pose=>joint(pose,pad).clone().sub(joint(pose,arm)).divideScalar(unit);
    for(const [pose,fraction] of [[rest,1],[park,0],[travel,.5],[defense,1]]){
      const angle=fraction*Math.PI/2;
      const offset=delta(pose);
      assert.ok(offset.distanceTo(new Vector3(0,-50*Math.cos(angle),-50*Math.sin(angle)))<.001);
      const shape=bounds(pose,pad).getSize(new Vector3()).divideScalar(unit);
      assert.ok(Math.abs(shape.z-63)<.001&&Math.abs(shape.y-11.74)<.001);
    }
    assert.ok(Math.abs(bounds(park,pad).min.y)<.001*unit);
    assert.ok(bounds(park,pad).min.distanceTo(bounds(parked,pad).min)<.001*unit);
    assert.ok(bounds(defense,pad).max.distanceTo(bounds(rest,pad).max)<.001*unit);
  }
  const barrel=pose=>bounds(pose,'turret_pitch');
  assert.ok(barrel(parked).max.x>39*unit);
  assert.ok(barrel(defense).min.x< -38*unit);
  assert.ok(barrel(flight).min.distanceTo(barrel(defense).min)<.001*unit);
  assert.ok(barrel(defense).max.y-joint(defense,'turret_yaw').y>21*unit);
  assert.ok(bounds(park,'pilot_hood').max.x<0);
  for(const id of ['l','r']) {
    const gun='blaster_'+id;
    assert.ok(Math.abs((bounds(rest,gun).max.z-bounds(flight,gun).max.z)/unit-6)<.001);
  }
});

test('AT-RT fixed leg lengths, shoe contact, boot clearance and independent gun slides',()=>{
  const stagger=rigged('atrt'),twin=rigged('atrt2',{aim:'down'});
  const aligned=rigged('atrt',{crew:'empty',stance:'stand'});
  compare(stagger,15);
  compare(twin,21);
  compare(aligned,24);
  assert.equal(stagger.rig.bones.length,15);
  assert.equal(twin.rig.bones.length,16);
  for(const rider of [stagger,twin]){
    const get=name=>rider.model.getObjectsByProperty('name',name);
    const boots=get('Boot');
    assert.equal(boots.length,2);
    const rams=get('Hydraulic ram').map(o=>new Box3().setFromObject(o,true));
    assert.ok(rams.length>=2);
    for(const boot of boots){
      const shoe=new Box3().setFromObject(boot,true);
      assert.ok(Math.abs(shoe.min.y/UNIT-707.5)<.5);
      assert.ok(rams.every(ram=>!ram.intersectsBox(shoe)));
    }
  }
  assert.equal(aligned.model.getObjectByName('Seated clone'),undefined);
  const rest=poseBatch(stagger),stand=poseBatch(stagger,'stand'),step=poseBatch(stagger,'step');
  const t=poseBatch(twin),aim=poseBatch(twin,'target'),gun=poseBatch(stagger,'target');
  const distance=(b,p,q)=>joint(b,p).distanceTo(joint(b,q))/UNIT;
  for(const side of ['_l','_r']){
    const chain=['hip','hock','knee','ankle','toe'].map(k=>k+side);
    for(const [i,k] of chain.entries()){
      for(const [a,b] of [[stand,t],[rest,aim]]){
        const p=bounds(a,k),q=bounds(b,k);
        assert.ok(p.min.distanceTo(q.min)<.001*UNIT&&p.max.distanceTo(q.max)<.001*UNIT,k);
      }
      if(i===0)continue;
      const span=pose=>distance(pose,k,chain[i-1]);
      for(const pose of [stand,step,t,aim])assert.ok(Math.abs(span(pose)-span(rest))<.001,k);
    }
    for(const pose of [rest,stand,step,aim]){
      const foot=bounds(pose,'ankle'+side);
      const up=pose===step&&side==='_l';
      assert.ok(up?foot.min.y>100*UNIT:Math.abs(foot.min.y)<.001*UNIT);
    }
  }
  assert.ok(bounds(step,'toe_l').min.y>95*UNIT);
  assert.ok(Math.abs(distance(stand,'hip_l','hip_r')-334)<.001);
  assert.ok(Math.abs(distance(gun,'recoil','gun_pitch')-20)<.001);
  for(const pose of [aim,t]){
    assert.ok(Math.abs(distance(pose,'recoil_l','recoil_r')-36)<.001);
    for(const key of ['recoil_l','recoil_r']){
      const r=Math.hypot(18,pose===aim?20:34);
      assert.ok(Math.abs(distance(pose,key,'gun_pitch')-r)<.001);
    }
  }
  assert.ok(bounds(aim,'recoil_r').max.x>95*UNIT);
  assert.ok(bounds(aim,'recoil_l').max.y>bounds(t,'recoil_l').max.y+22*UNIT);
});

test('TX-130 side bearings, cupola, sight and both doors follow their rigid pivots',()=>{
  const twin=rigged('saber'),manned=rigged('saberBeam');
  const entry=rigged('saber',{crew:'empty',ramp:'lower',aim:'rise'});
  const exposed=rigged('saberBeam',{crew:'empty',aim:'level'});
  compare(twin,24);
  compare(manned,21);
  compare(entry,23);
  compare(exposed,27);
  assert.equal(twin.rig.bones.length,12);
  assert.equal(manned.rig.bones.length,11);
  const model=manned.model;
  function carrier(o){return manned.rig.rules.get(o)||carrier(o.parent)}
  for(const name of ['Seated clone','Gunner seat','Trigger grip','Splinter plate']){
    assert.equal(carrier(model.getObjectByName(name)),'turret_yaw');
  }
  assert.equal(carrier(model.getObjectByName('Mantlet')),'turret_pitch');
  assert.equal(carrier(model.getObjectByName('Cupola lid')),'lid');
  const a=poseBatch(twin),b=poseBatch(twin,'aim'),opened=poseBatch(twin,'service');
  const parked=poseBatch(entry),closed=poseBatch(entry,'level');
  const target=poseBatch(manned,'aim'),other=poseBatch(exposed,'aim');
  const same=(p,q,key)=>{
    const x=bounds(p,key),y=bounds(q,key);
    assert.ok(x.min.distanceTo(y.min)<.001*UNIT&&x.max.distanceTo(y.max)<.001*UNIT,key);
  };
  for(const key of ['lid','rear_hatch']){
    same(opened,parked,key);
    same(a,closed,key);
  }
  assert.ok(bounds(opened,'lid').max.y>(96+590)*UNIT);
  assert.ok(bounds(opened,'rear_hatch').min.y>96*UNIT);
  assert.ok(bounds(opened,'rear_hatch').min.z< -910*UNIT);
  // Sending the same pose from two bind orientations gives identical
  // bore positions. An occupied turret always keeps the lid open.
  same(target,other,'beam');
  same(target,other,'turret_pitch');
  assert.ok(bounds(target,'lid').max.y-bounds(other,'lid').max.y>168*UNIT);
  for(const key of ['laser_l','laser_r','trunnion_l','trunnion_r']){
    same(target,b,key);
    same(a,closed,key);
  }
  const distance=(pose,x,y)=>joint(pose,x).distanceTo(joint(pose,y))/UNIT;
  for(const id of ['l','r']){
    const barrel='laser_'+id,axis='trunnion_'+id;
    assert.ok(Math.abs(distance(a,barrel,axis)-214)<.001);
    assert.ok(Math.abs(distance(b,barrel,axis)-(id==='l'?191:214))<.001);
    assert.ok(bounds(b,barrel).max.y>bounds(a,barrel).max.y+68*UNIT);
    assert.ok(Math.abs(distance(b,'tube_'+id,'turret_pitch')-Math.hypot(15,12))<.001);
  }
  assert.ok(Math.abs(distance(target,'beam','turret_pitch')-12)<.001);
  assert.ok(Math.abs(distance(b,'tube_l','tube_r')-30)<.001);
});

// Compare the transformed vertices themselves. On a rounded cover the
// highest vertex changes as the lid opens, so box height is not travel.
function checkRotation(rest,posed,name,axis,degrees) {
  const origin=joint(rest,name),k=rest.userData.joints.findIndex(j=>j.name===name);
  const p=new Vector3(),q=new Vector3();
  let count=0,largest=0;
  rest.children.forEach((child,index)=>{
    const {position,skinIndex}=child.geometry.attributes;
    const target=posed.children[index].geometry.attributes.position;
    for(let j=0;j<position.count;j++){
      if(skinIndex.getX(j)!==k)continue;
      p.fromBufferAttribute(position,j).sub(origin).applyAxisAngle(axis,degrees*Math.PI/180).add(origin);
      q.fromBufferAttribute(target,j);
      largest=Math.max(largest,p.distanceTo(q));
      count++;
    }
  });
  assert.ok(count>0&&largest<1e-6,name+' position error '+largest);
}

test('BARC chassis keeps both cannons and the three fans on their pins',()=>{
  const bike=rigged('barcBike');
  assert.equal(bike.rig.bones.length,16);
  compare(bike,35);
  const a=poseBatch(bike),b=poseBatch(bike,'steer'),c=poseBatch(bike,'fire');
  const scale=bike.model.userData.dimensions.metersPerUnit;
  assert.ok(Math.abs(scale*1656-5.32)<.01);
  for(const part of ['intake','fan_l','fan_r','fore_vane_l','fore_vane_r','aft_vane_l','aft_vane_r']){
    assert.ok(joint(a,part).distanceTo(joint(b,part))<1e-7);
    const rest=bounds(a,part),turned=bounds(b,part);
    assert.ok(rest.max.distanceTo(turned.max)>UNIT*.001);
    const fin=part.includes('vane');
    const angle=fin?(part.startsWith('fore')?7:-7)*(part.endsWith('_l')?1:-1):part==='fan_l'?-35:35;
    checkRotation(a,b,part,fin?new Vector3(1,0,0):new Vector3(0,0,1),angle);
  }
  assert.ok(bounds(a,'handlebars').min.distanceTo(bounds(b,'handlebars').min)<1e-6);
  for(const side of ['l','r']){
    const name='forward_'+side;
    assert.ok(Math.abs(bounds(a,name).max.z-bounds(c,name).max.z-19*UNIT)<1e-6);
    const rear='rear_'+side;
    const length=p=>joint(p,'cradle_'+side).distanceTo(joint(p,rear));
    assert.ok(Math.abs(length(a)-length(c)-12*UNIT)<1e-6);
    const hinge='cradle_'+side;
    checkRotation(a,c,hinge,new Vector3(1,0,0),-8);
    const forward=p=>joint(p,rear).clone().sub(joint(p,hinge)).normalize();
    assert.ok(Math.abs(forward(a).angleTo(forward(c))-8*Math.PI/180)<1e-5);
  }
});

test('BARC sidecar clears the cases, retains occupied handles and traverses empty',()=>{
  const car=rigged('barcCar'),pod=rigged('barcPod');
  for(const vehicle of [car,pod])assert.equal(vehicle.rig.bones.length,21);
  compare(car,35);
  compare(pod,43);
  assert.equal(references('barcBike',car.config).caveat,references('barcCar').caveat);
  assert.equal(references('barcCar',pod.config).caveat,references('barcPod').caveat);
  const a=poseBatch(pod),b=poseBatch(pod,'service');
  assert.ok(joint(a,'cargo_hatch').distanceTo(joint(b,'cargo_hatch'))<1e-7);
  assert.ok(bounds(b,'cargo_hatch').max.x< -355*UNIT);
  checkRotation(a,b,'cargo_hatch',new Vector3(0,0,1),76);
  for(const key of ['cargo_in','cargo_out']){
    assert.ok(Math.abs(bounds(a,key).max.z-bounds(b,key).max.z)<1e-6);
  }
  const loaded=poseBatch(car),fired=poseBatch(car,'fire');
  assert.ok(bounds(loaded,'repeater_pitch').min.distanceTo(bounds(fired,'repeater_pitch').min)<1e-6);
  assert.ok(Math.abs(joint(loaded,'repeater').z-joint(fired,'repeater').z-14*UNIT)<1e-6);
  const empty=rigged('barcCar',{crew:'empty',car:'sidecar'});
  compare(empty,34);
  const aiming=poseBatch(empty,'fire');
  assert.ok(bounds(aiming,'repeater').min.x<bounds(fired,'repeater').min.x-63*UNIT);
  assert.ok(bounds(aiming,'repeater').max.y>bounds(fired,'repeater').max.y+35*UNIT);
  const bank=poseBatch(empty,'steer');
  assert.ok(bounds(bank,'handlebars').min.distanceTo(bounds(loaded,'handlebars').min)>5*UNIT);
  assert.ok(joint(bank,'repeater').y>joint(loaded,'repeater').y+8*UNIT);
});

test('AT-AP folds the weighted center shoe between the rear legs and keeps the links rigid',()=>{
  const pod=rigged('atap',{crew:'empty'});
  assert.equal(pod.rig.bones.length,18);
  compare(pod,29);
  const u=UNIT*3.078;
  const {metersPerUnit}=pod.model.userData.dimensions;
  const a=poseBatch(pod),lift=poseBatch(pod,'lift'),fold=poseBatch(pod,'stow'),step=poseBatch(pod,'step');
  const close=(a,b)=>assert.ok(Math.abs(a/u-b)<.0001,a/u+' vs '+b);
  assert.ok(Math.abs(bounds(a,'turret_yaw').max.y/u*metersPerUnit-11)<.005);
  const length=(pose,i,j)=>joint(pose,i).distanceTo(joint(pose,j));
  for(const p of [a,lift,fold,step]){
    for(const chain of [
      ['brace_hip','brace_elbow','brace_knee','brace_ankle'],
      ['hip_l','knee_l','ankle_l'],['hip_r','knee_r','ankle_r']
    ])for(let j=1;j<chain.length;j++){
      const [from,to]=chain.slice(j-1,j+1);
      assert.ok(Math.abs(length(p,from,to)-length(a,from,to))<1e-6);
    }
    close(bounds(p,'ankle_r').min.y,0);
    close(bounds(p,'ankle_l').min.y,p===step?15:0);
    assert.ok(bounds(p,'brace_ankle').min.y>-1e-6);
  }
  close(bounds(a,'brace_ankle').min.y,0);
  close(joint(a,'brace_ankle').z,-2);
  close(joint(fold,'brace_ankle').z,-170);
  close(joint(fold,'brace_ankle').y,125);
  close(bounds(fold,'brace_ankle').max.y,125+62*.68);
  assert.ok(bounds(lift,'brace_ankle').min.y>27*u);
  assert.ok(bounds(fold,'brace_ankle').min.y>bounds(fold,'ankle_l').max.y);
  close(joint(step,'ankle_l').z,-117);
  close(joint(step,'ankle_r').z,-138);
});

test('AT-AP re-deploys from a folded stagger and slides three separate barrels',()=>{
  const folded=rigged('atap',{crew:'empty',support:'stowed'});
  compare(folded,28);
  const pod=rigged('atap',{turret:'turn',support:'stowed',stance:'staggered'});
  compare(pod,22);
  const u=UNIT*3.078;
  const rest=poseBatch(pod,'brace'),fire=poseBatch(pod,'fire');
  const direct=poseBatch(rigged('atap'));
  for(const {name} of direct.userData.joints){
    assert.ok(joint(rest,name).distanceTo(joint(direct,name))<1e-6,name);
    if(name==='root')continue;
    const from=bounds(rest,name),to=bounds(direct,name);
    assert.ok(from.min.distanceTo(to.min)<1e-6&&from.max.distanceTo(to.max)<1e-6,name);
  }
  assert.ok(Math.abs(joint(rest,'axial_recoil').z-joint(fire,'axial_recoil').z-12*u)<1e-6);
  for(const [parent,tube,d] of [['turret_pitch','turret_recoil',7],['chin_pitch','chin_recoil',4]]) {
    const barrel=pose=>joint(pose,tube).clone().sub(joint(pose,parent));
    assert.ok(Math.abs(barrel(rest).length()-barrel(fire).length()-d*u)<1e-6);
    const forward=new Vector3(0,0,1).applyAxisAngle(new Vector3(1,0,0),d===7?-.12:Math.PI/18);
    if(d===7)forward.applyAxisAngle(new Vector3(0,1,0),.52);
    assert.ok(forward.distanceTo(barrel(fire).normalize())<1e-6);
  }
});

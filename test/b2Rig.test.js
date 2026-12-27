import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {profileFor,riggedSubject} from '../src/rig/index.js';
import {poseBatch} from '../src/rig/pose.js';

test('B2 wrists follow installed hands, including asymmetrical and all-gun builds',()=>{
  for(const [weapon,leftArm,r,l] of [['twin','hand',true,true],['acm','quad',false,true],
    ['triple','ha',true,false],['ha','acm',false,false]]) {
    const spec={...configuration('b2'),weapon,leftArm};
    const {rig}=riggedSubject(spec);
    assert.equal(rig.bones.length,15+9*(r+l));
    assert.equal(profileFor(spec).poses.some(([key])=>key==='grip'),r||l);
    for(const [s,hand] of [['_r',r],['_l',l]]) {
      assert.equal(rig.bone('forearm'+s).parent.name,'elbow'+s);
      assert.equal(rig.lookup.has('wrist'+s),hand);
      for(const finger of ['index','middle','outer','thumb']) {
        assert.equal(rig.lookup.has(finger+'_02'+s),hand);
        if(hand)assert.equal(rig.bone(finger+'_01'+s).parent.name,'wrist'+s);
      }
    }
  }
});

test('posed B2 armor stays rigid and only the bellows blend pelvis and chest',()=>{
  const both={...configuration('b2ha'),leftArm:'acm'};
  for(const spec of [...['b2','b2ha','b2acm','b2rp','b2Boost'].map(id=>configuration(id)),both]) {
    const subject=riggedSubject(spec),{rig}=subject;
    const bind=rig.bones.map(b=>b.matrixWorld.clone());
    for(const [key] of profileFor(spec).poses) {
      const batch=poseBatch(subject,key);
      const idx=name=>rig.lookup.get(name).index;
      const pelvis=idx('pelvis'),chest=idx('chest');
      const floor=rig.bones.map(()=>Infinity);
      let soft=0;
      for(const mesh of batch.children) {
        const {position:p,skinIndex:i,skinWeight:w}=mesh.geometry.attributes;
        for(let k=0;k<p.count;k++) {
          const a=i.getX(k),b=i.getY(k),x=w.getX(k),y=w.getY(k);
          if(x<=0||y<0||Math.abs(x+y-1)>1e-6||w.getZ(k)||w.getW(k)||a>=floor.length) {
            assert.fail('invalid B2 weight at '+k);
          }
          if(y) {
            if(x<y||!((a===pelvis&&b===chest)||(a===chest&&b===pelvis)))assert.fail('flex outside waist');
            soft++;
          }
          floor[a]=Math.min(floor[a],p.getY(k));
        }
        mesh.geometry.dispose();
      }
      assert.ok(soft>0);
      assert.ok(floor.slice(1).every(Number.isFinite));
      assert.ok(Math.abs(floor[idx('ankle_r')])<1e-6);
      assert.ok(key==='step'?floor[idx('ankle_l')]>.08:Math.abs(floor[idx('ankle_l')])<1e-6);
      assert.ok(rig.bones.every((bone,i)=>bone.matrixWorld.equals(bind[i])));
    }
  }
});

test('lifted B2 thigh and shin clear each other on opposite sides of the knee pin',()=>{
  const {model,rig}=riggedSubject(configuration('b2'));
  const leg=model.getObjectByName('Left leg');
  const frame=name=>rig.bone(name).matrixWorld.clone();
  const a=frame('hip_l').invert(),b=frame('knee_l').invert();
  rig.testPose('step');
  // In this pose a horizontal plane through the pin separates the two
  // housings. Include every strut and cover, excluding the pin itself.
  const pin=frame('knee_l').elements[13];
  const v=new Vector3();
  function nearest(part,delta,sign) {
    let margin=Infinity;
    leg.getObjectByName(part).traverseVisible(o=>{
      if(!o.isMesh)return;
      const matrix=delta.clone().multiply(o.matrixWorld),p=o.geometry.attributes.position;
      for(let i=0;i<p.count;i++) {
        const y=v.fromBufferAttribute(p,i).applyMatrix4(matrix).y;
        margin=Math.min(margin,(y-pin)*sign);
      }
    });
    return margin;
  }
  const thigh=nearest('Thigh housing',frame('hip_l').multiply(a),1);
  const shin=nearest('Lower leg',frame('knee_l').multiply(b),-1);
  assert.ok(thigh>0&&shin>0&&thigh+shin>.0025);
});

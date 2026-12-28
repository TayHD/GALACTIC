import {createTrooper} from '../model/index.js';
import {bindPose} from './bindPose.js';
import {landmark,mannequin} from './mannequin.js';
import {Binding,blend,child,smooth,chain,origin} from './skin.js';

function spine(p) {
  if(p.y<=622)return blend('pelvis','spine_01',smooth(p.y,581,605));
  if(p.y<=668)return blend('spine_01','spine_02',smooth(p.y,622,651));
  if(p.y<=703)return blend('spine_02','spine_03',smooth(p.y,668,696));
  if(p.y<=781)return blend('spine_03','spine_04',smooth(p.y,703,748));
  if(p.y<=891)return blend('spine_04','spine_05',smooth(p.y,781,850));
  if(p.y<=939)return blend('spine_05','neck_01',smooth(p.y,891,929));
  return blend('neck_01','neck_02',smooth(p.y,939,955));
}

function fabricKama(p) {
  // Do not split the center seam when the thighs move apart. The outer
  // strips follow the leg. Inner panels share the left and right motion.
  const leg=smooth(p.y,611,467);
  if(!leg)return 'pelvis';
  const share=smooth(p.x,-36,36);
  if(p.y<355) {
    const calf=smooth(p.y,355,259);
    if(!share||share===1) {
      const side=share?'_l':'_r';
      return blend('thigh'+side,'calf'+side,calf);
    }
    if(calf===1)return blend('calf_r','calf_l',share);
    return ['thigh_l',share*(1-calf),'thigh_r',(1-share)*(1-calf),
      'calf_l',share*calf,'calf_r',(1-share)*calf];
  }
  if(!share||share===1)return blend('pelvis',share?'thigh_l':'thigh_r',leg);
  return ['pelvis',1-leg,'thigh_l',leg*share,'thigh_r',leg*(1-share)];
}

function bindGear(rig,model,config) {
  const beltCases=['Holster','Paratrooper satchel','Reserve case','Field belt case','Suspended thigh pouch'];
  const sling=p=>blend('pelvis','spine_05',smooth(p.y,612,815));
  const gear=child(model,'Equipment');
  rig.attach(gear,'spine_05');
  // The hose loops back on itself. Blend along the curve, with both
  // cuffs locked to their sockets, independent of height or head yaw.
  const frontMounted=config.helmet==='flight';
  const lead=(_,mesh,i)=>blend('spine_05','head',smooth(mesh.geometry.attributes.uv.getY(i),
    frontMounted?.43:.18,frontMounted?.91:.83));
  for(const part of gear.children)if(part.name==='Breathing hose')rig.attach(part,lead);
  model.traverseVisible(part=>{
    if(part.name==='Calf strap')rig.attach(part,'calf_'+(part.parent.scale.x<0?'r':'l'));
    if(part.isMesh)return;
    if(beltCases.includes(part.name)) {
      const side=part.scale.x===-1||origin(part).x<0?'r':'l';
      rig.attach(part,'thigh_'+side);
    }
    switch(part.name) {
      case 'Sling carrier':
      case 'Sling adjuster': {
        const influence=sling(origin(part));
        rig.attach(part,()=>influence);
        break;
      }
      case 'Kama':
        // The cold coat is continuous across the back. Let its lower
        // edge swing freely instead of wrapping it around both calves.
        if(config.body==='cold'&&config.waist==='snow') {
          rig.attach(part,p=>{
            const side=p.x<0?'thigh_r':'thigh_l';
            return blend('pelvis',side,.7*smooth(p.y,612,479)*smooth(Math.abs(p.x),29,135)*smooth(p.z,-146,14));
          });
        } else rig.attach(part,fabricKama);
        break;
      case 'Desert apron':
        // Ease the narrow panel over both thighs. Wide gradients
        // keep the middle from becoming a sharp crease on a stride.
        rig.attach(part,p=>{
          const t=smooth(p.y,588,477),s=smooth(p.x,-94,94);
          return ['pelvis',1-t,'thigh_r',t*(1-s),'thigh_l',t*s];
        });
        break;
      case 'Coat brace': {
        const leg=part.parent.scale.x<0?'thigh_r':'thigh_l';
        rig.attach(part,p=>blend('pelvis',leg,smooth(Math.abs(p.x),0,72)));
        break;
      }
      case 'Work vest':
        rig.attach(part,p=>blend('spine_03','spine_05',smooth(p.y,692,772)));
        break;
      case 'Tool pouch':
        // Behind the hip. Hung from the belt, it only follows a stride a little.
        rig.attach(part,()=>blend('pelvis','thigh_'+(origin(part).x<0?'r':'l'),.25));
        break;
      case 'Tool belt':
      case 'Hip webbing':
      case 'Assault clasp':rig.attach(part,'pelvis');break;
      case 'Kama buckle':
      case 'ARC drop case':rig.attach(part,'thigh_'+(origin(part).x<0?'r':'l'));break;
      case 'Cross-body harness':
      case 'Field harness':
      case 'Recon Y harness':
      case 'Officer webbing':rig.attach(part,sling);break;
      case 'Shoulder sling':
        // The two ends of the satchel webbing meet the rings carried
        // by the left thigh. Keep them together during a knee lift.
        rig.attach(part,p=>p.y<611&&config.extras.includes('bag')?
          blend('thigh_l','pelvis',smooth(p.y,584,611)):sling(p));
        break;
      case 'Medical insignia':
      case 'Airborne shoulder band':rig.attach(part,'upperarm_l');break;
      case 'Shoulder rounds':rig.attach(part,'upperarm_'+(origin(part).x<0?'r':'l'));break;
      case 'Hinged wing':rig.attach(part,'clavicle_'+(part.scale.x<0?'r':'l'));break;
      case 'Front drape':
      case 'Back drape':
        rig.attach(part,p=>{
          if(p.y<612) {
            if(part.name==='Back drape')return 'pelvis';
            const follow=.46*smooth(p.y,645,351);
            const left=smooth(p.x,-30,30);
            if(left===0||left===1)return blend('pelvis',left?'thigh_l':'thigh_r',follow);
            return ['pelvis',1-follow,'thigh_l',follow*left,'thigh_r',follow*(1-left)];
          }
          const w=.75*smooth(Math.abs(p.x),109,198)*smooth(p.y,735,827);
          if(!w)return sling(p);
          return blend('spine_05',p.x<0?'upperarm_r':'upperarm_l',w);
        });
        break;
    }
  });
}

function limb(rig,model,m,label,s) {
  const arm=child(model,label+' arm'),leg=child(model,label+' leg');
  const glove=child(model,label+' glove');
  const fit=(part,joint)=>rig.attach(part,joint+s);
  fit(glove,'hand');
  for(const piece of glove.children)if(piece.userData.joint)rig.attach(piece,piece.userData.joint);
  const soft=(part,landmarks)=>{
    const names=landmarks.map(k=>k+s);
    const weights=chain(names,names.map(landmark));
    for(const surface of [part,...part.children.filter(o=>['Vambrace','Shield sleeve'].includes(o.name))]) {
      for(const mesh of surface.children) {
        if(mesh.isMesh&&(mesh.material.userData.cloth||mesh.material===m.gasket))rig.attach(mesh,weights);
      }
    }
  };
  const upper=child(arm,'Upper arm'),fore=child(arm,'Forearm');
  // Assign the rigid shells as a unit. Twist helpers deform the fabric
  // below the shell and bend the gasket at each end of the sleeve.
  fit(upper,'upperarm');
  const pauldron=child(arm,'Pauldron');
  fit(pauldron,'upperarm');
  fit(fore,'lowerarm');
  soft(upper,['upperarm','upperarm_twist_01','upperarm_twist_02','lowerarm']);
  soft(fore,['lowerarm','lowerarm_twist_02','lowerarm_twist_01','hand']);
  for(const mesh of arm.children)if(mesh.isMesh)rig.attach(mesh,
    p=>blend('upperarm'+s,'lowerarm'+s,smooth(p.y,755,717)));
  const thigh=child(leg,'Thigh'),shin=child(leg,'Greave'),foot=child(leg,'Boot');
  fit(thigh,'thigh');
  fit(shin,'calf');
  const knee=child(leg,'Knee');
  fit(knee,'calf');
  const seal=child(knee,'Flexible knee seal');
  if(seal) {
    const y=landmark('calf'+s).y;
    rig.attach(seal,p=>blend('calf'+s,'thigh'+s,smooth(p.y,y-31,y+33)));
  }
  soft(thigh,['thigh','thigh_twist_01','thigh_twist_02','calf']);
  soft(shin,['calf','calf_twist_02','calf_twist_01','foot']);
  const toe=landmark('ball'+s);
  rig.attach(foot,p=>blend('foot'+s,'ball'+s,smooth(p.z,toe.z-10,toe.z+7)));
  for(const mesh of foot.children) {
    if(mesh.isMesh&&mesh.material===m.gasket)rig.attach(mesh,p=>
      blend('foot'+s,'calf_twist_01'+s,smooth(p.y,71,96)));
  }
}

export function rigTrooper(config) {
  const subject=createTrooper(config,bindPose);
  const {model,head,m}=subject;
  // The display cape is gathered under the weapon. In the hands-free
  // bind pose let the front fall forward, leaving ease for the knee.
  const drape=model.getObjectByName('Front drape');
  if(drape)for(const mesh of drape.children) {
    const pos=mesh.geometry.attributes.position;
    for(let i=0;i<pos.count;i++) {
      const x=Math.abs(pos.getX(i)),y=pos.getY(i);
      const ease=(35+28*smooth(x,12,74))*smooth(y,682,508);
      pos.setZ(i,pos.getZ(i)+ease);
    }
    mesh.geometry.computeVertexNormals();
    mesh.geometry.computeBoundingBox();
    mesh.geometry.computeBoundingSphere();
  }
  // Fit the little diving caps to the outward angle of the mannequin
  // upper arms. They turn with the sleeve and clear a shoulder raise.
  if(config.body==='scuba')for(const side of ['Right','Left']) {
    const cover=child(child(model,side+' arm'),'Pauldron');
    const pivot=landmark(side==='Left'?'upperarm_l':'upperarm_r');
    const angle=side==='Left'?-.743:.743;
    const axis=cover.position.clone().set(0,0,1);
    cover.rotation.z=angle;
    cover.position.sub(pivot).applyAxisAngle(axis,angle).add(pivot);
  }
  const rig=new Binding(model,'UE5 Mannequin Simple');
  mannequin(rig);
  rig.attach(head,'head');
  const veil=head.getObjectByName('Marine veil')||head.getObjectByName('Weather shroud');
  if(veil)rig.attach(veil,p=>{
    if(p.y<920)return blend('spine_05','neck_01',smooth(p.y,867,918));
    return blend('neck_01','head',smooth(p.y,920,987));
  });
  const torso=child(model,'Body armor');
  rig.attach(torso,'spine_05');
  for(const part of torso.children) {
    if(part.isMesh&&(part.material===m.fabric||part.material===m.gasket))rig.attach(part,spine);
    switch(part.name) {
      case 'Hip protection':
        rig.attach(part,'pelvis');break;
      case 'Equipment belt':
        rig.attach(part,config.body==='flight'&&config.helmet==='stealth'?'spine_03':'pelvis');break;
      case 'Scout belt':rig.attach(part,'pelvis');break;
      case 'Thermal vest':
        rig.attach(part,p=>blend('spine_03','spine_05',smooth(p.y,693,848)));
        break;
      case 'Pressure suit':rig.attach(part,spine);break;
      case 'Scout cummerbund':
      case 'Katarn neck seal':rig.attach(part,spine);break;
      case 'Torso controls':
      case 'Abdominal plates':rig.attach(part,'spine_03');break;
    }
  }
  torso.traverseVisible(part=>{
    if(part.name==='Shoulder bridge'||part.name==='Collar bridge') {
      rig.attach(part,'clavicle_'+(origin(part).x<0?'r':'l'));
    }
    if(part.name==='Flexible hip coupling') {
      const side=origin(part).x<0?'r':'l';
      rig.attach(part,p=>blend('pelvis','thigh_'+side,smooth(p.y,589,517)));
    }
    if(part.name==='Seat panel') {
      const thigh=part.scale.x<0?'thigh_r':'thigh_l';
      rig.attach(part,p=>blend('pelvis',thigh,smooth(Math.abs(p.x),5,66)*smooth(p.y,582,479)));
    }
    if(['Hip protection','Abdominal plates'].includes(part.name)) {
      for(const o of part.children)if(o.material===m.fabric||o.material===m.gasket)rig.attach(o,spine);
    }
  });
  limb(rig,model,m,'Left','_l');
  limb(rig,model,m,'Right','_r');
  bindGear(rig,model,config);
  return {...subject,rig};
}

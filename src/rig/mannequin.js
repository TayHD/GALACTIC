import {Vector3,Quaternion} from 'three';
import {UNIT} from '../model/materials.js';

// Joint centers (cm) and component-space XYZW axes for the UE5 Simple
// interchange profile. Y up, Z forward, anatomical left at positive X.
// See docs/rigging.md for the measurement references and basis conversion.
const landmarks={
  root: [0,0,0,0,0,0,1],
  pelvis: [0,95.897,2.281,0.02242,-0.02242,-0.70675,-0.70675],
  spine_01: [0,99.566,2.048,0.06669,-0.06669,0.70395,0.70395],
  spine_02: [0,106.241,3.324,-0.04538,0.04538,-0.70565,-0.70565],
  spine_03: [0,113.419,4.251,-0.02213,0.02213,0.70676,0.70676],
  spine_04: [0,121.926,3.718,0.05826,-0.05827,-0.7047,-0.7047],
  spine_05: [0,141.102,0.525,-0.06246,0.06246,0.70434,0.70434],
  neck_01: [0,152.804,-1.567,-0.08491,0.08491,-0.70199,-0.70199],
  neck_02: [0,157.767,-0.348,0.07318,-0.07318,0.70331,0.70331],
  head: [0,162.575,0.663,0,0,-0.70711,-0.70711],
  clavicle_l: [1.428,146.301,-1.74,-0.00004,-0.02302,0.07654,-0.9968],
  upperarm_l: [19.01,143.583,-2.557,-0.03041,0.00259,-0.46041,0.88718],
  lowerarm_l: [35.007,120.892,-1.907,0.18228,0.29356,0.42388,-0.83721],
  hand_l: [47.769,104.466,15.699,-0.60888,0.00965,-0.5206,0.59846],
  lowerarm_twist_02_l: [39.261,115.417,3.962,-0.16956,-0.28096,-0.41111,0.85047],
  lowerarm_twist_01_l: [43.515,109.942,9.83,-0.16956,-0.28096,-0.41111,0.85047],
  index_metacarpal_l: [48.139,103.231,19.7,0.59435,0.0485,0.55339,-0.58152],
  index_01_l: [50.532,99.678,23.732,-0.46993,0.0703,-0.6623,0.57929],
  index_02_l: [50.992,96.278,25.939,0.38014,-0.14478,0.71762,-0.56529],
  index_03_l: [50.806,93.887,26.93,-0.29965,0.20554,-0.75478,0.54614],
  middle_metacarpal_l: [49.689,102.917,18.13,0.64119,-0.01716,0.50721,-0.57561],
  middle_01_l: [52.646,99.222,21.976,-0.47902,0.17311,-0.66251,0.54923],
  middle_02_l: [52.967,94.603,24.274,0.35175,-0.26928,0.738,-0.50903],
  middle_03_l: [52.388,92.275,24.88,-0.28609,0.31262,-0.76585,0.48362],
  thumb_01_l: [46.227,102.958,18.496,0.20934,0.52038,0.58957,-0.5812],
  thumb_02_l: [45.19,100.912,22.225,-0.07174,-0.40965,-0.59587,0.68701],
  thumb_03_l: [45.049,98.567,24.226,0.01954,0.34822,0.59985,-0.7201],
  pinky_metacarpal_l: [50.945,101.904,16.074,0.68041,-0.27229,0.41837,-0.53654],
  pinky_01_l: [53.54,97.969,17.628,-0.5747,0.28838,-0.53392,0.54908],
  pinky_02_l: [54.545,94.466,18.761,0.4662,-0.38483,0.63088,-0.48637],
  pinky_03_l: [54.357,92.482,19.198,-0.43871,0.40534,-0.65029,0.46942],
  ring_metacarpal_l: [50.331,102.405,17.133,0.68358,-0.11611,0.43728,-0.57273],
  ring_01_l: [53.688,98.716,19.777,-0.51975,0.22462,-0.60945,0.55496],
  ring_02_l: [54.466,94.187,21.689,0.41225,-0.31298,0.68674,-0.51037],
  ring_03_l: [54.151,92.015,22.248,-0.35605,0.35277,-0.71749,0.48373],
  upperarm_twist_01_l: [24.342,136.02,-2.341,0.03172,-0.00065,0.44357,-0.89568],
  upperarm_twist_02_l: [29.675,128.456,-2.124,0.03041,-0.00259,0.46041,-0.88718],
  thigh_l: [9.969,93.543,2.541,0.04997,0.05369,0.72414,0.68574],
  calf_l: [12.332,50.266,2.596,-0.08154,-0.0237,-0.72127,-0.68743],
  foot_l: [14.088,8.238,-0.994,0.06363,0.04138,0.70425,0.70589],
  ball_l: [15.778,0.751,13.929,-0.54297,0.46988,-0.45298,-0.52839],
  calf_twist_02_l: [12.918,36.257,1.399,0.06463,0.0398,0.72142,0.68832],
  calf_twist_01_l: [13.577,22.251,0.191,0.06463,0.0398,0.72142,0.68832],
  thigh_twist_01_l: [10.757,79.117,2.559,-0.05812,-0.046,-0.72198,-0.68794],
  thigh_twist_02_l: [11.545,64.692,2.577,-0.05812,-0.046,-0.72198,-0.68794],
};
export const digits=['index','middle','ring','pinky','thumb'];
export const hands=['l','r'];
const paired=Object.entries(landmarks).filter(([name])=>name.endsWith('_l'));
for(const [name,[x,y,z,i,j,k,w]] of paired) {
  // A reflected position alone reverses handedness. Preserve right-hand
  // bone rolls, including the sign change at the palm and toe.
  const leg=/^(thigh|calf|foot|ball)/.test(name);
  landmarks[name.slice(0,-1)+'r']=[-x,y+(leg?.0006:0),z+(leg?.0094:0),w,-k,j,-i];
}
// The upper calf twist on the right is offset from the mirrored left.
landmarks.calf_twist_02_r.splice(0,3,-12.955,36.259,1.403);

export function landmark(name) {
  return new Vector3().fromArray(landmarks[name]).multiplyScalar(.01/UNIT);
}
export function basis(name) {
  return new Quaternion().fromArray(landmarks[name],3).normalize();
}

export function mannequin(rig) {
  const node=(name,parent,marker=name)=>rig.add(name,parent,landmark(marker),basis(marker));
  const line=(parent,names)=>{
    for(const name of names) {
      node(name,parent);
      parent=name;
    }
  };
  line('root',['pelvis','spine_01','spine_02','spine_03','spine_04','spine_05','neck_01','neck_02','head']);
  for(const side of hands) {
    const suffix='_'+side;
    const path=(parent,parts)=>line(parent,parts.map(k=>k+suffix));
    path('spine_05',['clavicle','upperarm','lowerarm','hand']);
    for(const digit of digits) {
      const segments=digit==='thumb'?['01','02','03']:['metacarpal','01','02','03'];
      path('hand'+suffix,segments.map(k=>digit+'_'+k));
    }
    path('pelvis',['thigh','calf','foot','ball']);
    for(const part of ['upperarm','lowerarm','thigh','calf']) {
      for(const i of [1,2])node(part+'_twist_0'+i+suffix,part+suffix);
    }
  }
  node('ik_foot_root','root','root');
  for(const s of hands)node('ik_foot_'+s,'ik_foot_root','foot_'+s);
  node('ik_hand_root','root','root');
  node('ik_hand_gun','ik_hand_root','hand_r');
  for(const s of hands)node('ik_hand_'+s,'ik_hand_gun','hand_'+s);
  for(const marker of ['interaction','center_of_mass'])node(marker,'root','root');
}

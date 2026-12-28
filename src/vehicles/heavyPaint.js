import {metal} from '../machines/hardware.js';
import {rubbed,soiled,weather} from './weather.js';

const bone=0xdccdbe,plate=0xc2b1a1,red=0x723931;

// Bone white over grey steel. The hull is stained in soft clouds, oxblood
// lies on it in thin worn patches, and everything that moves is unpainted.
export function heavyPaint(m) {
  const paint=(name,color,wear)=>{
    const mat=metal(name,color,.52,.2,wear);
    mat.vertexColors=true;
    return mat;
  };
  const cast=(name,color,rough=.5)=>{
    const mat=metal(name,color,rough,.5,1.1);
    mat.userData.matter='cast';
    return mat;
  };
  m.under=metal('Shell underlayer',0x2e2926,.43,.47,.96);
  m.skin=paint('Hull enamel',bone,.8);
  m.edge=paint('Weathered enamel',plate,.95);
  m.low=paint('Lower hull enamel',bone,.95);
  m.band=paint('Oxblood paint',red,1.1);
  m.patch=m.edge;
  m.trim=m.skin;
  m.sleeve=metal('Oxblood gun jacket',0x523033,.5,.25,1.1);
  m.crest=metal('Dark crest',0x2c2a2c,.6,.1,.7);
  m.bearing=cast('Worn grey casting',0x86807a);
  m.shin=cast('Grey leg casting',0x928b83);
  m.foot=cast('Grey foot casting',0x958e85,.56);
  m.ball=cast('Grey ball casting',0x7f7c82,.44);
  m.barrel=cast('Dark gun casting',0x47444a,.4);
  m.frame=cast('Primed bulkhead',0x4b4238,.66);
  m.heat=cast('Heat stained steel',0x29262a,.7);
  m.rubbed=metal('Rubbed steel',0xb0aaa1,.34,.8,.7);
  m.copper=metal('Oxidised line',0x5a4234,.5,.48,1.1);
  m.bolt=m.edge;
}

// `strength` is lower on hulls with very large plates, where a few stained
// corners would look like folds in cloth.
export function heavyWeather(root,meters,m,strength=1) {
  weather(root,meters,new Map([
    [m.skin,soiled(bone,0x7d6b5e,strength)],[m.low,soiled(bone,0x7d6b5e,strength)],
    [m.edge,soiled(plate,0x6b5b50,strength)],[m.band,rubbed(red,0x97594b,0x4a261f)]
  ]));
}

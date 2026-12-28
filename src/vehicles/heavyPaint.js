import {metal} from '../machines/hardware.js';
import {rubbed,soiled,scorched,weather} from './weather.js';

const bone=0xead8c4,plate=0xdcc9b5,oxblood=0x723931;

// Bone white over grey steel. The hull is stained in soft clouds, oxblood
// lies on it in thin worn patches, and everything that moves is unpainted.
export function heavyPaint(m,condition='ready') {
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
  // A game rubs the edge of a wide block of this back to bone. Lines and
  // edges are narrower than that rub, so they are ordinary paint.
  m.band=paint('Oxblood paint',oxblood,1.1);
  m.band.userData.matter='coat';
  m.line=paint('Oxblood line',oxblood,1.1);
  m.worn=paint('Worn oxblood',0x96554c,1.2);
  m.brown=paint('Brown vent panel',0x68392f,1);
  m.rim=paint('Light window line',0xf0e4d6,.6);
  m.patch=m.edge;
  m.trim=m.skin;
  m.crest=metal('Faded crest',0xb7a390,.6,.1,.7);
  m.bearing=cast('Worn grey casting',0x9a9da0);
  m.shin=cast('Grey leg casting',0xa3a6a8);
  m.foot=cast('Grey foot casting',0xabaeb0,.62);
  m.ball=cast('Grey ball casting',0x7f7c82,.44);
  m.barrel=cast('Dark gun casting',0x47444a,.4);
  m.frame=cast('Primed bulkhead',0x4b4238,.66);
  m.heat=cast('Heat stained steel',0x29262a,.7);
  m.rubbed=metal('Rubbed steel',0xe2e5e7,.34,.8,.7);
  m.copper=metal('Oxidised line',0x5a4234,.5,.48,1.1);
  m.bolt=m.edge;
  m.scorch=cast('Heat scorched steel',0x3b3431,.7);
  m.char=metal('Charred steel',0x1b1918,.93,.14,1.2);
  m.char.userData.matter='recess';
  if(condition==='wreck') {
    for(const key of ['bearing','shin','foot','ball','barrel','frame','rubbed','copper'])m[key].color.multiplyScalar(.2);
    m.window=metal('Burnt out optics',0x0b0a0a,.8,.05,0);
  }
}

// Shared by the vehicle in the viewer and the paint of a game.
export function heavyWeather(model,root,meters,m,{burns=[],char=0,extra=[]}={}) {
  // The coat below is burnt as well, or it would frame each red field in white.
  model.userData.finish={undercoat:char?'#3d332b':'#'+bone.toString(16),cloud:.6,satin:char?0:.3};
  const red=rubbed(oxblood,0x97594b,0x4a261f);
  const burnt=tint=>burns.length||char?scorched(tint,burns,char):tint;
  weather(root,meters,new Map([
    [m.skin,soiled(bone,0x7d6b5e)],[m.low,soiled(bone,0x7d6b5e)],
    [m.edge,soiled(plate,0x6b5b50)],[m.band,red],[m.line,red],[m.worn,rubbed(0x96554c,0xb5796c,0x6b352d)],
    [m.brown,()=>[1,1,1]],[m.rim,()=>[1,1,1]],...extra
  ].map(([mat,tint])=>[mat,burnt(tint)])));
}

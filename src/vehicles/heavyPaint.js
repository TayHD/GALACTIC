import {metal} from '../machines/hardware.js';

// Warm off-white over bare castings. Paint is a little lower in wear than
// the metal, so the scratches of the shared finish stay faint on it. Dust
// builds up from the ground: caked feet, coated shins, tinted skirts.
export function heavyPaint(m) {
  const paint=(name,color,wear)=>metal(name,color,.52,.2,wear);
  const cast=(name,color,rough=.6)=>{
    const mat=metal(name,color,rough,.5,1.1);
    mat.userData.matter='cast';
    return mat;
  };
  m.under=metal('Shell underlayer',0x3c3934,.43,.47,.96);
  m.skin=paint('Hull enamel',0xcbc2ae,.62);
  m.edge=paint('Weathered enamel',0xa99f8a,.8);
  m.low=paint('Dust coated enamel',0xb39d7c,.85);
  m.patch=paint('Grey service panel',0x97917f,.8);
  m.band=paint('Oxide red band',0x7f2a21,.95);
  m.trim=m.skin;
  m.runoff=paint('Runoff stain',0xa5967c,.5);
  m.bearing=cast('Worn dark casting',0x4a4640);
  m.shin=cast('Dust coated casting',0x54453a,.7);
  m.foot=cast('Dust caked casting',0x6a4c37,.85);
  m.frame=cast('Primed bulkhead',0x5f5a50,.66);
  m.heat=cast('Heat stained steel',0x26211e,.7);
  m.rubbed=metal('Rubbed steel',0x857e73,.36,.8,.7);
  m.copper=metal('Oxidised line',0x6b4a38,.5,.48,1.1);
  m.bolt=m.edge;
}

import {ivory} from '../armory/catalog.js';
import * as T from 'three';
import { mix, clamp } from './geometry.js';

export const UNIT = 1.85 / 1125;
function randomStream(seed) {
  return ()=> {
    seed = (1664525*seed+1013904223) >>> 0;
    return seed / 4294967296;
  };
}

// R: fine pitting. G: accumulated residue in several length scales.
// B: scratches and enamel chips. Tiles exactly at each octave.
export function microSurface() {
  const size=1024, rand=randomStream(74137), pixels=new Uint8Array(size*size*4);
  const field=new Float32Array(size*size);
  for(let k=4;k<=512;k*=2) {
    const lattice=Float32Array.from({length:k*k},rand);
    const weight=.305 * Math.pow(4/k,.26);
    for(let y=0;y<size;y++) {
      let v=y*k/size;
      const a=Math.floor(v)*k, b=(a+k)%(k*k);
      v-=Math.floor(v); v=v*v*(3-2*v);
      for(let x=0;x<size;x++) {
        let u=x*k/size;
        const i=Math.floor(u),j=(i+1)%k;
        u-=i; u=u*u*(3-2*u);
        field[y*size+x]+=weight*(mix(mix(lattice[a+i],lattice[a+j],u),
          mix(lattice[b+i],lattice[b+j],u),v)-.5);
      }
    }
  }
  for(let i=0;i<field.length;i++) {
    pixels[i*4]=rand()*255;
    pixels[i*4+1]=clamp(.52+field[i]*1.45)*255;
    pixels[i*4+3]=0;
  }
  function dab(x,y,intensity,r=.61,channel=2) {
    for(let j=Math.floor(y-r);j<=Math.ceil(y+r);j++) for(let i=Math.floor(x-r);i<=Math.ceil(x+r);i++) {
      const d=Math.sqrt((x-i)**2+(y-j)**2);
      const k=4*((j&(size-1))*size+(i&(size-1)))+channel;
      pixels[k]=Math.max(pixels[k],clamp(r+.47-d)*intensity*255);
    }
  }
  // Short drag marks, usually several parallel lines from a single scrape.
  for(let n=0;n<920;n++) {
    const x=rand()*size,y=rand()*size,theta=rand()*6.283185;
    const length=3+Math.pow(rand(),5)*140;
    const weight=.22+rand()*.78;
    for(let line=0;line<(n%6===0?6:1);line++) {
      const offset=line*rand()*4;
      let a=theta+.033*rand(),lx=x-Math.sin(a)*offset,ly=y+Math.cos(a)*offset;
      const end=length*(.5+rand()*.5),brush=.36+Math.pow(rand(),3)*1.46;
      const curve=.00085*(rand()-.5);
      for(let i=0;i<end;i++) {
        const t=i/end;
        const taper=clamp(Math.min(t,1-t)*7);
        if(rand()>.12) dab(lx,ly,weight*(.5+rand()*.5)*taper,brush*taper);
        lx+=Math.cos(a)+rand()*.43-.215;
        ly+=Math.sin(a)+rand()*.43-.215;
        a+=curve;
      }
    }
  }
  // A second independent mask stores crater fields and flakes. Each cluster
  // has a dense core, satellite pits and irregular eroded boundaries.
  for(let j=0;j<470;j++) {
    const cx=rand()*size,cy=rand()*size,scale=1+Math.pow(rand(),3)*12;
    for(let i=0;i<10+scale*3;i++) {
      const t=rand()*6.28,d=scale*Math.pow(rand(),1.6);
      dab(cx+d*Math.cos(t),cy+d*1.75*Math.sin(t),.44+rand()*.56,
        .48+Math.pow(rand(),3)*scale*.26,3);
    }
  }
  for(let j=0;j<250;j++) {
    const x=rand()*size, y=rand()*size;
    for(let i=0;i<63;i++) {
      const a=rand()*6.28,d=rand()*38;
      dab(x+Math.cos(a)*d,y+Math.sin(a)*d,.34+rand()*.4,rand()*1.65,3);
    }
  }
  const tex=new T.DataTexture(pixels,size,size);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.magFilter=T.LinearFilter;
  tex.minFilter=T.LinearMipMapLinearFilter;
  tex.generateMipmaps=true;
  tex.needsUpdate=true;
  return tex;
}

export function makeMaterials(config) {
  const color=config.color;
  const surface=(name,color,roughness,metalness=0,wear=0)=>{
    const mat=new T.MeshStandardMaterial({name,color,roughness,metalness,side:T.DoubleSide});
    mat.userData.wear=wear;
    return mat;
  };
  const mats={
    armor:surface('Ivory plastoid',ivory,.34,.10,1),
    paint:surface('Equipment accent',color,.35,.10,.97),
    shell:surface('Accessory shell',ivory,.43,.13,.98),
    stripe:surface('Enamel',color,.35,.12,1),
    lining:surface('Pauldron piping',0x1b2026,.58,.13,.5),
    duck:surface('Canvas',0x413e3d,.87,0,.95),
    canvas:surface('Field webbing',0x8a7b64,.8,0,1.16),
    insulated:surface('Thermal fabric',0xc9c9c6,.92,.01,1.21),
    medCover:surface('Waxed cloth',0x983d34,.71,0,1.05),
    red:surface('Red enamel',0xa5251b,.42,.1,.88),
    aqua:surface('Ion display',0x077dab,.18,.55),
    katarnLens:surface('Katarn visor',0x04141d,.145,.32),
    opticGlow:surface('Helmet lamp',0xddefff,.27,.27),
    tinted:surface('Helmet optics',0x07141f,.18,.56),
    inlay:surface('Recessed ceramic',0xb9babc,.40,.17,1.08),
    edging:surface('Armor bevel',0xd5d5d1,.35,.12,1),
    indigo:surface('Blue tube markings',0x182653,.48,.06,.86),
    moulding:surface('Dome inset',0x71747e,.42,.16,.78),
    gasket:surface('Graphite seals',0x2c2e33,.57,.16,.32),
    graphite:surface('Graphite',0x303238,.46,.26,.35),
    fabric:surface('Compression suit',0x1e1f22,.83,.0,.18),
    flightCloth:surface('Pressure twill',0x434957,.79,0,.57),
    glove:surface('Glove leather',0x454447,.62,.04,.39),
    tread:surface('Rubber tread',0x4d4c47,.74,.03,.94),
    sole:surface('Boot welt',0xbfb8aa,.62,.07,1.18),
    recess:surface('Recesses',0x07080b,.61,.02),
    lens:surface('Polarized visor',0x080c14,.14,.54),
    alloy:surface('Brushed alloy',0x96989c,.28,.78,.68),
    metal:surface('Blaster steel',0x666974,.32,.84,1),
    gun:surface('Blued gunmetal',0x444850,.31,.74,.81),
    stock:surface('Composite stock',0x24262a,.49,.21,.59),
    bolt:surface('Bronze',0xa2571d,.32,.62,.67),
    light:surface('Sight',0x991900,.19,.34)
  };
  mats.edging.color.set(ivory).multiplyScalar(.82);
  mats.inlay.color.set(ivory).multiplyScalar(.55);
  mats.aqua.emissive.setHex(0x0ee7ff);
  mats.aqua.emissiveIntensity=1.3;
  mats.katarnLens.userData.katarn=config.helmet!=='katarnPassive';
  mats.katarnLens.emissive.setHex(config.helmet==='katarnPassive'?0:0x001016);
  mats.opticGlow.emissive.setHex(0xc9ecff);
  mats.opticGlow.emissiveIntensity=2.6;
  if(config.helmet==='katarn'||config.helmet==='katarnPassive') {
    mats.armor.roughness=.454;
    mats.armor.color.multiplyScalar(.92);
  }
  if(config.helmet==='purge') {
    mats.tinted.emissive.setHex(0xc81509);
    mats.tinted.emissiveIntensity=.75;
  } else if(config.helmet==='flight') {
    mats.tinted.color.setHex(0x81420a);
  } else if(config.helmet==='scout') {
    mats.tinted.color.setHex(0x294322);
  } else if(config.helmet==='engineer') {
    mats.tinted.color.setHex(0x145364);
  }
  mats.light.emissive.setHex(0xff4008);
  mats.light.emissiveIntensity=.82;
  for(const mat of [mats.armor,mats.edging,mats.inlay]) mat.userData.armor=true;
  for(const mat of [mats.paint,mats.stripe,mats.red]) mat.userData.enamel=true;
  for(const mat of [mats.insulated,mats.medCover,mats.canvas,mats.duck,mats.fabric,mats.flightCloth,mats.glove]) mat.userData.cloth=true;
  return mats;
}

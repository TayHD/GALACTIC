import {DataTexture,LinearFilter,LinearMipmapLinearFilter,RepeatWrapping} from 'three';
import {microSurface} from './materials.js';

// Tangent X/Y, a roughness mask and the height field. Generate separate
// seamless stock for sprayed polymer, brushed stock, woven cloth and rubber.
// Derive slopes across the repeat boundary so a tile never leaves a seam.
export function detailMap(kind) {
  const size=256, count=size*size;
  const height=new Float32Array(count),rough=new Float32Array(count);
  let state=0x51a351;
  function noise(){
    state=Math.imul(1664525,state)+1013904223|0;
    return (state>>>0)/4294967296-.5;
  }
  const index=(x,y)=>(x&255)+((y&255)<<8);
  const lookup=(x,y)=>height[index(x,y)];
  const tau=2*Math.PI;
  const lathe=Float32Array.from({length:size},noise);
  for(let octave=4;octave<=size;octave*=2) {
    const lattice=Float32Array.from({length:octave*octave},noise);
    const sample=(x,y)=>lattice[x%octave+(y%octave)*octave];
    const ease=t=>t*t*(3-2*t);
    for(let y=0;y<size;y++)for(let x=0;x<size;x++) {
      const u=x*octave/size,v=y*octave/size;
      const i=Math.floor(u),j=Math.floor(v);
      const a=ease(u-i),b=ease(v-j);
      const h=(sample(i,j)*(1-a)+sample(i+1,j)*a)*(1-b)+
        (sample(i,j+1)*(1-a)+sample(i+1,j+1)*a)*b;
      height[index(x,y)]+=h*(octave<32?.33:octave<128?.5:.27);
    }
  }
  for(let y=0;y<size;y++)for(let x=0;x<size;x++) {
    const i=index(x,y),grain=height[i],dust=noise();
    if(kind==='weave') {
      // The ridge on top alternates at warp / weft crossings.
      const u=(x+.46*grain)*tau/8,v=(y-.47*grain)*tau/8;
      const a=Math.cos(u),b=Math.cos(v),over=Math.sin(u*.5)*Math.sin(v*.5);
      height[i]=-.12*(a+b)+.24*over*(a-b)+.17*grain+.092*dust;
      rough[i]=grain*.45+dust*.24-.19*over;
    } else if(kind==='brushed') {
      const tool=lathe[y]+lathe[y&252]*.54;
      height[i]=.54*grain+.56*tool+.1*dust;
      rough[i]=grain*.34+tool*.39+.08*dust;
    } else if(kind==='rubber') {
      const cell=Math.cos(x*tau/8)*Math.sin(y*tau/8);
      height[i]=grain*.7+cell*.14+.17*dust;
      rough[i]=grain*.53+dust*.18;
    } else {
      height[i]=grain*.75+.068*dust-.42*Math.max(0,-grain-.29);
      rough[i]=grain*.48+dust*.16;
    }
  }
  const data=new Uint8ClampedArray(count*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=index(x,y);
    const dx=lookup(x-1,y)-lookup(x+1,y),dy=lookup(x,y-1)-lookup(x,y+1);
    const inv=1/Math.sqrt(dx*dx+dy*dy+1);
    data[i*4]=128+127*dx*inv;
    data[i*4+1]=128+127*dy*inv;
    data[i*4+2]=127+255*rough[i];
    data[i*4+3]=127+170*height[i];
  }
  const tex=new DataTexture(new Uint8Array(data.buffer),size,size);
  tex.name=kind+' detail';
  tex.wrapS=tex.wrapT=RepeatWrapping;
  tex.minFilter=LinearMipmapLinearFilter;
  tex.magFilter=LinearFilter;
  tex.generateMipmaps=true;
  tex.needsUpdate=true;
  return tex;
}

// The same stock as plain bytes, one 256 pixel layer after another, for a
// game that samples a texture array. Slopes in RG, roughness in B.
export const GRAIN=['sprayed','brushed','weave','rubber'];
export function grainStock() {
  const layers=GRAIN.map(kind=>{
    const tex=detailMap(kind),{data}=tex.image;
    for(let i=0;i<data.length;i+=4) {
      // Three bits less per channel keep the relief and halve the file.
      for(let k=0;k<3;k++)data[i+k]=Math.min(255,Math.round((data[i+k]-128)/6)*6+128);
      data[i+3]=255;
    }
    tex.dispose();
    return data;
  });
  const out=new Uint8Array(layers.length*layers[0].length);
  layers.forEach((data,i)=>out.set(data,i*data.length));
  return out;
}

export function surfaceMaps() {
  const textures=new Map();
  return {wear:microSurface(),detail(kind){
    if(!textures.has(kind))textures.set(kind,detailMap(kind));
    return textures.get(kind);
  }};
}

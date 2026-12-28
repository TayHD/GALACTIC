import {Quaternion,Vector3} from 'three';
import {group} from '../../model/geometry.js';
import {metal} from '../../machines/hardware.js';
import {aged,baseFinish,parts} from '../base/kit.js';

// Buildings of a Separatist base. Same frame, levels and parts as the
// Republic ones in ../base. The metal is their own: blue-grey steel, brown
// edges and bronze, with teal light.
export function droidFinish(m) {
  baseFinish(m);
  const as=(name,color,rough,metalness,wear,matter)=>{const mat=metal(name,color,rough,metalness,wear);mat.userData.matter=matter;return mat;};
  // Bluer than they should look, because the low sun turns them brown.
  m.steel=as('Blue-grey steel',0x86a0bd,.62,.12,.7,'paint');
  m.plate=as('Dark blue plate',0x6683a3,.66,.12,.7,'paint');
  m.brown=as('Brown armour edge',0x6b574b,.68,.12,.8,'paint');
  m.iron=as('Dark iron',0x4d5866,.72,.2,.6,'cast');
  m.green=as('Blue-green shell',0x4b7a7e,.6,.1,.6,'paint');
  m.bronze=as('Aged bronze',0xb07c48,.56,.2,.8,'paint');
  m.umber=as('Brown bronze',0x7f583c,.66,.15,.7,'paint');
  m.glow=metal('Teal lamp',0x9ff0e4,.4,.05,.05,0x5fe0d0);m.glow.emissiveIntensity=.75;
  m.ray=metal('Red ray',0xff3a24,.4,.02,.02,0xff1808);m.ray.emissiveIntensity=1.6;
  return m;
}

export function droidParts(m,c) {
  const p=parts(m,c),{box,plates}=p;
  return {...p,
    // A beam between two points, in metres.
    beam(g,mat,a,b,w,d=w,bevel=0) {
      const A=new Vector3(...a),B=new Vector3(...b),h=group(g,'Beam',A.clone().add(B).multiplyScalar(500).toArray());
      h.quaternion.copy(new Quaternion().setFromUnitVectors(new Vector3(0,1,0),B.clone().sub(A).normalize()));
      return box(h,mat,[0,0,0],[w,A.distanceTo(B),d],bevel);
    },
    // An armour plate bent along rows of [height, Z, width, thickness].
    // Both ends are closed.
    horn(g,mat,rows) {
      const at=([y,z,w,t])=>[[-w/2,y,z],[w/2,y,z],[-w/2,y,z-t],[w/2,y,z-t]],q=[];
      for(let i=1;i<rows.length;i++){const [a,b,e,f]=at(rows[i-1]),[A,B,E,F]=at(rows[i]);q.push([a,b,A,B],[f,e,F,E],[e,a,E,A],[b,f,B,F]);}
      const [a,b,e,f]=at(rows[0]),[A,B,E,F]=at(rows.at(-1));
      return plates(g,mat,[...q,[e,f,a,b],[A,B,E,F]]);
    }
  };
}

/** Sand, soil and rain marks, with bare brown metal below thin paint. */
export function weathered(g,list,o) {
  aged(g,list,{foot:1.4,lies:.3,runs:.35,...o});
  let top=g;while(top.parent)top=top.parent;
  top.userData.finish={undercoat:'#5a4636',cloud:.25,satin:.12};
}

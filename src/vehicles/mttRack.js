import {box,cylinder,group,mix,panel,ring,sides,surface} from '../model/geometry.js';
import {bar,pivot,shaft} from '../machines/hardware.js';
import {fasteners} from './chassis.js';
import {pitch,storey,transportRack} from './transportRack.js';

// Each stage advances through the open end of the preceding sleeve.
// Leave 64 units of overlap even at the outer stop.
export const sleeveOffset=extended=>extended?278:14;
function slide(g,m,z,r) {
  const h=group(g,'Rack sleeve',[0,0,z]);
  const length=342;
  for(const s of sides) {
    box(h,m.bearing,[s*(r-1.8),0,-length/2],[3.6,r*2,length]);
    box(h,m.under,[0,s*(r-1.8),-length/2],[2*r-7.2,3.6,length]);
    box(h,m.pin,[s*r,0,-length/2],[1,r*.77,length-9]);
    box(h,m.black,[s*(r+1),0,-5],[3,2*r+4,10],.7);
    box(h,m.bearing,[0,s*(r+1),-5],[2*r,3,10],.7);
  }
  return h;
}

function linkage(g,m) {
  const mount=group(g,'Boom clevis');
  box(mount,m.under,[0,0,5],[34,34,16],2);
  box(mount,m.bearing,[0,0,17],[31,23,15],1);
  const upper=group(mount,'Hoist arm',[0,0,25]);
  const fore=group(upper,'Return arm',[0,79,-19]);
  const wrist=group(fore,'Rack coupler',[0,-79,71]);
  pivot(upper,m,[0,0,0],12,68,m.bearing,2);
  pivot(fore,m,[0,0,0],11,66,m.bearing,2);
  pivot(wrist,m,[0,0,0],12,51,m.bearing,2);
  for(const s of sides){
    const arm=group(upper,'Outer link',[s*27,0,0]);
    bar(arm,m.bearing,[0,0,0],[0,79,-19],12,22,1.4);
    bar(arm,m.pin,[s*6,15,-3],[s*6,64,-15],2.5,6,.46);
    const yoke=group(fore,'Inner link',[s*14,0,0]);
    bar(yoke,m.under,[0,0,0],[0,-79,71],10,18,1.2);
    shaft(yoke,m.pin,[0,-13,-5],[0,-76,49],3.2);
    shaft(yoke,m.bearing,[0,-13,-5],[0,-51,26],5.2);
    bar(yoke,m.bearing,[0,-74,64],[0,-76,49],9,9,1);
    bar(wrist,m.bearing,[s*6,0,0],[s*6,0,54],5,18,.8,[0,1,0]);
    bar(wrist,m.bearing,[s*6,-5,3],[s*6,-19,54],4,6,.6);
  }
  box(wrist,m.under,[0,-4,49],[35,37,6],1.5);
  return wrist;
}

function endPlate(g,m,s,r) {
  const h=group(g,'Rack bulkhead',[0,0,s*(r+35)],[0,s<0?Math.PI:0,0]);
  box(h,m.under,[0,0,0],[118,storey*4+22,70],2);
  for(const d of sides) {
    const cheek=group(h,'Rack brace');cheek.scale.x=d;
    for(let i=-2;i<=2;i++) {
      box(cheek,m.bearing,[226,storey*i,0],[382,56,56]);
      if(i<2)bar(cheek,m.bearing,[49,storey*i,0],[409,storey*i+storey*.48,0],37,44,0);
    }
    box(cheek,m.black,[400,0,0],[51,4*storey,51]);
    const edge=[[35,-903],[415,-588],[512,-333],[533,-70],[521,230],[402,613]];
    panel(cheek,m.bearing,[...edge,[320,612],[403,191],[415,-82],[386,-279],[330,-505],[35,-784]],72,2);
    fasteners(cheek,m,[373,-518,36],[54,-840,36],5,13,'z',m.pin);
  }
  for(const [rad,z,depth,material] of [[276,47,58,m.under],[244,88,34,m.bearing],
    [190,108,18,m.black],[162,121,20,m.bearing]])cylinder(h,material,[0,0,z],rad,depth,'z');
  ring(h,m.pin,[0,0,132],150,7,'z',28);
  box(h,m.black,[0,0,133],[301,18,9]);
  for(const y of [-1069,-689,654,1060]) {
    cylinder(h,m.bearing,[0,y,33],75,56,'z',75,16);
    cylinder(h,m.black,[0,y,67],47,27,'z',47,12);
  }
}

function shields(g,m,r) {
  for(const s of sides) {
    const h=group(g,'Curved rack shield');
    h.scale.x=s;
    for(let i=0;i<7;i++) {
      const start=i*2*pitch-r;
      const face=(u,v,t=0)=>{
        const a=mix(-.716,.632,u);
        return [65+(473+t)*Math.cos(a),56+(473+t)*Math.sin(a),start+mix(7,2*pitch-7,v)];
      };
      surface(h,m.bearing,10,1,(u,v)=>face(u,v));
      surface(h,m.under,10,1,(u,v)=>face(u,v,-24),{reverse:true});
      for(const end of [0,1]) {
        surface(h,m.under,10,1,(u,v)=>face(u,end,-24*v),{reverse:!end});
        surface(h,m.bearing,1,1,(u,v)=>face(end,u,-24*v),{reverse:!!end});
      }
      const [x,y]=face(.47,0);
      box(h,m.under,[x,y,start+pitch],[8,13,2*pitch-11]);
      box(h,m.pin,[x+4,y+13,start+pitch],[6,6,2*pitch-11]);
      box(h,m.bearing,[454,0,start+pitch],[141,27,44]);
    }
  }
}

export function mttRack(g,m,c) {
  const drive=group(g,'Deployment drive',[0,204,-197]);
  let stage=slide(drive,m,0,46);
  for(const radius of [36,26,16])stage=slide(stage,m,sleeveOffset(c.load!=='closed'),radius);
  const coupler=linkage(stage,m);
  const rack=transportRack(coupler,m,c,[0,0,300],14,4);
  for(const s of sides)endPlate(rack,m,s,pitch*7);
  shields(rack,m,pitch*7);
  return drive;
}

import {bar,port,strut,vent} from './hardware.js';
import {box,sides,cylinder,ring,tube,loft,group,ellipsoid,panel,surface,tau,signedPow} from '../model/geometry.js';

// Provisional compact unit. The ImageGen sheet separates the louvered
// bridge from the pods, with a shallow side profile and paired collars.
// Keep this design aid out of the measured reference set.
function ventedCap(pod,m) {
  const crown=group(pod,'Vented crown');
  const count=14,step=tau/count;
  const radius=y=>46-9*((y-57)/29)**2;
  loft(crown,m.recess,[[55,43,32],[68,42,31],[79,38,28],[86,34,25]],null,56);
  // Each raking opening has a rolled edge and a dark inner wall. Follow
  // the elliptical crown surface all the way up to the top casting.
  for(let k=0;k<count;k++) {
    const margins=[];
    const wall=surface(crown,m.edge,24,4,(u,v,i,j)=>{
      const a=u*tau,c=Math.cos(a),s=Math.sin(a);
      const outer=j===0,bevel=j===1;
      const norm=Math.max(Math.abs(c),Math.abs(s));
      const h=outer?14.5*s/norm:(bevel?9:8.5)*signedPow(s,.67);
      const da=outer?step*.5*c/norm:(bevel?.084:.07)*signedPow(c,.68)+h*.011;
      const y=71.5+h,t=step*k+da;
      const r=radius(y)-[0,0,.65,2,4][j];
      margins.push(outer?5:j===4?3:0);
      return [Math.sin(t)*r,y,Math.cos(t)*r*.745];
    },{wrap:true});
    margins.forEach((d,i)=>wall.geometry.attributes.cut.setXY(i,d,40));
  }
  loft(crown,m.skin,[[85,37.7,28.1],[89,35,26],[94,29,21],[97,23,17],[98,16,12]],null,56);
  loft(crown,m.under,[[55,45,33.5],[56,46,34.3],[58,46,34.3]],null,56);
}

export function b2Jets(g,m,large) {
  if(large)return twinBoosters(g,m);
  const jets=group(g,'Repulsor unit',[0,900,-188]);
  box(jets,m.under,[0,3,4],[144,93,57],7);
  box(jets,m.edge,[0,4,35],[92,77,10],4);
  box(jets,m.bearing,[0,4,-24],[103,70,8],4);
  box(jets,m.edge,[0,4,-28],[96,64,8],4);
  vent(jets,m,[0,4,-33],86,53,6,[0,Math.PI,0]);
  for(const s of sides) {
    box(jets,m.edge,[s*57,2,37],[17,64,41],3);
    for(const h of [-21,29]){
      cylinder(jets,m.bearing,[s*30,h,40],8.5,5,'z');
      cylinder(jets,m.metal,[s*30,h,44],6,6,'z',6,6);
    }
    const pod=group(jets,'Boost pod',[s*101,0,0]);
    loft(pod,m.under,[[-66,37,28],[-40,42,32],[-30,41,31],[-19,42,31],
      [-7,46,34],[50,46,34],[56,45,33]],null,56);
    const seam=[[-38,41],[-19,42],[-7,46],[52,46]].map(([y,r])=>[s*r*.42,y,-.68*r]);
    tube(pod,m.black,seam,1.1);
    for(const y of [3,42])box(pod,m.edge,[s*19,y,-31.4],[3.3,10,2.2],.63,[0,-s*.34,0]);
    for(const y of [-60,-45]) {
      loft(pod,m.edge,[[y-5,40,30],[y-4,42,32],[y+3,42,32],[y+5,40,30]],null,56);
    }
    ventedCap(pod,m);
    const exhaust=group(pod,'Exhaust bell',[0,-69,0]);
    loft(exhaust,m.bearing,[[-24,37,29],[-22,37,29],[-4,31,24],[2,33,25],[5,36,28]],null,48,false);
    loft(exhaust,m.black,[[4,27,21],[-5,27,21],[-23,34,26],[-24,37,29]],null,48,false);
    port(exhaust,m,[0,-8,0],19,m.recess,'-y',m.bearing);
  }
}

// The bridge and exhaust rings stay clear of both shoulder shields.
function twinBoosters(g,m) {
  const booster=group(g,'Twin dorsal boosters',[0,1010,-174]);
  box(booster,m.under,[0,-61,12],[152,192,126],12.2,[-.13,0,0]);
  box(booster,m.edge,[0,24,-53],[286,97,124],10);
  box(booster,m.skin,[0,38,-66],[352,65,151],7);
  box(booster,m.under,[0,0,-119],[273,17,48],2.37);
  for(let i=-2;i<=2;i++)box(booster,m.under,[i*24,40,-142],[13,46,4],1.2);
  for(const s of sides) {
    const rocket=group(booster,'Rocket nacelle',[s*142,0,-4],[-.044,0,s*.025]);
    rocket.scale.x=.94;
    loft(rocket,m.edge,[[16,85,103,0,3,.55],[36,93,113,0,0,.52],[78,96,112,0,4,.63],
      [124,88,106,-5*s,6,.71],[175,69,83,-17*s,7,.75],[202,42,47,-35*s,2,.83],[211,19,29,-52*s,-2,.9]],null,52);
    loft(rocket,m.skin,[[52,96,120,0,0,.57],[61,100,124,0,0,.57],[93,97,119,0,0,.62],
      [132,87,110,-9*s,1,.67],[158,79,101,-19*s,0,.7],[186,67,86,-32*s,-1,.75],
      [210,43,55,-49*s,-1,.84],[218,21,26,-64*s,-1,.9]],null,52);
    const cowling=group(rocket,'Outer cowl',[s*89,65,4],[0,s*Math.PI/2,.025]);
    panel(cowling,m.under,[[-96,-4],[-82,34],[-59,76],[-26,91],[9,93],[54,75],[81,48],[96,-5]],17,2.02,[0,0,-6],null,(x,y,z)=>[x,y,z-.00204*x*x-.0067*y*y]);
    ellipsoid(cowling,m.edge,[0,26,-12],[84,60,19],[-.1,-.02,0]);
    for(const d of sides) {
      box(rocket,m.under,[s*6,84,d*120],[61,7,6],1.2);
      box(rocket,m.edge,[-s*36,92,d*110],[9,61,10],1.22);
    }
    const nozzle=group(rocket,'Exhaust throat',[0,28,0]);
    for(const [y,r,l,f] of [[-3,87,19,m.under],[-14,81,9,m.bearing],[-21,74,7,m.black]])cylinder(nozzle,f,[0,y,0],r,l);
    port(nozzle,m,[0,-20,0],58,m.under,'-y',m.bearing);
    ring(nozzle,m.metal,[0,-37,0],39,4);
    for(let j=0;j<16;j++) {
      const vane=group(nozzle,'Turbine',[0,-40,0],[0,j*Math.PI/8,0]);
      box(vane,m.black,[0,0,24],[5,3,23],.4,[0,.53,0]);
    }
    bar(booster,m.edge,[s*131,-12,-47],[s*77,-178,63],31,32,2.18);
    strut(booster,m,[s*141,36,-37],[s*110,-163,79],17,.33,m.under);
  }
}

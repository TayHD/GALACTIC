import {group,panel,loft,box,cylinder,ring,tube,sides,surface,ellipsoid} from '../model/geometry.js';
import {port,bar,shaft,axial,pivot,vent} from './hardware.js';

// The horizontal T-series visor is open underneath. Its two ranks of
// segmented lights sit behind the lower lip, separate from the moving chin.
export function tSensors(g,m) {
  const h=group(g,'Faceted sensor hood',[0,1054,5],[-.012,.047,.009]);
  h.scale.set(.695,.939,.958);
  const chin=group(h,'Vocabulator',[0,-16,29],[-.045,0,0]);
  loft(chin,m.skin,[[-32,16,13],[-31,27,24],[-28,36,32],[-22,42,38],[-19,43,39],[-17,43,39],
    [-14,44,40],[-6,44,40],[9,42,40],[19,37,36],[27,23,26]],null,48);
  loft(chin,m.black,[[-19,43.21,39.33],[-18.6,43.88,39.98],[-14,44.68,40.65],[-13.5,44.34,40.36]],null,56);
  for(let i=-3;i<=3;i++) box(chin,m.led,[i*3.02,-16.22,40.28-i*i*.088],[1.52,2.61,.84],.22);
  pivot(h,m,[0,-11,-7],20,99,m.edge,1);
  // Swept, octagonal eye bar and its layered outer band
  function lip(g,mat,pos,w,d,b,t,r) {
    const xy=[[-w+r,d],[w-r,d],[w,d-r*1.1],[w,-d+r],[w-r,-d],[-w+r,-d],[-w,-d+r],[-w,d-r*1.1]];
    panel(g,mat,xy,t,b,[0,pos,7],[-Math.PI/2,0,0]);
  }
  lip(h,m.under,-1,87,58,1.6,6,14);
  lip(h,m.edge,3.6,89,60,1,5,14);
  lip(h,m.gun,8.7,91,66,1.64,6,17);
  // The thin overhang shades both recessed arrays.
  box(h,m.edge,[0,10,80],[136,4,40],.97);
  box(h,m.bearing,[0,12.2,94],[134,1.4,10],.44);
  lip(h,m.alloy,12.3,91,66,.65,1.6,17);
  // Angled lower wings, dark apertures and luminous ribs.
  for(const s of sides) {
    panel(h,m.under,[[46,-30],[80,-30],[91,-9],[77,9],[59,8],[56,-11]].map(([x,y])=>[x*s,y]),105,1.27,[0,0,-5]);
    panel(h,m.edge,[[s*46,-30],[s*81,-30],[s*91,-9],[s*82,8],[s*65,8],[s*58,-8]],4,1.03,[0,0,49]);
    bar(h,m.gun,[s*79,-29,53],[s*89,-8,53],4,7,.9);
    bar(h,m.edge,[s*89,-8,53],[s*78,11,65],4,6,.9);
    box(h,m.black,[s*71,-12,52],[16,23,2],1.08);
    for(let i=0;i<4;i++)box(h,m.under,[s*71,-22+5*i,53.6],[14,2.2,2.7],.5);
    const eye=group(h,'Photoreceptor array',[s*39,.1,55],[0,s*.066,0]);
    panel(eye,m.black,[[-24,5],[24,5],[22,-4],[15,-12],[-15,-12],[-22,-4]],20,1.68,[0,-1,0]);
    panel(eye,m.pin,[[-19,4],[19,4],[18,-3],[13,-8],[-13,-8],[-18,-3]],1.75,.68,[0,-.7,10.96]);
    box(eye,m.lens,[0,0,12.2],[33.5,12.6,2.44],1.14);
    for(let j=-5;j<=5;j++) {
      const ht=10.6-Math.max(0,Math.abs(j)-3)*2.3;
      box(eye,m.opticGlow,[2.83*j,3-ht/2,13.73],[2.035,ht,1.58],.61);
    }
  }
  loft(h,m.skin,[[11,70,53,0,1,.405],[14,70,53,0,1,.42],[23,68,52,0,1,.436],
    [36,60,47,0,-.5,.45],[46,49,39,0,-1,.451],[49,43,36,0,-1,.45]],null,44);
  const bridge=group(h,'Crown access hatch',[0,16,54],[-.431,0,0]);
  const plate=[[-45,-3],[45,-3],[33,28],[-33,28]];
  panel(bridge,m.edge,plate,3,1.1);
  panel(bridge,m.black,plate.map(([x,y])=>[.94*x,.906*y]),1,.74,[0,0,2.37]);
  for(const s of sides) {
    panel(bridge,m.bearing,[[s*29,1],[s*3,1],[s*3,18],[s*14,18]],1,.33,[0,0,3.22]);
    box(bridge,m.skin,[s*39,13,3],[3.5,31,3],.8,[0,0,s*.327]);
    port(h,m,[s*65,26,-11],6.82,m.under,s===1?'x':'-x');
    for(let k=0;k<3;k++) box(h,m.gun,[s*64,22,-22-k*5],[5.1,11,2],.34,[0,0,s*.33]);
  }
  vent(h,m,[0,25,-50],63,19,4,[.273,Math.PI,0],m.edge);
  return h;
}

export function superSensors(g,m) {
  const h=group(g,'Triocular sensor assembly',[0,1022,9],[.016,.082,0]);
  h.scale.set(1.17,1.145,1.072);
  // Shell wraps around and above the recessed eye cluster.
  axial(h,m.edge,[[-55,26,37,0,-3,.54],[-49,43,48,0,0,.54],[-26,52,54,0,0,.6],
    [4,54,54,0,-1,.6],[24,50,52,0,-2,.68],[32,32,38,0,-7,.52]],40);
  const visor=[[-51,0],[-53,18],[-50,34],[-42,47],[-31,58],[31,58],[42,47],[50,34],[53,18],[51,0]];
  const hood=group(h,'Cowl');
  for(const [mat,k,offset] of [[m.skin,1,0],[m.under,.957,1.4]]) {
    surface(hood,mat,visor.length-1,7,(u,v,j)=>{
      const [x,y]=visor[j];
      return [x*k*(.95+.05*v),y*k-2+5*v,(-26+v*(63+20*y/58)+offset)];
    });
  }
  for(let j=1;j<visor.length;j++) {
    const pt=i=>[visor[i][0],visor[i][1]+3,37+20*visor[i][1]/58];
    bar(hood,m.skin,pt(j-1),pt(j),2.54,4,.94);
  }
  panel(h,m.black,[[-49,8],[-47,33],[-29,52],[29,52],[47,33],[49,8],[38,-3],[-38,-3]],18,2.25,[0,1,29]);
  const jaw=group(h,'Mandible');
  loft(jaw,m.skin,[[-54,20,19,0,21,.43],[-52,27,26,0,21,.37],[-39,34,34,0,22,.35],
    [-20,36,38,0,25,.47],[-3,35,34,0,22,.5],[13,17,28,0,17,.51],[29,10,19,0,15,.57]],null,24);
  const beak=[[-27,1],[-19,24],[19,24],[27,1],[17,-20],[-17,-20]];
  panel(jaw,m.under,beak,16,1.85,[0,-32,50],[.29,0,0]);
  panel(jaw,m.black,beak.map(([x,y])=>[x*.837,y*.836]),8,1.6,[0,-32,57],[.266,0,0]);
  axial(jaw,m.gun,[[54,17,24,0,-34,.48],[66,14,24,0,-33,.62],[77,10,10,0,-36,.43],[78,9,8,0,-36,.31]],12);
  for(const s of sides) {
    pivot(h,m,[s*53,11,-6],22,14,m.skin,1);
    bar(h,m.skin,[s*32,-43,-8],[s*45,-13,24],8.2,11,1.35);
    shaft(h,m.pin,[s*35,-44,5],[s*48,-12,26],1.78);
    for(let i=0;i<4;i++)box(h,m.bearing,[s*39,-39+5*i,15+4*i],[5,1.67,9],.43,[-.65,0,0]);
    pivot(h,m,[s*29,-48,-17],16,30,m.bearing,0);
    panel(h,m.edge,[[s*24,-47],[s*40,-32],[s*48,-31],[s*51,-5],[s*45,8],[s*22,-1]],33,1.2,[0,0,16]);
    vent(h,m,[s*42,-17,34],14,27,6,[0,s*.248,0],m.gun);
    for(let i=0;i<3;i++)tube(h,m.black,[[s*43,-6-i*6,19],[s*45,-16-i*6,1],[s*45,-16-i*6,-24]],1.37);
  }
  const bank=group(h,'Triangular lens bank');
  for(const [x,y,r] of [[-30,10,11.9],[30,10,11.9],[0,33,12.4]]) {
    const optic=port(bank,m,[x,y,42],r,m.amber,'z',m.bearing);
    ring(optic,m.brass,[0,0,r*.366],r*.538,1.1,'z',32);
    ellipsoid(optic,m.amber,[0,0,r*.34],[r*.46,r*.46,r*.132],undefined,24);
    ellipsoid(optic,m.glint,[0,0,r*.448],[r*.33,r*.33,r*.058],undefined,24);
  }
  box(h,m.under,[0,-10,-51],[66,50,12],2.21);
  vent(h,m,[0,-2,-58],56,26,6,[0,Math.PI,0]);
  return h;
}

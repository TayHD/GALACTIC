// Classic Katarn helmet. The lower edge of each side sweeps towards the
// chin. The shallow wedge of the brow overhangs the illuminated T lens.
import {group,loft,box,panel,patch,cylinder,ring,tube,surface,through,sides,tau,mix,clamp,coons,signedPow} from './geometry.js';

function domePoint(a,t) {
  const b=t*Math.PI*.498;
  const s=Math.sin(a), c=Math.cos(a), f=Math.sin(b),radius=Math.cos(b);
  const width=62.7-1.3*f;
  const base=124.2+3.9*s*s-15.3*clamp((.53-c)/1.5)-4.5*s*s*clamp((.47-c)/.47);
  return [width*signedPow(s,.842+.158*f)*radius,
    mix(base,194.3,f),
    -2-8*f+(85.5-1.6*f)*signedPow(c,.83+.17*f)*radius];
}

function canopy(g,m) {
  const shell=group(g,'Katarn crown');
  surface(shell,m.armor,104,26,(u,v)=>domePoint(u*tau,v),{wrap:true,caps:true});
  const seam=group(g,'Crown access seam');
  for(const s of sides) {
    const path=[];
    for(let i=0;i<=60;i++) {
      const a=i/60*Math.PI;
      const rail=clamp((a-.8)/.065);
      const rise=Math.sin(clamp((a-.86)/2.29)*Math.PI);
      let t=.093+rail*.039+rise*.113;
      const p=domePoint(a,t);
      path.push([s*p[0],p[1],p[2]]);
    }
    tube(seam,m.gasket,path,.56);
    for(let i=0;i<3;i++) {
      const a=[.23,.632,.80][i],p=domePoint(a,.047);
      const fastener=group(seam,'Countersunk brow bolt',[s*p[0],p[1],p[2]],[0,s*a,0]);
      cylinder(fastener,m.gasket,[0,0,-.48],1.25,1.38,'z',1.1,16);
      cylinder(fastener,m.gun,[0,0,.13],.72,.32,'z',.64,16);
    }
  }
  // A bevel at the front physically shades the upper edge of the glass.
  surface(shell,m.edging,88,4,(u,v)=>{
    const p=domePoint(u*tau,0);
    return [p[0]*(.975+.025*v),p[1]-1.75*(1-v),p[2]*(.964+.036*v)];
  },{wrap:true,caps:[true,false]});
  // The recessed black and grey seals stop inside the side housings.
  for(const [y0,y1,mat] of [[84,100,m.moulding],[100,126,m.recess]]) {
    surface(shell,mat,72,10,(u,v)=>{
      const a=1.17+u*(tau-2.34);
      const r=1-.022*Math.sin(v*Math.PI);
      return [60.3*r*Math.sin(a),mix(y0,y1,v)+2.8*Math.sin(a)**2,-2+80.8*Math.cos(a)*r];
    });
  }
  const arch=group(g,'Crown heel',[0,0,-82.3],[0,Math.PI,0]);
  const warp=(x,y,z)=>[x,y,z-.003*(y-112)**2-.013*x*x];
  panel(arch,m.armor,[[-25,115],[-20,127],[-14,135],[-5,138],[5,138],[14,135],[20,127],[25,115],[22,110],[7,106],[-7,106],[-22,110]],12,2.3,[0,0,0],null,warp);
  panel(arch,m.inlay,[[-9,107],[-6.7,123],[-5.5,125],[5.5,125],[6.7,123],[9,107],[5,105],[-5,105]],1.1,.8,[0,0,8.2],null,warp);
}

const glassDepth=(x,y)=>80.6-.0074*x*x-.00000060*x**4+(123.1-y)*.245-1.75*clamp((x-47)/4)*clamp((y-117)/7);
const aperture=[[0,62],[8.1,62],[9.25,72.5],[10.75,86.8],[12.95,99.4],[13.65,102.55],[15,103.9],
  [21.2,105.2],[30.8,107.2],[40,109.3],[47.4,111.8],[50.9,113.55],[52.25,116],[52.5,119.2],
  [52.15,123.6],[50.8,125.2]];
const lens=aperture.map(([x,y])=>[x,y,glassDepth(x,y)]);
const lip=lens.map(([x,y,z])=>[x*1.022,y-.45,z+2.35]);
const frownTop=[lip[0],lip[1],[15.4,56.9,94.5],[23.9,51.4,89.3],[33.5,45.2,80.6],[41.8,40.8,72.7],[48.35,38,64]];
const frownBase=[[0,52.6,101.6],[8.6,52.6,100.75],[16.2,48.1,96.1],[25,43.1,89.8],[34.9,39.1,81.95],[42.3,38.2,73.4],[48.3,37.74,64.15]];
const arch=[frownTop[6],[43.5,44,65.2],[40.1,52,65.7],[39.4,61,66.4],[41.6,71.5,66.3],[45.5,79,64.6],[50.4,87,60.4],
  [52.6,95.1,58.65],[52.7,105,58],lip[11]];

function mask(h,m) {
  const plate=group(h,'Katarn faceplate');
  // Trace the outside of the aperture. Each transverse slice of the
  // lens uses the same curvature, so the lamp has no centre crease.
  surface(plate,m.katarnLens,90,20,(u,v)=>{
    const [x,y]=through(lens,u,.74);
    const xx=mix(x,50*u,v), yy=mix(y,123.42+.00085*(50*u)**2,v);
    return [xx,yy,glassDepth(xx,yy)];
  });
  patch(plate,m.edging,[lip,lens],.74,6);
  const face=coons(u=>through(frownTop,(1+u*5)/6,.765),u=>through(lip,(6+u*5)/15,.74),
    v=>through(lip,(1+5*v)/15,.74),v=>through(arch,v,.91),2.25);
  surface(plate,m.armor,40,45,face);
  patch(plate,m.gasket,[frownBase,frownTop],.765,6);
  // Slot under the cheekbone. Its two facets fold into the ear column.
  const outside=[[48.35,38,64],[50.3,43,62],[52.9,51,57.5],[56.8,60,48.9],[58.9,66.6,40.1],
    [60.7,71.6,29.2],[61.8,74.4,16],[61,90,15],[60.6,106,15],[60.2,117.4,15]];
  const valley=[[48.33,37.8,64],[44,44.1,63.4],[42.8,52,61.1],[43.4,60,59.6],[46.1,68.7,55.3],[50.4,75.4,51.1],
    [54.7,82.6,44.8],[57,91,42],[57.7,104,41.5],[58,117,41.5]];
  patch(plate,m.edging,[
    outside,valley,arch
  ],.78,6);
  patch(plate,m.armor,[
    [lip[11],valley[9],outside[9]],
    [lip[12],[58.2,119.3,41.5],[60.8,119,15]],
    [lip[13],[58.35,122.3,41.7],[60.9,121.8,15]],
    [lip[14],[58.5,125,42],[61,124,15]],
    [lip[15],[58.45,127.5,42],[61.08,126,15]]
  ],.77,6);
  // Lower plane with the three cheek vents and a narrow reveal.
  const bevel=[[48.34,37.8,64.1],[50.1,39,59],[52.4,41,53],[55.4,44,45],[57.6,47.3,37],[60.2,50.3,27],[61.35,51.9,15]];
  const cut=[[48.25,37.8,64],[49,40.1,60],[50.7,45,55.6],[53.2,49.2,48.2],[56,54,39],[58.1,58.5,27.8],[60.8,61.1,15.5]];
  patch(plate,m.edging,[bevel,cut,outside.slice(0,7)],.72,4);
  tube(plate,m.gasket,cut.slice(1),.5);
  const row=outside.slice(0,7);
  for(let j=0;j<3;j++) {
    surface(plate,m.gasket,12,2,(u,v)=>{
      const t=.617+u*.189;
      const a=through(cut,t,.72),b=through(row,t,.72);
      const [x,y,z]=a.map((x,i)=>mix(x,b[i],.2+j*.21+.108*v));
      return [x+.55,y,z+.25];
    });
  }
}

function jaw(h,m) {
  const chin=group(h,'Katarn chin guard');
  const bottom=[[0,10.8,98.5],[10,11,97.6],[17.8,11.8,95.7],[25,13.7,90.5],[34.8,15.8,81.6],[42.4,18.5,73.1],[47.8,21.6,63.7]];
  const face=[[0,21.4,112.8],[9,21.4,112.4],[17.8,21.1,108],[26.1,21,99.3],[35.6,21.6,90.5],[43.3,23.6,79.6],[48.7,25.8,66.8]];
  const middle=[[0,28.1,113.15],[8.7,28.1,112.55],[16.5,28.1,108.6],[26,28.3,100.8],[36.4,29,89.65],[43.95,30.6,78.2],[49,31.4,66.8]];
  const roll=[[0,44,105.6],[8,44.1,104.9],[16.4,40.7,100.9],[25.8,37.45,94.4],[35.7,36.4,84.4],[43.6,36.2,75.8],[48.6,36.3,65.5]];
  patch(chin,m.armor,[bottom,face,middle,roll,frownBase],.74,6);
  const pad=[[14.9,10.6,99.5],[15.7,20.6,110.8],[14.85,26.5,110.5],[10.95,45,104.5],[9.3,52,100.2]];
  const bevel=pad.map(([x,y,z])=>[x-1.8,y,z+2.6]);
  patch(chin,m.edging,[pad,bevel],.45);
  patch(chin,m.armor,[
    [[0,10.6,102.55],[9,10.6,102.4],bevel[0]],
    [[0,20.1,114.8],[9.3,20.3,114.5],bevel[1]],
    [[0,26.8,115.8],[9.5,26.7,114.8],bevel[2]],
    [[0,45.2,107.9],[6,45.2,107.4],bevel[3]],
    [[0,52.4,103.4],[5.5,52.35,103.3],bevel[4]]
  ],.56,6);
  tube(chin,m.inlay,pad,.72);
  patch(chin,m.edging,[
    [[0,12,60],[10,12,59],[17.8,12,58],[25,12,56],[34,13,51],[40,13,46],[43,14,44]],bottom
  ],.76);
  const valve=group(chin,'Chin port',[36.4,23.6,90],[.33,.76,0]);
  cylinder(valve,m.inlay,[0,0,-1.9],6.4,5.6,'z',5.7,24);
  cylinder(valve,m.gasket,[0,0,.67],5.34,3.45,'z',4.8,24);
  cylinder(valve,m.recess,[0,0,2.48],4.1,.77,'z');
  ring(valve,m.gun,[0,0,2.96],3.35,.43,'z');
  box(valve,m.gasket,[0,0,2.95],[3,1.2,.7],.24);
  // Wrap the cheek around to the nape, maintaining a clean bottom seam.
  const liprow=[frownBase[6],[52,41,54],[56,45,42],[59,48,30],[61.35,51.9,15],[61.8,53,-13],[58.4,53,-36],[48.2,53,-56],[34,53,-70],[16.4,53,-76],[0,53,-78]];
  const trim=[face[6],[52,26.2,56],[55.4,27,45.7],[58.4,28,32],[60.4,29,14],[60.4,29,-14],[57.2,29.2,-34],[47,29.2,-52],[33,29.2,-64],[16.4,29,-71],[0,29,-72.5]];
  const hem=[bottom[6],[49.2,20.5,56],[51.5,18.8,45.4],[52,17.2,32],[52.2,16,14],[52,16,-14],[48.6,16,-31],[41,16,-47],[29,16,-58],[14.9,16,-64],[0,16,-65.7]];
  patch(chin,m.armor,[hem,trim,liprow],.77,7);
  patch(chin,m.armor,[
    [[43,14,44],[44,14,42],[44,14,37],[45,14,29],[45,14,14],[44,14,-14],[41,14,-27],[32,14,-41],[22,14,-49],[12,14,-53],[0,14,-55]],
    hem
  ],.89,4);
  patch(chin,m.edging,[
    [bottom[6],face[6],middle[6],roll[6],frownBase[6]],
    [bottom[5],[47,25,71],[48.3,31,66],[48.9,36,64],[50,39,61]]
  ],.37);
  patch(chin,m.edging,[
    [liprow[0],liprow[1],liprow[2],liprow[3],[61.4,51.8,15]],
    [[48.35,38,64],[52.4,41,53],[55.4,44,45],[57.6,47.3,37],[61.35,51.9,15]]
  ],.25);
  for(const line of [trim,liprow]) tube(chin,m.gasket,line.slice(1),.41);
  patch(chin,m.armor,[
    liprow.slice(4),
    [[62.8,64,15],[63.1,64,-13],[59.6,64,-36],[50.2,64,-58],[35,64,-71],[16.4,64,-78],[0,64,-79]],
    [[62.4,84,15],[62.6,84,-13],[59.9,84,-36],[51,84,-58],[35,84,-72],[16,84,-79],[0,84,-80]],
    [[60,91,15],[60,91,-13],[57,90,-36],[48.5,88,-58],[33,87,-72],[16,86,-78.5],[0,86,-80]]
  ],.68,5);
}

function ears(h,m,light) {
  const ear=group(h,'Katarn ear column',[60,0,-7.3],[0,Math.PI/2,0]);
  // Swept column with its lower edge placed well forward of the earpiece.
  panel(ear,m.armor,[[-38,51],[-27,110],[-23,120],[-13,129],[0,133],[14,129],[22,118],[22.5,105],[9,51]],
    9,1.5,[0,0,0]);
  panel(ear,m.edging,[[-37,52],[-31.5,74],[15,74],[9,52]],2,.65,[0,0,5]);
  tube(ear,m.gasket,[[-31.5,74,6],[14.4,74,6]],.44);
  cylinder(ear,m.gasket,[-1,108,3],25.2,6.4,'z',24.1,60);
  cylinder(ear,m.edging,[-1,108,6.3],23.9,3.5,'z',23.3,60);
  cylinder(ear,m.inlay,[-1,108,8.33],22,1.15,'z',21.7,60);
  cylinder(ear,m.armor,[-1,108,8.97],20.4,1.66,'z',20,60);
  ring(ear,m.edging,[-1,108,9.45],20.5,.66,'z',56);
  // The white ribs sit proud of a continuous dark air channel.
  panel(ear,m.recess,[[-38,50],[-43,29],[2,29],[8,50]],6,.63,[0,0,.75]);
  for(let i=0;i<4;i++) {
    const o=i*9;
    panel(ear,m.armor,[[-32+o,49.6],[-36.5+o,29.65],[-31+o,29.65],[-26.5+o,49.6]],1.8,.46,[0,0,4.2]);
  }
  if(light) {
    box(ear,m.edging,[0,108,11.2],[32,18,5.4],2.1);
    const lamp=group(ear,'Spotlight',[-6,108,13.9],[0,-Math.PI/2,0]);
    cylinder(lamp,m.edging,[0,0,-1.2],7.8,31.5,'z',8);
    cylinder(lamp,m.gasket,[0,0,14.8],8,6.1,'z',7.4);
    cylinder(lamp,m.alloy,[0,0,18],6.6,2,'z');
    cylinder(lamp,m.opticGlow,[0,0,18.7],5.6,1,'z');
  } else {
    cylinder(ear,m.graphite,[-1,114,9.84],.94,.4,'z',.9,12);
  }
}

export function commando(g,m) {
  canopy(g,m);
  loft(g,m.gasket,[[11.8,43,52,0,0],[13,47.2,57.4],[15,49.7,61],[30,53,62],[66,54,66],[87,55,69],[121,57,71]],null,66);
  for(const s of sides) {
    const h=group(g,s<0?'Right cheek':'Left cheek');h.scale.x=s;
    mask(h,m);
    jaw(h,m);
    ears(h,m,s<0&&m.katarnLens.userData.katarn);
  }
  const v=group(g,'Katarn vocoder',[0,15.6,109],[.54,0,0]);
  box(v,m.recess,[0,0,0],[21.6,11.5,10.7],1.98);
  box(v,m.gasket,[0,0,5.5],[14.3,6.45,2.2],1.6);
  box(v,m.recess,[0,0,6.74],[10.8,1.3,.71],.35);
  panel(g,m.recess,[[-6,76],[6,76],[11.1,107],[-11.1,107]],1.94,.2,[0,10.5,0],[Math.PI/2,0,0]);
  const vent=group(g,'Spinal exhaust',[0,0,-76.7],[0,Math.PI,0]);
  const back=(x,y,z)=>[x,y,z-.0028*(y-83)**2-.006*x*x];
  panel(vent,m.moulding,[[-11,16],[11,16],[11,99],[-11,99]],9,.64,[0,0,4],null,back);
  for(let j=0;j<4;j++) {
    const y=40+j*15;
    box(vent,m.recess,[0,y,8.6-.0028*(y-83)**2],[20.4,15,4],1.2);
    box(vent,m.gun,[0,y,11.3-.0028*(y-83)**2],[15.9,11.9,4.6],1.1);
  }
  for(const s of sides) {
    const rail=group(vent,'Rear rail');rail.scale.x=s;
    patch(rail,m.armor,[
      [[10,15,-10],[11,15,-5],[20,15,-5],[23,15,-11]],
      [[10,26,-3],[11,26,2.2],[22,26,2],[24,26,-9]],
      [[10,50,4],[11,50,7.4],[23,50,6.9],[25,50,-4]],
      [[10,85,7],[11,85,10.1],[23,85,9.1],[25,85,-4]],
      [[10,99,7],[11,99,9.1],[23,99,8.1],[25,99,-6]],
      [[10,100,2],[11,100,1],[23,100,0],[25,100,-5]]
    ],.48,4);
  }
}

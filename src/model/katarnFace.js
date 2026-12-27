// The face is built from the aperture outwards. The glass, pressure seal
// and white face guards share the same edge even at the two tight bends.
import {group,box,panel,patch,cylinder,ring,tube,surface,through,mix,sides} from './geometry.js';

// At the sides the shell becomes tangent to the walls of the ear pieces.
// Circular meridians avoid dents where the narrow visor turns the corner.
const width=y=>64.33+.021*(128-y);
const depth=(x,y)=>22+(65.21+.196*(128-y))*Math.sqrt(1-(x/width(y))**2);
const glassDepth=(x,y)=>depth(x,y)-2.65;
// Half-width, edge height and bow from the center to the temple.
const lens=[
  [8.15,64.5,0],[8.45,68,0],[9.32,78.8,0],[10.13,92.1,0],[11.22,105.4,0],
  [11.7,108.05,0],[12.64,109.32,0],[15.6,110.34,.25],[23.8,111.3,.96],
  [34.4,112.46,1.76],[45.5,113.66,2.32],[53.62,114.58,2.49],[55.35,115.5,2.48],
  [56.44,117.16,2.38],[56.87,120.2,2.21],[56.9,125.95,1.99],
  [56.74,129,1.88],[56.15,130.15,1.75]
];
function lensPoint(t,xFraction=1) {
  const [w,h,bow]=through(lens,t,.8);
  const x=w*xFraction,y=h-bow*(1-xFraction*xFraction);
  return [x,y,glassDepth(x,y)];
}
const glass=lens.map((_,i)=>lensPoint(i/(lens.length-1)));
const rim=glass.map(([x,y],i)=>{
  const a=x+(i<6?1.33:i===6?.84:i<12?.17:i===12?.72:1.13);
  const b=y-(i===5?.53:i>=6&&i<=12?1.35:i===13?.54:0);
  return [a,b,depth(a,b)];
});
const seat=glass.map(([x,y,z],i)=>{
  const [u,v,d]=rim[i];
  return [mix(x,u,.68),mix(y,v,.68),mix(z,d,.34)];
});
const across=(points,i)=>Array.from({length:9},(_,k)=>{
  const [x,y,z]=points[i],q=k/4-1;
  return [q*x,y-lens[i][2]*(1-q*q),z+depth(x*q,y)-depth(x,y)];
});

export function visor(g,m) {
  const assembly=group(g,'Katarn visor frame');
  // One optical shell without a vertical join through the emitter.
  surface(assembly,m.katarnLens,80,(lens.length-1)*3,(u,v)=>lensPoint(v,2*u-1));
  const top=across(glass,17);
  patch(assembly,m.recess,[top,top.map(([x,y,z])=>[x*1.035,y+.88,z+.55])],.92,6);
  patch(assembly,m.gasket,[
    top.map(([x,y,z])=>[x*1.035,y+.88,z+.55]),
    top.map(([x,y,z])=>[x*1.044,y+5.48,z+.12]),
    top.map(([x,y,z])=>[x*1.05,y+11.1,z-1.6])
  ],.94,6);
  for(const s of sides) {
    const half=group(assembly,'Aperture seal');
    half.scale.x=s;
    patch(half,m.recess,[seat,glass],.8,3);
    patch(half,m.edging,[rim,seat],.8,3);
    patch(half,m.gasket,[
      [rim[17],[61,130,39],[64.5,130,24]],
      [[58.6,138,50],[62,139,38],[65.1,140,24]]
    ],.7,4);
  }
}

// The diagonal seal steps back under the white shell. The dark edges are
// two planes of rubber, separated from the hard returns of the chin.
const frown=[
  lensPoint(0,0),glass[0],rim[0],[18,57.6],[26.5,51.4],
  [33.55,46.2],[41.5,39.6,87.6],[49.6,32.95,81.35]
].map(([x,y,z=depth(x,y)])=>[x,y,z]);
const sill=[
  [0,52.9,102.2],[8.9,52.9,101.18],[11,52.55,100.95],[20,46.8,98.2],
  [28,40.8,94.15],[34.7,37.35,90.6],[42,35.4,86.3],[49.6,32.36,81.5]
];

// The arch turns under the cheekbone, leaving a concave pocket. The
// shoulder of the jaw sweeps diagonally up to the foot of the ear.
const outside=[
  frown[5],[33.4,51.9],[33.7,59.6],[34.8,66.2],[37.52,73.6],[42.12,80.2],
  [47.72,85.8],[53.96,90.2],[59.5,93.15],[63.79,94.8],
  ...[95.55,104.2,114.2,118.2,120.86,125.7,128.7,129.9].map(y=>[width(y),y])
];
const arch=outside.slice(0,11).map(([x,y])=>[x,y,depth(x,y)]);
const fold=[
  [33.99,46.51,90.78],[36,50.9,82.2],[39,55.6,75],[42,58.5,69.2],
  [46.2,61.6,64.5],[51.8,65.1,58.4],[57.7,69.4,50.8],
  [62.35,73.75,42.43],[65.66,77.35,34.6],[67.76,79.1,28],[68.45,79.55,22]
];
// Three edges index the flat facets of the forward jaw.
export const cheekLip=[
  frown[7],[55.25,46.6,73.4],[61.4,53.35,67.8],[67.9,62,50.5],
  [72.78,69.89,33.4],[75.55,75.4,21.9]
];
export const cheekRail=[
  [49,18.5,78.2],[53.6,23.5,72.8],[58.3,28.1,65.95],
  [65.3,34.75,49.9],[70.2,40.5,33.2],[72.98,44.3,21.9]
];
export const cheekBase=[
  [44.3,11.85,76.8],[48.2,16.18,70.7],[51.8,18.8,64.35],
  [56.45,24.5,49.5],[60.32,29,33.1],[62,31.98,21.9]
];

function faceGuard(h,m) {
  const guard=group(h,'Katarn faceplate');
  // Loft in angle and elevation. The flared T and the long cheek edge
  // use very different spacing. Both lie on this one fair surface.
  const outer=outside.map(([x,y])=>[Math.asin(x/width(y)),y]);
  surface(guard,m.armor,28,68,(u,v)=>{
    const [x,yi]=through(rim,v,.8);
    const [angle,yo]=through(outer,v,.83);
    const y=mix(yi,yo,u);
    const t=mix(Math.asin(x/width(yi)),angle,u);
    return [width(y)*Math.sin(t),y,22+(65.21+.196*(128-y))*Math.cos(t)];
  });
  const under=arch.map(([x,y,z],i)=>[x+.26,y-.85,z-(i===0?.12:1.3)]);
  patch(guard,m.edging,[under,arch],.83,4);
  const recess=group(h,'Cheek well');
  const inside=[
    [33.85,46.35,90.9],[34.38,50.7,81.64],[35.6,55.8,74.14],[38.16,60.6,68.4],
    [42,64.9,63.1],[47.11,68.8,56.43],[53.66,73.7,48.4],
    [59.4,78.6,40.03],[62.2,82.22,33.4],[63.6,83.8,27.95],[63.86,84.48,22]
  ];
  const turn=inside.map(([x,y,z],i)=>{
    const p=under[i];
    return [mix(x,p[0],.46)-.84,mix(y,p[1],.57),mix(z,p[2],.51)];
  });
  patch(recess,m.edging,[inside,turn,under],.83,4);
  patch(recess,m.inlay,[fold,inside],.8,4);
  tube(recess,m.gasket,fold.slice(2),.41,false,6,3);
  const ledge=[
    [33.92,46.24,91.12],[41.35,48.94,81.2],[47.1,54.14,73.5],
    [53.1,59.65,67.7],[59.3,65,59],[64.8,70.08,47],
    [68.2,73.78,36.5],[70.26,75.7,28],[71.6,76.92,22]
  ];
  const tip=[frown[5],frown[6],frown[7],cheekLip[1],cheekLip[2],cheekLip[3],cheekLip[4],cheekLip[5]];
  patch(recess,m.edging,[tip,ledge,fold],.56,5);
  // The cut lines follow the surface instead of floating over the rim.
  tube(recess,m.inlay,ledge.slice(1),.45,false,7,4);
  const slots=group(recess,'Cheek vents');
  const ramp=(u,v)=>through([tip,ledge,fold].map(row=>through(row,u,.56)),v,.56);
  // The upper and lower contours have different point spacing. Solve
  // for depth along each row to keep the three louvres straight in profile.
  for(let i=0;i<3;i++) {
    surface(slots,m.recess,4,10,(u,v)=>{
      const z=44.3-5.94*i-2.84*u+2.46*v;
      const row=.052+.453*v;
      let lo=.55,hi=.94;
      for(let j=0;j<11;j++) {
        const t=(lo+hi)/2;
        if(ramp(t,row)[2]>z)lo=t;
        else hi=t;
      }
      const [x,y]=ramp((lo+hi)/2,row);
      return [x+.29,y+.44,z];
    });
  }
}

function mouth(h,m) {
  const jaw=group(h,'Katarn chin guard');
  // Two steps into the seal keep the V crisp in silhouette.
  const folded=frown.map(([x,y,z],i)=>[x,y-(i===7?.28:.91),z-(i>5?.25:1.5)]);
  patch(jaw,m.recess,[sill,folded],.34,5);
  patch(jaw,m.graphite,[folded,frown],.44,5);
  const base=[[0,5.66,100],[11,5.78,97.7],[16.67,5.86,96.54],[26.28,6.75,92.75],
    [32.2,7.3,88.7],[37.1,8.64,84],[41.8,10.6,79.9],cheekBase[0]];
  const edge=[[0,11.85,109.4],[11,11.85,107.44],[16.5,11.85,105.06],[25.7,11.95,99.46],
    [32.2,12.1,94.85],[39.1,13,88.8],[44.9,14.8,82.9],cheekRail[0]];
  const nose=[[0,24.68,113],[10,24.45,111.5],[16.59,23.8,107.86],[25.6,23,101.76],
    [32.8,23.9,96.12],[39.12,25,90.57],[45.8,26.7,84.65],[49.92,29.1,80.4]];
  const rise=[[0,33.28,110.6],[10,33.16,109.34],[15.71,32,106.4],[24.37,31.22,101.54],
    [31.6,31.2,95.93],[39.22,31.41,89.9],[46.55,31.92,83.9],[49.73,32.14,80.7]];
  patch(jaw,m.edging,[base,edge],.58,4);
  patch(jaw,m.armor,[edge,nose],.63,4);
  patch(jaw,m.armor,[nose,rise,sill],.64,5);
  // White center ridge over the paired halves of the lower respirator.
  const key=group(jaw,'Vocoder fairing');
  const rimline=[[15.35,4.64,104.3],[16.58,12.15,108.87],[16.66,21.85,111.67],
    [16.2,27.6,112.65],[15,32.28,111.89],[10.7,49.91,103.14],[9.1,52.9,101.35]];
  const fillet=rimline.map(([x,y,z])=>[x-1.21,y,z+1.38]);
  patch(key,m.edging,[rimline,fillet],.55,4);
  patch(key,m.armor,[rimline.map(([x,y,z])=>[x+.11,y+.12,z-9]),rimline],.55,4);
  tube(key,m.gasket,rimline,.46,false,6,4);
  patch(key,m.armor,[
    [[0,4.18,110.59],[9,4.32,110.32],[13.17,4.5,108.99],fillet[0]],
    [[0,13.76,114.23],[8.62,13.68,113.81],[13.5,13.11,112.66],fillet[1]],
    [[0,23.91,117.2],[7.85,23.32,116.62],[13.36,22.79,115.24],fillet[2]],
    [[0,29.47,117.2],[7.52,29.2,116.68],[12.2,28.7,115.94],fillet[3]],
    [[0,32.54,116.15],[7.33,32.52,115.56],[11.4,32.46,114.77],fillet[4]],
    [[0,50.2,105.8],[6.9,50.1,105.43],[8.1,49.95,105.04],fillet[5]],
    [[0,52.85,103.62],[5,52.85,103.41],[6.8,52.9,103.13],fillet[6]]
  ],.66,4);
  // Sloped end plugs flanking the voice grille.
  const valve=group(jaw,'Chin port',[38.3,20,91.19],[.1,.717,0]);
  cylinder(valve,m.inlay,[0,0,-1.1],5.95,3.68,'z',5.68,32);
  ring(valve,m.edging,[0,0,.68],5.08,.67,'z',36);
  cylinder(valve,m.recess,[0,0,.97],4.64,.5,'z',4.38,32);
  ring(valve,m.gun,[0,0,1.34],3.43,.44,'z',32);
  cylinder(valve,m.stock,[0,0,1.24],2.86,.29,'z',2.75,24);
  for(const y of [-1,0,1])box(valve,m.recess,[0,y,1.46],[4.05,.47,.2],.09);
  // Join at the actual cut around the jaw hinge, without a floating plate.
  const line=[base[7],edge[7],nose[7],rise[7],sill[7],frown[7]];
  patch(jaw,m.gasket,[line,line.map(([x,y,z])=>[x+.7,y,z-.93])],.26,3,true);
  tube(jaw,m.gasket,line.slice(1),.59,false,7,3);
  const foot=[[0,10.67,49],[13,10.75,47],[23,11,43],[30.2,12.29,38],[35,13.1,32]];
  patch(jaw,m.edging,[foot,base],.62,5);
  patch(key,m.edging,[
    [[0,6.3,97],[8,6.12,96],[13.2,6,95],[15.39,6.02,94.3]],
    [[0,4.18,110.59],[9,4.32,110.32],[13.17,4.5,108.99],fillet[0]]
  ],.56,4);
}

export function vocoder(g,m) {
  // The socket is nearly vertical. Its lower end tucks just inside the
  // stepped center guard, above the compliant rim of the helmet.
  const v=group(g,'Katarn vocoder',[0,13.67,113.92],[.324,0,0]);
  const shoe=[[-10,-9.5],[-10,4.8],[-9.2,7.2],[-6.65,9.15],[-3.71,9.85],[3.71,9.85],
    [6.65,9.15],[9.2,7.2],[10,4.8],[10,-9.5]];
  const insert=(mat,k,z,bevel)=>panel(v,mat,shoe.map(([x,y])=>[x*k,y*k]),.92,bevel,[0,0,z]);
  insert(m.edging,1,.06,.79);
  insert(m.gasket,.92,1.16,.42);
  insert(m.recess,.82,1.71,.18);
  box(v,m.gun,[0,-1,2.2],[10.7,13.2,1.15],1.26);
  box(v,m.graphite,[0,-1.1,2.96],[8.65,11.1,.7],.54);
  for(let i=0;i<4;i++)box(v,m.recess,[0,3.27-i*1.76,3.47],[7.8,.98,.42],.18);
  box(v,m.alloy,[0,-5.41,3.47],[6.88,2.12,.71],.28);
  for(const s of sides)box(v,m.alloy,[s*5.32,-3.96,3.15],[1.18,8.7,1.1],.29);
}

export function faceplate(h,m) {
  faceGuard(h,m);
  mouth(h,m);
}

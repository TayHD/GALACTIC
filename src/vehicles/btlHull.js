import {group,box,cylinder,ring,surface,sides,through,mix,clamp} from '../model/geometry.js';
import {formed} from '../machines/sheet.js';
import {bar,axial} from '../machines/hardware.js';
import {chine,rivet,fasteners} from './chassis.js';
import {skin,panelLine,seam,cap,path} from './aero.js';

// Stations measured from the forward edge of the plan render. A variable
// width central opening leaves space for the crew and the forward skid.
// [station, half width, bottom, crown, cockpit cutout, ochre limits]
const stations=[
  [78,40,-11,12,7,19,31],[107,47,-12,16,7,23,38],
  [135,54,-15,18.5,8,26,41],[175,62,-19,21,20,31,46],
  [225,71,-24,23,24,37,53],[266,77,-25,24,23,41,57],
  [319,82,-25,26,15,45,62],[369,89,-25,27,10,50,69],
  [414,101,-25,26,10,59,79],[451,122,-24,23,10,64,89],
  [466,130,-23,23,10,72,103],[490,132,-22,23,10,98,125],
  [515,132,-21,23,10,121,132],[579,131,-21,23,10,128,132],
  [610,91,-20,21,10,88,91],[634,43,-19,19,10,40,43]
];
function row(u) {
  let j=0;
  while(j<stations.length-2&&u>stations[j+1][0])j++;
  const f=(u-stations[j][0])/(stations[j+1][0]-stations[j][0]);
  return through(stations,(j+clamp(f))/(stations.length-1),.35);
}
const fore=(p,t)=>500-p-5.1*clamp((109-p)/31)*(1-t);
const roof=(x,u,d=0)=>{
  const [p,w,,t]=row(u);
  return [x,t-6*(x/w)**2+d,500-p];
};
const base=(x,u,d=0)=>{
  const [p,w,b]=row(u);
  return [x,b+4*(x/w)**1.7-d,fore(p,0)];
};
function outer(u,v,h=0) {
  const [p,w]=row(u),edge=w-3.76;
  const top=roof(edge,u)[1],low=base(edge,u)[1];
  return [w-3.76*Math.abs(2*v-1)**2.27+h,mix(low,top,v),fore(p,v)];
}

// Trace the end of the plates, down to the same sampling intervals as
// the body. The nose turns into an open, raked weapon channel. Its dark
// back plate lies behind the receivers. The opposite end has a flat cap.
function endSection(g,m,u,nose) {
  const [,w,,,cut]=row(u);
  const half=[
    ...path(4,t=>base(12*t,u)).slice(0,-1),
    ...path(19,t=>base(mix(12,w-3.76,t),u)).slice(0,-1),
    ...path(15,t=>outer(u,t)).slice(0,-1),
    ...path(19,t=>roof(mix(w-3.76,cut,t),u)).slice(0,-1),
    ...path(6,t=>roof(cut*(1-t),u))
  ];
  const edge=[...half,...half.slice(1,-1).reverse().map(([x,y,z])=>[-x,y,z])];
  if(!nose) {
    cap(g,m.under,[0,0,500-u],edge,true);
    return;
  }
  const bay=group(g,'Gun recess');
  const inner=edge.map(([x,y,z])=>[x*.964,y*.872,z-.56]);
  const back=inner.map(([x,y])=>[x*.976,y*.982,408]);
  for(const [mat,a,b] of [[m.edge,edge,inner],[m.under,inner,back]]) {
    surface(bay,mat,edge.length,1,(s,t,i,j)=>j?b[i]:a[i],{wrap:true});
  }
  cap(bay,m.black,[0,0,408],back);
}

function rail(g,m) {
  const half=group(g,'Bomber chine');
  // Each face has a separate normal at its bevel. Both exterior walls
  // use the same longitudinal samples as the roof and undertray.
  for(let j=1;j<stations.length;j++){
    const a=stations[j-1][0],b=stations[j][0];
    const section=v=>mix(a,b,v);
    const deck=(u,v,h=0)=>{
      const at=section(v);
      const [,w,,,cut]=row(at);
      return roof(mix(cut,w-3.76,u),at,h);
    };
    surface(half,m.skin,19,6,(u,v)=>deck(u,v));
    if(j<=2||j>6)surface(half,m.skin,6,6,(u,v)=>{
      const z=section(v);
      return roof(row(z)[4]*u,z);
    });
    surface(half,m.skin,15,6,(u,v)=>outer(section(v),u),{reverse:true});
    surface(half,m.edge,19,6,(u,v)=>{
      const at=section(v);
      const [,w]=row(at);
      return base(mix(12,w-3.76,u),at);
    },{reverse:true});
    if(j<=4||j>6)surface(half,m.under,4,6,(u,v)=>base(u*12,section(v)),{reverse:true});
    if(j<=12) {
      skin(half,m.panel,(u,v,d)=>{
        const z=section(v);
        const [,w,,,,lo,hi]=row(z);
        return roof(mix(Math.min(w-5,lo),Math.min(w-3.76,hi),u),z,.742*d);
      },7,6);
    }
    if(j<=11)skin(half,m.panel,(u,v,d)=>{
      const z=section(v);
      const [,w,,,,lo,hi]=row(z);
      return base(mix(Math.min(w-5,lo*.899),Math.min(w-3.76,hi*.922),u),z,d*.751);
    },8,6,true);
    seam(half,m.bearing,t=>deck(t,.987,.47),.43,16);
    seam(half,m.under,t=>outer(b,t,.14),.415,12);
    seam(half,m.edge,t=>base(12+(row(b)[1]-16)*t,b,.36),.57,14);
    for(const u of [.082,.931])rivet(half,m,deck(u,.85,.45),.763,'y');
  }
  seam(half,m.edge,t=>outer(79+t*550,.871,.61),1.06,70);
  seam(half,m.under,t=>outer(80+t*545,.203,.49),.86,70);
  for(const z of [154,229]) {
    const mark=(u,v,d)=>outer(mix(z,z+39,u),.309+.338*v,d);
    panelLine(half,m,mark,0,1,0,1,.27,.355);
  }
  for(const [lo,hi] of [[291,324],[356,401]]) {
    const q=(u,v,d)=>outer(mix(lo,hi,u),.174+v*.637,d);
    skin(half,m.bearing,(u,v,d)=>q(u,v,.92*d),12,9);
    skin(half,m.recess,(u,v,d)=>q(.046+.91*u,.07+.86*v,1.28+.56*d),12,7);
    if(lo===356) {
      for(let j=0;j<6;j++)seam(half,m.under,t=>q(.065+.88*t,.124+.142*j,2.13),1.11,8);
    } else {
      const p=q(.669,.5,2.78);
      cylinder(half,m.under,p,7.68,5,'x',7.68,24);
      cylinder(half,m.bearing,[p[0]+2.74,p[1],p[2]],5.37,2,'x');
      ring(half,m.black,[p[0]+4,p[1],p[2]],4.3,.66,'x',24);
    }
  }
  for(const at of [412,423]){
    const h=group(half,'Shoulder outlet',roof(78,at,1.29),[0,0,-.103]);
    box(h,m.under,[0,0,0],[12,1.76,8],.56);
    for(let j=-2;j<3;j++)box(h,m.edge,[0,.71,j*1.48],[11,1.62,.87],.34,[.18,0,0]);
  }
  // The main gear is on the engines. This opening is reserved for
  // the single runner just behind the pilot's forward instruments.
  surface(half,m.bearing,16,3,(u,v)=>{
    const p=base(12,225+94*u);
    return [p[0],mix(p[1],-14,v),p[2]];
  });
  seam(half,m.under,t=>base(12,225+t*94,.68),.93);
}

function strake(g,m) {
  const part=group(g,'Rear fairing');
  // The thin trailing shoulders continue almost to the exhaust collars.
  const map=(x,u,h)=>[x,h+1.35-.064*(x-85),500-u];
  formed(part,m.skin,[[69,493],[144,474],[151,808],[124,816],[106,770],[91,692],[75,609]],27,map,null,null,12);
  formed(part,m.panel,[[97,703],[137,721],[137,805],[122,806],[108,766]],28.31,map,null,null,7);
  for(const s of sides) {
    const surfacePoint=(x,u,d=0)=>map(x,u,s*(13.5+d));
    for(const z of [625,656,703,775]){
      const start=z<=656?86:z<=703?99:113;
      bar(part,m.edge,surfacePoint(start,z,1),surfacePoint(130,z,1),1.69,1.43,.46,[0,1,0]);
    }
    panelLine(part,m,surfacePoint,94,121,635,677,1.29,.646,1.18,'y');
    for(const z of [632,651,689,749])rivet(part,m,surfacePoint(118,z,1.51),1.09,'y');
  }
  const inside=group(part,'Inboard radiator',[98.7,0,-230],[0,-.19,0]);
  box(inside,m.under,[0,0,0],[5,17,116],1.42);
  for(const z of [-32,0,32]){
    box(inside,m.bearing,[-2.38,0,z],[2,13,29],.76);
    box(inside,m.black,[-3.11,0,z],[2,8,24],.51);
    for(let i=-3;i<=3;i++)box(inside,m.edge,[-4,0,z+i*3.33],[1.1,6,1.65],.38);
  }
}

function armament(g,m) {
  const base=group(g,'Bomber gun socket',[19.2,-.5,410]);
  cylinder(base,m.under,[0,0,0],7.58,9,'z',7.37,32);
  ring(base,m.black,[0,0,4.18],7.07,.878,'z');
  const h=group(base,'Forward blaster',[0,0,11]);
  axial(h,m.bearing,[[-8,6.8],[0,6.71],[5,6.26],[8,5.41],[23,5.03],[28,4],[49,2.97],[55,2.96]],28);
  for(const z of [4,8,22,26,51])ring(h,m.under,[0,0,z],z<9?5.94:z<26?4.98:z<40?4.34:3.12,.58,'z',20);
  cylinder(h,m.black,[0,0,55],2.69,1.2,'z');
  cylinder(h,m.recess,[0,0,55.62],2.17,.47,'z',2.17,20);
}
export function bomberHull(g,m) {
  const body=group(g,'Bomber body');
  for(const s of sides) {
    const bank=group(body,'Body rail');bank.scale.x=s;
    rail(bank,m);
    strake(bank,m);
    armament(bank,m);
  }
  endSection(body,m,78,true);
  endSection(body,m,634,false);
  for(const u of [225,319]){
    const y=base(0,u)[1];
    box(body,m.under,[0,(y-14)*.5,500-u],[24,-14-y,2],.45);
  }
  box(body,m.black,[0,-13.5,228],[24,2,94],.62);
  return body;
}

// Tapered upper and lower ridges, a recessed heat exchanger on the
// upper face, twin booms and the small hexagonal tail plug.
export function bomberStern(g,m) {
  const spine=group(g,'Spinal cover');
  const top=[[-133,0,16,44,43,22,3],[-83,0,17,48,45,25,3],
    [5,0,19,49,46,24,3],[51,0,20,46,47,21,3],[96,0,22,30,52,5,2]];
  chine(spine,m.skin,top);
  chine(spine,m.skin,[[-132,0,-40,-13,37,7,21],[-59,0,-44,-14,43,9,18],
    [95,0,-45,-13,51,6,21],[158,0,-40,-13,26,4,14],[181,0,-36,-19,24,5,6]]);
  for(const s of sides) {
    const rail=group(spine,'Spinal rib');rail.scale.x=s;
    chine(rail,m.edge,[[171,18,-37,-19,6,2,3],[236,18,-31,-20,6,2,3],[311,15,-24,-16,3,1,2]]);
    chine(rail,m.trim,[[-69,78,20,24,11,2,1],[-27,77,19,28,13,4,3],
      [21,77,20,30,12,4,2],[60,75,20,26,10,4,1]]);
    bar(rail,m.under,[65,23,-61],[65,25,52],1.54,1.47,.34);
    bar(rail,m.edge,[9,49,21],[9,45,-129],4.11,3.54,.94);
    bar(rail,m.edge,[35,32,-118],[36,37,32],2.31,2.19,.58);
    for(const z of [-91,-48,7,77]) {
      bar(rail,m.bearing,[12,z===77?37:48,z],[46,z===77?26:25,z],1.14,1.43,.23);
    }
    fasteners(rail,m,[16,49,24],[16,46,-109],8,1.1,'y');
    // Each set of baffles follows the same taper as the rear plate.
    const vanes=group(rail,'Stern vanes',[64,-1,-123],[0,-.466,0]);
    box(vanes,m.under,[0,0,0],[55,31,5],1.62);
    box(vanes,m.black,[0,0,-2],[49,27,2],.61);
    for(const y of [-9,0,9])box(vanes,m.bearing,[1,y,-3.19],[45,2.3,3],.59,[.27,0,0]);
    box(vanes,m.edge,[-22,0,-3],[3,30,5],.67);
  }
  box(spine,m.recess,[0,48,-19],[15.5,2.31,77],.97);
  for(let j=0;j<18;j++)bar(spine,m.bearing,[-6,49.37,15-3.89*j],[6,49.37,15-3.89*j],1.79,1.98,.41);
  for(const z of [-43,-32]){
    cylinder(spine,m.edge,[0,49.4,z],5,1.69);
    cylinder(spine,m.under,[0,50.4,z],3.32,1.61);
  }
  // The tail face closes the center and tucks behind the tapered ends.
  const tail=group(g,'Tail unit',[0,0,-130],[0,Math.PI,0]);
  box(tail,m.under,[0,0,-3],[81,35,12],3.76);
  for(const s of sides) {
    box(tail,m.bearing,[s*31,0,2],[13,33,5],1.71);
    for(const j of [-1,0,1])box(tail,m.black,[s*31,j*9,4],[12,2,3],.48);
  }
  const plug=[[-24,-18],[-11,-39],[11,-39],[24,-18],[24,17],[11,39],[-11,39],[-24,17]];
  for(const [material,factor,z] of [[m.bearing,1,2],[m.edge,.93,4],[m.under,.841,5.5]]) {
    formed(tail,material,plug,4,(u,v,d)=>[u*factor,v*factor,z+d],null,null,5);
  }
  for(const s of sides) {
    box(tail,m.bearing,[s*11,0,7],[19,21,4],2.42);
    cylinder(tail,m.black,[s*11,0,7],8.43,6,'z');
    axial(tail,m.bearing,[[8,7.36],[11,7.86],[14,6.21],[16,3.74],[16.5,1]],24).position.x=s*11;
    for(const y of [-1,1])bar(tail,m.bearing,[s*6,32*y,5],[s*18,15*y,6],2.3,2.7,.57);
  }
  box(tail,m.black,[0,0,8],[6,21,4],1.03);
  for(const x of [-2.3,0,2.3])box(tail,m.edge,[x,-2,10],[1.2,16,2],.36);
}

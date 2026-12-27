import {group,box,cylinder,ring,surface,tau,mix,sides} from '../model/geometry.js';
import {axial,bar,shaft} from '../machines/hardware.js';
import {rivet} from './chassis.js';
import {seam,panelLine,skin} from './aero.js';

// Plan tracing. Both leading corners are almost in line with the fan
// inlets. The taper is mostly at the back. Span is horizontal projection.
const plane=(u,v,h=0)=>{
  const x=155+u*1345;
  const lead=242+60*u;
  const chord=696-427*u;
  return [x,1054-504*u+43*v*u-15*v+h,lead-chord*v];
};
const thickness=(u,v)=>(1-.56*u)*(5.4+39*Math.sin(Math.PI*v**.71)**.65);
const face=(s=1)=>(u,v,h=0)=>plane(u,v,s*(thickness(u,v)+h));

function deck(g,m) {
  const planeTop=face();
  const wing=group(g,'Carrier wing');
  for(const s of sides) {
    const p=face(s);
    surface(wing,m.skin,32,52,(u,v)=>p(u,v),{reverse:s<0});
    // Recessed inspection covers and raised root fairing.
    for(const u of [.064,.289,.426,.587,.801,.956]) {
      seam(wing,m.edge,t=>p(u,t,1),1.45,42);
      for(let k=1;k<12;k++)rivet(wing,m,p(u+.005,k/12,1.28),1.23,'y',m.bearing);
    }
    for(const v of [.036,.112,.896,.961])seam(wing,m.under,t=>p(t,v,1.02),1.19,27);
    for(const u of [.605,.819])panelLine(wing,m,p,u,u+.11,.169,.438,1.18,.95,1.55);
    panelLine(wing,m,p,.601,.947,.547,.786,1.17,1,1.58);
    panelLine(wing,m,p,.602,.947,.814,.892);
    skin(wing,m.panel,(u,v,h)=>p(.12+.454*u,mix(.071+.309*u,.613-.201*u,v),h*2.4),16,7,s<0);
    skin(wing,m.edge,(u,v,h)=>p(.797+.008*u,.033+.928*v,h*1.96),2,28,s<0);
    skin(wing,m.oxide,(u,v,h)=>p(.967+.032*u,.02+.972*v,h*2.1),4,28,s<0);
  }
  for(const end of [0,1]){
    surface(wing,end?m.panel:m.edge,4,46,(u,v)=>plane(end,v,(2*u-1)*thickness(end,v)),{reverse:!!end});
    surface(wing,m.edge,32,5,(u,v)=>plane(u,end,(1-2*v)*thickness(u,end)),{reverse:!!end});
  }
  seam(wing,m.trim,t=>plane(t,0),4.72,23);
  const lamp=group(wing,'Carrier wingtip',plane(1,.057));
  box(lamp,m.bearing,[0,0,0],[9,12,35],1.82);
  box(lamp,m.hot,[3,0,0],[7,7,29],1.77);

  const upper=(u,v,d=0)=>planeTop(.06+.36*u,mix(.125,.871-.159*u,v),d);
  skin(wing,m.edge,(u,v,d)=>upper(u,v,1+14*d),17,23);
  skin(wing,m.trim,(u,v,d)=>upper(.019+.96*u,.029+.94*v,13+5*d),17,23);
  skin(wing,m.panel,(u,v,d)=>upper(.02+.956*u,.108+.192*v,18+2*d),18,11);
  panelLine(wing,m,upper,.424,.942,.284,.86,18.4,1.15,1.72);
  for(const u of [.207,.368,.795])seam(wing,m.edge,v=>upper(u,v,18.45),1.46,33);
  // Flush access vanes on the underside.
  for(let j=0;j<8;j++){
    const v=.64+j*.021;
    seam(wing,m.bearing,t=>face(-1)(.264+.08*t,v,1.54),3.06,6);
  }
}

function engine(g,m) {
  const h=group(g,'Lifting engine',[248,1168,-16]);
  h.scale.z=.815;
  axial(h,m.under,[[-526,54],[-471,91],[-380,97],[-153,96],[29,96],[216,96],[258,90]],60);
  const sections=[
    [m.bearing,-524,-490,59,81],[m.edge,-490,-455,84,96],
    [m.trim,-453,-424,96,101],[m.oxide,-423,-390,102,104],
    [m.panel,-389,-263,104,103],[m.edge,-262,-242,104,102],
    [m.skin,-242,-91,102,104],[m.under,-90,46,98,98],
    [m.skin,47,194,103,103],[m.trim,195,226,103,102],[m.edge,227,242,101,99]
  ];
  for(const [mat,a,b,r,q] of sections){
    axial(h,mat,[[a,r-4],[a+3,r],[b-3,q],[b,q-3]],56);
    ring(h,m.bearing,[0,0,a+1],r-1,1.48,'z',48);
  }
  for(let i=0;i<36;i++) {
    const strip=group(h,'Engine insert',[0,0,-24],[0,0,tau*i/36]);
    box(strip,i%9?m.bearing:m.edge,[0,98,0],[14,5,126],1.32);
    if(i%3===1)box(strip,m.under,[0,101,28],[6,3,34],.9);
  }
  for(const z of [-65,23])ring(h,m.edge,[0,0,z],101,2.12,'z',48);
  const nozzle=group(h,'Carrier exhaust',[0,0,-529],[0,Math.PI,0]);
  axial(nozzle,m.bearing,[[-30,74],[-7,66],[0,58],[4,55],[4,43],[-6,43],[-21,52]],54,null,false);
  cylinder(nozzle,m.black,[0,0,-6],45,7,'z');
  ring(nozzle,m.alloy,[0,0,2],56,2.33,'z');
  ring(nozzle,m.bearing,[0,0,-1],37,2.03,'z');
  const inlet=group(h,'Carrier inlet',[0,0,279]);
  axial(inlet,m.edge,[[-47,97],[-18,98],[-9,96],[-2,92],[0,88],[0,81],[-7,78],[-28,74]],56,null,false);
  cylinder(inlet,m.black,[0,0,-26],79,6,'z');
  ring(inlet,m.bearing,[0,0,-9],79,3.13,'z',48);
  ring(inlet,m.trim,[0,0,-1],83,2.09,'z',48);
  const rotor=group(inlet,'Intake fan',[0,0,-18]);
  for(let i=0;i<25;i++) {
    const fin=group(rotor,'Turbine blade',[0,0,0],[0,0,tau*i/25]);
    box(fin,m.bearing,[0,48,0],[5.8,56,5.3],1.1,[0,.57,.135]);
  }
  for(let i=0;i<6;i++){
    const spoke=group(inlet,'Inlet guard',[0,0,-10],[0,0,tau*i/6]);
    box(spoke,m.edge,[0,49,0],[7.8,63,11],1.27);
  }
  axial(inlet,m.edge,[[-22,23],[-3,23],[3,15],[5,9]],32);
  cylinder(inlet,m.bearing,[0,0,6],8,4,'z');
  for(let i=0;i<6;i++){
    const a=(i+.5)*tau/6;
    rivet(inlet,m,[Math.sin(a)*86,Math.cos(a)*86,0],1.9);
  }
  for(const t of [-322,-145,181]) {
    const brace=group(h,'Engine pylon',[0,0,t]);
    bar(brace,m.under,[0,-61,-17],[0,-211,0],74,69,3.16);
    shaft(brace,m.edge,[60,-49,6],[85,-149,41],8.1);
  }
}
export function liftBank(g,m) {
  deck(g,m);
  engine(g,m);
}

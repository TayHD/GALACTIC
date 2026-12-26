import {group,panel,ellipsoid,loft,box,cylinder,ring,tube,sides,surface,V,through,clamp,bell,tau,mix,hose} from '../model/geometry.js';
import {port,linkage,pivot,bar,strut,shaft,axial,vent,barrel,tooling,metal,mast} from './hardware.js';
import {facing} from './sheet.js';

// DSD1, dimensions traced in the local radial frame of a leg. The four
// upper links and their opposing rams meet the same hinge in each stance.
const angle=Math.PI*.285;
function foot(g,m) {
  const f=group(g,'Splayed claws',[0,0,0]);
  pivot(f,m,[0,57,0],23,86,m.bearing,2);
  for(const d of [-1,0,1]) {
    const toe=group(f,'Toe',[d*36,0,6],[0,d*.247,0]);
    panel(toe,m.skin,[[-28,9],[-19,40],[16,65],[87,44],[137,13],[139,5],[83,7],[78,13],[39,13],[32,7]],24,2.19,[0,0,0],[0,-Math.PI/2,0]);
    panel(toe,m.edge,[[8,47],[22,61],[80,42],[115,18],[79,22],[37,28]],27,1.19,[0,0,0],[0,-Math.PI/2,0]);
    box(toe,m.bearing,[0,5.5,13],[31,11,83],1.41);
    box(toe,m.bearing,[0,5.5,111],[30,11,62],1.34);
    bar(toe,m.under,[0,63,26],[0,43,84],9,6,1,[0,1,0]);
    for(const s of sides)bar(toe,m.pin,[s*8,63,24],[s*8,42,83],4,6,.69,[0,1,0]);
    pivot(toe,m,[0,39,83],11.36,32,m.brass,1);
    bar(toe,m.edge,[0,43,86],[0,21,127],25,9,1.39,[0,1,0]);
  }
  box(f,m.under,[0,11,-38],[101,17,51],2.4);
  bar(f,m.bearing,[0,58,5],[0,17,-37],68,29,2);
  return f;
}

function leg(g,m,index,bearing,down) {
  const h=group(g,'Leg '+(index+1),[0,0,0],[0,bearing,0]);
  const low=down?88:0;
  const start=[0,499-low,193],elbow=[0,371-low*.85,295+low*.39];
  const knee=[0,564-low*.9,566+low*.86],heel=[0,302-low*.55,662+low*1.36],ankle=[0,57,553+low*1.93];
  const slot=(g,mat,points,t,b,x=0)=>panel(g,mat,points,t,b,[x,0,0],[0,-Math.PI/2,0]);
  const tip=foot(h,m);
  tip.position.z=ankle[2];
  // Flat triangular distal strut with through fasteners.
  const [shin,L]=linkage(h,'Distal plate',ankle,heel);
  const cover=[[-20,-2],[-19,24],[-65,L-75],[-62,L+7],[-38,L+20],[-10,L-4],[34,L+17],[65,L-2],[52,L-45],[25,28],[25,1]];
  slot(shin,m.under,cover,56,2.28);
  for(const s of sides) {
    slot(shin,m.skin,cover,8,2.26,33*s);
    slot(shin,m.edge,[[-5,46],[-48,L-66],[-43,L-27],[-4,L-42],[39,L-26],[34,L-51],[14,44]],4,1.11,38*s);
    bar(shin,m.bearing,[s*42,44,21],[s*42,L-38,46],8,13,1.5);
    bar(shin,m.edge,[s*42,43,-13],[s*42,L-67,-53],6,8,1.22);
  }
  pivot(shin,m,[0,26,0],13,85,m.brass,1);
  pivot(h,m,heel,34,98,m.under,2);
  pivot(shin,m,[0,L-17,-54],17,99,m.brass,1);
  const [guard,H]=linkage(h,'Outer shield',heel,knee);
  // The shield overhangs its upper bearing and leaves the piston exposed.
  slot(guard,m.edge,[[-3,9],[37,24],[62,118],[78,H-22],[54,H+77],[32,H+101],[11,H+96],[-15,H-39],[-19,55]],35,2.41);
  const side=[[-10,43],[24,43],[44,96],[65,H-11],[49,H+70],[23,H+88],[8,H+34],[-15,H-71]];
  for(const s of sides) {
    slot(guard,m.skin,side,12,2,s*25);
    slot(guard,m.under,[[1,66],[25,87],[51,H-13],[38,H+49],[30,H+52],[2,H-75]],3,1.4,s*32);
    slot(guard,m.edge,[[7,89],[23,97],[46,H-14],[36,H+32],[32,H+35],[7,H-79]],2,.83,s*34);
    shaft(guard,m.pin,[s*17,3,1],[s*17,63,3],7);
    bar(guard,m.under,[s*19,H+78,13],[s*19,H+91,40],7,6,.9);
  }
  pivot(h,m,knee,29,109,m.brass,1);
  pivot(h,m,elbow,53,99,m.bearing,2);
  const [thigh,T]=linkage(h,'Lift beam',elbow,knee);
  box(thigh,m.under,[0,T*.48,0],[74,T-12,52],4);
  for(const s of sides) {
    const x=s*44;
    slot(thigh,m.skin,[[-46,14],[-45,51],[-20,T-12],[12,T+13],[24,T-12],[42,61],[38,16]],10,2.1,x);
    slot(thigh,m.under,[[-31,58],[-10,T-16],[7,T-21],[27,57]],5,1.53,x+s*6);
    bar(thigh,m.edge,[x+s*9,77,9],[x+s*9,T-55,1],7,7,1.1);
  }
  for(const y of [72,T*.58,T-24])pivot(thigh,m,[0,y,0],16,105,m.brass,1);
  const jointPoint=(mount,p)=>V(...p).applyQuaternion(mount.quaternion).add(mount.position);
  const hinge=jointPoint(thigh,[0,T*.55,21]).toArray();
  const top=jointPoint(guard,[0,H*.44,-7]).toArray();
  pivot(guard,m,[0,H*.44,-7],19,91,m.brass,1);
  pivot(thigh,m,[0,T*.55,21],19,87,m.edge,0);
  for(const s of sides) {
    const x=s*31;
    strut(h,m,[x,hinge[1],hinge[2]],[x,top[1],top[2]],13,.34,m.brass);
    strut(h,m,[x,heel[1],heel[2]-45],[x,hinge[1],hinge[2]],12,.495,m.bearing);
    const mid=jointPoint(thigh,[x,T*.55,-12]).toArray();
    strut(h,m,[x,535-low,172],mid,11.5,.37,m.bearing);
    pivot(h,m,[x,535-low,177],17,34,m.under,1);
  }
  const [hip,N]=linkage(h,'Coxa',elbow,start);
  pivot(h,m,start,41,82,m.under,2);
  loft(hip,m.edge,[[0,48,48,0,0,.5],[29,54,48,0,0,.48],[N*.56,43,32,0,0,.52],[N-26,36,38,0,0,.42],[N,36,42,0,0,.39]],null,28);
  for(const s of sides)bar(hip,m.skin,[s*42,19,9],[s*32,N-16,11],12,21,1.81);
}

function abdomen(g,m) {
  const base=group(g,'Power unit');
  loft(base,m.edge,[[338,86],[346,112],[377,154],[397,160],[406,152],[417,117],[480,101],[531,112],[589,168]],null,56);
  for(const [y,r,thick] of [[346,110,3],[394,158,5],[419,119,6],[440,127,4],[486,123,5],[523,139,8]])ring(base,m.under,[0,y,0],r,thick);
  cylinder(base,m.under,[0,328,0],68,32);
  cylinder(base,m.bearing,[0,311,0],59,8);
  ring(base,m.black,[0,309,0],42,5);
  for(let i=0;i<16;i++) {
    const rack=group(base,'Cooling rib',[0,0,0],[0,i*tau/16,0]);
    const r=i%2===0?7:12;
    bar(rack,m.under,[0,418,117],[0,511,128],r*2,11,1.51);
    cylinder(rack,m.bearing,[0,469,113],r,107,'y',r,14);
    if(i%2)strut(rack,m,[0,423,130],[0,513,143],7,.4,m.brass);
    cylinder(rack,m.under,[0,378,149],5,6,'z',5,8);
  }
  for(const s of sides)for(const f of [0,1]){
    const support=group(base,'Suspension crossbeam',[0,500,0],[0,s*angle+f*Math.PI,0]);
    box(support,m.under,[0,18,147],[113,55,114],5.31);
    box(support,m.bearing,[0,-6,171],[80,44,62],7);
    for(const d of sides) {
      bar(support,m.edge,[d*38,-8,150],[d*42,63,202],22,53,2.3);
      hose(support,m.black,[[d*47,26,117],[d*71,-9,151],[d*69,-29,181],[d*46,-7,200]],6.2,7.6);
    }
  }
}
function shell(g,m) {
  const head=group(g,'Sensor hemisphere',[0,591,0]);
  const rim=([x,y,z],{a,j})=>{
    // Four scallops above the suspension and a deeper central mantle.
    const b=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));
    const hole=Math.exp(-((Math.cos(2*b)+.185)**2)/.23);
    const lip=bell(b,.181);
    return [x,y+(hole*64-lip*19)*clamp(1-j*.21),z];
  };
  const skirt=[[-59,236],[-54,246],[-22,251],[-9,254],[0,253],[13,248],[23,236]];
  loft(head,m.edge,skirt,rim,112);
  loft(head,m.under,skirt.slice(0,3).map(([y,r])=>[y-3,r-5]),rim,112);
  ring(head,m.under,[0,9,0],250,5);
  ring(head,m.skin,[0,15,0],251,3.6);
  const sections=Array.from({length:24},(_,i)=>{
    const a=i/23*1.544;
    return [16+249*Math.sin(a),253*Math.cos(a)];
  });
  const dome=loft(head,m.skin,sections,null,112);
  for(let k=0;k<8;k++) {
    const at=k*14;
    facing(head,m.under,dome,112,0,22,u=>at+(u-.5)*.19,1.37,2);
    facing(head,m.edge,dome,112,0,22,u=>at+.162+(u-.5)*.08,1.35,2);
    for(let j=0;j<2;j++) {
      const pin=group(head,'Quarter-turn catch',[0,0,0],[0,(k+.055+j*.89)*Math.PI/4,0]);
      cylinder(pin,m.under,[0,34,252],4,4,'z',4,8);
      cylinder(pin,m.pin,[0,34,254],2.4,2,'z',2.4,10);
    }
  }
  for(const s of sides) {
    const scan=group(head,'Photoreceptor swivel',[0,0,0],[0,s*.474,0]);
    const eye=group(scan,'Large photoreceptor',[0,111,215],[-.242,0,0]);
    axial(eye,m.edge,[[-59,86],[-11,87],[-7,80],[0,78],[14,77],[24,72],[33,66]],44);
    ring(eye,m.under,[0,0,8],78,3,'z');
    ring(eye,m.skin,[0,0,25],69,4.31,'z');
    ring(eye,m.brass,[0,0,32],62,2.32,'z');
    cylinder(eye,m.under,[0,0,29],61,11,'z');
    ellipsoid(eye,m.oxblood,[0,0,29],[58,58,24],undefined,36);
    ring(eye,m.bearing,[0,0,50],26,1.45,'z');
    ellipsoid(eye,m.crimson,[0,0,50],[23,23,6]);
    ellipsoid(eye,m.reflection,[10,9,54],[7,7,3],undefined,18);
    for(let i=0;i<10;i++) {
      const a=i*tau/10;
      cylinder(eye,m.under,[Math.sin(a)*72,Math.cos(a)*72,25],3.85,5,'z',3.85,8);
    }
    const light=port(head,m,[s*18,111,236],14,m.hot,'z',m.under);
    ellipsoid(light,m.hot,[0,0,3],[8,8,6.91],undefined,22);
    const side=group(head,'Lateral intake',[0,0,0],[0,s*1.71,0]);
    vent(side,m,[0,52,249],78,41,6,[-.145,0,0],m.bearing);
    for(let j=0;j<3;j++)box(head,m.brass,[s*58,-26+j*13,244],[37,6,7],1.33,[0,.255*s,0]);
  }
  const rear=group(head,'Battery hatch',[0,0,0],[0,Math.PI,0]);
  box(rear,m.under,[0,61,241],[99,82,13],4,[-.199,0,0]);
  vent(rear,m,[0,64,249],85,68,9,[-.199,0,0],m.edge);
  cylinder(head,m.edge,[0,266,0],24,13);
  mast(head,m,[0,271,0],217,2.76,m.edge,[-.127,0,0]);
  return head;
}

function laser(g,m,raised) {
  const gun=group(g,'Chin laser',[0,582,242],[raised?-.226:-.041,0,0]);
  ellipsoid(gun,m.under,[0,0,-5],[63,63,58]);
  axial(gun,m.edge,[[-16,51],[36,51],[52,47],[73,41],[101,38],[128,24]],40);
  for(const [z,r,t] of [[31,53,5],[56,46,3],[85,42,4],[111,33,3]])ring(gun,m.under,[0,0,z],r,t,'z');
  barrel(gun,m,[0,0,115],304,17,m.bearing,1.05);
  for(const i of [140,164,354,370])cylinder(gun,m.gun,[0,0,i],21,9,'z');
  bar(gun,m.edge,[0,-14,108],[0,-14,314],16,11,2,[0,1,0]);
  for(const d of sides)box(gun,m.black,[d*17,0,345],[8,16,72],1.24);
  return gun;
}

export function dwarf(g,m,c) {
  tooling(m,0x97928a,0x726960,0x4b433e,.53);
  m.oxblood=metal('Ruby sensor optics',0x360905,.275,.45,.073,0x140100);
  m.crimson=metal('Red iris optics',0x7a2119,.322,.42,.086,0x4a0601);
  m.reflection=metal('Sensor filament',0xc95533,.184,.46,.067,0x82240c);
  const down=c.posture==='lowered';
  const frame=group(g,'Dome platform',[0,down?-88:0,0]);
  abdomen(frame,m);
  const head=shell(frame,m);
  const weapon=laser(frame,m,c.weapon==='elevated');
  let i=0;
  for(const d of [0,Math.PI])for(const s of sides)leg(g,m,i++,d+s*angle,down);
  return {head,weapon};
}

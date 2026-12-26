// Aircrew and support helmets. The AOTC face is retained underneath
// the different outer shells of the pilot, gunner, driver and sonic kit.
import {pressureHelmet} from './pressureHelmet.js';
import {V,box,cylinder,ring,tube,hose,loft,group,sides,tau,surface,patch,panel,mix,clamp,insetScrew} from './geometry.js';

function outerCrown(g,m,kind) {
  const gun=kind==='gunner',spec=kind==='spec',driver=kind==='driver';
  const pilot=kind==='pilot';
  const surfaceMat=gun?m.edging:m.shell;
  const dome=(a,t,h)=>{
    const s=Math.sin(a), c=Math.cos(a),b=t*Math.PI*.498,w=69+h,d=81+h;
    const rise=c<0&&driver?17*Math.abs(c):0;
    return [s*Math.cos(b)*w,119+Math.sin(b)*(74+h)+rise*Math.cos(b)**2,c*Math.cos(b)*d-1];
  };
  surface(g,gun?m.gasket:m.inlay,96,22,(u,v)=>dome(u*tau,v,0),{wrap:true,caps:true});
  const sections=gun?[0,.42,.98,1.46,2.04,Math.PI]:spec?[0,.3,.98,1.96,2.68,Math.PI]:
    [0,.22,.84,2.22,2.92,Math.PI];
  for(const s of sides) {
    const h=group(g,'Outer dome panel');h.scale.x=s;
    for(let i=0;i<sections.length-1;i++){
      const a=sections[i],b=sections[i+1],gap=gun?.026:.006;
      // The flight accent is wide at the visor, then narrows as it
      // climbs. Follow the actual crown instead of a flat decal.
      const sector=(u,v,x)=>{
        const seam=pilot?.43*Math.pow(1-v,4):0;
        const left=a+(a?gap:0)+(i===1?seam:0);
        const right=b-gap+(i===0?seam:0);
        return dome(mix(left,right,u),.009+.976*v,x);
      };
      const mat=spec&&i===0?m.edging:pilot&&(i===0||i===4)?m.stripe:surfaceMat;
      surface(h,mat,14,21,(u,v)=>sector(u,v,3.3));
      for(const t of [0,1]) {
        surface(h,mat,14,2,(u,v)=>sector(u,t,3.3*v));
        if(!t&&!a)continue;
        surface(h,mat,2,20,(u,v)=>sector(t,v,u*3.3));
      }
    }
    // Side helmets carry a raised arch concentric with the comlink.
    const p=group(h,'Armored ear',[68,100,-4],[0,Math.PI/2,0]);
    if(spec) {
      // Acoustic damping cup. The broad flats run across the top and
      // bottom. Its two side points continue the break under the visor.
      p.name='Sonic cup';
      p.position.set(64,98,-4);
      p.rotation.z=-.071;
      const hex=[[-49,0],[-26,43],[23,43],[49,0],[27,-44],[-25,-44]];
      const scaled=(r)=>hex.map(([x,y])=>[x*r,y*r]);
      panel(p,m.gasket,scaled(1.02),11,1.5,[0,0,-3]);
      panel(p,m.edging,hex,9,1.6,[0,0,3.5]);
      panel(p,m.inlay,scaled(.83),3,1.33,[0,0,9.5]);
      panel(p,m.armor,scaled(.768),4,2.3,[0,0,11.5]);
      for(const x of [-23,23])insetScrew(p,m,[x,0,15.77],'z',1.62);
      for(let j=0;j<4;j++) {
        const a=1.084+j*.176;
        const slot=group(h,'Sonic vent');
        // Cut the slot in dome coordinates so both ends follow the crown.
        const vent=(u,v,d,span=1)=>{
          const t=(2*v-1)*span;
          const half=Math.sqrt(1-clamp((Math.abs(t/span)-.6)/.4)**2*.987);
          return dome(a+.031*t+(2*u-1)*.062*half*span,.314+.014*j+t*.09,d);
        };
        surface(slot,m.inlay,8,22,(u,v)=>vent(u,v,3.72));
        surface(slot,m.recess,8,22,(u,v)=>vent(u,v,4.02,.78));
        surface(slot,m.gun,2,18,(u,v)=>vent(.12*u+.18,v,4.19,.76));
      }
      continue;
    }
    if(pilot||driver) {
      const cheek=[[-29,-67],[8,-49],[16,-4],[17,11],[12,28],[1,35],[-14,33],[-24,23],[-29,11]];
      panel(p,m.shell,cheek,12,1.85);
      panel(p,m.edging,[[-22,-57],[2,-45],[10,-3],[12,20],[-18,22]],4,1.2,[0,0,6]);
      panel(p,m.gasket,[[-19,-50],[-4,-43],[3,-11],[-17,-6]],3,1.1,[0,0,8]);
      panel(p,m.graphite,[[-16,-46],[-7,-41],[-1,-15],[-14,-12]],2,.6,[0,0,9.7]);
      cylinder(p,m.inlay,[-5,11,6],21,8,'z',19.5);
      cylinder(p,m.armor,[-5,11,11],17.8,5,'z');
      cylinder(p,m.gun,[-5,11,14.5],12.8,5,'z');
      cylinder(p,driver?m.edging:m.recess,[-5,11,17.4],9.7,3,'z');
      ring(p,m.graphite,[-5,11,19],8.1,1,'z',26);
      insetScrew(p,m,[-16,-2,13.6],'z',1.4);
      insetScrew(p,m,[-4,-4,13.6],'z',1.4);
      tube(h,m.edging,[[72,37,25],[55,27,51],[40,21,72],[28,16,85],[13,12,97],[0,12,99]],3.2);
      continue;
    }
    panel(p,m.armor,[[-39,-71],[7,-54],[25,-32],[27,7],[22,25],[11,34],[-10,35],[-30,23],[-37,0]],13,2.5);
    cylinder(p,gun?m.graphite:m.edging,[0,6,1.6],33.7,13,'z',32.3);
    cylinder(p,m.armor,[0,6,7.9],29.9,7,'z');
    panel(p,m.armor,[[-17,-51],[14,-49],[18,7],[10,18],[-9,18],[-17,7]],5,2,[0,0,11.4]);
    cylinder(p,m.inlay,[0,6,15],16.2,4.2,'z');
    cylinder(p,m.shell,[0,6,18],14.1,3,'z');
    for(let i=-1;i<=1;i++) insetScrew(p,m,[i*16,29-Math.abs(i)*7,12],'z',3.6);
    for(let i=0;i<4;i++){
      const slot=group(h,'Relief slot',[68.5,46,26-i*6],[0,1.34,0]);
      box(slot,m.graphite,[0,0,0],[2.43,10.2,5],.52,[0,0,-.21]);
    }
  }
  if(spec) {
    g.scale.x=.92;
    const key=group(g,'Forehead key',[0,132,84],[-.194,0,0]);
    const outline=[[-18,-7],[-9,21],[9,21],[18,-7],[12,-18],[-12,-18]];
    panel(key,m.inlay,outline,8,1.45);
    panel(key,m.shell,outline.map(([x,y])=>[x*.891,y*.89]),4,1.27,[0,0,4.43]);
    for(const x of [-8,8])insetScrew(key,m,[x,-8,7.49],'z',1.6);
    return;
  }
  if(gun) {
    const guard=group(g,'Brow shield');
    const band=(a,y,d)=>[(73+d)*Math.sin(a),y-4*Math.sin(a)**2,(84+d)*Math.cos(a)];
    surface(guard,m.graphite,64,4,(u,v)=>band((u-.5)*2.94,116+15*v,6));
    surface(guard,m.gun,64,3,(u,v)=>band((u-.5)*2.94,116,6*v));
    for(const s of sides) {
      const rim=group(guard,'Blast rim');rim.scale.x=s;
      const edge=t=>135+14*Math.exp(-((t/.163)**2))-7*t;
      surface(rim,m.edging,42,5,(u,v)=>band(u*1.49,mix(122,edge(u),v),7.8-3.3*v));
      surface(rim,m.inlay,42,2,(u,v)=>band(u*1.49,122,7.8*v));
      surface(rim,m.edging,42,4,(u,v)=>band(u*1.49,edge(u),mix(4.5,-7,v)));
      for(const a of [.36,.46]) {
        const st=group(rim,'Fastener',band(a,125,7.6),[.24,a,0]);
        insetScrew(st,m,[0,0,0],'z',1.6);
      }
    }
    const skirt=(a,t,d=0)=>{
      const r=74+t*12+d;
      return [r*Math.sin(a),120-t*(98-14*Math.sin(a)**2),-1+(r+11)*Math.cos(a)];
    };
    surface(g,m.gasket,72,16,(u,v)=>skirt(1.89+u*2.503,v));
    for(const [a,b] of [[0,.68],[.72,1]]) {
      surface(g,m.edging,76,14,(u,v)=>skirt(1.89+u*2.503,mix(a,b,v),3.7));
      for(const t of [a,b]) surface(g,m.edging,76,2,(u,v)=>skirt(1.89+u*2.503,t,v*3.7));
    }
    const socket=group(g,'Rear socket',[0,82,-95],[.07,Math.PI,0]);
    box(socket,m.edging,[0,-12,0],[25,20,8],2);
    cylinder(socket,m.armor,[0,8,2],15.6,9,'z',15.6,8);
  } else {
    for(const s of sides) {
      const port=group(g,'Rebreather port',[s*26,106,-68],[-.29,s*-.36,0]);
      cylinder(port,m.moulding,[0,0,-2],12.3,23,'z');
      cylinder(port,driver?m.edging:m.stripe,[0,0,-13],12.5,8,'z');
      cylinder(port,m.graphite,[0,0,-21],9.3,8,'z');
    }
  }
  if(driver) {
    const cover=group(g,'Extended driver cowl',[0,0,0]);
    for(const s of sides){
      const h=group(cover,'Hose hood'); h.scale.x=s;
      patch(h,m.shell,[
        [[0,116,-111],[33,116,-104],[55,114,-80],[64,113,-51],[69,115,-22]],
        [[0,130,-99],[31,131,-90],[53,130,-70],[64,129,-44],[72,129,-21]],
        [[0,153,-71],[25,152,-70],[47,152,-56],[57,151,-43],[65,150,-19]]
      ],.84,6);
      tube(h,m.edging,[[0,116,-111],[33,116,-104],[55,114,-80],[64,113,-51]],1.87);
    }
  }
  if(pilot||driver){
    g.scale.x=.89;
    panel(g,m.edging,[[-36,140],[-19,168],[0,185],[28,170],[54,151],[62,148],[70,142],[71,136],[51,136],[32,146],[-15,150]],10,1.6,[0,0,0],[0,-Math.PI/2,0]);
  }
}



function arcPilot(g,m) {
  g.scale.x=.875;
  loft(g,m.armor,[[115,66,83],[121,67,83],[136,66,81],[149,62.5,75],[157,57,69],[166,51.5,61],[175,43,51],[182,32,39],[187,19,25],[190,8,11],[190.5,.4,.65]],null,88);
  loft(g,m.gasket,[[43,61,65],[85,65,74],[119,66,80]]);
  loft(g,m.armor,[[9,48,55],[14,61,73],[22,68,80],[39,73,84],[58,72,80],[75,71,79],[113,66,78]],
    ([x,y,z],{c,j})=>[x,y,z-26*clamp(c)*clamp((j-3)/3)],84);
  const ridge=[[-82,53],[-84,107],[-77,146],[-66,168],[-56,177],[-38,187],[-12,194],[12,194],
    [41,186],[58,174],[70,159],[82,138],[82,128],[72,128],[46,165],[-3,182],[-42,159],[-68,120],[-66,53]];
  panel(g,m.shell,ridge,24,1.52,[0,0,0],[0,-Math.PI/2,0]);
  panel(g,m.gun,[[24,192],[51,181],[64,172],[53,171],[25,185]],9,.86,[0,1,0],[0,-Math.PI/2,0]);
  for(const s of sides) {
    const h=group(g,'ARC flight helmet');h.scale.x=s;
    const ear=group(h,'Pilot headset',[66,106,-5],[0,Math.PI/2,0]);
    cylinder(ear,m.edging,[0,0,0],49,14,'z');
    ear.scale.z=.91;
    cylinder(ear,m.gasket,[0,0,7],42,4,'z');
    cylinder(ear,m.armor,[0,0,12],41,10,'z',37);
    cylinder(ear,m.shell,[0,0,17],34,7,'z',31);
    ring(ear,m.moulding,[0,0,17.7],33,1.41,'z');
    tube(ear,m.inlay,[[-31,0,20.9],[0,0,20.9],[31,0,20.9]],.76);
    for(const x of [-36,36])insetScrew(ear,m,[x,0,17],'z',1.92);
    for(let i=0;i<3;i++) {
      const a=-.42+.415*i;
      const tip=group(h,'Pressure notch',[57,145-6*Math.abs(i-1),a*49-9],[-a,1.1,-.37]);
      panel(tip,m.moulding,[[-5,4],[0,-4],[5,4]],2,.6);
    }
    const top=[[0,117,90],[17,117,88],[33,117,84],[47,117,77],[58,117,62],[64,117,44],[64.5,117,35]];
    const aperture=[[0,78,107],[14,76,106],[27,73,103],[41,76,96],[52,82,82],[60,88,65],[63,93,53]];
    patch(h,m.tinted,[aperture,top],.9,7).name='Amber visor';
    tube(h,m.gasket,top,3.13);
    tube(h,m.gasket,aperture,2.28);
    patch(h,m.shell,[top,top.map(([x,y,z])=>[x,y+13,z-8])],.88,6);
    patch(h,m.gasket,[
      [[0,42,105],[16,40,101],[22,46,99],[23,59,93],[42,72,78],[55,78,57],[62,84,34]],
      aperture
    ],.41,6);
    const chin=[
      [[0,28,94],[8,28,93],[16,28,93],[21,20,92],[32,13,93],[49,11,80],[59,16,64],[65,21,40],[69,23,20]],
      [[0,41,106],[8,41,105],[16,40,104],[25,33,105],[39,33,104],[51,32,96],[63,35,80],[70,38,45],[73,39,20]],
      [[0,49,106],[7,49,106],[16,49,104],[24,44,104],[38,47,105],[54,50,97],[65,50,80],[71,52,45],[73,54,20]],
      [[0,51,100],[9,52,101],[17,50,101],[24,51,100],[33,68,99],[55,78,82],[59,83,67],[66,68,42],[71,61,21]]
    ];
    patch(h,m.armor,chin,.78,6);
    patch(h,m.inlay,[chin[0],chin[0].map(([x,y,z])=>[x*.72,12,z*.58])],.61,5);
    for(let i=0;i<5;i++)box(h,m.gasket,[45,53+i*3.67,102-i*1.03],[14,1.71,2],.57,[0,.43,0]);
    const f=group(h,'Flight hose socket',[44,26,96],[.48,.37,0]);
    cylinder(f,m.armor,[0,0,-6],17.3,21,'z');
    cylinder(f,m.gasket,[0,0,4],14.7,7,'z');
    cylinder(f,m.recess,[0,0,7],12,4,'z');
    cylinder(f,m.gun,[0,0,9],9,3,'z');
  }
  const grill=group(g,'Intake grille',[0,22,98]);
  const outline=[[-27,-6],[-17,11],[-9,15],[9,15],[17,11],[27,-6],[22,-12],[9,-16],[-9,-16],[-22,-12]];
  panel(grill,m.shell,outline,17,2.6,[0,0,3]);
  panel(grill,m.recess,outline.map(([x,y])=>[x*.92,y*.86]),3.5,.94,[0,0,13.8]);
  for(let i=-5;i<=5;i++)box(grill,m.gun,[3.95*i,-.72*Math.abs(i),16],[1.69,24-.58*i*i,3],.66);
  cylinder(g,m.edging,[0,53,-82],17,7,'z');
  box(g,m.moulding,[0,53,-86],[29,1.62,1.56],.52);
}

export function flightHelmet(g,m,type) {
  if(type==='flight')arcPilot(g,m);
  else if(type==='stealth'||type==='closed')pressureHelmet(g,m,type==='stealth');
  else outerCrown(g,m,type);
}

function earlyController(boxUnit,m) {
  box(boxUnit,m.edging,[0,0,-6],[113,56,43],3.84).name='Control housing';
  box(boxUnit,m.inlay,[0,1,15],[105,48,3.7],1.24);
  box(boxUnit,m.shell,[-34,1,17],[31,40,2.65],.82);
  box(boxUnit,m.shell,[19,1,17],[60,42,2.65],.84);
  box(boxUnit,m.edging,[-14,0,19],[9,56,9],1.47);
  box(boxUnit,m.gun,[-14,0,24],[2.7,47,1.1],.38);
  cylinder(boxUnit,m.moulding,[-34,10,19],8.82,5,'z');
  insetScrew(boxUnit,m,[-34,10,22],'z',6.5);
  box(boxUnit,m.gun,[-24,-7,20],[6,11,6],1.31);
  for(let j=0;j<2;j++)tube(boxUnit,m.gasket,[[-23-j*3,-8,22],[-23-j*3,-15+j*4,24],
    [-34,-16+j*3,24],[-42,-16+j*3,23],[-42,-16+j*3,19]],.97);
  box(boxUnit,m.stock,[19,10,19],[51,17,3],1.52);
  box(boxUnit,m.lens,[19,10,21],[46,14,2],.63);
  for(let i=0;i<2;i++)for(let j=0;j<4;j++) {
    if(i===0&&j===2)continue;
    box(boxUnit,i&&j===1?m.light:m.inlay,[1+j*11.8,7+i*6.2,22.27],[5.2,2.4,1],.27);
  }
  for(let i=0;i<2;i++)box(boxUnit,m.graphite,[2+13*i,-10,21],[11,16,5],1.22);
  for(let i=0;i<3;i++)box(boxUnit,i?m.moulding:m.red,[29+5*i,-10,20],[3.8,10,5],.74);
  cylinder(boxUnit,m.shell,[0,-26,4],9,109,'x');
  for(const j of [-44,-17,21,39])cylinder(boxUnit,m.inlay,[j,-26,4],9.42,2,'x');
}

function flightController(unit,m) {
  box(unit,m.edging,[0,0,-2],[130,53,46],4.2).name='Panel body';
  box(unit,m.inlay,[0,0,21],[123,47,3],1.6);
  for(const s of sides) {
    box(unit,m.armor,[30*s,1,24],[58,41,6],2.34);
    for(const y of [-16,17])insetScrew(unit,m,[s*54,y,27],'z',1.5);
  }
  for(let j=0;j<3;j++) {
    box(unit,m.gun,[-30,11-10*j,27],[51,7.7,3],.84);
    box(unit,j?m.red:m.aqua,[-30,11-10*j,29],[48,5,2],.92);
  }
  for(let j=0;j<4;j++) {
    const x=10+13*j;
    cylinder(unit,m.moulding,[x,3,28],5.4,3,'z');
    cylinder(unit,m.red,[x,3,30],4.2,2,'z');
    box(unit,m.graphite,[x,-9,27],[6,2,2],.64);
  }
  cylinder(unit,m.armor,[0,-34,6],13.2,118,'x');
  for(let j=-2;j<=2;j++)cylinder(unit,m.inlay,[j*26,-34,6],13.7,2,'x');
  for(const s of sides) {
    box(unit,m.edging,[s*42,-25,12],[12,15,16],2.4);
    cylinder(unit,m.gun,[s*64,0,0],13,19,'x');
    cylinder(unit,m.moulding,[s*73,0,0],13.4,6,'x');
  }
}

export function pilotSupport(root,m,type,head) {
  const early=type==='pilot'||type==='driver';
  const stealth=type==='stealth';
  const y=early?831:type==='flight'?754:stealth?884:827;
  const boxUnit=group(root,'Oxygen control unit',[0,y,stealth?113:129],[-.147,0,0]);
  if(early)boxUnit.scale.set(.89,.91,.95);
  if(stealth) {
    boxUnit.scale.set(.831,.87,1);
    box(boxUnit,m.edging,[0,0,-1],[81,42,28],4.5).name='Indicator mount';
    box(boxUnit,m.gasket,[0,0,13],[74,35,5],1.6);
    box(boxUnit,m.lens,[0,0,16],[67,29,3],2.51);
    cylinder(boxUnit,m.graphite,[-22,0,18],7.4,4,'z');
    cylinder(boxUnit,m.light,[-22,0,20],5.9,2,'z');
    for(let i=0;i<3;i++)box(boxUnit,i<2?m.shell:m.aqua,[-4+i*12,0,18],[7,18,2],.89);
    cylinder(boxUnit,m.gun,[-39,0,4],10.6,17,'x');
  } else if(type==='flight')flightController(boxUnit,m);
  else earlyController(boxUnit,m);
  // Resolve the ends from the actual sockets. The static helmet turns a
  // little towards the camera, while the skeletal mesh faces forward.
  const at=(part,x,y,z)=>root.worldToLocal(part.localToWorld(V(x,y,z))).toArray();
  const ports=[];
  head.traverse(o=>{
    if(['Rebreather port','Center hose coupling','Flight hose socket','Front hose coupling'].includes(o.name))ports.push(o);
  });
  const connect=(knots,radius,pitch)=>{
    const lead=hose(root,m.gasket,knots,radius,pitch,14);
    lead.name='Breathing hose';
  };
  if(stealth) {
    const socket=ports[0];
    connect([at(boxUnit,-46,0,4),[-50,885,116],[-52,899,122],[-38,916,131],
      at(socket,-9,-30,25),at(socket,0,-6,20),at(socket,0,0,5)],9.1,4.73);
    return;
  }
  for(const s of sides) {
    const socket=ports.find(p=>s*at(p,0,0,0)[0]>0);
    if(type==='flight') {
      const bend=at(socket,0,0,38);
      connect([at(boxUnit,s*73,0,0),at(boxUnit,s*94,1,0),
        [s*118,779,116],[s*113,821,107],
        [s*93,863,113],bend,at(socket,0,0,21),at(socket,0,0,6)],11.8,6.33);
      continue;
    }
    cylinder(boxUnit,m.gasket,[s*57,-8,1],10,17,'x');
    cylinder(boxUnit,m.gun,[s*65,-8,1],9.01,4,'x');
    const from=at(boxUnit,s*64,-8,1);
    if(type==='closed') {
      connect([from,at(boxUnit,s*80,-8,1),[s*90,835,129],[s*82,880,118],
        at(socket,0,-14,42),at(socket,0,0,24),at(socket,0,0,3)],6.8,4.66);
    } else {
      // A custom non-pilot helmet has no fittings. Fall back to a
      // matched pair on the nape in the current helmet's local frame.
      const tip=(d,y=0)=>socket?at(socket,0,y,-d):at(head,32*s,89+y,-53-d);
      connect([from,at(boxUnit,s*79,-8,1),[s*84,839,118],[s*86,876,96],
        [s*85,913,58],[s*85,935,14],[s*76,931,-43],[s*60,913,-88],
        [s*44,923,-111],tip(50,-32),tip(45,-10),tip(34),tip(20)],7.55,4.87);
    }
  }
}

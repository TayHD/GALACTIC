import {box,cylinder,ellipsoid,group,loft,mix,ring,sides,surface,tau,tube,V} from '../model/geometry.js';
import {axial,bar} from '../machines/hardware.js';
import {chine} from './chassis.js';
import {hmpAngles} from './hmpJoints.js';
import {chin,jaw} from './hmpProw.js';
import {ballWear,bellyWear,dishWear,fanWear,noseWear,shieldWear} from './hmpPaint.js';

// Smooth HMP hull: one clean dish, flat below, with a long wedge of a nose
// that runs up onto it. Joints, guns and stores keep their places.
const pow=(n,e)=>Math.sign(n)*Math.abs(n)**e;
const R=750,notch=96,well={half:122,from:560};
// Height of the skin over its distance from the hub.
const section=[[180,112],[196,121],[250,128],[330,133],[400,132],[480,124],[560,108],[640,83],[700,56],[735,32],[R,14]];
/** Height of the deck over the flat belly, at a distance from the hub. */
export const H=r=>{
  const j=Math.max(1,Math.min(section.length-1,section.findIndex(p=>p[0]>=r))),at=i=>section[Math.max(0,Math.min(section.length-1,i))];
  const [a,b,c,d]=[at(j-2),at(j-1),at(j),at(j+1)],t=(r-b[0])/(c[0]-b[0]),w=c[0]-b[0];
  const m0=(c[1]-a[1])/(c[0]-a[0]||1),m1=(d[1]-b[1])/(d[0]-b[0]||1);
  return (1+2*t)*(1-t)**2*b[1]+t*(1-t)**2*w*m0+t*t*(3-2*t)*c[1]+t*t*(t-1)*w*m1;
};
const onTop=(x,z,d=0)=>[x,H(Math.min(R,Math.max(180,Math.hypot(x,z))))+d,z];

// Patches of the dish share its true normals, so their joins stay invisible.
function dish(g,mat,nu,nv,fn,o={},lift=0) {
  const at=[],mesh=surface(g,mat,nu,nv,(u,v)=>{const p=fn(u,v);at.push(p);return onTop(...p,lift);},o),n=mesh.geometry.attributes.normal;
  at.forEach(([x,z],i)=>{const r=Math.hypot(x,z),k=(H(Math.min(R,r+1))-H(Math.max(180,r-1)))/2,q=V(-k*x/r,1,-k*z/r).normalize();n.setXYZ(i,q.x,q.y,q.z);});
  return mesh;
}
const polar=(r,a)=>[r*Math.sin(a),r*Math.cos(a)];
// The bow is cut straight across at FRONT, where the nose comes through.
const front=604,corner=Math.acos(front/R);
const reach=a=>a<corner?front/Math.cos(a):R;
const bow=r=>Math.asin(notch/r),gap=r=>Math.asin(well.half/r);

function shell(g,m,s,fine) {
  const h=group(g,s<0?'Right shell':'Left shell');h.scale.x=s;
  const mid=430,n=fine?1:.6,N=k=>Math.max(3,Math.round(k*n));
  // The bow slot starts at 330. The well for the side mount is cut from the rim.
  const parts=[
    [N(6),N(30),(u,v)=>polar(mix(330,mid,u),mix(bow(mix(330,mid,u)),Math.PI,v))],
    [N(14),N(22),(u,v)=>{
      let r=mix(mid,R,u),a=0;
      for(let i=0;i<6;i++){a=mix(bow(r),Math.PI/2-gap(r),v);r=mix(mid,reach(a),u);}
      return polar(r,a);
    }],
    [N(14),N(24),(u,v)=>{const r=mix(mid,R,u);return polar(r,mix(Math.PI/2+gap(r),Math.PI,v));}],
    [N(6),4,(u,v)=>{const z=mix(well.half,-well.half,v);return [mix(Math.sqrt(mid*mid-z*z),well.from,u),z];}]
  ];
  for(const [nu,nv,fn] of parts) {
    dish(h,m.skin,nu,nv,fn);
    surface(h,m.belly,nu,nv,(u,v)=>{const [x,z]=fn(u,v);return [x*.985,0,z*.985];},{reverse:true});
  }
  // Far away the joints between patches may open. Paint shows there, not a hole.
  if(!fine)dish(h,m.skin,3,20,(u,v)=>{const r=mix(345,548,u);return polar(r,mix(bow(Math.max(330,r))+.05,Math.PI,v));},{},-3);
  // Rolled rim with a thin dark step below it.
  const rims=[[corner-.004,Math.PI/2-gap(R)],[Math.PI/2+gap(R),Math.PI]];
  const roll=[[R,14],[R+3,8],[R+2,2],[R-4,-4],[R-14,-5],[R-20,0]];
  for(const [a,b] of rims)surface(h,m.skin,N(30),roll.length-1,(u,v,i,j)=>{const [r,y]=roll[j],[x,z]=polar(r,mix(a,b,u));return [x,y,z];},{reverse:true});
  // Cut faces of the slot and the well.
  const wall=(k,fn,rev)=>surface(h,m.under,k,1,(u,v)=>{const [x,z]=fn(u);return v?onTop(x,z):[x,0,z];},{reverse:rev});
  const inner=Math.sqrt(330**2-notch**2);
  wall(10,u=>[notch,mix(inner,front,u)],false);
  const side=Math.sqrt(R*R-front*front);
  surface(h,m.skin,14,1,(u,v)=>{const x=mix(notch,side,u);return v?onTop(x,front):[x,-4,front];});
  surface(h,m.black,8,1,(u,v)=>{const x=mix(notch+22,side-150,u),t=H(Math.hypot(x,front));return [x,mix(12,t-20,v),front+1];});
  for(const y of [0,1])tube(h,m.skin,[...Array(9)].map((_,i)=>{const x=mix(notch,side,i/8);return y?onTop(x,front,-1):[x,-1,front];}),4,false,6,1);
  wall(8,u=>[mix(well.from,Math.sqrt(R*R-well.half**2),u),well.half],true);
  wall(8,u=>[mix(well.from,Math.sqrt(R*R-well.half**2),u),-well.half],false);
  wall(4,u=>[well.from,mix(-well.half,well.half,u)],true);
  // A bead frames the well on the skin.
  const edge=Math.sqrt(R*R-(well.half+9)**2)-4;
  tube(h,m.skin,[[edge,well.half+9],[well.from-9,well.half+9],[well.from-9,-well.half-9],[edge,-well.half-9]].flatMap(([x,z],i,all)=>{
    if(!i)return [onTop(x,z,1)];
    const [a,b]=all[i-1];return [1,2,3,4].map(t=>onTop(mix(a,x,t/4),mix(b,z,t/4),1));
  }),4,false,6,1);
  // Teardrop sensor on the leading rim.
  const eye=group(h,'Forward sensor',[333,27,652],[.12,.11,0]);
  axial(eye,m.skin,[[-150,1,1],[-126,8,8],[-70,19,19],[-10,25,25],[24,24,24],[40,19,19],[42,14,14]],20);
  cylinder(eye,m.black,[0,0,42],14,4,'z',14,18);
  dishWear(h,m,{dish,onTop,polar,well,R,corner,gap},s,fine);
  if(!fine)return h;
  // Long seams: one ring, stepped once, and four radial joints.
  const seam=pts=>tube(h,m.groove,pts.map(([x,z])=>onTop(x,z,.4)),1.3,false,5,1);
  const arc=(r,a,b,k)=>[...Array(k+1)].map((_,i)=>polar(r,mix(a,b,i/k)));
  const spoke=(a,r0,r1)=>[...Array(7)].map((_,i)=>polar(mix(r0,r1,i/6),a));
  seam(arc(545,.19,.78,14));seam(spoke(.78,545,610));seam(arc(610,.78,1.32,12));
  seam(arc(610,1.82,2.45,14));seam(spoke(2.45,545,610));seam(arc(545,2.45,Math.PI,14));
  for(const a of [.5,1.06,2.08,2.72])seam(spoke(a,352,a<1||a>2.45?545:610));
  for(const a of [.36,.92,2.2,2.9])seam(spoke(a,a<.78||a>2.45?545:610,742));
  seam(arc(340,.3,Math.PI,40));
  // A dark slot with a line of light along the stern.
  const slot=(mat,r0,r1,lift)=>dish(h,mat,1,18,(u,v)=>polar(mix(r0,r1,u),mix(2.42,3.02,v)),{},lift);
  slot(m.black,716,738,.8);slot(m.exhaust,723,731,1.6);
  return h;
}

// Fan well, its cross and the rotor under it.
function crown(g,m,fine) {
  const deck=group(g,'Dorsal socket'),n=fine?64:40;
  surface(deck,m.charcoal,n,6,(u,v)=>onTop(...polar(mix(200,330,v),u*tau)),{wrap:true,reverse:true});
  ring(group(deck,'Duct lip'),m.skin,[0,126,0],187,11,'y',n);
  ring(deck,m.edge,[0,137,0],184,3,'y',n);
  fanWear(deck,m,(r,a)=>onTop(...polar(r,a)),fine);
  const duct=group(deck,'Lift duct');
  loft(duct,m.black,[[116,182],[70,176],[60,176]],null,n,[false,false]);
  cylinder(duct,m.black,[0,60,0],176,4,'y',176,n);
  const rotor=group(group(duct,'Impeller',[0,124,0]),'Rotor',[0,-24,0]);
  cylinder(rotor,m.gun,[0,0,0],46,8,'y',46,28);
  const blades=fine?26:14;
  for(let i=0;i<blades;i++) {
    const a=tau*i/blades;
    surface(rotor,m.gun,3,1,(u,v)=>{const r=40+129*u,b=a+.3*u+v*.2;return [r*Math.sin(b),6*v-3-3*u,r*Math.cos(b)];});
  }
  for(let i=0;i<4;i++)box(group(duct,'Radial brace',[0,0,0],[0,i*Math.PI/2,0]),m.skin,[0,117,116],[30,11,146],3);
  loft(duct,m.skin,[[108,60],[114,66],[122,64],[127,50],[130,26],[131,2]],null,36,[true,true]);
}

function underside(g,m,c,fine) {
  const keel=group(g,'Ventral service bay');
  cylinder(keel,m.under,[0,-1,0],345,4,'y',345,56);
  bellyWear(keel,m,{polar,well,R,gap,front},c,fine);
  cylinder(keel,m.under,[0,-9,0],196,18,'y',210,48);
  cylinder(keel,m.black,[0,-19,0],150,4,'y',150,40);
  ring(keel,m.edge,[0,-19,0],168,4,'y',48);
  for(const s of sides) {
    // Pylon roots reach the flat belly, and so do the transit rails.
    box(keel,m.edge,[s*466,-14,267],[190,34,130],8);
    if(c.bay&&c.bay!=='none')for(const z of [-405,101])box(keel,m.edge,[s*167,-40,z],[46,86,62],6);
  }
}

// A rounded body along Z: [z, half width, bottom, top].
function body(g,mat,rows,e,nu) {
  return surface(g,mat,nu,rows.length-1,(u,v,i,j)=>{
    const [z,w,b,t]=rows[rows.length-1-j],q=u*tau;
    return [w*pow(Math.cos(q),e),(b+t)/2+(t-b)/2*pow(Math.sin(q),e),z];
  },{wrap:true,caps:true,reverse:true});
}
// A slim turned barrel with an open bore.
function slim(g,m,z,len,r) {
  axial(g,m.gun,[[z,r*1.3],[z+len*.12,r*1.3],[z+len*.13,r],[z+len*.82,r*.85],[z+len*.83,r*1.25],[z+len,r*1.25],[z+len,r*.75],[z+len*.94,r*.7]],14);
  cylinder(g,m.black,[0,0,z+len*.95],r*.7,1,'z',r*.7,12);
}
const dense=(rows,k)=>rows.flatMap((b,i)=>{
  if(!i)return [b];
  const a=rows[i-1],p=rows[i-2]??a,n=rows[i+1]??b;
  return [...Array(k)].map((_,j)=>{const t=(j+1)/k;return a.map((x,c)=>.5*(2*x+(b[c]-p[c])*t+(2*p[c]-5*x+4*b[c]-n[c])*t*t+(3*x-p[c]-3*b[c]+n[c])*t**3));});
});

function nose(g,m,c,fine) {
  const head=group(g,'Forward pod');
  const under=[[150,58,-6,60],[300,70,-46,96],[430,86,-112,92],[560,104,-172,64],[680,118,-206,14],[770,118,-212,-34],[840,102,-206,-74],[890,66,-194,-104],[914,24,-176,-124]];
  body(head,m.skin,dense(under,fine?4:2),.78,fine?32:22);
  // One long spine from the dish to the tip, with a flat crown.
  const spine=group(head,'Dorsal spine');
  const line=[[196,60,131],[330,70,133],[430,62,128],[540,34,110],[660,-14,72],[770,-68,20],[850,-112,-34],[900,-146,-86],[920,-170,-150]];
  chine(spine,m.navy,line.map(([z,b,t],i)=>[z,0,b,t,i>6?20:25,5,4]));
  for(const s of sides) {
    // Angled cheek plate beside the spine, with a thick outer edge.
    const cheek=group(head,'Optic housing');cheek.scale.x=s;
    const rows=[[470,24,116,82,92],[606,24,82,152,40],[704,23,42,172,-10],[806,22,-12,116,-64],[888,20,-72,46,-108]];
    const at=(u,j,d=0)=>{const [z,x0,y0,x1,y1]=rows[j];return [mix(x0,x1,u),mix(y0,y1,u)-d,z+(u*(j===0?26:j===4?-20:0))];};
    const n=rows.length-1;
    for(let j=0;j<n;j++)surface(cheek,m.skin,2,1,(u,v)=>at(u,j+1-v));
    for(let j=0;j<n;j++)surface(cheek,m.skin,1,1,(u,v)=>at(1,j+u,v*26));
    surface(cheek,m.skin,2,1,(u,v)=>at(u,0,v*26));
    surface(cheek,m.skin,2,1,(u,v)=>at(u,n,v*26),{reverse:true});
    surface(cheek,m.under,2,n,(u,v,i,j)=>at(u,j,26));
    // Two narrow eyes low on the cheek.
    const spot=(u,t,d)=>{const j=Math.min(n-1,Math.floor(t)),a=at(u,j),b=at(u,j+1);return a.map((q,i)=>mix(q,b[i],t-j)+(i===1?d:0));};
    for(const t of [2.62,3.2]) {
      const eye=group(cheek,'Infrared slit');
      bar(eye,m.black,spot(.2,t,1),spot(.88,t,1),26,9,1,[0,1,0]);
      bar(eye,m.ruby,spot(.28,t,5),spot(.8,t,5),9,5,.8,[0,1,0]);
    }
    jaw(head,m,s);
    cheekGun(head,m,s,c,fine);
  }
  if(fine)noseWear(head,m);
  const weapon=chin(head,m,c,false);
  return {head,weapon};
}

function cheekGun(g,m,s,c,fine) {
  const n=fine?40:28,cup=group(g,s<0?'Right turret':'Left turret',[s*183,-151,752],[0,s*.692,0]);
  // The socket grows out of the nose and closes round a clean ball.
  axial(cup,m.skin,[[-205,34,42],[-160,62,68],[-100,84,87],[-40,96,97],[-6,99,99],[6,97,97],[8,90,90]],n);
  ring(cup,m.edge,[0,0,6],93,5,'z',n);
  const angles=hmpAngles(c,s);
  const turn=group(cup,'Azimuth',[0,-94,9],[0,angles.cheekYaw,0]);
  const aim=group(turn,'Gun ball',[0,94,0],[angles.gunPitch,0,0]);
  ellipsoid(aim,m.skin,[0,0,0],[88,88,88],undefined,n);
  if(fine)ballWear(aim,m,s);
  box(aim,m.black,[0,2,84],[30,62,20],5);
  for(const d of sides) {
    const gun=group(aim,'Cheek blaster',[d*21,-13,84]);
    slim(gun,m,0,199.6,5.6);
    cylinder(gun,m.gun,[0,0,14],11,34,'z',8.5,16);
  }
}

function outrigger(g,m,s,c,fine) {
  const side=group(g,s<0?'Right outrigger':'Left outrigger',[s*603,22,0]);
  // Machinery on the floor of the well, and the pin through both walls.
  box(side,m.under,[s*8,-15,0],[104,16,236],3);
  cylinder(side,m.gun,[0,0,0],17,240,'z',17,16);
  for(const d of sides) {
    box(side,m.edge,[-s*16,4,d*92],[60,40,16],4);
    bar(side,m.gun,[-s*36,14,d*74],[s*20,24,d*60],8,8,1);
  }
  const hinge=group(side,'Folding yoke',[0,0,0],[0,0,hmpAngles(c,s).hinge]);
  axial(hinge,m.skin,[[-82,24],[-78,38],[-60,47],[-25,52],[25,52],[60,47],[78,38],[82,24]],fine?28:18);
  for(const d of sides)cylinder(hinge,m.gun,[0,0,d*88],30,14,'z',30,20);
  const blade=group(hinge,'Outboard shield');blade.scale.x=s;
  // A cupped plate curves from the hinge down to the little tip cannon.
  const point=(u,v,d=0)=>{
    const z=(2*v-1)*(109-34*u);
    return [38+191*u-18*u*u+d-.00093*z*z,57-92*u-132*u*u-.00074*z*z,z];
  };
  const nu=fine?20:12,nv=fine?12:8;
  surface(blade,m.skin,nu,nv,(u,v)=>point(u,v),{reverse:true});
  surface(blade,m.under,nu,nv,(u,v)=>point(u,v,-13));
  for(const d of [0,1]) {
    surface(blade,m.skin,nu,1,(u,v)=>point(u,d,-13*v),{reverse:d===1});
    surface(blade,m.skin,nv,1,(u,v)=>point(d,u,-13*v),{reverse:d===0});
    tube(blade,m.skin,Array.from({length:13},(_,j)=>point(j/12,.02+d*.96,-2)),4,false,6,1);
  }
  shieldWear(blade,m,point,fine);
  box(blade,m.under,[163,-126,0],[31,35,60],5,[0,0,.33]);
  const pin=group(hinge,'Wing pivot',[s*130,-136,2],[hmpAngles(c,s).gunPitch,0,0]);
  cylinder(pin,m.gun,[s*9,0,0],14,48,'x',14,18);
  const gun=group(pin,'Wing gun');
  axial(gun,m.gun,[[-48,11],[-18,19],[24,18],[49,10]],16);
  slim(gun,m,28,109.6,6);
}

export function hmpSmooth(g,m,c,fine) {
  const hull=group(g,'Repulsor hull');
  crown(hull,m,fine);
  underside(hull,m,c,fine);
  for(const s of sides)shell(hull,m,s,fine);
  const parts=nose(g,m,c,fine);
  for(const s of sides)outrigger(g,m,s,c,fine);
  return parts;
}

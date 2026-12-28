import {group,box,cylinder,ring,sides,tube,surface} from '../model/geometry.js';
import {axial,bar,barrel,strut} from '../machines/hardware.js';
import {rivet} from './chassis.js';
import {plating} from './panels.js';
import {hmpAngles} from './hmpJoints.js';
import {rackDetail,storeDetail,yokeDetail} from './hmpDetail.js';

export function hmpOutrigger(g,m,s,c,fine=true) {
  const side=group(g,s<0?'Right outrigger':'Left outrigger',[s*603,22,0]);
  cylinder(side,m.black,[0,0,0],55,328,'z');
  for(const d of sides) {
    box(side,m.under,[-s*63,-17,d*82],[144,52,62],5);
    cylinder(side,m.edge,[0,0,d*124],62,18,'z');
    strut(side,m,[-148*s,38,82*d],[-26*s,13,92*d],12,.32,m.edge);
  }
  const angles=hmpAngles(c,s);
  const hinge=group(side,'Folding yoke',[0,0,0],[0,0,angles.hinge]);
  axial(hinge,m.edge,[[-116,47],[-106,65],[-74,82],[-45,86],[45,86],[74,82],[106,65],[116,47]],38);
  for(let i=-2;i<=2;i++)ring(hinge,m.bearing,[0,0,i*13],86,3,'z',38);
  const blade=group(hinge,'Outboard shield');
  blade.scale.x=s;
  // A cupped plate runs from the hinge to the little tip cannon.
  const point=(u,v,depth=0)=>{
    const z=(2*v-1)*(109-34*u);
    return [38+191*u-18*u*u+depth-.00093*z*z,57-92*u-132*u*u-.00074*z*z,z];
  };
  surface(blade,m.blue,26,18,(u,v)=>point(u,v),{reverse:true});
  surface(blade,m.under,26,18,(u,v)=>point(u,v,-13));
  for(const d of [0,1]){
    surface(blade,m.edge,24,2,(u,v)=>point(u,d,-13*v),{reverse:d===1});
    surface(blade,m.edge,16,2,(u,v)=>point(d,u,-13*v),{reverse:d===0});
  }
  const panel=(u,v,d)=>point(.26+.616*u,.12+.76*v,d);
  surface(blade,m.skin,14,11,(u,v)=>panel(u,v,3),{reverse:true});
  for(const d of [0,1]) {
    surface(blade,m.edge,14,1,(u,v)=>panel(u,d,3*v),{reverse:d===1});
    surface(blade,m.edge,11,1,(u,v)=>panel(d,u,3*v),{reverse:d===0});
  }
  // Stiffeners, a slatted vent and a worn shoe at the tip.
  const cover=plating(blade,(u,v)=>point(u,1-v));
  for(const v of [.14,.8])cover.tile(m.edge,.3,.86,v,v+.055,8,6,1);
  cover.tile(m.under,.42,.62,.3,.7,4.4,4,4,1);
  for(let i=0;i<4;i++)cover.tile(m.plate,.43+i*.048,.455+i*.048,.31,.69,8.5,1,4,5);
  cover.tile(m.plate,.915,.99,.06,.94,5,2,6);
  if(fine)yokeDetail(hinge,blade,m,cover);
  for(const u of [.228,.907])tube(blade,m.under,Array.from({length:11},(_,j)=>point(u,j/10,0)),1.56);
  for(const v of [.125,.875])tube(blade,m.edge,Array.from({length:14},(_,j)=>point(j/13,v,0)),2.17);
  for(const v of [.18,.82])tube(blade,m.bearing,Array.from({length:15},(_,j)=>point(.03+.065*j,v,-12)),6);
  box(blade,m.black,[178,-134,0],[31,35,92],3,[0,0,.33]);
  cylinder(blade,m.under,[170,-136,2],23,28,'x');
  const trunnion=group(hinge,'Wing pivot',[s*130,-136,2],[angles.gunPitch,0,0]);
  cylinder(trunnion,m.bearing,[s*9,0,0],15,51,'x');
  const gun=group(trunnion,'Wing gun',[0,0,0]);
  axial(gun,m.gun,[[-48,12],[-18,21],[24,20],[49,11]],18);
  barrel(gun,m,[0,0,28],109,6.8,m.edge);
  for(const z of [25,33,41])ring(gun,m.under,[0,0,z],12,2,'z',16);
}

function store(g,m,point,offset,fine,plain) {
  // Keep the existing launch joints inside the bodies. Only the casing
  // and the clamp move along the bore to follow the swept rail.
  const joint=group(g,'Missile',point);
  const pod=group(joint,'Store casing',[0,0,offset]);
  axial(pod,m.shell,[[-89,18],[-84,19],[-48,19],[-43,25],[41,25],[48,22],[85,22]],18);
  // Turn back into the tail so the annular nozzle has a deep open lip.
  axial(pod,m.bearing,[[-93,10],[-118,12],[-118,19],[-111,25],[-90,25],[-86,19]],18,null,false);
  cylinder(pod,m.recess,[0,0,-94],12,2,'z',12,18);
  if(!plain)ring(pod,m.edge,[0,0,-111],25,1.65,'z',18);
  cylinder(pod,m.indigo,[0,0,40],25.4,9,'z',25.4,18);
  axial(pod,m.bearing,[[82,21],[92,19],[116,9],[118,6]],12);
  if(fine)storeDetail(pod,m);
  for(let i=0;i<4;i++){
    const fin=group(pod,'Fin',[0,0,0],[0,0,(i+.5)*Math.PI/2]);
    box(fin,m.under,[0,24,70],[4,10,45],plain?0:.72);
    box(fin,m.edge,[0,18,102],[3,9,28],plain?0:.56,[.42,0,0]);
  }
}

export function hmpPod(g,m,s,c,fine=true,plain=false) {
  const rack=group(g,s<0?'Right hardpoint':'Left hardpoint',[s*466,-61,267]);
  box(rack,m.under,[0,14,0],[291,43,191],8);
  box(rack,m.edge,[0,-8,0],[258,18,142],4);
  for(const x of [-111,0,111])box(rack,m.bearing,[x,-19,0],[26,17,178],1.54);
  for(const z of [-82,82]) {
    bar(rack,m.black,[-124,-24,z],[124,-24,z],11,15,1.1);
    for(const x of [-82,82])rivet(rack,m,[x,-30,z],4,'y');
  }
  if(fine)rackDetail(rack,m);
  if(c.payload==='empty')return;
  const cradle=group(rack,'Missile carrier',[0,-23,0]);
  // The reference is swept more sharply. Limit the setback to clear
  // the extended shield and keep every launch pivot inside its shell.
  const sweep=x=>20-s*x*.42;
  bar(cradle,m.edge,[-135,-11,sweep(-135)],[135,-11,sweep(135)],24,20,2,[0,1,0]);
  bar(cradle,m.edge,[-43,-84,sweep(-43)],[43,-84,sweep(43)],15,11,1.7,[0,1,0]);
  // Five across the upper rail and two on the lower cross member.
  const plan=[[-132,0],[-66,0],[0,0],[66,0],[132,0],[-35,-62],[35,-62]];
  for(const [x,y] of plan) {
    const pivot=28-Math.abs(x)*.51;
    const z=sweep(x);
    const y0=y-54;
    box(cradle,m.black,[x,y0+30,z-13],[12,32,44],1.5);
    cylinder(cradle,m.under,[x,y0,z-30],31,24,'z',31,20);
    ring(cradle,m.bearing,[x,y0,z-17],28,3,'z',20);
    store(cradle,m,[x,y0,pivot],z-pivot,fine,plain);
  }
}

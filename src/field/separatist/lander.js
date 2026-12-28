import {group,sides} from '../../model/geometry.js';
import {metal} from '../../machines/hardware.js';
import {droidFinish,droidParts,weathered} from './kit.js';

// The C-9979 landing craft of The Phantom Menace at full size: two pairs of
// long wings on a spine, and a waisted foot with the ramp for the MTTs. It
// is seen from far away, or from below at the ramp. So the wings carry large
// plates, and the fine parts stay round the foot.
// Front is +Z. The origin is on the ground under the middle of the ship.
export const lander={span:370,long:210,high:61,rampFoot:78,rampTop:54,deck:.9,door:[19,15.5],back:-16};
// Each pair: middle of the chord at root and tip, chord, height, thickness.
const root=26,tip=185;
const wings=[
  {z:[63,58],chord:[45,40],y:[42,34],thick:[14,8]},
  {z:[-64,-58],chord:[49,42],y:[45,38],thick:[13,8]}
];
const mix=(a,b,t)=>a+(b-a)*t,cut=.87;
/** A point on wing W on side E. V runs from the root to the tip, K across the
 * chord from -.5 to .5, UP is 1 on top and -1 below, OUT is metres proud. */
export function wingAt(w,e,v,k,up,out=0) {
  const q=v>cut?Math.sqrt(Math.max(0,1-((v-cut)/(1-cut))**2.3)):1;
  const c=mix(...w.chord,v)*Math.max(.02,q),t=mix(...w.thick,v)*(.5+.5*q);
  const s=Math.max(0,1-Math.abs(2*k)**3.6)**.36;
  return [e*mix(root,tip,v),mix(w.y[0],w.y[1],v**1.3)+up*(s*t/2+out),mix(...w.z,v)+k*c];
}

export function sepLander(g,m,c) {
  droidFinish(m);
  const as=(name,color,rough=.68)=>{const mat=metal(name,color,rough,.1,.7);mat.userData.matter='paint';return mat;};
  // Paler and cooler than the film's brown, because the low sun adds the rest.
  m.hull=as('Tan hull',0xa58a77);m.hull2=as('Brown hull plate',0x927562);m.hull3=as('Pale hull plate',0xb1998a);
  m.tip=as('Dark wing tip',0x5a5f66,.74);
  const {lod,fine,n,S,box,cyl,plates,line,beam}=droidParts(m,c),tone=i=>[m.hull2,m.hull3,m.hull][((i%3)+3)%3];
  const hash=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5;return s-Math.floor(s);};

  for(const [w,W] of wings.entries())for(const e of sides) {
    const G=group(g,w?'Rear wing':'Front wing'),U=n(28,18,12,8),K=n(20,12,8,6);
    // Skin above and below, split where the dark tip begins.
    for(const up of [1,-1])for(const [v0,v1,mat,u] of [[0,.8,m.hull,U],[.8,1,m.tip,n(16,10,7,5)]])
      S(G,mat,u,K,(a,b)=>{const t=b-.5,k=Math.sign(t)*(.5-.5*(1-2*Math.abs(t))**1.7);return wingAt(W,e,v0+(v1-v0)*a,k,up);},{reverse:e*up<0?false:true});
    // Long plates across the chord, in three near tones, on both faces.
    const nx=n(34,34,24,12),nk=n(3,3,2,2);
    for(const up of [1,-1])for(let i=0;i<nx;i++)for(let j=0;j<nk;j++) {
      const h=hash(i+w*31+(e>0?7:0),j+(up>0?0:50));if(h<.42)continue;
      const a=i/nx*.79+.002,b=(i+1)/nx*.79-.002,p=-.41+.82*j/nk+.006,q=-.41+.82*(j+1)/nk-.006,d=lod>2?.5:.3,at=(v,k)=>wingAt(W,e,v,k,up,d);
      const Q=[at(a,p),at(b,p),at(a,q),at(b,q)];plates(G,tone(Math.floor(h*97)),[e*up<0?Q:[Q[1],Q[0],Q[3],Q[2]]]);
    }
    // Garage doors along the leading edge, with a dark rail above them.
    const doors=n(16,16,9,0),face=v=>{const f=wingAt(W,e,v,.5,1);return f;};
    for(let i=0;i<doors;i++) {
      const v=.05+.72*(i+.5)/doors,[x,y,z]=face(v),t=mix(...W.thick,v);
      box(G,i%4===3?m.iron:tone(i),[x,y-t*.02,z-.25],[159*.72/doors-.9,t*.5,1.1],.15,[0,-e*Math.atan2(W.z[0]+W.chord[0]/2-W.z[1]-W.chord[1]/2,159),0]);
      fine(1,()=>{box(G,m.iron,[x,y+t*.27,z-.5],[159*.72/doors-.5,.5,1.3],.1);if(i%2)box(G,m.glow,[x,y+t*.3,z+.25],[1.6,.3,.3]);});
    }
    // Guns at the tip, and a red lamp.
    if(!w)for(const x of [176,171]){const f=wingAt(W,e,(x-root)/(tip-root),.36,-1);cyl(G,m.iron,[e*x,f[1]-.6,f[2]+7],.55,20,'z',.4,18);fine(2,()=>box(G,m.tip,[e*x,f[1]-.2,f[2]-1],[2,1.8,6],.3));}
    {const f=wingAt(W,e,.985,0,1,.3);box(G,m.ray,[f[0],f[1],f[2]],[1.1,.8,1.1]);}
    // Thick garage at the root.
    const y0=W.y[0],R=w?[22,58,47,14.5]:[24,66,50,16.5];
    box(G,m.hull,[e*(R[0]+R[1])/2,y0+.6,W.z[0]],[R[1]-R[0],R[3],R[2]],1.2,undefined,[.95,.88]);
    fine(2,()=>{for(let i=0;i<3;i++)for(let j=0;j<3;j++)box(G,tone(i*5+j*2+w),[e*mix(R[0]+6,R[1]-6,i/2),y0+.6+R[3]/2,W.z[0]+(j-1)*R[2]*.26],[(R[1]-R[0])/3-1.6,.6,R[2]*.22],.1);
      for(let i=0;i<4;i++)box(G,i%2?m.iron:m.hull2,[e*mix(R[0]+5,R[1]-5,i/3),y0,W.z[0]+(w?-1:1)*(R[2]/2-.5)],[6.5,R[3]*.55,1],.15);
      box(G,m.iron,[e*(R[1]-.4),y0+.4,W.z[0]],[1.4,R[3]*.5,R[2]*.6],.2);});
    fine(1,()=>{for(let i=0;i<5;i++)box(G,m.glow,[e*mix(R[0]+4,R[1]-4,i/4),y0-R[3]*.36,W.z[0]+(w?-1:1)*(R[2]/2+.05)],[2.2,.45,.4]);line(G,m.iron,[[e*(R[0]+3),y0+R[3]/2+1,W.z[0]-14],[e*(R[1]-6),y0+R[3]/2+1,W.z[0]-14]],.45,7,1);});
    // Ion engines behind the rear wings.
    if(w)for(const x of [44,54]) {
      cyl(G,m.hull2,[e*x,y0+3.5,-90],4.1,18,'z',3.6,n(36,60,56,44));cyl(G,m.iron,[e*x,y0+3.5,-99.2],3.4,1.6,'z',3.6,n(36,60,56,44));
      cyl(G,m.blue,[e*x,y0+3.5,-100.05],2.6,.3,'z',2.6,n(36,60,56,44));fine(1,()=>{for(const z of [-84,-94])cyl(G,m.iron,[e*x,y0+3.5,z],4.25,1,'z',4.25,60);});
    }
  }

  // Spine and bow ---------------------------------------------------------
  const B=group(g,'Spine');
  box(B,m.hull,[0,44,0],[46,17,190],2.5,undefined,[.8,.985]);
  box(B,m.hull2,[0,43,87],[60,18.5,36],2.5,undefined,[.84,.88]);
  box(B,m.hull,[0,53.6,70],[36,6.2,46],1.4,undefined,[.76,.84]);
  box(B,m.iron,[0,33.9,4],[26,3.4,150],.6);
  // Control tower: a band of windows and four receivers behind it.
  box(B,m.iron,[0,53.4,92.2],[25,2.4,2],.3,[-.25,0,0]);
  for(let i=0;i<n(7,7,5,3);i++){const k=n(7,7,5,3);box(B,m.pane,[(i-(k-1)/2)*23/k,53.5,93.2],[23/k-.7,1.5,.5],0,[-.25,0,0]);}
  for(const x of [-10,-3.4,3.4,10])box(B,x*x>50?m.hull2:m.iron,[x,57.6,60],[4,5.6,13],.6,undefined,[.7,.8]);
  for(const e of sides)box(B,m.hull2,[e*19.5,54,-74],[12.5,6,30],1.2,undefined,[.85,.92]);
  box(B,m.ray,[0,60.6,57],[.9,.7,.9]);
  // Bow face: the main sensor, three lit bays and guns on the brow.
  fine(2,()=>{
    for(const x of [-20,0,20])box(B,m.iron,[x,43,104.5],[14,8,1.4],.4,[-.05,0,0]);
    for(const x of [-20,20])box(B,m.glow,[x,43,105.3],[8,.8,.4]);
    for(let i=0;i<9;i++)box(B,tone(i*7),[(i%3-1)*12.4,52.7,-52+Math.floor(i/3)*27],[11,.7,24],.12);
    for(const e of sides)for(let i=0;i<5;i++)box(B,i%2?m.hull3:m.hull2,[e*22.2,44,-36+i*17],[1.4,9,14],.2,[0,0,e*.27]);
  });
  fine(1,()=>{
    for(const x of [-15,-9,9,15])cyl(B,m.iron,[x,55.6,97],.4,10,'z',.3,16);
    for(const x of [-10,-3.4,3.4,10])cyl(B,m.iron,[x*1.05,59.4,54],.16,3,'y',.08,14);
    for(let i=0;i<10;i++)box(B,m.iron,[0,53.3,-60+i*10.5],[8,.8,1.2],.1);
    for(const e of sides)line(B,m.iron,[[e*8,53.6,42],[e*7,53.8,0],[e*8,53.6,-60]],.6,7,2);
    for(let i=0;i<6;i++)for(const e of sides)box(B,m.white,[e*9,32.1,-48+i*18],[1.6,.3,3]);
  });

  // Foot -------------------------------------------------------------------
  const F=group(g,'Landing foot'),{deck:Y,rampFoot:z1,rampTop:z0,back}=lander;
  // A tapered block: rows of [height, X inside, X outside, Z rear, Z front].
  const block=(mat,rows,e)=>{
    const at=([y,a,b,r,f])=>[[e*a,y,f],[e*b,y,f],[e*b,y,r],[e*a,y,r]],q=[];
    for(let i=1;i<rows.length;i++){const lo=at(rows[i-1]),hi=at(rows[i]);for(let k=0;k<4;k++){const j=(k+1)%4;q.push(e>0?[lo[k],lo[j],hi[k],hi[j]]:[lo[j],lo[k],hi[j],hi[k]]);}}
    plates(F,mat,q);
  };
  for(const e of sides) {
    block(m.hull,[[0,9.5,24,-34,30],[6,9.5,23.5,-32,29],[15.5,9.5,21.5,-29,27.5]],e);
    block(m.hull2,[[15.5,0,21.5,-29,27.5],[20,0,20.8,-28,27.5],[28,0,22,-29,31],[36,0,26,-34,40]],e);
    // Claw plates spread to both sides of the way out.
    plates(F,m.hull3,(e>0?q=>q:q=>q.map(([a,b,c2,d])=>[b,a,d,c2]))([
      [[e*22,0,27],[e*32,0,62],[e*20,20,25],[e*25,9,58]],[[e*33,0,61],[e*23.4,0,24],[e*26,9,57],[e*21,20,22]],
      [[e*32,0,62],[e*33,0,61],[e*25,9,58],[e*26,9,57]],[[e*20,20,25],[e*25,9,58],[e*21,20,22],[e*26,9,57]],
      // Closed at the leg and below, because it is seen from all around.
      [[e*23.4,0,24],[e*22,0,27],[e*21,20,22],[e*20,20,25]],[[e*23.4,0,24],[e*33,0,61],[e*22,0,27],[e*32,0,62]]]));
    box(F,m.iron,[e*17,.6,-2],[17.5,1.2,70],.25);
    box(F,m.iron,[e*30.5,.35,56],[6,.7,9],.2,[0,e*.27,0]);
    // Outer wall: plates, ribs and rows of low lamps.
    fine(2,()=>{for(let i=0;i<5;i++){const z=-25+i*11.5;box(F,i%2?m.hull2:m.hull3,[e*23.2,8,z],[1,10,9.6],.2,[0,0,e*.13]);box(F,m.iron,[e*23.4,7.5,z+5.75],[1.6,14,1],.2,[0,0,e*.13]);box(F,i%2?m.ray:m.glow,[e*24.3,2.6,z],[.3,.35,2.4]);}});
    // Front edge of the leg with a tall strip of light beside the door.
    box(F,m.iron,[e*16.4,8.2,29.4],[9,12.5,1.2],.3,[-.11,0,0]);
    box(F,m.glow,[e*11,8,30.1],[.5,12.4,.4],0,[-.11,0,0]);
    fine(1,()=>{
      for(let q=0;q<6;q++)box(F,m.hull2,[e*17.2,3.6+q*1.9,30.4-q*.21],[5.4,.7,.5],.08,[.2,0,0]);
      for(let i=0;i<14;i++)cyl(F,m.bare,[e*(9.9+i*1.02),1.3,30.45],.12,.14,'z',.1,14);
      line(F,m.tyre,[[e*24.6,6,-20],[e*25.4,2.4,-19],[e*26.4,.5,-17],[e*29,.42,-12]],.28,8,4);line(F,m.tyre,[[e*24.6,6,4],[e*25.2,2.4,5],[e*26.2,.5,7],[e*28.6,.42,12]],.28,8,4);
      // Inside: wall frames, cable trays and a walk for the crew.
      for(let i=0;i<7;i++){const z=-13+i*6.6;box(F,m.iron,[e*9.2,7.6,z],[.7,13.6,.9],.12);box(F,m.glow,[e*8.95,2.2,z+3.3],[.2,.22,2.4]);}
      for(const y of [6,6.7])line(F,m.iron,[[e*9.1,y,-15],[e*9.1,y,8],[e*9.1,y,28]],.18,7,1);
      box(F,m.steel,[e*9.05,1.25,6],[.9,.7,43],.1);
    });
    // Ground lamps on both sides of the ramp.
    for(let i=0;i<n(9,9,9,4);i++)box(F,m.glow,[e*8.75,Y*Math.min(1,(z1-32-i*n(5,5,5,11))/(z1-z0))+.12,32+i*n(5,5,5,11)],[.4,.16,1.7]);
  }
  // Rear wall, ceiling with lamps, and the lintel over the door.
  box(F,m.iron,[0,8,back-6],[20,16,11.4],.3);
  box(F,m.void,[0,8,back-.05],[15.5,14,.3]);for(const e of sides)box(F,m.glow,[e*7.2,8,back+.2],[.35,12,.25]);
  fine(2,()=>{for(const y of [3.5,7.5,11.5])box(F,m.steel,[0,y,back+.2],[14,.5,.4],.08);});
  box(F,m.iron,[0,15.8,6],[19.2,.7,44],.1);
  for(let i=0;i<n(5,5,5,2);i++)box(F,m.white,[0,15.3,-10+i*n(8.6,8.6,8.6,28)],[9,.3,.9]);
  box(F,m.hull3,[0,17.6,28.4],[25,3.6,1.8],.4,[.02,0,0]);
  for(const x of [-3,0,3])box(F,m.glow,[x,17.7,29.5],[1.8,1,.3]);
  // Deck and ramp. The first metres carry treads.
  box(F,m.iron,[0,Y/2,(z0+back)/2],[17.6,Y,z0-back]);
  plates(F,m.iron,[[[-8.8,.02,z1],[8.8,.02,z1],[-8.8,Y,z0],[8.8,Y,z0]],[[-8.8,0,z0],[-8.8,0,z1],[-8.8,Y,z0],[-8.8,.02,z1]],[[8.8,0,z1],[8.8,0,z0],[8.8,.02,z1],[8.8,Y,z0]],[[-8.8,0,z0],[8.8,0,z0],[-8.8,0,z1],[8.8,0,z1]]]);
  fine(1,()=>{for(let i=0;i<11;i++){const z=z1-1.4-i*2.1;box(F,m.steel,[0,Y*(z1-z)/(z1-z0)+.05,z],[16.4,.1,.35],.02,[Math.atan(Y/(z1-z0)),0,0]);}for(let i=0;i<12;i++)box(F,m.steel,[0,Y+.03,z0-3-i*5.4],[16.4,.07,.3],.02);});
  for(const e of sides)box(F,m.lane,[e*7.9,Y+.03,(z0+back)/2],[.4,.06,z0-back-2]);
  // Struts from the foot up to both garages.
  fine(2,()=>{for(const e of sides)for(const z of [-20,16]){beam(F,m.iron,[e*21.6,17,z],[e*32,36,z+(z>0?29:-28)],1.6,2.2,.2);fine(1,()=>beam(F,m.bare,[e*23.6,20,z],[e*31,34,z+(z>0?25:-24)],.7));}});
  weathered(g,[m.hull,m.hull2,m.hull3,m.tip],{foot:4,lies:.12,runs:0});
}

import {group,sides} from '../../model/geometry.js';
import {metal} from '../../machines/hardware.js';
import {droidFinish,droidParts,weathered} from './kit.js';

// The C-9979 landing craft of The Phantom Menace at full size: two pairs of
// long wings on a spine, and a waisted foot with the ramp for the MTTs. It
// is seen from far away, or from below at the ramp. So the wings carry long
// rows of plates, and the fine parts stay round the foot and on undersides.
// Front is +Z. The origin is on the ground under the middle of the ship.
export const lander={span:370,long:210,high:61,rampFoot:78,rampTop:54,deck:.9,door:[19,15.5],back:-16};
// Each pair: middle of the chord at root and tip, chord, height, thickness.
// The wings thin out and sink toward the tips in one long curve.
const root=26,tip=185;
export const wings=[
  {z:[63,56],chord:[46,31],y:[43,31],thick:[15,5.4],door:[.262,.785]},
  {z:[-64,-55],chord:[50,33],y:[46,33.5],thick:[15,5.8],door:[.212,.785]}
];
const mix=(a,b,t)=>a+(b-a)*t,cut=.87;
/** A point on wing W on side E. V runs from the root to the tip, K across the
 * chord from -.5 to .5, UP is 1 on top and -1 below, OUT is metres proud. */
export function wingAt(w,e,v,k,up,out=0) {
  const q=v>cut?Math.sqrt(Math.max(0,1-((v-cut)/(1-cut))**2.3)):1;
  const c=mix(...w.chord,v**1.15)*Math.max(.02,q),t=mix(...w.thick,v**.8)*(.5+.5*q);
  const s=Math.max(0,1-Math.abs(2*k)**2.9)**.5;
  return [e*mix(root,tip,v),mix(w.y[0],w.y[1],v**1.75)+up*(s*t/2+out),mix(...w.z,v)+k*c];
}

export function sepLander(g,m,c) {
  droidFinish(m);
  const as=(name,color,rough=.72)=>{const mat=metal(name,color,rough,.1,.7);mat.userData.matter='paint';return mat;};
  // Redder and duller than the sand, or the ship is lost in the haze.
  m.hull=as('Red-brown hull',0x8a675f);m.hull2=as('Dull hull plate',0x79584f);m.hull3=as('Pale hull plate',0x98766c);
  m.skin=as('Dark hull skin',0x4e3a36,.8);m.under=as('Hull underside',0x5b4641,.8);
  m.tip=as('Dark wing tip',0x4d4a4e,.76);m.stain=as('Dark streak',0x503c37,.85);
  m.lit=[.34,.16].map((e,i)=>{const mat=metal('Lit garage '+(i+1),0x4a3c33,.85,.04,.2,0xffc890);mat.emissiveIntensity=e;mat.userData.matter='recess';return mat;});
  const {lod,fine,n,S,box,cyl,plates,face,line,beam}=droidParts(m,c),tone=i=>{const k=((i*7%11)+11)%11;return k===3?m.hull2:k===8?m.hull3:m.hull;};
  const hash=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5;return s-Math.floor(s);};

  for(const [w,W] of wings.entries())for(const e of sides) {
    const G=group(g,w?'Rear wing':'Front wing'),U=n(28,18,12,8),K=n(20,12,8,6),[d0,d1]=W.door,lip=.462,deep=.375;
    const open=d1+.004,at=(v,k,up,out=0)=>wingAt(W,e,v,k,up,out);
    // Skin above and below. Along the doors it stops at the lip of the slot.
    for(const up of [1,-1])for(const [v0,v1,mat,u,k1] of [[0,d0,up>0?m.skin:m.under,n(8,4,3,2),.5],[d0,open,up>0?m.skin:m.under,U,lip],[open,1,m.tip,n(18,12,8,5),.5]])
      S(G,mat,u,K,(a,b)=>{const t=b-.5,k=Math.sign(t)*(.5-.5*(1-2*Math.abs(t))**1.7);return at(v0+(v1-v0)*a,-.5+(k+.5)*(k1+.5),up);},{reverse:e*up>0});
    // Long plates in rows along the wing. The dark skin shows in the gaps.
    const rows=n(4,4,3,3),step=n(.128,.128,.16,.22);
    for(const up of [1,-1])for(let j=0;j<rows;j++)for(let i=-1,v=.1+(j%2)*-.5*step;v<open-.004;i++) {
      const h=hash(i+w*31+(e>0?7:0),j+(up>0?0:50)),v0=Math.max(.1,v),v1=Math.min(open-.004,v+step*(.6+.8*h));v=v1;if(v1-v0<.01)continue;
      const p=-.445+.885*j/rows+.0035,q=-.445+.885*(j+1)/rows-.0035,d=(lod>1?.42:.26)+(h>.8?.12:0),z=.0012;
      face(G,up>0?tone(Math.floor(h*97)):h>.6?m.hull2:m.under,[[at(v0+z,p,up,d),at(v1-z,p,up,d),at(v0+z,q,up,d),at(v1-z,q,up,d)]],[0,up,0]);
    }
    // Dirt runs back from the doors and off both edges.
    fine(2,()=>{for(let i=0;i<n(17,17,9);i++){const h=hash(i,w*3+e+9),v=.27+.5*(i+.5)/n(17,17,9)+h*.012,b=h>.5?1:-1,k=b>0?.44:-.44,l=(.1+.2*hash(i,4))*b,r=.0016+.0022*h;
      face(G,m.stain,[[at(v-r,k,1,.55),at(v+r,k,1,.55),at(v-r*.25,k-l,1,.55),at(v+r*.25,k-l,1,.55)]],[0,1,0]);}});
    // The slot in the leading edge with the garages in it.
    const L=n(26,26,13,4),slot=i=>mix(d0,open,i/L),top=[],low=[],back=[];
    for(let i=0;i<L;i++){const a=slot(i),b=slot(i+1),P=(v,up,k)=>{const f=at(v,lip,up);return [f[0],f[1],at(v,k,up)[2]];};
      top.push([P(a,1,lip),P(b,1,lip),P(a,1,deep),P(b,1,deep)]);low.push([P(a,-1,lip),P(b,-1,lip),P(a,-1,deep),P(b,-1,deep)]);back.push([P(a,1,deep),P(b,1,deep),P(a,-1,deep),P(b,-1,deep)]);}
    face(G,m.iron,top,[0,-1,0]);face(G,m.iron,low,[0,1,0]);
    const doors=n(13,13,13,0),yaw=v=>-e*Math.atan2(at(v-.01,lip,1)[2]-at(v+.01,lip,1)[2],159*.02),sink=v=>-e*Math.atan2(at(v-.01,0,1)[1]-at(v+.01,0,1)[1],159*.02);
    back.forEach((q,i)=>{const k=Math.floor(i*13/L),h=hash(k,w*5+e);face(G,doors&&h<.38?m.lit[h<.2?0:1]:m.void,[q],[0,0,1]);});
    if(!doors)face(G,m.hull2,back.map(q=>q.map(([x,y,z])=>[x,y,z+1.6])),[0,0,1]);
    for(let i=0;i<doors;i++) {
      const pitch=(open-d0)/doors,v=d0+pitch*(i+.5),A=at(v,lip,1),B=at(v,lip,-1),y=(A[1]+B[1])/2,H=A[1]-B[1],wide=159*pitch,r=[0,yaw(v),sink(v)],h=hash(i,w*5+e);
      // Shut, half raised, or up with light behind it.
      const part=h<.2?.16:h<.38?.55:1;
      box(G,part<1?m.iron:tone(i*3),[A[0],A[1]-H*part/2,A[2]-1.5],[wide-1.2,H*part,.5],n(.12,0,0,0),r);
      if(part===1)fine(1,()=>{for(const t of [-.22,.22])box(G,m.iron,[A[0],y+H*t,A[2]-1.2],[wide-1.6,.3,.2],0,r);});
      else fine(2,()=>box(G,m.white,[A[0],A[1]-H*part-.35,A[2]-2.6],[wide*.55,.22,.3],0,r));
    }
    for(let i=0;i<=n(13,13,13,0)&&doors;i++) {
      const v=d0+(open-d0)*i/doors,A=at(v,lip,1),B=at(v,lip,-1);box(G,m.hull2,[A[0],(A[1]+B[1])/2,A[2]-1.4],[1.1,A[1]-B[1]+.2,3],n(.15,0,0,0),[0,yaw(Math.max(.02,v)),0]);
    }
    // Brow and sill of the slot, and small lamps on the brow.
    fine(2,()=>{for(const up of [1,-1])for(let i=0;i<n(6,6,4);i++){const N=n(6,6,4),a=at(mix(d0,open,i/N),lip,up,.1),b=at(mix(d0,open,(i+1)/N),lip,up,.1);beam(G,up>0?m.hull3:m.hull2,a,b,.8,.7,n(.1,0,0));}
      for(const [i,b] of [[1,2.6],[4,.9],[4.4,.9],[8,1.6],[11.5,.8]]){const f=at(d0+(open-d0)*(i+.5)/13,lip,1);box(G,m.glow,[f[0],f[1]+.35,f[2]+.4],[b,.26,.3]);}});
    // Pipes, ribs and lamps on the underside: droids and players look up at it.
    fine(2,()=>{
      for(let i=0;i<7;i++){const v=mix(.3,.76,i/6),P=[-.36,-.12,.12,.36].map(k=>at(v,k,-1,.7));for(let k=0;k<3;k++)beam(G,m.iron,P[k],P[k+1],.8,.9);}
      for(let i=0;i<6;i++){const f=at(mix(.34,.72,i/5),.02,-1,.55);box(G,i%2?m.glow:m.white,f,[2.4,.3,.6],0,[0,0,sink(.5)]);}
    });
    fine(1,()=>{
      for(const [k,r] of [[-.24,.55],[-.2,.35],[.25,.45]])line(G,k<0?m.iron:m.steel,Array.from({length:9},(_,i)=>at(mix(.2,.79,i/8),k,-1,.8+r)),r,8,9);
      for(let i=0;i<9;i++){const f=at(.28+i*.06,i%2?.2:-.3,-1,.6);box(G,i%3?m.hull2:m.steel,f,[4.4,.9,2.6],.12,[0,0,sink(.5)]);}
      // Hatches and vents on top break the rows.
      for(let i=0;i<8;i++){const f=at(.3+i*.062,i%2?.17:-.24,1,.45);box(G,i%3?m.skin:m.iron,f,[3.6,.4,2.2],.1,[0,0,sink(.5)]);}
    });
    // Guns at the tip, and a red lamp.
    if(!w)for(const x of [176,171]){const f=at((x-root)/(tip-root),.36,-1);cyl(G,m.iron,[e*x,f[1]+.4,f[2]+7],.5,20,'z',.36,18);fine(2,()=>box(G,m.tip,[e*x,f[1]+.6,f[2]-1],[2,1.6,6],.3));}
    {const f=at(.985,0,1,.3);box(G,m.ray,f,[1.1,.8,1.1]);}

    // Thick garage at the root, in three steps, with sunk gates.
    const y0=W.y[0],R=w?[22,58,47,15.5]:[24,66,50,17],s1=w?-1:1,mx=(R[0]+R[1])/2,ww=R[1]-R[0],zc=W.z[0],top0=y0+.6+R[3]/2,zf=zc+s1*R[2]/2;
    box(G,m.hull,[e*mx,y0+.6,zc-s1*1.2],[ww,R[3],R[2]-2.4],n(1.2,1,0,0),undefined,[.95,.88]);
    box(G,m.hull2,[e*(mx-1),top0+.7,zc-s1*2],[ww*.8,2,R[2]*.72],n(.4,.3,0,0),undefined,[.94,.92]);
    box(G,m.under,[e*mx,y0-R[3]/2+.2,zc-s1],[ww-6,1.6,R[2]-8],n(.3,0,0,0));
    fine(2,()=>{
      for(let i=0;i<4;i++)for(let j=0;j<3;j++)if((i+j+w)%5)box(G,tone(i*5+j*3+w),[e*mix(R[0]+7.5,R[1]-8.5,i/3),top0+1.75,zc-s1*2+(j-1)*R[2]*.225],[ww*.8/4-.7,.5,R[2]*.225-.7],n(.1,0,0));
      box(G,m.hull3,[e*(mx+3),top0+2.5,zc-s1*8],[13,1.6,12],n(.3,.2,0),undefined,[.85,.85]);
      for(const x of [-1,1])box(G,m.iron,[e*(mx+3+x*3),top0+3.4,zc-s1*8],[3.6,.4,8],.08);
    });
    // Gates between pillars, under a lintel. The gates lie 1.6 m back.
    const gates=4,gw=(ww-5)/gates,gh=R[3]*.6,rake=s1*-.06;
    box(G,m.iron,[e*mx,y0-.2,zf-s1*1.9],[ww-3,gh+1.4,1.4],0,[rake,0,0]);
    for(let i=0;i<=gates;i++)box(G,m.hull2,[e*(R[0]+2.5+i*gw),y0-.2,zf-s1*.75],[1.5,gh+2.4,2.3],n(.25,.2,0,0),[rake,0,0]);
    for(const up of [1,-1])box(G,up>0?m.hull3:m.hull2,[e*mx,y0-.2+up*(gh/2+1.1),zf-s1*(.75+up*.4)],[ww-3.4,1.5,2.4],n(.25,.2,0,0),[rake,0,0]);
    for(let i=0;i<gates;i++){const x=e*(R[0]+2.5+(i+.5)*gw),lit=(i+w)%4===1;
      if(lit)box(G,m.lit[0],[x,y0-.2-gh*.22,zf-s1*1.15],[gw-1.7,gh*.5,.2]);
      box(G,lit?m.iron:tone(i*3+1),[x,y0-.2+(lit?gh*.27:0),zf-s1*1.1],[gw-1.7,lit?gh*.46:gh,.4],0,[rake,0,0]);
      fine(1,()=>{if(!lit)for(const t of [-.28,0,.28])box(G,m.iron,[x,y0-.2+t*gh,zf-s1*.86],[gw-2.2,.3,.2]);if(i%3===w)box(G,m.glow,[x-e*w,y0-.2+gh/2+1.2,zf+s1*.55],[w?1.1:2.8,.3,.3]);});}
    fine(2,()=>{box(G,m.iron,[e*(R[1]-.5),y0+.4,zc-s1],[1.4,R[3]*.5,R[2]*.56],n(.2,0,0));for(const z of [-10,0,10])box(G,m.hull2,[e*(R[1]+.1),y0+.4,zc-s1+z],[.9,R[3]*.4,7],n(.15,0,0));});
    fine(1,()=>{for(const t of [.3,.7])cyl(G,m.iron,[e*mix(R[0],R[1],t),top0+3+(w?.6:1.6),zc+s1*6],.16,w?4.4:6,'y',.07,14);for(const z of [-13,-15.5])line(G,m.iron,[[e*(R[0]+4),top0+1.9,zc+z],[e*(R[1]-7),top0+1.9,zc+z]],.4,7,1);for(let i=0;i<3;i++)box(G,m.white,[e*mix(R[0]+9,R[1]-9,i/2),y0-R[3]/2-.75,zc],[3,.3,1]);});
    // Ion engines behind the rear wings.
    if(w)for(const x of [44,54]) {
      cyl(G,m.hull2,[e*x,y0+3.5,-90],4.1,18,'z',3.6,n(36,60,56,44));cyl(G,m.iron,[e*x,y0+3.5,-99.2],3.4,1.6,'z',3.6,n(36,60,56,44));
      cyl(G,m.blue,[e*x,y0+3.5,-100.05],2.6,.3,'z',2.6,n(36,60,56,44));fine(1,()=>{for(const z of [-84,-94])cyl(G,m.iron,[e*x,y0+3.5,z],4.25,1,'z',4.25,60);});
    }
  }

  // Spine and bow ---------------------------------------------------------
  const B=group(g,'Spine'),bv=(a,b)=>n(a,b,0,0);
  box(B,m.hull,[0,42.6,0],[46,14.2,190],bv(2.5,2),undefined,[.86,.985]);
  box(B,m.hull2,[0,50.6,-2],[34,3.6,176],bv(.8,.6),undefined,[.88,.98]);
  box(B,m.hull,[0,53,-10],[17,2.6,150],bv(.5,.4),undefined,[.82,.98]);
  box(B,m.under,[0,34.4,4],[28,3.6,150],bv(.6,.4));
  // The bow steps down and out in four blocks.
  box(B,m.hull,[0,45.6,85],[60,13.6,34],bv(2.2,1.6),undefined,[.86,.9]);
  box(B,m.hull2,[0,38,87.6],[54,5.6,34],bv(1.4,1),undefined,[1.06,1]);
  box(B,m.hull3,[0,53,78],[44,3,42],bv(.8,.6),undefined,[.9,.92]);
  box(B,m.hull,[0,55.4,73],[33,3.4,38],bv(.8,.6),undefined,[.86,.88]);
  box(B,m.hull2,[0,57.6,66],[23,1.8,24],bv(.4,.3),undefined,[.88,.88]);
  // Control tower: a band of windows on three sides.
  box(B,m.iron,[0,55.5,90.6],[27,2.1,2.4],bv(.3,.2),[-.2,0,0]);
  for(let i=0;i<n(9,9,5,3);i++){const k=n(9,9,5,3);box(B,m.pane,[(i-(k-1)/2)*25/k,55.6,91.85],[25/k-.6,1.4,.5],0,[-.2,0,0]);}
  for(const e of sides){box(B,m.iron,[e*15.6,55.3,77],[1.4,1.9,22],0,[0,0,e*.3]);for(let i=0;i<n(6,6,3,1);i++){const k=n(6,6,3,1);box(B,m.pane,[e*16.25,55.4,77+(i-(k-1)/2)*21/k],[.4,1.3,21/k-.7],0,[0,0,e*.3]);}}
  for(const x of [-7.6,-2.6,2.6,7.6])box(B,x*x>50?m.hull2:m.iron,[x,59,58],[3.2,3.4,10],bv(.5,.4),undefined,[.7,.8]);
  for(const e of sides){box(B,m.hull2,[e*18.6,53.6,-74],[13,5.4,30],bv(1.2,1),undefined,[.85,.92]);box(B,m.hull,[e*18.6,56.7,-76],[8,1.6,18],bv(.4,.3),undefined,[.85,.9]);}
  box(B,m.ray,[0,60.6,57],[.9,.7,.9]);
  // Bow face: three sunk bays in a frame, a slit of light and guns.
  fine(2,()=>{
    for(const x of [-19,0,19]){box(B,m.void,[x,45,101.1],[14,7,1.6],0,[-.07,0,0]);for(const u of sides){box(B,m.hull2,[x+u*7.4,45,101.7],[1.2,8.6,2],bv(.2,.15),[-.07,0,0]);box(B,m.hull3,[x,45+u*3.9,101.7-u*.3],[15.6,1.1,2],bv(.2,.15),[-.07,0,0]);}}
    for(const x of [-19,19])box(B,m.glow,[x,45,102],[9,.7,.4]);
    box(B,m.iron,[0,45,102],[8,3.6,.6],.1);box(B,m.ray,[0,45,102.4],[2,.5,.3]);
    for(let i=0;i<8;i++)for(const e of sides)box(B,tone(i*5+(e>0?2:0)),[e*11.6,52.6,-66+i*17],[5.4,.5,15.6],bv(.1,0));
    // Side wall: ribs, sunk panels and a row of small lit windows.
    for(const e of sides)for(let i=0;i<6;i++){box(B,i%2?m.hull3:m.hull2,[e*22,43,-36+i*15],[1.6,9,12.6],bv(.2,.15),[0,0,e*.22]);box(B,m.iron,[e*22.6,43,-28.5+i*15],[2,12,1],bv(.2,0),[0,0,e*.22]);}
    // Windows of the crew rooms: a long band, a pair, single ones.
    for(const e of sides)for(const [z,l] of [[52,9],[45,2.2],[41.5,2.2],[18,1.4],[-6,5.5],[-13,1.4],[-41,2.2],[-60,7]])box(B,m.teal,[e*16.4,50.9,z],[.5,.6,l],0,[0,0,e*.4]);
  });
  fine(1,()=>{
    for(const x of [-15,-9,9,15])cyl(B,m.iron,[x,57.4,94],.35,9,'z',.25,16);
    for(const [x,y,z,h] of [[-7.6,60,58,1.7],[7.6,60,58,1.7],[-9,57.4,68,7],[9.5,57.2,66,6.6],[-18.6,57.5,-80,6.4],[18.6,57.5,-70,5]])cyl(B,m.iron,[x,Math.min(y+h/2,60.8-h/2),z],.17,h,'y',.08,14);
    for(let i=0;i<14;i++)box(B,m.iron,[0,54.4,-74+i*9.6],[7.4,.7,1.2],.1);
    for(const e of sides){line(B,m.iron,[[e*5.6,54.5,56],[e*5.6,54.5,0],[e*5.6,54.5,-80]],.5,7,2);line(B,m.steel,[[e*14.6,52.7,54],[e*15,52.8,0],[e*14.6,52.7,-56]],.4,7,2);line(B,m.iron,[[e*17.6,34.4,60],[e*17.6,34.4,0],[e*17.6,34.4,-62]],.9,8,2);}
    for(let i=0;i<6;i++)for(const e of sides)box(B,m.white,[e*9,32.5,-48+i*18],[1.6,.3,3]);
    for(let i=0;i<9;i++)box(B,m.iron,[0,32.6,-60+i*16],[25,.7,1.4],.1);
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
  weathered(g,[m.hull,m.hull2,m.hull3,m.under,m.skin,m.tip],{foot:4,lies:.08,runs:.12});
}

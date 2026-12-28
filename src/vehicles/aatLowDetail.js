import {box,cylinder,group,loft,mix,sides,tube,V} from '../model/geometry.js';
import {fittings} from './fittings.js';
import {plating} from './panels.js';

// Close fittings of the low AAT hull: plate joints, vents, hatches, rams and
// openings. Sizes are in metres. Every part sits on the surface it serves.
// Distant builds leave this file out.
const K=1669.05/9.19,m3=p=>p.map(n=>n*K);
const {grille,hatch}=fittings(.24,{stud:'plate',rim:'plate'});
const B=(g,mat,p,d,r=0,rot)=>box(g,mat,m3(p),m3(d),r*K,rot);
const C=(g,mat,p,r,h,axis,n=10)=>cylinder(g,mat,m3(p),r*K,h*K,axis,r*K,n);
const T=(g,mat,pts,r,n=6,sub=4)=>tube(g,mat,pts.map(m3),r*K,false,n,sub);
// Flat working plane. U and V are metres along the two given directions.
const flat=(g,o,a,b)=>plating(g,(u,v)=>m3(o.map((n,i)=>n+u*a[i]+v*b[i])));

// Six-sided bolt heads along a line. The hidden foot has no cap.
function bolts(g,mat,p,[u0,v0],[u1,v1],n,lift,r=.011) {
  for(let i=0;i<n;i++) {
    const t=n>1?i/(n-1):.5,a=V(...p.sample(mix(u0,u1,t),mix(v0,v1,t),lift*K));
    const up=V(...p.sample(mix(u0,u1,t),mix(v0,v1,t),(lift+.02)*K)).sub(a).normalize();
    const h=group(g,'Bolt',a.toArray());h.quaternion.setFromUnitVectors(V(0,1,0),up);
    loft(h,mat,[[-.002*K,r*K],[r*.8*K,r*.82*K]],null,6,[false,true]);
  }
}

// U is the bearing from the bow, V climbs from the lip to the hull.
export function deckFittings(h,m,deck) {
  const p=plating(h,(a,v)=>m3(deck(a,v)));
  for(const s of sides) {
    const at=(a,b,c,d)=>s>0?[a,b,c,d]:[-b,-a,c,d],u=a=>s*a;
    grille(h,m,p,at(.335,.425,.52,.74),2.9,5,{axis:'y',along:'u'});
    grille(h,m,p,at(.56,.65,.5,.74),4.7,6,{axis:'y',along:'u'});
    hatch(h,m,p,at(.68,.76,.52,.76),4.7,{axis:'y',door:m.plate});
    hatch(h,m,p,at(.665,.75,.12,.31),2.9,{axis:'y',door:m.skin});
    // A second layer on the wide plates, with a real step at its rim.
    for(const [a,b,c,d,l,mat] of [[.05,.155,.12,.32,.03,m.plate],[.06,.24,.5,.8,.042,m.skin],[.84,.96,.5,.8,.032,m.skin],[.84,.965,.12,.31,.04,m.plate]])
      p.tile(mat,...at(a,b,c,d),l*K,5,3,.016*K);
    p.tile(m.black,...at(.455,.49,.54,.72),.0175*K,1,2,.2);
    p.tile(m.black,...at(.875,.925,.18,.2),.0415*K,3,1,.2);
    p.tile(m.black,...at(.875,.925,.23,.25),.0415*K,3,1,.2);
    // Bolts beside the joints of both rings.
    for(const [a,b,v,n,l] of [[.025,.19,.375,7,.016],[.64,.79,.375,6,.016],[.82,.985,.375,6,.024],[.025,.29,.445,8,.026],[.32,.51,.445,6,.016],[.54,.78,.445,8,.026],[.81,.985,.445,6,.016],[.025,.19,.055,7,.016],[.64,.79,.055,6,.016],[.82,.985,.055,6,.024]])
      bolts(h,m.plate,p,[u(a),v],[u(b),v],n,l);
    for(const [a,l] of [[.292,.026],[.782,.026],[.808,.016],[.986,.016]])bolts(h,m.plate,p,[u(a),.5],[u(a),.88],5,l);
    // Upright joints divide the blade into heavy segments.
    const blade=plating(h,(a,v)=>{const q=deck(a,.034);return m3([q[0],mix(-.05,.17,v),Math.max(.3,q[2])]);});
    for(const a of [.12,.3,.48,.64,.78,.9])blade.tile(m.black,u(a)-.0035,u(a)+.0035,.02,.98,.004*K,1,1,.2);
    for(const [a,b] of [[.14,.28],[.32,.46],[.66,.76],[.8,.885]])blade.tile(m.edge,...at(a,b,.18,.78),.014*K,4,1,.02*K);
    // Rear face: two exhaust slots and an access plate.
    const stern=flat(h,[0,0,.3],[-1,0,0],[0,1,0]);
    for(const [x0,x1] of [[2.0,2.75],[2.9,3.2]]) {
      const [a,b]=s>0?[-x1,-x0]:[x0,x1];
      stern.tile(m.edge,a,b,.0,.3,.02*K,1,1,.03*K);
      stern.tile(m.black,a+.05,b-.05,.05,.25,.022*K,1,1,.2);
      for(let i=0;i<3;i++)stern.tile(m.plate,a+.05,b-.05,.075+i*.06,.1+i*.06,.036*K,1,1,.014*K);
    }
  }
}

// Flank of the hull. SHELL gives a point from climb and station.
export function flankFittings(side,m,shell,[z0,z1]) {
  const v=z=>(z-z0)/(z1-z0),p=plating(side,(u,t)=>m3(shell(u,mix(z0,z1,t))));
  const at=(a,b,c,d)=>[a,b,v(c),v(d)],lift=.055*K;
  hatch(side,m,p,at(.3,.72,.55,1.05),lift,{door:m.skin});
  grille(side,m,p,at(.36,.66,-.3,.25),lift,7);
  p.tile(m.plate,...at(.22,.62,1.3,1.95),lift+.018*K,2,4,.02*K);
  p.tile(m.black,...at(.3,.36,1.42,1.8),lift+.019*K,1,2,.2);
  p.tile(m.black,...at(.46,.52,1.42,1.8),lift+.019*K,1,2,.2);
  for(const [a,b,n] of [[[.12,-.1],[.12,2.2],15],[[.88,-.55],[.88,1.9],15]])bolts(side,m.plate,p,[a[0],v(a[1])],[b[0],v(b[1])],n,.055);
  bolts(side,m.plate,p,[.2,v(2.24)],[.8,v(1.93)],5,.055);
  grille(side,m,p,at(.3,.7,-1.45,-.95),.04*K,5);
  // Conduit below the armor, on clamps, and a crew rail near the roof.
  const run=[-.2,.4,1,1.6,2.2].map(z=>p.sample(.005,v(z),.035*K));
  tube(side,m.under,run,.022*K,false,6,4);
  for(const q of run.slice(1,-1))box(side,m.edge,q,m3([.05,.07,.05]),.5);
  const rail=[1.15,1.35,1.55].map(z=>p.sample(.8,v(z),lift+.05*K));
  tube(side,m.steel,rail,.012*K,false,6,2);
  for(const z of [1.17,1.53])p.tile(m.edge,.77,.83,v(z)-.004,v(z)+.004,lift+.05*K,1,1,.05*K);
}

// Roof hood, prow keel and pilot dome.
export function roofFittings(h,m,dome) {
  const p=flat(h,[0,2.985,0],[1,0,0],[0,0,-1]);
  for(const s of sides) {
    const at=(a,b,c,d)=>s>0?[a,b,c,d]:[-b,-a,c,d];
    hatch(h,m,p,at(.05,.27,-.1,.28),0,{axis:'y',door:m.skin});
    grille(h,m,p,at(.05,.27,.42,.82),0,5,{axis:'y'});
    const q=flat(h,[0,2.93,0],[1,0,0],[0,0,-1]);
    bolts(h,m.plate,q,[s*.41,-.1],[s*.41,1.4],9,0);
    q.tile(m.skin,...at(.1,.38,1.02,1.4),.03*K,1,1,.03*K);
    q.tile(m.black,...at(.15,.33,1.1,1.14),.0315*K,1,1,.2);
    q.tile(m.black,...at(.15,.33,1.22,1.26),.0315*K,1,1,.2);
  }
  // Pilot's dome: a bolted seat ring and a hooded strip with three lenses.
  const top=(x,y)=>.03+.2*Math.sqrt(Math.max(0,1-(x/.35)**2-(y/.485)**2));
  for(let i=0;i<16;i++) {
    const a=(i+.5)*Math.PI/8;
    C(dome,m.plate,[.352*Math.sin(a),.482*Math.cos(a),.075],.012,.05,'z',6);
  }
  B(dome,m.edge,[0,.2,top(0,.2)-.005],[.34,.085,.05],.012,[-.16,0,0]);
  for(const x of [-.1,0,.1]) {
    C(dome,m.black,[x,.2,top(0,.2)+.018],.026,.02,'z',12);
    C(dome,m.steel,[x,.2,top(0,.2)+.024],.012,.016,'z',8);
  }
  for(const s of sides) {
    B(h,m.black,[s*.075,1.66,2.985],[.05,.2,.03],0,[-.57,0,0]);
    B(h,m.steel,[s*.3,1.02,3.5],[.07,.06,.14],.012,[.3,0,0]);
  }
}

// Collars, hoses and piston rings of one lift cylinder. Y runs up the slant.
export function liftFittings(e,m,s) {
  for(const [y,r,t] of [[.08,.422,.05],[.56,.422,.05],[1.78,.45,.06],[2.2,.462,.05]])cylinder(e,m.edge,[0,y*K,0],r*K,t*K,'y',r*K,18);
  for(const y of [.8,1.0,1.38,1.58])cylinder(e,m.gun,[0,y*K,0],.262*K,.04*K,'y',.262*K,16);
  for(let i=0;i<8;i++){const a=s*Math.PI/2+(i-3.5)*.42;for(const y of [.32,1.98])C(e,m.plate,[(y<1?.41:.448)*Math.sin(a),y,(y<1?.41:.448)*Math.cos(a)],.017,.03,s*Math.sin(a)>.7?'x':'z',6);}
  for(const d of sides)T(e,m.under,[[s*.24,.6,d*.24],[s*.27,.95,d*.27],[s*.27,1.35,d*.27],[s*.24,1.72,d*.24]],.024,6,3);
}

// Tail block, neck and the inclined keel under them.
export function tailFittings(rear,m) {
  for(const s of sides) {
    const p=flat(rear,[s*1.015,0,0],[0,s,0],[0,0,1]);
    const at=(y0,y1,z0,z1)=>s>0?[y0,y1,z0,z1]:[-y1,-y0,z0,z1];
    grille(rear,m,p,at(2.0,2.26,-3.18,-2.86),.018*K,5,{along:'v'});
    hatch(rear,m,p,at(2.0,2.26,-3.74,-3.46),.018*K,{door:m.skin});
    for(const y of [1.925,2.3])bolts(rear,m.plate,p,[s*y,-3.26],[s*y,-2.9],4,.018);
    bolts(rear,m.plate,p,[s*2.3,-3.98],[s*2.3,-3.44],5,.018);
    // Feed pipes from the neck to the block.
    for(const [y,r] of [[2.3,.035],[2.18,.028],[2.08,.028]])T(rear,m.gun,[[s*.68,y,-1.98],[s*.76,y,-2.2],[s*.79,y,-2.45],[s*.76,y,-2.62]],r,7,3);
    B(rear,m.steel,[s*.78,2.17,-4.26],[.16,.2,.05],.015);
    C(rear,m.black,[s*.78,2.17,-4.285],.05,.02,'z',12);
  }
  for(let i=0;i<9;i++)B(rear,m.plate,[-.56+i*.14,2.24,-4.29],[.035,.13,.03]);
  const under=flat(rear,[0,1.527,0],[-1,0,0],[0,0,-1]);
  grille(rear,m,under,[-.42,.42,2.98,3.42],0,6,{axis:'y'});
}
export function keelFittings(h,m) {
  // The slope from the skirt to the tail, seen from behind and from below.
  const dz=-2.0,dy=1.36,l=Math.hypot(dz,dy),p=flat(h,[0,.66,-.41],[-1,0,0],[0,dy/l,dz/l]);
  for(const s of sides) {
    const at=(a,b,c,d)=>s>0?[a,b,c,d]:[-b,-a,c,d];
    p.tile(m.edge,...at(.56,.7,.1,2.25),.05*K,1,1,.05*K);
    for(const [x,r] of [[.4,.045],[.28,.03]])T(h,m.gun,[0,.7,1.4,2.2].map(v=>p.sample(s*x,v,.05*K).map(n=>n/K)),r,7,1);
    for(const v of [.35,1.05,1.75])p.tile(m.steel,...at(.2,.5,v,v+.07),.11*K,1,1,.11*K);
  }
  for(const v of [.2,.85,1.5])p.tile(m.under,-.16,.16,v,v+.45,.07*K,1,1,.07*K);
  for(const v of [.3,.4,.5,.95,1.05,1.15,1.6,1.7,1.8])p.tile(m.black,-.11,.11,v,v+.045,.072*K,1,1,.2);
}

// Swept arm: root collar, top plate, feed line. Gun box: slots and a ram.
export function armFittings(fixed,box0,m,ringAt) {
  const p=plating(fixed,(u,t)=>{const r=ringAt(t),a=r[1],b=r[2];return m3(a.map((n,j)=>mix(n,b[j],u)));});
  p.tile(m.skin,.14,.86,.2,.52,.02*K,1,1,.022*K);
  p.tile(m.plate,.16,.84,.58,.9,.016*K,1,1,.02*K);
  for(let i=0;i<4;i++)p.tile(m.black,.3,.7,.26+i*.055,.28+i*.055,.0215*K,1,1,.2);
  bolts(fixed,m.plate,p,[.2,.62],[.2,.86],4,.016,.01);bolts(fixed,m.plate,p,[.8,.62],[.8,.86],4,.016,.01);
  const under=[.12,.4,.7,.96].map(t=>{const r=ringAt(t),a=r[2],b=r[3];return a.map((n,j)=>mix(n,b[j],.5)-(j===2?.03:0));});
  T(fixed,m.under,under,.022,6,3);
  for(const d of sides) {
    for(let i=0;i<5;i++)B(box0,m.black,[d*.139,.1,-.32+i*.07],[.004,.11,.03]);
    B(box0,m.plate,[d*.138,.09,.16],[.014,.14,.26],.004);
    for(const z of [-.3,-.06,.16])C(box0,m.plate,[d*.12,-.14,z],.012,.02,'x',6);
  }
  C(box0,m.edge,[0,.23,-.22],.035,.34,'z',10);
  C(box0,m.steel,[0,.23,.05],.02,.24,'z',8);
}

// Turret: roof plates, flank fittings, launchers, breech and barrel.
export function turretFittings(h,m,w) {
  const roof=flat(h,[0,.425,0],[1,0,0],[0,0,-1]);
  for(const s of sides) {
    const at=(a,b,c,d)=>s>0?[a,b,c,d]:[-b,-a,c,d];
    roof.tile(m.skin,...at(.69,.95,-.1,.3),.02*K,1,1,.02*K);
    grille(h,m,roof,at(.73,.91,-.04,.24),.02*K,4,{axis:'y'});
    bolts(h,m.plate,roof,[s*.93,.4],[s*.72,1.02],5,0,.012);
    const p=flat(h,[s*w,0,0],[0,s,0],[0,0,1]);
    const on=(y0,y1,z0,z1)=>s>0?[y0,y1,z0,z1]:[-y1,-y0,z0,z1];
    p.tile(m.plate,...on(.05,.24,.24,.64),.016*K,1,1,.018*K);
    for(let i=0;i<4;i++)p.tile(m.black,...on(.08,.21,.31+i*.075,.345+i*.075),.0175*K,1,1,.2);
    bolts(h,m.plate,p,[s*.045,-.16],[s*.045,.18],4,0);
    // Three short launch tubes on the front chamfer.
    for(let i=0;i<3;i++) {
      const a=[s*(1.0+i*.075),.33,.76-i*.075],b=[s*(1.06+i*.075),.41,.87-i*.075];
      T(h,m.edge,[a,b],.034,10,1);
      T(h,m.black,[b.map((n,j)=>mix(a[j],n,.98)),b.map((n,j)=>mix(a[j],n,1.03))],.024,8,1);
    }
    // Cable from the hull into the cheek.
    T(h,m.under,[[s*.75,.36,.3],[s*.79,.4,.55],[s*.76,.34,.85],[s*.7,.3,1.0]],.02,6,3);
  }
}
export function gunFittings(gun,m) {
  for(const s of sides) {
    // Recoil rams: a sleeve on the housing and a rod held by a lug.
    C(gun,m.edge,[s*.17,.17,.62],.045,.34,'z',10);
    C(gun,m.steel,[s*.17,.17,.86],.024,.2,'z',8);
    B(gun,m.edge,[s*.13,.13,.98],[.15,.13,.07],.012);
    B(gun,m.black,[s*.348,.02,-.35],[.02,.12,.5]);
    for(let i=0;i<3;i++)B(gun,m.plate,[s*.352,.02,-.5+i*.15],[.03,.13,.05]);
    T(gun,m.under,[[s*.3,-.06,.45],[s*.2,-.1,.85],[s*.1,-.085,1.3],[s*.07,-.06,1.6]],.018,6,3);
  }
  for(let i=0;i<4;i++)B(gun,m.black,[0,.302,-.36+i*.13],[.4,.012,.05]);
  for(const z of [2.0,2.35,2.7])C(gun,m.edge,[0,0,z],.09,.05,'z',14);
  for(let i=0;i<6;i++)C(gun,m.under,[0,0,3.55+i*.085],.074,.035,'z',12);
  T(gun,m.under,[[0,.085,1.7],[0,.1,2.0],[0,.1,2.7],[0,.09,3.3]],.014,6,3);
}

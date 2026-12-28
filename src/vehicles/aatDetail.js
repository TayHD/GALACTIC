import {box,cylinder,mix,ring,sides,tube} from '../model/geometry.js';
import {rivet} from './chassis.js';
import {fittings} from './fittings.js';
import {plating} from './panels.js';

// The AAT is drawn at about 5.5 mm per unit. Fittings are cut a little large,
// because the game looks down on this tank from a distance.
const {chips,doubler,grille,hatch,hose,studs,stencil}=fittings(.26,{stud:'plate',rim:'plate'});
const y='y';

// Deck of the flared skirt. U is the bearing from the bow in radians and V
// climbs from the lower lip to the casemate.
export function deckDetail(h,m,nose) {
  const p=plating(h,nose);
  for(const d of sides) {
    const at=(a,b,c,e)=>d>0?[a,b,c,e]:[-b,-a,c,e],u=a=>d*a;
    // Service points on the wide outer course. Each plate carries another set.
    hatch(h,m,p,at(.205,.33,.575,.69),8.5,{axis:y,door:m.plate});
    doubler(h,m,m.plate,p,at(.35,.415,.56,.75),11,{axis:y,nu:3});
    grille(h,m,p,at(.49,.62,.575,.7),11.5,6,{axis:y,along:'u'});
    doubler(h,m,m.skin,p,at(.655,.8,.56,.75),14,{axis:y});
    doubler(h,m,m.skin,p,at(.835,.95,.565,.65),14,{axis:y,nv:3});
    for(let i=0;i<5;i++)p.tile(m.black,...at(.86+i*.017,.868+i*.017,.685,.735),11.4,1,2,1);
    doubler(h,m,m.plate,p,at(1.03,1.12,.56,.75),11,{axis:y});
    hatch(h,m,p,at(1.15,1.24,.655,.745),8.5,{axis:y,door:m.plate});
    stencil(p,m.pale,u(1.195)-.022,.585,8.5,[.044,.0055],2);
    grille(h,m,p,at(1.32,1.42,.6,.69),11.5,5,{axis:y,along:'u'});
    doubler(h,m,m.skin,p,at(1.445,1.53,.565,.755),14,{axis:y,nu:3});
    // Inner course, below the casemate.
    for(const [a,b] of [[.2,.3],[.56,.7],[.8,.93],[1.05,1.2],[1.33,1.48]])doubler(h,m,m.plate,p,at(a,b,.815,.925),11,{axis:y,nv:3});
    grille(h,m,p,at(.33,.41,.82,.91),8.5,5,{axis:y,along:'u'});
    // Fastener lines beside every joint.
    for(const [v,lift] of [[.546,10],[.765,10],[.801,8.3],[.94,8.3]])
      studs(h,m,p,[u(.19),v],[u(1.54),v],34,lift,{axis:y,r:1.9,mat:m.plate});
    for(const a of [.18,.42,.46,.975,1.02,1.255,1.3,1.54])studs(h,m,p,[u(a),.56],[u(a),.755],7,10.5,{axis:y,r:1.9,mat:m.plate});
    studs(h,m,p,[u(.07),.504],[u(.37),.504],8,6.2,{axis:y,r:1.8,mat:m.plate});
    for(const [a,b] of [[1.035,1.255],[1.305,1.535]])studs(h,m,p,[u(a),.504],[u(b),.504],7,6.2,{axis:y,r:1.8,mat:m.plate});
    // Lifting eyes and grab rails, set on doubled feet.
    for(const [a,v] of [[.44,.65],[.995,.65],[1.275,.65]]) {
      p.tile(m.edge,u(a)-.013,u(a)+.013,v-.03,v+.03,10,2,3,5);
      p.line(m.steel,u(a),v-.022,u(a),v+.022,14.5,1.7,6);
    }
    for(const [a,b] of [[.6,.93],[1.04,1.22]]) {
      p.line(m.steel,u(a),.742,u(b),.742,20,1.55,10);
      for(let i=0;i<4;i++){const s=p.sample(u(mix(a,b,.04+i*.306)),.742,14);cylinder(h,m.edge,s,2.1,13,y,2.1,8);}
    }
    // Between and beside the launch mouths.
    for(const a of [1.17,1.375])for(const [v,w] of [[.1,.16],[.3,.37]])doubler(h,m,m.plate,p,at(a,a+.14,v,w),8.5,{axis:y,nv:2});
    for(const a of [1.19,1.4])for(let i=0;i<4;i++)p.tile(m.black,...at(a+i*.026,a+.014+i*.026,.2,.265),7.5,1,2,1);
    for(let i=0;i<3;i++)stencil(p,m.pale,u([.5,.7,.9][i])-.02,.452,1.6,[.04,.005],i+1);
    stencil(p,m.pale,u(.72)-.03,.785,8.4,[.06,.0045],2);
    stencil(p,m.pale,u(1.09)-.02,.722,16.2,[.04,.0045],3);
    // Traffic, sand and shell exhaust have worn the edges of the armor.
    chips(h,p,m.bare,[[u(.19),.541,u(1.54),.541],[u(.19),.77,u(1.54),.77]],11.6,51+d,{density:34,su:.028,sv:.012});
    chips(h,p,m.bare,[[u(.05),.02,u(1.53),.02],[u(.05),.031,u(1.53),.031]],7.4,55+d,{density:36,su:.03,sv:.013});
    chips(h,p,m.bare,[.43,.45,.985,1.01,1.265,1.29].map(a=>[u(a),.55,u(a),.76]),11.6,59+d,{density:6,su:.014,sv:.022});
  }
  grille(h,m,p,[-.055,.055,.565,.665],13.5,6,{axis:y});
  studs(h,m,p,[-.118,.55],[-.118,.725],6,13.2,{axis:y,r:2,mat:m.plate});
  studs(h,m,p,[.118,.55],[.118,.725],6,13.2,{axis:y,r:2,mat:m.plate});
  chips(h,p,m.bare,[[-.12,.537,.12,.537]],13.6,63,{density:9,su:.024,sv:.011});
}

// Flank of the casemate. U climbs, V runs from the stern to the bow.
export function flankDetail(side,m,width) {
  const Y0=250,Y1=690,Z0=-400,Z1=300;
  const p=plating(side,(u,v)=>{const y=mix(Y0,Y1,u),z=mix(Z0,Z1,v);return [width(z,y),y,z];});
  const at=(a,b,c,d)=>[(a-Y0)/(Y1-Y0),(b-Y0)/(Y1-Y0),(c-Z0)/(Z1-Z0),(d-Z0)/(Z1-Z0)];
  const pt=(y,z)=>{const [u,,v]=at(y,y,z,z);return [u,v];};
  hatch(side,m,p,at(545,632,-335,-226),13.5,{door:m.skin});
  grille(side,m,p,at(552,636,-192,-54),13.5,8);
  doubler(side,m,m.skin,p,at(482,532,-205,-34),16);
  grille(side,m,p,at(340,430,-92,-34),11.5,5);
  doubler(side,m,m.plate,p,at(395,436,-168,-106),14,{nu:3,nv:3});
  doubler(side,m,m.plate,p,at(322,392,166,226),16,{nu:3});
  for(const [a,b,n] of [[[640,-360],[664,-205],8],[[664,-190],[628,-30],8],[[478,-215],[478,-28],9],[[440,-190],[440,-30],9],
    [[260,-40],[281,262],14],[[284,-40],[303,268],14],[[566,36],[540,108],4],[[470,30],[470,140],5]])
    studs(side,m,p,pt(...a),pt(...b),n,14,{r:2,mat:m.plate});
  // Conduit in the joint between the courses, and a field telephone box.
  hose(side,m,p,[pt(459,-300),pt(461,-200),pt(459,-110),pt(461,-30),pt(450,4)],6,3.1,m.under);
  p.tile(m.edge,...at(380,436,40,84),14,3,3,16);p.tile(m.skin,...at(385,431,45,79),17,3,3,4);
  p.line(m.steel,...pt(396,72),...pt(420,72),19,1.3,4);
  stencil(p,m.pale,pt(500,0)[0],pt(500,-188)[1],18.4,[.05,.006],3);
  stencil(p,m.pale,pt(340,0)[0],pt(340,186)[1],18.4,[.05,.006],2);
  // Grab rail for the crew, above the side hatch.
  p.line(m.steel,...pt(520,30),...pt(620,30),24,1.7,8);
  for(const y of [526,614])cylinder(side,m.edge,p.sample(...pt(y,30),17),2.3,14,'x',2.3,8);
  chips(side,p,m.bare,[[...pt(646,-370),...pt(668,-205)],[...pt(668,-200),...pt(634,-24)],[...pt(473,-220),...pt(473,-24)],
    [...pt(444,-200),...pt(444,-24)],[...pt(257,-40),...pt(279,268)],[...pt(286,-55),...pt(306,278)]],13.6,71,{density:9,su:.02,sv:.022});
  chips(side,p,m.bare,[[...pt(634,-24),...pt(476,-24)],[...pt(560,112),...pt(380,248)]],13.6,75,{density:9,su:.034,sv:.012});
}

// Roof plates over the crew, read from above in play.
export function roofDetail(h,m,p) {
  for(const s of sides) {
    const q=(a,b,c,d)=>s>0?[a,b,c,d]:[-b,-a,c,d];
    hatch(h,m,p,q(.035,.098,.4,.62),11,{axis:y,door:m.skin});
    doubler(h,m,m.skin,p,q(.03,.115,.7,.9),13,{axis:y});
    studs(h,m,p,[s*.015,.34],[s*.015,.94],9,10,{axis:y,r:1.9,mat:m.plate});
    studs(h,m,p,[s*.128,.34],[s*.128,.94],9,10,{axis:y,r:1.9,mat:m.plate});
    chips(h,p,m.bare,[[s*.012,.31,s*.13,.31],[s*.13,.32,s*.13,.95]],10.4,81+s,{density:10,su:.012,sv:.03});
  }
}

// The pilot cover stays smooth. A bolted rim holds it and a sensor strip
// with three lenses looks out near the top.
export function domeDetail(cab,m) {
  const at=(x,y0)=>11+47*Math.sqrt(Math.max(0,1-(x/97)**2-(y0/118)**2));
  for(let i=0;i<26;i++) {
    const a=(i+.5)*Math.PI/13,x=90*Math.sin(a),y0=110*Math.cos(a);
    rivet(cab,m,[x,y0,at(x,y0)],2.2,'z',m.plate);
  }
  for(let i=-2;i<=2;i++)box(cab,m.plate,[i*13,72,at(i*13,72)+.5],[12,17,7],1.5);
  for(const x of [-22,0,22]) {
    cylinder(cab,m.under,[x,72,at(x,72)+4],5.5,4,'z',5.5,16);
    cylinder(cab,m.black,[x,72,at(x,72)+5.5],3.8,3,'z',3.8,14);
  }
}

// Armor courses of the turret. The front stays clear for the gun.
export function turretDetail(h,m,p) {
  for(const s of sides) {
    const q=(a,b,c,d)=>s>0?[a,b,c,d]:[1-b,1-a,c,d],u=a=>s>0?a:1-a;
    hatch(h,m,p,q(.3,.35,.37,.7),8.8,{door:m.plate});
    grille(h,m,p,q(.355,.392,.38,.7),8.8,5,{along:'u'});
    doubler(h,m,m.plate,p,q(.418,.482,.36,.72),12);
    for(let i=0;i<3;i++)p.tile(m.black,...q(.268+i*.007,.271+i*.007,.42,.68),9.4,1,3,1);
    for(const v of [.32,.77])studs(h,m,p,[u(.21),v],[u(.49),v],22,8.2,{r:1.8,mat:m.plate});
    studs(h,m,p,[u(.21),.17],[u(.49),.17],20,6.4,{r:1.8,mat:m.plate});
    stencil(p,m.pale,u(s>0?.204:.216),.5,9.3,[.012,.03],3);
    // Smoke launchers sit in the waist groove, ahead of the first plate.
    for(let i=0;i<3;i++) {
      const a=p.sample(u(.135+i*.021),.5,4),b=p.sample(u(.135+i*.021),.68,25);
      tube(h,m.edge,[a,a.map((n,j)=>mix(n,b[j],.5)),b],6.2,false,12);
      tube(h,m.black,[b.map((n,j)=>mix(n,a[j],.06)),b.map((n,j)=>n+(b[j]-a[j])*.03)],4.6,false,10);
    }
    p.tile(m.under,...q(.12,.19,.4,.58),6,5,3,6);
    chips(h,p,m.bare,[[u(.2),.295,u(.49),.295],[u(.2),.79,u(.49),.79]],9.15,87+s,{density:22,su:.012,sv:.03});
    chips(h,p,m.bare,[[u(.2),.05,u(.49),.05]],7.4,91+s,{density:14,su:.012,sv:.03});
  }
  // Fastened roof ring around the cupola.
  for(let i=0;i<28;i++) {
    const a=(i+.5)*Math.PI/14;
    if(Math.abs(Math.sin(a))<.3&&Math.cos(a)>0)continue;
    rivet(h,m,[134*Math.sin(a),133,-24+134*Math.cos(a)],2.2,y,m.plate);
  }
}

// Breech, sleeve clamps and the power lead of the main gun.
export function gunDetail(g,m,hood,barrel) {
  for(const s of sides) {
    for(let i=0;i<6;i++)rivet(hood,m,[s*mix(58,33,i/5),mix(-20,198,i/5),-11],2.4,'z',m.edge);
    box(hood,m.edge,[s*30,-12,-12],[34,20,5],1);
    for(let i=0;i<3;i++)box(hood,m.black,[s*(20+i*10),-12,-15],[5,13,2],0);
    tube(g,m.under,[[s*58,30,-20],[s*62,40,40],[s*50,36,110],[s*31,25,190],[s*17,16,262]],3.4,false,8);
    for(const [x,y0,z] of [[62,40,40],[50,36,110],[31,25,190]])ring(g,m.edge,[s*x,y0,z],4.6,1.5,'z',10);
  }
  for(const z of [342,430,518]) {
    cylinder(barrel,m.edge,[0,0,z],20.6,9,'z',20.6,24);
    for(let i=0;i<6;i++){const a=i*Math.PI/3+.3;rivet(barrel,m,[20.6*Math.sin(a),20.6*Math.cos(a),z],2,'z',m.under);}
  }
  for(let i=0;i<7;i++)cylinder(barrel,m.under,[0,0,650+i*15],13.2,6,'z',13.2,20);
  tube(barrel,m.under,[[0,19,322],[0,23,380],[0,22,470],[0,21,560]],2.4,false,8);
}

// Pivot fasteners, a recoil ram and the feed of each repeater group.
export function repeaterDetail(fixed,cradle,m) {
  for(const [x,r] of [[96,68],[199,43]])for(let i=0;i<12;i++) {
    const a=i*Math.PI/6;
    rivet(fixed,m,[x,r*Math.sin(a),r*Math.cos(a)],2.3,'x',m.plate);
  }
  for(let i=0;i<5;i++)box(fixed,m.black,[118+i*13,61-i*4.6,0],[5,5,36-i*3],0);
  for(const s of sides) {
    tube(cradle,m.under,[[s*18,-4,-50],[s*29,-8,-20],[s*28,-14,30],[s*19,-17,70]],2.7,false,8);
    for(let i=0;i<4;i++)rivet(cradle,m,[s*26.5,6,-32+i*24],2.2,'x',m.under);
  }
  cylinder(cradle,m.edge,[0,30,20],6,74,'z',6,14);cylinder(cradle,m.steel,[0,30,64],3.4,26,'z',3.4,10);
  for(let i=0;i<4;i++)box(cradle,m.black,[0,24,-38+i*10],[20,5,4],0);
}

// Engine deck, both courses, plus the lift cylinders below it.
export function sternDetail(rear,m,p) {
  for(const s of sides) {
    const q=(a,b,c,d)=>s>0?[a,b,c,d]:[-b,-a,c,d],u=a=>s*a;
    grille(rear,m,p,q(.045,.118,.6,.88),9.8,7,{along:'u'});
    hatch(rear,m,p,q(.165,.23,.6,.88),9.8,{door:m.plate});
    grille(rear,m,p,q(.278,.35,.6,.88),9.8,7,{along:'u'});
    doubler(rear,m,m.skin,p,q(.165,.23,.09,.36),9.5);
    doubler(rear,m,m.skin,p,q(.05,.115,.1,.36),9.5);
    for(const [v,lift] of [[.56,9.7],[.92,9.7],[.4,7.2],[.06,7.2]])studs(rear,m,p,[u(.035),v],[u(.365),v],22,lift,{r:1.9,mat:m.plate});
    stencil(p,m.pale,u(s>0?.128:.14),.7,9.8,[.012,.03],1);
    chips(rear,p,m.bare,[[u(.03),.54,u(.37),.54],[u(.03),.94,u(.37),.94],[u(.03),.42,u(.37),.42]],9.9,95+s,{density:15,su:.012,sv:.024});
  }
}
export function liftDetail(engine,m) {
  for(const d of sides) {
    for(const y0 of [128,272])for(let i=0;i<14;i++) {
      const a=i*Math.PI/7;
      rivet(engine,m,[(y0<200?72:82)*Math.sin(a),d*y0,(y0<200?72:82)*Math.cos(a)],2.4,'z',m.skin);
    }
    tube(engine,m.under,[[d*20,-250,62],[d*24,-120,78],[d*24,60,79],[d*20,240,82]],4,false,8);
  }
  for(const y0 of [-150,-40,120])box(engine,m.edge,[0,y0,78],[62,10,12],2);
}

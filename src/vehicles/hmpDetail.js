import {box,cylinder,mix,ring,sides,tube,tau} from '../model/geometry.js';
import {rivet} from './chassis.js';
import {fittings} from './fittings.js';

// The gunship is drawn at about 8 mm per unit. Frames and fasteners take the
// hull white. Dark is kept for vents, joints and working parts.
const {chips,doubler,grille,hatch,hose,studs,stencil}=fittings(.2,{stud:'plate',rim:'plate',joint:'edge'});
const y='y';

// Every sector has the same courses. U runs outward and V along the arc.
function courses(g,m,p,panels,seed) {
  for(let i=0;i<panels;i++)for(const e of [.016,.984]) {
    const v=(i+e)/panels;
    studs(g,m,p,[.335,v],[.585,v],6,8.6,{axis:y,r:1.5,mat:m.plate});
    studs(g,m,p,[.635,v],[.845,v],5,11.1,{axis:y,r:1.5,mat:m.plate});
    studs(g,m,p,[.03,v],[.285,v],5,4.8,{axis:y,r:1.5,mat:m.skin});
  }
  const n=panels*7;
  studs(g,m,p,[.324,.03],[.324,.97],n,8.6,{axis:y,r:1.4,mat:m.plate});
  studs(g,m,p,[.846,.02],[.846,.98],n,11.1,{axis:y,r:1.5,mat:m.plate});
  for(const u of [.916,.974])studs(g,m,p,[u,.01],[u,.99],n,7,{axis:y,r:1.4,mat:m.skin});
  // Junction boxes stand in the channel between the pipe clamps.
  for(let i=0;i<panels;i++)p.tile(m.gun,.865,.898,(i+.32)/panels,(i+.4)/panels,8.5,1,2,7);
  chips(g,p,m.bare,[[.852,.02,.852,.98]],10.9,seed,{density:panels*7,su:.018,sv:.05/panels});
  chips(g,p,m.bare,[[.966,.02,.966,.98]],6.8,seed+2,{density:panels*7,su:.018,sv:.05/panels});
  chips(g,p,m.bare,[[.316,.05,.316,.95],[.598,.05,.598,.95]],8.6,seed+1,{density:panels*4,su:.014,sv:.045/panels});
}

export function intakeDetail(g,m,p) {
  courses(g,m,p,2,101);
  doubler(g,m,m.plate,p,[.36,.56,.17,.31],10.6,{axis:y});
  hatch(g,m,p,[.35,.56,.62,.88],9.2,{axis:y});
  stencil(p,m.stencil,.44,.4,9,[.05,.012],3);
  studs(g,m,p,[.83,.17],[.83,.89],9,13.4,{axis:y,r:1.6,mat:m.skin});
  for(let i=0;i<5;i++)p.tile(m.black,.86,.95,.22+i*.05,.24+i*.05,13.5,2,1,1);
}

export function outerDetail(g,m,p) {
  courses(g,m,p,4,111);
  hatch(g,m,p,[.35,.56,.05,.13],9.2,{axis:y});
  doubler(g,m,m.plate,p,[.35,.56,.145,.215],10.6,{axis:y});
  grille(g,m,p,[.655,.83,.045,.125],11.7,6,{axis:y});
  doubler(g,m,m.plate,p,[.65,.83,.265,.345],13,{axis:y});
  doubler(g,m,m.plate,p,[.12,.28,.05,.2],6.6,{axis:y});
  hatch(g,m,p,[.36,.56,.6,.7],9.2,{axis:y});
  grille(g,m,p,[.35,.57,.762,.832],9.2,5,{axis:y,along:'u'});
  doubler(g,m,m.plate,p,[.11,.28,.67,.8],6.6,{axis:y});
  doubler(g,m,m.plate,p,[.755,.838,.55,.7],13,{axis:y});
  hatch(g,m,p,[.75,.84,.79,.92],11.7,{axis:y,pull:false});
  // The blue roads are bolted down along their middle.
  studs(g,m,p,[.054,.03],[.054,.97],24,9.4,{axis:y,r:1.6,mat:m.indigo});
  studs(g,m,p,[.12,.92],[.62,.92],10,12.4,{axis:y,r:1.7,mat:m.indigo});
  studs(g,m,p,[.687,.45],[.687,.97],14,13.4,{axis:y,r:1.7,mat:m.indigo});
  stencil(p,m.stencil,.6-.18,.235,9,[.06,.005],3);
  stencil(p,m.stencil,.77,.73,11.4,[.05,.005],2);
  chips(g,p,m.bare,[[.1,.852,.63,.852],[.1,.988,.63,.988]],12.4,117,{density:9,su:.03,sv:.008});
  chips(g,p,m.bare,[[.651,.43,.651,.98],[.724,.43,.724,.98]],13.4,119,{density:12,su:.014,sv:.012});
}

export function backDetail(g,m,p) {
  courses(g,m,p,6,121);
  hatch(g,m,p,[.35,.56,.21,.3],9.2,{axis:y});
  grille(g,m,p,[.35,.57,.355,.465],9.2,6,{axis:y,along:'u'});
  doubler(g,m,m.plate,p,[.35,.56,.53,.62],10.6,{axis:y});
  hatch(g,m,p,[.35,.56,.7,.79],9.2,{axis:y,door:m.plate});
  doubler(g,m,m.plate,p,[.13,.28,.21,.31],6.6,{axis:y});
  doubler(g,m,m.plate,p,[.13,.28,.54,.64],6.6,{axis:y});
  doubler(g,m,m.plate,p,[.745,.838,.22,.31],13,{axis:y});
  grille(g,m,p,[.745,.84,.36,.45],11.7,5,{axis:y});
  doubler(g,m,m.plate,p,[.745,.838,.55,.64],13,{axis:y});
  hatch(g,m,p,[.745,.84,.69,.775],11.7,{axis:y,pull:false});
  studs(g,m,p,[.06,.2],[.06,.79],18,9.4,{axis:y,r:1.6,mat:m.indigo});
  studs(g,m,p,[.687,.02],[.687,.98],30,13.4,{axis:y,r:1.7,mat:m.indigo});
  for(const v of [.03,.155])studs(g,m,p,[.13,v],[.62,v],10,12.4,{axis:y,r:1.7,mat:m.indigo});
  studs(g,m,p,[.13,.83],[.62,.83],10,12.4,{axis:y,r:1.7,mat:m.indigo});
  doubler(g,m,m.indigo,p,[.3,.55,.06,.125],14.5,{axis:y});
  stencil(p,m.stencil,.43,.645,9,[.06,.004],3);
  chips(g,p,m.bare,[[.03,.176,.63,.176],[.03,.816,.63,.816]],12.4,127,{density:9,su:.03,sv:.006});
  chips(g,p,m.bare,[[.651,.02,.651,.98],[.724,.02,.724,.98]],13.4,129,{density:18,su:.014,sv:.008});
}

// Plates of the dorsal bellmouth and the rotor hub.
export function crownDetail(g,m,p,i) {
  if(i%2)grille(g,m,p,[.24,.76,.36,.64],2.8,9,{axis:y});
  else {
    hatch(g,m,p,[.24,.76,.18,.42],2.8,{axis:y,door:m.blue});
    doubler(g,m,m.indigo,p,[.24,.76,.56,.82],4.2,{axis:y});
  }
  for(const u of [.07,.93])studs(g,m,p,[u,.04],[u,.96],16,2.6,{axis:y,r:1.7,mat:m.bearing});
  chips(g,p,m.bare,[[.97,.04,.97,.96]],2.5,131+i,{density:14,su:.035,sv:.016});
}
export function hubDetail(duct,m) {
  for(let i=0;i<4;i++) {
    const a=i*tau/4;
    for(const d of [-1,1]) {
      const at=(r,x)=>[r*Math.sin(a)+x*Math.cos(a),121,r*Math.cos(a)-x*Math.sin(a)];
      for(const r of [66,94,122,150,172])rivet(duct,m,at(r,d*18),1.7,y,m.bearing);
      tube(duct,m.under,[at(62,d*9),at(110,d*10),at(170,d*9)].map(([x,h,z])=>[x,h+1.6,z]),1.6,false,6);
    }
  }
  for(let i=0;i<12;i++){const a=i*tau/12;rivet(duct,m,[38*Math.sin(a),125,38*Math.cos(a)],1.9,y,m.bearing);}
  cylinder(duct,m.edge,[0,126,0],22,5,y,19,24);cylinder(duct,m.black,[0,129,0],11,2,y,11,16);
}

// The belly shows when a gunship passes overhead.
export function bellyDetail(g,m,p,panels) {
  for(let i=0;i<panels;i++) {
    const a=(i+.05)/panels,b=(i+.95)/panels;
    p.tile(m.under,.06,.42,a,b,3,3,4,4);
    p.tile(i%2?m.plate:m.edge,.46,.8,a,b,3.6,4,4,5);
    studs(g,m,p,[.48,mix(a,b,.05)],[.78,mix(a,b,.05)],5,4.2,{axis:y,r:1.6,mat:m.bearing});
    studs(g,m,p,[.48,mix(a,b,.95)],[.78,mix(a,b,.95)],5,4.2,{axis:y,r:1.6,mat:m.bearing});
    if(i%2)grille(g,m,p,[.54,.72,mix(a,b,.3),mix(a,b,.7)],4.4,5,{axis:y});
  }
}
export function keelDetail(keel,m) {
  for(let i=0;i<24;i++){const a=i*tau/24;rivet(keel,m,[294*Math.sin(a),-78,294*Math.cos(a)],3,y,m.edge);}
  for(let i=0;i<8;i++) {
    const a=(i+.5)*tau/8;
    if(Math.abs(Math.sin(a))>.3&&Math.cos(a)<0)continue;
    for(let j=0;j<5;j++) {
      const r=142+j*11,b=box(keel,j%2?m.bearing:m.black,[r*Math.sin(a),-86,r*Math.cos(a)],[52,5,7],1);
      b.rotation.y=a;
    }
  }
  for(const s of sides)tube(keel,m.gun,[[s*40,-88,190],[s*70,-90,110],[s*64,-90,20],[s*30,-88,-60]],5,false,8);
}

// Cheek plates of the sensor head, drawn from the outer edge to the keel.
export function hoodDetail(g,m,p) {
  studs(g,m,p,[.06,.05],[.94,.05],8,6.6,{r:1.7,axis:y,mat:m.plate});
  studs(g,m,p,[.06,.495],[.94,.495],8,6.6,{r:1.7,axis:y,mat:m.plate});
  studs(g,m,p,[.14,.625],[.8,.625],7,12.8,{r:1.6,axis:y,mat:m.plate});
  studs(g,m,p,[.14,.895],[.8,.895],7,12.8,{r:1.6,axis:y,mat:m.plate});
  hatch(g,m,p,[.52,.86,.3,.46],6.8,{axis:y,door:m.plate});
  doubler(g,m,m.plate,p,[.2,.5,.68,.84],13.6,{axis:y});
  stencil(p,m.stencil,.58,.72,12.8,[.12,.018],3);
  chips(g,p,m.bare,[[.04,.515,.95,.515],[.04,.03,.95,.03]],6.6,141,{density:9,su:.06,sv:.02});
  chips(g,p,m.bare,[[.12,.61,.82,.61]],12.8,143,{density:6,su:.05,sv:.018});
}
export function spineDetail(g,m,profile) {
  // Bolted straps cross the long spine at regular stations.
  for(let i=2;i<9;i++) {
    const z=210+i*68,j=Math.max(1,profile.findIndex(r=>r[0]>=z)),a=profile[j-1],b=profile[j],q=(z-a[0])/(b[0]-a[0]);
    const t=mix(a[3],b[3],q),w=mix(a[4],b[4],q),slope=Math.atan2(a[3]-b[3],b[0]-a[0]);
    const strap=box(g,m.under,[0,t+4,z],[2*w-4,3.4,12],.8);strap.rotation.x=slope;
    for(const s of sides)rivet(g,m,[s*(w-9),t+6,z],2,y,m.bearing);
  }
}
export function boomDetail(wall,m) {
  const at=(z,y0,x=80)=>[x+Math.max(z-468,0)*.146,y0,z];
  for(const [z0,z1,a0,a1] of [[270,392,-34,-6],[270,392,-88,-84],[419,514,-2,-14],[419,514,-88,-116],[541,618,-20,-30],[541,618,-126,-160]])
    for(let i=0;i<5;i++)rivet(wall,m,at(mix(z0,z1,i/4),mix(a0,a1,i/4)),2,'x',m.bearing);
  tube(wall,m.gun,[at(265,-60,82),at(350,-48,84),at(450,-52,86),at(540,-68,86),at(622,-96,86)],3.6,false,8);
  tube(wall,m.under,[at(265,-68,82),at(350,-57,84),at(450,-61,86),at(540,-78,86),at(622,-107,86)],2.6,false,8);
  for(const [z,h] of [[350,-52],[450,-56],[540,-73]])box(wall,m.edge,at(z,h,85),[8,24,9],1.2);
}

// Ball turrets: a bolt circle on the cup, studs on the shells and a hose.
export function ballDetail(cup,aim,m,p) {
  for(let i=0;i<20;i++){const a=i*tau/20;rivet(cup,m,[109*Math.sin(a),109*Math.cos(a),2],2.2,'z',m.bearing);}
  for(const v of [.1,.8])studs(aim,m,p,[-.13,v],[.13,v],8,7.8,{r:1.8,axis:'z',mat:m.plate});
  for(const [a,b] of [[.195,.465],[.535,.805]])for(const v of [.1,.64])studs(aim,m,p,[a,v],[b,v],8,6.8,{r:1.8,axis:'z',mat:m.skin});
  for(const q of [-.1,.1])hose(aim,m,p,[[q,.95],[q*1.2,.7],[q*1.35,.4]],8.5,2.2,m.under,false);
  grille(aim,m,p,[.27,.38,.18,.56],6.4,4,{axis:'z',along:'u'});
  grille(aim,m,p,[.62,.73,.18,.56],6.4,4,{axis:'z',along:'u'});
  chips(aim,p,m.bare,[[-.145,.06,-.145,.86],[.145,.06,.145,.86],[.18,.72,.48,.72],[.52,.72,.82,.72]],7.7,151,{density:6,su:.012,sv:.07});
}
export function chinDetail(gun,barrel,m) {
  // Belt links run from the ammunition box into the breech.
  for(let i=0;i<9;i++){const a=i/8,b=box(gun,i%2?m.bearing:m.edge,[-34-10*Math.sin(a*Math.PI),mix(26,-6,a),mix(-20,44,a)],[13,5,7],.8);b.rotation.x=-.45;}
  for(let i=0;i<8;i++)for(const s of sides)box(barrel,m.black,[s*9.2,0,182+i*17],[2.4,5,10],.4);
  for(const s of sides)rivet(gun,m,[s*31,10,2],3,'x',m.edge);
}

// Folding outriggers.
export function yokeDetail(hinge,blade,m,p) {
  for(const z of [-58,58])for(let i=0;i<14;i++){const a=i*tau/14;rivet(hinge,m,[84*Math.sin(a),84*Math.cos(a),z],2.3,'z',m.bearing);}
  studs(blade,m,p,[.32,.167],[.84,.167],8,6.8,{r:1.8,mat:m.bearing});
  studs(blade,m,p,[.32,.827],[.84,.827],8,6.8,{r:1.8,mat:m.bearing});
  hatch(blade,m,p,[.66,.84,.34,.66],4,{});
  doubler(blade,m,m.plate,p,[.29,.395,.3,.7],5.4,{});
  hose(blade,m,p,[[.05,.42],[.12,.44],[.2,.42],[.27,.45]],6,3,m.under);
  hose(blade,m,p,[[.05,.58],[.12,.56],[.2,.58],[.27,.55]],6,3,m.under);
  stencil(p,m.stencil,.875,.42,3.6,[.02,.05],2);
  chips(blade,p,m.bare,[[.93,.08,.93,.92],[.985,.08,.985,.92]],5.6,161,{density:9,su:.03,sv:.07});
  chips(blade,p,m.bare,[[.28,.13,.86,.13],[.28,.87,.86,.87]],3.6,163,{density:8,su:.05,sv:.03});
}
// Rack wiring, sway braces and marking bands on the stores.
export function rackDetail(rack,m) {
  for(const x of [-138,-92,-46,46,92,138])for(const z of [-88,88])rivet(rack,m,[x,-8,z],2.4,'z',m.bearing);
  for(const z of [-60,0,60])tube(rack,m.under,[[-120,-19,z],[-50,-26,z+6],[50,-26,z-6],[120,-19,z]],2.6,false,6);
}
export function storeDetail(pod,m) {
  ring(pod,m.edge,[0,0,18],25.4,1.3,'z',18);ring(pod,m.edge,[0,0,-20],25.4,1.3,'z',18);
  for(let i=0;i<4;i++){const a=i*tau/4;rivet(pod,m,[25*Math.sin(a),25*Math.cos(a),0],2.2,'z',m.edge);}
  box(pod,m.edge,[0,25,0],[7,5,26],.8);
}

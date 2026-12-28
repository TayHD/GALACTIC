import {box,cylinder,mix,sides,tau,tube} from '../model/geometry.js';
import {rivet} from './chassis.js';
import {fittings} from './fittings.js';
import {plating} from './panels.js';

// The transport is 36 m long and drawn at about 24 mm per unit. Fasteners are
// cut four times over size, or none would show at the distance of play.
const {chips,doubler,grille,hatch,hose,studs,stencil}=fittings(.13,{stud:'edge',rim:'plate',joint:'trim'});
const span=(a,b)=>Math.hypot(...a.map((n,i)=>n-b[i]));

// Centre a part of a real size inside a cell, wherever the plate stretches.
function fit(p,[a,b,c,d],[w,h],[x,y]=[.5,.5]) {
  const u=mix(a,b,x),v=mix(c,d,y);
  const du=(b-a)*Math.min(.42,.5*w/span(p.sample(a,v),p.sample(b,v)));
  const dv=(d-c)*Math.min(.38,.5*h/span(p.sample(u,c),p.sample(u,d)));
  return [Math.max(a,u-du),Math.min(b,u+du),Math.max(c,v-dv),Math.min(d,v+dv)];
}
// Dress one blank plate: a border of studs, worn edges and one or two parts.
function dress(g,m,p,cell,lift,kind,axis,seed) {
  const [a,b,c,d]=cell,w=span(p.sample(a,(c+d)/2),p.sample(b,(c+d)/2)),h=span(p.sample((a+b)/2,c),p.sample((a+b)/2,d));
  const iu=(b-a)*Math.min(.09,4/w),iv=(d-c)*Math.min(.12,4/h),n=Math.max(2,Math.round(w/13));
  for(const v of [c+iv,d-iv])studs(g,m,p,[a+iu,v],[b-iu,v],n,lift,{r:1.15,axis,mat:m.edge});
  if(h>34)for(const u of [a+iu,b-iu])studs(g,m,p,[u,c+iv*2.4],[u,d-iv*2.4],Math.max(2,Math.round(h/16)),lift,{r:1.15,axis,mat:m.edge});
  const o={axis},wide=w>64;
  const main=wide?[.3,.5]:[.5,.5];
  if(kind===0)hatch(g,m,p,fit(p,cell,[34,30],main),lift+.9,{...o,door:m.skin});
  if(kind===1)grille(g,m,p,fit(p,cell,[36,24],main),lift+.6,6,{...o,along:'u'});
  if(kind===2)doubler(g,m,m.plate,p,fit(p,cell,[44,30],main),lift+1.4,o);
  if(wide) {
    if(kind===0)doubler(g,m,m.plate,p,fit(p,cell,[40,28],[.72,.5]),lift+1.4,o);
    if(kind===1)hatch(g,m,p,fit(p,cell,[26,26],[.74,.5]),lift+.9,{...o,door:m.plate});
    if(kind===2)grille(g,m,p,fit(p,cell,[28,22],[.74,.5]),lift+.6,5,o);
  }
  if(seed%3===0)stencil(p,m.pale,mix(a,b,.5),mix(c,d,.72),lift+.25,[(b-a)*10/w,(d-c)*1.5/h],3);
  chips(g,p,m.bare,[[a,c+iv*.3,b,c+iv*.3],[a,d-iv*.3,b,d-iv*.3]],lift+.25,seed,{density:Math.ceil(w/22),su:(b-a)*9/w,sv:(d-c)*3.2/h});
}

// Wedge armor beside the drive. One call dresses one plate.
export function wedgeDetail(g,m,p,cell,lift,index) {
  dress(g,m,p,cell,lift,index%4,'x',201+index);
}
export function shelfDetail(g,m,p,cell,lift,index) {
  dress(g,m,p,cell,lift,index%3,'y',251+index);
}
export function wallDetail(g,m,p,j,n,lift) {
  const a=j/n+.012,b=(j+1)/n-.012;
  for(const v of [.14,.86])studs(g,m,p,[a,v],[b,v],4,lift,{r:1.1,mat:m.edge});
  if(j%2)p.tile(m.black,...fit(p,[a,b,.1,.9],[16,5]),lift+.3,1,1,.5);
}

// Roof over the drive: both courses between and beside the radiators.
export function roofDeckDetail(g,m,p) {
  const y='y';
  dress(g,m,p,[.02,.325,.56,.93],7.1,0,y,261);
  dress(g,m,p,[.02,.325,.01,.115],7.1,3,y,262);
  dress(g,m,p,[.52,.985,.01,.52],4.8,1,y,263);
  dress(g,m,p,[.36,.985,.55,.93],4.8,2,y,264);
  hatch(g,m,p,[.6,.86,.4,.47],5.6,{axis:y,door:m.plate});
  // Pipes run forward between the deck courses and feed the bridge.
  hose(g,m,p,[[.342,.06],[.345,.3],[.338,.55],[.345,.78],[.34,.95]],6,1.7,m.trim);
  hose(g,m,p,[[.325,.06],[.32,.3],[.327,.55],[.32,.78],[.326,.95]],8.6,1.3,m.under);
}
export function bankDetail(g,m,p) {
  studs(g,m,p,[.01,.93],[.99,.93],44,14.6,{r:1.2,mat:m.edge});
  studs(g,m,p,[.12,.07],[.44,.07],16,10.1,{r:1.1,mat:m.plate});
  studs(g,m,p,[.49,.07],[.99,.07],24,10.1,{r:1.1,mat:m.plate});
  for(const a of [.0935,.4625])studs(g,m,p,[a,.1],[a,.82],7,11.6,{r:1.2,mat:m.edge});
  chips(g,p,m.bare,[[.01,.885,.99,.885],[.01,.975,.99,.975]],14.7,271,{density:26,su:.012,sv:.05});
}

// Command armor beside the bay. Rows run from the roof edge down.
export function beltDetail(g,m,top,bottom,point) {
  const Z0=-239,Z1=439;
  const at=(rows,z)=>{
    const i=Math.max(1,rows.findIndex(r=>r[0]<=z)),[a,b]=[rows[i-1],rows[i]??rows.at(-1)];
    return a[0]===b[0]?a[1]:mix(b[1],a[1],(z-b[0])/(a[0]-b[0]));
  };
  // Station the lower row at the same bearing as the upper one.
  const p=plating(g,(u,v)=>{const z=mix(Z0,Z1,v),y=mix(at(bottom,Math.min(z,404)),at(top,z),u);return point(z,y,0);});
  const cell=(z0,z1,f0,f1)=>[1-f1,1-f0,(z0-Z0)/(Z1-Z0),(z1-Z0)/(Z1-Z0)],x={axis:'x'};
  const put=(z,f)=>[1-f,(z-Z0)/(Z1-Z0)];
  // The top course stands highest and the wide lower one lies deepest.
  hatch(g,m,p,cell(-46,8,.24,.47),11.5,{...x,door:m.skin});
  doubler(g,m,m.skin,p,cell(-50,-8,.62,.86),11,x);
  grille(g,m,p,cell(2,40,.62,.86),9.6,5,{...x});
  grille(g,m,p,cell(-222,-172,.61,.86),9.6,6,{...x});
  hatch(g,m,p,cell(-158,-106,.61,.87),9.8,{...x,door:m.plate});
  doubler(g,m,m.plate,p,cell(-216,-172,.29,.46),14.6,x);
  hatch(g,m,p,cell(-154,-112,.29,.47),13.6,{...x,door:m.skin,pull:false});
  doubler(g,m,m.plate,p,cell(150,214,.61,.86),12.6,x);
  hatch(g,m,p,cell(226,248,.62,.86),11.7,{...x,pull:false});
  doubler(g,m,m.skin,p,cell(106,132,.25,.46),12.6,x);
  grille(g,m,p,cell(308,342,.61,.85),9.6,5,{...x});
  doubler(g,m,m.plate,p,cell(364,400,.25,.46),12.6,x);
  for(const [z0,z1,row] of [[-232,-70,[15.2,13.2,9.2]],[-56,128,[17.2,11.2,9.2]],[146,290,[15.2,11.2,11.2]],[303,346,[15.2,13.2,9.2]]]) {
    const n=Math.round((z1-z0)/11);
    for(const [i,[a,b]] of [[.03,.15],[.215,.49],[.585,.955]].entries())for(const f of [a,b])
      studs(g,m,p,put(z0,f),put(z1,f),n,row[i],{r:1.15,mat:m.edge});
    chips(g,p,m.bare,[[...put(z0,.565),...put(z1,.565)]],row[2]+.2,281+n,{density:Math.ceil(n*.8),su:.035,sv:.012});
    chips(g,p,m.bare,[[...put(z0,.503),...put(z1,.503)]],row[1]+.2,285+n,{density:Math.ceil(n*.6),su:.03,sv:.012});
  }
  stencil(p,m.pale,.1,put(186,0)[1],11.4,[.04,.004],3);
  stencil(p,m.pale,.1,put(-205,0)[1],9.4,[.04,.004],2);
  // Conduit in the joint between the courses, and a rail for climbing.
  hose(g,m,p,[put(-225,.532),put(-120,.534),put(-10,.532),put(40,.534)],11,1.7,m.under);
  p.line(m.steel,...put(-84,.26),...put(-84,.46),17,1.1,6);
  for(const f of [.27,.45])cylinder(g,m.edge,p.sample(...put(-84,f),14.5),1.4,6,'x',1.4,8);
}

// Bridge hood. U is a turn from the bow and V climbs to the crown.
export function hoodDetail(g,m,p) {
  for(const d of sides) {
    const q=(a,b,c,e)=>d>0?[a,b,c,e]:[-b,-a,c,e],u=a=>d*a;
    hatch(g,m,p,q(.258,.302,.07,.25),8.9,{door:m.plate});
    grille(g,m,p,q(.325,.378,.07,.25),8.6,6,{along:'u'});
    doubler(g,m,m.plate,p,q(.15,.215,.07,.25),7.4);
    doubler(g,m,m.plate,p,q(.19,.235,.51,.66),6.4);
    hatch(g,m,p,q(.252,.292,.51,.66),5.9,{pull:false});
    grille(g,m,p,q(.33,.385,.51,.66),5.1,5,{along:'u'});
    for(const [a,b,v,lift,n] of [[.112,.228,.04,6.1,14],[.112,.228,.28,6.1,14],[.25,.393,.04,8.1,16],[.25,.393,.28,8.1,16],
      [.172,.303,.49,5.1,14],[.172,.303,.68,5.1,14],[.145,.35,.75,5.1,20],[.145,.35,.95,5.1,18]])
      studs(g,m,p,[u(a),v],[u(b),v],n,lift,{r:1.15,mat:m.edge});
    chips(g,p,m.bare,[[u(.11),.022,u(.4),.022],[u(.17),.475,u(.4),.475],[u(.14),.735,u(.35),.735]],8.2,291+d,{density:14,su:.009,sv:.02});
    stencil(p,m.pale,u(.222)-.008,.115,6.3,[.016,.018],3);
    // Search lamp and a short rail ahead of the flank plates.
    p.line(m.steel,u(.18),.36,u(.3),.36,9,1.1,10);
    for(const a of [.185,.24,.295])cylinder(g,m.edge,p.sample(u(a),.36,5),1.4,10,'x',1.4,8);
  }
  studs(g,m,p,[-.105,.475],[.105,.475],19,17.2,{r:1.15,axis:'z',mat:m.plate});
  studs(g,m,p,[-.105,.238],[.105,.238],19,11.2,{r:1.15,axis:'z',mat:m.plate});
}

// Loading hatch and its keystone.
export function hatchDetail(g,m,edge,key) {
  const z='z';
  studs(g,m,edge,[.002,.022],[.998,.022],54,6.2,{r:1.3,axis:z,mat:m.plate});
  for(const [a,b] of [[-.105,.105],[.145,.325],[.675,.855]])for(const v of [.17,.595])studs(g,m,edge,[a,v],[b,v],10,7.2,{r:1.2,axis:z,mat:m.edge});
  for(const [a,b] of [[.2,.27],[.73,.8]])hatch(g,m,edge,[a,b,.27,.5],7.9,{axis:z,door:m.plate});
  for(const [a,b] of [[-.085,-.045],[.045,.085]])doubler(g,m,m.plate,edge,[a,b,.25,.5],8.6,{axis:z,nu:3});
  chips(g,edge,m.bare,[[.003,.078,.997,.078]],6.3,301,{density:44,su:.008,sv:.018});
  chips(g,edge,m.bare,[[-.11,.15,.11,.15],[.14,.15,.33,.15],[.67,.15,.86,.15]],7.2,303,{density:8,su:.01,sv:.02});
  grille(g,m,key,[.3,.7,.42,.66],13.6,6,{axis:z,along:'u'});
  for(const v of [.04,.96])studs(g,m,key,[.08,v],[.92,v],9,13.2,{r:1.2,axis:z,mat:m.edge});
  for(const u of [.05,.95])studs(g,m,key,[u,.12],[u,.88],8,13.2,{r:1.2,axis:z,mat:m.edge});
  stencil(key,m.pale,.44,.76,13.3,[.12,.02],3);
  chips(g,key,m.bare,[[.02,.02,.98,.02],[.02,.02,.02,.98],[.98,.02,.98,.98]],13.3,305,{density:7,su:.05,sv:.035});
}

// Shoulders, bow frame and gun cowlings.
export function jambDetail(g,m,p) {
  for(const [a,b] of [[.35,.5],[.535,.71],[.755,.875]]) {
    for(const v of [a+.008,b-.008])studs(g,m,p,[.33,v],[.86,v],8,19.2,{r:1.2,mat:m.edge});
    chips(g,p,m.bare,[[.31,a+.004,.87,a+.004],[.31,b-.004,.87,b-.004]],19.2,Math.round(311+a*50),{density:6,su:.05,sv:.007});
  }
  hatch(g,m,p,[.55,.78,.385,.465],19.9,{door:m.plate});
  doubler(g,m,m.plate,p,[.55,.78,.78,.85],20.4);
  for(const v of [.03,.155,.185,.31])studs(g,m,p,[.2,v],[.95,v],9,v<.17?5.2:9.2,{r:1.2,mat:m.edge});
  doubler(g,m,m.skin,p,[.4,.8,.05,.13],6.4);
  hatch(g,m,p,[.4,.75,.205,.29],9.9,{door:m.skin});
  studs(g,m,p,[.055,.03],[.055,.97],34,17.2,{r:1.2,mat:m.plate});
}
export function cowlDetail(h,m,p) {
  for(let k=0;k<4;k++) {
    const a=k/4+.045,b=(k+1)/4-.045,s=k%2?.05:0;
    for(const [v,lift] of [[.03,3.7],[.27+s,3.7],[.355+s,6.5],[.57+s,6.5],[.665+s,4.7],[.815,4.7]])
      studs(h,m,p,[a,v],[b,v],6,lift,{r:1.15,axis:'y',mat:m.edge});
    if(k!==1)doubler(h,m,m.plate,p,[a+.02,b-.02,.4+s,.53+s],7.7,{axis:'y'});
    if(k===0||k===2)grille(h,m,p,[a+.02,b-.02,.09,.21],4.1,5,{axis:'y'});
    chips(h,p,m.bare,[[k/4+.03,.34+s,(k+1)/4-.03,.34+s],[k/4+.03,.65+s,(k+1)/4-.03,.65+s]],6.5,321+k,{density:6,su:.02,sv:.012});
  }
  studs(h,m,p,[.02,.9],[1.02,.9],26,5.1,{r:1.1,axis:'z',mat:m.plate});
}
export function sleeveDetail(g,m,p) {
  const cuts=[.162,.321,.498,.725,.998];
  for(let i=1;i<cuts.length;i++)for(const v of [.035,.19,.24,.45,.49,.75]) {
    studs(g,m,p,[cuts[i-1]+.012,v],[cuts[i]-.014,v],Math.round((cuts[i]-cuts[i-1])*38),2.4,{r:1.15,mat:m.edge});
  }
  hatch(g,m,p,[.36,.46,.27,.41],3.2,{door:m.plate});
  grille(g,m,p,[.55,.67,.27,.42],2.9,6);
  doubler(g,m,m.plate,p,[.19,.29,.27,.42],3.7);
  hatch(g,m,p,[.8,.92,.27,.41],3.2,{door:m.plate});
  doubler(g,m,m.plate,p,[.36,.47,.53,.7],3.7);doubler(g,m,m.plate,p,[.8,.94,.53,.7],3.7);
}

// Lines and clamps on the exposed drive between bow and wedge.
export function driveDetail(rail,m) {
  for(const [x,y0,r] of [[150,150,3.4],[156,140,2.6],[148,66,3]]) {
    tube(rail,m.under,[[x-16,y0+6,130],[x,y0,170],[x+2,y0-4,240],[x,y0,310],[x-18,y0+4,345]],r,false,8);
    for(const z of [172,238,306])cylinder(rail,m.steel,[x+(z===238?2:0),y0-(z===238?4:0),z],r*1.5,5,'z',r*1.5,10);
  }
  for(const z of [137,162,306,322])for(let i=0;i<14;i++) {
    const a=i*tau/14;rivet(rail,m,[121+34*Math.cos(a),103+34*Math.sin(a),z+(z>300?6:-6)],1.8,'z',m.steel);
  }
  for(let i=0;i<4;i++)box(rail,m.black,[162,88+i*9,216],[2,4,26],.4);
}

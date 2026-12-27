import {box,cylinder,group,mix,ring,sides,surface,tube} from '../model/geometry.js';
import {bar} from '../machines/hardware.js';
import {chine,fasteners,flange,rivet} from './chassis.js';
import {plating} from './panels.js';

// Both the exhaust lip and the open equipment well follow the aft rake.
const aft=y=>-847.4+Math.max(0,y-90)*.863;

function engine(g,m) {
  const h=group(g,'Rear heat exchanger');
  const roof=(u,v)=>{
    const y=mix(306,375+18*u,v);
    return [95-16*v,y,mix(aft(y),-223,u)];
  };
  surface(h,m.under,8,9,roof,{reverse:true});
  const duct=plating(h,(u,v)=>roof(1-u,v));
  for(const [a,b] of [[.002,.077],[.113,.446],[.479,.997]]) {
    for(const [c,d] of [[.02,.092],[.431,.542],[.86,.996]])duct.tile(m.edge,a,b,c,d,5,6,2);
    for(const v of [.158,.251,.344,.606,.699,.792])duct.tile(m.bearing,a,b,v,v+.048,1.86,6,2);
  }
  for(const a of [.078,.448])duct.tile(m.skin,a,a+.03,.015,.996,5.4,1,9);
  const bridge=(u,v)=>{
    const [x,y,z]=roof(v,1);
    return [u*x,y,z];
  };
  surface(h,m.under,6,9,bridge,{reverse:true});
  const deck=plating(h,(u,v)=>bridge(1-u,v));
  for(const [a,b] of [[.002,.535],[.541,.94],[.947,.999]])for(const [start,end] of [[.002,.334],[.346,.991]]) {
    deck.tile(m.skin,start,end,a,b,4.66,4,5);
  }
  const stern=(u,v)=>{
    const [x,y,z]=roof(0,v);
    return [x*(1-u),y,z];
  };
  surface(h,m.under,4,4,stern);
  const grille=plating(h,stern);
  for(const a of [.02,.29,.565,.86])grille.tile(m.skin,0,.999,a,a+.124,4.2,5,2);
  for(const a of [.197,.472,.764])grille.tile(m.bearing,.022,.977,a,a+.069,3.2,4,2);
  box(h,m.under,[53,314,-474],[72,19,311]);
  box(h,m.under,[55,351,-236],[68,70,21]);
}

function skirt(g,m) {
  const panel=group(g,'Drive armor');
  // Four breaks in the side plate, from the keel to the roof. The
  // forward two stations dip under the overhang of the command hull.
  const row=(index,z)=>{
    const t=Math.max(0,(z+243)/367);
    const [x,y]=[[86,49],[156,49],[151,99],[129+18*t,247-131*t],[92,309-145*t]][index];
    return [x,y,z];
  };
  const rear=i=>{
    const [x,y]=row(i,-243);
    return [x,y,aft(y)];
  };
  const strip=(i,p,q)=>{
    const from=j=>p===null?rear(j):row(j,p);
    const corner=j=>row(j,q);
    const point=(u,v)=>{
      const pointAt=j=>from(j).map((n,k)=>mix(n,corner(j)[k],u));
      const a=pointAt(i+1),b=pointAt(i);
      return a.map((n,k)=>mix(n,b[k],v));
    };
    // Keep a continuous skin beneath the joints. Detached tiles on
    // the long flat flank lose their edge normals at distance.
    const dark=i===1||(i===3&&p!==null);
    surface(panel,dark?m.edge:m.skin,12,5,point);
    return plating(panel,point);
  };
  for(let i=0;i<4;i++) {
    const a=strip(i,null,-243),b=strip(i,-243,124);
    for(const u of [.296,.628])a.line(m.under,u,0,u,1,.45,.97,4);
    for(const u of [.003,.47])b.line(m.under,u,0,u,1,.45,.97,4);
    if(i===1) {
      // Two banks of horizontal slots above the repulsor pads.
      for(const [section,start,end] of [[a,.592,.891],[b,.319,.789]]) {
        section.tile(m.under,start,end,.15,.85,1.43,4,1);
        for(const v of [.26,.51,.76])section.line(m.bearing,start,v,end,v,1.7,1.92,4);
      }
    }
    if(i===3){
      b.line(m.skin,.009,.35,.988,.35,.82,1.27);
      b.line(m.under,.009,.81,.988,.81,.52,.89);
    }
    if(i===2) {
      for(const v of [.374,.61,.919]) {
        a.tile(m.edge,.004,.996,v,v+.019,1.42,7,2);
        b.tile(m.edge,.004,.989,v,v+.019,1.42,7,2);
      }
      for(const u of [.104,.768])for(let k=0;k<6;k++){
        const aperture=a.at('Side intake',u+k*.026,.154,.44);
        cylinder(aperture,m.under,[0,0,0],4.65,1.78,'z',4.13,14);
        cylinder(aperture,m.recess,[0,0,.91],3.34,1,'z',3.5,12);
      }
    }
    // Tie each section back to the walls of the service well.
    const end=(leading,u,v)=>{
      const point=j=>leading?row(j,124):rear(j);
      const a=point(i),b=point(i+1);
      const [x,y,z]=a.map((n,k)=>mix(n,b[k],v));
      return [mix(x,leading?97:81,u),y,z];
    };
    if(i>0) {
      surface(panel,m.edge,6,4,(u,v)=>end(false,u,v));
      const closure=plating(panel,(u,v)=>end(false,u,v));
      for(const [c,d] of [[.001,.464],[.48,.994]])closure.tile(m.skin,c,d,.026,.974,2.2,4,3);
      surface(panel,m.under,6,4,(u,v)=>end(true,1-u,v));
    }
  }
  for(const z of [-681,-519,-344,-154,11]) {
    const brace=group(g,'Vent sill',[125,51,z]);
    box(brace,m.bearing,[0,0,0],[49,9,118],1.78);
    for(let i=-3;i<=3;i++)box(brace,m.black,[0,-4,14*i],[41,3,7],1);
  }
  // Sloping top edge of the armor under the tower.
  bar(panel,m.edge,[95,306,-239],[111,163,121],32,19,1.76,[0,1,0]);
  for(let i=0;i<5;i++)box(panel,m.black,[111,107,125+i*4],[18,65,4],.8,[0,.11,-.5]);
}

// A recessed service bay. Keep all pipe bends behind the two diagonal
// stays. The internal backplane also closes the end of the rack drive.
function services(g,m) {
  const h=group(g,'Aft service well');
  box(h,m.black,[41,204,-596],[82,212,14]);
  const face=(u,v)=>{
    const y=mix(96,307,v);
    return [81,y,mix(aft(y),-600,u)];
  };
  surface(h,m.under,2,3,face);
  const track=(x,y,d=0)=>[x,y,aft(y)+d];
  bar(h,m.edge,track(79,98,0),track(79,306,0),9,11,1.23);
  bar(h,m.bearing,track(34,121,3),track(75,304,3),6.64,8,1.02);
  for(const [x,z] of [[12,-645],[37,-628],[54,-647]]) {
    const r=x===12?6:4.37;
    tube(h,m.bearing,[[x,306,z],[x,271,z],[x,218,z-22],[x,203,z-28],
      [x+13,187,z-35],[x+16,173,z-63],[x+16,103,z-82]],r);
    for(const y of [237,279]) {
      cylinder(h,m.pin,[x,y,z-(y===237?14:0)],r+.72,4,'y',r+.72,20);
    }
    tube(h,m.under,[[x-4,303,-657],[x-4,293,-662],[x-4,212,-689],[x+6,180,-707],[x+7,146,-767]],2.57);
  }
  const end=group(h,'Rear distributor',[28,151,-761],[.71,0,0]);
  box(end,m.bearing,[0,0,0],[36,76,41],2);
  box(end,m.under,[25,11,-11],[21,33,28],1.4);
  for(const [x,y,r] of [[5,14,9],[-3,-21,13]]) {
    cylinder(end,m.under,[x,y,-20],r,16,'z',r,22);
    cylinder(end,m.pin,[x,y,-28],r*.62,5,'z',r*.6,18);
    rivet(end,m,[x,y,-31],r*.32,'z',m.black);
  }
  for(const y of [162,176,251]) {
    box(h,m.under,[48,y,-628],[53,8,48],.6);
    fasteners(h,m,[73,y,-617],[73,y,-642],3,2.2,'x',m.pin);
  }
  for(const z of [-791,-672])box(h,m.edge,[41,100,z],[82,5,94],1.34);
}

export function aftHull(g,m) {
  const h=group(g,'Aft propulsion');
  chine(h,m.edge,[[-850,0,86,90,84,1,1],[-836,0,59,100,89,5,5],
    [-742,0,58,103,92,5,6],[-607,0,57,103,92,7,5],[-215,0,52,106,90,8,8]]);
  // Keep the full 94-unit passage clear through both bulkheads.
  box(h,m.under,[0,120,-399],[188,74,402]);
  box(h,m.under,[0,284,-399],[188,66,402]);
  chine(h,m.edge,[[-566,0,283,311,47,8],[-541,0,298,343,54,12],
    [-485,0,301,365,53,12],[-332,0,307,391,56,12],[-128,0,323,397,61,9],[5,0,325,385,66,12]]);
  for(const s of sides) {
    const side=group(h,'Engine flank');side.scale.x=s;
    box(side,m.under,[72,204,-399],[50,99,402]);
    skirt(side,m);
    engine(side,m);
    services(side,m);
    for(const z of [-708,-523,-345]) {
      const pad=flange(side,m,[58,53,z],53,21,'-y',m.bearing,8);
      cylinder(pad,m.black,[0,0,14],31,8,'z',31,32);
    }
  }
}

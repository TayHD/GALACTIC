import {box,cylinder,group,mix,ring,sides,surface,tube} from '../model/geometry.js';
import {bar} from '../machines/hardware.js';
import {chine,fasteners,flange,rivet} from './chassis.js';
import {plating} from './panels.js';
import {bankDetail,roofDeckDetail,shelfDetail,wallDetail,wedgeDetail} from './mttDetail.js';

// Both the exhaust lip and the open equipment well follow the aft rake.
const aft=y=>-847.4+Math.max(0,y-90)*.863;

function engine(g,m,fine) {
  const h=group(g,'Rear heat exchanger');
  const roof=(u,v)=>{
    const y=mix(306,375+18*u,v);
    return [95-16*v,y,mix(aft(y),-223,u)];
  };
  surface(h,m.under,8,9,roof,{reverse:true});
  const duct=plating(h,(u,v)=>roof(1-u,v));
  // Two long slots per bay. The sill, center rail and overhanging eave
  // stand 9 to 15 units off the slats, deep enough to hold a shadow.
  for(const [a,b] of [[.002,.077],[.113,.446],[.479,.997]]) {
    duct.tile(m.skin,a,b,.012,.13,10,2,1);
    duct.tile(m.edge,a,b,.445,.545,9,2,1);
    for(const v of [.2,.28,.36,.62,.7,.78])duct.tile(m.steel,a,b,v-.018,v+.018,2.6,2,1);
  }
  for(const a of [.077,.446])duct.tile(m.plate,a-.004,a+.037,.012,.9,11.5,2,6);
  duct.tile(m.plate,.002,.997,.87,.985,14.5,3,1);
  if(fine)bankDetail(h,m,duct);
  const bridge=(u,v)=>{
    const [x,y,z]=roof(v,1);
    return [u*x,y,z];
  };
  surface(h,m.plate,6,9,bridge,{reverse:true});
  const deck=plating(h,(u,v)=>bridge(1-u,v));
  for(const [a,b] of [[.002,.535],[.541,.94],[.947,.999]])for(const [start,end] of [[.002,.334],[.346,.991]]) {
    deck.tile(start<.1?m.plate:m.skin,start,end,a,b,start<.1?7:4.66,4,5);
  }
  // Dorsal radiator, a dark opening let into the roof from above.
  deck.tile(m.edge,.02,.5,.13,.17,9.5,4,1);deck.tile(m.edge,.02,.5,.44,.48,9.5,4,1);
  deck.tile(m.black,.02,.5,.17,.44,7.6,4,2);
  for(let i=0;i<7;i++)deck.tile(m.steel,.03,.49,.188+i*.036,.202+i*.036,10,4,1);
  if(fine)roofDeckDetail(h,m,deck);
  const stern=(u,v)=>{
    const [x,y,z]=roof(0,v);
    return [x*(1-u),y,z];
  };
  surface(h,m.plate,4,4,stern);
  const grille=plating(h,stern);
  for(const a of [.02,.29,.565,.86])grille.tile(m.skin,0,.999,a,a+.124,4.2,5,2);
  for(const a of [.197,.472,.764])grille.tile(m.bearing,.022,.977,a,a+.069,3.2,4,2);
  box(h,m.under,[53,314,-474],[72,19,311]);
  box(h,m.under,[55,351,-236],[68,70,21]);
}

function skirt(g,m,fine) {
  const panel=group(g,'Drive armor');
  // Breaks in the side plate from the keel to the roof. The wedge stands
  // clear of the narrower spine, which leaves a broad shelf along its top.
  // Ahead of the drive the shelf folds into the long triangular bow facet.
  const keel=z=>49+20*Math.max(0,Math.min(1,(z+640)/50));
  const row=(index,z)=>{
    const t=Math.max(0,(z+243)/367);
    const low=keel(z);
    const [x,y]=[[86,low],[149.5,low],[147,103],[134+13*t,254-142*t],
      [101-7*t,267-109*t],[95-3*t,308-144*t]][index];
    return [x,y,z];
  };
  const rear=i=>{
    const [x]=row(i,-243),y=i<2?49:row(i,-243)[1];
    return [x,y,aft(y)];
  };
  const station=(z,j)=>z===null?rear(j):row(j,z);
  const strip=(i,p,q)=>{
    const point=(u,v)=>{
      const pointAt=j=>station(p,j).map((n,k)=>mix(n,station(q,j)[k],u));
      const a=pointAt(i+1),b=pointAt(i);
      return a.map((n,k)=>mix(n,b[k],v));
    };
    // The hull behind the armor shows in the joints. Keep it close to the
    // paint, since a distant level may drop a thin plate altogether.
    surface(panel,i===1?m.trim:m.plate,3,1,point);
    return plating(panel,point);
  };
  const stops=[null,-640,-590,-243,124];
  for(let i=0;i<5;i++) for(let q=1;q<stops.length;q++) {
    const part=strip(i,stops[q-1],stops[q]);
    const long=q>2,bow=q===4;
    if(i===0)part.tile(m.edge,.004,.996,.02,.98,1.4,1,1);
    if(i===1) {
      // Heavy keel rail, broken by the lift bays above each repulsor.
      const bays=q===1?[[.2,.8]]:bow?[[.1,.42],[.52,.84]]:long?[[.07,.44],[.55,.92]]:[];
      let u=0;
      for(const [a,b] of [...bays,[1,1]]) {
        part.tile(m.edge,u+.002,a-.002,.01,.99,6,1,1);
        if(b>a){
          part.tile(m.edge,a,b,.01,.16,6,1,1);
          part.tile(m.edge,a,b,.82,.99,6,1,1);
          for(const v of [.3,.5,.7])part.tile(m.steel,a+.006,b-.006,v-.045,v+.045,3.2,1,1);
        }
        u=b;
      }
    }
    if(i===2) {
      // Three courses of thick armor. Alternate plates step out so the
      // joints catch a shadow. A narrow slot separates the top course.
      const cuts=q===1?[0,.52,1]:q===2?[0,1]:bow?[0,.27,.6,1]:[0,.31,.66,1];
      for(const [r,[lo,hi]] of [[.012,.255],[.285,.625],[.65,.988]].entries())
        for(let j=1;j<cuts.length;j++) {
          const proud=(q+j+r)%3;
          const cell=[cuts[j-1]+.005,cuts[j]-.005,lo,hi],lift=proud?7:4.2;
          part.tile(r===2?m.plate:m.skin,...cell,lift,1,1,9);
          if(fine)wedgeDetail(panel,m,part,cell,lift,q*5+j*2+r*3);
        }
      if(q===3||q===1)for(let k=0;k<6;k++){
        const aperture=part.at('Side intake',(q===3?.12:.62)+k*(q===3?.026:.05),.135,7.3);
        cylinder(aperture,m.under,[0,0,0],4.9,1.78,'z',4.4,14);
        cylinder(aperture,m.recess,[0,0,.91],3.6,1,'z',3.7,12);
      }
    }
    if(i===3) {
      // Shelf and bow facet. One clean face with a raised border.
      const cuts=bow?[0,.52,1]:long?[0,.48,1]:[0,1];
      for(let j=1;j<cuts.length;j++)
      {
        const cell=[cuts[j-1]+.004,cuts[j]-.004,.03,.985];
        part.tile(m.skin,...cell,6,2,1,8);
        if(fine)shelfDetail(panel,m,part,cell,6,q*2+j);
      }
      if(long&&!bow)for(const u of [.2,.72])part.tile(m.edge,u,u+.1,.22,.7,8.4,4,2);
      if(bow)part.tile(m.edge,.004,.62,.03,.15,9,8,1);
    }
    if(i===4&&!bow) {
      // Upright wall under the cooling bank, set back behind the shelf.
      const n=long?7:1;
      for(let j=0;j<n;j++) {
        part.tile(m.plate,j/n+.006,(j+1)/n-.006,.07,.93,4,1,1);
        if(fine)wallDetail(panel,m,part,j,n,4.1);
      }
    }
  }
  // Tie each section back to the walls of the service well.
  for(let i=1;i<5;i++) {
    const end=(leading,u,v)=>{
      const point=j=>leading?row(j,124):rear(j);
      const a=point(i),b=point(i+1);
      const [x,y,z]=a.map((n,k)=>mix(n,b[k],v));
      return [mix(x,leading?84:81,u),y,z];
    };
    surface(panel,m.edge,6,4,(u,v)=>end(false,u,v));
    const closure=plating(panel,(u,v)=>end(false,u,v));
    for(const [c,d] of [[.001,.464],[.48,.994]])closure.tile(i%2?m.skin:m.plate,c,d,.026,.974,2.7,4,3);
    surface(panel,m.under,6,4,(u,v)=>end(true,1-u,v));
  }
  for(const z of [-681,-519,-344,-154,11]) {
    const brace=group(g,'Vent sill',[121,z<-600?52:71,z]);
    box(brace,m.bearing,[0,0,0],[49,9,118],1.78);
    for(let i=-3;i<=3;i++)box(brace,m.black,[0,-4,14*i],[41,3,7],1);
  }
  // Sloping top edge of the armor under the tower.
  bar(panel,m.edge,[90,300,-239],[106,163,121],32,19,1.76,[0,1,0]);
  // Radiator fins close the open front of the wedge.
  for(let i=0;i<8;i++)box(panel,i%2?m.black:m.steel,[96+i*7,104-i*1.5,125+(i%2?0:5)],[5,70-i*2,i%2?6:16],.8);
}

// A recessed service bay. Keep all pipe bends behind the two diagonal
// stays. The internal backplane also closes the end of the rack drive.
export function services(g,m) {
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

export function aftHull(g,m,fine=true) {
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
    skirt(side,m,fine);
    engine(side,m,fine);
    services(side,m);
    for(const z of [-708,-523,-345]) {
      const pad=flange(side,m,[58,53,z],53,21,'-y',m.bearing,8);
      cylinder(pad,m.black,[0,0,14],31,8,'z',31,32);
    }
  }
}

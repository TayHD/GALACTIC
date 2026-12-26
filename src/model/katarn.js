// Katarn armor has its own suit, neck opening and limb sockets. These
// parts are built directly from a different set of cross sections from CT
// armor. The three main chest plates share the two long, diagonal seams.
import {group,loft,box,ellipsoid,panel,patch,cylinder,ring,tube,surface,span,sides,tau,through,bell,clamp,mix,signedPow} from './geometry.js';
import {boot} from './legs.js';

function neckSeal(g,m) {
  const neck=group(g,'Katarn neck seal');
  loft(neck,m.fabric,[[849,60,53],[880,48,44],[911,44,41],[946,42,40]],null,64);
  for(let i=0;i<6;i++) {
    const y=898+i*8.35;
    loft(neck,m.gasket,[[y-3,44,40],[y-1,47,44],[y+3,47,44],[y+5,45,41]],null,56);
  }
  loft(neck,m.fabric,[[882,65,63,0,-14],[899,71,58,0,-17],[913,48,41,0,-7]],null,56);
  const bib=(a,t,h=0)=>{
    const f=clamp(Math.cos(a)),r=clamp(-Math.cos(a));
    const w=mix(44,82,t),d=mix(43,89,t);
    const y=mix(925-11*f,920-54*f**1.9-16*r**2,t)+1.4*Math.sin(t*Math.PI);
    return [(w+h)*Math.sin(a),y+h*.84,(d+h)*Math.cos(a)];
  };
  surface(neck,m.fabric,84,8,(u,v)=>bib(u*tau,v),{wrap:true});
  for(let i=0;i<12;i++) {
    const a=tau*(i+.5)/12;
    for(const [w,h,mat] of [[.46,1.2,m.recess],[.398,2.05,m.gasket],[.316,2.27,m.stock]]) {
      surface(neck,mat,5,5,(u,v)=>bib(a+(u-.5)*w,.035+.872*v,h));
    }
  }
}

function chest(g,m) {
  const vest=group(g,'Reinforced cuirass');
  loft(vest,m.fabric,[[689,100,76],[746,103,85],[780,125,98],[820,137,95],
    [865,137,78],[890,112,48],[908,76,32]],null,70);
  // Centred yoke, swept from the point of the V to the scooped collar.
  const sternum=[
    [[0,742,113],[12,742,112.6],[23,742,111.2],[27,743,110]],
    [[0,751,119],[14,751,118.5],[24,752,117.3],[29,753,116]],
    [[0,781,131.3],[15,781,130.3],[29,781,128],[40,781,124.3]],
    [[0,814,135],[21,814,133.7],[40,814.2,129.5],[56,815,123.3]],
    [[0,840,128.5],[28,842,125.6],[51,848,116],[70,851,103.2]],
    [[0,860,113.5],[35,864,107],[62,879,88.4],[82,889,65.8]],
    [[0,871,94.6],[39,877,88],[68,895,64],[89,911,35]],
    [[0,871.5,88],[39.2,877,81.5],[68,897,58.1],[85.4,919,13]],
    [[0,866.3,85.1],[38,872.3,79.5],[66,893.6,55],[82,914.6,12]]
  ];
  const back=[
    [[0,737,-89],[52,735,-87],[89,730,-72],[107,737,-47],[111,743,-5]],
    [[0,745,-99],[52,743,-97],[91,741,-80],[111,745,-52],[113,749,-5]],
    [[0,795,-107],[62,795,-106],[98,795,-86],[126,795,-50],[132,794,-5]],
    [[0,850,-103],[53,850,-102],[96,850,-79],[114,850,-44],[120,851,-5]],
    [[0,881,-88],[45,886,-85],[88,889,-59],[103,888,-34],[106,889,-4]],
    [[0,901,-65],[34,904,-63],[61,911,-49],[80,916,-26],[89,917,11]]
  ];
  for(const s of sides) {
    const side=group(vest,'Pectoral');side.scale.x=s;
    patch(side,m.armor,sternum,.74,7);
    const seam=sternum.map(row=>row.at(-1));
    const returnLip=seam.map(([x,y,z],i)=>[x+1.4,y-1.5,z-(i>5?3:9.5)]);
    patch(side,m.edging,seam.map((p,i)=>[p,returnLip[i]]),.66,4);
    tube(side,m.inlay,returnLip.slice(0,-1),1);
    const lower=[[29,741,105],[42,735.2,98],[60,728.7,90],[80,731,72],[100,740,37],[109,745,2]];
    // Separate upper and lower facets meet in a crisp swept rib.
    const ridge=[[54,805,118.2],[67,802.1,115.5],[93,796.4,103.6],[118,788.6,79.3],[130.7,788,48],[132.7,794,1]];
    const inside=[[54,800.2,111.4],[67,797.3,109.8],[91,791.7,97],[116,783.9,74.5],[127,783.4,45.2],[131.3,789.2,1]];
    patch(side,m.armor,[
      lower,[[34,756,111],[52,749,107],[72,746,97],[91,749,76],[105,753,40],[114,755,2]],
      [[43,780,117],[60,775,112],[81,773,99],[103,767,77],[117,767,42],[122.7,772,2]],
      inside
    ],.7,6);
    patch(side,m.edging,[inside,ridge],.65,6);
    patch(side,m.armor,[
      ridge,[[60,832,113],[75,830,110],[97,828,96],[120,824,70],[130,820,37],[130.2,821,1]],
      [[70,859,93],[82,856,88],[98,854,76],[112,854,58],[120,852,36],[120.5,851,1]],
      [[82,892,61],[86,890,59],[94,889,52],[99,889,41],[104,889,22],[106,889,1]],
      [[85,915,14],[86,915,13],[88.5,916,11],[90.2,916,9],[91,915,5.5],[92,914,1]]
    ],.7,6);
    patch(side,m.edging,[lower.map(([x,y,z])=>[x*.94,y+3,z*.88]),lower],.62);
    patch(side,m.armor,back,.64,6);
    patch(side,m.edging,[back[0].map(([x,y,z])=>[x*.96,y+1,z*.88]),back[0]],.68);
    const brace=group(side,'Collar bridge',[81,909,2],[0,0,-.24]);
    box(brace,m.armor,[0,0,0],[25,20,55],7);
  }
  patch(vest,m.edging,[ [[-27,743,110],[-12,742,112],[0,742,113],[12,742,112],[27,743,110]],
    [[-26,744,93],[-12,745,93],[0,745,94],[12,745,93],[26,744,93]] ],.58);
}

function waist(g,m) {
  const body=group(g,'Hip protection');
  loft(body,m.fabric,[[476,40,31],[490,54,44],[513,82,67],[552,108,82],
    [594,110,83],[639,102,80],[682,104,84],[729,102,87],[766,101,88]],null,66);
  loft(body,m.inlay,[[588,103,77],[621,105,83],[678,107,88],[706,109,92],[747,113,99],[774,110,94]],null,68);
  const hips=[
    [[0,483,49],[14,484.8,47],[22,491,45],[32,506,40],[51,538,37],[78,564,27],[99,577,15],[109,581,0]],
    [[0,496,75],[15,496,73],[28,501,69],[34,513,65],[54,544,55],[81,568,39],[101,579,22],[111,583,0]],
    [[0,524,92],[17,524,90],[31,526,86],[42,532,81],[61,552.3,70],[86,572,49],[103,584,27],[112,586,0]],
    [[0,564,99],[19,564,97],[39,565,92],[59,568,84],[76,574,72],[94,584,49],[106,590,27],[112,592,0]],
    [[0,609,98],[22,608,96],[45,606,91],[64,603,82],[81,600,68],[96,597,48],[107,597,27],[112,599,0]],
    [[0,626,96],[23,625,94],[46,623,89],[65,619,80],[82,615,66],[97,611,48],[108,609,27],[112,609,0]],
    [[0,646,97],[22,645,95],[45,641,89],[65,635,80],[82,631,66],[98,627,47],[108,624,28],[112,623,0]],
    [[0,658,96],[22,658,93.8],[44,654,88.8],[65,642,79],[82,639,65],[98,639,46],[108,638,27],[110,638,0]]
  ];
  const map=(x,y,z)=>[x,y,z+99-.0056*x*x-.0024*(y-582)**2];
  for(const s of sides) {
    const half=group(body,'Pelvic shell');half.scale.x=s;
    patch(half,m.armor,hips,.68,6);
    patch(half,m.edging,[hips[0].map(([x,y,z])=>[x-1.5,y+4,z-9]),hips[0]],.7);
    patch(half,m.edging,[hips.at(-1),hips.at(-1).map(([x,y,z])=>[x*.96,y-4,z*.86])],.7);
    patch(half,m.armor,[
      [[1.1,660,97],[20,660,95.5],[41,658,90.5]],
      [[1.1,666,98.3],[20.1,666,96.7],[43,664,90.3]],
      [[1.1,688,103],[23.5,688,101],[52,687,92.4]],
      [[1.1,723,108.4],[30,723,105.6],[65,720,89]],
      [[1.1,751,109],[38,751,105.6],[69,747,86.8]]
    ],.62,5);
    patch(half,m.inlay,[
      [[.2,658,91],[1.1,660,97],[21,660,95],[41,658,90.5],[43,658,80]],
      [[.3,656,87],[1.1,657,89],[21,657,87],[41,655,84],[43,656,79]]
    ],.46,5);
    panel(half,m.armor,[[1,604],[1,620],[31,618],[39,604]],5,1,[0,0,2],null,map);
    panel(half,m.armor,[[1,579],[1,602],[39,602],[51,594],[62,577],[45,582],[19,582]],5,1,[0,0,3],null,map);
    panel(half,m.armor,[[1,546],[1,577],[21,580],[46,580],[61,574],[34,541],[27,546]],5,.83,[0,0,2],null,map);
    const lock=group(half,'Waist latch',[82,660,61],[0,.73,0]);
    panel(lock,m.armor,[[-8,-15],[-8,7],[-2,14],[8,14],[8,5],[0,5],[0,-15]],9,1);
    const belt=group(half,'Equipment belt',[108,604,4],[0,.23,0]);
    box(belt,m.edging,[0,0,0],[23,55,64],4.78);
    box(belt,m.armor,[2,0,32],[23,54,11],1.7);
    for(const y of [-12.5,12.5]) box(belt,m.gasket,[2,y,37.7],[14,18,1.4],.45);
    box(belt,m.graphite,[12.1,0,0],[2,40,27],.73);
    box(belt,m.inlay,[13.1,0,-1],[2,30,18],.46);
    patch(half,m.armor,[
      [[0,475,-18],[22,480,-20],[41,502,-22],[68,538,-18],[99,569,-12],[109,581,0]],
      [[0,494,-64],[31,496,-64],[57,509,-55],[84,544,-44],[104,572,-25],[111,585,0]],
      [[0,533,-85],[39,535,-84],[71,540,-74],[93,558,-52],[106,578,-28],[111,589,0]],
      [[0,592,-88],[46,592,-85],[74,592,-72],[96,592,-52],[109,594,-27],[112,594,0]],
      [[0,622,-87],[45,622,-84],[73,622,-71],[95,622,-51],[109,622,-27],[112,622,0]],
      [[0,626,-83],[45,626,-81],[73,626,-69],[95,626,-49],[108,626,-27],[111,626,0]]
    ],.62,6);
    tube(half,m.inlay,[[0,597,-88],[44,597,-85.4],[72,597,-73.2],[95,597,-53],[109,597,-28]],.81);
  }
  panel(body,m.armor,[[-28,524],[-24,544],[24,544],[28,524],[24,504],[12,492],[-12,492],[-24,504]],9,1.9,
    [0,0,0],null,(x,y,z)=>[x,y,z+96-.009*x*x-.018*(y-537)**2]);
  panel(body,m.edging,[[-33,538],[-25,513],[25,513],[33,538],[30,557],[-30,557]],6,1.3,[0,0,-83]);
}

export function katarnTorso(root,m) {
  const g=group(root,'Body armor');
  neckSeal(g,m);
  chest(g,m);
  waist(g,m);
  return g;
}

function thigh(g,m,length) {
  loft(g,m.fabric,[[81,43,49],[137,52,57],[182,52,56],[221,50,53],[246,42,45]],null,50);
  // The front rib widens into a flat above the knee. The rear rim forms
  // a high arch over the flexor, with the seam inset into the opening.
  const profile=[[0,44,46.5],[1.1,46,49],[5,46.5,49.4],[35,48,51],[78,52,55.8],
    [113,56.2,60.5],[154,60,65],[181,60.2,65.8],[length+7,58.2,64],[length+9,56.5,62.6],[length+8,54,60]];
  const shape=(a,j)=>{
    const [y,w,d]=profile[j],s=Math.sin(a),c=Math.cos(a);
    const outer=clamp((s+.84)*.641),top=clamp((j-5)/3),lower=clamp((4-j)/3);
    const y1=y+top*(-60+96*outer+5*c)+lower*(19*clamp((c-.55)*3.6)-4*s+30*clamp(-c)**2.45);
    let z=d*c;
    if(c>0) {
      const width=5.2+18.5*clamp((76-y)/78)**1.62;
      const e=width-Math.abs(w*s-4.8);
      z+=clamp((e+1.4)/2.8)*4.7+.63*bell(e-2.8,2)-.85*bell(e+2,1.6);
    } else {
      const cut=clamp(-c)**2*clamp((133-y-65*s*s)/9);
      z+=cut*4.7;
    }
    return [w*s,y1,z];
  };
  surface(g,m.armor,108,profile.length-1,(u,v,i,j)=>shape(tau*u,j),{wrap:true,caps:true});
  const back=[];
  for(let j=-10;j<=10;j++) {
    const t=j/10, x=41*Math.sign(t)*Math.sin(Math.abs(t)*1.56);
    const y=34+93*Math.cos(t*Math.PI/2);
    const w=45.3+y*.099,z=-(w+4)*Math.sqrt(1-(x/w)**2);
    back.push([x,y,z]);
  }
  tube(g,m.inlay,back,.82);
}

function lowerLeg(g,m,l) {
  // Cast greave. A pair of hollows flanks the spine of the calf.
  const profile=[[0,30.5,35,-2],[1.5,33,36,-1],[5,33.3,36.2,-1],[29,32.8,35.7,0],
    [70,33.9,37.1,-.5],[90,37.1,39,-1],[111,41.7,43.4,-2.1],[133,46.7,47.1,-5.4],
    [153,49.6,51,-6.6],[176,50.5,53,-8.2],[201,49.7,52.4,-6.7],[l-4,47,50,-4],
    [l-2,46,49,-4],[l,43,46,-4]];
  const legPoint=(a,v)=>{
    const [y,w,d,oz]=through(profile,v,.85);
    const c=Math.cos(a),s=Math.sin(a),x=w*s;
    const top=clamp((y-168)/(l-168)),base=clamp((25-y)/21);
    const hollow=bell(Math.abs(x)-14.5,11.6)*bell(y-142,29.7);
    const spine=clamp((y-110)/14)*clamp((6-Math.abs(x))/3.4);
    const sculpt=c<0?hollow*8-spine*3.85:3.5*bell(x,6.6);
    return [x,y+top*(12+22*c)-base*(c*7+1.8*s),oz+d*c+sculpt];
  };
  surface(g,m.armor,84,46,(u,v)=>legPoint(u*tau,v),{wrap:true,caps:true});
  for(const s of sides) {
    const indents=[[.095,.442],[.18,.451],[.32,.49],[.46,.557],[.5,.603],[.466,.65],[.33,.673],[.1,.696]];
    const pts=indents.map(([a,v])=>legPoint(Math.PI+a*s,v));
    tube(g,m.inlay,pts,.83,true);
  }
}

function kneepad(g,m) {
  ellipsoid(g,m.fabric,[0,0,-3],[45,57,44]);
  for(let i=0;i<5;i++) {
    const y=-17+i*9;
    loft(g,m.gasket,[[y-3,43,42],[y+1,45.7,44.2],[y+5,43.4,41.1]],null,36);
  }
  for(const s of sides) {
    const side=group(g,'Knee shield');side.scale.x=s;
    const shield=[
      [[0,-48,62],[10,-42,61],[19,-36,59],[26,-30,54.8],[32,-23,48],[34,-18,39]],
      [[0,-38,66.4],[9,-36,65],[20,-31,62.1],[27,-26,57],[32,-20,50],[36,-16,36]],
      [[0,-16,70],[12,-15,68],[21.7,-14,65.4],[28,-12,62.4],[33,-9,55.4],[38,-5,35]],
      [[0,14,70],[13,14,68],[23.3,14,65.2],[29.3,14,62.9],[35.5,13,57],[42,11,36]],
      [[0,39,67.9],[13.6,39,66.4],[24,38,63.1],[30,36,60.9],[37,30,55],[42,23,35]],
      [[0,47,65.4],[13.6,46,63.8],[24,44,60.4],[30,41,59.4],[36.9,35,53.5],[42,26,35]]
    ];
    const point=(u,v)=>{
      const [x,y,z]=through(shield.map(row=>through(row,u,.88)),v,.8);
      const t=clamp((y+19)/6);
      return [x,y,z-3.3*t*bell(x-(15.5+.084*y),2.35)];
    };
    surface(side,m.armor,40,20,point);
    for(const v of [0,1]) surface(side,m.edging,40,2,(u,h)=>{
      const [x,y,z]=point(u,v);return [x-.6*h,y+(v===0?4:-3)*h,z-(z-25)*h];
    });
    surface(side,m.edging,5,20,(u,v)=>{
      const [x,y,z]=point(1,v);return [x-5*u,y,z-23*u];
    });
  }
}

export function katarnLegs(root,m,bindPose=null) {
  for(const s of sides) {
    const g=group(root,s<0?'Right leg':'Left leg');g.scale.x=s;
    const legFit=bindPose?.leg(s);
    const x=legFit?legFit.foot.x:s===1?111:106,z=legFit?legFit.foot.z:s===1?11:-20;
    const foot=group(g,'Boot',[x,0,z],[0,legFit?.11:s===1?.34:.28,0]);
    foot.scale.set(1.105,1.118,1.073);
    boot(foot,{...m,sole:m.gasket,tread:m.stock});
    const kx=legFit?legFit.knee.x:s===1?95:91,kz=legFit?legFit.knee.z:s===1?35:12;
    const ky=legFit?.knee.y??328;
    const [shin,l]=span(g,'Greave',[x-1,84,z],[kx,ky-34,kz],[legFit?.1:.286,0,1]);
    lowerLeg(shin,m,l);
    const patella=group(g,'Knee',[kx,ky,kz],[.05,legFit?.1:s===1?.33:.26,.045]);
    kneepad(patella,m);
    const [upper,ul]=span(g,'Thigh',[kx,ky+23,kz-3],legFit?[72,537,14]:[75,536,s*4],[legFit?.1:.247,0,1]);
    thigh(upper,m,ul);
  }
}

import {box,group,surface,through,patch,panel,sides,cylinder,ring,tube,insetScrew,mix,loft} from './geometry.js';

// The same pivot can carry the specialist's compact range finder or
// the raised command electrobinocular housing.
export function macroVisor(g,m,raised) {
  const cradle=group(g,raised?'Stowed binoculars':'Specialist viewer',[0,103,1],[raised?-.812:0,0,0]);
  for(const s of sides) {
    const h=group(cradle,'Retaining arm'); h.scale.x=s;
    const pivot=group(h,'Pivot',[67,0,0],[0,Math.PI/2,0]);
    cylinder(pivot,m.graphite,[0,0,-2],13.8,6,'z');
    cylinder(pivot,m.edging,[0,0,2],11.9,6,'z');
    box(pivot,m.inlay,[0,0,5.2],[13,7.5,1],.5);
    for(const i of [-1,0,1])box(pivot,m.gun,[3.4*i,0,6],[1.8,4.5,.81],.23);
    const outline=[[0,12],[17,11],[67,10],[91,16],[109,13],[113,7],[110,-6],[88,-11],[37,-12],[14,-10],[12,1],[6,9]];
    panel(h,m.armor,outline,6,1.18,[69,0,0],[0,-Math.PI/2,0],(x,y,z)=>[x,y,z+x*.068]);
    tube(h,m.moulding,[[69,11,2],[68,11,59],[65,13,83],[64,16,93]],1.75);
  }
  const casing=group(cradle,'Optical bridge',[0,0,102]);
  if(!raised) {
    casing.scale.set(.867,.87,1.29);
    casing.position.set(0,8,109);
  }
  const shell=raised?m.armor:m.graphite;
  const edge=[[-63,-12],[-13,-12],[-9,-7],[9,-7],[14,-12],[63,-12],[69,-6],[69,11],[63,15],[-63,15],[-69,11],[-69,-6]];
  panel(casing,raised?m.edging:m.gun,edge,24,1.78);
  const face=[[-65,-5],[-65,11],[65,11],[65,-5],[59,-9],[16,-9],[11,-5],[-11,-5],[-16,-9],[-59,-9]];
  panel(casing,shell,face,4,1.42,[0,0,13]);
  box(casing,m.inlay,[0,5,15.8],[127,9,2.9],1.36);
  box(casing,m.recess,[0,6,17.4],[124,4.8,1.46],1.12);
  box(casing,m.tinted,[0,6,18.3],[120,3,1.2],.59);
  box(casing,m.metal,[0,6.8,18.99],[109,.61,.28],.1);
  box(casing,m.gun,[0,13,-3],[120,4,19],.7);
  box(casing,shell,[0,15,-5],[114,2,17],.8);
  for(const s of sides) {
    box(casing,m.inlay,[38*s,-3,16.3],[44,1.51,1],.71);
    insetScrew(casing,m,[60*s,-2,16.1],'z',1.36);
  }
}

export function commandVisor(g,m) {
  for(const side of sides) {
    const h=group(g,'Command peak'); h.scale.x=side;
    const shelf=[
      [[0,129,80],[20,129,78],[42,129,68],[58,129,49],[68,128,22],[68,126,-3]],
      [[0,137,101],[20,135,98],[43,132,91],[59,130,78],[69,128,49],[73,125,-4]],
      [[0,137,119],[24,134,117],[43,131,113],[57,129,102],[68,126,80],[75,124,3]]
    ];
    patch(h,m.stripe,shelf,.83,6);
    const lower=shelf.map(r=>r.map(([x,y,z])=>[x,y-6,z]));
    patch(h,m.inlay,lower,.83,6);
    patch(h,m.stripe,[lower[2],shelf[2]],.83,6);
    const bottom=[[0,120,120],[22,120,117.5],[43,120,114.2],[57,118,103],[68,118,81],[75,117,4]];
    patch(h,m.stripe,[bottom,shelf[2]],.45,5);
    tube(h,m.edging,bottom.slice(0,-1),.91);
    const flap=[
      [[57,119,103],[61,118,95],[68,118,81],[72,118,45],[75,117,4]],
      [[57,115,101],[61,114,93],[68,114,80],[72,114,45],[75,114,4]],
      [[58,80,89],[62,83,82],[67,88,66],[72,90,36],[74,90,4]],
      [[60,59,77],[64,62,70],[68,67,53],[71,73,31],[72,88,6]]
    ];
    patch(h,m.stripe,flap,.49,6);
    const inside=flap.map(row=>row.map(([x,y,z])=>[x-3.6,y,z]));
    patch(h,m.inlay,inside,.49,6);
    patch(h,m.stripe,[flap[3],inside[3]],.49,6);
    patch(h,m.stripe,[flap.map(r=>r[0]),inside.map(r=>r[0])],.51,5);
    for(let j=0;j<3;j++) box(h,m.gasket,[68,111-5*j,76-j*2],[2,1.3,4.1],.32,[0,.41,0]);
    cylinder(h,m.graphite,[71,105,0],14.1,13,'x');
    cylinder(h,m.gun,[77,105,0],11.3,4,'x');
    cylinder(h,m.gasket,[79,105,0],7.1,3,'x');
    const pad=[
      [[10,129,80],[22,129,76],[33,129,70],[42,129,63]],
      [[10,148,73],[22,148,69],[33,148,63],[42,148,54]],
      [[10,163,64],[22,163,60],[31,163,52],[39,163,44]]
    ];
    patch(h,m.stripe,pad,.81,6);
    tube(h,m.stripe,pad.map(r=>r[3]),1.82);
    tube(h,m.stripe,pad.map(r=>r[0]),1.41);
    tube(h,m.stripe,pad[2],1.21);
    tube(h,m.inlay,pad[0],1.61);
  }
  const beacon=group(g,'Temple lamp',[57,143,53],[-.1,.1,0]);
  box(beacon,m.edging,[-8,1,-2],[23,20,21],4.32);
  cylinder(beacon,m.stripe,[0,0,0],12.2,34,'z');
  cylinder(beacon,m.shell,[0,0,13],11.8,14,'z');
  cylinder(beacon,m.gun,[0,0,21],10.7,4,'z');
  cylinder(beacon,m.lens,[0,0,23],8.9,2,'z');
  ring(beacon,m.alloy,[0,0,24],6.9,.64,'z');
  for(const s of sides) {
    const antenna=group(g,'Communications whip',[s*70,106,-9],[.015,0,.04*s]);
    cylinder(antenna,m.stock,[0,11,0],3.52,37);
    if(s<0) cylinder(antenna,m.graphite,[0,43,0],2.75,29,'y',2.1);
    else {
      cylinder(antenna,m.gun,[0,50,0],.91,73);
      box(antenna,m.graphite,[0,87,6],[4,4,19],.93);
    }
  }
}

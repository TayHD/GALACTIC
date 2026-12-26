import {group,box,panel,loft,cylinder,ellipsoid,ring,tube,sides,tau,through,surface,mix} from '../model/geometry.js';
import {bar,barrel,shaft,axial,strut,port,tooling,metal,vent,pivot,mast} from '../machines/hardware.js';
import {rivet,fasteners,flange,chine,republicFinish} from './chassis.js';
import {formed,facing} from '../machines/sheet.js';
import {cloneCrew} from './cloneCrew.js';

// Republic 74-Z. The twin outriggers meet at the open center of the four
// vanes. The side view on Saleucami also shows the long underslung foot bars.
function yoke(g,m,c){
  const h=group(g,'Vane assembly',[0,266,707],[0,0,c.bank==='left'?.244:c.bank==='right'?-.244:0]);
  pivot(h,m,[0,0,0],27,214,m.bearing,2);
  for(const s of sides){
    const cheek=group(h,'Steering cheek');cheek.scale.x=s;
    const upper=[[63,2],[-29,-6],[-98,28],[-60,43],[-47,91],[57,83]];
    const lower=[[64,-3],[-16,4],[-59,-11],[-121,-36],[-175,-78],[-53,-58],[64,-34]];
    for(const [shape,d] of [[upper,1],[lower,-1]]){
      const vane=group(cheek,'Repulsor vane',[88,0,0],[0,Math.PI/2,0]);
      vane.rotateX(-d*.333);
      const warp=(x,y,z)=>[x,y,z+.00059*x*x-.00078*y*y];
      formed(vane,m.edge,shape,13,warp);
      formed(vane,m.skin,shape.map(([x,y])=>[x*.982,y*.956]),14.52,warp);
      formed(vane,m.panel,d>0?[[61,6],[-13,0],[-24,87],[49,82]]:[[60,-6],[-17,3],[-73,-19],[-98,-62],[-55,-55],[60,-32]],15.59,warp);
      if(d>0) {
        for(const x of [-12,10])rivet(vane,m,[x,34,9],5.4);
        box(vane,m.edge,[35,71,4],[12,5,6],1.1);
      }else bar(vane,m.under,[49,-18,9],[-84,-37,13],5,3,.72);
    }
    cylinder(cheek,m.bearing,[107,0,0],21,48,'x');
    cylinder(cheek,m.edge,[129,0,0],19,9,'x',15);
    cylinder(cheek,m.under,[135,0,0],6,6,'x');
    for(const d of sides)bar(cheek,m.under,[70,35*d,0],[96,3*d,6],9,13,1.12);
  }
  return h;
}
function spars(g,m,c){
  const h=group(g,'Steering outriggers');
  for(const s of sides) {
    const p=group(h,'Spar');p.scale.x=s;
    const q=[46,349,31],r=[54,267,709];
    bar(p,m.gun,q,r,29,26,2.11,[0,1,0]);
    bar(p,m.under,[48,348,61],[55,290,519],38,34,2.4,[0,1,0]);
    bar(p,m.bearing,[48,361,182],[53,310,533],17,9,1.43,[0,1,0]);
    tube(p,m.black,[[55,316,102],[68,316,146],[68,305,309],[65,272,615],[48,261,702]],3.24);
    box(p,m.bearing,[53,287,532],[45,46,21],4,[.113,0,0]);
    box(p,m.bearing,[48,321,233],[52,51,44],3.39,[.141,0,0]);
    for(const [z,y] of [[144,333],[236,321],[538,286],[643,274]]){
      rivet(p,m,[70,y,z],6.32,'x',m.alloy);
      bar(p,m.gun,[53,y+23,z],[61,y-21,z+6],37,11,1.31);
    }
    cylinder(p,m.under,[51,268,677],32,67,'z',29);
    cylinder(p,m.gun,[51,265,703],38,38,'z',35);
  }
  for(const [z,y] of [[327,310],[523,287],[649,276]])bar(h,m.black,[-47,y,z],[47,y,z],16,22,1.98);
  const laser=group(h,'Chin blaster',[0,308,59],[c.blaster==='low'?.19:.039,0,0]);
  cylinder(laser,m.bearing,[0,-29,0],33,69);
  pivot(laser,m,[0,-58,0],31,59,m.gun,1);
  cylinder(laser,m.under,[0,-58,78],23,167,'z');
  for(let j=0;j<6;j++)ring(laser,m.black,[0,-58,81+13*j],23,3.99,'z',24);
  barrel(laser,m,[0,-58,159],105,11.62,m.bearing,1.36);
  return laser;
}

function seat(g,m,c){
  const h=group(g,'Speeder body');
  chine(h,m.under,[[-839,0,296,419,122,17,13],[-751,0,279,443,144,16,21],
    [-513,0,273,453,116,16,29],[-294,0,271,462,79,12,22],[-64,0,293,416,93,17,19],[91,0,306,392,71,12,21]]);
  const shield=axial(h,m.skin,[[-294,91,27,0,423,.57],[-251,124,39,0,433,.514],[-123,141,66,0,422,.552],
    [-34,151,75,0,408,.58],[57,146,59,0,382,.64],[125,128,38,0,367,.61],[181,98,19,0,352,.519],[209,77,9,0,343,.62]],48);
  facing(h,m.panel,shield,48,2,7,(u,v)=>24+(u-.5)*(5+v),2.33,12).rotateX(Math.PI*.5);
  box(h,m.edge,[0,339,162],[184,16,82],4.34,[.099,0,0]);
  box(h,m.black,[0,316,112],[188,16,73],4.19,[.077,0,0]);
  for(const s of sides) {
    const d=group(h,'Rear flank');d.scale.x=s;
    const guard=[[-102,331],[103,331],[180,382],[199,487],[118,497],[59,479],[-17,432]];
    panel(d,m.trim,guard,7,2.46,[137,0,0],[0,Math.PI/2,0],(x,y,z)=>[x,y,z-.00109*(x-51)**2]);
    bar(d,m.under,[137,344,75],[138,383,-37],5,3,1.04);
    for(const z of [-51,-8,41])rivet(d,m,[145,361-z*.224,z],5.74,'x',m.bearing);
    const handle=group(d,'Handlebar pivot',[113,407,-139],[.184,0,0]);
    pivot(handle,m,[0,0,0],28,49,m.under,1);
    bar(handle,m.bearing,[0,0,2],[0,101,27],24,31,2.13);
    bar(handle,m.gun,[0,98,26],[0,146,4],21,23,1.73);
    tube(d,m.black,[[112,541,-118],[61,494,-190],[74,384,-221],[81,318,-183]],6);
    cylinder(d,m.bearing,[97,308,-368],58,107,'x');
    for(let j=0;j<6;j++)cylinder(d,m.black,[77+12*j,309,-368],63,7,'x');
    port(d,m,[151,307,-368],47,m.under,'x',m.gun);
    const tail=group(d,'Drive fairing',[126,0,0],[0,Math.PI/2,0]);
    panel(tail,m.edge,[[462,354],[589,303],[799,299],[851,311],[848,418],[712,443],[535,433]],21,2.19);
    panel(tail,m.skin,[[468,357],[589,311],[799,308],[841,318],[844,423],[707,446],[539,433]],13,2.03,[0,0,11]);
    for(let i=0;i<3;i++)box(tail,m.under,[572+27*i,381,19],[12,69,7],1.9,[0,0,-.349]);
    box(tail,m.panel,[768,368,19],[46,99,4],1.3);
    fasteners(tail,m,[684,338,20],[816,339,20],4,4.41);
    cylinder(d,m.bearing,[119,312,-712],27,233,'z');
    for(let j=0;j<4;j++)ring(d,m.black,[119,312,-724+31*j],27,4,'z',24);
    // Foot loops cant outwards just below the drive casing.
    const foot=[148,183,-475],joint=[164,292,-668];
    bar(d,m.gun,joint,foot,21,27,2.33,[0,1,0]);
    bar(d,m.under,[154,306,-575],[146,188,-463],18,24,2.01,[0,1,0]);
    tube(d,m.bearing,[[132,182,-479],[134,171,-427],[159,167,-405],[173,188,-423],[168,200,-478]],7.4);
    box(d,m.black,[147,181,-458],[51,13,92],2.11,[.062,0,0]);
    pivot(d,m,joint,21,53,m.under,2);
  }
  box(h,m.under,[0,450,-436],[173,69,294],23);
  box(h,m.black,[0,469,-421],[157,41,238],15);
  const board=group(h,'Dashboard',[0,477,-164],[-.476,0,0]);
  box(board,m.under,[0,0,0],[99,42,71],8);
  for(const x of [-31,0,31])port(board,m,[x,0,-33],13,x===-31?m.amber:m.window,'-z',m.edge);
  return h;
}

function speedBrakes(g,m,c) {
  const h=group(g,'Air brakes');
  for(const d of sides){
    const p=group(h,'Brake flap',[d*72,408,-801],[c.airBrake==='out'?.69:0,0,0]);
    pivot(p,m,[0,0,0],14,102,m.gun,1);
    chine(p,m.skin,[[-108,0,-149,31,81,15,13],[-71,0,-141,37,71,12,17],[-12,0,-58,32,61,8,14]]);
    box(p,m.under,[0,-62,-111],[91,127,11],6.31);
    vent(p,m,[0,-62,-119],81,112,8,[0,Math.PI,0],m.bearing);
    bar(p,m.edge,[d*61,-129,-95],[d*78,8,-102],13,12,1.78);
    box(p,m.panel,[0,17,-112],[119,22,9],1.82);
    strut(h,m,[d*89,313,-707],[d*87,c.airBrake==='out'?415:315,-852],15,.39,m.gun);
  }
  if(c.cargo==='bedroll'){
    cylinder(h,m.canvas,[0,483,-717],48,211,'x',51,26);
    for(const d of sides){
      for(const r of [17,27,37])ring(h,m.under,[d*107,483,-717],r,3,'x',21);
      cylinder(h,m.black,[d*76,483,-717],52,17,'x');
      box(h,m.under,[d*76,533,-717],[27,11,26],1.5);
      bar(h,m.black,[d*76,487,-671],[d*76,431,-645],18,8,1.41);
    }
  }else{
    box(h,m.edge,[0,440,-689],[168,15,163],6);
    for(const x of [-56,-28,0,28,56])box(h,m.under,[x,448,-687],[11,7,109],2.11);
  }
  return h;
}

export function speeder(g,m,c) {
  republicFinish(tooling(m,0xc6c3bc,0x928e87,0x514846,.331));
  m.canvas=metal('Rolled canvas',0x836747,.69,.04,1.35);
  const h=group(g,'74-Z');seat(h,m,c);
  const profile={position:[0,491,-448],scale:.733,lean:.387,seat:true,helmet:c.crew,
    grip:[183,219,393],knee:[165,-96,157],foot:[208,-414,-36],rake:.037,toe:.1,look:.057};
  const head=c.crew!=='empty'&&cloneCrew(h,c,profile);
  for(const s of sides){
    const [x,y,z]=head?head.grips[s]:profile.grip.map((n,i)=>n*profile.scale*(i===0?s:1)+profile.position[i]);
    const elbow=[s*113,549,-108];
    const top=[x-26*s,y-6,z];
    pivot(h,m,elbow,15,26,m.gun,1);
    bar(h,m.bearing,elbow,top,16,21,1.72);
    box(h,m.under,top,[19,29,31],2.06,[.369,0,0]);
    cylinder(h,m.black,[x,y,z],8.71,48,'x');
    cylinder(h,m.edge,[x+s*24,y,z],10,5,'x');
    tube(h,m.black,[[s*103,539,-116],[s*98,579,-153],[s*91,613,-156],top],3.32);
    rivet(h,m,[x-26*s,y+10,z],4.81,'y',m.hot);
  }
  speedBrakes(h,m,c);
  const weapon=spars(h,m,c);yoke(h,m,c);
  return {head:head?.helmet,weapon};
}

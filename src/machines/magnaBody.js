import {group,panel,box,ellipsoid,cylinder,ring,loft,patch,tube,sides} from '../model/geometry.js';
import {pivot,vent,bar,shaft} from './hardware.js';

function chassis(g,m) {
  const hip=group(g,'Pelvic carriage',[0,636,-12]);
  pivot(hip,m,[0,0,0],24,152,m.bearing,0);
  loft(hip,m.under,[[-29,19,24],[-19,35,36],[17,45,43],[40,30,35]],null,36);
  for(const s of sides) {
    const tab=group(hip,'Pelvic wing');
    tab.scale.x=s;
    panel(tab,m.skin,[[0,-19],[12,-22],[18,-39],[39,-35],[51,6],[58,50],
      [49,53],[32,29],[0,23]],16,2.2,[0,0,29],null,(x,y,z)=>[x,y,z+14-.013*x*x]);
    bar(tab,m.edge,[19,-35,44],[48,40,19],5.5,4,1.1);
    cylinder(tab,m.under,[54,0,0],30,11,'x',27);
    ring(tab,m.edge,[58,0,0],25,2.6,'x');
    box(tab,m.edge,[24,4,-38],[21,42,14],4,[.12,.06,-.12]);
  }
  cylinder(hip,m.bearing,[0,3,52],11,4,'z',11,16);
  const waist=group(g,'Abdominal drive');
  loft(waist,m.under,[[643,28,31,0,-6],[675,37,40,0,-9],[709,42,43,0,-13],
    [742,49,45,0,-12],[776,54,50,0,-9],[810,55,55,0,-7]],null,36);
  for(let i=0;i<4;i++){
    const r=36+5*i;
    const link=group(waist,'Waist ring',[0,663+35*i,-10]);
    cylinder(link,m.black,[0,2,0],r+2,18,'y',r+3,32);
    cylinder(link,m.bearing,[0,10,0],r+6,6,'y',r+5,32);
    ring(link,m.under,[0,5,0],r+4,1.7,'y',28);
  }
  for(const d of sides) {
    tube(waist,m.black,[[d*23,649,-24],[d*39,690,-39],[d*47,746,-37],[d*44,801,-43]],7);
    tube(waist,m.bearing,[[d*30,665,6],[d*37,691,16],[d*43,740,23],[d*52,790,21]],5);
  }
}

function chest(g,m) {
  const b=group(g,'Thoracic cage');
  cylinder(b,m.under,[0,899,0],24,285,'x');
  loft(b,m.under,[[774,59,42,0,-6],[807,83,58,0,0],[872,92,65],[905,78,58],
    [922,60,51,0,-3],[935,36,28,0,-7]],null,36);
  // Raised pectoral frames around the narrow breastbone. Keep the
  // spaces under the arms open to the lateral cooling ribs.
  for(const s of sides) {
    const h=group(b,'Shoulder bridge');
    h.scale.x=s;
    cylinder(h,m.bearing,[111,899,0],28,26,'x');
    ring(h,m.edge,[122,899,0],25,3.23,'x');
    for(let i=0;i<6;i++) {
      const y=777+11*i;
      box(h,m.bearing,[79+i*2,y,0],[22,7,79+i*2],1.91,[0,-.18,0]);
    }
    const arch=[
      [[10,901,-50],[30,903,-60],[62,895,-64],[90,871,-46],[105,848,-25]],
      [[17,930,-18],[39,941,-29],[61,943,-33],[96,912,-26],[111,875,-13]],
      [[27,927,15],[42,943,19],[68,946,22],[102,907,12],[117,853,0]],
      [[30,908,52],[48,930,56],[76,928,45],[107,897,41],[116,857,34]],
      [[33,884,65],[53,895,71],[86,883,69],[104,867,53],[111,830,39]],
      [[25,864,73],[46,870,74],[71,863,78],[90,822,62],[94,796,46]]
    ];
    patch(h,m.skin,arch,.81,5,true);
    tube(h,m.edge,arch.at(-1),2.81);
    tube(h,m.bearing,arch.map(p=>p[0]),3.37);
    panel(h,m.skin,[[38,795],[62,793],[81,815],[78,848],[65,861],[46,863]],9,1.91,[0,0,52],null,
      (x,y,z)=>[x,y,z+.31*(y-798)-.29*(x-45)]);
    tube(h,m.bearing,[[46,853,73],[46,807,71],[31,790,69]],2.4);
    bar(h,m.edge,[74,797,-37],[92,872,-46],21,28,4);
    box(h,m.skin,[48,841,-62],[34,119,14],3.15,[.05,0,-.17]);
    bar(h,m.bearing,[37,798,-57],[43,915,-50],7.6,7.2,1.4);
    shaft(h,m.under,[16,913,52],[38,884,69],6.58);
  }
  const front=group(b,'Sternal plate');
  const shape=[[-15,686],[-26,704],[-31,768],[-38,802],[-35,855],[-24,879],
    [24,879],[35,855],[38,802],[31,768],[26,704],[5,686]];
  panel(front,m.skin,shape,15,2.51,null,null,(x,y,z)=>[x,y,z+77-.012*x*x-.0018*(y-804)**2]);
  for(let i=-2;i<=2;i++){
    const x=i*7;
    bar(front,m.under,[x,704,66],[x,741,77],4,7,.98);
  }
  for(const s of sides)bar(front,m.edge,[s*27,838,77],[s*24,860,72],8,10,1.8);
  const eye=group(front,'Secondary receptor',[0,774,77],[-.09,0,0]);
  cylinder(eye,m.under,[0,0,0],23,17,'z');
  ring(eye,m.edge,[0,0,9],20,2.4,'z',40);
  cylinder(eye,m.black,[0,0,9],18,6,'z');
  ellipsoid(eye,m.redGlass,[0,0,11],[15,15,5]);
  ellipsoid(eye,m.hot,[0,0,15],[9,9,1.56]);
  vent(b,m,[0,841,-67],49,76,8,[0,Math.PI,0]);
  box(b,m.edge,[0,905,-57],[53,31,21],3.3,[.1,0,0]);
  const clavicle=group(b,'Collar axle',[0,905,54]);
  cylinder(clavicle,m.edge,[0,0,0],18,30,'z');
  cylinder(clavicle,m.under,[0,0,16],15,5,'z');
  ring(clavicle,m.edge,[0,0,19],9,2.4,'z');
  cylinder(clavicle,m.bearing,[0,0,20],6,3,'z');
}
export function magnaBody(g,m) {
  chassis(g,m);
  chest(g,m);
}

import {box,cylinder,ellipsoid,group,panel,ring,sides,tube} from '../model/geometry.js';
import {bar,pivot,strut,vent} from '../machines/hardware.js';
import {chine,fasteners,rivet} from './chassis.js';
import {cloneCrew} from './cloneCrew.js';
import {beamCover} from './barcPanels.js';

// The standing rider defines the scale of the shared bike and sidecar.
export const riderScale=.512;
const origin=[0,337,-263];
const grip=[208,250,215],foot=[225,-324,339];
const rake=-.624;

// The light dorsal strips are separate rails. The gap between them is
// deep enough to see the actuator, bundled cables and vents in the beam.
function spar(g,m) {
  const h=group(g,'Open spine');
  chine(h,m.under,[[-464,0,223,284,68,12,12],[-369,0,211,296,76,17,18],
    [-281,0,216,291,67,16,19],[-126,0,224,286,52,10,16],[31,0,221,268,54,7,9],
    [64,0,220,253,54,5,8],[226,0,222,252,54,6,9],[414,0,220,247,47,4,7]]);
  chine(h,m.skin,[[-397,0,237,304,68,12,14],[-312,0,229,298,63,11,13],
    [-238,0,227,296,61,13,15],[-158,0,231,307,52,13,11],[-80,0,231,286,53,7,14],
    [41,0,231,272,52,8,9],[73,0,230,254,49,7,8]]);
  for(const d of sides){
    const s=group(h,'Channel wall');s.scale.x=d;
    const edge=[[-385,67,253,294,13],[-331,64,256,294,14],[-177,53,258,289,13],
      [-140,52,257,297,12],[-93,54,256,293,12],[18,57,251,288,11],[195,57,247,283,11],
      [346,51,244,281,11],[410,37,244,279,12],[459,15,250,277,11],[469,8,252,275,8]];
    chine(s,m.trim,edge.map(p=>[...p,3.2,3.14]));
    chine(s,m.panel,edge.map(([z,x,b,t,w])=>[z,x,b+8,b+16,w+1.24,1.4,1.19]));
    const rail=[[52,46,274,289,4],[335,40,271,285,4],[408,27,270,282,4],[465,3,270,278,4]];
    chine(s,m.edge,rail.map(p=>[...p,1.5,1.37]));
    // Slotted covers along the beam above the red line, and clamps below it.
    for(const [a,b] of [[24,96],[112,190],[206,284]]) {
      const x=z=>70.4-.0165*(z-18),y=z=>.021*(z-18);
      beamCover(s,m,[[x(a),270-y(a),a],[x(b),270-y(b),b],[x(b)-1,285-y(b),b],[x(a)-1,285-y(a),a]],[20,260,150],7);
    }
    for(const z of [40,120,200,280,350]) {
      box(s,m.bearing,[53,236,z],[8,22,14],1.6);
      rivet(s,m,[57.6,236,z],2.4,'x',m.under);
    }
    tube(s,m.under,[[56,229,20],[57,229,120],[57,229,280],[52,230,372]],3.6,false,8);
    for(const z of [78,106,184,202,277,309])rivet(s,m,[68,271-.027*z,z],2.35,'x');
    tube(s,m.bearing,[[29,276,54],[33,263,126],[31,263,250],[23,257,336],[6,274,433]],3.3);
    bar(s,m.under,[50,289,-161],[43,303,-76],8,12,1.01);
  }
  box(h,m.black,[0,251,206],[96,8,287],1.98,[.013,0,0]);
  cylinder(h,m.bearing,[0,263,181],13,201,'z');
  for(const z of [94,151,207,277]){
    cylinder(h,m.under,[0,264,z],16,14,'z');
    bar(h,m.bearing,[-28,258,z],[27,258,z],14,9,1,[0,1,0]);
  }
  for(let i=0;i<11;i++)box(h,m.under,[0,258,275+i*6],[49,8,3],.7,[-.28,0,0]);
  const point=group(h,'Cable guard',[0,272,415]);
  chine(point,m.under,[[-99,0,-26,1,32,7,4],[-44,0,-27,45,34,6,4],
    [6,0,-24,22,24,4,3],[52,0,-12,2,12,4,2]]);
  chine(point,m.panel,[[-95,0,-7,0,28,3,2],[-41,0,-6,51,31,6,4],
    [-20,0,-6,45,29,5,3],[48,0,-6,7,13,4,3]]);
  for(const d of sides)bar(point,m.edge,[d*31,46,-42],[d*10,4,46],3,6,.86,[0,1,0]);
  fasteners(point,m,[-24,51,-39],[24,51,-39],4,2.12,'y');
}

function saddle(g,m) {
  const seat=group(g,'Rider saddle',[0,299,-266]);
  chine(seat,m.bearing,[[-103,0,-44,-6,67,7,9],[-50,0,-23,0,57,5,9],[12,0,-22,1,46,5,8],[57,0,-28,2,35,6,8],[102,0,-15,2,38,6,5]]);
  chine(seat,m.black,[[-81,0,-10,13,59,6,4],[-49,0,-9,12,58,7,6],
    [12,0,-8,6,42,5,4],[31,0,-8,6,34,5,4],[77,0,-7,9,32,6,4],[101,0,-8,18,32,7,4]]);
  for(const s of sides) {
    tube(seat,m.bearing,[[s*54,10,-79],[s*52,10,-42],[s*32,5,5],[s*31,5,15],[s*30,7,72],[s*29,14,97]],1.68);
  }
  const back=group(seat,'Pilot backrest',[0,9,-72],[-.277,0,0]);
  panel(back,m.under,[[-63,6],[-58,71],[-39,140],[-21,158],[21,158],[39,140],[58,71],[63,6]],14,3);
  panel(back,m.black,[[-60,6],[-54,68],[-44,98],[44,98],[54,68],[60,6]],15,4.04,[0,0,11]);
  panel(back,m.black,[[-42,110],[-28,144],[28,144],[42,110]],14,3.16,[0,0,9]);
  panel(back,m.under,[[-18,145],[-12,207],[12,207],[18,145]],14,2.1,[0,0,1]);
  panel(back,m.black,[[-15,151],[-10,204],[10,204],[15,151]],7,1.5,[0,0,11]);
}

function handlebars(g,m) {
  const post=group(g,'Handlebars',[0,281,0]);
  cylinder(post,m.under,[0,-3,0],42,21);
  cylinder(post,m.panel,[0,6,0],38,10);
  cylinder(post,m.edge,[0,17,0],29,14);
  const x=grip[0]*riderScale,y=origin[1]-281+grip[1]*riderScale,z=origin[2]+grip[2]*riderScale;
  pivot(post,m,[0,37,-6],14,79,m.bearing,1);
  for(const s of sides){
    const h=group(post,'Handlebar');
    h.scale.x=s;
    tube(h,m.bearing,[[24,36,-6],[31,95,-20],[41,116,-59],[59,157,-116],[74,y,z]],6.4);
    tube(h,m.black,[[33,28,-6],[42,106,-39],[57,122,-88],[71,145,-121],[99,y-4,z]],2.08);
    for(const p of [[25,42,-9],[40,115,-59],[71,177,z+9]])pivot(h,m,p,8.63,13,m.edge,0);
    bar(h,m.edge,[32,42,-1],[33,96,-14],7,9,1.55);
    const hold=group(h,'Handgrip',[x,y,z]);
    cylinder(hold,m.under,[-22,0,0],5.6,27,'x');
    cylinder(hold,m.black,[0,0,0],5.23,35,'x');
    cylinder(hold,m.bearing,[20,0,0],6.78,9,'x');
    cylinder(hold,m.edge,[23,0,0],5.75,4,'x');
    for(const i of [-12,-6,0,6,12])ring(hold,m.under,[i,0,0],5.16,.86,'x',20);
    tube(hold,m.bearing,[[-26,1,0],[-23,14,-7],[-17,29,-10]],2.44);
    cylinder(hold,m.edge,[-17,29,-10],4.41,7,'x');
    const lever=group(g,'Knee lever',[58*s,290,-19],[0,0,-.25*s]);
    lever.scale.x=s;
    box(lever,m.bearing,[0,16,0],[7,66,9],1.32,[.19,0,0]);
    box(lever,m.under,[0,47,8],[19,21,26],2.23,[.19,0,0]);
    box(lever,m.trim,[0,57,8],[18,4,19],1.25,[.19,0,0]);
  }
  tube(post,m.black,[[-29,93,-20],[0,116,-45],[28,93,-20]],4);
}

function pedals(frame,m) {
  const y=origin[1]+foot[1]*riderScale,z=origin[2]+foot[2]*riderScale;
  for(const d of sides){
    const h=group(frame,'Foot support');h.scale.x=d;
    const x=foot[0]*riderScale;
    const heel=[x,y,z];
    const board=group(h,'Pedal',heel,[rake,.018,0]);
    box(board,m.under,[0,-6,15],[59,8,104],2.11);
    box(board,m.bearing,[0,-9,18],[42,7,93],1.74);
    for(let i=0;i<7;i++)box(board,m.black,[0,-2,-26+i*14],[56,3.56,7],1.23);
    pivot(board,m,[0,-11,-22],7,72,m.edge,1);
    bar(h,m.skin,[49,258,-271],[87,166,-141],23,35,2.08,[1,0,0]);
    bar(h,m.bearing,[89,169,-143],[x-26,y-26,z-12],12,13,1.98,[1,0,0]);
    strut(h,m,[49,245,-182],[81,y-16,z-12],6.92,.54,m.edge);
    bar(h,m.under,[63,228,-275],[69,235,-162],19,17,1.43,[0,1,0]);
    vent(board,m,[1,-13,21],31,49,6,[Math.PI/2,0,0],m.black);
  }
}

export function barcFrame(g,m,c) {
  const h=group(g,'Backbone');
  spar(h,m);
  saddle(h,m);
  pedals(h,m);
  handlebars(h,m);
  const console=group(h,'Rider instruments',[0,333,-155],[-.523,0,0]);
  box(console,m.under,[0,-13,0],[85,69,28],9.3);
  box(console,m.trim,[0,-14,-10],[81,63,19],8.13);
  box(console,m.window,[0,-8,-21],[64,38,9],4.61);
  for(let i=-3;i<=3;i++){
    box(console,m.readout,[i*8,-2,-26],[6,13-Math.abs(i),1.46],.56);
    box(console,i===3?m.amber:m.bearing,[i*9,-26,-20],[6,5,2],.71);
  }
  for(const d of sides)ellipsoid(console,m.edge,[d*30,18,0],[5,5,12]);
  if(c.crew!=='empty')return cloneCrew(h,c,{position:origin,grip,knee:[184,-61,220],foot,rake,
    scale:riderScale,seat:true,helmet:c.crew,lean:.043,toe:.018});
}

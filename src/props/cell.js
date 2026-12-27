import {group,cylinder,box,panel,sides,tau} from '../model/geometry.js';
import {metal} from '../machines/hardware.js';
import {depotMaterials,fastener,outline,turned,up} from './fabrication.js';

// The loose cell and the cartridges inside a field box share this part.
// Dimensions below are millimetres in the part frame.
export const cellScale=4;
export const capSeat=248,capTurn=Math.PI/3;
export const capRest=[122,0,28];

export function cellMaterials(m) {
  depotMaterials(m);
  m.charge=metal('Anodized sleeve',0x2b5374,.354,.48,1.08);
  m.silver=metal('Spun alloy',0x94999c,.362,.64,.94);
  m.tab=metal('Contact',0xb88f55,.306,.79,.5);
}

function barrel(g,m) {
  const foot=group(g,'Cell foot');
  turned(foot,m.gasket,[[36,0],[47,0],[49,2],[49,10],[47,12],[36,12],[36,0]]);
  cylinder(foot,m.trim,[0,10,0],43,13);
  cylinder(foot,m.black,[0,3.4,0],31,1.3);
  cylinder(foot,m.bearing,[0,2.8,0],22,1.5,'y',24,12);
  cylinder(foot,m.black,[0,2,0],11,1,'y',11,6);
  cylinder(foot,m.rim,[0,16,0],50,11);
  cylinder(foot,m.silver,[0,26.5,0],50.5,12,'y',48);
  cylinder(foot,m.black,[0,22,0],50.7,2);
  cylinder(g,m.charge,[0,103,0],47,148).name='Charge sleeve';
  for(let i=0;i<4;i++) {
    const frame=group(g,'Sight port',[0,99,0],[0,i*tau/4,0]);
    panel(frame,m.trim,outline(9,51,4),2,1,[0,0,46.7]);
    if(i%2) {
      for(let j=-3;j<=3;j++)box(frame,m.black,[0,j*12,48.55],[10,4,1]);
    } else {
      panel(frame,m.black,outline(6,45,3),.9,.45,[0,0,49]);
      box(frame,m.signal,[0,5,50],[5.2,59,1.2],.52);
      for(let j=0;j<3;j++)box(frame,m.silver,[0,-29-j*4,50],[6,1.7,.8]);
    }
    for(const s of sides)fastener(frame,m,0,s*47,48.7,2.4);
  }
  for(const [y,r,h,mat] of [[34,48.4,3,m.black],[40,47.5,2,m.silver],
    [167,47.6,2,m.silver],[174,48.5,4,m.trim]])cylinder(g,mat,[0,y,0],r,h);
}

function collar(g,m) {
  const fins=group(g,'Cooling fins');
  cylinder(g,m.silver,[0,186,0],49.7,20,'y',50.2);
  const grip=group(g,'Knurled ring',[0,186,0]);
  for(let i=0;i<80;i++) {
    const a=i*tau/80;
    box(grip,m.silver,[50*Math.sin(a),0,50*Math.cos(a)],[2.7,14,2],0,[0,a,0]);
  }
  cylinder(fins,m.black,[0,215,0],46,40);
  for(let j=0;j<6;j++)cylinder(fins,m.silver,[0,197+j*7.4,0],51,3);
  for(let i=0;i<6;i++) {
    const strip=group(g,'Collar rib',[0,215.5,0],[0,(i+.5)*tau/6,0]);
    box(strip,m.silver,[0,0,48.6],[9,40,5],1.1);
    fastener(strip,m,0,-14,51,2.8);
  }
  cylinder(g,m.trim,[0,241,0],50.5,12);
  cylinder(g,m.charge,[0,240.5,0],51.2,10).name='Index band';
  cylinder(g,m.gasket,[0,246.6,0],49,2.2).name='Cap seat';
  const plug=group(g,'Cell socket',[0,243,0],up);
  cylinder(plug,m.trim,[0,0,3],39,4,'z',36);
  cylinder(plug,m.black,[0,0,4],32,2.5,'z');
  cylinder(plug,m.liner,[0,0,5],26,2,'z',24,12);
  for(const s of sides) {
    cylinder(plug,m.black,[s*12,0,6.5],8,3,'z',8,16);
    cylinder(plug,m.tab,[s*12,0,9],6.2,5,'z',5.5,16);
    fastener(plug,m,0,s*28.5,5,2.8);
  }
}

function cover(cap,m) {
  turned(cap,m.silver,[[42,0],[50.5,0],[52,1.5],[52,12],[48,16],
    [34,16],[34,9],[41,9],[41,1],[42,0]]);
  cylinder(cap,m.trim,[0,11,0],39,4.4);
  cylinder(cap,m.black,[0,13,0],31,2);
  cylinder(cap,m.rim,[0,14,0],25,2,'y',24,12);
  for(const y of [3,7])turned(cap,m.trim,[[51.8,y],[52.2,y],[52.2,y+1],[51.8,y+1]]);
  const dial=group(cap,'Cap key',[0,14.5,0],up);
  panel(dial,m.band,outline(26,6,4),3,1.2,[0,0,2.8]);
  box(dial,m.tab,[0,0,5.3],[36,3,.4]);
  for(let i=0;i<6;i++) {
    const a=i*tau/6;
    fastener(dial,m,41*Math.sin(a),41*Math.cos(a),1.5,3.2);
  }
  for(const s of sides) {
    box(dial,m.black,[0,s*19,1],[17,5,1.4],.4);
    box(dial,s>0?m.signal:m.ceramic,[0,s*19,1.8],[11,2.8,.8],.3);
  }
}

export function makeCell(parent,m,p) {
  const cell=group(parent,'Power cartridge',p);
  barrel(cell,m);
  collar(cell,m);
  cover(group(cell,'Insulating cap',[0,capSeat,0]),m);
  return cell;
}

export function powerCell(model,m,config) {
  cellMaterials(m);
  const cell=makeCell(model,m);
  cell.scale.setScalar(cellScale);
  const cap=cell.getObjectByName('Insulating cap');
  if(config.cap==='off') {
    cap.position.set(...capRest);
    cap.rotation.y=capTurn;
  }
  return {head:cell,weapon:cap};
}

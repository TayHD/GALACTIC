import {group,loft,patch,panel,tube,box,cylinder,ring,sides} from './geometry.js';

// The heavy gunner has two separate lenses under a projecting peak.
// The bridge turns down into one long central respirator between the jaws.
export function gunnerMask(g,m) {
  const shell=group(g,'Gunner faceplate');
  loft(shell,m.shell,[[9,44,52],[13,56,64],[29,65,70],[46,67,71],[61,65,71],
    [79,63,71],[119,62,72]],null,84);
  loft(shell,m.gasket,[[5,43,50],[9,49,54],[16,50,53]]);
  const peak=group(shell,'Gunner visor shield');
  loft(peak,m.stripe,[[114,66,80],[116,68,82],[125,66,81],[129,64,80]],([x,y,z],{c,j})=>{
    const overhang=Math.max(c,0)**.84;
    return [x,y+3*c,z+overhang*[19,19,3,1][j]];
  },88);
  loft(peak,m.gasket,[[109,63,77],[114,66,78]],([x,y,z],{c})=>[x,y+3*c,z+Math.max(c,0)*19],88);
  const nose=group(shell,'Vertical respirator',[0,37,93],[.045,0,0]);
  const opening=[[-18,-26],[-11,33],[-8,38],[8,38],[11,33],[18,-26],[12,-34],[-12,-34]];
  panel(nose,m.graphite,opening,18,1.2);
  panel(nose,m.recess,[[-13,-27],[-8,33],[8,33],[13,-27],[9,-30],[-9,-30]],4,1,[0,0,10]);
  for(let j=0;j<3;j++) {
    box(nose,m.stock,[0,25-j*16,13],[9+j*2,11,3],1.3);
    box(nose,m.gasket,[0,25-j*16,14.7],[5+j*2,7,1],.7);
  }
  for(const s of sides) {
    const side=group(shell,'Gunner cheek');
    side.scale.x=s;
    const top=[[4,111,84],[18,111,81],[35,110,74],[49,109,61],[54,108,54]];
    const base=[[4,107,84],[16,103,82],[34,96,75],[49,91,62],[54,93,54]];
    const rim=[[4,103,88],[17,99,84],[36,91,77],[51,87,62],[56,90,53]];
    patch(side,m.tinted,[base,top],.6,7);
    patch(side,m.stripe,[rim,base],.8,6);
    tube(side,m.stripe,rim,1.68);
    patch(side,m.stripe,[
      [[0,75,105],[12,74,103],[32,72,92],[50,78,69],[58,80,48]],
      [[0,87,98],[13,86,93],[34,81,85],[51,82,65],[57,84,52]],
      [[0,104,88],rim[1],rim[2],rim[3],rim[4]]
    ],.86,8);
    patch(side,m.stripe,[
      [[0,104,88],[4,103,88],[4,107,84]],
      [[0,115,84],[3,115,84],[4,115,83]]
    ],.6);
    patch(side,m.stripe,[
      [[16,29,102],[22,37,101],[24,40,99]],
      [[11,68,104],[20,69,102],[30,69,94]],
      [[10,74,104],[20,73,100],[32,72,92]]
    ]);
    patch(side,m.stripe,[
      [[50,78,69],[58,80,48],[62,85,29],[63,92,16]],
      [[51,87,62],[57,90,50],[62,94,30],[63,96,16]],
      [[54,108,54],[58,111,47],[63,115,31],[64,115,16]]
    ]);
    // Bulbous outboard wings break away from the flat filter mouth.
    patch(side,m.shell,[
      [[21,6,94],[33,10,84],[48,15,68],[57,17,52],[60,20,17],[58,18,-5]],
      [[17,22,101],[35,24,96],[58,29,77],[69,30,52],[72,33,15],[65,33,-15]],
      [[19,45,101],[37,43,95],[60,46,77],[71,47,50],[72,47,13],[65,46,-16]],
      [[28,67,96],[41,67,86],[57,68,68],[61,71,51],[65,69,24],[64,67,-9]],
      [[32,72,92],[50,78,69],[58,80,48],[62,85,29],[63,92,16],[62,93,-5]]
    ],.86,6);
    tube(side,m.edging,[[21,6,94],[17,22,101],[19,45,101],[28,67,96]],1.12);
    cylinder(nose,m.stock,[s*16,-29,2],5.3,24,'z');
    ring(nose,m.gun,[s*16,-29,14],4.2,.82,'z');
    cylinder(nose,m.recess,[s*16,-29,14.4],3.4,1,'z');
    cylinder(side,m.edging,[63,103,1],16,10,'x');
    cylinder(side,m.shell,[69,103,1],13.5,5,'x');
    box(side,m.shell,[65,74,3],[8,41,18],3);
  }
  const back=group(shell,'Rear gunner filter',[0,80,-72],[0,Math.PI,0]);
  panel(back,m.edging,[[-15,39],[15,39],[10,-49],[-10,-49]],6,1);
  cylinder(back,m.shell,[0,37,4],13,5,'z');
  for(let j=0;j<8;j++) box(back,m.moulding,[0,15-j*5,3],[13,2,1.7],.6);
}

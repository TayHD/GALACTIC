import {group,loft,patch,panel,tube,box,cylinder,ring,sides} from './geometry.js';

// The heavy gunner has two separate lenses under a projecting peak.
// The bridge turns down into one long central respirator between the jaws.
export function gunnerMask(g,m) {
  const shell=group(g,'Gunner faceplate');
  // Compact shell under the mask. The rear sits inside the lower return,
  // leaving the actual side planes and angled filter exposed.
  loft(shell,m.shell,[[6,40,44,0,-4],[13,51,55,0,-7],[20,62,64,0,-8],
    [29,66,69,0,-9],[49,65,69,0,-7],[75,62,71,0,-5],[113,63,74,0,-3],
    [128,63,75,0,-1],[141,62,72,0,-1]],([x,y,z],{c})=>{
    const recess=Math.max(0,Math.min(1,(y-16)/9,(114-y)/8,-c*4));
    return [x*(1-.096*recess),y,z*(1-.06*recess)];
  },84);
  loft(shell,m.gasket,[[4,41,50],[9,49,54],[16,50,53]]);
  const peak=group(shell,'Gunner visor shield');
  loft(peak,m.armor,[[113,65,79],[115,67,80],[121,66,80],[124,64,79]],([x,y,z],{c,j})=>{
    const overhang=Math.max(c,0)**.67;
    return [x,y+2*c,z+overhang*[21,23,14,1][j]];
  },88);
  loft(peak,m.gasket,[[110,63,75],[114,66,76]],([x,y,z],{c})=>[x,y+2*c,z+Math.max(c,0)*22],88);

  const nose=group(shell,'Angled respirator',[0,40.3,77.7],[.412,0,0]);
  const opening=[[-11,-29],[-10,29],[-8,35],[-5,38],[5,38],[8,35],[10,29],
    [11,-29],[9,-36],[6,-38],[-6,-38],[-9,-36]];
  panel(nose,m.inlay,opening,11,1.2);
  panel(nose,m.graphite,opening.map(([x,y])=>[x*.89,y*.965]),2,.73,[0,0,6]);
  box(nose,m.stock,[0,-1,7],[14,38,2],1.3);
  for(let j=-3;j<=3;j++)box(nose,m.metal,[j*1.94,-1,8.3],[.84,34,1.4],.28);
  for(const [r,z,mat] of [[10,7,m.gasket],[8,8.5,m.metal],[6.4,10,m.recess],[3.8,11,m.graphite]]) {
    cylinder(nose,mat,[0,-27,z],r,2.1,'z');
  }
  ring(nose,m.alloy,[0,-27,11],5.44,.59,'z');
  for(const s of sides) {
    const side=group(shell,'Gunner cheek');
    side.scale.x=s;
    const top=[[4,113,83],[18,113,81],[35,112,74],[49,111,61],[54,110,52]];
    const base=[[4,109,83],[16,106,82],[34,99,75],[49,94,62],[54,99,52]];
    const rim=[[4,105,88],[17,101,84],[36,94,77],[51,89,62],[57,94,51]];
    patch(side,m.lens,[base,top],.62,6);
    patch(side,m.edging,[rim,base],.8,6);
    tube(side,m.shell,rim,1.94);
    const lip=[[0,76,98],[12,75,97],[32,75,90],[50,77,71],[60,82,47]];
    patch(side,m.armor,[
      lip,[[0,86,96],[13,86,94],[34,81,86],[51,82,68],[58,86,51]],
      [[0,104,88],rim[1],rim[2],rim[3],rim[4]]
    ],.59,7);
    patch(side,m.armor,[
      [[0,104,88],[4,105,88],[4,109,83]],
      [[0,115,84],[3,115,84],[4,115,83]]
    ],.6);
    patch(side,m.shell,[
      [[50,77,71],[60,82,47],[62,86,28],[63,92,16]],
      [[51,89,62],[57,94,51],[62,97,31],[63,96,16]],
      [[54,110,52],[58,112,47],[63,115,31],[65,115,16]]
    ]);
    // Form a continuous sloped jaw with a small break at the cheek ridge.
    // The center has a narrow return into the angled slot of the filter.
    const flange=[lip[1],lip[2],lip[3],lip[4],[63,86,25],[64,88,4]];
    patch(side,m.armor,[
      [[9,7,65],[26,9,55],[40,13,42],[50,16,32],[54,19,18],[55,17,1]],
      [[10,15,71],[29,16,61],[45,21,50],[56,24,38],[60,25,19],[61,24,-2]],
      [[11,28,77],[31,29,70],[48,33,56],[61,34,39],[64,34,19],[64,34,-8]],
      [[11,57,90],[32,58,82],[50,60,66],[61,62,44],[64,66,22],[64,64,-8]],
      [[11,72.6,96],[32,73,89],[50,75,70],[60,80,46],[63,84,25],[64,86,4]],flange
    ],.4,6);
    tube(side,m.edging,flange,1.24);
    tube(side,m.shell,[[10,7,66],[11,28,78],[11,57,91],[12,74,97]],1.27);
    const ear=group(side,'Gunner temple',[64,105,0],[0,-Math.PI/2,0]);
    panel(ear,m.shell,[[-15,11],[-10,16],[8,16],[16,7],[23,-62],
      [24,-71],[21,-78],[-18,-78],[-20,-70],[-13,-10]],6,1.72);
    panel(ear,m.edging,[[-17,-78],[22,-78],[24,-72],[24,-64],[-18,-63]],9,1.2,[0,0,-1]);
    for(let j=-2;j<=2;j++)box(ear,m.moulding,[2+j*7.7,-70.6,-6.6],[1.59,10,1.36],.34);
    cylinder(side,m.edging,[69,109,1],12,8,'x');
    cylinder(side,m.shell,[73,109,1],9.5,3,'x');
    // Raised return around the rear of the dome and the flared skirt.
    tube(side,m.edging,[[55,121,35],[58,135,25],[60,143,14],[61,146,0],[57,146,-26],
      [47,146,-46],[25,146,-66],[0,146,-73]],.89);
    patch(side,m.shell,[
      [[57,17,0],[50,17,-34],[35,16,-54],[20,16,-65],[10,16,-69]],
      [[69,29,0],[63,29,-36],[44,29,-61],[23,29,-75],[10,29,-79]],
      [[68,43,0],[61,44,-34],[43,45,-60],[25,46,-73],[10,47,-78]],
      [[65,49,0],[60,51,-33],[39,55,-60],[25,70,-72],[12,76,-77]],
      [[62,112,0],[58,112,-33],[33,112,-63],[24,112,-73],[12,112,-77]]
    ],.16,5);
    patch(side,m.edging,[
      [[69,39,-14],[63,41,-33],[48,44,-56],[27,45,-73]],
      [[68,44,-14],[63,46,-33],[48,48,-56],[27,49,-73]],
      [[66,45,-14],[61,47,-33],[46,50,-55],[26,51,-72]]
    ],.38,5);
    patch(side,m.armor,[
      [[24,47,-74],[31,47,-70],[39,47,-64],[47,47,-56]],
      [[23,54,-74],[30,54,-71],[37,55,-65],[41,55,-60]],
      [[18,112,-77],[23,112,-76],[27,112,-74],[31,112,-68]]
    ],.14,5);
  }
  const back=group(shell,'Rear gunner filter',[0,80,-76],[0,Math.PI,0]);
  panel(back,m.edging,[[-12,39],[12,39],[11,-52],[9,-55],[-9,-55],[-11,-52]],7,1);
  box(back,m.recess,[0,-12,4],[17,58,2],.85);
  for(let i=-1;i<=1;i++)box(back,m.shell,[i*5.9,-12,5.4],[2,57,2.5],.47);
  cylinder(back,m.shell,[0,37,2],14,9,'z');
  cylinder(back,m.edging,[0,37,7],11.2,2,'z');
  for(const i of sides)box(back,m.shell,[i*3.8,37,8.4],[2,18,2],.66);
  box(back,m.recess,[0,37,9.6],[22,1.46,1.4],.6);
}

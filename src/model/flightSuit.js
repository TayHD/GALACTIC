// Aircrew wear a single pressure garment. It folds at the elbows, seat,
// knees and boot tops. The vest stays rigid while the garment underneath
// turns with the spine. Coordinates are in the common Mannequin bind frame.
import {group,loft,box,patch,cylinder,tube,insetScrew,bell,mix,sides,ellipsoid,clamp} from './geometry.js';

function folded(part,m,sections,creases) {
  // Bias each fold around only part of the limb. A stack of rings at
  // one level reads as a ribbed hose rather than tucked fabric.
  const start=sections[0][0],end=sections.at(-1)[0];
  const count=Math.max(18,Math.round((end-start)/3.6));
  const rows=[];
  for(let i=0;i<=count;i++) {
    const y=mix(start,end,i/count);
    let j=1;
    while(j<sections.length-1&&sections[j][0]<y)j++;
    const a=sections[j-1],b=sections[j];
    rows.push(a.map((x,k)=>mix(x,b[k],(y-a[0])/(b[0]-a[0]))));
  }
  loft(part,m.flightCloth,rows,([x,y,z],{a,s,c})=>{
    let d=0;
    for(const [height,tilt,strength,angle] of creases) {
      const v=y-height+tilt*Math.cos(a+angle)+2.42*Math.sin(3*a+y*.027);
      d+=strength*(.54+.46*Math.cos(a-angle))*(bell(v,6)-.68*bell(v-8,4.5));
    }
    d+=1.25*Math.sin(7*a+y*.029)+.78*Math.cos(11*a-y*.02);
    return [x+s*d,y+1.71*Math.cos(a*2+y*.043)*clamp(Math.sin((y-start)*Math.PI/(end-start))),z+c*d];
  },52);
}

export function flightTorso(core,m,stealth) {
  const jacket=group(core,'Pressure suit');
  folded(jacket,m,[[493,17,24],[502,37,37],[522,83,59],[556,110,74],[596,101,70],[662,90,68],
    [712,96,77],[793,112,88],[872,125,73],[905,82,56],[926,44,49]],
    [[554,14,2.5,3],[586,12,4,1],[606,-8,3,0],[663,10,4,1],[684,-11,4,5],[703,9,3,0]]);
  for(const s of sides) {
    tube(jacket,m.gasket,[[s*5,503,35],[s*5,524,61],[s*5,549,72],[s*5,617,73],[s*5,664,70],[s*5,714,79],[s*5,765,89]],2.3);
    const gusset=group(jacket,'Seat panel');gusset.scale.x=s;
    patch(gusset,m.flightCloth,[
      [[5,500,31],[24,493,53],[59,479,62],[92,479,56],[119,498,35]],
      [[5,530,66],[25,523,64],[61,515,70],[94,511,59],[123,526,22]],
      [[5,561,75],[27,558,76],[67,543,70],[94,548,62],[122,546,18]],
      [[5,596,72],[28,594,71],[65,583,61],[94,581,48],[110,572,10]]
    ],.7,7);
    tube(gusset,m.glove,[[14,529,66],[35,538,73],[69,548,70],[97,562,57],[110,571,16]],1.3);
    const tab=group(core,'Shoulder bridge',[s*73,912,-5],[0,0,-s*.08]);
    patch(tab,m.lining,[
      [[-16,-49,76],[16,-49,76]],[[-17,12,37],[17,12,37]],
      [[-17,14,-22],[17,14,-22]],[[-16,-46,-72],[16,-46,-72]]
    ],.78);
    box(tab,m.edging,[0,11,1],[37,9,70],3);
    box(tab,m.inlay,[0,15,-1],[23,2.5,38],1.1);
    for(const z of [-26,24]) {
      const lug=group(tab,'Bridge boss',[0,16,z],[-Math.PI/2,0,0]);
      insetScrew(lug,m,[0,0,0],'z',2.4);
    }
  }
  const belt=group(core,'Equipment belt',[0,stealth?701:621,0]);
  const mat=stealth?m.lining:m.shell;
  loft(belt,mat,[[-16,100,78],[-14,103,81],[14,103,81],[16,100,78]]);
  box(belt,m.gun,[0,0,81],[51,30,8],3.3);
  box(belt,mat,[0,0,86],[43,24,5],2.2);
  box(belt,m.moulding,[0,0,89],[18,12,2],.78);
  for(const s of sides) {
    const pouch=group(belt,'Flight belt pouch',[s*100,0,15],[0,s*1.4,0]);
    box(pouch,m.glove,[0,0,2],[54,44,19],4);
    box(pouch,m.lining,[0,10,11],[54,20,6],2.8);
    cylinder(pouch,m.gun,[0,6,15],3,1.6,'z');
  }
  const vest=group(core,'Flight breastplate');
  if(!stealth) {
    const under=group(core,'Abdominal plates');
    loft(under,m.edging,[[630,91,74],[651,100,82],[682,100,87],[742,108,87],[776,110,89]]);
    loft(under,m.armor,[[657,101,83],[666,102,84],[698,102,89],[734,110,90],[758,111,92]]);
    box(under,m.edging,[0,679,88],[48,34,7],3);
    box(under,m.inlay,[0,679,92],[32,19,4],1.2);
  }
  const base=stealth?824:686;
  const cover=([x,y,z],{s,c,j})=>[x,y+s*s*(j<3?-12:6)-Math.max(c,0)*13*(j>5?1:0),z];
  const shell=[
    [base,102,94,0,0,.82],[base+4,108,99,0,0,.82],[base+17,112,102,0,0,.8],
    [stealth?848:758,116,106,0,1,.8],[stealth?857:842,120,106,0,3,.83],[872,115,95,0,4,.85],
    [898,97,76,0,4,.8],[920,70,56,0,3,.89],[922,52,49,0,3,.93]
  ];
  loft(vest,m.armor,shell,cover,84);
  loft(vest,m.edging,shell.slice(0,3).map(([y,x,d,...rest])=>[y-3,x+.9,d+1,...rest]),cover,84);
  for(const s of sides) {
    const strip=group(vest,'Plate bevel');strip.scale.x=s;
    tube(strip,m.edging,[[30,base+8,99],[70,base+4,86],[96,base-1,58],[108,base-4,16]],1.86);
    patch(strip,m.edging,[
      [[22,base+12,-100],[48,base+14,-98],[75,base+29,-80]],
      [[31,834,-108],[55,829,-100],[84,812,-82]],
      [[58,910,-63],[73,903,-62],[96,873,-60]]
    ],.6);
  }
  const back=group(vest,'Vest rear brace',[0,stealth?865:818,-103],[0,Math.PI,0]);
  if(stealth)back.scale.set(.72,.63,.8);
  box(back,m.edging,[0,0,3],[99,99,12],7);
  box(back,m.shell,[0,0,10],[80,81,7],4);
  for(let i=0;i<3;i++)box(back,m.inlay,[0,-21+i*8,14],[50,4,2],1.2);
}

export function flightLimb(leg,arm,m,stealth) {
  const replace=(root,name)=>{
    const part=root.getObjectByName(name);
    for(const child of part.children)child.visible=false;
    return part;
  };
  const thigh=replace(leg,'Thigh'),shin=replace(leg,'Greave');
  replace(leg,'Knee').visible=false;
  folded(thigh,m,[[-45,38,40],[-21,44,46],[11,43,44],[53,47,49],[144,55,55],[197,55,58],[233,46,47]],
    [[-24,-17,4,2],[8,11,4.6,4],[48,-8,2.3,1],[142,21,3,5],[178,-17,3,1],[205,11,4.2,4]]);
  tube(thigh,m.gasket,[[44,11,1],[50,81,0],[56,163,4],[52,214,2]],1);
  folded(shin,m,[[80,34,34],[110,39,44],[143,46,48],[189,45,46],[229,41,43],[264,36,39]],
    [[116,11,4.9,0],[131,-10,5,5],[155,9,3,1],[216,17,5,3],[236,-11,3,4]]);
  const cuff=group(shin,'Flight boot shaft');
  loft(cuff,m.edging,[[-31,28,35],[-10,32,38],[20,30,34],[65,32,37],[113,37,43],[123,38,43]]);
  loft(cuff,m.shell,[[1,31,37],[15,33,36],[39,32,36],[92,37,42],[115,39,44]]);
  loft(cuff,m.inlay,[[104,39,44],[109,40,46],[119,40,46],[122,39,44]]);
  tube(cuff,m.edging,[[0,12,37],[0,52,38],[0,99,44]],1.3);
  const flap=group(shin,'Leg pocket',[0,178,42],[0,.06,0]);
  box(flap,m.flightCloth,[0,0,1],[44,58,13],4.7);
  box(flap,m.glove,[0,16,8],[45,20,4],1.8);
  cylinder(flap,m.graphite,[0,13,10],3,2,'z');
  const upper=replace(arm,'Upper arm'),forearm=replace(arm,'Forearm');
  const length=forearm.position.distanceTo(upper.position);
  folded(upper,m,[[-20,32,34],[5,36,36],[38,38,39],[103,45,45],[156,45,46],[186,37,40]],
    [[6,8,3.7,1],[25,-8,5,3],[62,17,3,4],[116,-12,3,1]]);
  ellipsoid(upper,m.flightCloth,[0,167,0],[46,49,47]);
  folded(forearm,m,[[-12,24,26],[12,27,28],[length*.42,36,36],[length*.75,39,39],[length+20,32,35]],
    [[27,6,4,0],[43,-6,3,3],[length-26,11,4,4],[length-6,11,4,1]]);
  loft(forearm,stealth?m.stock:m.shell,[[-13,26,28],[-10,29,30],[26,32,33],[31,34,35],[36,32,33]]);
  loft(forearm,m.lining,[[24,34,35],[26,35,36],[31,35,36],[33,34,35]]);
  if(!stealth) {
    const pad=replace(arm,'Pauldron');
    ellipsoid(pad,m.flightCloth,[123,875,-3],[52,48,51]);
    patch(pad,m.lining,[
      [[63,915,-44],[84,925,-47],[136,911,-39],[155,885,-33]],
      [[63,926,-5],[84,936,-4],[136,923,0],[162,891,1]],
      [[63,915,42],[84,925,39],[136,911,37],[155,885,32]]
    ],.75);
    for(const s of sides)tube(pad,m.gasket,[[64,915,41*s],[89,925,41*s],[137,910,38*s],[154,884,33*s]],2.23);
    box(pad,m.edging,[96,928,0],[39,12,84],5,[0,0,-.18]);
  }
}

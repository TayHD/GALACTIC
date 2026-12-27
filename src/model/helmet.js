import {diveMask} from './dive.js';
import {groove,over,raised,studs} from './plates.js';
import {group,loft,box,ellipsoid,panel,patch,cylinder,ring,tube,surface,through,sides,tau,insetScrew,mix} from './geometry.js';

// Each row runs from the nose toward the wearer's ear. Neighbouring shells
// share boundary curves, including the lower lip of the T-shaped lens.
export function helmet(parent,m,arc=false,scuba=false,smooth=false,sonic=false) {
  const head=group(parent,'Phase I helmet',[0,921,6],[.002,.119,0],'YXZ');
  const shell=group(head,'Crown');
  const dome=over(loft(shell,m.armor,[
    [118,61.2,73.8],[124,61.8,73.6],[133,61.7,73.0],[144,60,71.4],
    [154,57,67.5],[162,53,63],[170,47,56],[178,39,47],[184,29,36],
    [188.3,18,25],[190.4,8,11],[190.8,.5,1]
  ],null,88),88);
  // The dome closes on a joint above the brow and one along each side.
  if(!smooth&&!scuba) {
    groove(shell,m,dome,t=>[-1.32+2.64*t,2.35],34,.7);
    for(const s of sides) {
      groove(shell,m,dome,t=>[s*(1.32+.22*t),2.35+4.9*t],16,.7);
      groove(shell,m,dome,t=>[s*(1.54+1.32*t),2.75+.5*Math.sin(t*Math.PI)],16,.7);
      studs(shell,m,dome,[[s*1.2,2],[s*.62,2],[s*1.75,3.2],[s*2.6,3.2]],1.7,[.03,.1]);
    }
  }
  // The raised central dorsal fin is a tapered extrusion in the YZ plane.
  if(!smooth) {
    // The aft end projects well past the dome, with a small lamp under
    // the lip. The front edge follows the dome down to the brow.
    const edge=[[-81,201],[-47,201],[-15,202],[10,202],[25,200],[38,195],
      [49,186],[57,175],[63,161],[64,155]];
    const fin=panel(shell,m.armor,[...edge,[52,156],[30,174],[1,181],[-29,174],
      [-55,159],[-58,183],[-61,190],[-67,194],[-81,195]],14,.9,[0,0,0],[0,-Math.PI/2,0]);
    fin.name='Dorsal fin';
    for(const s of sides) tube(shell,m.edging,edge.map(([z,y])=>[s*6.87,y+.74,z]),.79);
    const brake=group(shell,'Rear fin lamp',[0,196.6,-81.8],[0,Math.PI,0]);
    box(brake,m.gasket,[0,0,0],[12.6,5.2,1.9],.8);
    box(brake,m.light,[0,0,1.02],[10.9,3.5,1.15],.46);
    for(const x of [-3.5,0,3.5]) cylinder(brake,m.red,[x,0,1.63],1.29,.55,'z',1.2,12);
  }
  // A separate trim and a deeply tinted optical insert beneath the brow.
  loft(shell,m.edging,[[124,62.3,74.3],[125.5,62.6,74.5],[127.2,61.7,73.6]],null,88);
  loft(shell,m.gasket,[[116.6,63.2,76.8,0,.6,.88],[117.4,64.3,77.5,0,.7,.87],[124,64,76,0,.6,.91],[125.2,62.6,74.8]],null,96);
  if(!arc&&!smooth&&!scuba) {
    // The rear gasket steps up behind the temples, then disappears
    // into the dome. Its edges roll back into the existing shell.
    const profile=[[119,63,75],[124,64.25,76.3],[126,63.7,75.8],
      [134,63.1,74.9],[135,62.5,74.3],[135.5,61,72]];
    const band=surface(shell,m.gasket,72,profile.length-1,(u,v,i,j)=>{
      const [y,w,d]=profile[j],a=Math.PI+(u-.5)*3.23;
      const end=Math.max(0,1-Math.min(i,72-i)/5);
      return [(w-end**4*3)*Math.sin(a),y-10*end**2*v,(d-end**4*3)*Math.cos(a)];
    });
    band.name='Rear crown seal';
  }
  loft(shell,m.armor,[[114.4,63.4,79.5,0,.6,.82],[115,63.7,79.7,0,.5,.82],[117,63.5,78.6,0,.5,.86]],null,96);
  loft(head,m.inlay,[[14,53,55,0,-5],[29,64,66,0,-5],[40,66,65,0,-6],[56,64,64,0,-6],[98,62,66,0,-5],[115,62,67,0,-4]],null,72);
  loft(head,m.gasket,[[3,43,49,0,3],[7,50,58,0,4],[12,54,62,0,3]],null,68);

  if(scuba) {
    diveMask(head,m);
    return head;
  }
  for(const side of sides) {
    const h=group(head,side<0?'Right cheek':'Left cheek');
    h.scale.x=side;
    const visorBottom=[[0,71,88],[5.9,71,87.5],[9,82,86],[14.2,96,82.5],[22,103.2,79],[34,107,73],[46,110.1,62],[54.8,111.5,48],[59,113,34]];
    const visorTop=[[0,116,77],[6,116,76.6],[13,116,75.8],[20,116,75],[28,116,69.5],[38,116,63],[48,116,54],[56,116,43],[61,116,32]];
    // The acoustic hood's glass slopes down to the narrow nose.
    // Move the matching lip with the cutout to avoid exposing the shell.
    const lower=[0,0,0,-1,-3.7,-5,-4.8,-4,-2.8];
    const trim=points=>{
      if(sonic)points.forEach((p,i)=>{p[1]+=lower[i]});
    };
    trim(visorBottom);
    const lens=patch(h,m.lens,[visorBottom,visorTop],sonic?.24:.63,6);
    lens.name='T visor';
    const rim=[[0,68,92],[6.5,70,91],[10.7,83,89],[15.6,96,85.7],[23,102.6,82.3],[34.7,106.6,76.4],[46.8,109.5,65],[56,111.2,50],[61,112,34]];
    trim(rim);
    patch(h,m.gasket,[rim,visorBottom],.56);
    const high=[[6.4,69,91],[8.4,71,91],[12.1,83,89],[17.3,96,85.7],[24,101.6,82],[35.5,105.4,76],[47.4,108.5,64.8],[56.7,110.4,50],[61.4,112,34]];
    trim(high);
    patch(h,m.edging,[high,rim],.48);
    const shelf=[[23,50,82],[24.6,55,81],[28,62,78],[32,68,74],[37.6,75,67.5],[44,82,60],[52,89,50],[58,94,42],[62.5,98,32]];
    const cheekMiddle=[[14,60.4,88.8],[16.2,64,89],[20.3,73,86.8],[25,83,83.5],[31,91,78],[40.5,95.5,70],[49.4,99.6,60],[57.2,102,48],[62.4,104.5,33]];
    if(sonic) {
      trim(cheekMiddle);
      for(const p of [...shelf,...cheekMiddle])p[1]-=Math.max(0,p[0]-28)*.23;
    }
    patch(h,m.armor,[shelf,cheekMiddle,high],sonic?.33:.68,6);
    // Sloped hollow below the cheekbone.
    const valley=[[23,49,81],[27,54,76],[32,60,68.4],[36,66,62],[40,72,54],[45,78,47],[51,84,40],[57,91,34],[62.3,97,31]];
    const low=[[23,49,81],[28,50,77],[37,53,67.2],[45,55,55.7],[51,56.5,44.6],[55,57.3,37],[58.5,58.7,30],[61,60,24],[63,61,19]];
    if(sonic)for(const p of valley)p[1]-=Math.max(0,p[0]-28)*.23;
    patch(h,m.edging,[low,valley,shelf],.32,4);
    const chinEdge=[[45,30,65],[49,31.5,62],[55,33,56],[60,34.2,48],[65,36,40],[68,37,34],[70,38,27],[71,39.5,21],[72,41,15]];
    const edge=[[24.5,49.2,81],[29,51.5,77.6],[38,54.5,68],[46,56.7,56.5],[52,58.5,45],[56,59,37],[59,60.2,30],[62,61,24],[64,62,19]];
    patch(h,m.armor,[chinEdge,edge,low],.42,4);
    const seam=[[0,70.5,91.5],[6.5,69.5,91.5],[14,61,88],[23,51,82],[34,40,74],[45,30,65]];
    const lip=[[0,60.6,94.5],[5,60,93],[14,54.5,89.5],[23,48.5,82.7],[34,38.9,74.2],[45,30.05,65]];
    if(arc) {
      const vent=(u,v,d=0)=>{
        const p=through(lip,u,.39),q=through(seam,u,.39);
        return p.map((a,i)=>mix(a,q[i],v)+(i===2?d:0));
      };
      surface(h,m.metal,40,6,(u,v)=>vent(u,v));
      for(const t of [.257,.402,.53,.656]) {
        surface(h,m.recess,4,6,(u,v)=>vent(t+u*.069+(v-.5)*.036,.04+v*.92,.22));
        for(let j=1;j<5;j++) surface(h,m.gun,4,1,(u,v)=>vent(t+u*.069+(j/5-.5)*.036,.04+j*.18+v*.041,.29));
      }
    } else {
      patch(h,m.gasket,[lip,seam],.3);
      tube(h,m.graphite,[[0,69,92],[6,68,92],[15,58.5,88],[23,50,82],[34,39.4,74],[45,30,65]],.72);
    }
    const face=[[0,18,100.3],[8,18.4,99.4],[17,20,96],[27,23,87.8],[37,26,76],[45,29.8,65]];
    patch(h,m.armor,[face,[[0,28.5,101.4],[8,29,100],[17,30,96],[27,31,87],[37,30.9,76],[45,29.9,65]],lip],.43,5);
    const beard=[[0,5.6,74],[10,6,73],[21,8.7,68],[33,13,60],[42,18.6,53],[50,23,46]];
    patch(h,m.edging,[beard,[[0,13,91],[10,13.8,89],[19,15.2,86],[29,18.4,78],[40,23,68],[48,27,56]],face],.48);
    // Wrap the lower shell continuously round the back of the helmet.
    const backRim=[[45,30,65],[63,35,44],[72,41,15],[72,43,-5],[68,42,-32],[56,40,-53],[33,39,-70],[0,39,-76]];
    const neckRim=[[50,23,46],[57,25,35],[63,26,14],[63,27,-6],[60,26,-27],[48,24,-49],[29,23,-62],[0,23,-68]];
    patch(h,m.edging,[neckRim,backRim],.67);
    const nape=[[42,16.5,27],[46,16.5,20],[51,16.5,8],[51,15,-6],[48,15,-22],[40,15,-38],[26,15,-52],[0,15,-57]];
    patch(h,m.edging,[nape,neckRim],.63);
    const temple=patch(h,m.armor,[
      [[72,41,15],[72,43,-5],[68,42,-32],[56,40,-53],[33,39,-70],[0,39,-76]],
      [[64,62,19],[68,62,-5],[65,62,-32],[52,62,-55],[31,62,-69],[0,62,-74]],
      [[62.5,98,32],[67,97,-5],[65,97,-32],[52,97,-55],[31,97,-69],[0,97,-74]],
      [[61,115,34],[64,115,-5],[62,115,-32],[51,115,-53],[30,115,-68],[0,115,-73]]
    ],.54);
    patch(h,m.edging,[
      [[42,16.5,27],[46,16.5,20],[51,16.5,8]],
      [[50,23,46],[57,25,35],[63,26,14]],
      [[45,30,65],[63,35,44],[72,41,15]]
    ],.3,3);
    patch(h,m.edging,[
      [[33,13,60],[42,18.6,53],[50,23,46]],
      [[32,14,52],[42,16.5,27],[57,25,35]]
    ],.5,3);
    if(!sonic&&!arc) {
      // Access plate between the ear and the nape, and a joint over the rim.
      const side=over(temple,20,false);
      raised(h,m.armor,side,[.36,.72],[3.4,8.6],{height:1.3,nu:8,nv:6,bevel:.12,cut:.14});
      studs(h,m,side,[[.42,4.2],[.66,4.2],[.42,7.8],[.66,7.8],[.3,9.6],[.8,9.6]],1.6,[.03,.2]);
      groove(h,m,side,t=>[.14+.8*t,2.1],16,.7);
      groove(h,m,side,t=>[.14+.8*t,10.5],16,.7);
    }
    // Ear housings, screw caps and maintenance access seams.
    tube(h,m.inlay,backRim.slice(2),.62);
    if(sonic)continue;
    const ear=group(h,'Comlink',[65,0,0],[0,Math.PI/2,0]);
    if(!arc&&!smooth) {
      // The line helmet's rounded ear continues into the rolled edge.
      // Its outside face inclines slightly inwards towards the crown.
      panel(ear,m.armor,[[-21,48],[-16,111],[-15,116],[-12,121],[-8,124],
        [-3,125],[2,124],[7,121],[10,117],[12,111],[18,49],[13,47],[-14,46]],
        13,1.6,[0,0,-1.7],null,(x,y,z)=>[x,y,z+(84-y)*.035]);
      cylinder(ear,m.edging,[-2,111,5.6],7.2,1.4,'z',6.3);
      ring(ear,m.inlay,[-2,111,6.3],5.8,.45,'z');
      cylinder(ear,m.armor,[-2,111,6.5],5.5,.9,'z',5.1);
      cylinder(ear,m.recess,[-2,111,7.1],2,.8,'z',2,10);
      box(ear,m.gasket,[-.5,79,6.9],[13,1.2,1.4],.3);
      box(ear,m.armor,[-.5,66,7.3],[14,17,2],.8);
      box(ear,m.gasket,[-.5,66,8.5],[8,2,1],.3);
      for(const [x,y] of [[-6,95],[6,95],[-8,53],[9,53]])cylinder(ear,m.graphite,[x,y,7+(84-y)*.03],1.6,1.6,'z',1.4,8);
    } else {
      panel(ear,m.armor,[[-23,42],[-21,128],[-7,137],[10,132],[17,112],[17,43]],10,1.8);
      panel(ear,m.edging,[[-15,49],[-15,121],[-11,126],[8,121],[10,50]],2,.85,[0,0,6]);
      cylinder(ear,m.gasket,[-2,112,8],11.5,2,'z');
      cylinder(ear,m.armor,[-2,112,9],10.3,3,'z');
      cylinder(ear,m.inlay,[-2,112,10.7],7.9,.9,'z');
      ring(ear,m.edging,[-2,112,11],7.7,.58,'z');
      box(ear,m.armor,[-3,80,8],[13,39,3],1);
      insetScrew(ear,m,[-3,56,8],'z',2.4);
    }
    if(!arc) for(let i=0;i<6;i++) {
      // Recessed slots run under the ear, across the rolled lower rim.
      const z=18-i*6.45;
      const x=71.75-.0042*(z+1)**2;
      const vent=group(h,'Heat louvre',[x,40.4+.065*(18-z),z],[0,Math.PI/2-z*.0085,-.1]);
      panel(vent,m.moulding,[[-1.27,-5.4],[1.27,-5.4],[1.27,5.4],[-1.27,5.4]],1.31,.29,
        [0,0,0],null,(u,v,d)=>[u-.19*v,v,d+.85-.12*Math.abs(v)]);
    }
  }
  const mouth=group(head,'Vocoder',[0,20,100],[.17,0,0]);
  panel(mouth,m.recess,[[-7,-5.6],[7,-5.6],[5.6,5.6],[-5.6,5.6]],2,.9);
  for(let i=0;i<4;i++) box(mouth,m.graphite,[0,i*2.2-3.45,1.9],[11.3-i*.5,.95,1.2],.35);
  box(mouth,m.alloy,[0,-2.5,2.45],[6.3,1.2,1.2],.32);
  const back=group(head,'Rear helmet filter',[0,65,-74],[0,Math.PI,0]);
  if(!smooth) {
    if(!arc) {
      // Deep flutes between two tapered rails, below the circular coupling.
      const vent=group(back,'Nape grille',[0,4,0]);
      box(vent,m.inlay,[0,0,2],[20,48,3],.5);
      for(let i=-4;i<=4;i++) box(vent,m.gun,[i*2.13,0,3.6],[1.17,47,2.5],.51);
      for(const side of sides) {
        const rail=group(back,'Nape rail');
        rail.scale.x=side;
        // The raised gusset widens down to the flare above the neck.
        patch(rail,m.armor,[
          [[11,-27,1],[21,-27,-.6],[33,-27,-3],[36,-27,-9]],
          [[11,-19,3.6],[20,-19,2.6],[32,-19,-1.2],[35,-19,-9]],
          [[13,18,3.5],[18,18,2],[23,18,.1],[26,18,-7]],
          [[14,47,2],[16,47,1.8],[18,47,1],[21,47,-6]]
        ],.36,3);
        panel(rail,m.armor,[[10,-40],[10,26],[8,39],[15,50],[16,49],[11,-40]],6,.58);
      }
      panel(back,m.edging,[[-11,-40],[11,-40],[10,-20],[-10,-20]],6.8,.78);
      box(back,m.edging,[0,32,2],[19,8.5,4],.56);
    } else {
      panel(back,m.edging,[[-16,52],[16,52],[10,-41],[-10,-41]],6,1.1);
      panel(back,m.armor,[[-12,40],[12,40],[7,-38],[-7,-38]],5,1,[0,0,3.8]);
      box(back,m.gasket,[0,6,7],[14,35,2],.4);
      for(let i=-3;i<=3;i++) box(back,m.gun,[2*i,6,8],[1,33,1.4],.14);
    }
    cylinder(back,m.edging,[0,51,4],16,6,'z',15);
    cylinder(back,m.shell,[0,51,7],14,2,'z');
    for(const dir of [0,Math.PI/2]) box(back,m.inlay,[0,51,8.3],[24,1.55,1],.4,[0,0,dir]);
    return head;
  }
  box(back,m.inlay,[0,0,0],[52,21,5],2);
  box(back,m.gasket,[0,0,2.6],[45,14,2],.85);
  for(let i=-6;i<=6;i++) box(back,m.graphite,[i*3.25,0,4],[1.8,12,1.4],.55);
  return head;
}

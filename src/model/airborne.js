// Airborne pressure helmet. Cross sections span the deep center slot,
// two steps on the cheeks, the ear pods and the rear pressure seal.
import {group,box,surface,loft,cylinder,ring,tube,through,patch,panel,sides,tau,mix,clamp,insetScrew} from './geometry.js';

function crown(g,m,purge) {
  const meridian=[[118,60.6,72.3],[121,61.1,72.8],[127,61,72.6],[136,60.4,71.5],
    [145,58.7,69.5],[156,54,64.2],[166.5,47,56.9],[176,37.6,45.5],
    [183,26.5,32.3],[188,15,18.5],[190,4,5.2],[190.15,.51,.65]];
  surface(g,m.armor,112,41,(u,v)=>{
    const a=u*tau;
    const d=purge?0:clamp((Math.min(a,tau-a)-1.09)/.41);
    const lift=3.27*Math.sqrt(Math.max(0,1-(1-d)**2));
    const [y,w,z]=through(meridian,mix(lift/11,1,v),.94);
    return [w*Math.sin(a),purge?y+7.5*(190-y)/72:y,z*Math.cos(a)-1];
  },{wrap:true,caps:[false,true]});
  loft(g,m.gasket,[[109,63,73],[113,63.4,73.4],[116,61.6,71.8],[134,60,70.2],[140,58,69]],null,84);
  loft(g,m.graphite,[[110,64.5,76,0,-1,.93],[111,65.4,76,0,-1,.94],[114,64.8,75,0,-1,.94],[115,63.4,74,0,-1,.93]],null,96);
}

const trimCurve=[[0,119,78.7],[10,119.2,78.2],[21,120,76.2],[32,121.3,72],[43,123,65.1],
  [51,125.4,56],[56,126.3,46],[58.6,126.6,35],[60.1,126.4,28]];
const windowEdge=[[0,108,84.5],[10,106,83.6],[21,106.8,81.5],[32,108.6,77],[43,110.9,69.9],
  [51,114.1,60.3],[56,116.8,49.4],[58.8,118.5,38.6],[60.4,119.7,29.2]];
function lens(h,m,purge) {
  // The shallow red lens is pinched at the temples and dips twice
  // either side of the central ridge. Keep the airborne mask independent.
  const top=purge?trimCurve.map(([x,,z],i)=>[x,[119,119.6,120.8,122,123.5,125.3,126,126.3,126.5][i],z]):trimCurve;
  const lower=purge?windowEdge.map(([x,,z],i)=>[x,[109,106.7,108.8,112.1,116.5,120.2,122.5,124.1,125][i],z]):windowEdge;
  const rim=top.map(([x,y,z],i)=>[x+i*.22,y,z+2.43]);
  const inner=lower.map(([x,y,z],i)=>[x+i*.135,y-.35,z+2.86]);
  const glass=patch(h,purge?m.lens:m.tinted,[lower,top],purge?.44:.94,8);
  if(purge) {
    glass.name='Slit lens';
    // The illuminated portion tapers to a point beneath the overhang.
    // The underlying lens stays dark around the corners.
    surface(h,m.tinted,42,4,(u,v)=>{
      const t=u*.706;
      const a=through(lower,t,.44),b=through(top,t,.44);
      const f=.45+(v-.5)*(.81-.69*u**2);
      const [x,y,z]=a.map((p,k)=>mix(p,b[k],f));
      return [x+.41*u,y,z+.58];
    });
  }
  patch(h,m.gasket,[inner,lower],.88,4);
  patch(h,m.inlay,[rim,top],.88,4);
  patch(h,m.armor,[rim,
    [[0,125,77.6],[10,125.1,76.9],[21,125.4,74.6],[32,126,70.6],[43,127,64.3],
      [51.3,128,56.9],[56.4,129,47],[59.3,129.6,36],[61.5,130,26]],
    [[0,130,71.4],[10,130,70.4],[20.6,130.1,67.3],[32,130.4,61.5],[42,131,52.1],
      [49,131.5,43.1],[54.1,132,34],[57.1,132,25],[58.5,132,18]]],.76,5);
  return inner;
}

function panelling(h,m,purge,rim,marked) {
  // [height, center-bank edge, secondary duct edge, width,
  // front depth, rear depth, amount of recess, vertical rake]
  const shape=[
    [7,24,97,33,93,77,100,84,0,8],
    [9,24.6,100,34,95.4,79,102,86,0,7],
    [18,24.3,101,34,96.8,79.3,103,86,0,6],
    [29,23.7,100.8,33.4,96.7,80,103,86.6,0,4],
    [36,21.1,99.7,31,95.8,80,102.8,87,0,3],
    [40.3,18,98.5,28,94.6,79.5,101.7,87,0,1],
    [44.4,14.5,96.8,25.6,93.9,77,100.2,84.7,0,1],
    [47.2,11.9,95.2,24.4,91.9,74.8,98.3,82.6,2,1],
    [49,10.2,94.5,23.7,89.9,73,93,81,3.3,1],
    [52,8.6,94.2,23.8,89.7,72.7,94,80.1,2.8,1],
    [59,6.5,93.4,24.3,89.7,72.6,94,80.6,2.1,2],
    [63.1,6.6,92.8,24.7,89.6,72.3,94,80.4,1.4,2],
    [65,6.9,92.6,25,89.2,71.4,93.5,79.5,1.8,2],
    [67,6.9,92.3,25.5,88.9,69,91,77.4,4.4,1],
    [69,6.9,92,26,88.5,66.4,88.9,75.1,5.8,1],
    [78,6.4,91,26.7,87.7,65.5,88.6,74.8,3.6,1],
    [88.3,5.8,90.4,27.1,86,65.2,87.1,74.2,1.5,1],
    [92.2,4.3,89.9,27.5,84.6,65,86,73.9,.8,1],
    [94.4,.15,89,28.6,83.4,65,85.9,73.7,.6,1],
    [103,.05,87.6,29.5,82,64.1,84.6,74.5,0,1],
    [110,.03,86.6,30,81.5,63.8,83.8,75.4,0,1]
  ];
  const rows=shape.map(([y,x,z,a,b,w,d,back,dip,lift],i)=>{
    const t=clamp((i-10)/8);
    const line=[
      [x,y,z],[mix(x,a,.52),y,mix(z,b,.52)+1],[a,y,b],
      [a+2.8,y,b-.88-dip*.86],[a+(w-a)*.31,y+lift*.22,d*.845-dip],
      [w*.772,y+lift*.42,d*.706-dip*1.13],[w*.91,y+lift*.6,d*.512-dip*.8],
      [w*.974,y+lift*.78,d*.309-dip*.3],[w,y+lift*.98,d*.06],
      [w*.965,y+lift,-back*.308],[w*.824,y+lift,-back*.609],
      [w*.59,y+lift,-back*.837],[w*.333,y+lift,-back*.956],[0,y+lift,-back]
    ];
    // Each lower step climbs toward the ear before wrapping around the back.
    for(let j=3;j<line.length;j++){
      const slope=clamp((j-3)/4)*clamp((13-j)/4);
      line[j][1]+=slope*(5+(purge?18:14)*Math.sin(Math.PI*i/20));
      line[j][0]*=1+.033*slope*clamp((16-i)/9);
    }
    // Blend from the top course into the actual lens cut line.
    if(i>16) {
      const follow=[
        rim[0],rim[1],rim[2],rim[3],rim[4],rim[5],rim[6],rim[7],rim[8],
        [64,113,-11],[55,112,-43],[38,111,-62],[21,111,-72],[0,111,-75]
      ];
      return line.map((p,k)=>p.map((v,j)=>mix(v,follow[k][j],clamp((i-17)/3)**1.4)));
    }
    return line;
  });
  const panelAt=(x,y,o=0)=>{
    const [a,b,c]=through(rows.map(r=>through(r,x/13,.78)),y/20,.83);
    const normal=Math.atan2(a,c);
    return [a+o*Math.sin(normal),b,c+o*Math.cos(normal)];
  };
  surface(h,m.armor,78,80,(u,v)=>panelAt(13*u,20*v));
  // The narrow inlet covers have a raised lip at the cut.
  surface(h,purge||marked?m.stripe:m.shell,17,32,(u,v)=>panelAt(u*(3.04-.78*v),6.84*v,.36));
  if(purge) surface(h,m.stripe,13,4,(u,v)=>panelAt(u*2.18,6.84+.33*v,.33));
  const slot=rows.slice(0,19).map(r=>r[0]);
  const channel=slot.map(([x,y,z],i)=>[x*.855,y,z-8.2-4.9*Math.sin(i*Math.PI/18)]);
  patch(h,m.inlay,[slot,channel],.74,4);
  patch(h,m.gasket,[channel,channel.map(([x,y,z])=>[.1,y,z-4])],.87,4);
  tube(h,m.edging,slot,1.11,true);
  const duct=group(h,'Secondary inlet',[25.7,58.1,88],[.14,.34,-.14]);
  if(purge)duct.scale.set(.58,.83,.88);
  const outline=[[-2,-6],[-4,7],[1.5,5.2],[2.1,2.8],[.6,-6]];
  panel(duct,m.moulding,outline,5,.74);
  panel(duct,m.recess,outline.map(([x,y])=>[x*.84,y*.92]),1,.52,[0,0,2.78]);
  for(let i=-2;i<=2;i++) box(duct,m.gun,[-.7,i*1.7,3.33],[2.6,.37,.49],.14);
  // Narrow vertical slots run around the edge of the assault respirator.
  // The airborne kit has a single, larger oval opening in their place.
  if(purge) {
    const grille=group(h,'Lateral grille');
    const rect=(x,y,w,l,d)=>(u,v)=>panelAt(x+w*(u-.5),y+l*(v-.5),d);
    surface(grille,m.inlay,50,12,rect(6.65,2.57,4.89,2.57,.67));
    for(let j=0;j<18;j++) {
      const x=4.42+j*.263;
      const height=2.01-.59*clamp((Math.abs(j-8.5)-6)/2.5);
      surface(grille,m.recess,4,6,rect(x,2.56,.169,height,.93));
      surface(grille,m.metal,2,5,rect(x+.07,2.56,.041,height,1.12));
    }
  } else ovalIntake(h,m,panelAt);
  // Rolled lower edge, inner liner and the join beneath each temple.
  patch(h,m.edging,[
    rows[0],rows[0].map(([x,y,z])=>[x*.95,y-1,z*.94]),rows[0].map(([x,y,z])=>[x*.61,8,z*.55])
  ],.79,5);
  if(!purge)tube(h,m.inlay,[[43,108,73],[49,105,67],[54,100,57],[56,95,52],[60,89,39],[62,85,30]],.56);
  const plug=group(h,'Pressure valve',[15.8,22,94.7],[.31,-.33,.1]);
  cylinder(plug,m.stock,[0,0,-7],6.8,12,'z');
  cylinder(plug,m.recess,[0,0,0],6.1,3,'z');
  ring(plug,m.gun,[0,0,1.63],5.1,.65,'z',24);
  for(let j=-3;j<=3;j++) box(plug,m.graphite,[0,j,1.58],[6,.45,.51],.12);
}

function ovalIntake(h,m,panelAt) {
  const oval=(a,r,offset)=>{
    const x=6.74+2.04*r*Math.cos(a);
    const y=2.94+(1.37+.27*Math.cos(a))*r*Math.sin(a)+.11*Math.cos(a);
    return panelAt(x,y,offset);
  };
  surface(h,m.metal,54,4,(u,v)=>oval(tau*u,1.13-.19*v,.57+.43*Math.sin(Math.PI*v)),{wrap:true});
  surface(h,m.recess,54,4,(u,v)=>oval(tau*u,.96-.925*v,.64),{wrap:true,caps:[false,true]});
  for(let i=-7;i<=7;i++) {
    const f=i*.121;
    const extent=Math.sqrt(.9-f*f);
    const blade=(u,v,o=0)=>{
      const t=f+.025*(u-.5)+.051*(.5-v);
      const a=Math.atan2(extent*(v*2-1),t);
      return oval(a,Math.hypot(t,extent*(v*2-1)),1.1+o);
    };
    surface(h,m.gun,2,12,(u,v)=>blade(u,v));
    surface(h,m.metal,1,12,(u,v)=>blade(u*.33,v,.17));
  }
}

function earPod(h,m) {
  const shell=group(h,'Ear pod',[61,114,-5],[.039,.09,0]);
  shell.scale.set(.9,.86,1);
  const contours=[
    [31,11,13,0],[28,12,13.7,0],[6,12.6,14,0],[-18,12.8,14,-3],
    [-31,12.8,14,-10],[-42,12.4,13.5,-20],[-49,10.5,12,-28],[-53,7.8,9,-34],[-55,.66,1,-39]
  ];
  surface(shell,m.armor,42,36,(u,v)=>{
    const [z,w,d,x]=through(contours,v,.88);
    return [x+w*Math.sin(u*tau),Math.cos(u*tau)*d,z];
  },{wrap:true,caps:true});
  cylinder(shell,m.gasket,[0,0,31.75],10.9,1.5,'z');
  cylinder(shell,m.recess,[0,0,33],9.82,1.5,'z');
  ring(shell,m.edging,[0,0,33.2],10.7,1.38,'z');
  for(let j=-5;j<=5;j++) {
    const len=Math.sqrt(91-(1.65*j)**2)*2;
    box(shell,m.gun,[j*1.65,0,33.9],[.54,len,.58]);
    box(shell,m.graphite,[0,j*1.65,33.9],[len,.56,.51]);
  }
}
function spine(g,m) {
  const back=group(g,'Rear pressure seam',[0,0,0],[0,Math.PI,0]);
  for(const s of sides) {
    patch(back,m.armor,[
      [[0,14,87],[8,14,87],[11,14,89],[14,14,83]],
      [[0,30,88],[8,30,88],[11,30,90],[14,30,85]],
      [[0,43,88],[8,43,88],[11,43,90],[14,43,84]],
      [[0,50,85],[8,50,85],[11,50,87],[14,50,79]],
      [[0,64,83.1],[8,64,83.1],[11,64,85],[14,64,77]],
      [[0,74,81.5],[8,74,81.5],[11,74,84],[14,74,73]],
      [[0,94,79],[8,94,79],[11,94,81],[14,94,72]],
      [[0,111,78],[8,111,78],[11,111,80],[14,111,73]]
    ].map(row=>row.map(([x,y,z])=>[x*s,y,z])),.3,6);
    tube(back,m.edging,[[s*10,15,89],[s*10,43,90],[s*10,66,85],[s*10,89,82],[s*10,110,80]],1.47,true);
  }
  box(back,m.inlay,[0,38,88],[17,1.7,1.7],.43);
  box(back,m.inlay,[0,89,80],[17,1.7,1.7],.43);
  cylinder(back,m.moulding,[0,100,79.5],7.34,2,'z');
  cylinder(back,m.recess,[0,100,81],6.3,1.5,'z');
  for(let j=-3;j<=3;j++) box(back,m.gun,[j*1.5,100,81.8],[.68,7.4,.8]);
}

export function airborne(g,m,purge,marked) {
  g.scale.set(purge?1.063:1.035,purge?1.054:1,purge?.956:.997);g.position.y+=4;
  crown(g,m,purge);
  loft(g,m.gasket,[[5.5,50,56],[9,57,63],[16,64,68],[57,60,70],[108,60,71]],null,88);
  for(const s of sides) {
    const half=group(g,'Pressure hood'); half.scale.x=s;
    const rim=lens(half,m,purge);
    panelling(half,m,purge,rim,marked);
    if(purge) {
      const pod=group(half,'Sealed earpiece',[61,115,2],[0,Math.PI/2,0]);
      cylinder(pod,m.gasket,[0,0,0],15,10,'z');
      cylinder(pod,m.moulding,[0,0,5],12.4,5,'z');
      cylinder(pod,m.armor,[0,0,7],11.4,5,'z',10);
      ring(pod,m.inlay,[0,0,9],8.8,.58,'z');
      insetScrew(pod,m,[0,0,9.5],'z',3.7);
    } else earPod(half,m);
  }
  const center=group(g,'Central manifold',[0,0,0]);
  const mat=purge?m.graphite:m.stock;
  const body=[[-11,6],[11,6],[10,15],[6,31],[4.7,60],[4.4,87],[3.6,91],[0,93],[-3.6,91],[-4.4,87],[-4.7,60],[-6,31],[-10,15]];
  panel(center,mat,body,14,1,[0,0,92],null,(x,y,z)=>[x,y,z-.139*(y-15)]);
  panel(center,purge?m.inlay:m.gun,[[-7,8],[7,8],[4.5,34],[-4.5,34]],6,.73,[0,0,99]);
  panel(center,m.edging,[[-10,106],[-3,97],[3,97],[10,106],[0,107]],3,1.1,[0,0,87.5],[-.014,0,0]);
  box(center,m.moulding,[0,103,90],[7,1.7,1],.49);
  const dial=group(center,'Regulator',[0,15,104]);
  cylinder(dial,mat,[0,0,-1],8.9,7,'z');
  cylinder(dial,m.graphite,[0,0,3],7.3,2,'z');
  cylinder(dial,m.recess,[0,0,4.2],6.5,2.1,'z');
  for(let i=0;i<11;i++) {
    const a=i*tau/11;
    box(dial,mat,[7*Math.sin(a),7*Math.cos(a),4.6],[2,2.2,3],.48,[0,0,-a]);
  }
  if(purge)for(let j=-2;j<=2;j++)tube(center,m.metal,
    [[2.75*j,6,107],[2.75*j,16,109],[1.9*j,29,103],[1.45*j,54,95],[1.18*j,83,91]],.86);
  spine(g,m);
}

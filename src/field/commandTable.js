import {box,cylinder,group,ring,sides,surface,tau} from '../model/geometry.js';
import {terrainMap} from './terrainMap.js';
import {metal} from '../machines/hardware.js';
import {hinge,inventoryTag,screw,slide,turned} from './hardware.js';

const step=tau/16;
function finish(m,lit) {
  m.cladding=metal('Plinth panels',0x888b87,.462,.431,.91);
  m.keybed=metal('Switch panel',0x263039,.276,.616,.69);
  m.indigo=metal('Projector glass',0x0d2233,.177,.48,.16);
  m.blue=metal('Holo feed',0x2679b0,.264,.16,.08,lit?0x06b9fc:0);
  m.blue.emissiveIntensity=1.74;
  m.trace=metal('Spatial contour',0x2285c6,.39,.02,0,0x00a8f8);
  m.trace.emissiveIntensity=1.42;
  m.grid=metal('Spatial grid',0x195489,.31,.02,0,0x0086c6);
  m.white=metal('Display segments',0xcbddec,.366,.12,.12,0x9ee4ff);
  m.accent=metal('Cursor',0xf4b272,.46,.13,.06,0xff8b1b);
  m.accent.emissiveIntensity=1.61;
}

// Revolve a section through just one control bay. Profiles are ordered
// from the inner edge across the working surface and down the apron.
// Separate end caps preserve the seam between adjacent castings.
function sector(g,mat,width,points,n=8) {
  const count=points.length;
  const part=surface(g,mat,count,n,(u,v,i)=>{
    const [r,y]=points[i],a=width*(v-.5);
    return [r*Math.sin(a),y,r*Math.cos(a)];
  },{wrap:true,caps:true});
  const {normal,cut}=part.geometry.attributes;
  const dir=([r,y],[x,z])=>{
    const d=Math.hypot(x-r,z-y);
    return [(y-z)/d,(x-r)/d];
  };
  for(let i=0;i<count;i++){
    const p=points[i];
    const [a,b]=dir(points[(i+count-1)%count],p);
    const [c,d]=dir(p,points[(i+1)%count]);
    const length=Math.hypot(a+c,b+d),dr=(a+c)/length,dy=(b+d)/length;
    for(let j=0;j<=n;j++){
      const angle=width*(j/n-.5);
      normal.setXYZ(j*count+i,dr*Math.sin(angle),dy,dr*Math.cos(angle));
      cut.setXY(j*count+i,Math.min(j,n-j)*p[0]*width/n,
        Math.min(Math.abs(p[0]-points[0][0]),Math.abs(p[0]-points.at(-2)[0])));
    }
  }
  return part;
}

function stand(g,m) {
  const foot=group(g,'Table plinth');
  turned(foot,m.seal,[[0,755],[4,764],[17,764],[23,746]],96);
  turned(foot,m.dark,[[17,744],[22,755],[34,759],[390,759],[402,765],
    [419,766],[425,760],[425,697],[421,691],[62,691],[54,688]],112);
  turned(foot,m.edge,[[407,752],[410,769],[427,769],[434,758],[434,708],
    [428,703],[412,703]],112,true);
  turned(foot,m.seal,[[425,706],[439,705],[441,699],[441,683],[423,683]],112,true);
  for(let i=0;i<20;i++){
    const casting=group(foot,'Skirt bay',undefined,[0,(i+.5)*tau/20,0]);
    sector(casting,m.cladding,tau/20-.006,[[754,393],[762,393],[769,385],
      [769,54],[764,49],[754,49]]);
    for(const j of [0,1])sector(casting,m.dark,.295,[[767,134+j*198],[770,134+j*198],
      [770,128+j*198],[767,128+j*198]],6);
    if(i%5===0||i%5===4){
      for(let j=-3;j<=3;j++){
        const slit=group(casting,'Intake',undefined,[0,j*.03,0]);
        box(slit,m.dark,[0,227,767],[15,120,9],2.32);
        box(slit,m.seal,[0,227,770],[10,111,4],1.82);
      }
    }else{
      const access=group(casting,'Maintenance panel',[0,229,766]);
      box(access,m.dark,[0,0,0],[153,137,9],2.14);
      box(access,m.cladding,[0,0,4],[147,130,7],2.25);
      for(const s of sides)screw(access,m,[s*59,47,7.5],5,s*.51);
      if(i%5===2)inventoryTag(access,m,[0,5,8],1.43);
      else box(access,m.edge,[0,-38,8],[73,11,4],1.46);
    }
    box(casting,m.edge,[0,85,768],[25,12,7],1.76);
  }
}

// Piston fits inside the 683 mm wiper. The console and all its optical
// parts move together, leaving part of the ram engaged at full stroke.
function carriage(g,m,c) {
  const p=slide(g,'Console lift',[0,0,0],'lift','y',c.height==='high'?260:0,
    {low:0,high:260});
  turned(p,m.frame,[[80,665],[92,677],[433,677],[444,679],[464,693]],112);
  for(let j=0;j<5;j++){
    const y=202+j*50;
    turned(p,j===4?m.caution:m.edge,[[y,675],[y,680],[y+11,680],[y+13,675]],104,true);
  }
  const dish=group(p,'Emitter basin');
  turned(dish,m.dark,[[447,1063],[454,1121],[468,1133],[495,1133],
    [500,1059],[500,691],[518,680],[520,350],[515,300],[512,192],[505,175],
    [497,168],[460,168],[447,176]],128,true);
  turned(dish,m.frame,[[497,674],[557,674],[562,666],[554,648],
    [529,648],[521,641],[517,659]],112,true);
  for(let i=0;i<16;i++){
    const col=group(dish,'Projector petal',undefined,[0,(i+.5)*step,0]);
    sector(col,m.paint,step-(i%4===0||i%4===3?.086:.062),
      [[334,521],[345,525],[617,525],[632,521],[632,515],[335,515]]);
    const rim=group(col,'Edge lamp',undefined,[0,step/2,0]);
    sector(rim,m.blue,.258,[[644,551],[649,553],[652,553],[649,542],[642,542]]);
    if(i%4===3)box(rim,m.keybed,[0,522,529],[103,8,206],2.43);
    else if(i%2===0)box(rim,m.dark,[0,522,417],[38,8,174],1.45);
    else box(rim,m.edge,[0,523,459],[9,9,231],1.4);
  }
  turned(dish,m.cover,[[514,294],[520,315],[533,309],[535,296],
    [501,199],[499,175],[490,175],[500,295]],96,true);
  ring(dish,m.frame,[0,529,0],319,7,'y',92);
  ring(dish,m.blue,[0,514,0],239,4,'y',80);
  return p;
}

function controlPanel(g,m,i) {
  const main=i%4===0;
  const angle=step*i;
  const front=group(g,main?'Main console':'Auxiliary console',undefined,[0,angle,0]);
  const lift=main?(i%8?544:568):509;
  const drop=main?10:20;
  const h=r=>lift+(1155-r)*(635-lift)/454;
  const outer=sector(front,m.paint,step-.0038,[[675,604],[688,630],[701,635-drop],
    [1140,h(1140)-drop],[1150,h(1150)-drop-4],[1155,lift-drop-8],[1155,461],[1151,450],
    [1147,445],[1118,445],[1116,479],[686,482],[672,520]],12);
  outer.name=main?'Main panel':'Auxiliary panel';
  // Each raised vane is framed by a genuine shadow gap on the slope
  // into the projector, visible even with the map powered down.
  sector(front,m.cladding,.372,[[642,567],[660,601],[688,630],
    [700,636],[692,611],[668,552],[648,548]],9);
  for(const sign of sides){
    const side=group(front,'Control rib',undefined,[0,sign*.184,0]);
    sector(side,m.paint,.021,[[691,629],[696,636],[1141,h(1141)+.3],
      [1145,h(1145)-drop-3],[693,629-drop]],2);
    const slit=group(front,'Emitter vane',undefined,[0,sign*.083,0]);
    sector(slit,m.dark,.029,[[629,555],[644,591],[681,634],[716,639],[694,604],[663,555],[636,546]],2);
  }
  const a=main?742:785,b=main?1140:1069;
  const neck=a-13;
  sector(front,m.paint,step-.006,[[703,h(703)-1],[707,h(707)],
    [neck-4,h(neck-4)],[neck,h(neck)-3],[neck,h(neck)-drop-2],[703,h(703)-drop-2]],12);
  if(!main){
    sector(front,m.paint,step-.006,[[1088,524],[1092,526],[1138,514],[1148,510],
      [1154,503],[1154,480],[1146,474],[1088,489]],12);
  }
  const plate=(name,mat,width,x,y,level,depth)=>{
    const path=[[x,h(x)+level-2],[x+4,h(x+4)+level],[y-4,h(y-4)+level],
      [y,h(y)+level-2],[y,h(y)+level-depth],[x,h(x)+level-depth]];
    const f=sector(front,mat,width,path,10);
    f.name=name;
  };
  plate('Key surround',m.frame,main?.346:.353,a-11,b+(main?6:19),5-drop,9);
  plate('Screen glass',m.keybed,main?.326:.288,a,b,8-drop,6);
  const button=(mat,angle,z,w,d,height=2,base=8)=>{
    const mount=group(front,'Switch',undefined,[0,angle,0]);
    const tilt=Math.atan((635-lift)/454);
    box(mount,mat,[0,h(z)-drop+base+height/2,z],[w,height+1,d],0,[tilt,0,0]);
    return mount;
  };
  if(main){
    for(const s of sides){
      button(m.indigo,.077*s,925,121,91,5);
      button(m.caution,.077*s,925,100,71,2,13);
      button(m.indigo,.077*s,925,95,67,1.5,15);
      for(let j=0;j<5;j++) {
        const u=-2+j;
        button(j===3?m.accent:m.caution,.077*s+u*.016,922+4*u,6,32+7*u,1,16.5);
      }
      for(let j=0;j<3;j++){
        const angle=s*(.035+j*.046);
        button(m.frame,angle,811,30,98,6);
        for(const z of [784,811,838])button(z===838?m.brick:m.white,angle,z,21,17,3,14);
        button(m.frame,angle,1042,41,87,7);
        for(const z of [1026,1055])button(z===1055?m.cover:m.blue,angle,z,29,13,3,15);
      }
    }
  }else{
    const side=i%4===1?-1:1;
    for(let j=-2;j<=2;j++){
      const x=j*.046;
      button(m.dark,x,918,33,178,4);
      for(let k=0;k<4;k++){
        const key=k<2&&j*side> -2?(k===0?m.white:m.blue):m.frame;
        button(key,x,869+k*33,21,22,3,12);
      }
    }
    const light=group(front,'Tally bank',undefined,[0,-side*.098,0]);
    for(const s of sides){
      const tally=group(light,'Indicator',[s*17,h(994)-drop+10,994],[Math.atan((635-lift)/454),0,0]);
      cylinder(tally,m.frame,[0,0,0],14.7,6,'y',14,18);
      cylinder(tally,s>0?m.white:m.brick,[0,3,0],11,4,'y',10,18);
    }
    for(let j=0;j<3;j++)button(j===1?m.brick:m.frame,.016*j*side,1039,10,9,3);
  }
}

function projector(g,m,c) {
  const rotor=hinge(g,'Map rotor',[0,510,0],'rotor','y',0,{turn:90});
  turned(rotor,m.frame,[[-38,147],[-34,163],[36,163],[43,156],
    [43,132],[35,129],[33,120]],80).name='Optical barrel';
  cylinder(rotor,m.indigo,[0,34,0],121,6,'y',120,72);
  cylinder(rotor,m.blue,[0,37,0],96,2,'y',95,68);
  for(const r of [18,38,64,105,144])ring(rotor,r===105?m.blue:m.edge,[0,r>110?43:38,0],r,2.2,'y',64);
  for(let j=0;j<8;j++){
    const pointer=group(rotor,'Index',undefined,[0,tau*j/8,0]);
    box(pointer,j===0?m.accent:m.dark,[0,43,143],[7,3,18],1.27);
  }
  if(c.display!=='off')terrainMap(rotor,m);
}

export function commandTable(g,m,c) {
  finish(m,c.display!=='off');
  const body=group(g,'Table frame');
  body.scale.setScalar(1.1);
  stand(body,m);
  const lift=carriage(body,m,c);
  for(let i=0;i<16;i++)controlPanel(lift,m,i);
  projector(lift,m,c);
}

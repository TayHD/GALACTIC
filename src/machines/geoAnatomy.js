import * as T from 'three';
import {V,group,ellipsoid,surface,loft,through,tube,sides,mix,tau,clamp} from '../model/geometry.js';
import {linkage,metal} from './hardware.js';

// Tapered, curved cuticle. The fourth coordinate is the radius at
// each control point. A transported frame avoids a crease at bends.
export function spine(g,material,path,squash=1,n=16) {
  const line=new T.CatmullRomCurve3(path.map(p=>V(...p.slice(0,3))),false,'catmullrom',.48);
  const k=(path.length-1)*5;
  const frame=line.computeFrenetFrames(k,false);
  const rows=Array.from({length:k+1},(_,j)=>[line.getPoint(j/k),Math.max(.27,through(path,j/k,.79)[3])]);
  return surface(g,material,n,k,(u,v,i,j)=>{
    const [center,r]=rows[j];
    const a=u*tau;
    return center.clone().addScaledVector(frame.normals[j],Math.cos(a)*r)
      .addScaledVector(frame.binormals[j],Math.sin(a)*r*squash).toArray();
  },{wrap:true,caps:true});
}
export function geonosianMaterials(m) {
  for(const [key,name,tint,rough] of [
    ['husk','Umber cuticle',0x916044,.413],['scale','Ochre chitin',0xae7852,.382],['hide','Leathery tissue',0x713f32,.553],
    ['ridge','Exoskeleton ridges',0xbe9067,.391],['horn','Claw tips',0x53352a,.432],['lip','Mouthparts',0x844a35,.501]
  ]){
    m[key]=metal(name,tint,rough,.075,.621);
    m[key].userData.chitin=true;
  }
  m.wing=metal('Wing membrane',0xe0b565,.294,.143,.42);
  Object.assign(m.wing,{transparent:true,opacity:.59,depthWrite:false});
  m.wing.userData.film=true;
  m.vein=metal('Wing veins',0xa3733b,.324,.193,.61);
  m.vein.userData.chitin=true;
  m.eye=metal('Compound eyes',0x280f08,.123,.22,0);
  m.fold=metal('Folds',0x371c17,.549,.11,.48);
  m.rim=metal('Burnished collar',0xd09a4c,.316,.669,1.23);
  m.bronze=metal('Hammered bronze',0x98622a,.37,.651,1.06);
  m.brown=metal('Antique metal',0x613822,.438,.538,1.11);
  m.jewel=metal('Red stone',0x991813,.176,.282,.21,0x5a0501);
  m.green=metal('Sonic emitter',0xd6df42,.328,.16,.121,0xbfd50d);
  m.green.emissiveIntensity=1.2;
  m.strap=metal('Leather',0x432c1e,.64,.053,1.05);
  m.strap.userData.cloth=true;
  return m;
}
export function skull(g,m,tilt=-.086) {
  const h=group(g,'Geonosian head',[1,1018,37],[.071,tilt,.029]);
  // The face slopes from the flared temples to the pendulous chin.
  loft(h,m.husk,[[-122,11,14,0,87],[-114,27,26,0,83],[-97,30,35,0,79],
    [-76,32,32,0,69],[-56,32,38,0,57],[-41,34,43,0,46],[-26,37,53,0,24],
    [-12,52,68,0,0],[0,73,82,0,-12],[12,76,88,0,-16],[24,68,91,0,-23],
    [36,56,85,0,-29],[47,48,74,0,-34],[57,38,59,0,-29],[66,23,34,0,-24],[69,11,18,0,-26]],
    ([x,y,z],{s,c,v})=>[x*(1+.017*Math.sin(y*.324+3*c)),y+6*c*Math.abs(s),z-9*(s*s)*Math.abs(c)],52);
  for(const s of sides) {
    const b=group(h,'Temple');
    b.scale.x=s;
    ellipsoid(b,m.hide,[53,11,19],[34,29,41],[.35,.45,.21]);
    const eye=group(b,'Faceted eye',[53,13,49],[.146,.573,.169]);
    ellipsoid(eye,m.fold,[0,0,-3],[29,22,16]);
    ellipsoid(eye,m.eye,[0,0,4],[21,15,13]);
    ellipsoid(eye,m.recess,[.5,.1,15],[10.7,9.6,3.36]);
    spine(eye,m.scale,[[-29,2,-1,5],[-18,13,9,7],[1,17,12,6],[18,15,8,5],[28,0,0,6],[19,-11,4,4.8],[0,-16,9,4.42],[-15,-12,7,4],[-26,-2,3,3]],.9);
    spine(eye,m.ridge,[[-19,8,11,1.1],[-2,14,15,2.4],[12,12,13,2.3],[24,6,4,1]]);
    for(let i=0;i<3;i++){
      spine(b,m.scale,[[23,9-i*9,62-i*2,2],[48,-7-i*6,48-i*3,4.2],[74,-1-i*6,4,3.2],[64,6-i*5,-37,1.9],[37,19-i*5,-92,1]],.8);
    }
    spine(b,m.husk,[[4,30,63,2],[16,45,52,7],[37,45,25,9],[48,43,-22,10],[39,42,-62,6],[19,35,-108,3]]);
    spine(b,m.ridge,[[8,27,63,1],[22,36,59,4],[48,42,31,6],[68,36,9,6],[72,23,-17,4],[57,28,-59,1.7]],.86);
    spine(b,m.husk,[[29,28,54,5],[26,4,62,8],[17,-19,67,7],[26,-34,63,5.7],[30,-53,63,3]]);
    spine(b,m.scale,[[16,-23,75,3],[24,-48,71,6],[31,-57,77,5],[31,-84,84,4],[25,-102,103,3.3]]);
    spine(b,m.horn,[[6,-12,73,1.1],[7,-25,83,4.2],[13,-32,85,2.7],[14,-39,84,1]],.91);
    ellipsoid(b,m.fold,[9,-29,85],[3.4,5.5,3],[0,0,.22]);
    for(let j=0;j<6;j++)ellipsoid(b,m.scale,[29+j*5,44-j*1.21,24-j*8],[2.7,3.9,4],undefined,10);
  }
  spine(h,m.husk,[[0,-39,83,9],[0,-25,74,15],[0,-3,60,14],[0,11,63,10],[0,33,56,11],[0,56,22,7],[0,67,-11,3]],1.02);
  for(let i=0;i<3;i++)spine(h,i<2?m.husk:m.ridge,[[-29,-70+i*9,72-i*6,1],[-23,-64+i*9,91-i*5,3],[0,-59+i*9,99-i*5,5],[23,-64+i*9,91-i*5,3],[29,-71+i*9,74-i*5,1]],.88);
  ellipsoid(h,m.fold,[0,-88,107],[25.4,12.5,11],[.37,0,0]);
  spine(h,m.lip,[[-24,-104,90,2],[-30,-89,100,5],[-24,-82,107,6],[-11,-75,112,8],[0,-76,115,8],[13,-78,112,7],[27,-87,104,6],[29,-102,89,2]],.94);
  spine(h,m.lip,[[-25,-97,96,3],[-19,-99,109,6],[0,-95,114,6],[20,-96,108,8],[25,-102,95,2]]);
  for(let j=-2;j<=2;j++)spine(h,m.ridge,[[j*6,-80-j*j*.87,117,2.51],[j*6,-86-j*j*.32,118,1.04]],.92,8);
  spine(h,m.husk,[[-19,-98,96,4],[-21,-104,105,6],[0,-110,107,13],[21,-104,104,6],[21,-96,95,3]]);
  for(const s of sides){
    spine(h,m.scale,[[s*10,-123,98,1],[s*22,-113,104,3.8],[s*27,-88,99,4.3],[s*23,-69,89,4],[s*21,-51,80,2.41],[s*14,-35,62,1.08]]);
    for(let i=0;i<4;i++){
      spine(h,m.husk,[[s*(i*5+.5),-74-i,111-i*.4,1],[s*(i*5+1),-79-i,118-i,1.4],[s*(i*5+1),-81-i,116-i,1.12]],1,7);
      spine(h,m.hide,[[s*(5*i+2),-92-i,114-i,1],[s*(i*5+1),-97-i,120-i*.92,1.6],[s*(i*5+3),-109-i,118-i,1.43],[s*(5*i),-115-i,109-i,1]],1,7);
    }
  }
  return h;
}
function necklace(g,m,s) {
  const h=group(g,'Cuirass fin');
  h.scale.x=s;
  const profile=[[0,737,62,10,8],[23,759,69,23,14],[53,793,62,24,13],[87,849,34,20,16],[119,924,14,16,14],
    [145,1004,-3,13,11],[163,1082,-7,8,9],[171,1158,-17,1,2]];
  const section=v=>through(profile,v);
  surface(h,m.bronze,13,39,(u,v)=>{
    const [x,y,z,a,b]=section(v);
    return [x+Math.sin(u*tau)*a,y,z+Math.cos(u*tau)*b];
  },{wrap:true,caps:true});
  for(const side of sides){
    const edge=profile.map(([x,y,z,a,b])=>[x+side*a*.755,y,z+b*.656,Math.max(.44,b*.23)]);
    spine(h,m.rim,edge,1,10);
  }
  spine(h,m.brown,profile.map(([x,y,z,a,b])=>[x,y,z+b,b*.136]),.85);
  spine(h,m.bronze,[[48,768,63,13],[82,795,44,16],[105,838,12,13],[78,854,-49,14],[26,814,-71,17]]);
  spine(h,m.rim,[[39,760,72,3],[78,790,56,5],[107,836,21,5.3],[99,852,-19,4]]);
}
export function thorax(g,m,c) {
  const h=group(g,'Ribbed carapace');
  loft(h,m.hide,[[507,52,63,0,-22],[549,73,58,0,-14],[627,56,48],[685,68,57],[746,77,60],[811,95,54,0,-21],[843,72,48,0,-24],[858,36,29,0,-26],[867,18,21,0,-31]]);
  loft(h,m.husk,[[773,31,31,0,-31],[859,35,33,0,-34],[946,33,32,0,-44],[1002,45,43,0,-32],[1032,51,48,0,-25]]);
  for(let i=0;i<8;i++) {
    const y=856+17*i;
    const depth=i>5?-6:-8;
    const width=i>5?31:28;
    spine(h,i%2?m.husk:m.scale,[[-width,y-5,depth-36,1],[-width-5,y,depth-23,4],[-width+8,y+1,depth-6,4.29],[0,y-3,depth,5.5],
      [width-8,y-1,depth-6,4.38],[width+5,y,depth-23,4],[width,y-8,depth-36,1]],.87,10);
  }
  for(const s of sides){
    spine(h,m.ridge,[[s*26,805,0,2],[s*22,852,-12,5],[s*20,895,-15,6],[s*23,950,-18,6],[s*29,982,-14,7],[s*34,1019,3,2]]);
    spine(h,m.scale,[[s*38,789,28,9],[s*27,857,-11,7],[s*29,899,-27,6],[s*32,950,-39,7],[s*46,1017,1,5]]);
    spine(h,m.husk,[[s*58,834,-43,11],[s*25,892,-56,9],[s*24,970,-66,11],[s*26,1029,-55,8]]);
    ellipsoid(h,m.husk,[s*60,785,-7],[46,68,61],[.161,0,-s*.326]);
    if(c.mantle==='high')necklace(h,m,s);
    else spine(h,m.bronze,[[0,749,61,8],[s*44,784,56,13],[s*71,838,18,10],[s*49,849,-51,10],[0,834,-62,9]]);
  }
  for(let j=0;j<6;j++){
    const y=566+j*31,w=58+Math.abs(2-j)*5,d=54+Math.abs(2-j)*4;
    loft(h,j%2?m.scale:m.husk,[[y-17,w*.83,d*.85],[y-11,w*.99,d],[y+4,w,d],[y+17,w*.88,d*.94],[y+23,w*.78,d*.7]],
      ([x,y,z],{s,c})=>[x,y+21*Math.abs(s)*c,z],34);
  }
  ellipsoid(h,m.brown,[0,744,64],[29,38,16]);
  ellipsoid(h,m.rim,[0,748,75],[25,31,16]);
  ellipsoid(h,m.jewel,[0,750,83],[16,22,11]);
  const tail=group(h,'Abdominal plates',[0,552,-66],[.819,0,0]);
  // Overlapping sections continue under the waist strap.
  for(let j=0;j<5;j++){
    const w=80-j*j*2.68,y=-j*33;
    loft(tail,j%2?m.hide:m.husk,[[y-46,w*.72,w*.688],[y-29,w*.927,w*.866],[y,w,w*.961],[y+18,w*.84,w*.772]],null,31);
  }
  return h;
}

export function girdle(g,m) {
  const h=group(g,'Waist harness');
  loft(h,m.husk,[[473,52,35,0,-31],[507,93,64,0,-22],[556,85,78,0,-16],[589,64,56,0,-14]]);
  for(const [y,w,d,mat] of [[549,91,89,m.brown],[571,79,76,m.strap],[578,79,74,m.bronze]]){
    loft(h,mat,[[y-5,w,d,0,-17],[y+13,w-6,d-4,0,-17]],
      ([x,y,z],{c})=>[x,y-19*Math.abs(c),z],44);
  }
  const tab=group(h,'Lappet',[0,530,66],[-.113,0,0]);
  loft(tab,m.brown,[[-131,13,9],[-121,23,12],[-47,31,16],[-14,42,17],[8,43,14],[18,19,13]]);
  for(const s of sides) {
    spine(tab,m.rim,[[s*9,-128,6,1],[s*19,-121,9,4],[s*31,-31,14,3],[s*36,7,13,4],[0,14,12,4]]);
    spine(h,m.rim,[[0,548,70,4],[s*63,554,49,5],[s*90,562,-18,5],[s*72,568,-69,4],[0,552,-101,4]]);
    spine(h,m.strap,[[0,483,16,11],[s*33,497,41,13],[s*79,541,31,11],[s*84,563,-18,12]]);
    for(let j=0;j<5;j++) {
      const a=(j+.5)*.297;
      ellipsoid(h,m.rim,[Math.sin(a)*s*89,544-13*Math.cos(a),87*Math.cos(a)-16],[5,6,5],undefined,12);
    }
  }
  ellipsoid(tab,m.bronze,[0,0,13],[26,18,9]);
  ellipsoid(tab,m.jewel,[0,-102,8],[12,21,11]);
  for(let j=0;j<5;j++)tube(tab,m.bronze,[[-21, -28-12*j,14],[0,-32-12*j,16],[21,-28-12*j,14]],2.21);
}

// Offset tendons wrap the long bone and taper toward the joint.
export function segment(g,m,start,end,a,b,distal=false) {
  const [bone,l]=linkage(g,'Carapace',start,end);
  const p=distal?.38:.63;
  const rows=[[0,a*.75],[.05,a],[.14,a*1.13],[.23,a*1.11],[p,mix(a,b,p)*.798],[.832,b*.91],[.92,b*1.14],[1,b*.73]];
  loft(bone,m.husk,rows.map(([s,r])=>[s*l,r,r*1.1,.113*r*Math.sin(s*3),.081*r*Math.cos(s*4)]),null,28);
  for(const s of sides) {
    spine(bone,s===1?m.scale:m.hide,rows.map(([u,r])=>[s*.59*r,u*l,r*.85,Math.max(1.76,r*.173)]),1,8);
    spine(bone,m.horn,[[s*b*.577,l*.789,-b*.57,b*.1],[s*b*.841,l*.945,-b*.86,b*.282],
      [s*b*1.075,l*1.015,-b*.776,b*.039]],.95,9);
  }
  ellipsoid(bone,m.scale,[0,l*.92,0],[1.229*b,b*.62,1.226*b],[.19,.1,.077],20);
  ellipsoid(bone,m.hide,[0,l,0],[b*.852,b*.949,b*.9],undefined,18);
  return bone;
}
export function legs(g,m,c) {
  const braced=c.legs==='guard';
  for(const s of sides) {
    const h=group(g,'Jointed leg');
    const x=s*(braced?124:207);
    const dz=braced?35*s:74*s;
    const hip=[s*52,521,-24],knee=[x*.618,411,109+dz*.55],hock=[x*.83,279,-58+dz*.886],heel=[x,114,36+dz];
    segment(h,m,hip,knee,35,23);
    ellipsoid(h,m.scale,hip,[39,40,41]);
    segment(h,m,knee,hock,22,18,true);
    spine(h,m.ridge,[[knee[0],knee[1]-3,knee[2]+11,17],[knee[0],knee[1]+1,knee[2]+28,9],[knee[0],knee[1]+12,knee[2]+52,1.1]],.87);
    segment(h,m,hock,heel,16,34);
    const foot=group(h,'Claws',heel,[0,.204*s,0]);
    spine(foot,m.husk,[[0,7,-2,29],[0,-25,7,34],[0,-56,42,27],[0,-66,75,24]]);
    for(let j=-1;j<=1;j++){
      const claw=group(foot,'Toe',[21*j,0,0],[0,j*.211,0]);
      spine(claw,m.husk,[[0,-37,18,12],[0,-68,64,17],[0,-63,93,13],[0,-38,119,14],[0,-52,140,11],[0,-81,147,12]],1.11);
      ellipsoid(claw,m.scale,[0,-45,132],[14,17,14],undefined,18);
      spine(claw,m.horn,[[0,-79,147,10],[0,-97,151,16],[0,-108,168,6],[0,-111,182,1.3]]);
      ellipsoid(claw,m.horn,[0,-105,152],[17,9,21],undefined,18);
    }
    spine(foot,m.horn,[[0,-3,-6,23],[0,-54,-31,21],[0,-94,-52,13],[0,-103,-74,6],[0,-105,-81,1]]);
  }
}

function wing(g,m,pos,yaw,rake,span,width,lower) {
  const h=group(g,'Wing',pos,[.136,yaw,rake]);
  h.rotation.order='YXZ';
  const edges=lower?[[0,2,-2,0],[.187,37,-7,9],[.432,55,-18,14],[.682,48,-24,11],[.846,28,-22,7],[1,-17,-19,5]]:
    [[0,1,-3,0],[.165,7,-51,4],[.421,21,-77,17],[.64,43,-63,22],[.824,64,1,15],[1,62,59,4]];
  const sample=(u,v)=> {
    const [x,y1,y2,z]=through(edges,u);
    return [x*span,mix(y2,y1,v)*width,z+Math.sin(Math.PI*v)*9.73*Math.sin(u*Math.PI)+2.4*Math.sin(u*22+v*6)];
  };
  surface(h,m.wing,47,12,sample);
  function vein(uv,r,mat=m.vein) {
    const path=uv.map(([u,v],j)=>[...sample(u,v),r*(1-.746*j/(uv.length-1))]);
    spine(h,mat,path,.853,7);
  }
  for(const v of [0,1])vein(Array.from({length:16},(_,i)=>[i/15,v]),v?8:3.3,v?m.husk:m.vein);
  vein([[0,.55],[.183,.67],[.35,.607],[.56,.731],[.77,.896],[.903,.87],[1,.5]],4.1,m.husk);
  for(let j=0;j<9;j++) {
    const u=.123+j*.084;
    vein([[u,.729],[u+.057,.54],[u+.079,.319],[u+.125,.188],[u+.141,0]],1.93);
    vein([[u,.95],[u+.022,.881],[u+.071,.735]],1.33);
    if(j%2===0)vein([[u+.061,.496],[u+.046,.248],[u+.056,0]],1.16);
  }
  return h;
}
export function wings(g,m,c) {
  if(c.wings==='none')return;
  const fold=c.wings==='fold',flare=c.wings==='high';
  for(const s of sides) {
    const h=group(g,'Wing hinge');
    h.scale.x=s;
    ellipsoid(h,m.scale,[63,805,-67],[43,32,37],[0,0,.4]);
    spine(h,m.husk,[[14,841,-55,8],[61,831,-77,23],[86,812,-89,17],[115,796,-105,9]]);
    for(const lower of [false,true]){
      const tilt=fold?(lower?-1.115:-.847):flare?(lower?.133:.551):(lower?-.368:-.025);
      const yaw=fold?1.111:flare?.433:.578;
      wing(h,m,[69,lower?791:812,lower?-86:-77],yaw,tilt,lower?723:831,lower?1.276:1.11,lower);
    }
  }
}

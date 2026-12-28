import {group,box,cylinder,sides} from '../model/geometry.js';
import {bar} from '../machines/hardware.js';
import {facets} from '../machines/sheet.js';
import {turned} from '../props/fabrication.js';
import {bareRibs,tear,tornRing} from './atteDamage.js';
import {walkerMeters} from './atteFrame.js';
import {faceOf} from './dress.js';
import {grille,lamps,leaf,serviceBay,studs} from './jugFit.js';
import {wheelbase} from './turboGear.js';
import {along,armor,flat,outlineOf,shrink,slab} from './slab.js';

// Lines of the hull on the port side, [x, y, z], listed along Z. The sill is
// the widest line. Flat walls lean in above it to a broad shoulder and tuck
// in below it to the hem. The bow is one long falling slope that ends in a
// deep blunt face. The stern is a shorter block with a face that leans back.
export const M={
  roof:[[221,684,-315],[214,798,-72],[214,798,392],[220,690,640],[164,600,850]],
  fold:[[243.4,634,-315],[240,740,-72],[240,740,392],[243.3,638,640],[192,546,862]],
  sill:[[248,500,-315],[248,500,640],[199,488,874]],
  hem:[[235,398,-315],[235,398,640],[190,398,862]]
};
export const S={
  roof:[[200,687,-516],[196,687,-844]],
  fold:[[238,636,-516],[238,636,-700],[216,630,-856]],
  sill:[[246,500,-516],[246,500,-700],[224,492,-878]],
  hem:[[234,398,-516],[234,398,-700],[212,398,-870]]
};
const door={z0:-56,z1:190,top:592};
const flip=([x,y,z])=>[-x,y,z];
// A point on the outer wall at any height.
export function wall(L,y,z) {
  const [f,s,h]=[along(L.fold,z),along(L.sill,z),along(L.hem,z)];
  const [a,b]=y>=s[1]?[s,f]:[h,s],t=(y-a[1])/(b[1]-a[1]);
  return [a[0]+(b[0]-a[0])*t,y,z];
}

// Heavy lower strake. It rises in an arch over each wheel and hangs lower
// between them, so the hull has no straight bottom edge.
function strakeLow(g,m,L,a,b,back) {
  const p=(z,y)=>wall(L,y,z),low=z=>wheelbase.some(w=>Math.abs(z-w)<=92)?430:399;
  const cuts=wheelbase.flatMap(w=>[w-112,w-92,w+92,w+112]).filter(z=>z>a+6&&z<b-6).sort((x,y)=>y-x);
  armor(g,m.skin,[along(L.sill,a),along(L.sill,b),p(b,low(b)),...cuts.map(z=>p(z,low(z))),p(a,low(a))],back,{depth:15,bevel:1.6,face:4,back:true});
  const n=Math.round((b-a)/66),y=486;
  studs(g,m,[p(a+16,y)[0]+4.5,y,a+16],[p(b-16,y)[0]+4.5,y,b-16],n);
}
const cell=(L,z0,z1,y0,y1)=>[wall(L,y0,z0),wall(L,y0,z1),wall(L,y1,z1),wall(L,y1,z0)];

// Hits as [plate, side, u, v, radius, seed]. A plate is a rectangle on the
// wall given by its Z range, or a stretch of the roof.
const places={
  bow:()=>faceOf([[540,404],[540,600],[700,600],[700,404]].map(([y,z])=>wall(M,y,z)),[1,.03,0],0),
  aft:()=>faceOf([[570,-210],[570,-112],[710,-112],[710,-210]].map(([y,z])=>wall(M,y,z)),[1,.03,0],0),
  stern:()=>faceOf([[540,-640],[540,-516],[630,-516],[630,-640]].map(([y,z])=>wall(S,y,z)),[1,.03,0],0),
  crown:()=>faceOf([[-200,798,150],[200,798,150],[200,798,392],[-200,798,392]],[0,1,0],0)
};
const struck={
  damaged:[['bow',1,.36,.53,42,3],['aft',-1,.52,.56,32,5],['crown',0,.2,.36,38,8]],
  wreck:[['bow',1,.36,.53,46,7],['bow',-1,.4,.5,38,9],['aft',-1,.5,.56,33,11],['stern',1,.6,.6,24,13],['crown',0,.2,.36,40,15]]
};
// Holes for a plate, and a call that dresses them once the plate stands.
function torn(c,place,s) {
  const list=(struck[c.condition]??[]).filter(h=>h[0]===place&&h[1]===s).map(h=>[h[2],h[3],h[4]*walkerMeters,h[5]]);
  const face=places[place]();
  return {holes:list.map(h=>tornRing(face,h)),dress:(g,m)=>list.forEach(h=>tear(g,m,face,h))};
}
// Soot around the hits, [x, y, z, reach] in the units of the hull.
export const jugBurns=c=>({
  damaged:[[245,625,474,150],[-245,645,-158,120],[-120,798,237,125],[-240,440,-418,120]],
  wreck:[[245,625,474,190],[-245,620,482,170],[-245,645,-158,180],[245,594,-566,160],[-120,798,237,200],[0,740,-190,240],[180,540,840,190]]
})[c.condition]??[];

function core(g,m,name,L,stations,half=999) {
  facets(g,m.under,stations.map(z=>{
    const p=['roof','fold','sill','hem'].map(k=>along(L[k],z)).map(([x,y],i)=>[Math.min(half,x-28),y-(i<2?26:0),z]);
    return [...p,...p.toReversed().map(flip)];
  })).name=name;
}
const roofs=(g,mat,L,cuts,o)=>cuts.slice(1).map((b,i)=>{
  const [p,q]=[along(L.roof,cuts[i]),along(L.roof,b)];
  return armor(g,mat,[p,q,flip(q),flip(p)],[0,300,(cuts[i]+b)/2],o);
});
// Upper wall, lower wall and shoulder between two stations.
const strake=(g,mat,L,a,b,top,low,o)=>armor(g,mat,[along(L[top],a),along(L[top],b),along(L[low],b),along(L[low],a)],[0,560,(a+b)/2],o);
// Flat closing plate across an end of a hull block.
function end(g,mat,L,z,s) {
  const p=['roof','fold','sill','hem'].map(k=>along(L[k],z));
  armor(g,mat,[...p,...p.toReversed().map(flip)],[0,560,z-s*90],{depth:8});
}

// A strip of the outer wall, given as heights over the sill.
const strip=(L,za,zb,[a0,a1],[b0,b1])=>outlineOf([[za,a0],[zb,b0],[zb,b1],[za,a1]].map(([z,y])=>wall(L,along(L.sill,z)[1]+y,z)),[0,540,(za+zb)/2]);
// Thick brow over a slot, from the port to the starboard corner.
function brow(parent,m,y,z,width,depth,tilt) {
  const g=group(parent,'Brow');
  box(g,m.skin,[0,y,z],[width,17,depth],3,[tilt,0,0]);
  box(g,m.under,[0,y-9,z+(z>0?-6:6)],[width-14,8,depth-12],1,[tilt,0,0]);
  flat(g);
}

// A deep hooded sight slot. Glass stays narrow and dark under a thick brow.
function sight(g,m,shape,rim=9,up=0) {
  slab(g,m.edge,shape,{depth:9,bevel:1.6,lift:up,float:.25});
  slab(g,m.black,shrink(shape,rim),{depth:1.2,bevel:.4,lift:up+8.4});
  slab(g,m.window,shrink(shape,rim+5),{depth:1.2,bevel:.4,lift:up+9.2,float:.25});
}

export function forward(g,m,c={}) {
  const h=group(g,'Forward cabin');
  core(h,m,'Bow shell',M,[404,640,846]);
  roofs(h,m.skin,M,[392,640]);
  // Two intakes for the cab are cut into the long slope ahead of the dome.
  const on=(x,z)=>[x,along(M.roof,z)[1],z],wells=sides.map(s=>[on(s*34,704),on(s*116,704),on(s*106,790),on(s*34,790)]);
  const [fore]=roofs(h,m.skin,M,[640,848],{holes:wells});
  for(const w of wells)grille(h,m,fore,w,6);
  for(const s of sides) {
    const w=group(h,'Bow plate');w.scale.x=s;
    strake(w,m.skin,M,392,640,'roof','fold');
    strake(w,m.skin,M,640,856,'roof','fold');
    // The wall breaks along one falling line. The part below it is thicker.
    const p=(y,z)=>wall(M,y,z),back=[0,560,520],bay=cell(M,566,624,520,570),hit=torn(c,'bow',s);
    armor(w,m.skin,[along(M.fold,404),along(M.fold,640),along(M.sill,404)],back,{depth:9,holes:hit.holes});
    hit.dress(w,m);
    const lower=armor(w,m.skin,[along(M.fold,640),along(M.sill,640),along(M.sill,404)],back,{depth:12,holes:[bay]});
    grille(w,m,lower,bay,6);
    strake(w,m.skin,M,640,860,'fold','sill',{depth:11});
    strakeLow(w,m,M,640,856,[0,560,740]);
    // The sight of the bow runs on around the corner of the cheek.
    sight(w,m,strip(M,704,846,[30,66],[22,50]),7,4);
    // Repeater in a cast socket at the corner of the bow.
    const gun=group(h,'Forward repeater mount',[s*210,446,800],[0,s*.38,0]);
    cylinder(gun,m.edge,[0,0,2],34,40,'z',27,28);
    cylinder(gun,m.bearing,[0,0,38],19,42,'z',16,24);
    cylinder(gun,m.gun,[0,0,86],10,64,'z',10,18);
    cylinder(gun,m.black,[0,0,116],13,16,'z',13,18);
  }
  const [r,f,q,b]=[M.roof.at(-1),M.fold.at(-1),M.sill.at(-1),M.hem.at(-1)];
  const nose=group(h,'Bow plate');
  armor(nose,m.skin,[q,b,flip(b),flip(q)],[0,450,700],{depth:12});
  const visor=armor(nose,m.under,[r,f,q,flip(q),flip(f),flip(r)],[0,540,700],{depth:4,face:-6});
  armor(nose,m.skin,[[190,526,866],q,flip(q),[-190,526,866]],[0,500,700],{depth:11});
  sight(nose,m,outlineOf([[172,580,855],[186,536,864],[-186,536,864],[-172,580,855]],[0,540,700]),8);
  // The slope runs out over the slot as a thick brow.
  brow(nose,m,604,854,352,72,.43);
  // Armored intake, the one large feature of the blunt face.
  armor(nose,m.band,[[92,406,872],[62,480,882],[-62,480,882],[-92,406,872]],[0,450,700],{depth:7});
  for(const s of sides)lamps(nose,m,s,[s*132,460,884]);
  studs(nose,m,[-160,414,874],[-108,414,874],3,'z');studs(nose,m,[108,414,874],[160,414,874],3,'z');
  return h;
}

export function middle(g,m,c={}) {
  const h=group(g,'Armored compartment');
  core(h,m,'Aft shell',M,[-313,-72,-66]);
  core(h,m,'Rack bay',M,[216,392,406],146);
  const crown=group(h,'Compartment roof'),hit=torn(c,'crown',0);
  roofs(crown,m.skin,M,[-72,150],{depth:11});
  roofs(crown,m.skin,M,[150,392],{depth:11,holes:hit.holes});
  hit.dress(h,m);
  const slope=(x,z)=>[x,along(M.roof,z)[1],z],tall=sides.map(s=>[slope(s*32,-268),slope(s*150,-268),slope(s*150,-128),slope(s*32,-128)]);
  if(c.condition==='wreck') {
    // The fire below burst the long plate over the engine bay.
    const at=(x,z)=>slope(x,z).map(v=>v*walkerMeters);
    bareRibs(h,m,[at(-212,-80),at(-212,-308),at(212,-308),at(212,-80)],8);
  } else {
    const [stern]=roofs(h,m.skin,M,[-315,-72],{holes:tall});
    for(const w of tall)grille(h,m,stern,w,9);
  }
  end(h,m.edge,M,-315,-1);
  for(const s of sides) {
    const w=group(h,'Port armor');w.scale.x=s;
    const back=[0,560,60],p=(y,z)=>wall(M,y,z);
    strake(w,m.skin,M,-315,-72,'roof','fold');
    strake(w,m.skin,M,-72,150,'roof','fold');
    strake(w,m.skin,M,150,392,'roof','fold');
    // Heavy lower strake, one plate on each side of the door.
    strakeLow(w,m,M,door.z1,640,back);
    strakeLow(w,m,M,-315,door.z0,back);
    // The same falling break behind the door, with a bay cut into it.
    const hatch=cell(M,-262,-198,572,634),bay=cell(M,-146,-72,514,560),hit=torn(c,'aft',s);
    const upper=armor(w,m.skin,[along(M.fold,-112),p(door.top,-112),along(M.sill,-315),along(M.fold,-315)],back,{depth:9,holes:[hatch,...hit.holes]});
    hit.dress(w,m);
    leaf(w,m,upper,hatch);
    const lower=armor(w,m.skin,[p(door.top,-112),p(door.top,door.z0),along(M.sill,door.z0),along(M.sill,-315)],back,{depth:12,holes:[bay]});
    serviceBay(w,m,lower,bay);
    armor(w,m.skin,[along(M.fold,door.z1+6),along(M.fold,-112),p(door.top,-112),p(door.top,door.z1+6)],back,{depth:11});
    armor(w,m.skin,[p(578,door.z1),p(578,404),along(M.sill,404),along(M.sill,door.z1)],back,{depth:11});
    armor(w,m.edge,[along(M.fold,door.z1+6),along(M.fold,404),p(722,404),p(722,door.z1+6)],back,{depth:11,seam:1});
    for(const y of [578,722])box(w,m.under,[226,y,309],[24,10,190],2);
    for(const z of [224,394])box(w,m.under,[226,650,z],[24,150,10],2);
    // Dark skin behind the seams of the bay and deep posts around the door.
    box(w,m.under,[224,662,75],[4,144,274]);
    for(const z of [door.z0+1,door.z1-1]) {
      box(w,m.under,[229,496,z],[34,190,10],2);
      box(w,m.edge,[249,496,z],[9,192,14],2);
    }
    box(w,m.under,[228,589,67],[34,9,246],2);
    box(w,m.edge,[247,595,67],[13,14,258],2.4);
  }
  return h;
}

export function reverse(g,m,c={}) {
  const h=group(g,'Reverse cabin');
  core(h,m,'Stern shell',S,[-518,-700,-842]);
  roofs(h,m.skin,S,[-842,-600,-516],{depth:11});
  end(h,m.edge,S,-516,1);
  for(const s of sides) {
    const w=group(h,'Stern plate');w.scale.x=s;
    strake(w,m.skin,S,-848,-516,'roof','fold');
    const bay=cell(S,-690,-636,514,566),back=[0,560,-608],hit=torn(c,'stern',s);
    armor(w,m.skin,[along(S.fold,-516),along(S.fold,-700),along(S.sill,-516)],back,{depth:9,holes:hit.holes});
    hit.dress(w,m);
    const lower=armor(w,m.skin,[along(S.fold,-700),along(S.sill,-700),along(S.sill,-516)],back,{depth:12,holes:[bay]});
    leaf(w,m,lower,bay);
    strake(w,m.skin,S,-862,-700,'fold','sill',{depth:11});
    strakeLow(w,m,S,-862,-516,back);
    sight(w,m,strip(S,-846,-724,[62,100],[62,100]),7);
  }
  const at=k=>S[k].at(-1),rear=group(h,'Stern plate');
  armor(rear,m.skin,[at('sill'),at('hem'),flip(at('hem')),flip(at('sill'))],[0,500,-700],{depth:12});
  armor(rear,m.skin,[at('roof'),at('fold'),at('sill'),flip(at('sill')),flip(at('fold')),flip(at('roof'))],[0,560,-700],{depth:9});
  sight(rear,m,outlineOf([[196,654,-851],[210,606,-859],[-210,606,-859],[-196,654,-851]],[0,600,-700]),9);
  brow(rear,m,683,-850,408,58,-.12);
  return h;
}

// The hull overhangs the keel on a dark, ribbed shelf.
export function shelf(g,m) {
  const h=group(g,'Hull shelf');
  const loop=(x,z)=>[[x,401,z],[166,370,z],[-166,370,z],[-x,401,z]];
  facets(h,m.under,[loop(201,-862),loop(222,-700),loop(222,640),loop(179,852)]);
  for(const s of sides)for(let i=0;i<14;i++) {
    const z=-800+i*106;
    bar(h,m.keel,[s*160,356,z],[s*214,394,z],11,15,2);
  }
  return h;
}

// Socket for the ball gun above each door.
export function sponson(g,m) {
  const h=group(g,'Gun socket',[240,672,-14],[0,0,-Math.PI/2]);
  turned(h,m.edge,[[88,0],[88,18],[80,28],[66,28],[62,20],[62,8],[.1,8]],44);
  return h;
}

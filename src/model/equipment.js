import {Matrix4} from 'three';
import {sidearm} from './rifle.js';
import {airLines} from './dive.js';
import {sandPanels} from './desert.js';
import {thermalCoat} from './thermal.js';
import {marineCoat} from './marineKit.js';
import {rainCape} from './rainGear.js';
import {pilotSupport} from './pilot.js';
import {pauldron} from './pauldrons.js';
import {fieldPack} from './packs.js';
import {medallion} from './rescueGear.js';
import {toolBelt,workVest} from './deckCrew.js';
import {katarnAttachments} from './commandoKit.js';
import {group,loft,box,panel,patch,cylinder,ring,tube,surface,sides,tau,insetScrew,bell,clamp,mix,signedPow,through,V} from './geometry.js';

// The kama hangs from the belt and flares over the splayed thighs.
// Cut and piping follow the same parameterized cloth surface.
function kama(g,m,{waist:style,shoulder,helmet,body}) {
  if(style==='sand')return sandPanels(g,m);
  if(body==='cold'&&style==='snow')return thermalCoat(g,m);
  if(body==='marine'&&style==='marine')return marineCoat(g,m);
  const field=style==='canvas', insulated=style==='snow', marine=style==='marine';
  const long=style==='long', guard=style==='patrol', support=style==='support';
  const arc=body==='arc'&&style==='split';
  const assault=style==='assault',tight=shoulder==='null'||helmet==='arcGunner';
  const para=field&&helmet==='air';
  const mat=assault?m.lining:para?m.duck:field?m.canvas:insulated||guard||arc?m.insulated:marine||tight?m.lining:m.duck;
  const trim=assault?m.graphite:field||long||arc||support?m.lining:insulated||guard?m.edging:marine?m.graphite:m.stripe;
  const split=['split','patrol','long','marine','canvas','support'].includes(style);
  const cloth=group(g,'Kama');
  function point(a,t,lift=0) {
    const s=Math.sin(a),c=Math.cos(a),x=Math.abs(s);
    const flare=Math.min(1,Math.pow(t,.58)*1.26);
    const pleats=t*(Math.sin(a*19+t*.7)*2.1+Math.sin(a*9+t)*2.9)+1.3*Math.sin(a*5);
    const ease=arc?Math.sin(t*Math.PI):0;
    const rx=support?109+34*(1-Math.exp(-20*t))+lift+pleats:para?109+42*(1-Math.exp(-19*t))+lift+pleats:arc?111+38*(1-Math.exp(-14*t))+6*ease+lift+pleats:
      long?111+44*(1-Math.exp(-24*t))+12*t+pleats+lift:106+54*flare+pleats+lift;
    // The plain drape stands off the seat plates, which turn out behind it in
    // a stride or a crouch.
    const seat=style==='kama'?28*clamp(-c*1.5)*Math.sin(Math.PI*clamp(t*1.25+.12)):0;
    const rz=89+(arc?26:20)*flare+pleats+lift+6*ease+seat;
    const hem=split?clamp(1-x*6)*(tight?55:32)*clamp(-c):0;
    const cut=long?284:support?126:assault?113:para?144:field?48:insulated?-15:tight?41:arc?42:15;
    return [rx*signedPow(s,.8),634-t*(265+cut-hem+7*Math.sin(a*2)-13*c),rz*signedPow(c,.66)+10*flare];
  }
  for(const s of sides) {
    const half=group(cloth,'Side panel'); half.scale.x=s;
    const coord=(u,t,offset=0)=>{
      if(assault) {
        const angle=mix(.88+.26*t,Math.PI,u);
        const [x,y,z]=point(angle,t,offset);
        return [x*(1-.13*t),y+13*t*u,z+7*t*(1-u)];
      }
      if(support) {
        const notch=.122*clamp((t-.571)/.429);
        return point(mix(1.058+.336*t,Math.PI-notch,u),t,offset);
      }
      const from=para?.814+.52*t:arc?.106+.114*t:long?1.02+.31*t:(guard?.385:field?.62:insulated?.55:.61)+(guard?.24:.48+.07*+field)*t+.032*Math.sin(t*Math.PI);
      const notch=para?.11*clamp((t-.67)/.33):long?.075*clamp((t-.24)/.76):arc?.046*clamp((t-.45)/.55)**2:tight?.085*clamp((t-.8)*5):.034*t;
      return point(mix(from,Math.PI-(split?notch:0),u),t,offset);
    };
    surface(half,mat,42,18,(u,v)=>coord(u,1-v));
    for(const u of [0,1]) {
      if(u===1&&!split) continue;
      surface(half,trim,2,18,(i,v)=>coord(Math.abs(u-i*(tight||arc?.033:.018)),1-v,1.5));
    }
    surface(half,trim,42,2,(u,v)=>coord(u,1-v*.026,1.55));
    if(assault) {
      const strap=group(half,'Hip webbing');
      const end=coord(0,.22,3);
      const run=[[0,581,102],[16,578,106],[39,564,105],[72,548,109],end];
      patch(strap,m.lining,run.map(([x,y,z])=>[[x,y-6,z],[x,y+6,z]]),.43,6);
      const holder=group(half,'Assault clasp',[12,580,104],[0,.15,-.29]);
      box(holder,m.stock,[0,0,0],[21,18,6],1.63);
      box(holder,m.edging,[0,0,3],[16,13,3],1.22);
      box(holder,m.gun,[0,0,4.51],[13,8,1.2],.98);
      if(s===1)box(strap,m.lining,[0,599,92],[29,43,7],1.5,[-.35,0,0]);
    } else if(arc) {
      // Webbing ties the front panels to the belt and crosses behind.
      const strap=(u,v,d)=>{
        const a=u*3.87-.06;
        const t=.30-.185*Math.exp(-5*a)-.25*clamp((a-2.48)/1.33)**2;
        const p=point(a,t+(v-.5)*.067,4+d);
        if(a<.08)p[2]+=6*clamp((.11-a)/.15);
        return p;
      };
      surface(half,m.lining,88,5,(u,v)=>strap(u,v,1));
      for(const edge of [0,1])surface(half,m.lining,88,2,(u,v)=>strap(u,edge,-3+4*v));
      const boxUnit=group(half,'ARC drop case',[91,516,119],[-.03,.18,.097]);
      box(boxUnit,m.lining,[0,0,0],[56,93,40],5);
      box(boxUnit,m.graphite,[0,22,12],[57,53,21],3.2);
      box(boxUnit,m.stock,[0,-22,20],[51,37,8],2);
      box(boxUnit,m.gun,[0,22,23],[28,26,5],1.43);
      box(boxUnit,m.aqua,[0,25,26],[13,4,2],.74);
      box(boxUnit,m.alloy,[0,16,26],[17,4,2],.68);
    } else if(!insulated&&!guard) {
      // Canvas braces meet under the codpiece and carry the outer drape.
      const back=coord(0,long?.17:para?.22:.29);
      const route=[[-.08,491,68],[26,500,83],[68,525,103],[95,535,104],back];
      const brace=field&&!para?m.insulated:m.lining;
      patch(half,brace,route.map(([x,y,z])=>[[x,y-7,z],[x,y+8,z+1]]),.58,5,true);
      const fitting=group(half,'Kama buckle',[78,529,106],[0,.09,.36]);
      box(fitting,m.alloy,[0,0,0],[13,19,3],1.25);
      box(fitting,brace,[0,0,1.7],[8,14,1.8],.58);
      box(fitting,m.graphite,[0,0,2.6],[1.5,16,1],.32);
      if(long) {
        for(const t of [.72,.81,.89]) {
          const start=coord(0,t);
          const end=coord(.48,t);
          const route=[start,[129,start[1],78],[76,start[1],85],[44,start[1],55],
            [43,start[1],-16],[85,end[1],-62],end];
          patch(half,m.lining,route.map(([x,y,z])=>[[x,y-8,z],[x,y+9,z]]),.86,7).name='Calf strap';
        }
      }
    }
  }
}

function shoulderGear(root,m,style,body,bag) {
  const g=group(root,'Shoulder mantle');
  if(style==='poncho'||style==='mud')return rainCape(g,m,style==='mud');
  pauldron(g,m,style,body,bag);
}

function bandolier(g,m,reverse=false) {
  const strap=group(g,'Cross-body harness');
  strap.scale.x=reverse?-1:1;
  patch(strap,m.duck,[
    [[74,644,80],[98,660,77]], [[34,711,99],[59,723,91]],
    [[-14,769,110],[11,783,110]],[[-53,837,111],[-30,851,117]],
    [[-83,891,72],[-62,902,78]],[[-92,933,13],[-64,943,12]],
    [[-90,916,-56],[-65,931,-60]],[[-51,870,-121],[-27,874,-129]],
    [[16,751,-117],[38,764,-115]],[[77,635,-61],[95,650,-57]]
  ],.73,6);
  const buckle=group(strap,'Harness buckle',[-37,846,125],[-.22,-.24,.54]);
  box(buckle,m.graphite,[0,0,0],[33,29,8],3);
  box(buckle,m.stripe,[0,0,5],[24,5,2],.65);
}

function jumpBag(g,m) {
  const bag=group(g,'Paratrooper satchel',[168,504,21],[.015,.2,-.036]);
  const folds=[[-109,33,59],[-104,45,68],[-88,48,72],[-39,46,75],[8,48,71],[53,45,70],
    [64,47,73],[86,45,71],[94,39,66],[99,33,60]];
  loft(bag,m.duck,folds.map(([y,x,z])=>[y,x,z,0,0,.55]),([x,y,z],{a,j})=>{
    const f=Math.cos(7*a+.7*j)+1.61*Math.sin(11*a-j*.76);
    return [x+Math.sin(a)*f,y+2.5*Math.cos(3*a+.57*j),z+Math.cos(a)*f];
  },62);
  // The padded flap rolls over the outboard edge.
  const lid=[[19,51],[45,52],[85,50],[97,44],[105,21],[107,-16],[98,-40],[81,-44]];
  const flap=(u,v)=>{
    const [y,x]=through(lid,v,.88);
    const z=2*u-1;
    return [x*(1-.065*z**6)+Math.sin(12*z+v),y+4*Math.abs(z),z*70];
  };
  surface(bag,m.fabric,40,24,flap);
  tube(bag,m.duck,Array.from({length:31},(_,i)=>flap(i/30,0)),2.41);
  for(const s of sides) {
    box(bag,m.lining,[50,-10,s*41],[6,163,13],2.1);
    box(bag,m.gasket,[55,9,s*41],[8,33,21],2.5);
    box(bag,m.gun,[60,8,s*41],[3,18,15],1.6);
    const loop=group(bag,'Sling loop',[18,57,s*72]);
    box(loop,m.lining,[0,0,0],[29,79,7],2.1);
    box(loop,m.alloy,[0,36,0],[32,17,6],2.2);
    box(loop,m.gun,[0,36,s*3],[24,8,3],.83);
    tube(bag,m.duck,[[36,90,s*72],[41,17,s*71],[40,-76,s*70],[32,-99,s*65]],1.6);
  }
  const caseUnit=group(g,'Reserve case',[-146,527,39],[.04,-1.25,-.23]);
  box(caseUnit,m.lining,[0,21,-10],[31,128,8],1.1);
  box(caseUnit,m.duck,[0,0,4],[51,89,32],4.2);
  box(caseUnit,m.gasket,[0,28,20],[50,29,6],2.4);
  insetScrew(caseUnit,m,[0,16,23],'z',2.51);
}

function pistolHolder(g,m,s,guard) {
  const side=group(g,'Holster');side.scale.x=s;
  const holster=group(side,'Hip mount',[149,522,61],[.075,.37,.14]);
  box(holster,m.duck,[-10,57,-5],[19,69,24],3,[0,0,.19]);
  panel(holster,m.gun,[[-28,41],[26,41],[21,-54],[10,-64],[-20,-60]],33,2,[0,0,0],[0,Math.PI/2,0]);
  box(holster,m.edging,[16,-4,0],[9,80,42],2.5);
  box(holster,guard?m.shell:m.stripe,[21,1,0],[3,62,15],1);
  box(holster,m.graphite,[0,41,6],[25,29,33],2);
  box(holster,m.gasket,[0,56,22],[20,26,46],3,[-.42,0,0]);
}

// An open holster outside the kama. The pistol stands muzzle down with the
// grip behind it. Without one the dark throat shows.
function sidearmHolster(g,m,s,loaded) {
  const side=group(g,'Holster');side.scale.x=s;
  const h=group(side,'Hip mount',[182,492,-12],[.06,.12,.07]);
  // Hanger from the belt and the wide plate against the cloth.
  panel(h,m.duck,[[-19,-20],[19,-20],[16,70],[11,134],[-11,134],[-16,70]],6,1.6,[-20,0,13],[0,Math.PI/2,0]);
  for(const y of [42,82])box(h,m.gun,[-16,y,13],[4,10,26],1.2);
  panel(h,m.gun,[[-36,22],[36,22],[33,-58],[24,-70],[-24,-70],[-33,-58]],6,1.6,[-17,0,13],[0,Math.PI/2,0]);
  // White outer shell with its own rim, lower than the back plate.
  const outline=[[-34,6],[-14,14],[34,14],[31,-58],[22,-68],[-22,-68],[-31,-58]];
  panel(h,m.armor,outline,7,2.4,[19,0,13],[0,Math.PI/2,0]);
  panel(h,m.edging,[[-22,-12],[22,-12],[19,-50],[-19,-50]],3,1.1,[23.4,0,13],[0,Math.PI/2,0]);
  for(const [y,z] of [[0,-14],[4,40],[-56,-9],[-56,35]])cylinder(h,m.graphite,[23,y,z],2.6,1.8,'x',2.2,8);
  for(const z of [-19,45])box(h,m.stock,[1,-24,z],[33,74,6],1.8);
  box(h,m.stock,[1,-65,13],[32,9,48],2.4);
  box(h,m.recess,[1,-33,13],[30,54,56],1);
  // Retaining strap, buttoned on the shell.
  tube(h,m.duck,loaded?[[-14,20,30],[-4,32,32],[12,30,32],[22,8,31]]:[[-14,20,30],[-22,34,34],[-24,46,40]],4,false,8).userData.relief=null;
  cylinder(h,m.alloy,[23.6,3,31],4.6,3,'x',4,14);
  // The leg strap closes under the cloth.
  box(h,m.duck,[-22,-44,13],[7,14,74],2);
  if(!loaded)return;
  const gun=group(h,'Holstered sidearm',[1,30,0]);
  gun.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(V(0,-1,0),V(0,0,1),V(-1,0,0)));
  sidearm(gun,m);
}

export function equipment(root,m,config,head) {
  const {waist,pack,shoulder,extras}=config;
  const add=key=>extras.includes(key);
  const g=group(root,'Equipment');
  if(waist!=='none') kama(g,m,config);
  if(shoulder!=='none') shoulderGear(g,m,shoulder,config.body,add('bag'));
  if(config.helmet==='scuba')airLines(g,head,m,pack==='scuba');
  if(pack!=='none') fieldPack(g,m,pack,config);
  katarnAttachments(root,m,extras);
  if(add('strap')) {
    if(config.body==='flight') {
      const harness=group(g,'Flight webbing');
      for(const s of sides) {
        const half=group(harness,'Vest strap');half.scale.x=s;
        const path=[[51,707,102],[45,778,118],[62,827,106],[93,899,63],[105,936,0],
          [86,900,-69],[48,842,-116],[23,793,-122],[8,727,-106]];
        patch(half,m.lining,path.map(([x,y,z])=>[[x-10,y,z],[x+10,y,z]]),.6,6);
        for(const d of sides)tube(half,m.gasket,path.map(([x,y,z])=>[x+d*9,y,z]),1.5);
        const ring=group(half,'Webbing adjuster',[79,865,86],[.53,.45,-.38]);
        box(ring,m.metal,[0,0,0],[27,24,6],1.56);
        box(ring,m.lining,[0,0,3],[20,17,3],1.13);
        box(ring,m.gun,[0,0,6],[22,3,3],.7);
      }
    } else bandolier(g,m);
  }
  // Open and closed holsters share a place on the thigh. The open pair wins.
  if(add('holsters')&&!add('sidearms')) for(const s of sides) pistolHolder(g,m,s,waist==='patrol');
  if(add('sidearms')) for(const s of sides) sidearmHolster(g,m,s,config.sidearms!=='drawn');
  if(add('workVest')||add('lightVest'))workVest(g,m,add('lightVest'));
  if(add('toolBelt'))toolBelt(g,m,add('lightVest'));
  if(add('fieldCases')) {
    for(const s of sides) {
      const support=group(g,'Field belt case',[142*s,541,15],[.069,s*.17,s*.19]);
      box(support,m.lining,[-8*s,41,0],[17,57,31],2.1,[0,0,.21*s]);
      box(support,m.inlay,[0,0,0],[23,77,51],2.1);
      box(support,m.armor,[s*3,7,0],[23,60,49],2.2);
      box(support,m.edging,[s*4,-28,0],[21,13,48],1.71);
      box(support,m.gasket,[s*4,-35,0],[19,8,41],1.1);
      box(support,m.stock,[12*s,28,0],[6,10,22],.94);
    }
    const bicep=root.getObjectByName('Right arm').getObjectByName('Upper arm');
    const band=group(bicep,'Range band',[0,42,0]);
    loft(band,m.lining,[[-12,47,50],[-10,49,51],[9,49,51],[12,47,50]]);
    for(const a of [-.39,-1.22,-2.05]) {
      const caseMount=group(band,'Arm case',[0,0,0],[0,a,0]);
      box(caseMount,m.inlay,[0,0,48],[33,34,13],1.28);
      box(caseMount,m.shell,[0,1,56],[31,28,6],1.07);
      box(caseMount,m.edging,[0,10,59],[28,6,3],.82);
    }
  }
  if(add('bag'))jumpBag(g,m);
  if(add('pair')) {
    const alpha=shoulder==='alpha';
    const p=group(g,'Two-cell belt',alpha?[-71,808,118]:[-69,864,108],[-.16,-.42,alpha?-1.06:.17]);
    for(const s of sides) {
      const bag=group(p,'Magazine case',[s*13,0,0]);
      box(bag,m.lining,[0,0,0],[25,90,21],2.33);
      panel(bag,m.graphite,[[-11,44],[11,44],[11,23],[6,18],[-7,18],[-11,22]],3,1.03,[0,0,11]);
      tube(bag,m.gasket,[[-10,-39,10.6],[-10,-41,10.6],[10,-41,10.6],[10,-39,10.6]],.71);
    }
  }
  if(add('pouches')) {
    const pouch=group(g,'Ammunition webbing',[-46,866,133],[-.24,-.3,-.05]);
    for(let j=-1;j<=1;j++) {
      box(pouch,m.lining,[j*21,0,-Math.abs(j)*2],[20,63,28],2.3);
      box(pouch,m.duck,[j*21,17,12],[19,19,9],2.2);
      insetScrew(pouch,m,[j*21,12,17],'z',1.7);
    }
  }
  if(add('beacon')&&config.optic==='visor') {
    const guard=root.getObjectByName('Left arm').getObjectByName('Pauldron');
    const later=config.helmet==='p2';
    const aerial=group(guard,'Shoulder antenna',[118,914,21],[.07,-.06,later?-.226:-.552]);
    if(!later)aerial.scale.set(.8,.451,.8);
    box(aerial,m.stripe,[0,8,0],[23,49,26],3.71);
    box(aerial,m.edging,[0,11,11],[19,47,12],2.31);
    box(aerial,m.gun,[0,13,17],[11,42,2.7],1.15);
    cylinder(aerial,m.gun,[0,31,18],3.45,13);
    for(const y of [2,12,22])box(aerial,m.alloy,[0,y,18],[4.85,8,3],.52);
    cylinder(aerial,m.moulding,[0,37,0],5.29,15);
    cylinder(aerial,m.alloy,[0,72,0],1.95,later?76:66);
    cylinder(aerial,m.gun,[0,later?109:104,0],2.29,5);
    if(later) {
      const tab=group(root.getObjectByName('Body armor'),'Chest transponder',[47,860,100],[-.32,.41,.071]);
      box(tab,m.edging,[0,0,0],[49,26,8],1.61);
      box(tab,m.moulding,[0,-7,4],[44,8,5],1.28);
      box(tab,m.graphite,[0,-8,7],[39,3.81,2],.55);
      for(let j=0;j<4;j++)box(tab,j===1?m.red:m.indigo,[11*j-16,5,4],[8.84,9,4],.92);
    }
  } else if(add('beacon')) {
    const comm=group(g,'Shoulder antenna',[129,925,14],[0,0,-.36]);
    const guard=waist==='patrol';
    if(guard) {
      comm.scale.setScalar(.83);
      comm.position.set(134,919,-22);
      comm.rotation.z=-.69;
    }
    box(comm,guard?m.moulding:m.stripe,[0,0,0],[22,16,24],2.7);
    cylinder(comm,m.graphite,[0,14,0],5,18);
    cylinder(comm,m.alloy,[0,49,0],2.4,64);
    cylinder(comm,m.gun,[0,81,0],3.75,10);
  }
  if(add('band')) {
    const bicep=root.getObjectByName('Left arm').getObjectByName('Upper arm');
    for(const y of [34,58,79])loft(bicep,m.lining,[[y-4,47,49],[y-3,49,51],[y+3,49,51],[y+4,47,49]],null,44);
    const clips=group(g,'Airborne shoulder band',[149,919,12],[0,0,-.72]);
    for(let j=-5;j<=5;j++) {
      const cell=group(clips,'Cartridge',[0,2-j*j*.93,j*10.6],[-.168*j,0,0]);
      box(cell,m.lining,[0,-5,0],[40,7,11],.75);
      cylinder(cell,m.gun,[0,0,0],5.1,54,'x',5.1,16);
      for(const s of sides){
        cylinder(cell,m.alloy,[s*27,0,0],4.8,1.9,'x',4.8,16);
        cylinder(cell,m.graphite,[s*28,0,0],3.6,1.2,'x',3.6,16);
      }
      for(let i=-2;i<=2;i++) cylinder(cell,m.stock,[i*10,0,0],5.28,1.4,'x',5.28,16);
    }
  }
  if(add('canisters')) {
    const rounds=group(g,'Shoulder rounds',[151,920,12],[0,0,-.729]);
    for(let j=-5;j<=5;j++) {
      const cell=group(rounds,'Shoulder cell',[0,2-.94*j*j,j*10.65],[-.165*j,0,0]);
      box(cell,m.lining,[0,-4.7,0],[41,7.2,11],.82);
      cylinder(cell,m.gun,[0,0,0],5.18,54,'x',5.18,14);
      for(const s of sides) {
        cylinder(cell,m.metal,[s*26.6,0,0],5.05,3.1,'x',5.05,14);
        cylinder(cell,m.alloy,[s*28.7,0,0],3,1.3,'x',3,12);
      }
    }
  }
  if(add('insignia')) {
    const bell=root.getObjectByName('Left arm').getObjectByName('Pauldron');
    const emblem=group(bell,'Medical insignia',[152,878,38.5],[-.48,.652,0]);
    cylinder(emblem,m.edging,[0,0,-1.5],17.7,7.7,'z');
    medallion(emblem,m,[0,0,3],16);
  }
  if(add('hoses')) pilotSupport(g,m,config.helmet,head);
}

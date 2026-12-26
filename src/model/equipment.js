import {pilotSupport} from './pilot.js';
import {pauldron} from './pauldrons.js';
import {fieldPack} from './packs.js';
import {katarnAttachments} from './commandoKit.js';
import {group,loft,box,panel,patch,cylinder,ring,tube,surface,sides,tau,insetScrew,bell,clamp,mix,signedPow,through} from './geometry.js';

// The kama hangs from the belt and flares over the splayed thighs.
// Cut and piping follow the same parameterized cloth surface.
function kama(g,m,{waist:style,shoulder,helmet,body}) {
  const field=style==='canvas', insulated=style==='snow', marine=style==='marine';
  const long=style==='long', guard=style==='patrol';
  const arc=body==='arc'&&style==='split';
  const tight=shoulder==='null'||helmet==='arcGunner';
  const para=field&&helmet==='air';
  const mat=para?m.duck:field?m.canvas:insulated||guard||arc?m.insulated:marine||tight?m.lining:m.duck;
  const trim=field||long||arc?m.lining:insulated||guard?m.edging:marine?m.graphite:m.stripe;
  const split=['split','patrol','long','marine','canvas'].includes(style);
  const cloth=group(g,'Kama');
  function point(a,t,lift=0) {
    const s=Math.sin(a),c=Math.cos(a),x=Math.abs(s);
    const flare=Math.min(1,Math.pow(t,.58)*1.26);
    const pleats=t*(Math.sin(a*19+t*.7)*2.1+Math.sin(a*9+t)*2.9)+1.3*Math.sin(a*5);
    const ease=arc?Math.sin(t*Math.PI):0;
    const rx=para?109+42*(1-Math.exp(-19*t))+lift+pleats:arc?111+38*(1-Math.exp(-14*t))+6*ease+lift+pleats:
      long?111+44*(1-Math.exp(-24*t))+12*t+pleats+lift:106+54*flare+pleats+lift;
    const rz=89+(arc?26:20)*flare+pleats+lift+6*ease;
    const hem=split?clamp(1-x*6)*(tight?55:32)*clamp(-c):0;
    const cut=long?284:para?144:field?48:insulated?-15:tight?41:arc?42:15;
    return [rx*signedPow(s,.8),634-t*(265+cut-hem+7*Math.sin(a*2)-13*c),rz*signedPow(c,.66)+10*flare];
  }
  for(const s of sides) {
    const half=group(cloth,'Side panel'); half.scale.x=s;
    const coord=(u,t,offset=0)=>{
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
    if(arc) {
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
      patch(half,brace,route.map(([x,y,z])=>[[x,y-7,z],[x,y+8,z+1]]),.58,5);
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
          patch(half,m.lining,route.map(([x,y,z])=>[[x,y-8,z],[x,y+9,z]]),.86,7);
        }
      }
    }
  }
}

function shoulderGear(root,m,style,body,bag) {
  const g=group(root,'Shoulder mantle');
  if(style==='poncho'||style==='mud') {
    const short=style==='mud';
    const mat=short?m.fabric:m.duck;
    const curves=[
      [941,58,58],[934,102,71],[916,149,97],[880,182,123],[824,200,135],[763,210,132],
      [685,214,133],[606,217,135],[523,224,144],[447,232,153],[371,241,162]
    ];
    const mantle=(a,t,heave=0)=>{
      const c=Math.cos(a),s=Math.sin(a),side=Math.abs(s);
      const peak=short?450+Math.pow(side,.92)*305:365+36*s+23*side;
      const [h,rx,rz]=through(curves,t,.9);
      const drop=941-h;
      const wave=clamp(drop/190)*((5.6+3.4*t)*Math.sin(13*a-1.77*t)+5.7*Math.cos(19*a+t)+2*Math.cos(30*a-t));
      const r=heave+wave*(.48+side*.52);
      const adjusted=mix(h,peak,t**2);
      return [signedPow(s,.811)*(rx+r),adjusted+4.5*Math.sin(5*a+2*t)*t,
        signedPow(c,.74)*(rz+r+10*clamp(-c))];
    };
    surface(g,mat,136,48,(u,v)=>mantle(u*tau,v),{wrap:true});
    surface(g,short?m.lining:m.canvas,136,3,(u,v)=>mantle(u*tau,1-.009*v,1.14),{wrap:true});
    const hood=[
      [[-67,938,-8],[-66,938,-52],[-45,935,-77],[0,940,-83],[45,931,-74],[67,936,-52],[69,938,-10]],
      [[-77,918,-41],[-71,909,-84],[-49,909,-98],[0,911,-99],[54,909,-96],[71,909,-82],[80,918,-43]],
      [[-74,898,-76],[-66,865,-118],[-44,849,-136],[0,848,-142],[46,852,-137],[69,869,-113],[76,898,-73]],
      [[-72,896,-76],[-61,857,-116],[-33,823,-134],[0,814,-144],[38,825,-137],[61,858,-119],[75,894,-74]]
    ];
    patch(g,mat,hood,.93,8);
    tube(g,mat,hood.at(-1),3.14);
    tube(g,m.lining,hood.map(r=>r[3]),1.52);
    for(let i=0;i<3;i++)tube(g,mat,Array.from({length:43},(_,j)=>mantle(j/42*tau,.026+i*.026,.5)),3.29);
    return;
  }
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

export function equipment(root,m,config) {
  const {waist,pack,shoulder,extras}=config;
  const add=key=>extras.includes(key);
  const g=group(root,'Equipment');
  if(waist!=='none') kama(g,m,config);
  if(shoulder!=='none') shoulderGear(g,m,shoulder,config.body,add('bag'));
  if(pack!=='none') fieldPack(g,m,pack,config);
  katarnAttachments(root,m,extras);
  if(add('strap')) bandolier(g,m);
  if(add('holsters')) for(const s of sides) pistolHolder(g,m,s,waist==='patrol');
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
  if(add('beacon')) {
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
  if(add('canisters')) for(const s of sides) {
    const rounds=group(g,'Shoulder rounds',[s*151,895,29],[-.39,0,-s*.61]);
    for(let j=-3;j<=3;j++) {
      cylinder(rounds,m.gun,[0,6-j*j*.55,j*10],4.7,26);
      cylinder(rounds,m.alloy,[0,18-j*j*.55,j*10],4.82,5);
    }
  }
  if(add('insignia')) {
    const emblem=group(g,'Medical insignia',[152,876,55],[.18,.49,0]);
    cylinder(emblem,m.shell,[0,0,1],18,5,'z');
    for(let j=0;j<4;j++) box(emblem,m.red,[0,0,4],[25,4,2],.65,[0,0,j*Math.PI/4]);
  }
  if(add('hoses')) pilotSupport(g,m,config.helmet);
}

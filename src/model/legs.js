import {scoutBoot,scoutGreave,scoutKnee,scoutThigh} from './scoutArmor.js';
import {group,loft,box,ellipsoid,panel,patch,cylinder,ring,tube,surface,span,sides,bell,clamp,tau} from './geometry.js';
import {form,groove,latch,over,plate,raised,studs,trace} from './plates.js';

export function boot(g,m) {
  // The plan narrows at the arch and heel. The toe lifts off the ground.
  const shape=([x,y,z],{c})=>{
    const toe=clamp((z-66)/52),arch=bell(z-10,25),heel=clamp((2-z)/44);
    return [x*(1-.115*arch-.13*heel+.04*c)-.014*z,y+toe*toe*5+arch*clamp(1-y/12)*3,z];
  };
  const upper=[[14.6,31.6,76.4,35],[16,32.8,77.4,35],[20,33,77,34.6],[25,32.6,73.6,32.6],[30,31.8,67.4,28.8],
    [36,30.8,58.6,22.8],[44,29.6,48.4,14.6],[54,28.6,40,7.8],[65,27.6,34.6,3.4],[75,26,30.8,.8],[82,24.2,28.4,-.4],[82.6,22.6,26.6,-.4]];
  const nu=56,shell=loft(g,m.armor,upper.map(([y,x,d,z])=>[y,x,d,0,z,.78]),shape,nu);
  // Read seams and overlays back from the finished casting, so they sit on it.
  const {position,normal}=shell.geometry.attributes;
  const on=(i,j,offset)=>{
    const u=Math.floor(i),v=Math.min(upper.length-2,Math.floor(j)),fu=i-u,fv=j-v;
    const at=(attr,x,y)=>{
      const k=y*nu+((x%nu)+nu)%nu;
      return [attr.getX(k),attr.getY(k),attr.getZ(k)];
    };
    const mix4=attr=>[0,1,2].map(n=>(at(attr,u,v)[n]*(1-fu)+at(attr,u+1,v)[n]*fu)*(1-fv)+
      (at(attr,u,v+1)[n]*(1-fu)+at(attr,u+1,v+1)[n]*fu)*fv);
    const d=mix4(normal);
    return mix4(position).map((x,n)=>x+d[n]*offset);
  };
  const seam=(points,r=.85)=>tube(g,m.gasket,points,r,false,5,1);
  seam([1.4,2.4,3.4,4.4,5.3].map(j=>on(0,j,.1)));
  seam(Array.from({length:15},(_,i)=>on(i*1.8-12.6,5.3-2.9*(Math.abs(i-7)/7)**2,.1)));
  // Heel counter, wrapped from side to side.
  surface(g,m.edging,24,8,(u,v)=>{
    const lip=Math.min(u,1-u)*16,edge=Math.min(1,lip,v*9,(1-v)*9);
    return on(18.5+19*u,1.5+(6.1-2.2*(2*u-1)**2)*v,.2+1.7*edge);
  });
  // Welt, a rubber forefoot and a separate heel block.
  const base=(y,x,d,z,p=.74)=>[y,x,d,0,z,p];
  loft(g,m.gasket,[base(12.6,32,76.4,35),base(15.4,32,76.4,35)],shape,48);
  loft(g,m.sole,[base(7.6,35,78.6,35),base(8.8,36.4,80,35),base(12.4,36.4,80,35),base(13.6,34,77.8,35)],shape,52);
  for(const [z,d,x] of [[66,47,31.5],[-21.5,20.5,31]])
    loft(g,m.tread,[base(2.2,x-1.6,d-1.6,z),base(3.6,x,d,z),base(8.2,x+.6,d+.4,z)],shape,40);
  // Lugs stay inside the outline of the sole.
  for(const [from,count,middle,reach,half] of [[29,8,66,44,26],[-35,3,-21.5,19,22]])for(let i=0;i<count;i++) {
    const z=from+i*10.4,w=half*Math.sqrt(Math.max(.12,1-((z-middle)/reach)**4));
    const lift=5*clamp((z-66)/52)**2+3*bell(z-10,25)*.8;
    for(const s of sides)box(g,m.tread,[s*(w*.5+1.2),2+lift,z],[w-1.4,4,5.4],.8,[0,s*.2,0]);
  }
  // One broad instep strap with its buckle, over a slim ankle band.
  for (const k of [0,1]) {
    const a=group(g,'Instep buckle',k?[0,52.6,51.2]:[0,44.4,64.4],[.52,0,0]);
    box(a,m.inlay,[0,-1.4,0],k?[23,4,9]:[29,4,13],1);
    box(a,m.armor,[0,.6,0],k?[20,4,8]:[25,4,11.4],1.3);
    if(!k)box(a,m.gasket,[0,2.7,0],[13,1,4.4],.4);
  }
  loft(g,m.edging,[[56.4,29,38.2,0,5.6],[57.4,30.4,39.8,0,5.4],[67.6,29.6,36,0,2.8],[68.8,28.2,34.4,0,2.4]],
    ([x,y,z],{c})=>[x,y+3.4*c,z],48);
  for(const s of sides) {
    cylinder(g,m.edging,[s*29,52,4],11.6,6,'x');
    ring(g,m.inlay,[s*32.2,52,4],8.8,1.1,'x');
    cylinder(g,m.armor,[s*32.6,52,4],7.6,2,'x');
    box(g,m.graphite,[s*33.8,52,4],[1.1,2.4,10],.5,[.51,0,0]);
  }
  loft(g,m.gasket,[[70,22.4,26,0,.6],[84,22,25.8,0,-.6],[98,20.4,23.6,0,-1.4]]);
}

// Measured from profile and front views of the RC-KOA, Marr Velz and Z.Dot
// studies. The shin stays nearly straight. The calf carries the depth and
// peaks at about 70% of the plate before it falls to a slim ankle.
export function greave(g,m,l) {
  const k=l/219;
  const rows=[[-14,26,30,0,1],[6,25.4,29.4,0,.5],[34,26.2,31.2,0,-1.5],[66,29.8,37,0,-6.8],
    [98,35.2,43.8,0,-11.4],[126,38.8,47.6,0,-13],[152,40.4,48,0,-11.4],[176,40.6,46.2,0,-7.6],
    [198,39.8,44,0,-4],[226,38.6,42,0,-2]].map(([y,...r])=>[y*k,...r]);
  const point=form(rows,(a,y,s,c)=>{
    // Two flat planes meet on the shin. A shallow step frames the calf.
    const crest=clamp(1-Math.abs(a>Math.PI?a-2*Math.PI:a)/.62)*clamp((y+6)/26)*7.2;
    const calf=clamp((-c-.3)*2.6)*clamp((y-arch(a)*k)/4)*clamp((186*k-y)/70)*3.4;
    return crest+calf;
  });
  const arch=a=>{
    const t=clamp(Math.abs(a-Math.PI)/1.22);
    return 84+44*(1-Math.sqrt(1-t*t));
  };
  const low=a=>1-5*Math.sin(a)**2+5*Math.cos(a);
  const high=a=>l-4+8*Math.cos(a)-15*clamp(-Math.cos(a))**1.5;
  plate(g,m.armor,point,low,high,{nu:64,nv:24});
  loft(g,m.fabric,[[l-40,31,35,0,-4],[l-22,34,39,0,-3],[l+17,34,38]],null,36);
  groove(g,m,point,t=>{
    const a=Math.PI+(2*t-1)*1.15;
    return [a,(arch(a)-1)*k];
  },22);
  // The two halves close on the flanks, held by a pair of latches.
  for(const s of sides) {
    groove(g,m,point,t=>{
      const a=s*1.52;
      return [a,low(a)+5+(high(a)-low(a)-10)*t];
    },12);
    for(const y of [46,150])latch(g,m,point,s*1.52,y*k,{w:16,h:8.5});
  }
  // Rolled cuff at the ankle, a stiffened collar at the knee, and a long
  // strike plate over the shin crest.
  raised(g,m.armor,point,[-1.38,1.38],[a=>low(a)+4,a=>low(a)+19],{height:1.7,nu:18,nv:3,bevel:.14,cut:.12});
  raised(g,m.armor,point,[-.52,.52],[a=>34*k+7*Math.abs(a),a=>166*k-20*Math.abs(a)],{height:2.1,nu:10,nv:12,bevel:.08,cut:.1});
  groove(g,m,point,t=>[Math.PI+(2*t-1)*1.3,high(Math.PI+(2*t-1)*1.3)-11],14);
  studs(g,m,point,[[-.36,44*k],[.36,44*k],[-.36,146*k],[.36,146*k],[2.05,190*k],[-2.05,190*k],[2.7,16],[-2.7,16]]);
}

export function knee(g,m) {
  ellipsoid(g,m.fabric,[0,0,0],[38,48,42]);
  for(let j=0;j<5;j++) {
    const y=-22+j*11;
    loft(g,m.gasket,[[y-3,38,41],[y,41,43],[y+5,41,43],[y+8,38,41]],null,40);
  }
  // One strap crosses behind the joint and meets the cap on each side.
  loft(g,m.edging,[[-10,39,42],[-9,42.4,46],[9,42.4,46],[10,39,42]],null,48);
  for(const y of [-8,8]) loft(g,m.armor,[[y-2,42,45.5],[y-1,43.4,47],[y+1,43.4,47],[y+2,42,45.5]],null,48);
  for(const x of [-42,42]) {
    box(g,m.armor,[x,0,-1],[6,22,15],1.25);
    for(const y of [-3.2,3.2])box(g,m.inlay,[x*1.07,y,-2],[1.4,2.1,10],.41);
  }
  for(const s of sides) {
    const side=group(g,'Knee shell');
    side.scale.x=s;
    // A tall, narrow cap. It laps the thigh hem and tapers onto the shin,
    // leaving dark seal visible in the wedge on both sides.
    const rows=[
      [[0,-60,45.5],[5,-59,45],[8,-55,43],[11,-50,40],[13,-46,37]],
      [[0,-42,56],[10,-41,55],[17,-37,49],[23,-31,40],[27,-26,31]],
      [[0,-14,63.5],[12,-14,62.5],[24,-11,54],[33,-8,41],[36.5,-6,28]],
      [[0,14,63],[11,14,62],[22,14,54.5],[30,13,42],[33.5,12,29]],
      [[0,50,56],[9,49.4,55.4],[17,46,50.5],[23,42,42],[26,38,32]]
    ];
    patch(side,m.armor,rows,.16,4);
    const rim=[rows[0],rows.map(r=>r.at(-1)),[...rows.at(-1)].reverse()];
    for(const edge of rim)patch(side,m.edging,[edge.map(([x,y,z])=>[x*.9,y*.95,z-10]),edge],.16,4);
  }
  for(const s of sides)for(const [x,y,z] of [[27,20,49],[28.5,-14,48.5]])
    cylinder(g,m.graphite,[s*x,y,z],2.6,3,'z',2.2,8);
  panel(g,m.edging,[[-7,-15],[7,-15],[7.6,36],[5.4,43],[-5.4,43],[-7.6,36]],
    7,1.2,[0,0,0],null,(x,y,z)=>[x,y,z+66.5-.0042*(y-4)**2]);
}

export function thigh(g,m,l) {
  // At 34% of standing height the Battlefront II plate is about 8% of
  // height across. The quadriceps carries forward and outboard above that,
  // then both sides draw in to the knee.
  const rows=[
    [-10,39.4,43,0,-1],[12,40.4,44.2,0,-.5],[34,43,48,0,1.6],[62,47,54,.4,4.4],
    [92,51.4,59,1,6],[122,54.4,62,1.4,5.6],[148,55.4,62.4,1,3],[176,53.6,59.4,0,0],
    [l+8,49.6,54.4,0,-2],[l+44,45,50,0,-3]
  ];
  const hollow=a=>54+66*Math.sqrt(clamp(1-((a-Math.PI)/.98)**2));
  const point=form(rows,(a,y,s,c)=>{
    // A folded seam runs down the outer front. The hamstring is let in.
    const d=a>Math.PI?a-2*Math.PI:a;
    const fold=clamp(d<.52?1-(.52-d)/.44:1-(d-.52)/.15)*5.4*clamp((y+14)/40);
    const inset=Math.abs(a-Math.PI)<.98?clamp((hollow(a)-y)/3.4)*clamp((.98-Math.abs(a-Math.PI))*14)*3.6:0;
    return fold-inset;
  });
  const low=a=>8-13*Math.cos(a)+5*Math.sin(a)**2;
  const high=a=>{
    const s=Math.sin(a),c=Math.cos(a);
    return l-56+88*clamp((s+.87)/1.13)-21*Math.max(0,s-.22)+9*c;
  };
  plate(g,m.armor,point,low,high,{nu:84,nv:26});
  groove(g,m,point,t=>{
    const a=Math.PI+(2*t-1)*.97;
    return [a,Math.max(low(a)+3,hollow(a)+1)];
  },30);
  // Outer guard, fixed at its corners, and the joint of the front half.
  const top=a=>Math.min(l-30,high(a)-24);
  raised(g,m.armor,point,[.74,2.02],[46,top],{height:2.3,nu:14,nv:12,bevel:.07,cut:.12});
  // An inner step on the guard, scribed on its own raised face.
  const guard=(a,y,d)=>point(a,y,d+2.35);
  for(const [a,b] of [[.92,1.84],[1.84,.92]])groove(g,m,guard,t=>[a+(b-a)*t,a<b?70:top(a+(b-a)*t)-24],8);
  for(const a of [.92,1.84])groove(g,m,guard,t=>[a,70+(top(a)-94)*t],8);
  studs(g,m,point,[[.88,58],[1.88,58],[.88,l-46],[1.88,l-46],[-.62,40],[-.62,96],[2.62,28],[-2.62,28]],2.5);
  groove(g,m,point,t=>[-.5,low(-.5)+15+(high(-.5)-low(-.5)-32)*t],10);
  groove(g,m,point,t=>{
    const a=-1.9+3.5*t;
    return [a,high(a)-9];
  },22);
  latch(g,m,point,2.3,l*.42,{w:15,h:9});
  // A raised hem bead closes the lower edge above the seal.
  trace(g,m.edging,point,t=>[t*tau,low(t*tau)+8.5],1.5,0,56);
  loft(g,m.fabric,[[-14,33,36],[16,35,38],[40,35,38]],null,36);
  // Flexible connection to the hip, visible above the angled cut.
  loft(g,m.fabric,[[104,42,46],[156,46,51],[182,46,51],[218,42,47],[245,35,40]],null,48);
}

export function legs(root,m,body,bindPose=null) {
  const scout=body==='scout';
  for(const s of sides) {
    const leg=group(root,s<0?'Right leg':'Left leg');
    leg.scale.x=s;
    const legFit=bindPose?.leg(s);
    const x=legFit?legFit.foot.x:s===1?106:101,z=legFit?legFit.foot.z:s===1?13:-19;
    const foot=group(leg,'Boot',[x,0,z],[0,legFit?.11:s===1?.35:.31,0]);
    (scout?scoutBoot:boot)(foot,m);
    const kx=legFit?legFit.knee.x:s===1?88:84,kz=legFit?legFit.knee.z:s===1?32:12;
    const ky=legFit?.knee.y??329;
    const [shin,sl]=span(leg,'Greave',[x-1,86,z],[kx,ky-24,kz],[legFit?.1:.274,0,1]);
    (scout?scoutGreave:greave)(shin,m,sl);
    const kneecap=group(leg,'Knee',[kx,ky,kz],[.04,legFit?.1:s===1?.29:.26,0]);
    (scout?scoutKnee:knee)(kneecap,m);
    const [upper,ul]=span(leg,'Thigh',[kx-1,ky+24,kz-3],legFit?[69,547,14]:[76,546,s*4],[legFit?.095:.25,0,1]);
    (scout?scoutThigh:thigh)(upper,m,ul);
  }
}

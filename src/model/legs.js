import {scoutBoot,scoutGreave,scoutKnee,scoutThigh} from './scoutArmor.js';
import {group,loft,box,ellipsoid,panel,patch,cylinder,ring,tube,surface,span,sides,bell,clamp,tau} from './geometry.js';
import {form,plate,trace} from './plates.js';

export function boot(g,m) {
  const soleSection=(y,x,d,z)=>[y,x,d,0,z,.65];
  const shape=([x,y,z],{s,c})=>{
    const toe=clamp((z-62)/62);
    const waist=bell(z-9,27);
    return [x*(1-.125*waist+.056*c)-.014*z,y+toe*toe*5+waist*clamp(1-y/12)*4,z];
  };
  loft(g,m.tread,[
    soleSection(1,34,78,35),soleSection(4,36,80,35),soleSection(8,36,80,35)
  ],shape,48);
  for (let j=0;j<16;j++) {
    const z=j*9.5-36, w=31-5*bell(z-9,18)-6*bell(z+38,5);
    box(g,m.tread,[0,2+Math.pow(clamp((z-64)/51),2)*5+4*bell(z-9,27),z],[w*2,4,6],1);
  }
  loft(g,m.sole,[soleSection(5,35,79,35),soleSection(7,36.5,80,35),
    soleSection(13,36,80,35),soleSection(14.2,35,79,35)],shape,56);
  loft(g,m.gasket,[soleSection(14.1,34,78,35),soleSection(16.5,34,77,35)],shape);
  loft(g,m.armor,[
    soleSection(15,34,78,35),soleSection(19,34.6,78,35),soleSection(26,34,76,34),
    soleSection(34,33,70,31),soleSection(39,32,61,25),soleSection(48,30.5,49,15),
    soleSection(63,30,37,4),soleSection(78,29,33,1),soleSection(86,27,30,-1)
  ],shape,56);
  // Toe cap seam climbs the curved upper.
  tube(g,m.inlay,[[0,19,113.5],[0,28,111],[0,34,104.5],[0,39,96],[0,43,85],[0,47,73]],.88);
  surface(g,m.edging,36,5,(u,v)=>{
    const a=(u-.5)*Math.PI*1.04;
    return [34*Math.sin(a)*(1-.07*v),26+Math.cos(a)*19+v*(27-6*Math.cos(a)),
      29+Math.cos(a)*47-(14+8*Math.cos(a))*v];
  });
  for (const k of [0,1]) {
    const a=group(g,'Instep buckle',[0,49+k*9,72-k*13],[.51,0,0]);
    box(a,m.inlay,[0,-1,0],[26,5,11],1);
    box(a,m.armor,[0,1,0],[23,5,10],1.3);
    box(a,m.edging,[0,3.5,-.5],[15,1,5],.4);
  }
  loft(g,m.edging,[[58,31,40,0,9],[59,33,42,0,8],[70,32,39,0,6],[72,31,37,0,6]],
    ([x,y,z],{c})=>[x,y+4*c,z]);
  for(const s of sides) {
    cylinder(g,m.edging,[s*30.5,51,7],13.2,6,'x');
    ring(g,m.inlay,[s*34,51,7],10,1.25,'x');
    cylinder(g,m.armor,[s*34.4,51,7],8.5,2,'x');
    box(g,m.graphite,[s*35.7,51,7],[1.1,2.7,12],.5,[.51,0,0]);
    tube(g,m.inlay,[[s*31,29,71],[s*29,38,73],[s*22,43,75],[s*12,45,76],[0,45.5,76]],.85);
  }
  loft(g,m.gasket,[[77,27,30,0,-1],[84,27,30,0,-2],[96,24,25,0,-2]]);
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
  trace(g,m.inlay,point,t=>{
    const a=Math.PI+(2*t-1)*1.15;
    return [a,(arch(a)-1)*k];
  },.8,-.2,30);
  for(const s of sides)trace(g,m.inlay,point,t=>{
    const a=s*1.52;
    return [a,low(a)+6+(high(a)-low(a)-13)*t];
  },.62,.1,16);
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
  trace(g,m.inlay,point,t=>{
    const a=Math.PI+(2*t-1)*.97;
    return [a,Math.max(low(a)+3,hollow(a)+1)];
  },.8,-.1,44);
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

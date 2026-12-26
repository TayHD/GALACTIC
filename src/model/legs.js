import { group,loft,box,ellipsoid,panel,patch,cylinder,ring,tube,surface,span,sides,bell,clamp,signedPow,mix,insetScrew } from './geometry.js';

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

export function greave(g,m,l) {
  const cut=([x,y,z],{s,c,j})=>{
    const tail=clamp(1-j/4);
    const ridge=bell(x,6.4)*clamp(c)*clamp((j-1)*.5)*clamp((13-j)*.6);
    return [x,y+tail*(c*6-4*s*s)+clamp((j-9)/3)*(5*c+4*c*c),z+ridge*7.8];
  };
  const sections=[
    [-1,29,34],[.2,31,36],[3,31.25,36.3],[17,30,35.5],[36,29.8,35.45],
    [74,30.4,37.5,0,-1],[107,34,42,0,-3],[142,40.6,46.5,0,-5],
    [171,45.9,51,0,-7],[196,47.3,52,0,-6],[l-12,45,49,0,-4],[l,44,47,0,-2],
    [l+1.3,43,46,0,-2],[l+.7,40.5,43.5,0,-2]
  ];
  loft(g,m.armor,sections,cut,68);
  const line=sections.slice(1,12).map(([y,r,d,a,z=0],j)=>[0,y,z-d-.1]);
  tube(g,m.inlay,line,.86);
  // Thin hinged closure in the rear of each greave.
  for(const j of [4,8,10]) {
    const [y,r,d,,z=0]=sections[j];
    box(g,m.edging,[0,y,z-d-.35],[13,5,3],.65);
  }
}

export function knee(g,m) {
  ellipsoid(g,m.fabric,[0,0,0],[40,50,44]);
  for(let j=0;j<5;j++) {
    const y=-22+j*11;
    loft(g,m.gasket,[[y-3,39,42],[y,42,44],[y+5,42,44],[y+8,39,42]],null,40);
  }
  loft(g,m.edging,[[-12,40,44],[-10,43,47],[10,43,47],[12,40,44]],null,48);
  for(const s of sides) {
    const side=group(g,'Knee shell');
    side.scale.x=s;
    patch(side,m.armor,[
      [[0,-48,53],[9,-47,52],[16,-41,49],[27,-30,39],[39,-19,22],[43,-14,3]],
      [[0,-36,61],[10,-34,60],[20,-31,55],[30,-24,44],[41,-16,25],[45,-11,4]],
      [[0,-13,69],[13,-13,67],[24,-11,59],[36,-8,46],[44,-6,26],[46,-4,5]],
      [[0,18,65],[11,17,63],[20,11,58],[33,8,44],[41,7,26],[45,7,4]],
      [[0,53,53],[8,51,52],[17,41,46],[28,27,37],[40,18,22],[43,14,4]]
    ],.47,4);
    // Side walls and inner backing for a closed kneecap.
    patch(side,m.edging,[
      [[0,53,53],[8,51,52],[17,41,46],[28,27,37],[40,18,22],[43,14,4]],
      [[0,50,32],[8,49,32],[14,40,30],[23,28,24],[36,18,15],[40,14,0]]
    ],.38);
    patch(side,m.edging,[
      [[0,-48,28],[9,-47,28],[16,-40,24],[24,-28,20],[36,-19,11],[40,-14,1]],
      [[0,-48,53],[9,-47,52],[16,-41,49],[27,-30,39],[39,-19,22],[43,-14,3]]
    ],.38);
  }
  panel(g,m.edging,[[-6.3,-12],[6.3,-12],[6.8,43],[5.2,49],[-5.2,49],[-6.8,43]],
    7,1,[0,0,0],null,(x,y,z)=>[x,y,z+69-.135*y-.0039*y*y]);
}

export function thigh(g,m,l) {
  const sections=[
    [0,47,51],[1,48,53],[5,49.7,53.3],[34,52,56],
    [77,57.9,61.5],[118,62.5,67],[143,64.5,70],[163,64,71],
    [l-11,62.5,68.5],[l-1,62,67.7],[l+1,61,66.7],[l+.75,58,63]
  ];
  loft(g,m.armor,sections,([x,y,z],{j,c,s})=>{
    const outer=clamp((s+.87)/1.13);
    const cutTop=clamp((j-5)/4);
    const bottom=clamp(1-j/3);
    const crease=bell(s-.255,.095)*clamp(c)*5.5;
    return [x+cutTop*2,y+cutTop*(-44+87*outer-22*Math.max(0,s-.22)+12*c)-bottom*(13*s+9*bell(c-.55,.39)),z+crease];
  },72);
  tube(g,m.inlay,sections.slice(1,10).map(([y,r,d],i)=>[5*clamp((i-4)/4),y,-d-.3]),.8);
  // Flexible connection to the hip, visible above the angled cut.
  loft(g,m.fabric,[[125,58,62],[182,59,65],[218,53,57],[245,41,45]],null,48);
}

export function legs(root,m) {
  for(const s of sides) {
    const leg=group(root,s<0?'Right leg':'Left leg');
    leg.scale.x=s;
    const x=s===1?145:136,z=s===1?13:-19;
    const foot=group(leg,'Boot',[x,0,z],[0,s===1?.47:.39,0]);
    boot(foot,m);
    const kx=s===1?113:108,kz=s===1?32:12;
    const [shin,sl]=span(leg,'Greave',[x-1,86,z],[kx,305,kz],[.274,0,1]);
    greave(shin,m,sl);
    const kneecap=group(leg,'Knee',[kx,329,kz],[.04,s===1?.37:.34,0]);
    knee(kneecap,m);
    const [upper,ul]=span(leg,'Thigh',[kx-1,353,kz-3],[76,546,s*4],[.25,0,1]);
    thigh(upper,m,ul);
  }
}

// Sewn radial panels and rigid segmented plates have different profiles.
// The opposite shoulders of the same design can differ in width.
import {group,box,panel,patch,cylinder,tube,surface,sides,tau,through,mix,clamp,V} from './geometry.js';

function pad(g,m,point,material,width=.04,height=3.4) {
  // Callers sweep a pad either way around the body. Compare its winding with
  // the lift direction once, so the outside faces out on both shoulders.
  const at=(u,v,h)=>V(...point(u,v,h)),mid=at(.5,.5,0);
  const flip=at(.51,.5,0).sub(mid).cross(at(.5,.51,0).sub(mid)).dot(at(.5,.5,1).sub(mid))<0;
  const sheet=(mat,nu,nv,f,inward=false)=>surface(g,mat,nu,nv,f,{reverse:inward!==flip});
  sheet(m.lining,16,9,(u,v)=>point(u,v,-4),true);
  sheet(m.lining,16,9,(u,v)=>point(u,v,0));
  for(const edge of [0,1]) {
    sheet(m.lining,16,2,(u,v)=>point(u,edge,-4*v),edge===0);
    sheet(m.lining,2,9,(u,v)=>point(edge,v,-4*u),edge===0);
  }
  const inset=(u,v,lift)=>point(mix(width,1-width,u),mix(.058,.942,v),lift);
  sheet(material,16,9,(u,v)=>inset(u,v,height+.68*Math.sin(u*Math.PI)*Math.sin(v*Math.PI)));
  for(const edge of [0,1]) {
    sheet(material,16,2,(u,v)=>inset(u,edge,v*height),edge===1);
    sheet(material,2,9,(u,v)=>inset(edge,v,u*height),edge===1);
  }
}

function collar(g,m,{radius=114,depth=95,n=10,fall=48,mid=false,yoke=false}={}) {
  const shape=(a,t,lift)=>{
    const s=Math.sin(a),c=Math.cos(a);
    const roll=(yoke?8:19)*Math.sin(t*Math.PI)*s*s;
    const drop=yoke?mix(15,fall,1-s**4):fall*c*c+11*s*s;
    return [s*mix(52,radius,t),920+20*s*s+roll-t*drop+lift,
      c*mix(53,depth,Math.pow(t,.7))+lift*.35*c];
  };
  surface(g,m.lining,84,12,(u,v)=>shape(u*tau,v,-4),{wrap:true});
  for(let i=0;i<n;i++) {
    const a=(i+(yoke?0:.5))*tau/n;
    pad(g,m,(u,v,lift)=>shape(a+(u-.5)*(tau/n-.006),v,lift),mid?m.stock:m.graphite,.032,2.11);
  }
  if(yoke) {
    // The front is a single plate. The double seams sit at the sides
    // where the straps feed under the two shoulder wings.
    for(const s of sides)for(const a of [.684,Math.PI-.684]) {
      pad(g,m,(u,v,lift)=>shape(s*(a+u*.098),v,2.7+lift),m.graphite,.045,1.28);
    }
    tube(g,m.lining,Array.from({length:97},(_,i)=>shape(i*tau/96,.99,-.8)),1.75);
  }
}

// Classic Phase I asymmetric fabric sunburst, with four long radial
// segments on one shoulder and eight shorter ones on the opposite side.
function fan(g,m,alpha,white) {
  const boundary=[0,.47,.813,1.19,1.58,1.972,2.34,2.81,3.32,3.89,4.41,4.95,5.48,5.93,tau];
  const shape=(a,t,h)=>{
    const s=Math.sin(a),c=Math.cos(a),side=s*s,w=clamp((s+.28)/.96);
    const tip=clamp((s-.56)/.32);
    const reach=alpha?104+w*97:134+w*62;
    const x=s*mix(53,reach,t)+s*tip*t*c*c*33;
    const z=c*mix(52,117+w*22,Math.pow(t,.78))+h*.59*c;
    // The back rides over the raised back unit and stops at its upper edge.
    const rear=alpha?0:clamp(-c*1.6);
    const y=920+17*side+25*side*Math.sin(t*Math.PI)+rear*c*c*13*Math.sin(Math.PI*Math.pow(t,.8))+
      (tip*.24-.64)*Math.pow(t,1.36)*(c*c*(103-82*rear)+24*side)-12*t*c*c+4*tip*t+h;
    return [x,y,z*(1+rear*.13*t)];
  };
  for(let i=0;i<boundary.length-1;i++) {
    const a=boundary[i],b=boundary[i+1];
    const color=alpha||i>=2&&i<=5;
    pad(g,m,(u,v,h)=>shape(mix(a,b,u),v,h),white?m.shell:color?m.stripe:m.graphite,alpha?.045:.03,2.09);
  }
  for(const v of [0,1]) tube(g,m.lining,Array.from({length:77},(_,i)=>shape(i*tau/76,v,.12)),2.71);
  if(alpha) {
    const bracket=group(g,'Shoulder case',[-132,893,48],[.16,-.26,.77]);
    box(bracket,m.lining,[0,0,0],[106,48,41],4.2);
    box(bracket,m.graphite,[0,0,21],[87,31,6],2.3);
    box(bracket,m.gun,[0,0,24],[72,4,3],.48);
    for(const s of sides) cylinder(bracket,m.alloy,[s*38,-8,25],2.2,3,'z');
  }
}

// Hinged wing with independently deflected fore and aft flaps. The
// outside ridge rises above the shoulder and the corners taper inward.
function wing(g,m,s,style) {
  const marine=style==='marine',legacy=style==='null';
  const crew=style==='gunner';
  const lone=style==='single'||crew;
  const small=lone||(style==='officer'&&s===-1);
  const reach=small?161:marine?175:legacy?189:196;
  const inside=small?65:marine?50:55;
  const front=small?122:marine?142:legacy?165:139;
  const down=small?892:marine?882:861;
  const h=small?944:marine?941:948;
  const assembly=group(g,'Hinged wing');assembly.scale.x=s;
  const colored=style==='officer'?s>0:legacy?s>0:s<0;
  const material=style==='gunner'?m.graphite:marine?m.edging:colored?m.stripe:style==='double'?m.shell:m.graphite;
  const root=[[inside,h-12,-32],[inside+2,h-4,-23],[inside+3,h-1,4],[inside+2,h-4,25],[inside,h-11,35]];
  const tip=[[reach-4,h-8,-44],[reach,h-3,-34],[reach+2,h-1,0],[reach,h-3,35],[reach-4,h-8,46]];
  const innerFront=[marine?27:30,marine?887:883,marine?91:106];
  const outerFront=[front,down,small?83:marine?84:105];
  const cap=(u,v,d)=>{
    const p=through(root,v,.65),q=through(tip,v,.65);
    return [mix(p[0],q[0],u),mix(p[1],q[1],u)+5*Math.sin(u*Math.PI)+d,mix(p[2],q[2],u)+d*(v-.5)*.6];
  };
  pad(assembly,m,cap,material,.03,2.6);
  for(const face of sides) {
    const at=(u,v,d)=>{
      const a=cap(u,face<0?0:1,0);
      const b=outerFront;
      const pos=innerFront.map((p,i)=>mix(p,b[i],u));
      const curved=crew?15:legacy?5.5:marine?7:3;
      if(crew)pos[1]+=9*Math.sin(Math.PI*u)-13*(1-u);
      return [mix(a[0],pos[0],v),
        mix(a[1],pos[1]+(face<0?7:0),v)+Math.sin(Math.PI*v)*curved+d*(1-v*.5),
        mix(a[2],face*pos[2],v)+face*(Math.sin(Math.PI*v)*curved+d*(.3+.55*v))];
    };
    pad(assembly,m,at,material,.026,crew?4.3:2.4);
    if(crew) {
      tube(assembly,m.gasket,Array.from({length:13},(_,j)=>at(j/12,1,0)),2.6);
      tube(assembly,m.lining,Array.from({length:13},(_,j)=>at(1,j/12,0)),2.7);
      for(const u of [.125,.86]) {
        const rivet=group(assembly,'Pad stud',at(u,.77,4),[face<0?Math.PI+.39:-.39,0,0]);
        cylinder(rivet,m.gun,[0,0,0],2.4,3,'z');
      }
    }
    tube(assembly,m.gun,Array.from({length:13},(_,j)=>at(j/12,0,0)),1.72);
    if(legacy)tube(assembly,m.lining,Array.from({length:12},(_,j)=>at(.2,j/11,2.35)),1.84);
  }
  if(lone) {
    const yoke=group(assembly,'Clip',[80,937,0]);
    box(yoke,m.lining,[0,0,0],[32,12,75],2);
  }
}

// Four broad leather sectors; two narrower folds bridge the back.
function captainCollar(g,m) {
  const profile=(a,t,h)=>{
    const s=Math.sin(a),c=Math.cos(a);
    const side=s*s,fall=c>0?73:53;
    return [s*mix(51,163,t),919+side*23+side*17*Math.sin(Math.PI*t)-
      (c*c*fall+side*19)*t+h,c*mix(52,126,Math.pow(t,.78))+.53*c*h];
  };
  const stops=[0,.86,1.69,2.41,Math.PI,3.88,4.59,5.43,tau];
  for(let i=0;i<stops.length-1;i++) {
    pad(g,m,(u,v,h)=>profile(mix(stops[i],stops[i+1],u),v,h),i===1||i===2?m.stripe:m.graphite,.015,2.2);
  }
  for(const t of [0,1]) tube(g,m.lining,Array.from({length:61},(_,i)=>profile(tau*i/60,t,0)),2.2);
}

function harness(g,m,command,plain=false,satchel=false) {
  const h=group(g,command?'Officer webbing':'Recon Y harness');
  const across=[
    [[-94,776,80],[-72,787,88]],[[-81,865,103],[-56,871,114]],
    [[-83,904,93],[-61,914,101]],[[-91,942,37],[-64,944,34]],
    [[-95,943,-25],[-65,944,-26]],[[-83,901,-76],[-57,902,-79]],
    [[-85,828,-109],[-65,828,-123]],[[-90,770,-71],[-64,770,-85]]
  ];
  if(command) {
    patch(h,m.lining,across,.71,6);
    for(let i=0;i<3;i++) {
      const x=-65-6*i,y=888-i*34,z=112-4*i;
      const cell=group(h,'Officer case',[x,y,z],[-.26,-.43,-.2]);
      box(cell,m.edging,[0,0,0],[41,30,22],1.72);
      box(cell,m.gun,[0,1,11],[29,16,3],1.44);
      box(cell,m.inlay,[0,-6,12.6],[30,2.1,1],.32);
      for(const s of sides) box(cell,m.armor,[s*18,0,1],[4,33,24],.45);
    }
    return;
  }
  const strap=group(h,'Shoulder sling');
  const run=[
    ...(satchel?[[[168,571,91],[193,573,88]],[[145,605,92],[165,622,89]],
      [[101,646,102],[120,662,92]],[[67,685,104],[86,702,97]]]:
      [[[42,658,91],[65,658,79]]]),
    [[21,733,111],[40,750,108]],[[-9,778,113],[9,791,116]],
    [[-36,814,123],[-16,829,126]],[[-51,858,118],[-32,872,117]],
    [[-69,909,79],[-47,916,79]],[[-80,937,24],[-56,943,25]],
    [[-78,940,-32],[-55,941,-33]],[[-63,911,-82],[-42,918,-90]],
    [[-55,893,-105],[-34,905,-105]],[[-47,874,-127],[-26,889,-127]],
    [[-9,833,-131],[9,848,-130]],[[28,787,-127],[46,805,-127]],
    [[58,745,-100],[79,757,-98]],[[79,704,-78],[99,723,-68]],
    ...(satchel?[[[122,640,-71],[142,655,-65]],[[153,584,-58],[180,588,-59]]]:
      [[[81,663,-62],[101,669,-57]]])
  ];
  const inner=run.map((row,i)=>row.map(([x,y,z])=>[x,y-(y>920?4:1),z+(z>0?-4:4)]));
  patch(strap,m.lining,run,.78,5);
  patch(strap,m.duck,inner,.78,5);
  for(const edge of [0,1]) {
    patch(strap,m.lining,[run.map(r=>r[edge]),inner.map(r=>r[edge])],.78,4);
    tube(strap,m.duck,run.map(r=>r[edge]),.83);
  }
  patch(h,m.lining,[[[-86,651,54],[-66,648,69]],[[-88,722,68],[-68,723,78]],
    [[-87,786,68],[-66,789,82]],[[-82,828,83],[-65,838,102]],[[-82,877,71],[-63,887,92]]],.75,5);
  if(satchel&&plain) {
    for(const [x,y,z] of [[-7,783,121],[22,749,117],[49,716,111]]) {
      const pair=group(h,'Sling carrier',[x,y,z],[.012,.136,.693]);
      box(pair,m.stock,[0,0,4],[41,34,9],2.2);
      for(const side of sides) {
        const cell=group(pair,'Power cell',[side*10,0,13]);
        cylinder(cell,m.gun,[0,0,0],8.8,34);
        cylinder(cell,m.stock,[0,0,0],9.4,16);
        for(const y of [-15,15])cylinder(cell,m.edging,[0,y,0],8.6,6);
        cylinder(cell,m.metal,[0,19,0],5.7,3);
      }
    }
    return;
  }
  if(satchel) {
    for(const [x,y,z] of [[-17,805,124],[18,765,115],[47,731,110],[68,702,108]]) {
      const clip=group(h,'Sling adjuster',[x,y,z],[.05,.16,.714]);
      box(clip,m.stock,[0,0,0],[38,24,12],1.7);
      box(clip,m.gasket,[0,0,6],[28,14,5],1.6);
      box(clip,m.lining,[0,0,9],[24,11,4],.81);
      for(const s of sides) box(clip,m.graphite,[s*16,0,6],[5,28,5],.6);
    }
  }
  if(plain) {
    for(const [x,y,z,angle] of [[-27,831,119,.41],[20,748,104,.42],[-76,756,81,.04]]) {
      const clasp=group(h,'Slide buckle',[x,y,z],[0,x<-45?-.46:0,angle]);
      box(clasp,m.alloy,[0,0,0],[25,11,4],1);
      box(clasp,m.gasket,[0,0,1.6],[20,7,2],.54);
      box(clasp,m.metal,[0,.6,2.9],[18,2.4,1.1],.21);
    }
    return;
  }
  const shoulder=group(h,'Harness plate',[-52,852,113],[-.164,-.411,.32]);
  const outline=[[-47,6],[-24,26],[32,26],[48,16],[40,-12],[23,-17],[-2,-19],[-15,-26],[-45,-27]];
  panel(shoulder,m.lining,outline,5,1);
  panel(shoulder,m.moulding,outline.map(([x,y])=>[x*.929,y*.87]),3,.7,[0,0,4]);
  panel(shoulder,m.stripe,[[-24,19],[-12,19],[12,-15],[0,-15]],1,.19,[0,0,6]);
  for(const [x,y,z] of [[-22,810,120],[25,734,101]]) {
    const lock=group(h,'Adjuster',[x,y,z],[0,0,.49]);
    box(lock,m.alloy,[0,0,0],[26,17,6],1);
    box(lock,m.gasket,[0,0,2.5],[20,11,3],.61);
    box(lock,m.metal,[0,0,4],[18,2,1],.24);
  }
}

// The light recon guard stands clear of the bell on the right shoulder.
// It rolls around the armpit in profile, with a pointed forward edge.
function guard(g,m) {
  const t=group(g,'Recon half guard');
  const curves=[
    [[-74,910,56],[-59,937,34],[-54,942,0],[-56,937,-34],[-78,915,-55]],
    [[-97,886,78],[-88,933,47],[-79,950,0],[-89,930,-48],[-106,894,-72]],
    [[-132,881,77],[-126,925,56],[-122,948,1],[-123,920,-55],[-142,891,-73]],
    [[-182,861,57],[-157,905,51],[-146,930,0],[-161,901,-46],[-180,869,-52]]
  ];
  const edge=(u,v,h)=>{
    const [x,y,z]=through(curves.map(c=>through(c,u,.9)),v,.96);
    return [x-.36*h,y+h,z+(1-2*u)*h];
  };
  pad(t,m,edge,m.lining,.023,2.1);
  for(const u of [0,1]) tube(t,m.graphite,Array.from({length:14},(_,i)=>edge(u,i/13,1)),2.24,true);
  tube(t,m.graphite,Array.from({length:20},(_,i)=>edge(i/19,1,1)),1.85);
}

// The right shoulder is a continuous curved pad with a shallow scallop
// across the chest. The smaller left hardware sits on a separate sling.
function assaultGuard(root,m) {
  const panel=group(root,'Assault shoulder guard');
  const skin=[
    [[-179,909,57],[-145,924,57],[-103,930,59],[-39,922,65],[26,923,61],[61,919,57]],
    [[-193,892,73],[-157,911,81],[-110,921,94],[-37,907,96],[30,905,88],[68,904,77]],
    [[-188,846,82],[-163,842,101],[-96,871,117],[-34,883,118],[39,875,112],[71,869,99]],
    [[-170,832,82],[-144,832,102],[-87,860,119],[-35,873,125],[42,861,118],[68,867,110]]
  ];
  function face(u,v,d) {
    const [x,y,z]=through(skin.map(line=>through(line,u,.89)),v,.8);
    return [x,y+d*(1-v),z+d*(.37+.63*v)];
  }
  pad(panel,m,face,m.graphite,.024,2.47);
  tube(panel,m.lining,Array.from({length:25},(_,i)=>face(i/24,1,0)),2.1);
  for(const u of [.294,.615])tube(panel,m.lining,Array.from({length:11},(_,i)=>face(u,i/10,2.9)),.68);
  const shoulder=group(panel,'Shoulder roll');
  shoulder.scale.x=-1;
  const cap=[
    [[57,933,41],[106,945,41],[165,938,39],[184,922,38]],
    [[54,939,-5],[112,947,-8],[165,939,-9],[188,925,-9]],
    [[60,929,-51],[107,938,-45],[145,923,-45],[175,905,-45]],
    [[63,906,-89],[97,890,-89],[141,862,-86],[156,847,-81]]
  ];
  function roll(u,v,d) {
    const [a,b,c]=face((1-u)*.563,0,0);
    const [x,y,z]=through([[-a,b,c],...cap.map(line=>through(line,u,.78))],v,.78);
    return [x+d*u*.44,y+d,z+(1-v*2)*d];
  }
  pad(shoulder,m,roll,m.graphite,.022,2.94);
  // The binding seals both thicknesses at the fold. Keep the fold
  // and the front pad on one carrier when the shoulder rises.
  tube(shoulder,m.lining,Array.from({length:24},(_,i)=>roll(i/23,0,0)),2.54);
  const side=(u,v,d)=>{
    const [x,y,z]=roll(1,u,0),[fx,fy,fz]=face(0,v,0);
    const [ex,ey,ez]=roll(1,0,0);
    return [x+(1-u)*(-fx-ex)+6*v*Math.sin(Math.PI*u)-u*v*19+d,
      y+(1-u)*(fy-ey)-u*v*4,z+(1-u)*(fz-ez)];
  };
  pad(shoulder,m,side,m.graphite,.031,2.49);
  const sling=group(root,'Shoulder sling');
  const path=[[73,853,-112],[61,908,-86],[59,938,-29],[58,937,29],[61,917,77],
    [73,889,105],[86,843,98],[102,797,75],[103,765,28],[101,758,-45],[81,802,-87],[73,853,-112]];
  for(const d of [0,-5])patch(sling,m.lining,path.map(([x,y,z])=>[
    [x-12,y+d,z+6],[x+12,y+d,z-6]]),.81,6);
  for(const [x,y,z,a] of [[70,889,103,-.31],[83,853,97,.13],[96,817,93,.25]]) {
    const unit=group(sling,'Strap retainer',[x,y,z],[a,.43,.31]);
    box(unit,m.metal,[0,0,0],[30,25,8],1.84);
    box(unit,m.stock,[0,-4,5],[22,7,3],.87);
    box(unit,m.edging,[0,6,4],[27,5,3],.67);
  }
}

export function pauldron(root,m,style,body,bag=false) {
  const g=group(root,'Shoulder mantle');
  if(body==='katarn')g.scale.x=1.154;
  if(style==='assault')return assaultGuard(g,m);
  if(style==='gunner')return wing(g,m,-1,style);
  if(style==='sonic') {
    const yoke=group(g,'Command neck seal');
    collar(yoke,m,{radius:116,depth:122,fall:51,n:4});
    wing(g,m,1,'double');
    return;
  }
  if(style==='specialist') {
    const yoke=group(g,'Specialist yoke');
    collar(yoke,m,{radius:108,depth:127,fall:57,n:4,yoke:true});
    for(const side of sides) {
      const broad=side>0;
      const wing=group(g,'Hinged wing');wing.scale.x=side;
      const outer=broad?180:138;
      for(const face of sides) {
        const seam=[[[68,941,0],[98,939,0],[outer-13,932,0],[outer,924,0]],
          [[65,935,38],[103,931,39],[outer-18,916,32],[outer,910,27]],
          [[62,912,86],[104,895,92],[outer-17,876,73],[outer,880,64]],
          [[63,906,92],[broad?121:91,broad?840:884,107],
            [outer-16,broad?852:889,92],[outer,broad?865:899,72]]];
        pad(wing,m,(u,v,d)=>{
          const [x,y,z]=through(seam.map(row=>through(row,u,.28)),v,.35);
          return [x+d*u*.42,y+d*(1-v*.6),face*(z+d*v)];
        },m.graphite,.037,2.5);
      }
    }
    const strap=group(g,'Specialist chest strap',[-88,850,95],[-.32,-.52,-.39]);
    box(strap,m.lining,[0,0,0],[30,106,7],2.41);
    for(const [y,mat] of [[24,m.edging],[-18,m.moulding]]) {
      box(strap,m.stock,[0,y,6],[33,33,12],1.59);
      box(strap,mat,[0,y,14],[31,27,6],.92);
      box(strap,m.metal,[0,y+5,17.3],[11,2.6,1],.41);
    }
    return;
  }
  if(style==='captain') {captainCollar(g,m);return;}
  if(['arc','alpha','white'].includes(style))fan(g,m,style==='alpha',style==='white');
  else if(['recon','airborne','single'].includes(style)) {
    harness(g,m,false,style!=='airborne',style!=='recon'&&bag);
    if(style!=='single')guard(g,m);
  }
  else {
    collar(g,m,style==='marine'?{radius:89,depth:96,fall:39,n:6}:
      style==='officer'?{radius:122,depth:118,fall:54,n:12}:{radius:104,depth:109,fall:39,n:8});
    if(style==='officer')harness(g,m,true);
  }
  if(style==='single')wing(g,m,-1,style);
  else if(!['arc','alpha','white','recon','airborne'].includes(style))for(const s of sides)wing(g,m,s,style);
}

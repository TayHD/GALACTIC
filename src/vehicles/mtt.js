import {group,box,loft,panel,ring,tube,cylinder,surface,sides,tau,mix,through,V} from '../model/geometry.js';
import {bar,barrel,shaft,strut,port,pivot,tooling,metal,axial,vent} from '../machines/hardware.js';
import {rivet,fasteners,chine,flange} from './chassis.js';
import {plating} from './panels.js';
import {rack} from './folded.js';

// Trade Federation Multi Troop Transport. An elliptic cargo port cut into
// the sloping bulb of the bow, with a continuous wall back to the magazine.
const angle=.632,C=Math.cos(angle),S=Math.sin(angle),cy=327,cz=591;
const rx=139,ry=207;
function perimeter(u,v) {
  const y=mix(72,554,v);
  const [w,inset]=through([[212,126],[243,109],[255,87],[244,68],[215,59],[178,49],[147,39]],v);
  return [w*u,y,cz-(y-cy)*S/C-inset*(.129+Math.pow(Math.abs(u),2.24)*.871)];
}
function ellipse(a,r=1,d=0){
  const y=Math.cos(a)*ry*r;
  return [Math.sin(a)*rx*r,cy+C*y+S*d,cz-S*y+C*d];
}
function bow(g,m,open){
  const h=group(g,'Deployment bay');
  // The outer edge of each quadrant matches the side loft exactly.
  for(let q=0;q<4;q++){
    const face=(u,v)=>{
      const a=(q-.5+u)*Math.PI*.5;
      const p=ellipse(a),xy=[[u*2-1,1],[1,1-u],[1-u*2,0],[-1,u]][q];
      const e=perimeter(...xy);
      const d=[Math.sin(a)*6,10*Math.cos(a),21];
      return p.map((x,i)=>mix(x,e[i],v)+d[i]*Math.sin(Math.PI*v));
    };
    surface(h,m.under,40,20,face);
    const shell=plating(h,face);
    shell.tile(m.skin,.002,.998,.004,.999,4,40,20);
    shell.tile(m.edge,.002,.998,.001,.089,6,40,3);
    if(q===2){
      shell.tile(m.under,.414,.586,.075,.989,5.09,8,17);
      for(const u of [.445,.5,.555])for(let i=0;i<5;i++){
        rivet(shell.at('Reinforcement',u,.168+.177*i,6),m,[0,0,0],4.22,'z',m.bearing);
      }
    }
    if(q%2===1) {
      shell.line(m.edge,.592,.12,.627,.999,4.13,1.16,14);
      shell.line(m.edge,.21,.005,.21,.998,4.06,1.13,14);
    }
  }
  for(const [a,b,material] of [[1,.975,m.bearing],[.975,.927,m.black],[.927,.9,m.bearing]]){
    surface(h,material,144,6,(u,v)=>ellipse(-tau*u,mix(a,b,v),-17*(1-mix(a,b,v))*10),{wrap:true});
  }
  surface(h,m.black,112,5,(u,v)=>{
    const [x,y,z]=ellipse(u*tau,.9,-17);
    return [x,y,mix(z,186,v)];
  },{wrap:true,reverse:true,caps:[false,true]});
  const hinge=group(h,'Hatch hinge',ellipse(0,1,7),[open?-1.538:-angle,0,0]);
  pivot(hinge,m,[0,5,-3],12,113,m.edge,0);
  const door=group(hinge,'Armored door',[0,-ry,0]);
  axial(door,m.edge,[[-18,rx*.87,ry*.879],[-6,rx*.89,ry*.91],[0,rx*1.019,ry*1.01],[6,rx,ry]],64);
  const domeMap=(u,v)=>{
    const a=-u*tau,b=v*1.5603,p=Math.cos(b);
    return [Math.sin(a)*rx*p,Math.cos(a)*ry*p,6+Math.sin(b)*63];
  };
  surface(door,m.skin,88,27,domeMap,{wrap:true,caps:[false,true]});
  const line=plating(door,domeMap);
  for(let i=0;i<5;i++) {
    const a=i*.2;
    line.line(m.edge,a,.028,a,.963,.65,.84,20);
    for(const y of [.09,.133])rivet(line.at('Door stud',a+.023,y,0),m,[0,0,0],1.77);
  }
  axial(door,m.bearing,[[-26,rx*.773,ry*.78],[-19,rx*.853,ry*.865]],56);
  for(const a of [-1,0,1])box(door,m.under,[0,88*a,-26],[a?155:208,21,9],1.82);
  return h;
}
function tower(g,m,c) {
  const h=group(g,'Command tower');
  const side=(u,v)=>{
    const [x,y,z]=perimeter(1,v);
    const [back,r]=through([[34,.196],[18,.297],[-46,.266],[-110,.217],[-148,.129],[-66,.122],[-31,.145]],v);
    const [a,f]=through([[1,0],[1+r*.616,.077],[1+r,.225],[1+r*.866,.635],[.969,.932],[.742,1]],u);
    return [x*a,y,mix(z,back,f)];
  };
  for(const s of sides) {
    const wall=group(h,'Bridge fairing');wall.scale.x=s;
    const platingSide=plating(wall,side);
    surface(wall,m.under,46,40,side);
    surface(wall,m.edge,11,40,(u,v)=>{
      const [x,y,z]=side(1,v);return [x*(1-u),y,z-16*u];
    });
    const cuts=[0,.125,.354,.695,.974,1];
    for(const [v0,v1] of [[0,.305],[.31,.761],[.766,1]])for(let j=1;j<cuts.length;j++){
      platingSide.tile(j===4&&v0===0?m.edge:m.skin,cuts[j-1]+.002,cuts[j]-.002,v0,v1,4.5,12,18);
    }
    for(let j=0;j<12;j++) {
      const u=.246+j*.016;
      platingSide.tile(m.under,u,u+.008,.612,.631,5.3,2,2);
      platingSide.tile(m.under,u,u+.008,.652,.667,5.3,2,2);
    }
    for(const v of [.791,.927])platingSide.tile(m.edge,.111,.93,v,v+.011,6.9,26,3);
    for(const y of [.392,.469,.548])platingSide.line(m.edge,.579,y,.911,y,12.2,5.67,12);
    platingSide.tile(m.under,.534,.981,.391,.733,11,26,14);
    platingSide.tile(m.skin,.557,.899,.439,.701,17,26,14);
    platingSide.tile(m.edge,.583,.867,.519,.558,18,26,3);
    for(const v of [0,1]) {
      surface(wall,m.edge,19,46,(u,t)=>{
        const [x,y,z]=side(t,v),front=perimeter(u,v)[2];
        return [x*u,y,z+(front-perimeter(1,v)[2])*(1-t)-16*t*(1-u)];
      },{reverse:!v});
    }
    const pod=group(wall,'Twin blaster assembly',[207,167,614],[0,-.071,0]);
    axial(pod,m.edge,[[-377,7,36,53,69],[-267,59,78,41,56],[-163,95,96,30,26],[-71,105,103,18,9],[6,96,95],[40,82,89]],46);
    axial(pod,m.skin,[[-282,49,62,46,62],[-137,96,101,32,21],[-38,103,104,12,7],[26,91,95],[45,81,87]],48);
    ring(pod,m.edge,[18,8,-63],104,3.2,'z',52);
    ring(pod,m.under,[0,0,46],78,4.5,'z',48);
    axial(pod,m.bearing,[[38,78],[49,74],[69,67],[87,52],[97,32],[101,14]],46);
    for(const d of sides){
      const gun=group(pod,'Repeating blaster',[0,d*37,67],[c.aim==='raise'?-.229:0,.071,0]);
      cylinder(gun,m.under,[0,0,21],24,38,'z',17);
      cylinder(gun,m.edge,[0,0,41],17,21,'z',13);
      barrel(gun,m,[0,0,45],113,7.1,m.bearing,1.41);
    }
  }
  loft(h,m.under,[[513,169,247,0,165,.442],[555,152,226,0,179,.544],[578,151,219,0,177,.641]],null,52);
  loft(h,m.skin,[[549,154,224,0,174,.56],[569,159,221,0,175,.569],[613,135,194,0,177,.652],[636,119,170,0,166,.679],[648,68,132,0,169,.69],[651,33,67,0,157,.764]],null,58);
  const view=group(h,'Recessed cockpit',[0,568,389],[-.412,0,0]);
  box(view,m.under,[0,-5,0],[205,39,48],12);
  box(view,m.window,[0,1,18],[188,21,14],5);
  box(view,m.edge,[0,14,12],[210,7,31],3);
  for(const x of [-59,59])box(view,m.under,[x,1,26],[6,21,3]);
  for(const d of sides) {
    bar(h,m.edge,[d*86,637,49],[d*81,641,264],19,19,4.7);
    const intake=group(h,'Bridge vent',[d*149,597,174],[0,d*Math.PI/2,0]);
    intake.rotateX(-.461);
    box(intake,m.edge,[0,0,-5],[94,27,13],2.2);
    vent(intake,m,[0,0,3],87,21,4,[0,0,0],m.under);
  }
  return h;
}

function propulsion(g,m) {
  const h=group(g,'Aft propulsion');
  // The open midsection exposes the hinge, collar and transverse spars.
  chine(h,m.under,[[-789,0,58,334,202,38,36],[-625,0,47,424,242,41,38],
    [-286,0,52,417,237,37,36],[-133,0,81,366,203,39,22],[151,0,112,348,157,33,21]]);
  chine(h,m.skin,[[-811,0,174,332,198,17,17],[-757,0,132,389,232,37,27],
    [-622,0,141,438,246,49,16],[-368,0,154,438,233,41,17],[-187,0,179,392,215,23,24],[-135,0,211,381,196,31,17]]);
  chine(h,m.edge,[[-699,0,402,428,158,9,9],[-586,0,401,452,176,16,6],[-422,0,414,452,176,15,7],[-211,0,343,401,147,22,9]]);
  for(const d of sides){
    const p=group(h,'Engine sponson');p.scale.x=d;
    for(let j=0;j<8;j++){
      const z=-586+21*j;
      box(p,m.under,[93,454,z],[113,7,13],1.6);
      box(p,m.skin,[93,458,z],[106,6,6],1.31);
    }
    const stations=[[-802,36,271,193],[-736,83,314,209],[-603,106,333,216],[-282,102,337,216],[-119,97,272,207],[104,53,149,191]];
    const flank=(u,v)=>{
      const [z,r,top,x]=through(stations,v,.675);
      const [out,height]=through([[.225,1],[.623,.896],[.91,.736],[1,.413],[.934,.193],[.744,.073],[.346,0]],u,.793);
      return [x+r*out,mix(56,top,height),z];
    };
    surface(p,m.under,27,48,flank,{reverse:true});
    const reversed=(u,v)=>flank(1-u,v);
    const flutes=plating(p,reversed);
    for(const [a,b] of [[0,.151],[.156,.432],[.436,.769],[.774,.998]])for(const [v0,v1] of [[0,.14],[.145,.365],[.37,.622],[.628,.746],[.753,1]]) {
      flutes.tile(a===0?m.edge:m.skin,a,b,v0,v1,5.12,11,16);
    }
    for(const j of [0,1]){
      surface(p,m.edge,21,4,(u,v)=>{
        const [x,y,z]=flank(u,j);
        return [mix(x,133,v),y,z];
      },{reverse:!j});
    }
    for(const u of [.291,.694])flutes.tile(m.edge,u,u+.039,.08,.794,7.13,5,32);
    for(const v of [.191,.602])flutes.line(m.under,.144,v,.793,v,6,2);
    for(let j=0;j<9;j++)flutes.tile(m.under,.801,.913,.414+j*.018,.421+j*.018,6.23,6,3);
    bar(p,m.under,[214,292,-212],[234,336,17],26,51,3.61,[0,1,0]);
    bar(p,m.skin,[239,292,-237],[239,366,11],53,37,4.31,[0,1,0]);
    box(p,m.skin,[212,381,-166],[37,44,213],5.46,[.162,0,0]);
    const v=group(p,'Exhaust',[132,223,-814],[0,Math.PI,0]);
    box(v,m.edge,[0,0,0],[112,184,21],6);
    vent(v,m,[0,0,13],98,147,14,[0,0,0],m.bearing);
    for(const y of [87,163,347]) {
      bar(p,m.under,[93,y,-186],[171,y+4,116],42,46,4.8);
      strut(p,m,[175,y,-182],[184,y+32,118],23,.41,m.bearing);
    }
    axial(p,m.bearing,[[-187,36,41,218,102],[-134,41,51,218,99],[244,46,54,226,107],[296,41,41,231,117]],28);
    for(const z of [-95,163]){
      cylinder(p,m.under,[224,106,z],59,19,'z');
      ring(p,m.pin,[224,106,z],48,4,'z');
    }
    for(const z of [-684,-364,215,519]){
      const disk=flange(p,m,[152,61,z],92,31,'-y',m.bearing,9);
      cylinder(disk,m.black,[0,0,15],60,29,'z',53);
    }
  }
  box(h,m.under,[0,217,-813],[119,226,41],11);
  box(h,m.bearing,[0,217,-835],[88,203,11],4);
  for(let i=0;i<7;i++)box(h,m.edge,[0,139+26*i,-843],[67,14,11],2);
}

export function mtt(g,m,c){
  tooling(m,0x855442,0x6c4334,0x483934,.365);
  m.window=metal('Cockpit optics',0x192630,.19,.39,.11);
  const open=c.load!=='closed';
  const h=group(g,'MTT',[0,0,open?-127:0]);
  propulsion(h,m);
  const head=tower(h,m,c);
  const weapon=bow(h,m,open);
  if(open) {
    const carriage=group(h,'Sliding cradle',[0,309,795]);
    rack(carriage,m,c,[0,0,0],14,4,.0942);
    for(const d of sides) {
      box(h,m.bearing,[d*38,198.5,608],[14,12,893],2);
      box(h,m.under,[d*34,419,578],[12,15,854],2);
      strut(h,m,[d*93,253,256],[d*47,301,505],15,.47,m.bearing);
      strut(h,m,[d*61,372,297],[d*39,367,498],17,.52,m.edge);
    }
  }
  return {head,weapon};
}

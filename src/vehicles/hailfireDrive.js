import {group,surface,cylinder,box,ring,panel,sides,tau} from '../model/geometry.js';
import {formed} from '../machines/sheet.js';
import {rivet,fasteners} from './chassis.js';

const cant=.244;
const tread=565,lip=14,rail=464;
const station=288,drop=242;
const roller=rail-Math.hypot(station,drop)-.052;

// The two running faces are continuous. Radial webs connect them at
// intervals, leaving light through the slots on both sides of the rim.
function hoop(g,m) {
  const h=group(g,'Floating rim');
  h.userData.tread=tread;
  h.userData.rail=rail;
  function roll(mat,rows,count=192,reverse=false) {
    surface(h,mat,count,rows.length-1,(u,v,i,j)=>{
      const [x,r]=rows[j];
      return [x,r*Math.cos(u*tau),r*Math.sin(u*tau)];
    },{wrap:true,reverse});
  }
  roll(m.under,[[-32,549],[-37,546],[-38,541],[-38,528],[-34,523],[34,523],[38,528],[38,541],[37,546],[32,549],[-32,549]],192,true);
  for(const d of sides) {
    const edge=[[39,526],[41,529],[41,541],[39,545],[33,545],[33,526],[39,526]];
    roll(m.skin,d<0?edge.map(([x,r])=>[-x,r]):edge.reverse());
  }
  roll(m.under,[[-38,495],[-40,491],[-40,479],[-33,472],[33,472],[40,479],[40,491],[38,495],[-38,495]],192,true);
  roll(m.bearing,[[-31,477],[-29,471],[-23,rail],[-8,rail],[-7,470],[7,470],[8,rail],[23,rail],[29,471],[31,477]],384,true);
  roll(m.rubber,[[-30,546],[-28,553],[-17,559],[-lip,tread],[lip,tread],[17,559],[28,553],[30,546]],384);
  for(const d of sides) {
    ring(h,m.edge,[39*d,0,0],539,2.9,'x',160);
    ring(h,m.edge,[39*d,0,0],484,3.9,'x',160);
  }
  // Local X on the sheet follows the arc of a 511-unit pitch circle.
  const curve=(x,y,z)=>[y*Math.sin(x/511),y*Math.cos(x/511),z];
  for(let j=0;j<16;j++) {
    const sector=group(h,'Rim segment',[0,0,0],[j*tau/16,0,0]);
    for(const [x,w] of [[0,14],[100.33,21]]) {
      formed(sector,m.under,[[x-w,490],[x+w,490],[x+w*.7,501],[x+w*.7,516],[x+w,530],
        [x-w,530],[x-w*.7,516],[x-w*.7,501]],74,curve,[0,0,0],[0,Math.PI/2,0],2);
    }
    for(const d of sides){
      const shell=group(sector,'Splice plate',[41*d,0,0],[0,Math.PI/2,0]);
      formed(shell,m.skin,[[-90,534],[89,534],[97,522],[96,488],[77,478],[61,478],[63,495],
        [72,503],[69,518],[-66,518],[-76,508],[-72,487],[-89,486],[-98,498],[-99,519]],7,curve,undefined,undefined,4);
      formed(shell,m.skin,[[-22,528],[22,528],[9,514],[9,500],[17,493],[-17,493],[-9,499],[-9,514]],
        8,curve,undefined,undefined,2);
      formed(shell,m.skin,[[-77,496],[69,496],[64,486],[-70,486]],6,curve,undefined,undefined,3);
      for(const [x,y,r] of [[0,508,4.3],[82,514,5.4],[-84,506,3.6]])
        rivet(shell,m,curve(x,y,d*4),r,'z',m.bearing);
    }
  }
  for(let j=0;j<144;j++) {
    const block=group(h,'Traction block',[0,0,0],[tau*j/144,0,0]);
    panel(block,m.rubber,[[-31,544],[-31,552],[-25,559],[-13,563.7],[13,563.7],
      [25,559],[31,552],[31,544]],21.2,.76);
    box(block,m.gun,[0,469,0],[13,9,11]);
    box(block,m.gun,[0,469,10],[13,9,4]);
  }
  return h;
}

function idler(g,m,z) {
  const h=group(g,'Guide roller',[0,-drop,z]);
  h.userData.radius=roller;
  cylinder(h,m.black,[0,0,0],roller-6,75,'x',roller-6,64);
  for(const s of sides) {
    cylinder(h,m.bearing,[s*15.5,0,0],roller,14,'x',roller,128);
    cylinder(h,m.under,[s*38,0,0],71,9,'x',71,40);
    cylinder(h,m.black,[s*44,0,0],45,13.6,'x',45,40);
    for(let j=0;j<12;j++) {
      const angle=j*tau/12;
      rivet(h,m,[s*43,60*Math.cos(angle),60*Math.sin(angle)],4,'x',m.edge);
    }
  }
}

function cover(g,m) {
  const h=group(g,'Idler cover',[station,-drop,20]);
  panel(h,m.skin,[[-85,37],[103,111],[144,20],[123,-105],[68,-149],[-67,-84],[-85,-28]],21,3.1);
  panel(h,m.under,[[53,32],[110,66],[128,21],[108,-86],[72,-120],[23,-94],[64,-55],[76,-6]],4,1.42,[0,0,32]);
  panel(h,m.verde,[[65,31],[106,53],[118,21],[102,-80],[72,-108],[42,-92],[77,-47],[85,-5]],5,1.7,[0,0,34]);
  cylinder(h,m.black,[0,0,32],75,13,'z',72,48);
  cylinder(h,m.bearing,[0,0,39],70,8,'z',69,48);
  cylinder(h,m.edge,[0,0,46],68,14,'z',64,48);
  ring(h,m.under,[0,0,52],51,3.6,'z',40);
  cylinder(h,m.black,[0,0,53],48,4,'z',47,40);
  cylinder(h,m.bearing,[0,0,55],43,4,'z',42,40);
  for(const y of [-14,14])box(h,m.under,[0,y,57],[84,12,8],2);
  box(h,m.edge,[0,0,58],[82,12,6],1.1);
  fasteners(h,m,[94,28,37],[74,-79,37],3,5,'z',m.bearing);
  for(const [x,y] of [[115,11],[107,-24],[13,-81],[-66,-46],[-62,34]])
    rivet(h,m,[x,y,32],5.3,'z');
}

function wall(g,m) {
  const h=group(g,'Guide plate',[60,0,0],[0,Math.PI/2,0]);
  h.scale.z=.47;
  // Upper guard, axle tie and narrow return link leave two windows.
  const bow=[[-379,-137],[-236,-109],[0,-88],[236,-109],[379,-137],
    [302,-180],[184,-132],[0,-119],[-184,-132],[-302,-180]];
  panel(h,m.skin,bow,32,3.3);
  panel(h,m.edge,[[-282,-116],[-162,-102],[0,-88],[162,-102],[282,-116],
    [261,-125],[0,-101],[-261,-125]],12,2.2,[0,0,12]);
  panel(h,m.under,[[-288,-186],[-203,-213],[203,-213],[288,-186],[288,-294],[204,-263],[-204,-263],[-288,-294]],31,3.1);
  panel(h,m.skin,[[-265,-198],[-198,-218],[198,-218],[265,-198],[265,-276],[195,-255],[-195,-255],[-265,-276]],9,2.2,[0,0,16]);
  panel(h,m.verde,[[-247,-339],[247,-339],[284,-377],[-284,-377]],23,2.1);
  box(h,m.edge,[0,-347,12],[443,12,8],1.44);
  fasteners(h,m,[-185,-237,20],[185,-237,20],5,3.6);
  for(const s of sides) {
    const end=group(h,'Guard horn');
    end.scale.x=s;
    panel(end,m.under,[[203,-202],[387,-133],[549,-176],[428,-432],[249,-367],[199,-276]],31,3.3);
    panel(end,m.skin,[[359,-154],[562,-176],[434,-430],[346,-396],[404,-342],[427,-213]],12,2.7,[0,0,17]);
    panel(end,m.edge,[[435,-165],[567,-181],[560,-198],[421,-182]],11,1.91,[0,0,22]);
    cover(end,m);
    for(let k=0;k<3;k++)rivet(end,m,[477-15*k,-203-31*k,22],4.2);
  }
}

export function wheel(g,m) {
  // The outside lip contacts the deck first on a canted wheel.
  const y=tread*Math.cos(cant)+lip*Math.sin(cant);
  const h=group(g,'Hoop drive',[498,y,0],[0,0,-cant]);
  hoop(h,m);
  const base=group(h,'Guide housing');
  for(const d of sides) {
    const half=group(base,'Guide cheek');
    half.scale.x=d;
    wall(half,m);
    idler(h,m,d*station);
    // The deflectors span both side plates beyond the swept tyre.
    const tip=group(base,'Guide collar');
    tip.scale.z=d;
    const armor=group(tip,'End shield',[0,-304,510],[.462,0,0]);
    box(armor,m.under,[0,0,0],[143,289,32],5.35);
    box(armor,m.skin,[0,0,12],[133,299,18],4.1);
    box(armor,m.verde,[0,2,23],[96,262,13],3.72);
    for(const s of sides) {
      box(armor,m.edge,[s*53,0,25],[11,276,14],1.94);
      fasteners(armor,m,[s*53,-123,32],[s*53,123,32],4,3);
    }
  }
  return h;
}

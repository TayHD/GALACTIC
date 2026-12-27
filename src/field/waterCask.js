import {box,cylinder,group,ring,sides,surface,tau,tube} from '../model/geometry.js';
import {metal} from '../machines/hardware.js';
import {hinge,inventoryTag,screw,translate,turned} from './hardware.js';

function pull(g,m,c,s){
  const carrier=group(g,'Ring bracket',undefined,[0,s>0?0:Math.PI,0]);
  const fix=group(carrier,'Saddle',[0,483,186]);
  box(fix,m.frame,[0,-1,-16],[37,43,8],2.37,[-.296,0,0]);
  box(fix,m.cover,[0,0,-9],[18,23,23],2.27);
  cylinder(fix,m.edge,[0,0,0],11.5,17,'x',11.5,24);
  cylinder(fix,m.dark,[0,0,0],8,23,'x',8,20);
  for(const d of sides)screw(fix,m,[d*11,-12,-8],4.7,.47*d);

  const handle=hinge(fix,'Lifting eye',[0,0,0],s===1?'ring_front':'ring_back','x',
    c.rings==='down'?0:-90,{seat:0,carry:-90,raise:0,open:0});
  const path=[[-6,0,0]];
  for(const d of sides)for(let j=0;j<=8;j++){
    const a=tau/2*j/8;
    const y=23*(1+(d<0?-1:1)*Math.cos(a));
    path.push([d*(20+23*Math.sin(a)),-y,y*.183]);
  }
  path.push([6,0,0]);
  tube(handle,m.edge,path,5.59,false,10,3);
  cylinder(handle,m.edge,[0,0,0],5.59,19,'x',5.59,16);
}

// Build a real eccentric opening through the top instead of putting a
// dark disc on a solid cap. Rings on either side of the opening leave
// the seal visible through the threaded plug's full withdrawal.
function access(g,m,c){
  const edge=[[559,148,0,0],[559,142,0,0],[559,21,90,-4],[558,18,90,-4],
    [550,18,90,-4],[548,22,90,-4],[548,142,0,0],[548,148,0,0],[559,148,0,0]];
  surface(g,m.paint,64,edge.length-1,(u,v,i,j)=>{
    const [y,r,x,z]=edge[j];
    return [x+r*Math.sin(u*tau),y,z+r*Math.cos(u*tau)];
  },{wrap:true});
  const collar=group(g,'Fill port',[90,559,-4]);
  turned(collar,m.frame,[[-3,24],[0,26],[6,26],[8,24],[8,18],[6,16],[-3,16]],40,true);
  turned(collar,m.seal,[[7,17],[7,24],[9,24],[10,23],[10,17]],40,true);
  const stop={seat:[0,0,0],raise:[0,92,0],carry:[0,0,0],open:[-165,13,14]};
  const plug=translate(collar,'Stopper',[0,10,0],'plug',stop[c.plug],stop);
  cylinder(plug,m.dark,[0,-10,0],13.84,26,'y',13.84,36);
  for(let j=-3;j<0;j++)ring(plug,m.edge,[0,j*6,0],14,1.16,'y',32);
  cylinder(plug,m.edge,[0,3,0],26,6,'y',25,12);
  cylinder(plug,m.frame,[0,7,0],18,4,'y',17,12);
  box(plug,m.seal,[0,9,0],[23,2.1,5],.77,[0,.58,0]);
}

export function waterCask(g,m,c){
  m.waterLine=metal('Water marker',0x467589,.43,.31,1.13);
  turned(g,m.paint,[[8,139],[48,147],[56,151],[79,162],[109,173],[142,182],
    [186,190],[236,196],[267,198],[312,198],[353,196],[397,190],[444,180],
    [484,168],[518,155],[529,150],[557,149],[557,145],[518,141],[454,164],
    [361,178],[250,177],[163,165],[67,134],[22,123]],80).name='Cask shell';
  turned(g,m.cover,[[529,148],[529,154],[532,157],[575,157],[579,154],
    [579,148],[577,146],[530,146]],80,true).name='Top rim';
  turned(g,m.cover,[[3,143],[3,151],[7,156],[46,156],[50,154],[51,143]],80,true);
  turned(g,m.seal,[[0,138],[0,152],[2,153],[5,152],[6,136]],80,true);
  turned(g,m.dark,[[527,148],[527,152],[530,153],[531,149]],80,true);
  turned(g,m.frame,[[49,149],[50,153],[53,153],[54,150]],80,true);
  for(const y of [544,563])
    turned(g,m.waterLine,[[y,156],[y,158],[y+7,158],[y+8,156]],80,true);

  // Each pad sits on the belly and has its own pressed border. Flat
  // fronts give these two courses a faceted highlight around the curve.
  for(const d of sides){
    const row=group(g,'Cask course',[0,289+d*35.5,0]);
    for(let j=0;j<24;j++){
      const tile=group(row,'Cask tile',undefined,[0,j*tau/24,0]);
      box(tile,m.frame,[0,0,200],[41,58,15],2.06);
      box(tile,m.cover,[0,0,207],[34.5,51,4],1.7);
    }
  }
  for(const s of sides)pull(g,m,c,s);
  const plate=group(g,'Water tag',[0,397,-190],[.178,Math.PI,0]);
  box(plate,m.cover,[0,0,-2],[107,42,11],2.25);
  inventoryTag(plate,m,[0,0,4.31],1.25);
  access(g,m,c);
}

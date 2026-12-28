import {ExtrudeGeometry,Path,Shape,Vector2} from 'three';
import {group,mesh,sides} from '../../model/geometry.js';
import {translate} from '../hardware.js';
import {M} from '../base/kit.js';
import {droidFinish,droidParts,weathered} from './kit.js';

// Front of a deployment hall, after the gate wall of the mobile command
// center in The Clone Wars: a leaning ribbed wall with round bolsters on top
// and a gate between two piers. The split round door slides into the wall.
// Droids march out toward +Z. A closed hangar body with a ribbed roof stands
// behind the front.
export const gate={half:2.7,high:5.7,travel:2.72},hangar={half:12,deep:14,high:6,back:-2.7};
export function sepHall(g,m,c) {
  droidFinish(m);
  const {lod,fine,n,S,box,cyl,plates,horn,line,beam,bolts,worn}=droidParts(m,c),H=6.4,back=-2.7;
  // Wall on both sides of the gate: a leaning face in bays, then the ribs.
  for(const e of sides) {
    const w=group(g,'Ribbed wall',[e*8.1*M,0,0]);
    const lean=y=>.95-.8*y/H,x0=-3.45,x1=3.5,bays=n(6,6,3,1);
    for(let i=0;i<bays;i++){const a=x0+(x1-x0)*i/bays,b=x0+(x1-x0)*(i+1)/bays,ys=n([0,1.1,5.2,H],[0,1.1,5.2,H],[0,1.1,5.2,H],[0,H]);plates(w,m.plate,ys.slice(1).map((y,j)=>[[a,ys[j],lean(ys[j])],[b,ys[j],lean(ys[j])],[a,y,lean(y)],[b,y,lean(y)]]));}
    box(w,m.iron,[0,H/2,(back+.1)/2],[6.95,H-.04,-back+.1]);
    for(let i=0;i<6;i++) {
      const x=e*(-3.05+i*1.24);
      box(w,m.steel,[x,H/2,.68],[.44,H,.6],.07,[-.125,0,0]);
      box(w,m.brown,[x,.42,1.18],[.66,.84,.66],.06);
      fine(1,()=>{box(w,m.iron,[x,1.05,1.12],[.54,.12,.5],.02);box(w,m.iron,[x,5.7,.52],[.54,.3,.62],.03,[-.125,0,0]);});
    }
    fine(1,()=>{for(let i=0;i<5;i++){const x=e*(-2.43+i*1.24);box(w,i%2?m.iron:m.steel,[x,2.3,lean(2.3)+.02],[.62,1.5,.1],.02,[-.125,0,0]);box(w,i%2?m.iron:m.steel,[x,4.3,lean(4.3)+.02],[.62,1.3,.1],.02,[-.125,0,0]);if(i%2)for(let q=0;q<5;q++)box(w,m.steel,[x,1.8+q*.25,lean(1.8+q*.25)+.08],[.52,.07,.07],0,[.4,0,0]);}});
    fine(2,()=>{for(let i=0;i<5;i+=2)box(w,m.glow,[e*(-2.43+i*1.24),3.3,lean(3.3)+.03],[.42,.08,.06]);});
    // Man-high detail in the bays: covers with bolts, hoses, a pipe along the
    // foot, and low lamps, teal and red in turn.
    for(let i=0;i<5;i++) {
      const x=e*(-2.43+i*1.24),at=(y,d)=>[x,y,lean(y)+d],r=[-.125,0,0];
      fine(2,()=>box(w,i%2?m.ray:m.glow,at(.62,.1),[.46,.09,.1],0,r));
      fine(1,()=>{
        box(w,m.steel,at(1.12,.05),[.7,.5,.1],.02,r);
        for(const y of [.95,1.29])bolts(w,[x-.27,y,lean(y)+.12],[x+.27,y,lean(y)+.12],3);
        box(w,m.brown,at(.3,.08),[.74,.34,.14],.03,r);
        for(const y of [1.68,2.92])bolts(w,[x-.24,y,lean(y)+.08],[x+.24,y,lean(y)+.08],2);
        if(i%2)line(w,m.tyre,[[x-.2,1.5,lean(1.5)+.1],[x-.24,1.1,lean(1.1)+.26],[x-.05,.7,lean(.7)+.3],[x+.2,.42,lean(.42)+.22]],.04,7,4);
        else {box(w,m.iron,at(2.35,.12),[.34,.5,.12],.03,r);box(w,m.bare,at(2.35,.2),[.2,.06,.04],0,r);line(w,m.tyre,[[x+.1,2.08,lean(2.08)+.14],[x+.16,1.75,lean(1.75)+.2],[x+.05,1.4,lean(1.4)+.12]],.03,6,4);}
      });
      worn(w,[x-.36,.47,lean(.47)+.16],[x+.36,.47,lean(.47)+.16],i*7+e);worn(w,[x-.3,3.06,lean(3.06)+.075],[x+.3,3.06,lean(3.06)+.075],i*5+e+40);
    }
    for(let i=0;i<6;i++) {
      const x=e*(-3.05+i*1.24);
      bolts(w,[x-.22,.25,1.53],[x+.22,.25,1.53],3);bolts(w,[x-.22,.62,1.53],[x+.22,.62,1.53],3);
      worn(w,[x-.31,.79,1.515],[x+.31,.79,1.515],i+e*9+60);worn(w,[x-.31,.08,1.515],[x+.31,.08,1.515],i+e*9+80);
      fine(1,()=>{for(const y of [1.9,3.4])box(w,m.iron,[x,y,1.38-y*.125],[.5,.1,.06],.01,[-.125,0,0]);});
    }
    fine(1,()=>{line(w,m.iron,[[-3.4,.12,1.66],[0,.12,1.7],[3.4,.12,1.66]],.07,7,2);for(let i=0;i<6;i++)box(w,m.bare,[-2.9+i*1.18,.12,1.66],[.1,.22,.24],.02);});
    // Top: a brown sill, four bolsters, and the roof of the hall behind.
    box(w,m.brown,[0,H+.1,-.35],[7.1,.4,2.0],.07);
    for(let i=0;i<4;i++) {
      const s=group(w,'Bolster',[(-2.52+i*1.68)*M,(H+.56)*M,-650]);
      cyl(s,m.steel,[0,0,0],.72,1.5,'x',.72,n(48,64,56,44));
      fine(1,()=>{for(const q of sides)cyl(s,m.brown,[q*.6,0,0],.75,.16,'x',.75,64);box(s,m.iron,[0,.7,0],[.7,.1,.5],.02);});
    }
    box(w,m.plate,[0,H-.06,-1.95],[6.95,.16,1.5]);
    fine(2,()=>{box(w,m.iron,[-1.6,H+.16,-2.0],[1.7,.34,1.0],.05);box(w,m.steel,[1.5,H+.12,-2.0],[2.4,.26,.9],.05);});
    fine(1,()=>{for(let q=0;q<6;q++)box(w,m.steel,[-2.25+q*.26,H+.35,-2.0],[.08,.05,.8]);line(w,m.iron,[[.2,H+.1,-1.55],[1.5,H+.1,-1.5],[3.2,H+.1,-1.55]],.08,6,2);});
    // Buttress at the outer end, flaring to the ground.
    const s=group(g,'End buttress',[e*11.6*M,0,-850],[0,e*Math.PI/2,0]);
    horn(s,m.brown,[[0,.4+1.0,3.7,1.5],[1.2,.75,3.5,.9],[3.5,.35,3.3,.6],[7.3,.12,2.9,.5]]);
    fine(2,()=>horn(s,m.steel,[[.5,1.24,2.3,.2],[1.3,.8,2.2,.12],[3.5,.42,2.1,.12],[6.6,.22,1.9,.12]]));
  }
  // Gate: two piers and a lintel with three lamps.
  const G=group(g,'Gate',[0,0,600]);
  for(const e of sides) {
    box(G,m.steel,[e*4.1,3.7,-.9],[1.6,7.4,3.2],.14,undefined,[.82,.86]);
    box(G,m.brown,[e*4.1,7.52,-.9],[1.6,.42,2.9],.1);
    fine(2,()=>{box(G,m.brown,[e*4.1,.5,.62],[1.8,1.0,.5],.08);box(G,m.iron,[e*4.1,3.6,.62],[.7,3.6,.14],.04,[-.03,0,0]);});
    box(G,m.glow,[e*4.1,3.6,.71],[.14,2.8,.06],0,[-.03,0,0]);
    fine(1,()=>{for(const y of [1.5,5.8])box(G,m.steel,[e*4.1,y,.66],[1.1,.2,.2],.03);box(G,m.iron,[e*4.1,7.78,-.9],[.8,.14,1.6],.03);});
  }
  for(const e of sides) {
    // Piers at eye height: a control panel, bolted covers, hoses, a red lamp.
    worn(G,[e*4.1-.88,.97,.875],[e*4.1+.88,.97,.875],e+3);worn(G,[e*4.1-.88,.05,.875],[e*4.1+.88,.05,.875],e+5);
    bolts(G,[e*4.1-.74,.5,.88],[e*4.1+.74,.5,.88],7,'z',.045);
    fine(2,()=>box(G,m.ray,[e*4.1,.75,.88],[.5,.09,.05]));
    fine(1,()=>{
      for(const x of sides){box(G,m.plate,[e*4.1+x*.58,2.0,.64],[.3,1.5,.08],.02,[-.03,0,0]);for(const y of [1.35,2.65])bolts(G,[e*4.1+x*.58-.08,y,.7],[e*4.1+x*.58+.08,y,.7],2);box(G,m.plate,[e*4.1+x*.58,4.0,.58],[.3,1.7,.08],.02,[-.03,0,0]);}
      box(G,m.iron,[e*3.5,1.45,.72],[.34,.5,.16],.03);box(G,m.glow,[e*3.5,1.55,.81],[.2,.16,.02]);box(G,m.ray,[e*3.5,1.33,.81],[.06,.06,.03]);
      for(const x of [.62,.74])line(G,m.tyre,[[e*4.1+e*x,2.9,.66],[e*4.1+e*(x+.05),1.8,.76],[e*4.1+e*x,1.1,.9],[e*4.1+e*(x+.1),.3,1.0],[e*4.1+e*(x+.3),.1,1.1]],.045,7,4);
    });
  }
  // A lit frame round the gate. It stays at every level.
  {const k=n(40,24,14,10),q0=gate.half+.26,q1=gate.half+.36;
    S(G,m.glow,k,1,(u,v)=>{const a=u*Math.PI,q=v?q1:q0;return [Math.cos(a)*q,2.88+Math.sin(a)*q,.09];},{reverse:true});
    for(const e of sides)box(G,m.glow,[e*(q0+.05),1.5,.06],[.1,2.76,.07]);}
  fine(2,()=>{for(const e of sides)for(let i=0;i<4;i++)box(G,m.glow,[e*3.12,.21,.75+i*.6],[.12,.05,.3]);});
  worn(G,[-3.3,.185,2.78],[3.3,.185,2.78],11,true);
  bolts(G,[-3.1,.19,2.6],[3.1,.19,2.6],14,'y',.04);
  box(G,m.steel,[0,6.62,-.95],[7.0,1.75,2.4],.16);
  box(G,m.brown,[0,7.62,-1.0],[5.2,.55,1.9],.12);
  for(const x of [-.75,0,.75])box(G,m.glow,[x,6.8,.27],[.44,.32,.06],.01);
  fine(2,()=>{box(G,m.iron,[0,6.8,.24],[2.6,.7,.06],.02);for(const e of sides)box(G,m.plate,[e*2.35,6.65,.26],[1.5,1.0,.1],.03);});
  fine(1,()=>{for(const x of [-1.6,0,1.6])box(G,m.iron,[x,7.93,-1.0],[.9,.12,1.1],.03);for(const e of sides)for(let q=0;q<4;q++)box(G,m.iron,[e*2.35,6.35+q*.2,.33],[1.2,.06,.05]);});
  // Hall behind the gate: dark walls, frames and strips of teal light.
  box(G,m.void,[0,2.85,-3.2],[6.9,5.7,.1]);
  box(G,m.iron,[0,5.74,-1.95],[6.9,.1,2.5]);
  for(const e of sides){box(G,m.iron,[e*3.36,2.85,-1.95],[.1,5.7,2.5]);box(G,m.glow,[e*2.95,2.85,-3.1],[.1,4.6,.08]);fine(2,()=>box(G,m.steel,[e*3.15,2.85,-2.6],[.34,5.7,.3],.04));}
  fine(2,()=>box(G,m.steel,[0,5.5,-2.6],[6.4,.34,.3],.04));
  box(G,m.glow,[0,5.62,-1.7],[4.2,.08,.12]);
  box(G,m.iron,[0,.09,-.2],[6.7,.18,6.0],.04);
  fine(1,()=>{for(let q=0;q<9;q++)box(G,m.steel,[0,.195,2.4-q*.55],[5.2,.03,.08]);for(const e of sides)box(G,m.brown,[e*2.95,.2,.6],[.24,.06,4.2],.01);});
  // The opening has a round head, so that the closed leaves fill it.
  const frame=new Shape([[-3.36,0],[3.36,0],[3.36,5.8],[-3.36,5.8]].map(([x,y])=>new Vector2(x*M,y*M))),hole=new Path(),r=gate.half;
  hole.moveTo(-r*M,.02*M);hole.lineTo(r*M,.02*M);hole.lineTo(r*M,2.88*M);hole.absarc(0,2.88*M,r*M,0,Math.PI,false);hole.lineTo(-r*M,.02*M);frame.holes.push(hole);
  mesh(G,new ExtrudeGeometry(frame,{depth:260,bevelEnabled:false,curveSegments:n(40,24,14,8)}),m.iron,[0,0,-240]);
  fine(2,()=>{const k=n(40,24,14,8);S(G,m.brown,k,3,(u,v,i,j)=>{const a=u*Math.PI,[q,h]=[[r+.02,.02],[r+.02,.1],[r+.24,.1],[r+.24,.02]][j];return [Math.cos(a)*q,2.88+Math.sin(a)*q,h];},{reverse:true});for(const e of sides)box(G,m.brown,[e*(r+.13),1.45,.06],[.22,2.86,.08]);});
  // Door leaves on joints. Closed, they make one round ribbed shield.
  const shut=c.doors==='closed',at=v=>[v*M,0,0];
  for(const e of sides) {
    const leaf=translate(G,e>0?'Left door':'Right door',[0,2880,-700],e>0?'door_l':'door_r',at(shut?0:e*gate.travel),{open:at(e*gate.travel),closed:at(0)});
    const D=new Shape();D.moveTo(0,-2.85*M);
    // Square below the middle line, so that a closed gate leaves no gaps.
    D.lineTo(2.9*M,-2.85*M);D.lineTo(2.9*M,0);D.absarc(0,0,2.9*M,0,Math.PI/2,false);D.lineTo(0,-2.85*M);
    const s=group(leaf,'Door leaf',[0,0,0],[0,e>0?0:Math.PI,0]),z=e>0?0:-300;
    mesh(s,new ExtrudeGeometry(D,{depth:300,bevelEnabled:false,curveSegments:n(28,18,10,6)}),m.steel,[0,0,z]);
    const f=group(leaf,'Door face',[0,0,300]),pt=(a,r)=>[e*Math.cos(a)*r,Math.sin(a)*r];
    const arcs=(mat,r,w,z0,k)=>S(f,mat,k,3,(u,v,i,j)=>{const a=-Math.PI/2+u*Math.PI,[q,h]=[[r-w,0],[r-w,z0],[r+w,z0],[r+w,0]][e>0?3-j:j],[x,y]=pt(a,q);return [x,y,h];});
    arcs(m.brown,2.62,.14,.12,n(36,24,14,8));
    fine(2,()=>{arcs(m.brown,1.5,.11,.1,n(36,22,12));for(const a of [-.85,0,.85]){const [x,y]=pt(a,2.05),k=group(f,'Door spoke',[x*M,y*M,0],[0,0,e*a]);box(k,m.iron,[0,0,.05],[.95,.34,.12],.03);}});
    fine(1,()=>{const [x]=pt(0,.55);S(f,m.iron,20,1,(u,v)=>{const a=-Math.PI/2+u*Math.PI,[px,py]=pt(a,(e>0?v:1-v)*.95);return [px,py,.05];},{reverse:true});box(f,m.glow,[x,0,.09],[.5,.16,.05]);for(const a of [-1.2,-.42,.42,1.2]){const [px,py]=pt(a,2.05);box(f,m.steel,[px,py,.04],[.3,.3,.1],.02,[0,0,a]);}});
  }
  // Hangar body: leaning side walls and a sloping roof between heavy ribs.
  const {half:X,deep,high:T,back:z0}=hangar,z1=z0-deep,B=group(g,'Hangar body');
  const line2=[[X,0],[X-.75,3.4],[6.4,T-.35],[0,T-.1]],full=[...line2,...line2.slice(0,3).reverse().map(([x,y])=>[-x,y])];
  const count=n(8,8,8,4),step=deep/count;
  for(let i=0;i<count;i++) {
    const a=z0-i*step,b=a-step;
    // Panels alternate in two blues, so the roof reads from above.
    // The baked shade under the ribs sits on corners. Two more rows of them
    // keep the open middle of a panel light.
    const cuts=n([0,.3,.7,1],[0,.3,.7,1],[0,.3,.7,1],[0,1]).map(t=>a+(b-a)*t);
    plates(B,i%2?m.plate:m.steel,cuts.slice(1).flatMap((v,k)=>full.slice(1).map((q,j)=>{const p=full[j],u=cuts[k];return [[p[0],p[1],u],[p[0],p[1],v],[q[0],q[1],u],[q[0],q[1],v]];})));
  }
  plates(B,m.plate,[[[-X,0,z1],[X,0,z1],[-X+.75,3.4,z1],[X-.75,3.4,z1]],[[-X+.75,3.4,z1],[X-.75,3.4,z1],[-6.4,T-.35,z1],[6.4,T-.35,z1]],[[-6.4,T-.35,z1],[6.4,T-.35,z1],[0,T-.1,z1],[0,T-.1,z1]]].map(([a,b,c2,d])=>[b,a,d,c2]));
  const ribs=n(9,9,9,5);
  for(let i=0;i<ribs;i++) {
    const z=z0-.25-(deep-.5)*i/(ribs-1),r=group(B,'Hangar rib',[0,0,z*M]);
    for(let j=1;j<full.length;j++){const p=full[j-1],q=full[j],o=.1;beam(r,m.brown,[p[0]*1.004,p[1]+(p[1]?o:0),0],[q[0]*1.004,q[1]+(q[1]?o:0),0],.3,.42,n(.05,.05,0,0));}
    fine(2,()=>{for(const e of sides)box(r,m.iron,[e*(X+.08),.4,0],[.6,.8,.7],n(.06,.06,0));});
  }
  // On the roof: a ridge duct, vents and two sunken lines of light.
  box(B,m.iron,[0,T+.1,(z0+z1)/2],[1.3,.4,deep-1.6],.08);
  for(const e of sides) {
    box(B,m.glow,[e*3.2,T-.16,(z0+z1)/2],[.12,.1,deep-3]);
    fine(2,()=>{for(const i of [1,3,5]){const s=group(B,'Roof vent',[e*4.9*M,(T-.22)*M,(z0-(i+.5)*step)*M],[0,0,-e*.05]);box(s,m.iron,[0,.14,0],[1.6,.34,1.1],.05);fine(1,()=>{for(let q=0;q<5;q++)box(s,m.steel,[-.6+q*.3,.33,0],[.09,.05,.9]);});}});
    fine(2,()=>{for(let i=0;i<4;i++)box(B,i%2?m.ray:m.glow,[e*(X-.12),1.0,z0-(i*2+.5)*step],[.08,.1,.5],0,[0,0,e*.21]);});
    fine(1,()=>{line(B,m.iron,[[e*(X-.28),1.8,z0-.4],[e*(X-.28),1.8,(z0+z1)/2],[e*(X-.28),1.8,z1+.4]],.09,7,2);for(let i=0;i<8;i++)box(B,m.steel,[e*(X-.42),2.4,z0-(i+.5)*step],[.12,.9,1.0],.02,[0,0,e*.21]);});
  }
  fine(2,()=>{for(const x of [-5,0,5])box(B,m.iron,[x,2.2,z1-.04],[2.4,1.6,.12],.03);});
  weathered(g,[m.steel,m.plate,m.brown]);
}

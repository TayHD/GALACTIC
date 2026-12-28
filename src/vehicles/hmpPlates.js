import {mix,tau} from '../model/geometry.js';
import {plating} from './panels.js';

// The dish of the smooth HMP as separate thick plates. Between two of them the
// dark frame shows, wide enough to read from the play camera. Covers, coolers
// and open works lie sunk between them. A bearing runs from the bow (0) to the
// stern (PI); distances are in modeling units from the hub.
const LIFT=7,GAP=8;

export function dishPlates(h,m,{onTop,polar,R,gap,corner,reach},fine) {
  // du cross dv has to point up: V runs along the bearing, U outward.
  const p=plating(h,(u,v)=>onTop(...polar(u,v)));
  const plate=(mat,r0,r1,a0,a1,lift=LIFT,depth=lift+1)=>{
    const n=fine?1:.6,nu=Math.max(1,Math.ceil((r1-r0)/60*n)),nv=Math.max(2,Math.ceil((a1-a0)*(r0+r1)/2/75*n));
    // The joint keeps one width whatever its distance from the hub.
    const g=GAP/2/((r0+r1)/2);
    p.tile(mat,r0+GAP/2,r1-GAP/2,a0+g,a1-g,lift,nu,nv,depth);
  };
  const [bow,stern]=[Math.PI/2-gap(R)-.03,Math.PI/2+gap(R)+.03],rim=R-9;
  // Inner course, broken by coolers beside the fan.
  plate(m.skin,338,440,.32,.74);cooler(p,m,338,440,.74,1.12,fine);plate(m.skin,338,545,1.12,1.92);
  cooler(p,m,338,440,1.92,2.3,fine);plate(m.skin,338,440,2.3,Math.PI);
  // Middle course.
  plate(m.skin,440,594,.24,.62);plate(m.pale,440,600,.62,1.12);
  plate(m.skin,440,600,1.95,2.24);works(p,m,440,560,2.24,2.62,fine);plate(m.skin,560,600,2.24,2.62);plate(m.skin,440,600,2.62,Math.PI);
  // Outer course down to the rim. Navy marks the shoulder and the quarter.
  plate(m.skin,600,rim,corner+.05,.98);plate(m.navy,600,rim,.98,bow);
  plate(m.navy,600,rim,stern,2.14);plate(m.skin,600,rim,2.14,2.44);plate(m.pale,600,700,2.44,2.78);plate(m.skin,600,700,2.78,Math.PI);
  // What is left beside the well, and the wedge behind the straight bow.
  plate(m.skin,545,600,1.12,1.31);
  const last=corner+.05,wedge=plating(h,(u,v)=>{const a=mix(.32,last-.007,v);return onTop(...polar(mix(604,(a<corner?reach(a):R)-9,u),a));});
  wedge.tile(m.skin,0,1,0,1,LIFT,fine?3:2,fine?8:5,LIFT+1);
  return p;
}
function cooler(p,m,r0,r1,a0,a1,fine) {
  const g=GAP/2/r0;
  p.tile(m.black,r0,r1,a0,a1,1.5,2,4,0);
  const n=fine?11:7;
  for(let i=0;i<n;i++) {
    const a=mix(a0+g*2,a1-g*2,(i+.5)/n),w=(a1-a0)/n*.27;
    p.tile(m.edge,r0+8,r1-8,a-w,a+w,8,1,1,6);
  }
}
function works(p,m,r0,r1,a0,a1,fine) {
  p.tile(m.black,r0,r1,a0,a1,1.5,2,4,0);
  for(const [r,w] of [[462,7],[486,5],[540,8]])p.tile(m.gun,r-w,r+w,a0+.015,a1-.015,7,1,fine?6:3,6);
  for(const [a,b] of [[.12,.36],[.6,.86]])p.tile(m.pale,470,530,mix(a0,a1,a),mix(a0,a1,b),11,1,2,10);
}

/** Six plates round the fan, on the dark collar. */
export function collarPlates(g,m,onTop,polar,fine) {
  const p=plating(g,(u,v)=>onTop(...polar(u,v)));
  for(let i=0;i<6;i++)p.tile(m.charcoal,206,324,(i+.5)/6*tau+.022,(i+1.5)/6*tau-.022,6,fine?3:2,fine?9:5,7);
}

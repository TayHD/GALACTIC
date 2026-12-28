import {Color} from 'three';
import {cloud,rubbed,soiled,sooted,weather} from './weather.js';

// Marks that follow the shape of the TX-130: road dust that rises from the
// skirts, dirt along the foot of each plate and soot behind the muzzles. The
// general wear of the paint belongs to the game.
const metres=8.2/1669,bone=0xead8c4,plate=0xdcc9b5,oxblood=0x723931,sand=0xa88862;
const step=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
const toward=(from,to)=>{const a=new Color(from),b=new Color(to);return [b.r/a.r,b.g/a.g,b.b/a.b];};
// Soot as [x, y, z, reach, drag, length] in metres in the space of the hull.
const smoke=[];
for(const s of [-1,1])smoke.push([s*1.58,1.2,.55,.42,[0,.1,-1],2.4],[s*1.95,.6,-3.35,.34,[0,.3,1],1.6],[s*2.4,.45,-.8,.3,[0,.2,-1],1.7]);
smoke.push([0,2.05,-1.35,.3,[0,.2,-1],1.8]);

export function saberWeather(root,g,m) {
  root.userData.finish={undercoat:'#'+bone.toString(16),cloud:.6,satin:.3};
  const dusty=(tint,base)=>{
    // Red under dust stays red, only duller.
    const f=toward(base,base===oxblood?0x7d5a45:sand);
    return (p,low,tall)=>{
      // Thickest at the bow and the foot of the skirts.
      const rise=.42+.3*cloud(p[0]*1.1+3,1,p[2]*1.1)+.16*step(1,4,p[2]);
      const k=.72*step(rise,.02,p[1])*(.55+.6*cloud(p[0]*3.4,p[1]*3,p[2]*3.4+7));
      return tint(p,low,tall).map((v,i)=>v*(1+(f[i]-1)*Math.min(.85,k)));
    };
  };
  const wear=(tint,base)=>sooted(dusty(tint,base),smoke,0),red=rubbed(oxblood,0x8a5046,0x4a261f);
  weather(g,metres,new Map([[m.skin,wear(soiled(bone,0x7d6b5e),bone)],[m.low,wear(soiled(bone,0x7d6b5e),bone)],[m.edge,wear(soiled(plate,0x6b5b50),plate)],
    [m.band,wear(red,oxblood)],[m.line,wear(red,oxblood)],[m.worn,wear(red,oxblood)],[m.brown,()=>[1,1,1]],[m.rim,()=>[1,1,1]]]),.32);
}

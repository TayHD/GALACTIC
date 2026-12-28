import {group,sides,tau} from '../../model/geometry.js';
import {metal} from '../../machines/hardware.js';
import {droidFinish,droidParts,weathered} from './kit.js';

// Parked STAPs, light enough to stand about in a base. The form and all
// stations follow the full model in src/vehicles/stap.js, which is the one to
// ride and to shoot. These have no rider and no moving part.
// Points are in the units of that model, a thousandth, at twice the size.
const SIZE=2,HOVER=.1,LOWEST=.108;
export const stapRow=[[-2.25,.05,.03],[-.75,-.03,0],[.75,.02,.05],[2.25,-.06,.015]];

export function sepStaps(g,m,c) {
  droidFinish(m);
  const as=(name,color,rough=.58)=>{const mat=metal(name,color,rough,.2,.9);mat.userData.matter='paint';return mat;};
  m.skin=as('Bronze-brown shell',0x91674a);m.trim=as('Pale worn trim',0xb08c68);m.dusk=as('Dark brown shell',0x54443b);
  const {fine,n,S,box,cyl,face,line,beam}=droidParts(m,c);

  const one=(x,yaw,lift)=>{
    const h=group(g,'Parked STAP',[x*1000,(HOVER+lift-LOWEST*SIZE)*1000,0],[0,yaw,0]);h.scale.setScalar(SIZE);
    // A shell through rows of [station, half width, back, front] around the
    // upright axis, or [station, half width, low, high] along Z.
    const shell=(mat,rows,nu,along,pow=.8)=>S(h,mat,nu,rows.length-1,(u,v,i,j)=>{
      const [s,w,b,f]=rows[j],a=u*tau,p=t=>Math.sign(t)*Math.abs(t)**pow,X=w*p(Math.sin(a)),Q=(b+f)/2+(f-b)/2*p(Math.cos(a));
      return along?[X,Q,s]:[X,s,Q];
    },{wrap:true,reverse:along});

    // Keel --------------------------------------------------------------
    const every=[[.108,.001,-.066,-.064],[.109,.013,-.084,-.046],[.219,.017,-.056,.029],[.353,.022,-.045,.076],[.392,.022,-.065,.074],[.447,.024,-.06,.07],[.504,.026,-.057,.127],[.633,.044,-.055,.153],[.677,.058,-.056,.164],[.739,.036,-.055,.164],[.796,.071,.029,.159],[.834,.04,.068,.147],[.893,.017,.092,.124],[.925,.001,.107,.109]];
    shell(m.skin,n(every,every,[0,1,3,4,6,8,9,10,12,13].map(i=>every[i]),[0,1,3,6,8,10,13].map(i=>every[i])),n(40,14,8,5));
    cyl(h,m.dusk,[0,.164,-.068],.019,.14,'y',.021,n(32,12,7,4));
    fine(2,()=>box(h,m.dusk,[0,.565,-.056],[.041,.122,.016]));
    fine(1,()=>{for(let i=0;i<5;i++)box(h,m.bare,[0,.525+i*.02,-.065],[.033,.007,.006]);for(const e of sides){beam(h,m.dusk,[e*.0155,.14,-.03],[e*.0225,.35,.05],.006,.022);beam(h,m.trim,[e*.024,.4,.055],[e*.05,.67,.14],.005,.008);}});
    // Footrests with a pedal each -----------------------------------------
    for(const e of sides) {
      const P=[[0,-.078],[.139,-.141],[.191,-.127],[.228,-.084],[.223,-.07],[.038,.038],[0,.04]],y=x=>.471+.013*(1-x/.228),t=.012;
      const at=([a,z],d)=>[e*a,y(a)-d,z],q=[[0,1,6,5],[5,1,4,2],[4,2,4,3]];
      face(h,m.skin,q.map(r=>r.map(i=>at(P[i],0))),[0,1,0]);face(h,m.dusk,q.map(r=>r.map(i=>at(P[i],t))),[0,-1,0]);
      for(let i=0;i<5;i++){const a=P[i],b=P[i+1];face(h,m.trim,[[at(a,0),at(b,0),at(a,t),at(b,t)]],[e*(b[1]-a[1]),0,-(b[0]-a[0])]);}
      const pad=group(h,'Pedal',[e*149,498,-193],[-.738,0,0]);
      box(pad,m.iron,[0,-.01,0],[.06,.02,.165]);fine(2,()=>{box(pad,m.trim,[0,.003,.083],[.062,.022,.008]);});if(n(1,1,1,0))beam(h,m.dusk,[e*.1,.462,-.09],[e*.149,.49,-.185],.022,.014);
      fine(2,()=>beam(h,m.dusk,[e*.02,.442,-.063],[e*.156,.453,-.126],.02,.018));
      fine(1,()=>{for(let i=0;i<5;i++)box(pad,m.tyre,[0,.002,-.06+i*.03],[.052,.006,.014]);beam(h,m.iron,[e*.149,.45,-.12],[e*.149,.48,-.19],.05,.012);});
      // Turbine --------------------------------------------------------------
      const T=group(h,'Turbine',[e*94.5,752,11],[.127,0,0]),k=n(40,18,10,6);
      cyl(T,m.skin,[0,0,-.02],.065,.15,'z',.059,k);
      cyl(T,m.trim,[0,0,.07],.0585,.034,'z',.052,k);cyl(T,m.dusk,[0,0,-.095],.056,.012,'z',.062,k);
      cyl(T,m.void,[0,0,.0875],.046,.002,'z',.046,k);cyl(T,m.heat,[0,0,.0895],.013,.008,'z',.009,n(20,10,6,4));
      fine(1,()=>{for(let i=0;i<9;i++){const a=i*tau/9,s=Math.sin(a),o=Math.cos(a);face(T,m.bare,[[[s*.013-o*.003,o*.013+s*.003,.0895],[s*.013+o*.003,o*.013-s*.003,.0895],[s*.045-o*.009,o*.045+s*.009,.0895],[s*.045+o*.002,o*.045-s*.002,.0895]]],[0,0,1]);}});
      fine(2,()=>{for(const z of [-.062,.03])cyl(T,m.dusk,[0,0,z],z<0?.0665:.063,.005,'z',z<0?.0665:.063,k);box(T,m.trim,[e*.0635,0,-.01],[.006,.008,.13]);});
      // Handlebar -------------------------------------------------------------
      beam(h,m.skin,[e*.08,.984,-.13],[e*.147,1.032,-.328],.022,.02);
      cyl(group(h,'Grip',[e*177,1014,-347],[0,e*.695,-e*.478]),m.tyre,[0,0,0],.0095,.078,'x',.0095,n(20,8,5,4));
      fine(1,()=>{box(h,m.trim,[e*.115,1.022,-.225],[.008,.006,.11],0,[.24,e*.33,0]);line(h,m.tyre,[[e*.079,.965,-.136],[e*.112,.955,-.2],[e*.135,.985,-.28],[e*.147,1.02,-.32]],.004,6,2);});
      // Blaster ----------------------------------------------------------------
      const G=[e*.089,1.076,-.017],b=(mat,z0,z1,r0,r1,q)=>cyl(h,mat,[G[0],G[1],G[2]+(z0+z1)/2],r0,z1-z0,'z',r1,q);
      const r=n(28,10,7,4);b(m.skin,-.057,.151,.026,.0255,r);b(m.iron,.151,.35,n(.013,.013,.016,.016),n(.012,.012,.014,.012),r);
      b(m.skin,.358,.473,.019,.008,r);fine(2,()=>b(m.dusk,.151,.248,.0205,.0195,r));fine(1,()=>{for(let i=0;i<4;i++)b(m.trim,.166+i*.021,.176+i*.021,.0225,.0225,r);b(m.iron,.32,.35,.0155,.0155,r);});
    }
    // Column and steering head ---------------------------------------------
    beam(h,m.dusk,[0,.8,.043],[0,.985,-.13],.05,.042);
    fine(2,()=>{for(const e of sides)beam(h,m.dusk,[e*.031,.807,.041],[e*.033,.978,-.121],.012,.047);});
    fine(1,()=>{for(const e of sides)line(h,m.tyre,[[e*.031,.769,-.007],[e*.041,.839,-.075],[e*.043,.9,-.127],[e*.031,.953,-.151]],.0045,6,2);cyl(h,m.bare,[0,.86,-.06],.013,.16,'y',.013,8);});
    cyl(h,m.dusk,[0,.978,-.123],.049,.17,'x',.049,n(32,16,9,6));fine(2,()=>{for(const e of sides)cyl(h,m.iron,[e*.086,.978,-.123],.032,.012,'x',.032,n(28,14,8));});
    // Hood over the blasters. Its stations lie around the head.
    const hood=[[-.166,.001,.06,.066],[-.163,.03,.056,.074],[-.13,.056,.056,.092],[-.079,.084,.062,.129],[-.01,.12,.06,.154],[.074,.126,.05,.158],[.148,.115,.052,.149],[.197,.087,.05,.14],[.247,.038,.058,.112],[.25,.001,.084,.086]].map(([z,w,a,b])=>[z-.123,w,a+.978,b+.978]);
    shell(m.skin,n(hood,hood,[0,2,3,5,7,8,9].map(i=>hood[i]),[0,2,4,7,9].map(i=>hood[i])),n(44,16,10,6),true,.78);
    box(h,m.dusk,[0,1.032,-.045],[.14,.05,.3],0,undefined,[.8,.9]);
    fine(2,()=>{box(h,m.iron,[0,1.04,.13],[.06,.05,.012]);for(const e of sides)beam(h,m.dusk,[e*.026,1.133,-.12],[e*.042,1.13,.035],.012,.006);});
    fine(1,()=>{for(let i=0;i<3;i++)box(h,m.bare,[0,1.027+i*.013,.137],[.05,.004,.004]);box(h,m.ray,[.03,1.012,-.176],[.012,.008,.006]);box(h,m.glow,[-.03,1.012,-.176],[.02,.008,.006]);});
  };
  if(c.form==='one')one(0,0,0);else for(const row of stapRow)one(...row);
  weathered(g,[m.skin,m.trim,m.dusk],{foot:.7,lies:.22,runs:.05});
}

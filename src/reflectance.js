// Metallic / roughness shading in linear radiance. A finite emitter adds
// a roughness floor to the specular lobe. The studio strips supply the
// reflected environment without an external panorama.
export const reflectance=`
  const float invPi=.318309886;
  float pow5(float t){return t*t*t*t*t;}
  vec3 fresnel(float cosine,vec3 f0){
    return f0+(1.-f0)*pow5(1.-clamp(cosine,0.,1.));
  }
  float ggx(float nh,float a2){
    float k=nh*nh*(a2-1.)+1.;
    return invPi*a2/max(1e-6,k*k);
  }
  // Correlated Smith masking and shadowing, including the 4 N.L N.V term.
  float smith(float nv,float nl,float a2){
    float a=nl*sqrt(nv*nv*(1.-a2)+a2);
    float b=nv*sqrt(nl*nl*(1.-a2)+a2);
    return .5/max(a+b,.00001);
  }
  vec3 illuminate(vec3 n,vec3 v,vec3 l,vec3 diffuse,vec3 f0,float rough,float width) {
    float nl=max(0.,dot(n,l)),nv=max(.001,dot(n,v));
    vec3 h=normalize(l+v);
    float nh=clamp(dot(n,h),0.,1.),lh=max(dot(l,h),0.);
    float a2=min(1.,square(square(rough))+width*width);
    vec3 f=fresnel(lh,f0);
    float spec=ggx(nh,a2)*smith(nv,nl,a2);
    return nl*((1.-f)*diffuse*invPi+f*spec);
  }
  vec3 softboxes(vec3 r,float rough){
    float spread=rough*rough*1.52+.025;
    vec3 warm=vec3(1.,.94,.84),cool=vec3(.53,.71,1.);
    vec3 environment=mix(vec3(.032,.03,.028),vec3(.18,.225,.31),
        smoothstep(-.29,.68,r.y));
    environment+=warm*strip(r,normalize(vec3(-.78,.52,.49)),vec2(.23,.53),spread)*3.1;
    environment+=cool*strip(r,normalize(vec3(.87,.22,.37)),vec2(.096,.61),spread)*2.62;
    environment+=vec3(.93,.95,1.)*strip(r,normalize(vec3(-.2,.98,-.09)),vec2(.5,.24),spread)*3.37;
    environment+=cool*strip(r,normalize(vec3(.66,.23,-.68)),vec2(.108,.46),spread)*5.5;
    environment+=warm*strip(r,normalize(vec3(-.86,.13,-.7)),vec2(.1,.54),spread)*1.79;
    return environment;
  }
  // Split-sum environment BRDF fit by Lazarov / Karis.
  vec3 environmentBRDF(vec3 f0,float nv,float rough) {
    vec4 r=rough*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);
    float a=min(r.x*r.x,exp2(-9.28*nv))*r.x+r.y;
    vec2 ab=vec2(-1.04,1.04)*a+r.zw;
    return max(vec3(0.),f0*ab.x+ab.y);
  }
  vec3 studioLight(vec3 n,vec3 v,vec3 base,float rough,float metallic,float visible) {
    float nv=clamp(dot(n,v),.001,1.);
    vec3 f0=mix(vec3(lens>0.?.025:.04),base,metallic);
    vec3 diffuse=base*(1.-metallic);
    vec3 fill=normalize(vec3(.71,.16,.93));
    vec3 back=normalize(vec3(.78,.53,-.91));
    vec3 side=normalize(vec3(-.69,.32,-.84));
    vec3 radiance=illuminate(n,v,key,diffuse,f0,rough,.165)*vec3(3.46,3.19,2.93)*visible;
    radiance+=illuminate(n,v,fill,diffuse,f0,rough,.38)*vec3(.31,.37,.5);
    radiance+=illuminate(n,v,back,diffuse,f0,rough,.109)*vec3(1.71,2.03,2.65);
    radiance+=illuminate(n,v,side,diffuse,f0,rough,.19)*vec3(1.27,1.23,1.19);
    vec3 hemi=mix(vec3(.052,.049,.048),vec3(.177,.201,.251),n.y*.5+.5);
    radiance+=hemi*diffuse*(1.-f0);
    // Restrict the environment near the ground and in shadowed returns.
    vec3 spec=softboxes(reflect(-v,n),rough)*environmentBRDF(f0,nv,rough);
    radiance+=spec*(.49+.51*visible)*(lens>0.?.42:1.);
    if(surfaceType==3) {
      float fuzz=pow5(1.-nv);
      radiance+=fuzz*sqrt(max(vec3(0.),base))*.32*(.46+.54*visible);
    }
    return radiance*(.68+.32*smoothstep(.0,.38,pWorld.y));
  }
`;

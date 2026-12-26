import {Box3,Float32BufferAttribute,DoubleSide,Matrix4,Mesh,OrthographicCamera,Scene,ShaderMaterial,Vector3,WebGLRenderTarget} from 'three';

// Bind-space, cosine-weighted visibility for the red channel of the ORM.
// A deterministic spherical sequence views the entire assembly, including
// occlusion from adjacent pieces. Sample before the UV chart splits so
// the samples coincide along every projection seam.
export function bakeVisibility(batch,renderer) {
  const n=768,views=20;
  const bounds=new Box3().setFromObject(batch,true);
  const center=bounds.getCenter(new Vector3());
  const r=bounds.getSize(new Vector3()).length()*.51;
  const cam=new OrthographicCamera(-r,r,r,-r,.1,2*r+.1);
  const scene=new Scene(),light=new Vector3(),vp=new Matrix4();
  const depth=new ShaderMaterial({
    side:DoubleSide,
    vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`
      void main(){
        float z=gl_FragCoord.z*255.;
        gl_FragColor=vec4(floor(z)/255.,fract(z),0.,1.);
      }`
  });
  const target=new WebGLRenderTarget(n,n);
  const bytes=new Uint8Array(n*n*4);
  const entries=batch.children.map(({geometry:g,material})=>{
    if(!material.transparent)scene.add(new Mesh(g,depth));
    const {position:p,normal}=g.attributes;
    return {g,p:p.array,norm:normal.array,dark:new Float32Array(p.count),total:new Float32Array(p.count)};
  });
  const saved=renderer.getRenderTarget();
  try {
    for(let i=0;i<views;i++) {
      const y=1-(i+.5)*2/views,angle=i*2.39996323,w=Math.sqrt(1-y*y);
      light.set(w*Math.sin(angle),y,w*Math.cos(angle));
      cam.position.copy(center).addScaledVector(light,r+.1);
      cam.lookAt(center);
      renderer.setRenderTarget(target);
      renderer.render(scene,cam);
      renderer.readRenderTargetPixels(target,0,0,n,n,bytes);
      vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
      const m=vp.elements;
      for(const {p,norm,dark,total} of entries) {
        for(let j=0,k=0;j<dark.length;j++,k+=3) {
          const cosine=norm[k]*light.x+norm[k+1]*light.y+norm[k+2]*light.z;
          if(cosine<=.035)continue;
          total[j]+=cosine;
          const x=p[k],y=p[k+1],z=p[k+2];
          const u=Math.floor((m[0]*x+m[4]*y+m[8]*z+m[12]+1)*n*.5);
          const v=Math.floor((m[1]*x+m[5]*y+m[9]*z+m[13]+1)*n*.5);
          const pixel=(u+v*n)*4;
          if(!bytes[pixel+3])continue;
          const depth=(m[2]*x+m[6]*y+m[10]*z+m[14]+1)*.5;
          const distance=depth-(bytes[pixel]+bytes[pixel+1]/255)/255;
          const bias=(.5+.53/cosine)/n;
          if(distance<=bias)continue;
          // A soft near bias avoids false contacts on planar surfaces.
          const shadow=Math.min(1,(distance-bias)*n);
          dark[j]+=cosine*shadow*(.58+.42/(1+distance*24));
        }
      }
    }
    for(const {g,dark,total} of entries) {
      for(let j=0;j<dark.length;j++)dark[j]=1-.89*dark[j]/Math.max(.0001,total[j]);
      g.setAttribute('ambient',new Float32BufferAttribute(dark,1));
    }
  } finally {
    renderer.setRenderTarget(saved);
    target.dispose();
    depth.dispose();
    scene.clear();
  }
}

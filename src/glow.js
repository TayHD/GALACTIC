import * as T from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';

// Separable glow keyed to luminous blue glass, violet emitters and red
// or amber status lamps. Neutral highlights keep their sharp edges.
export function visorGlow(renderer) {
  const options={depthBuffer:false,type:renderer.extensions.has('EXT_color_buffer_float')?
    T.HalfFloatType:T.UnsignedByteType};
  const horizontal=new T.WebGLRenderTarget(1,1,options);
  const vertical=new T.WebGLRenderTarget(1,1,options);
  const uniforms={frame:{value:null},axis:{value:new T.Vector2()},first:{value:true}};
  const blur=new FullScreenQuad(new T.ShaderMaterial({
    uniforms,depthWrite:false,depthTest:false,
    vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position,1.);}',
    fragmentShader:`
      varying vec2 vUv;
      uniform sampler2D frame;
      uniform vec2 axis;
      uniform bool first;
      void main(){
        vec3 total=vec3(0.);
        for(int i=-9;i<=9;i++){
          float j=float(i);
          vec3 c=texture2D(frame,vUv+axis*j).rgb;
          if(first) {
            float d=(min(c.b,c.g)-c.r);
            float violet=min(c.r,c.b)-c.g;
            float red=c.r-max(c.g,c.b);
            float gold=min(c.r,c.g*2.)-c.b;
            c=vec3(.03,.81,1.)*smoothstep(.48,1.5,d)*min(2.,d)
              +vec3(.64,.142,1.0)*smoothstep(.62,1.42,violet)*min(4.1,violet*2.6)
              +vec3(1.,.03,.005)*smoothstep(1.12,2.3,red)*1.69
              +vec3(1.,.45,.005)*smoothstep(1.19,2.5,gold)*1.21;
          }
          total+=c*exp(-.034*j*j)*.105;
        }
        gl_FragColor=vec4(total,1.);
      }
    `
  }));
  const point=new T.Vector3();
  function render(frame,camera) {
    const w=frame.width,h=frame.height;
    point.set(0,1.71,.14).applyMatrix4(camera.matrixWorldInverse);
    const spread=Math.max(5,Math.min(h*.108,.046*h/Math.max(.1,-point.z)));
    const scale=Math.min(6,Math.max(2,Math.floor(spread/4)));
    const ww=Math.ceil(w/scale),hh=Math.ceil(h/scale);
    horizontal.setSize(ww,hh); vertical.setSize(ww,hh);
    renderer.setRenderTarget(horizontal);
    uniforms.frame.value=frame.texture; uniforms.first.value=true;
    uniforms.axis.value.set(spread/3.65/w,0);
    blur.render(renderer);
    renderer.setRenderTarget(vertical);
    uniforms.frame.value=horizontal.texture; uniforms.first.value=false;
    uniforms.axis.value.set(0,spread/3.65/h);
    blur.render(renderer);
    return vertical.texture;
  }
  return {render};
}

import {Matrix3,Matrix4,Vector3} from 'three';
import {mix,surface} from '../model/geometry.js';

// Paint per vertex: a linear factor on the colour of the material. It carries
// what has no hard border, such as dust, fading and the frayed end of a stain.
const hash=(x,y,z)=>{const n=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return n-Math.floor(n);};
const soft=t=>t*t*(3-2*t);

/** Smooth noise from 0 to 1, about one patch per unit of length. */
export function cloud(x,y,z) {
  const [i,j,k]=[x,y,z].map(Math.floor),[a,b,c]=[x-i,y-j,z-k].map(soft);
  let sum=0;
  for(let n=0;n<8;n++) {
    const [p,q,r]=[n&1,n>>1&1,n>>2];
    sum+=hash(i+p,j+q,k+r)*(p?a:1-a)*(q?b:1-b)*(r?c:1-c);
  }
  return sum;
}
export const step=(a,b,x)=>soft(Math.min(1,Math.max(0,(x-a)/(b-a))));
export const blend=(a,b,t)=>a.map((n,i)=>mix(n,b[i],t));

/** Linear factor that turns the paint colour FROM into the colour TO. */
export const toward=(from,to)=>['r','g','b'].map(k=>to[k]/Math.max(.002,from[k]));

/** Multiply the paint of a mesh by AT(vertex index) → factor. */
export function tint(mesh,at) {
  const g=mesh.geometry,n=g.attributes.position.count;
  if(!g.attributes.tint)g.setAttribute('tint',g.attributes.position.clone()).attributes.tint.array.fill(1);
  const t=g.attributes.tint;
  for(let i=0;i<n;i++){const f=at(i);t.setXYZ(i,t.getX(i)*f[0],t.getY(i)*f[1],t.getZ(i)*f[2]);}
  mesh.material.vertexColors=true;
  return mesh;
}

/** Run AT(point, normal, material) over every mesh below ROOT that wears one
 * of the paints. Points are in metres in the frame of ROOT. */
export function paintAll(root,paints,metre,at) {
  root.updateMatrixWorld(true);
  const back=new Matrix4().copy(root.matrixWorld).invert(),m=new Matrix4(),r=new Matrix3(),p=new Vector3(),n=new Vector3();
  root.traverse(o=>{
    if(!o.isMesh||!paints.includes(o.material))return;
    m.multiplyMatrices(back,o.matrixWorld);r.getNormalMatrix(m);
    const {position,normal}=o.geometry.attributes;
    tint(o,i=>at(p.fromBufferAttribute(position,i).applyMatrix4(m).divideScalar(metre),n.fromBufferAttribute(normal,i).applyMatrix3(r).normalize(),o));
  });
}

/** A stain without a border. AT(u, v) gives points on the plate, STRENGTH how
 * much of the colour shows there. Its rim must be zero to vanish. */
export function stain(g,paint,nu,nv,at,factor,strength,o={}) {
  const f=[],mesh=surface(g,paint,nu,nv,(u,v,i,j)=>{f.push(strength(u,v,i,j));return at(u,v,i,j);},o);
  return tint(mesh,i=>blend([1,1,1],factor,Math.min(1,Math.max(0,f[i]??0))));
}

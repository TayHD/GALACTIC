// An orbit can change the silhouette on every frame. Adjacent vertices in
// the static draw list usually belong to one panel. Cache a bounding sphere
// per block and only visit points that can change at least one extremum.
const spheres=new WeakMap();
const stride=96*3;
function blocks(attribute) {
  const saved=spheres.get(attribute);
  if(saved?.version===attribute.version)return saved.bounds;
  const p=attribute.array;
  const bounds=new Float64Array(4*Math.ceil(p.length/stride));
  for(let j=0,i=0;j<p.length;j+=stride,i+=4) {
    let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;
    const end=Math.min(p.length,j+stride);
    for(let k=j;k<end;k+=3) {
      x0=Math.min(x0,p[k]);x1=Math.max(x1,p[k]);
      y0=Math.min(y0,p[k+1]);y1=Math.max(y1,p[k+1]);
      z0=Math.min(z0,p[k+2]);z1=Math.max(z1,p[k+2]);
    }
    bounds[i]=(x0+x1)*.5;
    bounds[i+1]=(y0+y1)*.5;
    bounds[i+2]=(z0+z1)*.5;
    bounds[i+3]=Math.hypot(x1-x0,y1-y0,z1-z0)*.5;
  }
  spheres.set(attribute,{version:attribute.version,bounds});
  return bounds;
}

// Given the azimuth and pitch, each vertex defines four linear constraints
// on the distance from the camera. Solve for the closest distance and the
// optical centre in screen space. A long barrel pointing at the camera
// thus changes both the required margin and the centre of the silhouette.
export function fitGeometry(model,pose,width,height,canvasHeight,focal,orbit=false) {
  return fitPositions(model.children.map(m=>m.geometry.attributes.position),pose,width,height,canvasHeight,focal,orbit);
}

export function fitPositions(buffers,pose,width,height,canvasHeight,focal,orbit=false) {
  const {a,b,x,y,z}=pose;
  const sx=Math.sin(a),cx=Math.cos(a),sy=Math.sin(b),cy=Math.cos(b);
  const kx=width*focal/(canvasHeight*2);
  const ky=height*focal/(canvasHeight*2);
  const normX=Math.hypot(1,1/kx),normY=Math.hypot(1,1/ky);
  let left=-Infinity,right=-Infinity,top=-Infinity,bottom=-Infinity;
  for(const attr of buffers) {
    // The static draw list already contains world positions in metres.
    const p=attr.array??attr,bounds=orbit?blocks(attr):null;
    const step=orbit?stride:p.length;
    for(let start=0,i=0;start<p.length;start+=step,i+=4) {
      if(bounds) {
        const X=bounds[i]-x,Y=bounds[i+1]-y,Z=bounds[i+2]-z,r=bounds[i+3];
        const plane=sx*X+cx*Z,depth=cy*plane+sy*Y;
        const dx=(cx*X-sx*Z)/kx,dy=(cy*Y-sy*plane)/ky;
        if(depth-dx+r*normX<=left&&depth+dx+r*normX<=right&&
           depth+dy+r*normY<=top&&depth-dy+r*normY<=bottom)continue;
      }
      const end=Math.min(start+step,p.length);
      for(let j=start;j<end;j+=3) {
        const X=p[j]-x,Y=p[j+1]-y,Z=p[j+2]-z;
        const plane=sx*X+cx*Z;
        const depth=cy*plane+sy*Y;
        const horizontal=(cx*X-sx*Z)/kx;
        const vertical=(cy*Y-sy*plane)/ky;
        left=Math.max(left,depth-horizontal);
        right=Math.max(right,depth+horizontal);
        top=Math.max(top,depth+vertical);
        bottom=Math.max(bottom,depth-vertical);
      }
    }
  }
  const shiftX=(right-left)*.5*kx,shiftY=(top-bottom)*.5*ky;
  return {...pose,r:Math.max((left+right)*.5,(top+bottom)*.5,.51),
    x:x+cx*shiftX-sx*sy*shiftY,y:y+cy*shiftY,z:z-sx*shiftX-cx*sy*shiftY};
}

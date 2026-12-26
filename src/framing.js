// Given the azimuth and pitch, each vertex defines four linear constraints
// on the distance from the camera. Solve for the closest distance and the
// optical centre in screen space. A long barrel pointing at the camera
// thus changes both the required margin and the centre of the silhouette.
// Only called on a new model or a change in viewport, never per draw call.
export function fitGeometry(model,pose,width,height,canvasHeight,focal) {
  return fitPositions(model.children.map(m=>m.geometry.attributes.position.array),pose,width,height,canvasHeight,focal);
}

export function fitPositions(buffers,pose,width,height,canvasHeight,focal) {
  const {a,b,x,y,z}=pose;
  const sx=Math.sin(a),cx=Math.cos(a),sy=Math.sin(b),cy=Math.cos(b);
  const kx=width*focal/(canvasHeight*2);
  const ky=height*focal/(canvasHeight*2);
  let left=-Infinity,right=-Infinity,top=-Infinity,bottom=-Infinity;
  for(const p of buffers) {
    // The static draw list already contains world positions in metres.
    for(let j=0;j<p.length;j+=3) {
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
  const shiftX=(right-left)*.5*kx,shiftY=(top-bottom)*.5*ky;
  return {...pose,r:Math.max((left+right)*.5,(top+bottom)*.5,.51),
    x:x+cx*shiftX-sx*sy*shiftY,y:y+cy*shiftY,z:z-sx*shiftX-cx*sy*shiftY};
}

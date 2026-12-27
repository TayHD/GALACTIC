import {BufferGeometry,LineBasicMaterial,LineSegments,Points,PointsMaterial,Scene} from 'three';

// Overlay only anatomical links and mechanical pivots. IK targets at the
// origin, coincident helper markers and ground-to-pelvis lines stay hidden.
export function jointOverlay(joints) {
  if(!joints)return null;
  const byName=new Map(joints.map(j=>[j.name,j]));
  const lines=[],points=[];
  for(const joint of joints) {
    if(/^(root|interaction|center_of_mass|ik_)/.test(joint.name))continue;
    // A closed mechanism can be drawn in physical order even though
    // its moving pieces are independent children of one rigid frame.
    const parent=byName.get(joint.link??joint.parent);
    if(parent&&parent.name!=='root')lines.push(parent.position,joint.position);
    points.push(joint.position);
  }
  const scene=new Scene();
  const segments=new LineSegments(new BufferGeometry().setFromPoints(lines),
    new LineBasicMaterial({color:0xffbd5a,depthTest:false,depthWrite:false}));
  const dots=new Points(new BufferGeometry().setFromPoints(points),
    new PointsMaterial({color:0x61e9ff,size:4,sizeAttenuation:false,depthTest:false,depthWrite:false}));
  dots.renderOrder=1;
  scene.add(segments,dots);
  return {
    draw(renderer,camera) {
      const clear=renderer.autoClear;
      renderer.autoClear=false;
      renderer.render(scene,camera);
      renderer.autoClear=clear;
    },
    dispose() {
      for(const item of [segments,dots]) {
        item.geometry.dispose();
        item.material.dispose();
      }
    }
  };
}

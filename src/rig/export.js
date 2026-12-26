import {Scene,SkinnedMesh} from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';

// Export the material islands as primitives of one skeletal mesh. The
// islands have independent UV seams and attribute buffers. Sharing a
// single skin prevents the importer from creating one skeleton per plate.
export async function writeSkinnedGLB(batch,rig) {
  const scene=new Scene();
  const [first,...other]=batch.children;
  const skin=new SkinnedMesh(first.geometry,first.material);
  skin.name=batch.name;
  skin.userData={...batch.userData,rig:rig.profile,joints:rig.bones.length};
  const root=rig.bones[0];
  scene.add(skin,root,...other);
  // The origin and rest axes are shared with the rig inspector.
  root.updateMatrixWorld(true);
  skin.bind(rig.skeleton());
  const exporter=new GLTFExporter();
  exporter.register(({json})=>({
    afterParse() {
      // The skinned node and its skeleton were written first. Only the
      // additional flat material nodes follow them. No joint gets renumbered.
      const active=json.scenes[json.scene];
      const [body,armature,...sections]=active.nodes;
      const mesh=json.meshes[json.nodes[body].mesh];
      if(json.nodes[armature].name!=='root'||sections.length!==other.length) {
        throw Error('Unexpected glTF skin layout');
      }
      for(const i of sections) {
        const entry=json.nodes[i];
        if(entry.children||entry.matrix||entry.translation||entry.rotation||entry.scale) {
          throw Error('Material section is not flat');
        }
        mesh.primitives.push(...json.meshes[entry.mesh].primitives);
      }
      active.nodes=[body,armature];
      json.nodes.length=1+rig.bones.length;
      json.meshes=[mesh];
      json.nodes[body].mesh=0;
      json.skins[0].name=rig.profile;
    }
  }));
  try {
    return await exporter.parseAsync(scene,{binary:true,trs:true,onlyVisible:true});
  } finally {
    skin.skeleton.dispose();
    scene.clear();
    batch.add(...other);
  }
}

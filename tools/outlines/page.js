import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {createTrooper} from '../../src/model/index.js'
import {createMachine} from '../../src/machines/index.js'
import {batchModel} from '../../src/model/batch.js'
import {chassisScale} from '../../src/model/exportScale.js'
import {UNIT} from '../../src/model/materials.js'
import {configuration} from '../../src/armory/catalog.js'
import {shapes} from './shapes.js'
const clay=dark=>new T.MeshStandardMaterial({color:dark?0x222222:0xb9b5ae,roughness:.8,side:2});
function item({shape,preset,trooper,at=[0,0,0],yaw=0,...more},plain) {
  const g=new T.Group();let b,f=.001;
  if(shape){b=shapes[shape](more);b.traverse(o=>{if(o.isMesh)o.material=clay(/void|dark opening/i.test(o.material.name));});}
  else if(trooper){b=batchModel(createTrooper().model);f=1;}
  else {
    const c={wear:.7,extras:[],...configuration(preset),...more},s=createMachine(c),d=s.model.userData.dimensions;
    b=batchModel(s.model);f=d?d.metersPerUnit/(d.display*UNIT):s.exportScale??chassisScale(c.machine);
  }
  b.traverse(o=>{if(!o.isMesh)return;const seen=!o.material.transparent;o.castShadow=seen;o.receiveShadow=true;if(plain&&seen&&!shape)o.material=clay();});
  b.scale.multiplyScalar(f);g.add(b);g.position.set(...at);g.rotation.y=yaw;return g;
}
window.shoot=({w,h,cols,tiles,bg=0x9c8264})=>{
  const rows=Math.ceil(tiles.length/cols),r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  r.setSize(w*cols,h*rows);document.body.style.margin=0;document.body.append(r.domElement);
  r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=.95;r.setScissorTest(true);
  const env=new T.PMREMGenerator(r).fromScene(new RoomEnvironment(),.04).texture;
  tiles.forEach((t,i)=>{
    const s=new T.Scene(),R=t.shadow??8,look=t.look??[0,1,0];
    s.background=new T.Color(t.bg??bg);s.environment=env;s.environmentIntensity=.45;
    const sun=new T.DirectionalLight(0xfff0d8,3.1);sun.position.set(9,14,7).normalize().multiplyScalar(R*3).add(new T.Vector3(...look));sun.target.position.set(...look);
    sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=R*.0024;
    Object.assign(sun.shadow.camera,{left:-R,right:R,top:R,bottom:-R,near:.1,far:R*6});s.add(sun,sun.target);
    const floor=new T.Mesh(new T.PlaneGeometry(8000,8000),new T.MeshStandardMaterial({color:t.bg??bg,roughness:1}));
    floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;s.add(floor);
    for(const c of t.items)s.add(item(c,t.plain));
    const {az=.6,el=.35,dist=6}=t,cam=new T.PerspectiveCamera(t.fov??28,w/h,t.near??.3,t.far??400);
    if(t.eye)cam.position.set(...t.eye);
    else cam.position.set(look[0]+dist*Math.cos(el)*Math.sin(az),look[1]+dist*Math.sin(el),look[2]+dist*Math.cos(el)*Math.cos(az));
    cam.lookAt(...look);
    const x=i%cols*w,y=(rows-1-Math.floor(i/cols))*h;r.setViewport(x,y,w,h);r.setScissor(x,y,w,h);r.render(s,cam);
  });
};

// Stand the six squad kits in a row under a 45 degree camera at 36 and 26 m,
// seen from three sides, and write one picture.
//   npm ci && node tools/kit-row.mjs [out.png] [preset ...]
// This is the viewer's plain studio light, not a game's. It needs Playwright
// with Chromium, taken from this folder, /opt or the global modules.
import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {join,normalize,resolve} from 'node:path';

const root=fileURLToPath(new URL('..',import.meta.url));
const [out='kit-row.png',...named]=process.argv.slice(2);
const kits=named.length?named:['kitOfficer','kitHeavy','kitArmor','kitMedic','kitRifle','kitEngineer'];
let playwright;
for(const from of [import.meta.url,'file:///opt/',process.execPath]){
  for(const name of ['playwright','playwright-core'])try{playwright??=createRequire(from)(name);}catch{/* try the next place */}
}
if(!playwright)throw Error('Playwright was not found');

const page=`<!doctype html><meta charset="utf-8"><style>body{margin:0}canvas{display:block}</style>
<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script>
<script type="module">
import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {createTrooper} from '/src/model/index.js';
import {configuration} from '/src/armory/catalog.js';
import {batchModel} from '/src/model/batch.js';
const kits=${JSON.stringify(kits)},W=1920,H=380;
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
r.setSize(W,H*6);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=.9;r.setScissorTest(true);
document.body.append(r.domElement);
const scene=new T.Scene();
scene.environment=new T.PMREMGenerator(r).fromScene(new RoomEnvironment(),.04).texture;
scene.environmentIntensity=.4;
const floor=new T.Mesh(new T.PlaneGeometry(80,80),new T.MeshStandardMaterial({color:'#9a6644',roughness:1}));
floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
const sun=new T.DirectionalLight('#fff0dc',2.8);
sun.position.set(-9,9,3);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);sun.shadow.normalBias=.01;
Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.1,far:40});scene.add(sun);
const men=kits.map((id,i)=>{
  const man=batchModel(createTrooper(configuration(id)).model);
  man.traverse(o=>{o.castShadow=o.receiveShadow=true;});
  man.position.x=(i-(kits.length-1)/2)*1.75;scene.add(man);return man;
});
let row=0;
for(const distance of [36,26])for(const turn of [45,165,285]) {
  men.forEach(o=>{o.rotation.y=-turn*Math.PI/180;});
  // The middle strip of the play view, enlarged 1.85 times.
  const camera=new T.PerspectiveCamera(26,16/9,.1,200),q=Math.SQRT1_2*distance;
  camera.position.set(0,.9+q,q);camera.lookAt(0,.9,0);
  const full=[W*1.85,W*1.85*9/16];
  camera.setViewOffset(full[0],full[1],(full[0]-W)/2,(full[1]-H)/2,W,H);
  const y=H*(5-row++);
  r.setViewport(0,y,W,H);r.setScissor(0,y,W,H);r.render(scene,camera);
}
document.body.dataset.done='yes';
</script>`;
const types={js:'text/javascript',json:'application/json'};
const server=createServer(async(request,answer)=>{
  const path=decodeURIComponent(request.url.split('?')[0]);
  if(path==='/')return answer.setHeader('content-type','text/html').end(page);
  const file=normalize(join(root,path));
  if(!file.startsWith(root)||!/^\/(src|node_modules\/three)\//.test(path))return answer.writeHead(404).end();
  try{
    const data=await readFile(file);
    answer.setHeader('content-type',types[path.split('.').at(-1)]??'application/octet-stream').end(data);
  }catch{answer.writeHead(404).end();}
}).listen(0,'127.0.0.1');
await new Promise(done=>server.once('listening',done));
const browser=await playwright.chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
try{
  const tab=await browser.newPage({viewport:{width:1920,height:2280}});
  const faults=[];
  tab.on('pageerror',e=>faults.push(String(e)));
  await tab.goto('http://127.0.0.1:'+server.address().port);
  await tab.waitForFunction(()=>document.body?.dataset.done==='yes',null,{timeout:240000}).catch(e=>{throw Error(faults.join('\n')||e.message);});
  await tab.locator('canvas').screenshot({path:resolve(out)});
  console.log(resolve(out)+'\n36 m above, 26 m below. Left to right: '+kits.join(', '));
}finally{
  await browser.close();
  server.close();
}

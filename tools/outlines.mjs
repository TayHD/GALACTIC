// Draw a sheet of pictures: finished pieces, planned shapes, or both, to scale.
//   node tools/outlines.mjs tools/outlines/droid-base.json scratch/droid-base.png
// A sheet is JSON: {w,h,cols,bg,tiles:[{items,az,el,dist,fov,look,eye,shadow,near,far,plain}]}.
// Items are {preset:'sepLander'}, {trooper:true} or {shape:'shuttle'}, each with
// at:[x,y,z] in metres and yaw in radians. eye places the camera in metres,
// else it circles look by az, el and dist. plain draws finished pieces as clay.
// Needs Playwright with Chromium. Pictures stay out of Git.
import {mkdirSync,readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';

const [sheet,out]=process.argv.slice(2);
if(!sheet||!out)throw Error('Name a sheet and a picture: node tools/outlines.mjs sheet.json out.png');
const job={w:1200,h:760,cols:2,...JSON.parse(readFileSync(sheet,'utf8'))};
const {chromium}=createRequire(import.meta.url)('playwright');
const page=fileURLToPath(new URL('outlines/page.js',import.meta.url));
const {outputFiles:[code]}=await build({entryPoints:[page],bundle:true,write:false,format:'iife',loader:{'.css':'empty'}});
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
try {
  const view=await browser.newPage({viewport:{width:job.w*job.cols,height:job.h*Math.ceil(job.tiles.length/job.cols)}}),errors=[];
  view.on('pageerror',e=>errors.push(e.message));
  await view.setContent('<body></body>');await view.addScriptTag({content:code.text});
  await view.evaluate(j=>window.shoot(j),job);
  if(errors.length)throw Error(errors.join('\n'));
  mkdirSync(dirname(resolve(out)),{recursive:true});await view.screenshot({path:out});
} finally {await browser.close();}

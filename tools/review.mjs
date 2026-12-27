import {variants,configuration} from '../src/armory/catalog.js';
import {byArmy} from '../src/armory/machines.js';
import {references,studies,infantry,machines} from '../src/armory/sources.js';
import {compareProportions} from '../src/references/measure.js';
import {handheld,compareHandheld} from '../src/references/handheld.js';
import {createTrooper} from '../src/model/index.js';
import {profileFor} from '../src/rig/index.js';

const [scope='all',...ids]=process.argv.slice(2);
const army={cis:'cis',gar:'republic',all:'all'}[scope.toLowerCase()];
const selection=variants.filter(v=>(army==='all'||byArmy(v)===army)&&(!ids.length||ids.includes(v.id)));
if(!selection.length||ids.some(id=>!selection.find(v=>v.id===id))) {
  console.error('Use npm run review -- <gar|cis|all> [preset IDs in this army]');
  process.exit(1);
}

console.log('Preset'.padEnd(19),'3D studies   Ratios   Rig                  Open checks');
let gaps=0;
for(const v of selection) {
  const {id}=v,spec=configuration(id);
  const {keys,note,caveat,parts,body}=references(id);
  const urls=new Set(keys.map(key=>studies[key]?.url).filter(Boolean));
  const subject=createTrooper(spec);
  const {rows}=compareProportions(subject);
  const missing=[];
  const measured=rows.length>0;
  if(!spec.machine&&spec.weapon!=='unarmed') {
    const record=handheld[spec.weapon];
    const props=new Set(record?.[0].split(' ').map(key=>studies[key]?.url).filter(Boolean));
    for(const url of props)urls.add(url);
    if(props.size<3||!record?.[1]||!record?.[2])missing.push('handheld review');
    const measurements=compareHandheld(subject);
    if(measurements?.rows.length)rows.push(...measurements.rows);
    else missing.push('handheld measurements');
  }
  if(new Set(body.map(key=>studies[key]?.url).filter(Boolean)).size<3)missing.push('three independent 3D studies');
  for(const part of parts) {
    const count=new Set(part.keys.map(key=>studies[key]?.url).filter(Boolean)).size;
    if(count<3)missing.push(part.label+' '+count+'/3');
  }
  if(!(spec.machine?machines:infantry)[id]||!note||!caveat)missing.push('individual review');
  if(!measured)missing.push('measurement');
  for(const row of rows) {
    if(!row.within)missing.push(row.label+' '+row.value.toFixed(2)+' vs '+row.target+' ± '+row.spread);
    if(!studies[row.study])missing.push('source for '+row.label);
  }
  const rig=profileFor(spec);
  if(!rig)missing.push('rig');
  if(missing.length)gaps++;
  console.log(id.padEnd(19),String(urls.size).padEnd(12),String(rows.length).padEnd(8),
    (rig?.name||'—').padEnd(20),missing.join(', ')||'visual and export review');
}
console.log(selection.length,'presets,',gaps,'with recorded gaps. Coverage alone cannot approve an asset.');

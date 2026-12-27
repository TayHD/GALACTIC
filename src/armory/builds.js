import {byVariant,configuration,equipment} from './catalog.js';
import {settings} from './machines.js';

// Preserve old bookmarks and local builds while presenting a catalog of
// physical equipment. A retired paint preset resolves to its nearest kit.
const previous={
  p1:['sgt','lt','captain','commander','501p1','91p1','104p1','104red','41green','shock1'],
  p2:['332','501','212','187','327','442','91','104','41','doom','coruscant','kamino','shadow'],
  special:['501spec','41spec','guardSpec'],heavy2:['104heavy','41heavy','guardHeavy'],
  officer2:['501lead','212lead','104lead','guardLead','kaminoLead'],
  arc2:['arcBlue'],arcCaptain:['arcRed'],rc:['rcNight','rcGray'],arf:['arfCamo'],
  arf2:['arfBlue'],arfPatrol:['arfRed'],airborne:['airPurple','airBlue'],
  scout:['scoutWhite'],eod:['eod2'],pilot1:['pilotShadow'],jet:['jet501'],
  snow:['snow2'],reconLead:['wolffe2']
};
const aliases=new Map(Object.entries(previous).flatMap(([kit,ids])=>ids.map(id=>[id,kit])));
export const resolveKit=id=>Object.hasOwn(byVariant,id)?id:aliases.get(id);

export function restoreBuild(record,legacy=false) {
  let id=typeof record?.id==='string'&&resolveKit(record.id);
  let old=record?.spec;
  // Legacy Republic and Separatist saves used the same two IDs. Only
  // the Republic parts exposed these particular controls.
  if((id==='drum'&&old?.ports!==undefined)||(id==='pallet'&&old?.eyes!==undefined)) {
    if(old.machine!==id)return;
    id=id==='drum'?'garDrum':'garPallet';
    old={...old,machine:id};
  }
  if(!id||!old||!Array.isArray(old.extras))return;
  const spec=configuration(id);
  if(old.machine!==spec.machine)return;
  const choices=spec.machine?settings(spec):equipment;
  for(const [key,options] of Object.entries(choices)) {
    if(key==='extras')continue;
    if(legacy&&key==='backplate'&&old[key]===undefined)continue;
    if(id==='hmp'&&key==='bay'&&old.bay===undefined)continue;
    if(spec.machine==='b2'&&key==='leftArm'&&old.leftArm===undefined) {
      // Older builds inferred a second module from stance and propulsion.
      spec.leftArm=old.posture==='salvo'||old.pack==='boost'||old.weapon==='triple'?old.weapon:'hand';
      continue;
    }
    const rows=spec.machine?options.rows:options;
    if(!rows.some(([value])=>value===old[key]))return;
    spec[key]=old[key];
  }
  if(!spec.machine) {
    if(legacy&&id==='rcModern'&&spec.helmet==='katarn')spec.helmet='katarnPassive';
    spec.extras=[...new Set(old.extras.filter(item=>equipment.extras.some(([code])=>code===item)))];
  }
  if(Number.isFinite(old.wear))spec.wear=Math.min(1,Math.max(0,old.wear));
  return {id,spec};
}

export const storageKey='republic-armory-v2';
export function savedBuilds(storage) {
  const data=storage.getItem(storageKey);
  const rows=JSON.parse(data??storage.getItem('republic-armory-v1')??'[]');
  if(!Array.isArray(rows))return [];
  const unique=new Map();
  for(const row of rows) {
    const item=restoreBuild(row,data===null);
    if(item)unique.set(JSON.stringify(item),item);
  }
  return Array.from(unique.values());
}

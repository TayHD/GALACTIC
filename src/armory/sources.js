import {byVariant,equipment} from './catalog.js';
import {placements} from '../field/layouts.js';
import {studies} from '../references/studies.js';
import {infantry} from '../references/infantry.js';
import {machines} from '../references/machines.js';
import {handheld} from '../references/handheld.js';

export {studies,infantry,machines};

// A project counts once even if several views or equipment slots use it.
// A variant may inherit the chassis studies and add its own detail views.
export function references(id,spec) {
  const preset=byVariant[id];
  if(!preset)return;
  const base=preset.spec.machine;
  const common=base?machines[base]:infantry[id];
  // A custom sidecar changes the applicable study and its limitations.
  let equipmentId=id;
  if(base==='barc'&&spec?.car)equipmentId=spec.car==='solo'?'barcBike':spec.car==='closed'?'barcPod':'barcCar';
  const local=base&&equipmentId!==base?machines[equipmentId]:undefined;
  const contents=new Set(placements(spec||preset.spec).map(({kind})=>machines[kind]));
  const keys=[...new Set([common,local,...contents].filter(Boolean).flatMap(row=>row[0].split(' ')))];
  const [,note,caveat]=local||common||[];
  return {id,keys,note,caveat};
}

// When a configurable part has a more specific study, prefer that study.
// Otherwise link to the primary 3D model of a kit using that part.
export function partStudy(slot,code) {
  if(slot==='weapon')return studies[handheld[code]?.[0].split(' ')[0]];
  const kit=equipment[slot].find(([part])=>part===code)?.[2];
  return studies[references(kit)?.keys[0]];
}

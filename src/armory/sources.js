import {byVariant,equipment} from './catalog.js';
import {placements} from '../field/layouts.js';
import {machineLabel} from './machines.js';
import {fittings} from '../references/equipment.js';
import {studies} from '../references/studies.js';
import {infantry} from '../references/infantry.js';
import {machines} from '../references/machines.js';
import {handheld} from '../references/handheld.js';

export {studies,infantry,machines};

// A project counts once even if several views or equipment slots use it.
// A variant may inherit the chassis studies and add its own detail views.
export function references(id,spec=byVariant[id]?.spec) {
  const preset=byVariant[id];
  if(!preset)return;
  const base=preset.spec.machine;
  const common=base?machines[base]:infantry[id];
  // A custom sidecar changes the applicable study and its limitations.
  let equipmentId=id;
  if(base==='barc'&&spec?.car)equipmentId=spec.car==='solo'?'barcBike':spec.car==='closed'?'barcPod':'barcCar';
  const local=base&&equipmentId!==base?machines[equipmentId]:undefined;
  const contents=new Set(placements(spec||preset.spec).map(({kind})=>machines[kind]));
  const parts=[];
  for(const [slot,entries] of Object.entries(fittings[base]||{})) {
    const sources=entries[spec[slot]];
    if(sources===undefined)continue;
    const side=base==='b2'?(slot==='weapon'?'Right · ':slot==='leftArm'?'Left · ':''):'';
    const records=Array.isArray(sources)?sources:[[machineLabel(spec,slot),sources]];
    for(const [label,entries] of records) {
      const keys=[...new Set(entries.split(' ').filter(Boolean))];
      parts.push({slot,label:side+label,keys});
    }
  }
  const body=[...new Set([common,local,...contents].filter(Boolean).flatMap(row=>row[0].split(' ')))];
  const keys=[...new Set([...body,...parts.flatMap(part=>part.keys)])];
  const [,note,caveat]=local||common||[];
  return {id,keys,note,caveat,parts,body};
}

// When a configurable part has a more specific study, prefer that study.
// Otherwise link to the primary 3D model of a kit using that part.
export function partStudy(slot,code) {
  if(slot==='weapon')return studies[handheld[code]?.[0].split(' ')[0]];
  const kit=equipment[slot].find(([part])=>part===code)?.[2];
  return studies[references(kit)?.keys[0]];
}

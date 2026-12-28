import {machines,machineCategories} from './machines.js';
// The third column links a part to an example kit in the 3D library.
// Presets describe the model's main design influences. They are
// interpretations of those references, not continuity restrictions.
export const equipment = {
  helmet:[
    ['p1','Phase I','p1'],['p2','Phase II','p2'],['arc1','ARC · Phase I','arc1'],['welded','Welded hybrid','captain2'],['hybrid','ARC transitional','arcPhase'],
    ['katarn','Katarn · lit','rc'],['katarnPassive','Katarn · passive','rcModern'],['air','Airborne','airborne'],['arf','ARF · Phase I','arf'],['arf2','ARF · Phase II','arf2'],
    ['barc','BARC','barc'],['engineer','Combat engineer','engineer'],['bacara','Marine command','bacara'],['scout','Scout','scout'],['gunner','Vehicle gunner','gunner'],
    ['pilot','Flight · Phase I','pilot1'],['driver','AT-TE crew','driver'],['flight','ARC-170 pilot','pilot2'],['closed','Enclosed pilot','closedPilot'],
    ['stealth','Stealth pilot','pilotStealth'],['snow','Cold weather','snow'],['marine','Galactic Marine','marine'],
    ['desert','Desert operations','sand'],['scuba','SCUBA','scuba'],['spec','Special operations','specops'],
    ['purge','Slit visor','purge'],['arcGunner','Heavy gunner','arcHeavy']
  ],
  body:[
    ['standard','Standard issue','p1'],['phase2','Phase II','p2'],['arc','ARC cuirass','arcPhase'],
    ['katarn','Katarn plates','rc'],['scout','Scout','scout'],['flight','Flight suit','pilot2'],
    ['cold','Insulated suit','snow'],['marine','Marine field gear','marine'],
    ['desert','Desert fatigues','sand'],['scuba','Diving suit','scuba'],['gunner','Gunner plates','gunner']
  ],
  weapon:[
    ['rifle','DC-15A rifle','p1'],['carbine','DC-15S carbine','engineer'],['dc17m','DC-17m ICWS','rc'],
    ['dc17mSniper','DC-17m marksman','rcSniper'],
    ['pistols','Dual DC-17s','arcPhase'],['westar','WESTAR-M5','arc1'],['rotary','Z-6 rotary cannon','arcHeavy'],
    ['rps6','RPS-6 rocket launcher','rps'],['unarmed','Unarmed','p2']
  ],
  optic:[
    ['none','None','p1'],['finder','Rangefinder','arc1'],['binocs','Macrobinoculars','visor'],
    ['visor','Command visor','officer2'],['scope','Specialist visor','special'],['aerial','Antenna','arf2'],
    ['dual','Dual commlink','rcTech'],['headset','Headset and boom','deckMechanic']
  ],
  shoulder:[
    ['none','None','p1'],['arc','ARC pauldron','arc1'],['double','Split pauldron','arcPhase'],['white','White pauldron','kitOfficer'],
    ['specialist','Specialist collar','special'],
    ['sonic','Single command guard','jetCmdr'],
    ['assault','Curved assault guard','purge'],
    ['gunner','Crew blast guard','gunner'],
    ['officer','Officer pauldron','visor'],['single','Single shoulder','airborne'],['marine','Marine mantle','marine'],
    ['alpha','Extended collar','arcAlpha'],['null','Segmented plates','arcNull'],
    ['captain','Short collar','arcCaptain'],['recon','Recon harness','barc'],['airborne','Airborne harness','airborne'],['poncho','Rain poncho','hawk'],['mud','Short rain cloak','mud']
  ],
  waist:[
    ['none','Standard belt','p1'],['kama','Trimmed kama','arc1'],['split','Split kama','arcPhase'],['long','Long kama','arcAlpha'],
    ['patrol','Patrol panels','arfPatrol'],['support','Infantry kama','heavy'],
    ['assault','Open-front assault panels','purge'],
    ['canvas','Field kama','airborne'],['snow','Thermal kama','snow'],['sand','Desert panels','sand'],['marine','Marine kama','marine']
  ],
  pack:[
    ['none','Standard backplate','p2'],['earlyArc','Transitional ARC pack','arcPhase'],['arc','ARC field pack','arc2'],
    ['twinArc','Twin pod rig','arcAlpha'],['katarn','Katarn pack','rc'],
    ['specialist','Recessed cell carrier','special'],
    ['tech','Communications rig','rcTech'],['demo','Demolitions rig','rcDemo'],['jet','Twin-cylinder pack','jet'],['lift','Rounded jetpack','jetShell'],
    ['marshal','Low-profile jetpack','officer2'],['heavy','Infantry pack','heavy'],['medic','Medical kit','medic'],['bomb','EOD pack','eod'],
    ['snow','Survival pack','snow'],['sand','Desert pack','sand'],['scuba','Dive thrusters','scuba'],['marine','Marine pack','marine'],
    ['radio','Scout radio','scoutLead'],['cells','Twin cell magazines','kitHeavy'],['rockets','Rocket quiver','kitArmor'],
    ['stretcher','Stretcher and bacta case','kitMedic'],['tools','Tool chest and lamp arm','kitEngineer'],
    ['signal','Field radio and ring antenna','kitOfficer'],['ammunition','Twin ammunition packs','kitRifle']
  ],
  backplate:[
    ['ports','Four vents','p2'],['disc','Disc and bars','arf'],['slots','Slotted vents','arf2']
  ],
  extras:[
    ['holsters','Thigh holsters','arc1'],['sidearms','Open holsters','kitOfficer'],['pouches','Ammo pouches','arcPhase'],
    ['fieldCases','Hip and arm cases','special'],
    ['strap','Cross-body harness','airborne'],['bag','Satchel','airborne'],
    ['hoses','Life support','pilot1'],['beacon','Shoulder antenna','officer2'],
    ['insignia','Medical insignia','medic'],['canisters','Shoulder rounds','heavy'],
    ['sniperKit','Marksman kit','rcSniper'],['charges','Thigh pods','rcDemo'],
    ['bossPad','Command shell','rcLeader'],['pair','Twin ammo case','arcCaptain'],['band','Cartridge band','airborne'],
    ['workVest','Work vest','deckMechanic'],['lightVest','Work vest, light strips','deckMarshal'],
    ['toolBelt','Tool belt','deckMechanic'],['workGloves','Work gloves','deckMechanic'],['wands','Signal wands','deckMarshal']
  ]
};
// Retain the white finish fields in the export format for older builds.
// Only hardware such as a visor peak, a latch or a pack cap uses the accent.
export const ivory='#eae9e5';
export const categories=['Infantry','ARC','Commandos','Recon','Specialists','Flight','Environments','Command'];
export const variants=[];
const base={
  helmet:'p1',body:'standard',backplate:'ports',weapon:'rifle',optic:'none',shoulder:'none',waist:'none',
  pack:'none',extras:[],pattern:'plain',color:'#b8bdc0',base:'white',wear:.3
};
const slate='#677580',orange='#d48539',blue='#537e9e',graphite='#424950';
function add(id,name,category,options={}) {
  const spec={...base,...options};
  if(typeof spec.extras==='string')spec.extras=spec.extras.split(' ').filter(Boolean);
  variants.push({id,name,category,spec});
  return spec;
}
add('p1','Phase I clone trooper','Infantry');
const p2=add('p2','Phase II clone trooper','Infantry',{helmet:'p2',body:'phase2'});
const arc=add('arc1','ARC trooper · Phase I','ARC',{helmet:'arc1',color:slate,optic:'finder',shoulder:'arc',
  waist:'kama',extras:'holsters pair',weapon:'westar'});
const rc=add('rc','Republic commando','Commandos',{body:'katarn',helmet:'katarn',pack:'katarn',weapon:'dc17m'});

const advanced=add('arcPhase','ARC trooper · transitional','ARC',{...p2,helmet:'hybrid',body:'arc',
  backplate:'disc',color:slate,optic:'finder',shoulder:'double',waist:'split',
  extras:'holsters pouches',pack:'earlyArc',weapon:'pistols'});
add('arc2','ARC trooper · Phase II','ARC',{...advanced,helmet:'p2',backplate:'ports',pack:'arc',weapon:'carbine',optic:'none'});
add('arcAlpha','ARC trooper · extended collar','ARC',{...arc,shoulder:'alpha',pack:'twinArc',waist:'long',extras:'holsters pouches'});
add('arcNull','ARC trooper · segmented plates','ARC',{...arc,weapon:'pistols',waist:'split',shoulder:'null',extras:'holsters pouches'});
add('arcCaptain','ARC trooper · short collar','ARC',{...arc,shoulder:'captain',backplate:'slots',weapon:'pistols'});
add('arcHeavy','ARC heavy gunner','ARC',{...p2,helmet:'arcGunner',optic:'finder',weapon:'rotary',waist:'split'});

add('rcModern','Commando · passive optics','Commandos',{...rc,helmet:'katarnPassive'});
add('rcRecon','Commando · recon','Commandos',{...rc,extras:'beacon'});
add('rcTech','Commando · technician','Commandos',{...rc,pack:'tech',optic:'dual'});
add('rcDemo','Commando · demolitions','Commandos',{...rc,pack:'demo',extras:'charges'});
add('rcLeader','Commando · command shell','Commandos',{...rc,extras:'bossPad'});
add('rcSniper','Commando · marksman','Commandos',{...rc,weapon:'dc17mSniper',extras:'sniperKit'});

const arf=add('arf','ARF trooper · Phase I','Recon',{helmet:'arf',weapon:'carbine',backplate:'disc'});
const arf2=add('arf2','ARF trooper · Phase II','Recon',{...arf,helmet:'arf2',backplate:'slots',optic:'aerial'});
add('arfPatrol','ARF trooper · patrol','Recon',{...arf2,waist:'patrol',extras:'holsters beacon',weapon:'pistols'});
add('airborne','Airborne trooper','Recon',{...p2,helmet:'air',waist:'canvas',shoulder:'airborne',
  extras:'bag band',weapon:'carbine',color:orange});
add('barc','BARC trooper','Recon',{...p2,helmet:'barc',shoulder:'recon',weapon:'carbine'});
const scout=add('scout','Scout trooper','Recon',{helmet:'scout',body:'scout',weapon:'carbine'});
add('scoutLead','Scout trooper · radio','Recon',{...scout,pack:'radio'});

add('engineer','Combat engineer','Specialists',{...p2,helmet:'engineer',weapon:'carbine'});
add('special','Clone specialist','Specialists',{...p2,optic:'scope',pack:'specialist',shoulder:'specialist',extras:'fieldCases'});
const heavy=add('heavy','Heavy trooper · Phase I','Infantry',{shoulder:'single',waist:'support',
  extras:'canisters bag',pack:'heavy',weapon:'rotary'});
add('heavy2','Heavy trooper · Phase II','Infantry',{...heavy,helmet:'p2',body:'phase2'});
add('rps','Rocket trooper','Infantry',{weapon:'rps6',backplate:'disc'});
add('kitHeavy','Heavy · squad kit','Infantry',{pack:'cells',weapon:'rotary'});
add('kitArmor','Anti-armor · squad kit','Infantry',{pack:'rockets',weapon:'carbine'});
add('kitMedic','Medic · squad kit','Infantry',{pack:'stretcher',weapon:'carbine'});
add('kitOfficer','Officer · squad kit','Infantry',{pack:'signal',weapon:'carbine',shoulder:'white',waist:'kama',extras:'sidearms',color:ivory});
add('kitRifle','Rifleman · squad kit','Infantry',{pack:'ammunition',weapon:'rifle'});
add('kitEngineer','Engineer · squad kit','Infantry',{pack:'tools',weapon:'carbine'});
add('deckMechanic','Deck crew · mechanic','Specialists',{color:ivory,optic:'headset',weapon:'unarmed',extras:'workVest toolBelt workGloves'});
add('deckMarshal','Deck crew · marshaller','Specialists',{color:ivory,optic:'headset',weapon:'unarmed',extras:'lightVest toolBelt workGloves wands'});
add('eod','Bomb disposal','Specialists',{color:orange,pack:'bomb',weapon:'carbine'});
add('medic','Combat medic','Specialists',{...p2,backplate:'slots',color:'#b84d40',extras:'insignia',pack:'medic',weapon:'carbine'});
add('specops','Special operations','Specialists',{helmet:'spec',backplate:'disc',weapon:'carbine'});
add('jetCmdr','Special ops · command gear','Command',{helmet:'spec',backplate:'disc',color:slate,shoulder:'sonic',
  waist:'kama',extras:'holsters',optic:'finder',weapon:'pistols'});
add('purge','Assault trooper · slit visor','Specialists',{...p2,helmet:'purge',color:graphite,
  waist:'assault',shoulder:'assault',weapon:'carbine'});

const pilot=add('pilot1','Clone pilot · Phase I','Flight',{helmet:'pilot',color:'#e4ae47',weapon:'unarmed',extras:'hoses'});
add('pilot2','ARC-170 pilot','Flight',{...pilot,helmet:'flight',body:'flight',extras:'hoses strap'});
add('closedPilot','Clone pilot · enclosed','Flight',{...pilot,helmet:'closed',body:'phase2',color:slate});
add('pilotStealth','Stealth pilot','Flight',{...pilot,helmet:'stealth',body:'flight',color:graphite});
add('driver','AT-TE pilot','Flight',{...pilot,helmet:'driver',backplate:'disc',color:slate});
add('gunner','Clone gunner','Specialists',{helmet:'gunner',body:'gunner',shoulder:'gunner',backplate:'disc',weapon:'carbine'});
add('jet','Jet trooper · cylinders','Flight',{...p2,pack:'jet',color:slate,weapon:'carbine'});
add('jetShell','Jet trooper · rounded pack','Flight',{...p2,pack:'lift',color:slate,weapon:'carbine'});

add('marine','Marine field gear','Environments',{helmet:'marine',body:'marine',pack:'marine',waist:'marine',shoulder:'marine'});
add('snow','Cold weather','Environments',{helmet:'snow',body:'cold',waist:'snow',weapon:'carbine',pack:'snow'});
add('sand','Desert trooper','Environments',{helmet:'desert',body:'desert',pack:'sand',waist:'sand',weapon:'carbine'});
add('scuba','SCUBA trooper','Environments',{helmet:'scuba',body:'scuba',pack:'scuba'});
add('hawk','Rain poncho','Environments',{shoulder:'poncho'});
add('mud','Rain cloak','Environments',{shoulder:'mud'});

const leader=add('officer1','Command visor · Phase I','Command',{optic:'visor',extras:'beacon',color:orange,weapon:'carbine'});
add('officer2','Command visor · Phase II','Command',{...leader,helmet:'p2',body:'phase2',pack:'marshal'});
add('bacara','Marine command','Command',{...p2,helmet:'bacara',waist:'marine',shoulder:'airborne',weapon:'carbine'});
add('captain2','Welded helmet','Command',{...arc,helmet:'welded',body:'phase2',weapon:'pistols'});
add('reconLead','Recon command','Command',{...p2,helmet:'barc',optic:'finder',waist:'kama',color:slate,
  weapon:'pistols',extras:'beacon holsters'});
add('visor','Macrobinoculars','Command',{...arc,helmet:'p2',body:'phase2',optic:'binocs',waist:'canvas',
  shoulder:'officer',weapon:'rifle',extras:'holsters'});

variants.push(...machines);
for(const key of machineCategories) if(!categories.includes(key)) categories.push(key);
export const byVariant=Object.fromEntries(variants.map(v=>[v.id,v]));
export function configuration(id,wear) {
  const spec=byVariant[id].spec;
  return {...spec,extras:[...spec.extras],wear:wear??spec.wear};
}

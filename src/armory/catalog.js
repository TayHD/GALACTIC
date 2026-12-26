import {machines,machineCategories} from './machines.js';
// Each option has a reference ID in the third column. See sources.js.
// Presets describe the model's main design influences. They are
// interpretations of those references, not continuity restrictions.
export const equipment = {
  helmet:[
    ['p1','Phase I','p1'],['p2','Phase II','p2'],['arc1','ARC · Phase I','arc1'],['welded','Welded hybrid','captain2'],['hybrid','ARC transitional','arcPhase'],
    ['katarn','Katarn','rc'],['air','Airborne','airborne'],['arf','ARF · Phase I','arf'],['arf2','ARF · Phase II','arfBlue'],
    ['barc','BARC','barc'],['engineer','Combat engineer','engineer'],['bacara','Marine command','bacara'],['scout','Kashyyyk scout','scout'],['gunner','Vehicle gunner','gunner'],
    ['pilot','Flight · Phase I','pilot1'],['driver','AT-TE crew','driver'],['flight','ARC-170 pilot','pilot2'],['closed','Enclosed pilot','closedPilot'],
    ['stealth','Stealth pilot','pilotStealth'],['snow','Cold weather','snow'],['marine','Galactic Marine','marine'],
    ['desert','Desert operations','sand'],['scuba','SCUBA','scuba'],['spec','Special operations','specops'],
    ['purge','Purge','purge']
  ],
  body:[
    ['standard','Standard issue','p1'],['phase2','Phase II','p2'],['arc','ARC cuirass','arcPhase'],
    ['katarn','Katarn plates','rc'],['scout','Kashyyyk scout','scout'],['flight','Flight suit','pilot2'],
    ['cold','Insulated suit','snow'],['marine','Marine field gear','marine'],
    ['desert','Desert fatigues','sand'],['scuba','Diving suit','scuba'],['gunner','Gunner plates','gunner']
  ],
  weapon:[
    ['rifle','DC-15A rifle','p1'],['carbine','DC-15S carbine','p2'],['dc17m','DC-17m ICWS','rc'],
    ['pistols','Dual DC-17s','arcPhase'],['westar','WESTAR-M5','arc1'],['rotary','Z-6 rotary cannon','arcHeavy'],
    ['rps6','RPS-6 rocket launcher','rps6'],['unarmed','Unarmed','p2']
  ],
  optic:[
    ['none','None','p1'],['finder','Rangefinder','arc1'],['binocs','Macrobinoculars','visor'],
    ['visor','Command visor','officer2'],['scope','Specialist visor','501spec'],['aerial','Antenna','kaminoLead'],
    ['dual','Dual commlink','rcTech']
  ],
  shoulder:[
    ['none','None','p1'],['arc','ARC pauldron','arc1'],['double','Split pauldron','arcPhase'],
    ['officer','Officer pauldron','327'],['single','Single shoulder','airborne'],['marine','Marine mantle','marine'],
    ['alpha','Alpha ARC collar','arcAlpha'],['null','Null ARC plates','arcNull'],
    ['captain','ARC captain','arcRed'],['recon','Recon harness','barc'],['airborne','Airborne harness','airborne'],['poncho','Rain poncho','hawk'],['mud','Mud Jumper cloak','mud']
  ],
  waist:[
    ['none','Standard belt','p1'],['kama','Trimmed kama','arc1'],['split','Split kama','arcPhase'],
    ['canvas','Field kama','airborne'],['snow','Thermal kama','snow'],['marine','Marine kama','marine']
  ],
  pack:[
    ['none','Standard backplate','p2'],['earlyArc','Transitional ARC pack','arcPhase'],['arc','ARC field pack','arc2'],['katarn','Katarn pack','rc'],
    ['tech','Communications rig','rcTech'],['demo','Demolitions rig','rcDemo'],['jet','Jetpack','jet'],
    ['marshal','Low-profile jetpack','officer2'],['heavy','Infantry pack','heavy'],['medic','Medical kit','medic'],['bomb','EOD pack','eod'],
    ['snow','Survival pack','snow'],['sand','Desert pack','sand'],['scuba','Dive thrusters','scuba'],['marine','Marine pack','marine']
  ],
  pattern:[
    ['plain','Unmarked','p1'],['rank','Phase I officer','lt'],['arc','ARC command','arc1'],
    ['veteran','ARC field stripes','arcBlue'],['legion','501st Legion','501'],['attack','212th Attack','212'],
    ['shock','Coruscant Guard','coruscant'],['wolf','Wolfpack','104'],['star','327th Star Corps','327'],
    ['siege','442nd Siege','442'],['recon','91st Recon','91'],['division','332nd Company','332'],
    ['bomb','Bomb squad','eod'],['guard','Kamino security','kamino'],['jet','Jet trooper','jet501'],
    ['air','Airborne','airborne'],['commando','Commando','rcLeader'],['tech','Technical','rcTech'],
    ['demo','Demolitions','rcDemo'],['sniper','Marksman','rcSniper'],['camo','Forest camouflage','scout'],
    ['digital','Urban camouflage','arfCamo'],['marine','Galactic Marines','marine'],['pilot','Flight markings','pilot1'],
    ['green','Green Company','41green'],['doom','Doom unit','doom'],['special','Special operations','specops'],
    ['stealth','Shadow','shadow'],['cold','Cold weather','snow'],['heavy','Heavy assault','41heavy']
  ],
  extras:[
    ['holsters','Thigh holsters','arc1'],['pouches','Ammo pouches','arcPhase'],
    ['strap','Cross-body harness','airborne'],['bag','Satchel','airborne'],
    ['hoses','Life support','pilot1'],['beacon','Shoulder antenna','officer2'],
    ['insignia','Medical insignia','medic'],['canisters','Shoulder rounds','heavy'],
    ['sniperKit','Marksman kit','rcSniper'],['charges','Thigh pods','rcDemo'],
    ['bossPad','Command shell','rcLeader'],['pair','Twin ammo case','arcRed'],['band','Cartridge band','airborne']
  ]
};
export const finishOptions=[
  ['white','Ivory','#eae9e5','p1'],['gray','Gunmetal','#626979','rcNight'],
  ['black','Obsidian','#242831','purge'],['bone','Sand','#cab694','jetCmdr'],
  ['ice','Arctic','#ccd7e4','snow'],['steel','Slate','#384258','shadow']
];
export const colors={
  white:'#edece8',blue:'#1954ae',red:'#b62821',gold:'#ecaa10',green:'#61932c',orange:'#e47620',
  navy:'#253a81',burgundy:'#76232b',slate:'#4f5d70',teal:'#068fa4',olive:'#697046',purple:'#622863',
  charcoal:'#343940',coral:'#d33827',sky:'#1785bc',sand:'#98714a',forest:'#185b3b',gray:'#70757b'
};
export const officerColors=['white','blue','red','gold','green'];
export const ranks=['Trooper','Lieutenant','Captain','Commander','Sergeant'];
export const categories=['Infantry','ARC','Commandos','Recon','Specialists','Flight','Environments','Officers','Units'];

export const variants=[];
const base={
  helmet:'p1',body:'standard',weapon:'rifle',optic:'none',shoulder:'none',waist:'none',
  pack:'none',extras:[],pattern:'plain',color:colors.white,base:'white',wear:.64
};
function add(id,name,category,options={},source=id) {
  const spec={...base,...options};
  if(colors[spec.color]) spec.color=colors[spec.color];
  if(typeof spec.extras==='string') spec.extras=spec.extras.split(' ').filter(Boolean);
  variants.push({id,name,category,source,spec});
  return spec;
}
const p1=add('p1','Phase I clone trooper','Infantry');
const p2=add('p2','Phase II clone trooper','Infantry',{helmet:'p2',body:'phase2'});
const arc=add('arc1','ARC trooper','ARC',{helmet:'arc1',pattern:'arc',color:'blue',optic:'finder',shoulder:'arc',
  waist:'kama',extras:'holsters pouches',weapon:'westar'});
const rc=add('rc','Republic commando','Commandos',{body:'katarn',helmet:'katarn',pack:'katarn',weapon:'dc17m',wear:.78});
const arc2=add('arcPhase','ARC trooper · transitional','ARC',{...p2,helmet:'hybrid',body:'arc',color:'burgundy',
  pattern:'veteran',optic:'finder',shoulder:'double',waist:'split',extras:'holsters pouches',pack:'earlyArc',weapon:'pistols'});
add('arc2','ARC trooper · Phase II','ARC',{...arc2,helmet:'p2',pack:'arc',color:'navy',pattern:'legion',weapon:'carbine'});
add('arcAlpha','Alpha-class ARC','ARC',{...arc,pattern:'veteran',shoulder:'alpha',waist:'split',color:'sky',extras:'holsters pouches'});
add('arcNull','Null-class ARC','ARC',{...arc,pattern:'rank',color:'red',weapon:'pistols',waist:'split',shoulder:'null'});
add('arcRed','ARC captain','ARC',{...arc,shoulder:'captain',extras:'holsters pair',color:'coral',weapon:'pistols'});
add('arcHeavy','ARC heavy gunner','ARC',{...p2,color:'blue',pattern:'heavy',optic:'aerial',weapon:'rotary',waist:'kama',extras:'pouches'});
add('arcBlue','ARC trooper · 501st','ARC',{...arc2,helmet:'p2',pack:'arc',color:'blue',pattern:'veteran',extras:'holsters pouches canisters'});
add('rcModern','Commando · standard issue','Commandos',{...rc,wear:.15,base:'ice'});
add('rcNight','Commando · night ops','Commandos',{...rc,base:'gray',pattern:'stealth',color:'charcoal'});
add('rcRecon','Commando · recon','Commandos',{...rc,pattern:'tech',color:'teal',extras:'beacon'});
add('rcTech','Commando · technician','Commandos',{...rc,pattern:'tech',color:'forest',pack:'tech',optic:'dual'});
add('rcDemo','Commando · demolitions','Commandos',{...rc,base:'gray',pattern:'demo',color:'gold',pack:'demo',extras:'charges'});
add('rcLeader','Commando · squad leader','Commandos',{...rc,pattern:'commando',color:'orange',extras:'bossPad'});
add('rcSniper','Commando · marksman','Commandos',{...rc,pattern:'sniper',color:'burgundy',extras:'sniperKit'});
add('rcGray','Commando · black armor','Commandos',{...rc,base:'black',wear:.39});

const arf=add('arf','ARF trooper','Recon',{helmet:'arf',weapon:'carbine'});
add('arfCamo','ARF · camouflage','Recon',{...arf,pattern:'digital',color:'gray',base:'ice'});
add('arfBlue','ARF · 501st','Recon',{...arf,helmet:'arf2',pattern:'legion',color:'blue',optic:'aerial'});
add('arfRed','ARF · Coruscant Guard','Recon',{...arf,helmet:'arf2',pattern:'guard',color:'burgundy',optic:'aerial'});
add('arf2','ARF · Devaron','Recon',{...arf,pattern:'attack',color:'olive',body:'phase2',weapon:'rifle'});
const air=add('airborne','Airborne trooper','Recon',{...p2,helmet:'air',pattern:'air',color:'orange',waist:'canvas',shoulder:'airborne',
  extras:'bag band',weapon:'carbine'});
add('airPurple','Airborne · 187th','Recon',{...air,pattern:'shock',color:'purple'});
add('airBlue','Airborne · 501st','Recon',{...air,pattern:'legion',color:'blue'});
add('barc','BARC trooper','Recon',{...p2,helmet:'barc',pattern:'recon',color:'burgundy',shoulder:'recon',weapon:'carbine'});
const scout=add('scout','Kashyyyk scout','Recon',{helmet:'scout',body:'scout',pattern:'camo',color:'olive',weapon:'carbine',wear:.8});
add('scoutWhite','Scout · white armor','Recon',{...scout,pattern:'plain',color:'white'});
add('scoutLead','Scout officer','Recon',{...scout,extras:'holsters pouches',shoulder:'single',color:'forest'});
add('engineer','Combat engineer','Specialists',{...p2,helmet:'engineer',weapon:'carbine',wear:.77});
add('special','Clone specialist','Specialists',{...p2,optic:'scope'});
add('heavy','Heavy trooper','Infantry',{...p1,shoulder:'single',extras:'canisters',pack:'heavy',weapon:'rotary'});
add('rps','Rocket trooper','Infantry',{weapon:'rps6'},'draa');
add('eod','Bomb squad trooper','Specialists',{pattern:'bomb',color:'orange',pack:'bomb',weapon:'carbine'});
add('eod2','Bomb disposal · alternate','Specialists',{pattern:'bomb',base:'bone',color:'coral',weapon:'unarmed'});
add('medic','Combat medic','Specialists',{...p2,pattern:'legion',color:'navy',extras:'insignia',pack:'medic',weapon:'carbine'});
add('specops','Special operations trooper','Specialists',{helmet:'spec',base:'ice',pattern:'special',color:'red',weapon:'carbine'});
add('jetCmdr','Special ops commander','Officers',{helmet:'spec',base:'bone',pattern:'special',color:'gold',shoulder:'double',
  waist:'kama',extras:'holsters',optic:'aerial',weapon:'pistols'});
add('shadow','Utapau shadow trooper','Specialists',{...p2,base:'steel',pattern:'stealth',color:'gray',weapon:'carbine'});
add('purge','Purge trooper · early Empire','Specialists',{...p2,helmet:'purge',pattern:'stealth',base:'black',color:'red',
  waist:'split',shoulder:'single',weapon:'carbine'});
const pilot=add('pilot1','Clone pilot · Phase I','Flight',{helmet:'pilot',color:'gold',pattern:'pilot',weapon:'unarmed',extras:'hoses'});
add('pilot2','ARC-170 pilot','Flight',{...pilot,helmet:'flight',body:'flight',extras:'hoses strap'});
add('closedPilot','Clone pilot · Phase II','Flight',{...pilot,helmet:'closed',body:'phase2',pattern:'plain',color:'slate'});
add('pilotStealth','Stealth pilot','Flight',{...pilot,helmet:'stealth',body:'flight',base:'black',color:'charcoal'});
add('pilotShadow','Shadow Squadron pilot','Flight',{...pilot,pattern:'arc',color:'gray'});
add('driver','AT-TE pilot','Flight',{...pilot,helmet:'driver',pattern:'recon',color:'burgundy'});
add('gunner','Clone gunner','Specialists',{helmet:'gunner',body:'gunner',pattern:'pilot',color:'sand',weapon:'carbine'});
const jet=add('jet','Jet trooper','Flight',{...p2,pack:'jet',color:'burgundy',pattern:'jet',weapon:'carbine'});
add('jet501','Jet trooper · 501st','Flight',{...jet,pattern:'jet',color:'blue',weapon:'rifle'});
add('marine','Galactic Marine','Environments',{helmet:'marine',body:'marine',pack:'marine',color:'burgundy',pattern:'marine',waist:'marine',shoulder:'marine'});
const snow=add('snow','Cold weather trooper','Environments',{helmet:'snow',body:'cold',base:'ice',pattern:'cold',color:'blue',waist:'snow',weapon:'carbine',pack:'snow'});
add('snow2','Cold weather · alternate','Environments',{...snow,color:'red',pattern:'arc'});
add('sand','Desert trooper','Environments',{helmet:'desert',body:'desert',pattern:'wolf',color:'charcoal',pack:'sand',waist:'snow',weapon:'carbine',wear:.86});
add('scuba','SCUBA trooper','Environments',{helmet:'scuba',body:'scuba',pattern:'plain',color:'gray',pack:'scuba'});
add('hawk','Hawkbat rain gear','Environments',{shoulder:'poncho',wear:.85});
add('mud','Mud Jumper','Environments',{shoulder:'mud',wear:.86});

for(const [i,key] of ['sgt','lt','captain','commander'].entries()) {
  const idx=[4,1,2,3][i];
  add(key,'Clone '+ranks[idx].toLowerCase(),'Officers',{color:officerColors[idx],pattern:'rank'});
}
const leader=add('officer1','Marshal commander · Phase I','Officers',{optic:'visor',extras:'beacon',color:'orange',pattern:'attack',weapon:'carbine'});
add('officer2','Marshal commander · Phase II','Officers',{...leader,helmet:'p2',body:'phase2',pack:'marshal'});
add('bacara','Marine commander','Officers',{...p2,helmet:'bacara',extras:[],waist:'marine',shoulder:'airborne',color:'burgundy',weapon:'carbine'});
add('captain2','Captain · hybrid armor','Officers',{...arc,helmet:'welded',body:'phase2',pattern:'legion',color:'blue',weapon:'pistols'});
add('wolffe2','Recon commander · Phase II','Officers',{...p2,helmet:'barc',optic:'finder',waist:'kama',color:'slate',weapon:'pistols',extras:'beacon holsters'});
add('visor','Star Corps commander','Officers',{...arc,helmet:'p2',optic:'binocs',color:'gold',waist:'canvas',shoulder:'officer',weapon:'rifle',extras:'holsters'});

const unit=(id,name,pattern,color,opts={})=>add(id,name,'Units',{...p2,pattern,color,...opts});
const early={helmet:'p1',body:'standard'};
const command={optic:'finder',shoulder:'double',waist:'split',extras:'holsters',weapon:'pistols'};
const support={pack:'heavy',shoulder:'single',extras:'canisters',weapon:'rotary'};
const marksman={optic:'scope',waist:'kama'};
unit('501','501st Legion','legion','navy');
unit('501p1','501st · Phase I','legion','blue',early);
unit('501lead','501st · officer','legion','blue',command);
unit('501spec','501st · specialist','legion','navy',marksman);
unit('332','332nd Company','division','navy',{weapon:'carbine'});
unit('212','212th Attack Battalion','attack','orange');
unit('212lead','212th · officer','attack','orange',{...command,pack:'heavy',extras:'strap holsters'});
unit('187','187th Attack Battalion','shock','purple');
unit('327','327th Star Corps','star','gold',{shoulder:'officer',waist:'canvas'});
unit('442','442nd Siege Battalion','siege','green');
unit('91','91st Recon Corps','recon','red');
unit('91p1','91st · Phase I','recon','red',early);
unit('104','104th Wolfpack','wolf','slate');
unit('104p1','104th · Phase I','wolf','gray',early);
unit('104red','104th · Malevolence','wolf','burgundy',{...early,weapon:'carbine'});
unit('104heavy','104th · heavy','wolf','charcoal',support);
unit('104lead','104th · officer','wolf','slate',command);
unit('41','41st Elite Corps','guard','slate');
unit('41green','41st · Green Company','green','forest',early);
unit('41heavy','41st · heavy','heavy','olive',support);
unit('41spec','41st · ranger','camo','olive',marksman);
unit('doom','Doom’s unit','doom','forest');
unit('coruscant','Coruscant Guard','shock','red');
unit('shock1','Shock trooper · Phase I','shock','red',early);
unit('guardHeavy','Guard · heavy','shock','burgundy',support);
unit('guardSpec','Guard · specialist','shock','red',marksman);
unit('guardLead','Guard · officer','shock','red',command);
unit('kamino','Kamino security','guard','charcoal',{weapon:'carbine'});
unit('kaminoLead','Kamino commander','guard','charcoal',{...command,optic:'aerial'});

variants.push(...machines);
for(const key of machineCategories) if(!categories.includes(key)) categories.push(key);

export const byVariant=Object.fromEntries(variants.map(v=>[v.id,v]));
export const patternID=key=>equipment.pattern.findIndex(([id])=>id===key);
export const baseColor=key=>finishOptions.find(([id])=>id===key)[2];
export function configuration(id,wear) {
  const spec=byVariant[id].spec;
  return {...spec,extras:[...spec.extras],wear:wear??spec.wear};
}

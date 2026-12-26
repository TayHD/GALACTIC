// Geometry families and the parts that fit them. Each preset stores a
// complete, serializable selection. The editor and tests share this table.
export const machines=[];
export const chassis={};
export const machineReferences={};
export const machineCategories=[];
const concept=(key,episode)=>machineReferences[key]='https://www.starwars.com/series/clone-wars/'+episode+'-concept-art-gallery';
const db=(key,slug)=>machineReferences[key]='https://www.starwars.com/databank/'+slug;
const legion=(key,slug)=>machineReferences[key]='https://www.atomicmassgames.com/character/'+slug+'/';
const article=(key,slug)=>machineReferences[key]='https://www.atomicmassgames.com/transmission/'+slug+'/';
const option=(label,...rows)=>({label,rows});
function define(model,category,ref,series,heading,views,slots,frame,opts={}) {
  if(!machineCategories.includes(category)) machineCategories.push(category);
  const faction=opts.faction||'cis';
  const defaults=Object.fromEntries(Object.entries(slots).map(([k,{rows}])=>[k,rows[0][0]]));
  const spec={machine:model,base:'white',color:'#edece8',pattern:'plain',wear:.71,extras:[],...defaults};
  chassis[model]={model,category,faction,series,heading,views,slots,frame,spec,ref,...opts};
}
function unit(id,name,model=id,changes={},source=chassis[model].ref) {
  const {faction,category,spec}=chassis[model];
  machines.push({id,name,category,faction,source,spec:{...spec,...changes}});
}
export const byArmy=(variant)=>variant.faction||'republic';
export const settings=spec=>chassis[spec.machine]?.slots;
export function machineLabel(spec,slot) {
  const opts=settings(spec)?.[slot];
  return opts?.rows.find(([code])=>code===spec[slot])?.[1]||'';
}
export function machineDescription(spec) {
  const {slots,summary}=chassis[spec.machine];
  const keys=summary||Object.keys(slots);
  return keys.map(key=>machineLabel(spec,key)).filter(v=>v&&v!=='None').slice(0,2).join(' · ');
}
export function validMachine(spec) {
  const parts=settings(spec);
  return parts&&Object.entries(parts).every(([k,{rows}])=>rows.some(([id])=>id===spec[k]));
}
export function cleanMachine(spec,updates) {
  if(spec.machine==='droideka') {
    if(updates.posture==='roll') updates.deflector='off';
    if(updates.deflector==='on') updates.posture='deploy';
  }
  return {...spec,...updates};
}

// View data [azimuth, pitch, X, Y, Z, width, height, front clearance].
// Distances describe the normalized display model, in studio metres.
db('rps6','rps-6-rocket-launcher');
db('b1','battle-droid');
db('b1Jet','b1-series-rocket-battle-droid');
db('oom','aat');
legion('b1Arm','b1-battle-droid-unit');
db('b2','super-battle-droid');
legion('b2Arm','b2-battle-droids');
article('b2Heavy','b2-super-battle-droids');
db('b2Jet','b2-rp-battle-droid');
concept('b2Diagram','the-unknown');
concept('b1RocketPlan','rising-malevolence');
db('b2Boost','super-battle-droid-rocket-trooper');
db('droideka','droideka');
legion('ddkKit','separatist-alliance-starter-set');
db('ddkSniper','sniper-droid');

const infantry='Battle droids',heavy='Destroyers';
legion('cisKit','separatist-alliance-card-pack');
machineReferences.b1Plan='https://cdn.svc.asmodee.net/production-amgcom/uploads/2025/11/SWQ30_AssemblyDiagram.pdf';
const b1Arms=option('Weapon',['e5','E-5 rifle','b1Arm'],['e5c','E-5C heavy blaster','b1Arm'],['e60r','E-60R launcher','b1Arm'],['e5s','E-5s sniper rifle','cisKit'],['binocs','Electrobinoculars','b1Plan']);
define('b1',infantry,'b1','B1 series',['Battle','droid'],['Full body','Head','Equipment'],{
  weapon:b1Arms,
  pack:option('Back unit',['receiver','Receiver pack','b1Arm'],['command','Command aerial','oom'],['jet','Rocket pack','b1Jet'],['none','None','b1']),
  optic:option('Head unit',['none','Standard','b1'],['aerial','Aerial','oom'],['lamp','Floodlight','b1Jet']),
  tool:option('Left forearm',['none','Standard','b1'],['cutter','Wrist tool','b1RocketPlan'])
},(s,i)=>{
  const rocket=s.weapon==='e60r';
  return [
    [rocket?-.67:-.505,.065,0,.939,.025,rocket?1.48:1.17,1.9,.134],
    [-.606,.046,0,1.676,.09,.53,.48,.091],
    s.weapon==='binocs'?[-.712,.134,0,1.624,.272,.809,.688,.115]:s.weapon==='e5s'?[.071,.118,.181,1.05,.348,1.378,.96,.105]:rocket?[-.706,.171,-.18,1.38,.341,1.25,.776,.156]:[.199,.064,.092,1.042,.338,1.26,.76,.127]
  ][i];
},{keywords:'CIS separatist droid infantry clanker OOM'});

define('b2',infantry,'b2','B2 series',['Super','battle droid'],['Full body','Sensors','Weapon'],{
  weapon:option('Right arm',['twin','Twin blasters','b2'],['acm','Heavy cannon','b2Heavy'],['triple','Triple blasters','b2Diagram'],['ha','Arm launcher','b2Arm']),
  posture:option('Stance',['aim','Single arm','b2Arm'],['salvo','Both arms','b2Boost'],['rest','Lowered','b2']),
  pack:option('Propulsion',['none','None','b2'],['jet','Repulsor jets','b2Jet'],['boost','Boost pack','b2Boost'])
},(s,i)=>[
  s.pack==='boost'?[-.402,.046,0,1.018,.04,1.65,2.102,.167]:[-.306,.056,0,.929,.066,1.39,1.885,.14],
  s.pack==='boost'?[2.463,.149,0,1.63,-.13,1.538,1.17,.164]:[.192,.138,0,1.55,.16,1.071,.852,.13],
  s.posture==='rest'?[-.753,.217,-.442,.92,.13,.93,.93,.08]:[-.801,.17,-.336,1.36,.57,1.01,.854,.14]
][i]);
function destroyerFrame(s,i) {
  const sniper=s.machine==='ddkSniper';
  if(s.posture==='roll') return [[1.217,.146,0,.728,0,1.61,1.51,.13],[.45,.152,0,.644,.565,.83,.75,.11],[.552,.135,-.17,.419,.42,.95,.88,.14]][i];
  return [
    s.deflector==='on'?[-.53,.133,0,1.048,.055,2.785,2.385,.16]:[-.53,.143,0,.926,.105,2.13,1.96,.354],
    [-.5,.104,0,1.454,.394,1.38,1.024,.125],
    sniper?[-.821,.149,0,1.096,.724,1.6,1.22,.16]:[-.63,.182,-.531,.754,.671,1.29,1.12,.197]
  ][i];
}
define('droideka',heavy,'droideka','Destroyer droid',['Droideka'],['Overview','Sensors','Cannons'],{
  posture:option('Chassis',['deploy','Deployed','ddkKit'],['roll','Wheel mode','ddkKit']),
  deflector:option('Deflector',['off','Field off','droideka'],['on','Field on','droideka'])
},destroyerFrame,{keywords:'destroyer shield ball rolling droid'});
define('ddkSniper',heavy,'ddkSniper','Droideka',['Sniper','droid'],['Overview','Sensors','Rifle'],{
  weapon:option('Weapon',['sniper','Long rifle','ddkSniper']),
  armor:option('Shield',['mantlet','Armored shell','ddkSniper'],['open','Open frame','ddkKit'])
},destroyerFrame);

unit('b1','B1 battle droid');
unit('b2','B2 super battle droid');
unit('droideka','Droideka');
unit('b1heavy','B1 · heavy gunner','b1',{weapon:'e5c'},'b1Arm');
unit('b1launcher','B1 · launcher','b1',{weapon:'e60r'},'b1Arm');
unit('b1command','OOM command droid','b1',{pack:'command',optic:'aerial'},'oom');
unit('b1pilot','OOM pilot droid','b1',{pack:'none',optic:'aerial'},'oom');
unit('b1observer','B1 · squad leader','b1',{weapon:'binocs',pack:'command'},'b1Plan');
unit('b1sniper','B1 · marksman','b1',{weapon:'e5s'},'cisKit');
unit('b1Jet','B1 · rocket droid','b1',{pack:'jet',optic:'lamp',tool:'cutter'},'b1Jet');
unit('b2acm','B2-ACM · heavy cannon','b2',{weapon:'acm'},'b2Heavy');
unit('b2ha','B2-HA · launcher','b2',{weapon:'ha',posture:'rest'},'b2Arm');
unit('b2rp','B2-RP · rocket droid','b2',{pack:'jet',posture:'salvo'},'b2Jet');
unit('b2Boost','B2 · rocket trooper','b2',{weapon:'triple',pack:'boost',posture:'salvo'},'b2Boost');
unit('ddkField','Droideka · shielded','droideka',{deflector:'on'});
unit('ddkWheel','Droideka · wheel mode','droideka',{posture:'roll'},'ddkKit');
unit('ddkSniper','Sniper droideka');

db('bx','commando-droid');
concept('shield','counterattack');
concept('bxDesign','rookies');
legion('bxKit','bx-series-droid-commandos-2');
const special='Specialists';
define('bx',special,'bx','BX series',['Commando','droid'],['Full body','Head','Weapon'],{
  weapon:option('Weapon',['e5','E-5 rifle','bx'],['blade','Vibrosword','bxKit'],['e5s','Sniper rifle','bxKit']),
  offhand:option('Guard',['none','None','bx'],['shield','Deflector shield','shield'])
},(s,i)=>[
  [s.offhand==='shield'?.145:-.31,.058,0,.929,.05,s.offhand==='shield'&&s.weapon==='blade'?1.89:1.489,1.91,.147],
  [-.285,.135,0,1.602,.05,.48,.49,.083],
  s.offhand==='shield'&&s.weapon==='blade'?[-.662,.146,-.45,1.28,.5,1.15,1.116,.15]:s.weapon==='blade'?[-.13,.031,.115,1.285,.349,1.29,1.14,.11]:s.offhand==='shield'?[-.68,.173,-.141,1.21,.465,1.3,1.076,.116]:[.181,.084,.12,1.156,.356,1.281,.734,.124]
][i]);
unit('bx','BX commando droid');
unit('bxblade','BX · vibrosword','bx',{weapon:'blade'},'bxKit');
unit('bxshield','BX · shield carrier','bx',{offhand:'shield'},'shield');
unit('bxsniper','BX · sniper','bx',{weapon:'e5s'},'bxKit');

db('magna','magna-guard');
db('staff','electrostaff');
legion('magnaKit','ig-100-magnaguards-2');
define('magna',special,'magna','Bodyguard',['IG-100','MagnaGuard'],['Full body','Head','Staff'],{
  mantle:option('Mantle',['cloak','Cloak & wrap','magna'],['hood','Head wrap','magnaKit'],['bare','Bare chassis','magna']),
  weapon:option('Electrostaff',['active','Energized','staff'],['staff','Inactive','magnaKit'])
},(s,i)=>[[.256,.033,0,.95,.054,1.895,1.934,.199],[-.263,.098,0,1.601,.07,.617,.595,.072],[-.275,.033,.633,1.593,.559,.75,.739,.052]][i],{keywords:'IG 100 guard electrostaff bodyguard'});
unit('magna','IG-100 MagnaGuard');
unit('magnaBare','IG-100 · bare chassis','magna',{mantle:'bare',weapon:'staff'},'magnaKit');

const command='Command droids';
db('tactical','t-series-tactical-droid');
db('superTac','super-tactical-droid');
db('kalani','general-kalani');
concept('tDraw','the-citadel');
concept('superDraw','secret-weapons');
legion('tKit','super-tactical-droid-commanders');
legion('superKit','customizable-command-droid');
for(const model of ['tactical','superTac']) {
  const sup=model==='superTac';
  const drawing=sup?'superDraw':'tDraw';
  const posture=sup?[['point','Directing','kalani'],['rest','At rest',drawing]]:[['rest','At rest',drawing],['point','Directing','tactical']];
  const gear=[['none','Unarmed',drawing],['pistol','Blaster pistol','tKit']];
  if(sup)gear.push(['staff','Electrostaff','superKit']);
  define(model,command,model,sup?'Super tactical':'T-series',sup?['Command','droid']:['Tactical','droid'],['Full body','Head','Torso'],{
    posture:option('Stance',...posture),
    weapon:option('Right hand',...gear)
  },(s,i)=>[
    [s.posture==='point'?-.221:-.375,.054,s.posture==='point'?.13:0,.904,.035,s.posture==='point'?1.78:1.25,1.85,.135],
    [-.208,.036,0,sup?1.697:1.721,.03,.525,.447,.057],
    [-.415,.058,0,1.363,.03,.961,.795,.139]
  ][i],{keywords:sup?'Kalani Kraken Aut-O super tactical droid':'TX T series tactical K2-B4'});
}
unit('tactical','T-series tactical droid');
unit('superTac','Super tactical droid');
unit('superTacArmed','Super tactical · armed','superTac',{posture:'rest',weapon:'pistol'},'tKit');

db('aqua','aqua-droid');
concept('aquaDraw','gungan-attack');
legion('aquaKit','aqua-droid-unit-expansion');
define('aqua',special,'aqua','Aquatic assault',['Aqua','droid'],['Full body','Sensors','Weapon'],{
  posture:option('Stance',['aim','Combat','aquaKit'],['rest','Extended','aquaDraw'],['compact','Compacted','aquaDraw']),
  weapon:option('Right arm',['laser','Laser cannon','aquaDraw'],['heavy','Heavy blaster','aquaKit'],['retract','Retracted','aqua'])
},(s,i)=>{
  const fold=s.posture==='compact';
  return [
    fold?[-.513,.066,0,.8,.03,1.22,1.68,.116]:[-.529,.118,0,.914,.14,1.85,1.93,.246],
    [.315,.098,0,fold?1.416:1.62,.177,1.214,.85,.154],
    s.posture==='aim'?[-.944,.2,-.429,1.53,.727,1.42,.937,.27]:[-.706,.134,-.421,fold?.61:.94,.172,1.192,1.19,.16]
  ][i];
},{keywords:'AQ aquatic assault Kamino underwater Mon Cala'});
unit('aqua','Aqua droid');
unit('aquaHeavy','Aqua droid · heavy','aqua',{weapon:'heavy'},'aquaKit');
unit('aquaFold','Aqua droid · compacted','aqua',{posture:'compact',weapon:'retract'},'aquaDraw');

const walkers='Droid walkers';
const rs=(key,page)=>machineReferences[key]='https://www.rebelscum.com/'+page+'.asp';
db('dwarf','dwarf-spider-droid');
define('dwarf',walkers,'dwarf','DSD1',['Dwarf spider','droid'],['Overview','Sensors','Cannon'],{
  posture:option('Suspension',['standard','Raised','dwarf'],['lowered','Lowered','dwarf']),
  weapon:option('Laser cannon',['level','Level','dwarf'],['elevated','Elevated','dwarf'])
},(s,i)=>{
  const dy=s.posture==='lowered'?-.145:0;
  return [
    [-.402,.126,0,.85+dy*.56,.043,dy?2.97:2.59,dy?1.96:2.097,.253],
    [-.271,.116,0,1.149+dy,.235,1.163,.978,.126],
    [-.931,.094,0,.994+dy,.707,1.314,.979,.15]
  ][i];
},{keywords:'DSD1 scout commerce guild quadruped'});
unit('dwarf','DSD1 dwarf spider droid');

db('homing','homing-spider-droid');
rs('og9Kit','TCWvehHomingSpiderDroid');
define('homing',walkers,'homing','OG-9',['Homing','spider droid'],['Overview','Hull','Cannons'],{
  posture:option('Stance',['wide','Splayed','homing'],['narrow','Upright','og9Kit']),
  direction:option('Turrets',['front','Aligned','homing'],['split','Split arcs','og9Kit'])
},(s,i)=>[
  [-.33,.134,0,.823,0,s.posture==='wide'?3.066:2.727,2.172,.224],
  [.569,.196,0,1.035,.017,1.597,1.372,.157],
  [-.81,.107,0,.935,.181,1.677,1.41,.186]
][i],{vehicle:true,keywords:'OG 9 spider walker turbolaser'});
unit('homing','OG-9 homing spider droid');

db('crab','lm-432-muckraker-crab-droid');
legion('crabKit','lm-432-crab-droids');
article('crabGun','scene-to-stats-lm-432-crab-droids');
define('crab',walkers,'crab','LM-432',['Crab','droid'],['Overview','Sensors','Cannon'],{
  frame:option('Chassis',['four','Four legs','crabKit'],['six','Six legs','crab']),
  posture:option('Stance',['rest','Braced','crabKit'],['strike','Raised claw','crabKit']),
  weapon:option('Underslung gun',['twin','Twin blasters','crab'],['laser','Heavy laser','crabGun'])
},(s,i)=>[
  [-.478,.19,0,.573,.035,s.frame==='six'?2.933:2.792,1.818,.246],
  [.296,.236,0,.853,.403,1.024,.85,.128],
  [-.22,-.073,0,.545,.411,1.062,.997,.16]
][i],{vehicle:true,keywords:'LM 432 Muckraker Techno Union'});
unit('crab','LM-432 crab droid');
unit('crab6','LM-432 · six legs','crab',{frame:'six',weapon:'laser',posture:'strike'});

db('tri','octuptarra-droid');
rs('triKit','TCWvehOctuptarra');
concept('triArt','the-hidden-enemy');
define('tri',walkers,'tri','Tri-droid',['Octuptarra','droid'],['Overview','Sensors','Cannons'],{
  chassis:option('Chassis',['large','Combat artillery','tri'],['small','Agile walker','triKit']),
  direction:option('Turret',['forward','Level battery','triArt'],['staggered','Offset battery','tri'])
},(s,i)=>{
  const y=s.chassis==='large'?1.48:1.38;
  return [[-.352,.126,0,.911,0,2.697,2.179,.243],[.323,.076,0,y,.073,1.107,1.04,.128],[-.755,.08,0,y-.296,.274,1.687,1.183,.163]][i];
},{vehicle:true,keywords:'Tri droid octuptarra magna artillery tripod'});
unit('tri','Octuptarra tri-droid');
unit('triLight','Octuptarra · light','tri',{chassis:'small',direction:'staggered'},'triKit');

db('retail','retail-caucus-droid');
define('retail',walkers,'retail','Heavy sentry',['Retail Caucus','droid'],['Overview','Hull','Cannons'],{
  posture:option('Arm batteries',['aim','Concentrated','retail'],['guard','Split arcs','retail'],['down','Lowered','retail'])
},(s,i)=>[[-.553,.103,0,.91,.074,1.789,1.981,.172],[.484,.13,0,1.43,.167,1.271,1.074,.148],[-.716,.14,-.401,1.119,.24,1.076,.786,.125]][i],
{keywords:'private army heavy battle droid guns'});
unit('retail','Retail Caucus droid');

const armor='Armor',speeders='Speeders',artillery='Artillery',transports='Transports',republic={faction:'republic',vehicle:true};
db('aat','aat');
rs('aatPlan','TCWvehAAT');
machineReferences.aatHistory='https://www.starwars.com/databank/aat-battle-tank-history-gallery';
define('aat',armor,'aat','Trade Federation',['AAT'],['Overview','Turret','Launchers'],{
  hatch:option('Cupola',['closed','Sealed','aatPlan'],['open','B1 commander','aat']),
  bearing:option('Main cannon',['center','Traversing forward','aat'],['slew','Starboard','aatHistory'],['rise','Elevated','aatHistory'])
},(s,i)=>[
  [-.678,.267,0,.862,.039,3.28,2.25,.243],
  [.725,.209,0,1.309,-.566,1.78,1.43,.241],
  [-.566,.162,0,.363,1,2.393,1.421,.181]
][i],{vehicle:true,keywords:'armored armoured assault tank AAT trade federation medium tank'});
unit('aat','AAT assault tank');
unit('aatCommand','AAT · command','aat',{hatch:'open',bearing:'slew'},'aat');

legion('saber','tx-130-saber-class-fighter-tank');
article('saberGun','scene-to-stats-tx-130-saber-class-tank');
rs('saberPlan','TCWvehRepublicTank');
const openGunner=[['p1','Phase I','p1'],['p2','Phase II','p2'],['gunner','Vehicle gunner','gunner'],['driver','AT-TE crew','driver']];
define('saber',armor,'saberGun','TX-130',['Saber','tank'],['Overview','Turret','Cannons'],{
  turret:option('Top turret',['twin','Twin laser turret','saberGun'],['beam','Beam cannon','saberGun']),
  crew:option('Gunner',['sealed','Sealed hatch','saberPlan'],...openGunner),
  aim:option('Elevation',['level','Level','saberGun'],['rise','Elevated','saberPlan'],['traverse','Turret angled','saberGun'])
},(s,i)=>[[-.71,.344,0,.651,0,3.28,2.015,.214],
  [.61,.264,0,1.054,-.583,1.553,1.25,.141],
  [-1.029,.168,-.593,.793,-.361,1.941,1.307,.167]][i],{...republic,keywords:'sabre class fighter tank TX-130 TX130 Republic'});
unit('saber','TX-130 Saber tank');
unit('saberBeam','TX-130 · beam turret','saber',{turret:'beam',crew:'gunner',aim:'traverse'},'saberGun');

db('persuader','nr-n99-persuader-class-tank-droid');
rs('persuaderPlan','TCWvehCATDroid');
define('persuader',armor,'persuader','NR-N99',['Persuader','tank droid'],['Overview','Sensors','Cannons'],{
  riders:option('Running boards',['bare','Clear','persuaderPlan'],['boarded','B1 infantry','persuader']),
  aim:option('Cannon elevation',['level','Level','persuaderPlan'],['raised','Raised','persuader'])
},(s,i)=>[[-.906,.203,0,.683,0,3.26,2.104,.258],
  [.61,.153,.076,1.059,.417,1.421,1.17,.151],
  [-1.021,.177,-.542,.571,.378,1.841,1.307,.173]][i],{vehicle:true,keywords:'NR N99 Persuader snail tank Corporate Alliance track tank droid'});
unit('persuader','NR-N99 Persuader');
unit('persuaderB1','NR-N99 · B1 riders','persuader',{riders:'boarded'},'persuader');

db('hailfire','hailfire-droid');
rs('hailfirePlan','TAChailfiredroid');
define('hailfire',artillery,'hailfire','IG-227',['Hailfire','droid'],['Overview','Optics','Launchers'],{
  payload:option('Launch tubes',['full','Fully loaded','hailfirePlan'],['partial','Partial salvo','hailfire'],['empty','Empty tubes','hailfire']),
  posture:option('Rack angle',['level','Low angle','hailfire'],['salvo','High angle','hailfirePlan']),
  cannon:option('Blaster',['level','Level','hailfire'],['down','Lowered','hailfirePlan'],['retract','Retracted','hailfire'])
},(s,i)=>[[-.526,.117,0,.85,.018,3.277,2.251,.224],
  [-.216,.213,0,.679,.141,1.2,1.01,.153],
  [.23,.29,.355,.962,-.037,1.162,.934,.149]][i],{vehicle:true,keywords:'IG 227 IG Banking Clan missile wheel rocket artillery'});
unit('hailfire','IG-227 Hailfire droid');

const field='Republic walkers';
db('atrt','at-rt-walker');
concept('atrtArt','darkness-on-umbara');
rs('atrtPlan','rots05atrt');
legion('atrtKit','republic-at-rt-2');
const scoutRiders=[['arf','ARF · Phase I','arf'],['arf2','ARF · Phase II','arfBlue'],['scout','Kashyyyk scout','scout'],['barc','BARC','barc'],...openGunner.slice(0,2)];
define('atrt',field,'atrtArt','AT-RT',['Recon','walker'],['Overview','Cockpit','Cannon'],{
  crew:option('Rider',...scoutRiders,['empty','Empty seat','atrtArt']),
  turret:option('Chin gun',['single','Laser cannon','atrtArt'],['twin','Twin cannons','atrt']),
  aim:option('Elevation',['forward','Forward','atrtArt'],['down','Lowered','atrtPlan']),
  stowage:option('Stowage',['bags','Side packs','atrtArt'],['canisters','Canister racks','atrt']),
  stance:option('Legs',['stride','Staggered','atrt'],['stand','Aligned','atrtArt'])
},(s,i)=>[[-.727,.086,0,1.009,.064,1.661,2.24,.191],
  [-1.01,.239,0,1.588,.023,1.353,1.149,.176],
  [-.72,.038,0,1.166,.666,1.147,.843,.132]][i],{...republic,keywords:'AT RT All terrain recon transport walker scout Umbara'});
unit('atrt','AT-RT recon walker');
unit('atrt2','AT-RT · twin cannon','atrt',{crew:'arf2',turret:'twin',stowage:'canisters',stance:'stand'},'atrt');

db('barcBike','barc-speeder');
concept('barcArt','legacy-of-terror');
concept('barcArt2','the-hidden-enemy');
machineReferences.barcCar='https://www.starwars.com/series/clone-wars/kidnapped-episode-gallery';
concept('barcNose','kidnapped');
machineReferences.barcKit='https://rebrickable.com/sets/75012-1/';
rs('barcPlan','rots05BARCspeeder');
define('barc',speeders,'barcBike','BARC',['Recon','speeder'],['Overview','Cockpit','Intake'],{
  crew:option('Rider',['barc','BARC','barc'],...scoutRiders.filter(([id])=>id!=='barc'),['empty','Empty seat','barcPlan']),
  car:option('Sidecar',['solo','Solo','barcPlan'],['gunner','Clone gunner','barcCar'],['sidecar','Empty sidecar','barcKit'])
},(s,i)=>[[-.962,.228,0,.628,0,3.25,1.972,.232],
  [-.823,.174,0,.773,-.382,1.342,1.153,.165],
  s.car==='solo'?[-.517,.068,0,.321,1.117,1.037,.691,.114]:[-.517,.13,-.72,.501,.398,1.351,1.113,.178]][i],{...republic,keywords:'BARC biker advanced recon commando speeder bike'});
unit('barcBike','BARC speeder','barc');
unit('barcCar','BARC · armed sidecar','barc',{crew:'p2',car:'gunner'},'barcCar');

db('stap','stap');
article('stapKit','scene-to-stats-stap-riders');
define('stap',speeders,'stap','STAP',['Patrol','platform'],['Overview','Steering','Blasters'],{
  crew:option('Rider',['pilot','B1 pilot','stapKit'],['pack','B1 with receiver','stap'],['empty','Empty platform','stap']),
  drive:option('Turbines',['on','Powered','stap'],['off','Idle','stapKit']),
  bearing:option('Blasters',['level','Level','stap'],['up','Raised','stapKit'])
},(s,i)=>[[-.843,.08,0,1.123,.057,1.897,2.51,.231],
  [-.978,.179,0,1.621,-.111,1.5,1.342,.157],
  [-.589,.104,0,1.739,.354,1.314,.997,.135]][i],{vehicle:true,keywords:'STAP B1 single trooper aerial platform reconnaissance speeder'});
unit('stap','STAP patrol platform');

db('atte','at-te-walker');
rs('attePlan','TCWvehATTE');
concept('atteArt','liberty-on-ryloth');
concept('atteDeployment','cargo-of-doom');
const fire=option('Ball turrets',['level','Forward','attePlan'],['split','Split arcs','atte']);
const heavyStance=option('Stance',['standard','Braced','attePlan'],['staggered','Staggered','atteArt'],['splay','Splayed','atte']);
const walkerCrew=option('Gunner',[...openGunner[2]],...openGunner.slice(0,2),openGunner[3],['empty','Empty seat','attePlan']);
define('atte',field,'atte','AT-TE',['Tactical','enforcer'],['Overview','Cockpit','Cannon'],{
  crew:walkerCrew,stance:heavyStance,
  turret:option('Mass driver',['center','Forward','atte'],['rise','Elevated','atteDeployment'],['turn','Traverse','atteArt']),fire
},(s,i)=>[[-.811,.237,0,.891,0,3.829,2.464,.326],
  [.531,.115,0,1.09,.941,1.889,1.363,.187],
  [-1.054,.209,0,1.604,.489,2.266,1.412,.224]][i],{...republic,keywords:'AT TE All terrain tactical enforcer walker six legs artillery'});
unit('atte','AT-TE tactical enforcer');

rs('atapPlan','TACatapwalker');
define('atap',field,'atapPlan','AT-AP',['Attack','pod'],['Overview','Turret','Cannons'],{
  crew:walkerCrew,
  support:option('Stabilizer',['down','Deployed','atapPlan'],['stowed','Folded','atapPlan']),
  stance:option('Rear legs',['standard','Braced','atapPlan'],['staggered','Staggered','atapPlan']),
  turret:option('Upper cannon',['center','Forward','atapPlan'],['rise','Elevated','atapPlan'],['turn','Traverse','atapPlan'])
},(s,i)=>[[-.887,.191,0,1.027,.14,3.116,2.537,.283],
  [-.645,.228,0,1.802,-.231,1.47,1.06,.134],
  [.729,.113,0,1.463,.57,2.242,1.655,.233]][i],{...republic,keywords:'AT AP All terrain attack pod tripod heavy walker sniper'});
unit('atap','AT-AP attack pod');

db('av7','av-7-anti-vehicle-artillery-cannon');
machineReferences.av7Kit='https://rebrickable.com/sets/75045-1/';
define('av7',artillery,'av7','AV-7',['Artillery','cannon'],['Overview','Gunner','Barrel'],{
  crew:walkerCrew,
  bearing:option('Aim',['raised','Raised','av7'],['level','Level','av7'],['high','High angle','av7Kit'],['sweep','Traversed','av7']),
  stance:option('Legs',['spread','Wide','av7'],['long','Extended fore & aft','av7Kit'])
},(s,i)=>[[-.894,.154,0,.721,0,3.657,2.074,.335],
  [-.942,.132,-.319,.934,-.565,1.088,.905,.124],
  [-1.024,.103,0,1.203,.504,2.441,1.745,.193]][i],{...republic,keywords:'AV 7 anti vehicle artillery Christophsis clone gunner heavy laser'});
unit('av7','AV-7 artillery cannon');

db('ddt','ddt-tank');
machineReferences.ddtField='https://www.starwars.com/series/clone-wars/defenders-of-peace-episode-gallery';
define('ddt',artillery,'ddt','DDT',['Defoliator','tank'],['Overview','Cupola','Launcher'],{
  hatch:option('Cupola',['open','B1 commander','ddt'],['closed','Sealed','ddtField']),
  bearing:option('Launcher',['standard','Raised','ddt'],['high','High angle','ddtField'],['low','Lowered','ddt'],['slew','Traverse','ddt'])
},(s,i)=>[[.746,.157,0,.963,.017,3.742,2.355,.238],
  [1.375,.235,.339,1.465,-.978,1.118,.886,.152],
  [-.782,.263,0,s.bearing==='high'?1.836:1.604,-.172,1.847,1.429,.164]][i],{vehicle:true,keywords:'DDT Defoliator Deployment Tank Lok Durd AAT Maridun'});
unit('ddt','DDT Defoliator tank');

db('spha','self-propelled-heavy-artillery-turbolaser-spha-t');
define('spha',artillery,'spha','SPHA-T',['Heavy','turbolaser'],['Overview','Tower','Emitter'],{
  turret:option('Turbolaser',['forward','Raised','spha'],['high','High angle','spha'],['low','Low angle','spha'],['turn','Traversed','spha']),
  emitter:option('Emitter',['on','Charged','spha'],['off','Idle','spha']),
  stance:option('Legs',['set','Planted','spha'],['march','Offset','spha'])
},(s,i)=>[[-.691,.094,0,.978,0,2.888,2.456,.318],
  [.492,.104,0,.831,.277,1.556,1.238,.126],
  [s.turret==='turn'?-.74:-.621,.374,s.turret==='turn'?-.389:0,s.turret==='high'?1.944:1.817,s.turret==='high'?.271:.518,1.346,1.124,.192]][i],{...republic,keywords:'SPHA T self propelled heavy artillery turbolaser Geonosis 12 legs'});
unit('spha','SPHA-T heavy artillery');

concept('rx200','the-zillo-beast');
machineReferences.rxField='https://www.starwars.com/series/clone-wars/the-zillo-beast-episode-gallery';
define('rx200',armor,'rx200','RX-200',['Stun','tank'],['Overview','Cockpit','Projector'],{
  turret:option('Turret',['forward','Raised','rx200'],['high','High angle','rxField'],['level','Level','rx200'],['turn','Traverse','rxField']),
  emitter:option('Stun projector',['on','Energized','rxField'],['off','Idle','rx200'])
},(s,i)=>[[-.806,.341,0,.693,0,3.172,1.966,.237],
  [.749,.178,0,.496,.526,1.339,.921,.159],
  [s.turret==='turn'?-1.036:-.54,.286,s.turret==='turn'?-.797:0,s.turret==='high'?1.401:1.069,s.turret==='turn'?.773:1.096,1.233,1.012,.169]][i],{...republic,keywords:'RX 200 Falchion Malastare Zillo beast stun tank'});
unit('rx200','RX-200 stun tank');

concept('superTank','weapons-factory');
machineReferences.superTankField='https://www.starwars.com/series/clone-wars/weapons-factory-episode-gallery';
define('superTank',armor,'superTank','Geonosis',['Super','tank'],['Overview','Prow','Cannons'],{
  battery:option('Side batteries',['forward','Forward','superTank'],['raised','Raised','superTankField'],['down','Level','superTank'])
},(s,i)=>[[-.923,.149,0,.773,.032,3.222,1.987,.266],
  [-.561,.114,0,.617,.932,1.681,1.421,.153],
  [-1.114,.126,-.748,.51,.071,1.281,1.116,.16]][i],{vehicle:true,keywords:'Progate Temple Geonosian heavy tank Separatist weapons factory'});
unit('superTank','Geonosian super tank');

db('mtt','mtt');
const kit=(key,code)=>machineReferences[key]='https://rebrickable.com/sets/'+code+'-1/';
kit('mttRack','7662');
kit('mttPanel','75058');
define('mtt',transports,'mtt','MTT',['Multi-troop','transport'],['Overview','Bridge','Bay'],{
  load:option('Deployment bay',['closed','Secured','mtt'],['full','Deploy 112 B1s','mttRack'],['half','Deploy 56 B1s','mttPanel'],['empty','Empty rack','mttRack']),
  aim:option('Blasters',['level','Level','mtt'],['raise','Elevated','mttPanel'])
},(s,i)=>[[-.888,.169,0,.613,0,3.666,1.93,.278],
  [.582,.182,0,.821,s.load==='closed'?.441:.248,1.193,.982,.144],
  [s.load==='closed'?-.466:-1.156,.125,0,.496,s.load==='closed'?1.041:1.233,1.446,1.008,.129]][i],{vehicle:true,keywords:'MTT Trade Federation multi troop transport B1 deployment rack'});
unit('mtt','MTT transport');
unit('mttDeploy','MTT deployment rack','mtt',{load:'full'},'mttRack');

kit('carrier','7929');
kit('carrierBack','75086');
kit('carrierFront','40686');
define('carrier',transports,'carrier','Trade Federation',['Droid','carrier'],['Overview','Pilots','Rack'],{
  crew:option('Drivers',['both','Two B1 pilots','carrierBack'],['solo','Single pilot','carrier'],['empty','Empty platform','carrierFront']),
  load:option('Droid rack',['full','Loaded','carrier'],['half','Half load','carrierBack'],['empty','Empty rack','carrierBack'],['clear','Bare platform','carrierFront'])
},(s,i)=>[[.988,.172,0,.428,0,3.282,1.728,.226],
  [-.937,.133,0,.443,.888,1.047,.796,.146],
  [1.23,.132,0,.49,-.442,1.879,.981,.125]][i],{vehicle:true,keywords:'Trade Federation platoon attack craft B1 battle droid carrier transport PAC'});
unit('carrier','Battle droid carrier');

rs('turboPlan','TCWvehCloneTurboTank');
kit('turboKit','75151');
machineReferences.jugDrive='https://www.starwars.com/juggernaut-concept-art-gallery-star-wars-the-bad-batch';
define('turbo',armor,'turboPlan','HAVw A6',['Clone','turbo tank'],['Overview','Front cab','Turrets'],{
  scope:option('Observation mast',['raised','Raised','turboKit'],['stowed','Lowered','turboPlan']),
  pods:option('Side launchers',['close','Secured','turboPlan'],['deploy','Open','turboPlan']),
  battery:option('Turrets',['forward','Forward','turboPlan'],['rise','Raised','turboKit'],['sweep','Traverse','turboPlan']),
  steer:option('Steering',['straight','Straight','turboPlan'],['right','Turn','jugDrive'])
},(s,i)=>[[-.962,.174,0,.783,0,3.831,2.204,.26],
  [.569,.089,0,.945,1.046,1.679,1.342,.161],
  [-.939,.152,0,1.376,.461,1.938,1.484,.147]][i],{...republic,keywords:'HAVw A6 Juggernaut clone turbo tank Kashyyyk Republic wheels'});
unit('turbo','A6 Juggernaut turbo tank');

const amg=(key,path)=>machineReferences[key]='https://cdn.svc.asmodee.net/production-amgcom/uploads/'+path+'.pdf';
amg('isp','2022/11/SWL85_Rulesheet_eng');
kit('ispDeck','8091');
kit('ispSeat','75359');
const swampPilots=[['scout','Kashyyyk scout','isp'],['p2','Phase II','isp'],['p1','Phase I','ispDeck'],['arf2','ARF','arfBlue'],['barc','BARC','barc'],['empty','Empty','isp']];
define('isp',speeders,'isp','ISP',['Swamp','speeder'],['Overview','Crew','Guns'],{
  crew:option('Pilot',...swampPilots),
  partner:option('Gunner',['match','Match pilot','isp'],...swampPilots),
  weapon:option('Armament',['twin','Twin blasters','isp'],['beam','Beam cannons','isp'],['missile','Missile pods','isp']),
  aim:option('Gun mounts',['level','Forward','ispDeck'],['split','Split arcs','isp'],['raise','Raised','ispSeat']),
  drive:option('Turbine',['off','Idle','isp'],['live','Powered','ispSeat'])
},(s,i)=>[[-.628,.242,0,.619,.027,3.461,1.882,.294],
  [-.519,.326,-.173,.703,-.24,2.473,1.453,.146],
  [-.293,.08,0,.586,.992,1.887,1.208,.162]][i],{...republic,keywords:'ISP infantry support platform swamp speeder Felucia Kashyyyk',summary:['crew','weapon']});
unit('isp','ISP swamp speeder');

kit('atot','10195');
machineReferences.atotInterior='https://www.lego.com/en-us/service/building-instructions/10195';
define('atot',field,'atot','AT-OT',['Open','transport'],['Overview','Cab','Passengers'],{
  crew:option('Passengers',['p2','Phase II','p2'],['p1','Phase I','p1'],['empty','Empty benches','atotInterior']),
  occupancy:option('Seating',['full','Full benches','atotInterior'],['squad','Alternate seats','atot']),
  ramp:option('Ramp',['up','Raised','atot'],['lower','Deployed','atotInterior']),
  stance:option('Legs',['standard','Planted','atot'],['staggered','Staggered','atotInterior'],['splay','Wide','atot']),fire
},(s,i)=>[[.912,.238,0,.813,0,3.622,2.145,.271],
  [-.584,.186,0,.976,1.001,1.546,1.142,.162],
  [-2.637,.585,0,.991,-.485,1.991,1.56,.188]][i],{...republic,keywords:'AT OT All Terrain Open Transport Felucia walkers eight leg troop carrier',summary:['crew','ramp']});
unit('atot','AT-OT open transport');

db('freeco','freeco-bike');
concept('freecoArt','trespass');
machineReferences.freecoStill='https://www.starwars.com/series/clone-wars/trespass-trivia-gallery';
kit('freecoKit','8085');
define('freeco',speeders,'freeco','CK-6',['Freeco','bike'],['Overview','Cabin','Turbines'],{
  crew:option('Rider',['snow','Cold assault','snow'],['marine','Galactic marine','marine'],...openGunner.slice(0,2),['empty','Empty seat','freecoArt']),
  canopy:option('Canopy',['closed','Sealed','freeco'],['up','Raised','freecoKit'],['off','Removed','freecoArt']),
  skid:option('Runners',['flight','Retracted','freeco'],['land','Parked','freecoStill']),
  drive:option('Turbines',['active','Active','freeco'],['off','Idle','freecoArt'])
},(s,i)=>[[-1.082,.243,0,.732,0,3.73,1.844,.286],
  [-.964,.247,0,s.skid==='land'?.555:.745,-.034,1.612,1.216,.133],
  [2.378,.174,.329,.577,-.861,1.984,1.182,.161]][i],{...republic,keywords:'freeco swoop CK 6 cold weather snow trooper Orto Plutonia'});
unit('freeco','CK-6 Freeco bike');

db('bike','speeder-bike');
machineReferences.bikeFilm='https://www.starwars.com/databank/speeder-bike-history-gallery';
amg('bikePlan','2026/05/SWQ207_74-ZSpeederBikes_Assembly');
define('speeder',speeders,'bikeFilm','74-Z',['Speeder','bike'],['Overview','Rider','Vanes'],{
  crew:option('Rider',['barc','BARC','barc'],...scoutRiders.filter(([id])=>id!=='barc'),['empty','Empty seat','bikePlan']),
  cargo:option('Stowage',['bedroll','Bedroll','bikeFilm'],['bare','Bare tray','bikePlan']),
  bank:option('Vanes',['level','Level','bike'],['left','Bank left','bikeFilm'],['right','Bank right','bikeFilm']),
  airBrake:option('Speed brakes',['in','Flush','bikePlan'],['out','Raised','bike']),
  blaster:option('Blaster',['level','Forward','bikePlan'],['low','Lowered','bike'])
},(s,i)=>[[.988,.179,0,.879,0,3.683,2.112,.281],
  [-.693,.179,0,1.126,-.594,1.574,1.503,.148],
  [.717,.104,0,.472,1.153,.94,.738,.091]][i],{...republic,keywords:'Aratech 74 Z light speeder bike Saleucami reconnaissance',summary:['crew','bank']});
unit('speeder','74-Z speeder bike');

db('mygeeto','mygeeto');
machineReferences.utat='https://republicbricks.com/products/ut-at';
machineReferences.utatGun='https://republicbricks.com/products/special-edition-ut-at-classic';
define('utat',armor,'utat','UT-AT',['Artillery','transport'],['Overview','Gunner','Bow'],{
  crew:option('Gunner',['p2','Phase II','utatGun'],['marine','Galactic marine','marine'],['gunner','Vehicle gunner','gunner'],['p1','Phase I','p1'],['empty','Unoccupied','utat']),
  turret:option('Main gun',['raise','Raised','mygeeto'],['level','Level','utatGun'],['high','High angle','utat'],['slew','Traverse','utat']),
  aim:option('Defense guns',['split','Split arcs','utat'],['wide','Splayed','utatGun'],['rear','Guard rear','utat'],['high','Raised','utatGun']),
  skis:option('Repulsor skis',['standard','Cruise','utat'],['glide','Flat','utatGun'],['brake','Brake','utat'])
},(s,i)=>[[.839,.292,0,.687,0,3.495,1.892,.266],
  [-1.069,.297,0,.937,-.175,1.32,.97,.146],
  [.601,.158,0,.44,.981,1.668,1.232,.17]][i],{...republic,keywords:'UT AT Unstable Terrain Artillery Transport Trident Mygeeto repulsorlift'});
unit('utat','UT-AT artillery transport');

machineReferences.j1='https://www.brickvault.toys/products/j-1-proton-cannon-minifig-scale';
machineReferences.ryloth='https://www.starwars.com/series/clone-wars/innocents-of-ryloth-episode-gallery';
define('j1',artillery,'j1','J-1',['Proton','cannon'],['Overview','Gunner','Breech'],{
  crew:option('Operator',['b1','B1 gunner','j1'],['empty','Empty','ryloth']),
  elevation:option('Elevation',['raised','Raised','j1'],['level','Level','ryloth'],['high','High angle','ryloth'],['slew','Traversed','j1']),
  stance:option('Legs',['braced','Braced','ryloth'],['wide','Extended','j1'],['close','Compact','j1']),
  recoil:option('Barrel',['out','In battery','j1'],['in','Recoil','ryloth'])
},(s,i)=>[[-.838,.158,0,.875,.08,3.74,2.454,.252],
  [-1.698,.084,-.48,.699,-.372,.697,.589,.108],
  [.96,.173,0,1.031,-.092,1.961,1.347,.156]][i],{vehicle:true,keywords:'J 1 proton cannon anti aircraft Separatist artillery Ryloth Nabat'});
unit('j1','J-1 proton cannon');

db('geo','geonosian');
db('sonic','geonosian-sonic-blaster');
concept('pointRain','landing-at-point-rain');
legion('geoLegion','geonosian-warriors-unit-expansion-2');
amg('geoSpear','2025/06/SWQ37_GeonosianWarriors_Assembly_web');
define('geonosian',special,'geoLegion','Geonosian',['Hive','warrior'],['Full body','Head','Weapon'],{
  weapon:option('Weapon',['sonic','Sonic blaster','sonic'],['pike','Pike','geoSpear'],['none','Unarmed','pointRain']),
  wings:option('Wings',['open','Spread','pointRain'],['fold','Folded back','geoLegion'],['high','Raised','geoSpear'],['none','Wingless','pointRain']),
  mantle:option('Gorget',['high','Warrior collar','geo'],['short','Short collar','pointRain']),
  legs:option('Stance',['wide','Forward','geoLegion'],['guard','Guard','pointRain']),
  charge:option('Emitter',['on','Active','sonic'],['off','Idle','geoLegion'])
},(s,i)=>[[-.177,.082,0,.972,0,2.861,2.177,.243],
  [.688,.073,0,1.614,.105,.704,.629,.107],
  s.weapon==='pike'?[-.626,.062,-.46,1.069,.169,1.514,1.923,.145]:[.262,.093,0,1.077,.394,1.063,.754,.151]][i],
  {keywords:'Geonosis Geonosian warrior sonic blaster pike winged drones'});
unit('geonosian','Geonosian warrior');
unit('geopike','Geonosian pikeman','geonosian',{weapon:'pike',wings:'fold',legs:'guard'},'geoSpear');

define('geoCannon',artillery,'pointRain','Geonosian',['Sonic','cannon'],['Overview','Drum','Emitter'],{
  aim:option('Barrel',['level','Level','pointRain'],['raise','Raised','pointRain'],['high','High angle','pointRain'],['cross','Traverse','pointRain']),
  power:option('Emitter',['hot','Charged','pointRain'],['off','Idle','pointRain'])
},(s,i)=>[[.868,.228,0,.862,0,3.078,1.935,.26],
  [-.726,.195,0,.932,-.091,1.889,1.799,.23],
  [.555,.145,s.aim==='cross'?.566:0,s.aim==='high'?1.814:s.aim==='raise'?1.39:.931,s.aim==='high'?.847:1.101,1.598,1.312,.167]][i],
  {vehicle:true,keywords:'Geonosis sonic cannon emplacement Point Rain'});
unit('geoCannon','Geonosian sonic cannon');

db('vulture','vulture-droid');
rs('vultureKit','TCWvehVultureDroid');
rs('vultureLeg','DTF_Vulture_Droid');
rs('vultureDorsal','The_Clone_Wars_Vulture_Droid');
define('vulture',walkers,'vultureKit','Ground sentry',['Vulture','droid'],['Overview','Sensors','Wing box'],{
  legs:option('Walking vanes',['still','Guard','vultureKit'],['stride','Stepping','vultureLeg'],['wide','Splayed','vultureDorsal']),
  head:option('Sensor head',['up','Raised','vultureKit'],['look','Scanning','vultureLeg'],['low','Lowered','vulture']),
  guns:option('Forward cannons',['out','Extended','vultureDorsal'],['in','Retracted','vultureKit'])
},(s,i)=>[[-.868,.161,0,1.02,0,2.971,2.33,.217],
  [.21,.088,s.head==='look'?.184:0,s.head==='low'?1.688:1.844,.291,1.293,1.011,.117],
  [-.441,.17,0,1.351,.187,1.863,1.323,.121]][i],{vehicle:true,keywords:'Variable Geometry Self Propelled Battle Droid walking mode Trade Federation vulture ground sentry'});
unit('vulture','Vulture droid · sentry');

amg('serviceKit','2026/06/SWQ201_SeparatistSpecialists_Assembly');
amg('republicKit','2026/06/SWQ200_RepublicSpecialists_Assembly');
db('ev','ev-a4-d');
concept('evLight','lair-of-grievous');
machineReferences.probePhoto='https://www.starwars.com/series/clone-wars/defenders-of-peace-episode-gallery';
article('pkRole','scene-to-stats-aqua-droids');
const service='Field support';
define('pk',service,'serviceKit','PK series',['Worker','droid'],['Full body','Optic','Cargo'],{
  load:option('Salvage',['drum','Recovered assembly','serviceKit'],['motor','Drive motor','serviceKit'],['empty','Empty hands','pkRole']),
  gaze:option('Head',['forward','Forward','serviceKit'],['side','Looking left','serviceKit'],['load','Inspecting','serviceKit']),
  gait:option('Feet',['offset','Staggered','serviceKit'],['stand','Planted','serviceKit'])
},(s,i)=>[[-.506,.074,0,.707,.04,1.136,1.45,.163],
  [.644,.126,0,1.244,.108,.682,.526,.084],
  [-.466,.148,0,.744,.231,.894,.627,.114]][i],{keywords:'PK series worker droid maintenance repair support technician labor labour'});
unit('pk','PK worker droid');

define('ev',service,'serviceKit','EV series',['Medical','droid'],['Full body','Sensors','Tools'],{
  rack:option('Tool arms',['open','Deployed','serviceKit'],['fold','Stowed','ev'],['off','Detached','evLight']),
  aux:option('Monocle',['scope','Fitted','evLight'],['none','Removed','ev']),
  look:option('Head',['ahead','Forward','serviceKit'],['table','Inclined','ev'],['turn','Turned','evLight'])
},(s,i)=>[[-.434,.097,0,.953,0,1.636,2.046,.179],
  [.248,.088,0,1.634,.149,.712,.621,.094],
  [-.739,.17,s.rack==='open'?-.232:0,1.181,.131,1.747,1.162,.157]][i],{keywords:'EV series medical droid technician surgical mechanic repair support'});
unit('ev','EV medical droid');

define('viper',service,'serviceKit','Viper',['Recon','droid'],['Overview','Sensors','Grippers'],{
  mode:option('Probe arms',['down','Lowered','serviceKit'],['out','Deployed','serviceKit']),
  optic:option('Dome',['ahead','Forward','serviceKit'],['dip','Searching','probePhoto'],['sweep','Side sweep','serviceKit']),
  lens:option('Lens',['standard','Optical','serviceKit'],['infrared','Infrared','probePhoto'])
},(s,i)=>[[-.417,.106,0,.881,.047,1.426,1.829,.202],
  [.308,.109,0,s.mode==='down'?1.273:1.069,.131,1.184,.842,.124],
  [-.494,.123,0,s.mode==='down'?.581:.618,.123,s.mode==='down'?1.133:1.821,1.228,.155]][i],{keywords:'Viper probe droid spy reconnaissance surveillance recon remotes'});
unit('viper','Viper recon droid');

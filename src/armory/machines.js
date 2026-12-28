import {registerProps} from './props.js';

// Geometry families and the parts that fit them. Each preset stores a
// complete, serializable selection. The editor and tests share this table.
import {fieldEquipment} from './field.js';
export const machines=[];
export const chassis={};
export const machineCategories=[];
const option=(label,...rows)=>({label,rows});
function define(model,category,series,heading,views,slots,frame,opts={}) {
  if(!machineCategories.includes(category)) machineCategories.push(category);
  const faction=opts.faction||'cis';
  const defaults=Object.fromEntries(Object.entries(slots).map(([k,{rows}])=>[k,rows[0][0]]));
  const spec={machine:model,base:'white',color:'#edece8',pattern:'plain',wear:.71,extras:[],...defaults};
  chassis[model]={model,category,faction,series,heading,views,slots,frame,spec,...opts};
}
function unit(id,name,model=id,changes={}) {
  const {faction,category,spec}=chassis[model];
  machines.push({id,name,category,faction,spec:{...spec,...changes}});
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

const infantry='Battle droids',heavy='Destroyers';
const b1Arms=option('Weapon',['e5','E-5 rifle'],['e5c','E-5C heavy blaster'],['e60r','E-60R launcher'],['e5s','E-5s sniper rifle'],['binocs','Electrobinoculars']);
define('b1',infantry,'B1 series',['Battle','droid'],['Full body','Head','Equipment'],{
  weapon:b1Arms,
  pack:option('Back unit',['receiver','Receiver pack'],['command','Command aerial'],['jet','Rocket pack'],['none','None']),
  optic:option('Head unit',['none','Standard'],['aerial','Head aerial'],['lamp','Floodlight']),
  tool:option('Left forearm',['none','Standard'],['cutter','Wrist tool'])
},(s,i)=>{
  const rocket=s.weapon==='e60r';
  return [
    [rocket?-.67:-.505,.065,0,.939,.025,rocket?1.48:1.17,1.9,.134],
    s.weapon==='binocs'?[-.606,.046,0,1.67,.205,.75,.62,.1]:[-.606,.046,0,1.676,.09,.53,.48,.091],
    s.weapon==='binocs'?[-.712,.134,0,1.624,.272,.809,.688,.115]:
      s.weapon==='e5s'?[-.145,.105,.164,1.088,.455,1.176,.674,.105]:
      s.weapon==='e5c'?[-.151,.116,-.035,1.14,.4,1.12,.614,.118]:
      rocket?[-.987,.139,-.19,1.51,.265,1.115,.718,.145]:[-.16,.108,-.03,1.118,.35,.808,.528,.115]
  ][i];
},{keywords:'CIS separatist droid infantry clanker OOM'});

const b2Modules=[['twin','Twin blasters'],['acm','Heavy cannon'],['triple','Triple blasters'],['ha','Arm launcher'],['quad','Four-port blaster']];
define('b2',infantry,'B2 series',['Super','battle droid'],['Full body','Sensors','Weapon'],{
  weapon:option('Right arm',...b2Modules),
  leftArm:option('Left arm',['hand','Manipulator'],...b2Modules),
  posture:option('Stance',['aim','Single arm'],['salvo','Both arms'],['rest','Lowered']),
  pack:option('Propulsion',['none','None'],['jet','Repulsor jets'],['boost','Boost pack'])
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
define('droideka',heavy,'Destroyer droid',['Droideka'],['Overview','Sensors','Cannons'],{
  posture:option('Chassis',['deploy','Deployed'],['roll','Wheel mode']),
  deflector:option('Deflector',['off','Field off'],['on','Field on'])
},destroyerFrame,{keywords:'destroyer shield ball rolling droid'});
define('ddkSniper',heavy,'Droideka',['Sniper','droid'],['Overview','Sensors','Rifle'],{
  weapon:option('Weapon',['sniper','Long rifle']),
  armor:option('Shield',['mantlet','Armored shell'],['open','Open frame'])
},destroyerFrame);

unit('b1','B1 battle droid');
unit('b2','B2 super battle droid');
unit('droideka','Droideka');
unit('b1heavy','B1 · heavy gunner','b1',{weapon:'e5c'});
unit('b1launcher','B1 · launcher','b1',{weapon:'e60r'});
unit('b1command','OOM command droid','b1',{pack:'command',optic:'aerial'});
unit('b1pilot','OOM pilot droid','b1',{pack:'none',optic:'aerial'});
unit('b1observer','B1 · squad leader','b1',{weapon:'binocs',pack:'command'});
unit('b1sniper','B1 · marksman','b1',{weapon:'e5s'});
unit('b1Jet','B1 · rocket droid','b1',{pack:'jet',optic:'lamp',tool:'cutter'});
unit('b2acm','B2-ACM · heavy cannon','b2',{weapon:'acm'});
unit('b2ha','B2-HA · launcher','b2',{weapon:'ha',posture:'rest'});
unit('b2rp','B2-RP · rocket droid','b2',{leftArm:'twin',pack:'jet',posture:'salvo'});
unit('b2Boost','B2 · rocket trooper','b2',{weapon:'triple',leftArm:'triple',pack:'boost',posture:'salvo'});
unit('ddkField','Droideka · shielded','droideka',{deflector:'on'});
unit('ddkWheel','Droideka · wheel mode','droideka',{posture:'roll'});
unit('ddkSniper','Sniper droideka');

const special='Specialists';
define('bx',special,'BX series',['Commando','droid'],['Full body','Head','Weapon'],{
  weapon:option('Weapon',['e5','E-5 rifle'],['blade','Vibrosword'],['e5s','Sniper rifle']),
  offhand:option('Guard',['none','None'],['shield','Deflector shield'])
},(s,i)=>[
  [s.offhand==='shield'?.145:-.31,.058,0,.929,.05,s.offhand==='shield'&&s.weapon==='blade'?1.89:1.489,1.91,.147],
  [-.285,.135,0,1.602,.05,.48,.49,.083],
  s.offhand==='shield'&&s.weapon==='blade'?[-.242,.075,-.34,1.337,.456,1.255,1.19,.18]:
    s.weapon==='blade'?[-.13,.031,.115,1.285,.349,1.29,1.14,.11]:
    s.offhand==='shield'?[-.91,.16,-.197,1.307,.5,1.32,1.09,.18]:
    [.181,.084,.12,1.293,.356,1.281,.734,.124]
][i]);
unit('bx','BX commando droid');
unit('bxblade','BX · vibrosword','bx',{weapon:'blade'});
unit('bxshield','BX · shield carrier','bx',{offhand:'shield'});
unit('bxsniper','BX · sniper','bx',{weapon:'e5s'});

define('magna',special,'Bodyguard',['IG-100','MagnaGuard'],['Full body','Head','Staff'],{
  mantle:option('Mantle',['cloak','Cloak & wrap'],['hood','Head wrap'],['bare','Bare chassis']),
  weapon:option('Electrostaff',['active','Energized'],['staff','Inactive'])
},(s,i)=>[[.256,.033,0,.95,.054,1.895,1.934,.199],[-.263,.098,0,1.644,.061,.494,.475,.07],[-.4,.067,.641,1.543,.37,.618,.496,.069]][i],
{reserveControls:true,keywords:'IG 100 guard electrostaff bodyguard'});
unit('magna','IG-100 MagnaGuard');
unit('magnaBare','IG-100 · bare chassis','magna',{mantle:'bare',weapon:'staff'});

const command='Command droids';
for(const model of ['tactical','superTac']) {
  const sup=model==='superTac';
  const posture=sup?[['point','Directing'],['rest','At rest']]:[['rest','At rest'],['point','Directing']];
  const gear=[['none','Unarmed'],['pistol','RG-4D pistol']];
  if(sup)gear.push(['staff','Electrostaff']);
  define(model,command,sup?'Super tactical':'T-series',sup?['Command','droid']:['Tactical','droid'],['Full body','Head','Detail'],{
    posture:option('Stance',...posture),
    weapon:option('Right hand',...gear)
  },(s,i)=>[
    [s.posture==='point'?-.221:-.375,.054,s.posture==='point'?.13:0,.904,.035,s.posture==='point'?1.78:1.25,1.85,.135],
    [-.208,.036,0,sup?1.697:1.721,.03,.525,.447,.057],
    s.weapon==='pistol'?[sup?1.34:1.015,.134,sup?-.418:-.472,sup?1.234:1.305,.617,.618,.44,.083]:
      s.weapon==='staff'?[-.653,.106,-.412,1.17,.267,.58,.712,.087]:
      [-.415,.058,0,1.363,.03,.961,.795,.139]
  ][i],{keywords:sup?'Kalani Kraken Aut-O super tactical droid':'TX T series tactical K2-B4'});
}
unit('tactical','T-series tactical droid');
unit('superTac','Super tactical droid');
unit('superTacArmed','Super tactical · armed','superTac',{posture:'rest',weapon:'pistol'});

define('aqua',special,'Aquatic assault',['Aqua','droid'],['Full body','Sensors','Weapon'],{
  posture:option('Stance',['aim','Combat'],['rest','Extended'],['compact','Compacted']),
  weapon:option('Right arm',['laser','Laser cannon'],['heavy','Heavy blaster'],['retract','Retracted'])
},(s,i)=>{
  const fold=s.posture==='compact';
  return [
    fold?[-.513,.066,0,.8,.03,1.22,1.68,.116]:[-.529,.118,0,.914,.14,1.85,1.93,.246],
    [.315,.098,0,fold?1.416:1.62,.177,1.214,.85,.154],
    s.posture==='aim'?[-.944,.2,-.429,1.53,.727,1.42,.937,.27]:[-.706,.134,-.421,fold?.61:.94,.172,1.192,1.19,.16]
  ][i];
},{keywords:'AQ aquatic assault Kamino underwater Mon Cala'});
unit('aqua','Aqua droid');
unit('aquaHeavy','Aqua droid · heavy','aqua',{weapon:'heavy'});
unit('aquaFold','Aqua droid · compacted','aqua',{posture:'compact',weapon:'retract'});

const walkers='Droid walkers';
define('dwarf',walkers,'DSD1',['Dwarf spider','droid'],['Overview','Sensors','Cannon'],{
  posture:option('Suspension',['standard','Raised'],['lowered','Lowered']),
  weapon:option('Laser cannon',['level','Level'],['elevated','Elevated'])
},(s,i)=>{
  const dy=s.posture==='lowered'?-.145:0;
  return [
    [-.402,.126,0,.85+dy*.56,.043,dy?2.97:2.59,dy?1.96:2.097,.253],
    [-.271,.116,0,1.149+dy,.235,1.163,.978,.126],
    [-.931,.094,0,.994+dy,.707,1.314,.979,.15]
  ][i];
},{keywords:'DSD1 scout commerce guild quadruped'});
unit('dwarf','DSD1 dwarf spider droid');

define('homing',walkers,'OG-9',['Homing','spider droid'],['Overview','Hull','Dish'],{
  detail:option('Detail',['studio','Studio'],['light','Distant']),
  condition:option('Condition',['ready','Operational'],['wreck','Destroyed'])
},(s,i)=>[
  [-.5,.12,0,1.03,0,2.75,2.5,.3],
  [.45,.16,0,1.0,.1,1.3,1.2,.2],
  [-.7,.05,0,.75,.15,1.1,1.0,.2]
][i],{vehicle:true,keywords:'OG 9 spider walker homing laser dish Commerce Guild quadruped'});
unit('homing','OG-9 homing spider droid');
unit('homingWreck','OG-9 homing spider droid · wreck','homing',{condition:'wreck'});

define('crab',walkers,'LM-432',['Crab','droid'],['Overview','Sensors','Cannon'],{
  frame:option('Chassis',['four','Four legs'],['six','Six legs']),
  posture:option('Stance',['rest','Braced'],['strike','Raised claw']),
  weapon:option('Underslung gun',['twin','Twin blasters'],['laser','Heavy laser'])
},(s,i)=>[
  [-.478,.19,0,.573,.035,s.frame==='six'?2.933:2.792,1.818,.246],
  [.296,.236,0,.853,.403,1.024,.85,.128],
  [-.22,-.073,0,.545,.411,1.062,.997,.16]
][i],{vehicle:true,keywords:'LM 432 Muckraker Techno Union'});
unit('crab','LM-432 crab droid');
unit('crab6','LM-432 · six legs','crab',{frame:'six',weapon:'laser',posture:'strike'});

define('tri',walkers,'Tri-droid',['Octuptarra','droid'],['Overview','Sensors','Cannons'],{
  chassis:option('Chassis',['large','Combat artillery'],['small','Agile walker']),
  direction:option('Turret',['forward','Level battery'],['staggered','Offset battery'])
},(s,i)=>{
  const y=s.chassis==='large'?1.48:1.38;
  return [[-.352,.126,0,.911,0,2.697,2.179,.243],[.323,.076,0,y,.073,1.107,1.04,.128],[-.755,.08,0,y-.296,.274,1.687,1.183,.163]][i];
},{vehicle:true,keywords:'Tri droid octuptarra magna artillery tripod'});
unit('tri','Octuptarra tri-droid');
unit('triLight','Octuptarra · light','tri',{chassis:'small',direction:'staggered'});

define('retail',walkers,'Heavy sentry',['Retail Caucus','droid'],['Overview','Hull','Cannons'],{
  posture:option('Arm batteries',['aim','Concentrated'],['guard','Split arcs'],['down','Lowered'])
},(s,i)=>[[-.553,.103,0,.91,.074,1.789,1.981,.172],[.484,.13,0,1.43,.167,1.271,1.074,.148],[-.716,.14,-.401,1.119,.24,1.076,.786,.125]][i],
{keywords:'private army heavy battle droid guns'});
unit('retail','Retail Caucus droid');

const armor='Armor',speeders='Speeders',artillery='Artillery',transports='Transports',republic={faction:'republic',vehicle:true};
define('aat',armor,'Trade Federation',['AAT'],['Overview','Turret','Launchers'],{
  hatch:option('Cupola',['closed','Sealed'],['open','B1 commander']),
  bearing:option('Main cannon',['center','Traversing forward'],['slew','Starboard'],['rise','Elevated']),
  hull:option('Hull',['tall','Current'],['low','New low hull']),
  condition:option('Condition',['ready','Operational'],['damaged','Battle damage'],['wreck','Burnt out']),
  detail:option('Detail',['studio','Studio'],['light','Distant'])
},(s,i)=>[
  [s.bearing==='slew'?.419:-.678,.267,0,.862,.039,3.28,2.25,.243],
  [s.bearing==='slew'?.17:.789,.257,0,s.hatch==='open'?1.497:1.359,-.766,1.43,.967,.185],
  [-.921,.076,-.774,.382,.894,1.531,.827,.113]
][i],{vehicle:true,orbitFit:true,reserveControls:true,keywords:'armored armoured assault tank AAT trade federation medium tank'});
unit('aat','AAT assault tank');
unit('aatCommand','AAT · command','aat',{hatch:'open',bearing:'slew'});

const openGunner=[['p1','Phase I'],['p2','Phase II'],['gunner','Vehicle gunner'],['driver','AT-TE crew']];
define('saber',armor,'TX-130',['Saber','tank'],['Overview','Turret','Cannons'],{
  turret:option('Top turret',['twin','Twin laser turret'],['beam','Beam cannon']),
  crew:option('Gunner',['sealed','Sealed hatch'],['empty','Open hatch'],...openGunner),
  aim:option('Elevation',['level','Level'],['rise','Elevated'],['traverse','Turret angled']),
  ramp:option('Rear hatch',['shut','Raised'],['lower','Lowered']),
  condition:option('Condition',['ready','Operational'],['damaged','Battle damage'],['wreck','Burnt out'])
},(s,i)=>[[-.71,.34,0,.526,0,3.22,1.87,.219],
  [.61,.264,0,.773,-.698,1.282,.954,.149],
  [-1.029,.168,-.563,.558,-.192,1.83,1.185,.169]][i],{...republic,keywords:'sabre class fighter tank TX-130 TX130 Republic'});
unit('saber','TX-130 Saber tank');
unit('saberDamaged','TX-130 · battle damage','saber',{condition:'damaged'});
unit('saberWreck','TX-130 · wreck','saber',{condition:'wreck',crew:'empty'});
unit('saberBeam','TX-130 · beam turret','saber',{turret:'beam',crew:'gunner',aim:'traverse'});

define('persuader',armor,'NR-N99',['Persuader','tank droid'],['Overview','Sensors','Cannons'],{
  riders:option('Running boards',['bare','Clear'],['boarded','B1 infantry']),
  aim:option('Cannon elevation',['level','Level'],['raised','Raised'])
},(s,i)=>[[s.riders==='boarded'?-1.047:-.843,.153,0,.754,.043,3.03,1.859,.249],
  [.69,.139,.076,1.068,.569,.956,.76,.125],
  [-1.133,.197,-.435,s.aim==='raised'?.562:.441,.706,1.565,1.084,.148]][i],{vehicle:true,orbitFit:true,reserveControls:true,keywords:'NR N99 Persuader snail tank Corporate Alliance track tank droid'});
unit('persuader','NR-N99 Persuader');
unit('persuaderB1','NR-N99 · B1 riders','persuader',{riders:'boarded'});

define('hailfire',artillery,'IG-227',['Hailfire','droid'],['Overview','Optics','Launchers'],{
  payload:option('Launch tubes',['full','Fully loaded'],['partial','Partial salvo'],['empty','Empty tubes']),
  posture:option('Rack angle',['level','Low angle'],['salvo','High angle']),
  cannon:option('Blaster',['level','Level'],['down','Lowered'],['retract','Retracted'])
},(s,i)=>[[-.443,.167,0,.882,.018,2.399,1.984,.224],
  [-.217,.052,0,.613,.148,.97,.844,.157],
  [.408,.218,.041,.853,-.028,.972,.714,.153]][i],{vehicle:true,orbitFit:true,reserveControls:true,keywords:'IG 227 IG Banking Clan missile wheel rocket artillery'});
unit('hailfire','IG-227 Hailfire droid');

const field='Republic walkers';
const scoutRiders=[['arf','ARF · Phase I'],['arf2','ARF · Phase II'],['scout','Kashyyyk scout'],['barc','BARC'],...openGunner.slice(0,2)];
define('atrt',field,'AT-RT',['Recon','walker'],['Overview','Cockpit','Cannon'],{
  crew:option('Rider',...scoutRiders,['empty','Empty seat']),
  turret:option('Chin gun',['single','Laser cannon'],['twin','Twin cannons']),
  aim:option('Elevation',['forward','Forward'],['down','Lowered']),
  stowage:option('Stowage',['bags','Side packs'],['canisters','Canister racks']),
  stance:option('Legs',['stride','Staggered'],['stand','Aligned'])
},(s,i)=>[[-.727,.086,0,1.009,.064,1.661,2.24,.191],
  [-1.01,.239,0,1.588,.023,1.353,1.149,.176],
  [-.797,.048,0,1.118,.594,1.147,.843,.132]][i],{...republic,keywords:'AT RT All terrain recon transport walker scout Umbara'});
unit('atrt','AT-RT recon walker');
unit('atrt2','AT-RT · twin cannon','atrt',{crew:'arf2',turret:'twin',stowage:'canisters',stance:'stand'});

define('barc',speeders,'BARC',['Recon','speeder'],['Overview','Cockpit','Equipment'],{
  crew:option('Rider',['barc','BARC'],...scoutRiders.filter(([id])=>id!=='barc'),['empty','Empty seat']),
  car:option('Sidecar',['solo','Solo'],['gunner','Clone gunner'],['sidecar','Empty sidecar'],['closed','Cargo pod'])
},(s,i)=>[[-.902,.261,0,.628,0,2.58,1.49,.111],
  [s.car==='solo'?-.823:.821,.192,0,.665,-.429,1.267,1.019,.152],
  s.car==='solo'?[-.517,.068,0,.321,1.117,1.037,.691,.114]:[-1.03,.261,-.485,.528,-.116,1.245,1.056,.153]][i],{...republic,keywords:'BARC biker advanced recon commando speeder bike'});
unit('barcBike','BARC speeder','barc');
unit('barcCar','BARC · armed sidecar','barc',{crew:'p2',car:'gunner'});
unit('barcPod','BARC · cargo sidecar','barc',{crew:'empty',car:'closed'});

define('stap',speeders,'STAP',['Patrol','platform'],['Overview','Steering','Blasters'],{
  crew:option('Rider',['pilot','B1 pilot'],['pack','B1 with receiver'],['empty','Empty platform']),
  drive:option('Turbines',['on','Powered'],['off','Idle']),
  bearing:option('Blasters',['level','Level'],['up','Raised'])
},(s,i)=>[[-.921,.112,0,1.146,-.067,1.852,2.298,.218],
  [-1.175,.18,0,s.crew==='empty'?1.52:1.735,-.451,1.526,1.288,.176],
  [-.373,.22,-.058,s.bearing==='up'?1.831:1.735,.04,1.375,1.013,.141]][i],{vehicle:true,orbitFit:true,reserveControls:true,keywords:'STAP B1 single trooper aerial platform reconnaissance speeder'});
unit('stap','STAP patrol platform');

const fire=option('Ball turrets',['level','Forward'],['split','Split arcs']);
const heavyStance=option('Stance',['standard','Braced'],['staggered','Staggered'],['splay','Splayed']);
const walkerCrew=option('Gunner',[...openGunner[2]],...openGunner.slice(0,2),openGunner[3],['empty','Empty seat']);
define('atte',field,'AT-TE',['Tactical','enforcer'],['Overview','Cockpit','Cannon'],{
  crew:walkerCrew,stance:heavyStance,
  turret:option('Mass driver',['center','Forward'],['rise','Elevated'],['turn','Traverse']),fire
},(s,i)=>[[-.829,.206,0,.715,0,3.525,2.171,.326],
  [.577,.17,0,.871,.945,1.78,1.3,.184],
  [-1.054,.209,0,1.269,.58,2.082,1.015,.223]][i],{...republic,keywords:'AT TE All terrain tactical enforcer walker six legs artillery'});
unit('atte','AT-TE tactical enforcer');
define('atteHeavy',field,'AT-TE',['Tactical','enforcer'],['Overview','Cockpit','Cannon'],{
  crew:walkerCrew,stance:heavyStance,
  turret:option('Mass driver',['center','Forward'],['rise','Elevated'],['turn','Traverse']),fire,
  condition:option('Condition',['ready','Operational'],['damaged','Battle damage'],['wreck','Burnt out'])
},(s,i)=>[[-.829,.206,0,.77,0,3.6,2.3,.326],
  [.577,.17,0,.95,.945,1.78,1.3,.184],
  [-1.054,.209,0,1.45,.58,2.082,1.015,.223]][i],{...republic,keywords:'AT TE All terrain tactical enforcer walker six legs new body'});
unit('atteHeavy','AT-TE · new body (in review)');
unit('atteHeavyDamaged','AT-TE · new body, battle damage','atteHeavy',{condition:'damaged'});
unit('atteHeavyWreck','AT-TE · new body, wreck','atteHeavy',{condition:'wreck',crew:'empty'});

define('atap',field,'AT-AP',['Attack','pod'],['Overview','Turret','Cannons'],{
  crew:walkerCrew,
  support:option('Stabilizer',['down','Deployed'],['stowed','Folded']),
  stance:option('Rear legs',['standard','Braced'],['staggered','Staggered']),
  turret:option('Upper cannon',['center','Forward'],['rise','Elevated'],['turn','Traverse'])
},(s,i)=>[[-.887,.191,0,1.027,.14,3.116,2.537,.283],
  [-.645,.228,0,1.802,-.231,1.47,1.06,.134],
  [.729,.113,0,1.463,.57,2.242,1.655,.233]][i],{...republic,keywords:'AT AP All terrain attack pod tripod heavy walker sniper'});
unit('atap','AT-AP attack pod');

define('av7',artillery,'AV-7',['Artillery','cannon'],['Overview','Gunner','Barrel'],{
  crew:walkerCrew,
  bearing:option('Aim',['raised','Raised'],['level','Level'],['high','High angle'],['sweep','Traversed']),
  stance:option('Legs',['spread','Wide'],['long','Extended fore & aft'])
},(s,i)=>[[-.894,.154,0,.721,0,3.657,2.074,.335],
  [-.942,.132,-.319,.934,-.565,1.088,.905,.124],
  [-1.024,.103,0,1.203,.504,2.441,1.745,.193]][i],{...republic,keywords:'AV 7 anti vehicle artillery Christophsis clone gunner heavy laser'});
unit('av7','AV-7 artillery cannon');
define('av7Heavy',artillery,'AV-7',['Artillery','cannon'],['Overview','Gunner','Barrel'],{
  crew:walkerCrew,
  bearing:option('Aim',['raised','Raised'],['level','Level'],['high','High angle'],['sweep','Traversed']),
  stance:option('Legs',['spread','Braced'],['long','Long base'])
},(s,i)=>[[-.894,.154,0,.721,0,3.657,2.074,.335],
  [-.942,.132,-.319,.934,-.565,1.088,.905,.124],
  [-1.024,.103,0,1.203,.504,2.441,1.745,.193]][i],{...republic,keywords:'AV 7 anti vehicle artillery Christophsis clone gunner heavy laser'});
unit('av7Heavy','AV-7 · new body (in review)');

define('ddt',artillery,'DDT',['Defoliator','tank'],['Overview','Cupola','Launcher'],{
  hatch:option('Cupola',['open','B1 commander'],['closed','Sealed']),
  bearing:option('Launcher',['standard','Raised'],['high','High angle'],['low','Lowered'],['slew','Traverse']),
  detail:option('Detail',['studio','Studio'],['light','Distant'])
},(s,i)=>[[.746,.157,0,.963,.017,3.742,2.355,.238],
  [s.bearing==='slew'?1.713:1.216,.235,s.bearing==='slew'?.31:.496,1.531,s.bearing==='slew'?-1.32:-1.069,.97,.817,.129],
  [-.782,.263,0,s.bearing==='high'?2.089:1.869,-.293,1.879,1.396,.164]
][i],{vehicle:true,orbitFit:true,reserveControls:true,keywords:'DDT Defoliator Deployment Tank Lok Durd AAT Maridun'});
unit('ddt','DDT Defoliator tank');

define('spha',artillery,'SPHA-T',['Heavy','turbolaser'],['Overview','Tower','Emitter'],{
  turret:option('Turbolaser',['forward','Raised'],['high','High angle'],['low','Low angle'],['turn','Traversed']),
  emitter:option('Emitter',['on','Charged'],['off','Idle']),
  stance:option('Legs',['set','Planted'],['march','Offset'])
},(s,i)=>[[-.691,.094,0,.978,0,2.888,2.456,.318],
  [.492,.104,0,.831,.277,1.556,1.238,.126],
  [s.turret==='turn'?-.74:-.621,.374,s.turret==='turn'?-.389:0,s.turret==='high'?1.944:1.817,s.turret==='high'?.271:.518,1.346,1.124,.192]][i],{...republic,keywords:'SPHA T self propelled heavy artillery turbolaser Geonosis 12 legs'});
unit('spha','SPHA-T heavy artillery');

define('rx200',armor,'RX-200',['Stun','tank'],['Overview','Cockpit','Projector'],{
  turret:option('Turret',['forward','Raised'],['high','High angle'],['level','Level'],['turn','Traverse']),
  emitter:option('Stun projector',['on','Energized'],['off','Idle'])
},(s,i)=>[[-.806,.341,0,.693,0,3.172,1.966,.237],
  [.749,.178,0,.496,.526,1.339,.921,.159],
  [s.turret==='turn'?-1.036:-.54,.286,s.turret==='turn'?-.797:0,s.turret==='high'?1.401:1.069,s.turret==='turn'?.773:1.096,1.233,1.012,.169]][i],{...republic,keywords:'RX 200 Falchion Malastare Zillo beast stun tank'});
unit('rx200','RX-200 stun tank');

define('superTank',armor,'Geonosis',['Super','tank'],['Overview','Prow','Cannons'],{
  battery:option('Side batteries',['forward','Forward'],['raised','Raised'],['down','Level'])
},(s,i)=>[[-.923,.149,0,.773,.032,3.222,1.987,.266],
  [-.561,.114,0,.617,.932,1.681,1.421,.153],
  [-1.114,.126,-.748,.51,.071,1.281,1.116,.16]][i],{vehicle:true,keywords:'Progate Temple Geonosian heavy tank Separatist weapons factory'});
unit('superTank','Geonosian super tank');

define('mtt',transports,'MTT',['Multi-troop','transport'],['Overview','Bridge','Bay'],{
  load:option('Deployment bay',['closed','Secured'],['full','Deploy 112 B1s'],['half','Deploy 56 B1s'],['empty','Empty rack']),
  aim:option('Blasters',['level','Level'],['raise','Elevated']),
  hull:option('Hull',['narrow','Current'],['wide','New wide hull']),
  condition:option('Condition',['ready','Operational'],['damaged','Battle damage'],['wreck','Burnt out']),
  detail:option('Detail',['studio','Studio'],['light','Distant'])
},(s,i)=>[[-.852,.186,0,.459,s.load==='closed'?-.34:0,3.666,1.93,.278],
  [.786,.241,0,.599,.118,1.216,.926,.153],
  s.load==='closed'?[-.434,.139,0,.39,.686,1.024,.864,.143]:
    [-1.17,.125,0,.347,1.124,1.417,.695,.116]][i],{vehicle:true,orbitFit:true,reserveControls:true,keywords:'MTT Trade Federation multi troop transport B1 deployment rack'});
unit('mtt','MTT transport');
unit('mttDeploy','MTT deployment rack','mtt',{load:'full'});

define('carrier',transports,'Trade Federation',['Droid','carrier'],['Overview','Pilots','Rack'],{
  crew:option('Drivers',['both','Two B1 pilots'],['solo','Single pilot'],['empty','Empty platform']),
  load:option('Droid rack',['full','Loaded'],['half','Half load'],['empty','Empty rack'],['clear','Bare platform'])
},(s,i)=>[[.947,.267,0,.424,0,3.282,1.728,.226],
  [-2.345,.76,0,.337,.755,.399,.328,.049],
  s.load==='clear'?[-2.127,.604,0,.207,-.42,2.012,1.42,.133]:
    [-1.035,.393,0,.49,-.383,1.94,1.17,.185]][i],{vehicle:true,orbitFit:true,reserveControls:true,keywords:'Trade Federation platoon attack craft B1 battle droid carrier transport PAC'});
unit('carrier','Battle droid carrier');

define('turbo',armor,'HAVw A6',['Clone','turbo tank'],['Overview','Front cab','Turrets'],{
  scope:option('Observation mast',['raised','Raised'],['stowed','Lowered']),
  pods:option('Side launchers',['close','Secured'],['deploy','Open']),
  battery:option('Turrets',['forward','Forward'],['rise','Raised'],['sweep','Traverse']),
  steer:option('Steering',['straight','Straight'],['right','Right turn'],['left','Left turn']),
  doors:option('Doors',['closed','Secured'],['open','Boarding']),
  load:option('Hold',['empty','Clear'],['stores','Supply crates']),
  condition:option('Condition',['ready','Operational'],['damaged','Battle damage'],['wreck','Burnt out'])
},(s,i)=>[[-.962,.174,0,.783,0,3.831,2.204,.26],
  [.569,.089,0,.945,1.046,1.679,1.342,.161],
  [-.939,.152,0,1.376,.461,1.938,1.484,.147]][i],{...republic,summary:['condition','doors'],keywords:'HAVw A6 Juggernaut clone turbo tank Kashyyyk Republic wheels'});
unit('turbo','A6 Juggernaut turbo tank');
unit('turboDamaged','A6 Juggernaut · battle damage','turbo',{condition:'damaged'});
unit('turboWreck','A6 Juggernaut · wreck','turbo',{condition:'wreck'});
define('turboHeavy',armor,'HAVw A6',['Clone','turbo tank'],['Overview','Front cab','Turrets'],{
  scope:option('Observation mast',['raised','Raised'],['stowed','Lowered']),
  pods:option('Side launchers',['close','Secured'],['deploy','Open']),
  battery:option('Turrets',['forward','Forward'],['rise','Raised'],['sweep','Traverse']),
  steer:option('Steering',['straight','Straight'],['right','Right turn'],['left','Left turn']),
  doors:option('Doors',['closed','Secured'],['open','Boarding']),
  load:option('Hold',['empty','Clear'],['stores','Supply crates']),
  condition:option('Condition',['ready','Operational'],['damaged','Battle damage'],['wreck','Burnt out'])
},(s,i)=>[[-.962,.174,0,.783,0,3.831,2.204,.26],
  [.569,.089,0,.945,1.046,1.679,1.342,.161],
  [-.939,.152,0,1.376,.461,1.938,1.484,.147]][i],{...republic,summary:['doors','battery'],keywords:'HAVw A6 Juggernaut clone turbo tank Republic wheels new body'});
unit('turboHeavy','A6 Juggernaut · new body (in review)');
unit('turboHeavyDamaged','A6 Juggernaut · new body, battle damage','turboHeavy',{condition:'damaged'});
unit('turboHeavyWreck','A6 Juggernaut · new body, wreck','turboHeavy',{condition:'wreck'});

const swampPilots=[['scout','Kashyyyk scout'],['p2','Phase II'],['p1','Phase I'],['arf2','ARF'],['barc','BARC'],['empty','Empty']];
define('isp',speeders,'ISP',['Swamp','speeder'],['Overview','Crew','Guns'],{
  crew:option('Pilot',...swampPilots),
  partner:option('Gunner',['match','Match pilot'],...swampPilots),
  weapon:option('Armament',['twin','Twin blasters'],['beam','Beam cannons'],['missile','Missile pods']),
  aim:option('Gun mounts',['level','Forward'],['split','Split arcs'],['raise','Raised']),
  drive:option('Turbine',['off','Idle'],['live','Powered'])
},(s,i)=>[[-.628,.242,0,.619,.027,3.461,1.882,.294],
  [-.519,.326,-.173,.703,-.24,2.473,1.453,.146],
  [-.293,.08,0,.586,.992,1.887,1.208,.162]][i],{...republic,keywords:'ISP infantry support platform swamp speeder Felucia Kashyyyk',summary:['crew','weapon']});
unit('isp','ISP swamp speeder');

define('atot',field,'AT-OT',['Open','transport'],['Overview','Cab','Passengers'],{
  crew:option('Passengers',['p2','Phase II'],['p1','Phase I'],['empty','Empty benches']),
  occupancy:option('Seating',['full','Full benches'],['squad','Alternate seats']),
  ramp:option('Ramp',['up','Raised'],['lower','Deployed']),
  stance:option('Legs',['standard','Planted'],['staggered','Staggered'],['splay','Wide']),fire
},(s,i)=>[[.912,.238,0,.813,0,3.622,2.145,.271],
  [-.584,.186,0,.976,1.001,1.546,1.142,.162],
  [-2.637,.585,0,.991,-.485,1.991,1.56,.188]][i],{...republic,keywords:'AT OT All Terrain Open Transport Felucia walkers eight leg troop carrier',summary:['crew','ramp']});
unit('atot','AT-OT open transport');

define('laat','Aircraft','LAAT/i',['Republic','gunship'],['Overview','Cockpit','Troop bay'],{
  doors:option('Side doors',['shut','Closed'],['half','Half open'],['open','Troop access']),
  ramp:option('Aft ramp',['up','Raised'],['lower','Deployed']),
  pods:option('Beam turrets',['four','Side and wing'],['wing','Wings only']),
  load:option('Wing pylons',['loaded','Rockets'],['empty','Empty racks']),
  crew:option('Flight deck',['pair','Pilot and gunner'],['empty','Empty seats'])
},(s,i)=>[[-.797,.258,0,.61,0,3.23,1.75,.28],
  [-.575,.29,-.05,.681,.62,1.55,1.07,.129],
  [-1.427,.019,-.25,.446,-.047,1.72,.913,.154]][i],
  {...republic,keywords:'LAAT/i LAAT low altitude assault transport infantry gunship Geonosis',summary:['doors','pods']});
unit('laat','LAAT/i Republic gunship');

define('laatc','Aircraft','LAAT/c',['Heavy','carrier'],['Overview','Flight deck','Hoist'],{
  load:option('Lifting gear',['atte','AT-TE attached'],['empty','Empty sling'],['open','Arms open']),
  crew:option('Cockpit',['pilot','Pilot'],['empty','Empty seat'])
},(s,i)=>[[-.796,.231,0,s.load==='atte'?.85:.63,0,3.89,2.09,.37],
  [-.56,.263,-.04,s.load==='atte'?.912:.584,.83,1.36,.938,.121],
  [-1.84,.016,-.25,s.load==='atte'?.748:.418,-.373,1.578,1.12,.092]][i],
  {...republic,keywords:'LAAT/c LAAT carrier dropship low altitude assault transport AT-TE Geonosis cargo lifter'});
unit('laatc','LAAT/c heavy carrier');

const gear=option('Landing gear',['flight','Retracted'],['land','Deployed']);
const ionDrive=option('Engines',['active','Powered'],['idle','Idle']);
const droidSocket=option('Astromech socket',['open','Vacant'],['seated','Service dome']);
define('arc170','Aircraft','ARC-170',['Recon','starfighter'],['Overview','Flight deck','Engine'],{
  foils:option('S-foils',['open','Attack'],['closed','Cruise']),
  gear,crew:option('Crew',['three','Three stations'],['empty','Empty stations']),
  dome:droidSocket,turret:option('Tail guns',['center','Aft'],['turn','Split arcs']),drive:ionDrive
},(s,i)=>{
  const y=s.gear==='land'?0:.191;
  return [[-.718,.329,0,.331+y,0,3.369,1.529,.358],
    [-.589,.418,0,.466+y,.061,1.96,1.18,.127],
    [-.384,.069,-.415,.371+y,.041,1.104,.737,.14]][i];
},{...republic,keywords:'ARC-170 aggressive reconnaissance heavy starfighter bomber S-foils fighter',summary:['foils','gear']});
unit('arc170','ARC-170 starfighter');


define('torrent','Aircraft','V-19',['Torrent','starfighter'],['Overview','Flight deck','Engines'],{
  wings:option('Wings',['down','Deployed'],['up','Folded']),
  crew:option('Pilot',['pilot','Seated'],['empty','Empty station']),drive:ionDrive,
  detail:option('Detail',['studio','Studio'],['light','Distant'])
},(s,i)=>{
  const y=s.wings==='up'?0:1.141;
  return [[-.59,.266,0,s.wings==='up'?.68:.906,0,3.041,1.74,.218],
    [-.815,.29,0,.221+y,.012,1.271,.891,.161],
    [2.577,.184,0,.125+y,-.377,1.765,1.162,.133]][i];
},{...republic,keywords:'V-19 Torrent V19 Republic fighter folding strike fighter',summary:['wings','drive']});
unit('torrent','V-19 Torrent');

define('btlb','Aircraft','BTL-B',['Y-wing','bomber'],['Overview','Turret','Nozzles'],{
  gear,crew:option('Crew',['two','Pilot and gunner'],['empty','Empty stations']),
  dome:option('Astromech socket',['seated','Service dome'],['open','Vacant']),
  turret:option('Dorsal turret',['center','Forward'],['track','Tracking']),drive:ionDrive
},(s,i)=>{
  const y=s.gear==='land'?0:.225;
  return [[.733,.391,0,.271+y,.02,3.263,1.79,.323],
    [.584,.26,.034,.392+y,.77,1.391,.842,.173],
    [-2.882,.151,.024,.277+y,-.848,1.818,1.08,.137]][i];
},{...republic,keywords:'BTL-B BTLB Y wing Y-wing starfighter bomber Republic bomber',summary:['turret','gear']});
unit('btlb','BTL-B Y-wing');

define('freeco',speeders,'CK-6',['Freeco','bike'],['Overview','Cabin','Turbines'],{
  crew:option('Rider',['snow','Cold assault'],['marine','Galactic marine'],...openGunner.slice(0,2),['empty','Empty seat']),
  canopy:option('Canopy',['closed','Sealed'],['up','Raised'],['off','Removed']),
  skid:option('Runners',['flight','Retracted'],['land','Parked']),
  drive:option('Turbines',['active','Active'],['off','Idle'])
},(s,i)=>[[-1.082,.243,0,.732,0,3.73,1.844,.286],
  [-.964,.247,0,s.skid==='land'?.555:.745,-.034,1.612,1.216,.133],
  [2.378,.174,.329,.577,-.861,1.984,1.182,.161]][i],{...republic,keywords:'freeco swoop CK 6 cold weather snow trooper Orto Plutonia'});
unit('freeco','CK-6 Freeco bike');

define('speeder',speeders,'74-Z',['Speeder','bike'],['Overview','Rider','Vanes'],{
  crew:option('Rider',['barc','BARC'],...scoutRiders.filter(([id])=>id!=='barc'),['empty','Empty seat']),
  cargo:option('Stowage',['bedroll','Bedroll'],['bare','Bare tray']),
  bank:option('Vanes',['level','Level'],['left','Bank left'],['right','Bank right']),
  airBrake:option('Speed brakes',['in','Flush'],['out','Raised']),
  blaster:option('Blaster',['level','Forward'],['low','Lowered'])
},(s,i)=>[[.988,.179,0,.879,0,3.683,2.112,.281],
  [-.693,.179,0,1.126,-.594,1.574,1.503,.148],
  [.717,.104,0,.472,1.153,.94,.738,.091]][i],{...republic,keywords:'Aratech 74 Z light speeder bike Saleucami reconnaissance',summary:['crew','bank']});
unit('speeder','74-Z speeder bike');

define('utat',armor,'UT-AT',['Artillery','transport'],['Overview','Gunner','Bow'],{
  crew:option('Gunner',['p2','Phase II'],['marine','Galactic marine'],['gunner','Vehicle gunner'],['p1','Phase I'],['empty','Unoccupied']),
  turret:option('Main gun',['raise','Raised'],['level','Level'],['high','High angle'],['slew','Traverse']),
  aim:option('Defense guns',['split','Split arcs'],['wide','Splayed'],['rear','Guard rear'],['high','Raised']),
  skis:option('Repulsor skis',['standard','Cruise'],['glide','Flat'],['brake','Brake'])
},(s,i)=>[[.839,.292,0,.687,0,3.495,1.892,.266],
  [-1.069,.297,0,.937,-.175,1.32,.97,.146],
  [.601,.158,0,.44,.981,1.668,1.232,.17]][i],{...republic,keywords:'UT AT Unstable Terrain Artillery Transport Trident Mygeeto repulsorlift'});
unit('utat','UT-AT artillery transport');

define('j1',artillery,'J-1',['Proton','cannon'],['Overview','Gunner','Breech'],{
  crew:option('Operator',['b1','B1 gunner'],['empty','Empty']),
  elevation:option('Elevation',['raised','Raised'],['level','Level'],['high','High angle'],['slew','Traversed']),
  stance:option('Legs',['braced','Braced'],['wide','Extended'],['close','Compact']),
  recoil:option('Barrel',['out','In battery'],['in','Recoil'])
},(s,i)=>[[-.838,.158,0,.875,.08,3.74,2.454,.252],
  [-1.698,.084,-.48,.699,-.372,.697,.589,.108],
  [.96,.173,0,1.031,-.092,1.961,1.347,.156]][i],{vehicle:true,keywords:'J 1 proton cannon anti aircraft Separatist artillery Ryloth Nabat'});
unit('j1','J-1 proton cannon');

define('fieldGun',artillery,'Dug-in J-1',['Field','gun'],['Overview','Crew station','Loading drum'],{
  aim:option('Aim',['level','Level'],['high','Elevated'],['low','Depressed'],['slew','Traversed'])
},(s,i)=>[[.838,.258,0,.78,0,3.7,2.4,.25],
  [2.45,.42,0,.7,-.9,1.9,1.5,.15],
  [1.2,.2,.3,1.1,0,1.4,1.1,.12]][i],{vehicle:true,keywords:'Separatist CIS droid field gun emplacement cannon turret artillery B1 crew J 1 proton'});
unit('fieldGun','CIS field gun');
define('fieldGunHeavy',artillery,'J-1 on four legs',['Field','gun'],['Overview','Crew station','Loading drum'],{
  aim:option('Aim',['level','Level'],['high','Elevated'],['low','Depressed'],['slew','Traversed']),
  condition:option('Condition',['ready','Operational'],['damaged','Battle damage'],['wreck','Burnt out'])
},(s,i)=>[[.838,.258,0,.78,0,3.7,2.4,.25],
  [2.45,.42,0,.7,-.9,1.9,1.5,.15],
  [1.2,.2,.3,1.1,0,1.4,1.1,.12]][i],{vehicle:true,keywords:'Separatist CIS droid field gun emplacement cannon turret artillery B1 crew J 1 proton'});
unit('fieldGunHeavy','CIS field gun · new body (in review)');
unit('fieldGunHeavyDamaged','CIS field gun · new body, battle damage','fieldGunHeavy',{condition:'damaged'});
unit('fieldGunHeavyWreck','CIS field gun · new body, wreck','fieldGunHeavy',{condition:'wreck'});

define('geonosian',special,'Geonosian',['Hive','warrior'],['Full body','Head','Weapon'],{
  weapon:option('Weapon',['sonic','Sonic blaster'],['pike','Pike'],['none','Unarmed']),
  wings:option('Wings',['open','Spread'],['fold','Folded back'],['high','Raised'],['none','Wingless']),
  mantle:option('Gorget',['high','Warrior collar'],['short','Short collar']),
  legs:option('Stance',['wide','Forward'],['guard','Guard']),
  charge:option('Emitter',['on','Active'],['off','Idle'])
},(s,i)=>[[-.177,.082,0,.972,0,2.861,2.177,.243],
  [.688,.073,0,1.614,.105,.704,.629,.107],
  s.weapon==='pike'?[-.626,.062,-.46,1.069,.169,1.514,1.923,.145]:[.262,.093,0,1.077,.394,1.063,.754,.151]][i],
  {keywords:'Geonosis Geonosian warrior sonic blaster pike winged drones'});
unit('geonosian','Geonosian warrior');
unit('geopike','Geonosian pikeman','geonosian',{weapon:'pike',wings:'fold',legs:'guard'});

define('geoCannon',artillery,'Geonosian',['Sonic','cannon'],['Overview','Drum','Emitter'],{
  aim:option('Barrel',['level','Level'],['raise','Raised'],['high','High angle'],['cross','Traverse']),
  power:option('Emitter',['hot','Charged'],['off','Idle'])
},(s,i)=>[[.868,.228,0,.862,0,3.078,1.935,.26],
  [-.726,.195,0,.932,-.091,1.889,1.799,.23],
  [.555,.145,s.aim==='cross'?.566:0,s.aim==='high'?1.814:s.aim==='raise'?1.39:.931,s.aim==='high'?.847:1.101,1.598,1.312,.167]][i],
  {vehicle:true,keywords:'Geonosis sonic cannon emplacement Point Rain'});
unit('geoCannon','Geonosian sonic cannon');

define('vulture',walkers,'Droid starfighter',['Vulture','droid'],['Overview','Sensors','Wing root'],{
  stance:option('Stance',['flight','Flight'],['walk','Walking'],['rack','Racked']),
  detail:option('Detail',['studio','Studio'],['light','Distant']),
  condition:option('Condition',['ready','Operational'],['damaged','Battle damage'],['wreck','Crashed'])
},(s,i)=>{
  const walk=s.stance==='walk',y=walk?1.18:s.stance==='rack'?.52:.61;
  return [
    [.62,walk?.14:.34,0,y,walk?0:.33,walk?2.75:3.0,walk?2.5:1.9,.9],
    [.35,.3,0,y+(walk?.42:.12),walk?.05:-.02,1.0,.8,.5],
    [1.25,.15,.45,y,0,1.5,1.1,.8]
  ][i];
},{vehicle:true,keywords:'Variable Geometry Self Propelled Battle Droid flight walking hangar rack Trade Federation vulture starfighter'});
unit('vulture','Vulture droid');
unit('vultureWalk','Vulture droid · walking','vulture',{stance:'walk'});
unit('vultureDamaged','Vulture droid · battle damage','vulture',{stance:'walk',condition:'damaged'});
unit('vultureWreck','Vulture droid · crashed','vulture',{condition:'wreck'});
unit('vultureRack','Vulture droid · racked','vulture',{stance:'rack'});

define('hmp','Air support','HMP',['Droid','gunship'],['Overview','Sensors','Payload'],{
  payload:option('Hardpoints',['missiles','Missile clusters'],['empty','Empty pylons']),
  bay:option('Deployment',['none','None'],['racks','Empty racks'],['b1','12 folded B1s']),
  aim:option('Battery',['level','Forward'],['down','Depressed'],['spread','Split arcs']),
  wings:option('Outriggers',['swept','Swept'],['level','Extended']),
  hull:option('Hull',['ribbed','Current'],['smooth','New smooth hull']),
  condition:option('Condition',['ready','Operational'],['wreck','Shot down']),
  detail:option('Detail',['studio','Studio'],['light','Distant'])
},(s,i)=>[
  s.bay==='none'?[-.643,.464,0,.648,.031,3.29,2.2,.31]:
    [-1.154,-.215,0,.648,.031,3.29,2.2,.31],
  [-.436,.142,0,.601,.961,1.672,1.126,.239],
  s.bay==='none'?[.792,-.336,.642,.482,.106,1.552,1.058,.196]:
    [2.033,-.199,.219,.345,-.493,1.938,1.074,.229]
][i],{vehicle:true,orbitFit:true,keywords:'HMP heavy missile platform CIS Separatist air support gunship droid dropship carrier transport deployment racks'});
unit('hmp','HMP droid gunship');
unit('hmpTransport','HMP droid gunship · transport','hmp',{bay:'b1'});

const service='Field support';
define('pk',service,'PK series',['Worker','droid'],['Full body','Optic','Cargo'],{
  load:option('Salvage',['drum','Recovered assembly'],['motor','Drive motor'],['empty','Empty hands']),
  gaze:option('Head',['forward','Forward'],['side','Looking left'],['load','Inspecting']),
  gait:option('Feet',['offset','Staggered'],['stand','Planted'])
},(s,i)=>[[-.506,.074,0,.707,.04,1.136,1.45,.163],
  [.644,.126,0,1.244,.108,.682,.526,.084],
  [-.466,.148,0,.744,.231,.894,.627,.114]][i],{keywords:'PK series worker droid maintenance repair support technician labor labour'});
unit('pk','PK worker droid');

define('ev',service,'EV series',['Medical','droid'],['Full body','Sensors','Tools'],{
  rack:option('Tool arms',['open','Deployed'],['fold','Stowed'],['off','Detached']),
  aux:option('Monocle',['scope','Fitted'],['none','Removed']),
  look:option('Head',['ahead','Forward'],['table','Inclined'],['turn','Turned'])
},(s,i)=>[[-.434,.097,0,.953,0,1.636,2.046,.179],
  [.248,.088,0,1.634,.149,.712,.621,.094],
  [-.739,.17,s.rack==='open'?-.232:0,1.181,.131,1.747,1.162,.157]][i],{keywords:'EV series medical droid technician surgical mechanic repair support'});
unit('ev','EV medical droid');

define('viper',service,'Viper',['Recon','droid'],['Overview','Sensors','Grippers'],{
  mode:option('Probe arms',['down','Lowered'],['out','Deployed']),
  optic:option('Dome',['ahead','Forward'],['dip','Searching'],['sweep','Side sweep']),
  lens:option('Lens',['standard','Optical'],['infrared','Infrared'])
},(s,i)=>[[-.417,.106,0,.881,.047,1.426,1.829,.202],
  [.308,.109,0,s.mode==='down'?1.273:1.069,.131,1.184,.842,.124],
  [-.494,.123,0,s.mode==='down'?.581:.618,.123,s.mode==='down'?1.133:1.821,1.228,.155]][i],{keywords:'Viper probe droid spy reconnaissance surveillance recon remotes'});
unit('viper','Viper recon droid');

fieldEquipment(define,unit,option);
registerProps(define,unit,option);

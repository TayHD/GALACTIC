// Field equipment shares the mechanical editor, reference drawer and
// export pipeline. Roles identify the props independently of vehicles.
import {detailRows,stateRows} from '../field/fob/kit.js';

export function fieldEquipment(define,unit,option) {
  const category='Field equipment';
  const prop={faction:'republic',role:'prop'};
  const lid=option('Lid',['closed','Closed'],['open','Open']);
  define('reel',category,'Power',['Cable','reel'],['Overview','Drum','Brake'],{
    cable:option('Cable',['full','Wound'],['bare','Empty']),
    lock:option('Brake',['set','Locked'],['free','Released'],['turn','Turned'])
  },(s,i)=>[
    [.651,.321,0,.604,0,2.327,1.591,.226],
    [.25,.022,0,.638,.205,1.763,1.254,.133],
    [1.158,.193,.626,.56,0,.937,.742,.099]
  ][i],{...prop,keywords:'Republic stores generator cable wire spool power lead charging socket'});
  unit('reel','Cable reel');

  define('holo',category,'Command',['Command','table'],['Overview','Map','Console'],{
    height:option('Height',['high','Standing'],['low','Seated']),
    display:option('Projector',['relief','Terrain'],['off','Standby'])
  },(s,i)=>{
    const y=s.height==='high'?.33:0,lit=s.display!=='off';
    return [
      [-.318,.295,0,(lit?.603:.467)+y*.55,0,3.07,lit?2.148:1.968,.305],
      lit?[.284,.509,0,1.079+y,0,1.772,1.197,.163]:
        [.16,1.313,0,.637+y,0,3.172,3.035,.163],
      [-.139,.684,0,.749+y,1.167,1.416,.869,.128]
    ][i];
  },{...prop,keywords:'Republic field command post tactical hologram map holotable holoprojector console table'});
  unit('holo','Command table');

  define('garPallet',category,'Logistics',['Cargo','pallet'],['Overview','Deck','Tie-down'],{
    load:option('Load',['empty','Empty'],['crates','Crates'],['cases','Chests'],['fluids','Fluids']),
    eyes:option('Tie-downs',['flat','Stowed'],['up','Raised'])
  },(s,i)=>{
    const loaded=s.load!=='empty',high=s.load==='fluids';
    return [
      [-.619,loaded?.348:.446,0,loaded?.594:.135,0,3.143,loaded?2.417:1.747,.298],
      [0,1.449,0,loaded?1.005:.176,0,2.558,2.472,.257],
      [-.389,loaded?.192:.566,0,.246,1.016,.688,high?.552:.411,.068]
    ][i];
  },{...prop,keywords:'Republic stores logistics pallet cargo stacking fork platform deck supplies'});
  unit('garPallet','Cargo pallet');

  define('power',category,'Power',['Field','generator'],['Overview','Terminal','Radiator'],{
    lead:option('Power lead',['on','Connected'],['free','Released'],['bare','Removed']),
    handles:option('Handles',['out','Carry'],['down','Stowed'])
  },(s,i)=>{
    const lead=s.lead!=='bare',z=s.lead==='free'?.445:.339;
    return [
      [.696,lead?.52:.324,0,.454,lead?z:.01,lead?2.648:2.157,lead?2.174:1.563,.263],
      [-.346,.981,0,.856,0,1.831,1.173,.221],
      [-2.43,.287,.04,.45,-.106,1.656,1.19,.158]
    ][i];
  },{...prop,keywords:'Republic portable power plant class 4T3 battery field supply generator charge cable'});
  unit('power','Field generator');

  define('screen',category,'Fieldworks',['Blast','screen'],['Overview','Supports','Viewport'],{
    window:option('Shutter',['open','Open'],['low','Low'],['closed','Closed']),
    foot:option('Heel',['down','Down'],['up','Stowed']),
    handle:option('Carry bar',['down','Rest'],['up','Raised'])
  },(s,i)=>[
    [-.333,.189,0,.951,-.089,1.64,2.42,.247],
    [2.59,.278,0,.948,-.172,1.89,2.441,.192],
    [-.49,.159,.022,1.547,0,1.36,.948,.199]
  ][i],{...prop,keywords:'Republic shield narrow slotted wall protective barricade cover blast shield bulwark'});
  unit('screen','Blast screen');

  define('medcase',category,'Medical',['Medical','chest'],['Overview','Packing','Display'],{
    lid:option('Top',['seat','Seated'],['raise','Raised'],['open','Removed']),
    load:option('Cylinders',['top','On top'],['inside','Packed'],['empty','Empty'])
  },(s,i)=>{
    const top=s.load==='top',raised=s.lid==='raise',open=s.lid==='open';
    return [
      [-.679,open?.584:.273,0,raised?.793:top?.606:.487,open?-.58:0,2.689,open?2.09:raised?2.3:top?1.668:1.478,.282],
      [.344,open?1.17:.943,0,raised?1.37:open?.582:.818,0,2.354,1.515,.178],
      [-.439,.132,-.07,.543,.508,1.745,.869,.158]
    ][i];
  },{...prop,keywords:'Republic Kamino supply medical chest medkit cooler field aid bacta case'});
  unit('medcase','Medical chest');

  define('water',category,'Fluids',['Water','cask'],['Overview','Stopper','Ring'],{
    plug:option('Stopper',['seat','Seated'],['raise','Lifted'],['open','Set aside']),
    rings:option('Carry rings',['down','Down'],['up','Raised'])
  },(s,i)=>[
    [-.527,.296,0,s.plug==='raise'?.911:.805,0,1.618,s.plug==='raise'?2.311:1.88,.196],
    [-.44,.927,.112,1.565,0,1.186,1.058,.105],
    [.577,.28,0,1.296,.514,.825,.641,.098]
  ][i],{...prop,keywords:'Republic water cask barrel canister supplies hydration storage drum'});
  unit('water','Water cask');

  define('garDrum',category,'Fluids',['Coolant','drum'],['Overview','Filler','Couplings'],{
    cap:option('Cap',['seat','Sealed'],['raise','Lifted'],['off','Removed']),
    ports:option('Port block',['lock','Attached'],['free','Released'])
  },(s,i)=>{
    const off=s.cap==='off',raised=s.cap==='raise',free=s.ports==='free';
    return [
      [off?-.49:.48,.237,off?-.493:0,raised?1.081:.895,0,off?2.48:1.508,raised?2.596:2.109,.244],
      [.516,.697,0,raised?1.883:1.563,0,1.536,1.264,.182],
      [-.504,.163,0,.807,free?.731:.546,.943,1.025,.145]
    ][i];
  },{...prop,keywords:'Republic barrel cylinder supply drum coolant fuel canister fluid ports'});
  unit('garDrum','Coolant drum');

  define('cargo',category,'Logistics',['Cargo','chest'],['Overview','Lid','End grip'],{
    lid:option('Lift-off lid',['closed','Seated'],['lifted','Raised'],['aside','Removed']),
    bins:option('Trays',['divided','Divided'],['open','Open'],['none','None'])
  },(s,i)=>{
    const raised=s.lid==='lifted',open=s.lid==='aside';
    return [
      [-.692,open?.655:.406,0,raised?.73:.489,open?-.426:0,2.7,open?2:raised?2.11:1.753,.339],
      [.344,1.08,0,raised?1.4:.767,.05,2.24,1.32,.27],
      [-1.941,.27,-.964,.64,0,1.266,.917,.14]
    ][i];
  },{...prop,keywords:'Republic field storage double crate cargo chest logistics resupply cover'});
  unit('cargo','Cargo chest');

  define('ammo',category,'Resupply',['Ammunition','box'],['Overview','Packing','Clasp'],{
    lid,contents:option('Rack',['full','Full'],['empty','Empty'])
  },(s,i)=>{
    const open=s.lid==='open';
    return [
      [.405,open?.54:.284,0,open?.701:.401,open?-.111:.014,2.025,open?1.933:1.395,.244],
      [-.529,open?1.103:.81,0,.511,0,1.951,open?1.53:1.34,.203],
      [-.33,.184,-.439,open?.271:.416,open?.581:.378,.682,.694,.101]
    ][i];
  },{...prop,keywords:'Republic power cells ammunition supply case logistics box storage ammo'});
  unit('ammo','Ammunition box');

  define('wall',category,'Fieldworks',['Portable','cover'],['Overview','Bracing','Faceplate'],{
    feet:option('Rear supports',['down','Deployed'],['up','Stowed'])
  },(s,i)=>[
    [-.564,.259,0,.64,-.077,3.08,1.82,.322],
    [2.652,.369,.04,.572,-.186,2.949,1.792,.313],
    [-.328,.224,0,.81,.194,1.907,1.231,.216]
  ][i],{...prop,keywords:'Republic deployable barricade barrier battlefield fortification cover shield low wall'});
  unit('wall','Portable cover');

  define('cube',category,'Logistics',['Supply','crate'],['Overview','Lid','Hardware'],{
    lid,handles:option('Handles',['out','Carry'],['in','Stowed']),
    inside:option('Packing',['dividers','Dividers'],['empty','Undivided'])
  },(s,i)=>{
    const open=s.lid==='open';
    return [
      [-.616,open?.574:.28,0,open?1.435:.73,open?-.27:0,2.13,open?3.31:1.866,.24],
      [.624,open?.968:.761,0,1.28,0,2.28,open?2.31:1.57,.22],
      [-.38,.176,.125,1.108,.643,1.41,.785,.121]
    ][i];
  },{...prop,keywords:'Republic Clone Wars storage cube cargo crate box resupply cover logistics'});
  unit('cube','Supply crate');

  // Forward base set. Condition picks intact, unfinished, hit or destroyed
  // geometry. Detail picks the bake source or one of three game levels.
  const base='Forward base';
  const condition={state:option('Condition',...stateRows),detail:option('Detail',...detailRows)};
  define('rayShield',base,'Shield',['Ray shield','generator'],['Overview','Core','Petal'],{
    legs:option('Petals',['deploy','Open'],['half','Half open'],['fold','Folded']),...condition
  },(s,i)=>[
    [.46,.33,0,.79,0,3.35,2.17,.86],
    [.3,.16,0,1.22,0,1.62,1.34,.3],
    [.02,.56,0,.24,1.05,1.7,1.2,.32]
  ][i],{...prop,keywords:'Republic portable squad shield generator deflector FOB logistics ray bubble'});
  unit('rayShield','Ray-shield generator');

  define('shieldField',base,'Shield',['Ray','field'],['Overview','Ground line','Cells'],{
    shape:option('Field',['dome','Dome'],['wall','Wall']),...condition
  },(s,i)=>[
    [.4,.3,0,.74,0,3.75,2.2,1.72],
    [.2,.07,0,.4,0,3.6,1.3,1.72],
    [.5,.62,0,1.0,0,2.6,1.9,1.72]
  ][i],{...prop,keywords:'Republic ray shield dome wall energy barrier bubble FOB field'});
  unit('shieldField','Ray field');

  // Buildings of a base. They have one condition and the same four levels.
  const camp='Republic base',levels={detail:option('Detail',...detailRows)},building={...prop,keywords:'Republic base camp fort building tower barracks dome hangar street gate'};
  define('baseTower',camp,'Building',['White','tower'],['Overview','Head','Door'],{
    size:option('Size',['full','Full'],['small','Two thirds']),...levels
  },(s,i)=>[[.5,.3,0,1.1,0,4.8,2.9,1.5],[.5,.6,0,1.95,0,2.0,1.4,.6],[.15,.1,0,.3,.4,1.6,1.1,.5]][i],building);
  unit('baseTower','Base tower');
  define('baseDomes',camp,'Building',['Padded','domes'],['Overview','Roofs','Lamps'],{
    set:option('Group',['ten','Ten'],['three','Three']),...levels
  },(s,i)=>[[.45,.5,0,.05,0,4.4,2.6,1.6],[.3,.95,0,.08,0,2.6,1.6,1.0],[.2,.15,0,.06,.45,1.4,.9,.45]][i],building);
  unit('baseDomes','Padded domes');
  define('baseBarracks',camp,'Building',['Barracks','block'],['Overview','Roof wells','Passage'],{
    set:option('Block',['fifteen','3 x 5'],['four','2 x 2']),...levels
  },(s,i)=>[[.5,.5,0,.1,0,4.4,2.6,1.6],[.3,.95,0,.3,0,2.4,1.5,1.0],[.2,.15,0,.15,.6,1.6,1.1,.5]][i],building);
  unit('baseBarracks','Barracks block');
  define('baseArch',camp,'Building',['Hangar','arch'],['Overview','Crown','Sill'],{
    span:option('Span',['one','14 m'],['wide','19 m']),...levels
  },(s,i)=>[[.5,.3,0,.65,0,4.6,2.8,1.4],[.4,.6,0,1.15,0,2.2,1.4,.6],[.3,.3,1.1,.18,0,1.6,1.1,.5]][i],building);
  unit('baseArch','Hangar arch');
  define('baseLamp',camp,'Street',['Lamp','post'],['Overview','Head','Foot'],levels,
    (s,i)=>[[.4,.2,0,1.05,0,4.6,2.8,1.4],[.3,.4,0,2.0,0,1.3,.9,.4],[.3,.3,0,.3,0,1.5,1,.4]][i],building);
  unit('baseLamp','Lamp post');
  define('baseWall',camp,'Street',['Gate','wall'],['Overview','Light','Face'],{
    part:option('Part',['run','Run'],['end','End pier']),...levels
  },(s,i)=>[[.4,.45,0,.45,0,4.2,2.6,1.4],[.3,.9,0,.95,0,1.5,1,.5],[.1,.1,0,.5,.3,1.9,1.2,.5]][i],building);
  unit('baseWall','Gate wall');
  define('baseLightFrame',camp,'Street',['Light-wall','frame'],['Overview','Beam','Pylon'],{
    set:option('Opening',['wide','26 m'],['narrow','14 m']),...levels
  },(s,i)=>[[.4,.35,0,.45,0,4.4,2.6,1.5],[.3,.7,.7,.85,0,2.0,1.3,.6],[.5,.2,1.3,.5,0,1.9,1.2,.6]][i],building);
  unit('baseLightFrame','Light-wall frame');
  define('basePad',camp,'Yard',['Landing','pad'],['Overview','Hub','Rim'],{
    size:option('Size',['gunship','21 m'],['fighter','9 m']),...levels
  },(s,i)=>[[.5,.75,0,.02,0,4.6,2.8,1.6],[.4,1.0,0,.04,0,1.8,1.2,.6],[.2,.25,0,.05,1.4,1.5,1,.5]][i],building);
  unit('basePad','Landing pad');
  define('baseHut',camp,'Street',['Control','hut'],['Overview','Roof','Barrier'],{
    arm:option('Barrier',['closed','Down'],['open','Up']),...levels
  },(s,i)=>[[.35,.35,.5,.3,0,4.2,2.6,1.4],[.4,.8,0,.5,0,1.9,1.3,.5],[.2,.2,.6,.18,.1,1.8,1.2,.6]][i],building);
  unit('baseHut','Control hut');
  define('baseBowser',camp,'Yard',['Fuel','bowser'],['Overview','Pump','Drawbar'],levels,
    (s,i)=>[[.7,.35,0,.6,0,4.6,2.8,1.5],[2.7,.25,0,.65,-1.1,2.2,1.4,.6],[.5,.2,0,.35,1.3,1.9,1.2,.6]][i],building);
  unit('baseBowser','Fuel bowser');
  define('baseComms',camp,'Yard',['Comms','station'],['Overview','Dish','Block'],levels,
    (s,i)=>[[.45,.3,0,.9,0,5.0,3.0,1.6],[.4,.4,0,1.45,.1,2.6,1.7,.9],[.3,.3,0,.35,.3,2.4,1.5,.7]][i],building);
  unit('baseComms','Comms station');
  define('baseGenerator',camp,'Yard',['Generator','block'],['Overview','Roof','Cables'],levels,
    (s,i)=>[[.5,.4,0,.6,.2,4.6,2.8,1.5],[.4,.9,0,1.1,0,2.4,1.6,.7],[.4,.35,.9,.2,1.2,1.7,1.1,.5]][i],building);
  unit('baseGenerator','Generator block');
  define('baseDock',camp,'Yard',['Cargo','dock'],['Overview','Roof','Stores'],levels,
    (s,i)=>[[.4,.45,0,.6,0,4.8,2.9,1.6],[.4,.95,0,1.2,0,3.2,2,1.0],[.2,.15,-.6,.4,.2,2.2,1.4,.7]][i],building);
  unit('baseDock','Cargo dock');
  define('basePallet',camp,'Yard',['Hover','pallet'],['Overview','Handle','Emitters'],{
    load:option('Load',['full','Loaded'],['empty','Empty']),...levels
  },(s,i)=>[[.5,.4,0,.7,0,4.4,2.6,1.4],[-1.0,.3,-1.2,.8,0,1.9,1.2,.5],[.4,-.05,0,.2,0,2.2,1.4,.6]][i],building);
  unit('basePallet','Hover pallet');

  // The same kind of buildings on the other side.
  const droids='Separatist base',metal={...prop,faction:'cis',keywords:'Separatist droid base camp building tower hall gate perch vulture shield generator'};
  define('sepTower',droids,'Building',['Control','tower'],['Overview','Bowl','Vault door'],levels,
    (s,i)=>[[.5,.45,0,1.0,0,4.9,2.9,1.6],[.4,.9,0,1.6,0,3.0,1.9,1.0],[.2,.15,0,.3,.6,2.0,1.3,.6]][i],metal);
  unit('sepTower','Control tower');
  define('sepHall',droids,'Building',['Deployment','hall'],['Overview','Roof','Gate'],{
    doors:option('Doors',['open','Open'],['closed','Closed']),...levels
  },(s,i)=>[[.4,.45,0,.3,-.7,5.2,3.1,1.8],[.4,.95,0,.6,-.8,3.0,1.9,1.0],[.15,.1,0,.33,.2,1.7,1.1,.6]][i],metal);
  unit('sepHall','Deployment hall');
  define('sepPerch',droids,'Yard',['Vulture','perch'],['Overview','Drum','Claws'],levels,
    (s,i)=>[[.4,.35,0,.85,0,4.9,2.9,1.6],[.4,.6,0,1.1,0,2.5,1.6,.8],[.5,-.05,1.0,1.1,0,2.0,1.3,.7]][i],metal);
  unit('sepPerch','Vulture perch');
  define('sepShield',droids,'Yard',['Shield','generator'],['Overview','Spire','Dish'],levels,
    (s,i)=>[[.4,.3,0,1.0,0,4.8,2.9,1.6],[.4,.35,0,1.0,0,2.3,1.5,.7],[1.2,.3,.55,.5,0,1.7,1.1,.5]][i],metal);
  unit('sepShield','Shield generator');
  define('sepCrate',droids,'Stores',['Braced','crates'],['Overview','Lids','Braces'],{
    form:option('Form',['stack','Stack'],['cube','Cube'],['long','Long'],['flat','Flat']),...levels
  },(s,i)=>[[.5,.4,0,.65,0,4.6,2.8,1.5],[.4,.9,0,.9,0,3.0,1.9,1.0],[.2,.15,0,.5,.3,2.2,1.4,.7]][i],metal);
  unit('sepCrate','Braced crates');
  define('sepStaps',droids,'Stores',['Parked','STAPs'],['Overview','Heads','Keels'],{
    form:option('Form',['row','Row of four'],['one','One']),...levels
  },(s,i)=>[[.6,.35,0,.6,0,4.4,2.7,1.4],[.4,.4,0,1.0,0,2.6,1.6,.8],[.3,.1,0,.3,0,2.8,1.7,.9]][i],{...metal,keywords:'Separatist STAP single trooper aerial platform parked row droid base'});
  unit('sepStaps','Parked STAPs');
  define('sepHologram',droids,'Yard',['Hologram','post'],['Overview','Lens','Fins'],levels,
    (s,i)=>[[.5,.45,0,.35,0,3.8,2.3,1.2],[.3,.95,0,.5,0,1.8,1.2,.5],[.3,.2,0,.3,.4,1.9,1.2,.5]][i],metal);
  unit('sepHologram','Hologram post');
  define('sepLander',droids,'Ship',['Landing','craft'],['Overview','Spine','Foot'],levels,
    (s,i)=>[[.6,.4,0,.25,0,4.6,2.8,1.6],[.4,.9,0,.45,.2,2.2,1.4,.8],[.3,.06,0,.14,.45,1.1,.8,.4]][i],{...metal,keywords:'Separatist Trade Federation C-9979 landing craft droid ship transport ramp MTT'});
  unit('sepLander','C-9979 landing craft');

  define('sepShuttle',droids,'Ship',['Command','shuttle'],['Overview','Head','Stern'],{
    deck:option('Deck',['tiled','Tiled deck'],['none','Without']),...levels
  },(s,i)=>[[.6,.35,0,.75,0,5.0,3.0,1.6],[.3,.4,0,.55,.2,2.4,1.5,.8],[2.6,.3,0,.7,-.2,3.6,2.2,1.2]][i],{...metal,keywords:'Separatist Sheathipede Neimoidian shuttle ship landing deck'});
  unit('sepShuttle','Sheathipede shuttle');

  define('spawnBeacon',base,'Command',['Spawn','beacon'],['Overview','Halo','Console'],{
    mast:option('Mast',['raise','Raised'],['half','Half raised'],['stow','Stowed']),
    signal:option('Projection',['on','On'],['off','Off']),...condition
  },(s,i)=>{
    const up=s.state==='wreck'?0:s.state==='build'||s.mast==='half'?.33:s.mast==='stow'?0:.65;
    return [
      [.42,.24,0,s.state==='wreck'?.25:.62+up*.6,0,1.7,s.state==='wreck'?1.1:1.52+up*1.15,.62],
      [.5,.5,0,.8+up,0,1.0,.9,.4],
      [.1,.2,0,.42,.1,.95,.86,.42]
    ][i];
  },{...prop,keywords:'Republic rally reinforcement respawn beacon FOB command post antenna mast signal'});
  unit('spawnBeacon','Spawn beacon');

  define('gnkStation',base,'Resupply',['GNK','station'],['Overview','Droid','Stock'],{
    bays:option('Bays',['serve','Open'],['shut','Closed']),...condition
  },(s,i)=>[
    [.42,.3,0,.93,0,3.5,2.5,.94],
    [.3,.1,0,.96,.35,1.5,1.75,.5],
    [.35,.8,0,1.05,-.5,2.7,1.3,.5]
  ][i],{...prop,keywords:'Republic gonk power droid ammunition resupply charging station FOB cells battery'});
  unit('gnkStation','GNK supply station');

  define('ewebNest',base,'Fieldworks',['E-Web','nest'],['Overview','Gun','Grips'],{...condition},(s,i)=>[
    [.62,.4,0,.52,0,3.4,2.0,1.3],
    [1.2,.2,0,.95,.1,2.0,.9,.8],
    [2.75,.35,0,.95,-.45,1.05,.8,.5]
  ][i],{...prop,keywords:'Republic EWEB heavy repeating blaster emplacement tripod turret gun nest FOB cover'});
  unit('ewebNest','E-Web nest');

  define('astromech',category,'Command',['Astromech','droid'],['Overview','Dome','Legs'],{
    livery:option('Livery',['ochre','Ochre and grey'],['green','Dark green and grey']),
    stance:option('Stance',['roll','Three legs'],['stand','Two legs']),detail:option('Detail',...detailRows)
  },(s,i)=>[
    [.55,.2,0,.55,0,2.0,1.35,.55],
    [.3,.2,0,.92,0,1.1,.75,.35],
    [1.1,.1,0,.3,.05,1.3,.95,.45]
  ][i],{...prop,keywords:'Republic astromech R2 R-series droid hangar maintenance dome ochre green'});
  unit('astromech','R-series astromech');

  define('gnkDroid',category,'Power',['GNK','droid'],['Overview','Face','Feet'],{
    pose:option('Stance',['stand','Standing'],['step','Left foot ahead'],['pass','Right foot raised'],['other','Right foot ahead']),
    detail:option('Detail',...detailRows)
  },(s,i)=>[
    [.55,.2,0,.62,0,2.1,1.5,.5],
    [.3,.15,0,.9,.1,1.1,.8,.3],
    [.7,.1,0,.2,.05,1.2,.7,.35]
  ][i],{...prop,keywords:'Republic GNK gonk power droid walking battery hangar base'});
  unit('gnkDroid','GNK power droid');
}

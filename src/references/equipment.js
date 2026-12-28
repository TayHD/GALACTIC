// Keep evidence for installed hardware separate from the chassis. A bare
// socket, a different weapon or another view of one mesh adds no credit.
const sharedWeapons={
  e5:'e5Plate e5Cast e5Profile',
  e5s:'e5sScope e5sRail e5sStock'
};
const b2Modules={twin:'b2Twin b2Shell b2Gauntlet',acm:'b2Cannon b2GunArm',
  ha:'droidMod b2Launcher',triple:'',quad:'droidMod'};
const staff='magnaPlate magnaGame magnaDrape';
const hood='magnaDrape magnaGame magnaMask magnaMantle';
const igBlaster=[['Chin blaster','igPlate igVents igAngle']];
const rack=[['Open hatch and rack','mttBays mttRamp']];
const cargo=[...rack,['Folded B1','b1Fold mttBays oomWhips']];
const deckPilot=[['Deck pilot',''],['B1 chassis','b1Plates b1Detail b1Array']];
const cage=[['Carrier cage','pacPlate pacFlanks']];
const cells=[['Cell pockets','cellTray cellGrid cellInsert'],['Power cartridges','chargeCan pickup gaugeCell chargeHead']];
const docked=[['Power cartridges','chargeCan pickup gaugeCell chargeHead'],['Parked insulators','']];
const palletDrum=['Supply drum','cisBarrier stores depotDrum'];
const carrierCargo=[...cage,['Loaded shelves',''],['Folded B1','b1Fold mttBays oomWhips']];
const defoliator=[
  ['AAT front assembly','aatPair aatLift aatKeel aatBores'],
  ['Defoliator launcher','ddtDeck']
];
export const fittings={
  charger:{load:{
    full:docked,one:docked,empty:[['Empty bays','pairedDock railDock']],
    service:[...docked,['Tipped cradle','']]
  }},
  fluidTank:{line:{
    sealed:[['Outlet cap','transferPlug transferKey transferKnob']],
    open:[['Parked cap',''],['Open coupling','hoseLever transferPump']],
    hose:[['Parked cap',''],['Hose','transferLine hoseBend hosePair'],
      ['Tank coupling','hoseLever transferLine'],['Drum probe',''],palletDrum,['Open filler','drumFiller']]
  }},
  pallet:{cargo:{
    mixed:[palletDrum,['Supply crate','stores storeCube storeCross']],
    long:[['Cargo box','stores storeLong storeLoose']],
    drums:[palletDrum,['Drum placement','skidDrum']],
    supply:[palletDrum,['Ammo boxes','stores fieldChest fieldLid'],['Case placement','skidAmmo'],...cells]
  }},
  drum:{access:{
    closed:[['Sealed cover','cisBarrier stores depotDrum'],['Filler plug','depotDrum drumBung drumFiller']],
    port:[['Open filler','drumFiller']],
    open:[['Loose cover','drumOpen'],['Open mouth','drumOpen drumMouth drumFiller']]
  }},
  ammoBox:{
    lid:{closed:'stores fieldChest fieldLid',open:'fieldLid fieldLining cellTray'},
    load:{full:cells,half:cells,empty:[['Empty pockets','cellTray cellInsert']]}
  },
  powerCell:{cap:{on:[['Top insulator','chargeCan gaugeCell chargeHead']],off:[['Loose insulator','']]}},
  barricade:{
    feet:{down:[['Rear supports','barrierStand barrierFeet barrierRun']],up:[['Folded supports','']]},
    layout:{line:[['Linked panels','barrierRun barrierChain']],corner:[['Corner panels','barrierPost barrierCorner barrierRun']]}
  },
  supplyCrate:{lid:{closed:'stores storeCube storeCross',open:[['Removed cover','storeLid']]}},
  cargoBox:{lid:{closed:'stores storeLong storeLoose',open:[['Removed cover','storeLoose']]}},
  carrier:{
    crew:{both:deckPilot,solo:deckPilot},
    load:{full:carrierCargo,half:carrierCargo,empty:cage}
  },
  mtt:{
    load:{closed:'mttSeal mttDeck mttFlanks mttDome',full:cargo,half:cargo,empty:rack}
  },
  stap:{
    crew:{pilot:'stapRig stapPilot',pack:[['Mounted B1','stapRig stapPilot'],['Receiver','b1Plates b1Detail b1Array']]}
  },
  hailfire:{
    payload:{full:'igPlate igGame igVents igAngle',partial:[['Missile hardware','igPlate igGame igVents'],['Salvo in progress','igSalvo']]},
    cannon:{level:igBlaster,down:igBlaster,retract:igBlaster}
  },
  persuader:{riders:{boarded:[['Seated B1s','nrRiders'],['E-5 rifles',sharedWeapons.e5]]}},
  aat:{hatch:{closed:'aatLift aatKeel aatCaps',open:'aatOpen'},hull:{low:''}},
  ddt:{
    bearing:{standard:defoliator,low:defoliator,high:defoliator,slew:defoliator},
    hatch:{open:'',closed:''}
  },
  tactical:{weapon:{pistol:'rgOfficer'}},
  superTac:{weapon:{pistol:'rgOfficer',staff}},
  magna:{
    weapon:{active:staff,staff},
    mantle:{cloak:[['Head wrap',hood],['Mantle and cape','magnaDrape magnaGame magnaMantle']],hood}
  },
  hmp:{
    payload:{missiles:'hmpDeck hmpBelly hmpFront'},
    // The passenger has its own evidence. The ground carrier does not
    // establish the open rack attachment points on the aircraft.
    bay:{racks:'hmpDropship',b1:[['Open cradles','hmpDropship'],['Folded B1','b1Fold mttBays oomWhips']]}
  },
  bx:{
    weapon:{...sharedWeapons,e5:'bxRear bxPlate '+sharedWeapons.e5,blade:'bxPlate bxRear bxHeld bxEdge'},
    offhand:{shield:'bxShield bxRim'}
  },
  b2:{
    weapon:b2Modules,leftArm:b2Modules,
    pack:{jet:'',boost:'droidMod b2Pods'}
  },
  b1:{
    weapon:{
      ...sharedWeapons,
      e5:'b1Hold '+sharedWeapons.e5+' e5Slots e5Works',
      e5c:'e5cGame e5cStock e5cBody',
      e60r:'e60Tube e60Game',
      binocs:'b1Survey'
    },
    pack:{
      receiver:'b1Plates b1Detail b1Array',
      command:'oomCrew',
      jet:'droidMod'
    },
    optic:{aerial:'',lamp:'droidMod b1Rocket'},
    tool:{cutter:'droidMod b1Rocket'}
  }
};

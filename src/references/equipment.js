// Keep evidence for installed hardware separate from the chassis. A bare
// socket, a different weapon or another view of one mesh adds no credit.
const sharedWeapons={
  e5:'e5Plate e5Cast e5Profile',
  e5s:'e5sScope e5sRail e5sStock'
};
const b2Modules={twin:'b2Twin b2Shell b2Gauntlet',acm:'b2Cannon b2GunArm',
  ha:'droidMod b2Launcher',triple:'',quad:'droidMod'};
export const fittings={
  hmp:{payload:{missiles:'hmpDeck hmpBelly hmpFront'}},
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
      e5:'b1Hold '+sharedWeapons.e5,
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

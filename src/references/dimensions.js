// Published dimensions and explicitly marked working estimates set the
// export scale. Neither counts as a model study.
// The reference span is in sculpting coordinates with accessories removed.
// Keep the same factor throughout a family, even in a different stance.
const standing=(slug,title,height,span,note)=>({
  url:'https://www.starwars.com/databank/'+slug,
  credit:'Star Wars Databank · '+title,height,span,note
});
const destroyer=standing('droideka','Droideka',1.83,1103.91,
  'The deployed shell sets the scale. Folding the droid changes the height. The field is excluded.');
const tank={
  url:'https://www.starwars.com/databank/aat',
  credit:'Star Wars Databank · AAT',length:9.19,axis:'length',span:1669.05,
  note:'The fixed bow and rear access cover set the length. Turning the turret leaves the hull and crew at the same scale.'
};
const freight={working:true,height:.9,span:900,
  note:'The 0.90 m module is a layout choice for low cover. A double-width box accepts two square crates. Keep the origin on the floor below the center of the well.'};
export const dimensions={
  supplyCrate:freight,cargoBox:freight,
  charger:{working:true,height:.4775,span:1098.25,
    note:'The fixed roof sets the 477.5 mm working height. Allow extra space for the folding carry grip and for a cell tilted forward out of a socket.'},
  fluidTank:{working:true,height:1.22,span:634.4,
    note:'The shipping rails set the 1.22 m stacking pitch. The drum rests on the same floor as the tank. Fit a supply crate centrally on the two upper runners.'},
  pallet:{working:true,height:.15,span:138,
    note:'The two deck pads stand 150 mm above the floor. Place a 900 mm case at either pad center, 460 mm from the middle, or one double case across both pads. Cargo and tie-down position do not change the scale.'},
  drum:{working:true,height:.61,span:744.2,
    note:'Working height with the cover and filler plug in place. Allow 0.65 m of width for the locking ring. The center of the foot is the placement origin.'},
  ammoBox:{working:true,height:.362,span:724,
    note:'A closed box stands 362 mm high. The square supply crate accepts two boxes per layer. The eight sockets match the standalone power cell.'},
  powerCell:{working:true,height:.268,span:1072,
    note:'A capped cell stands 268 mm tall. The foot is the insertion point in the ammunition tray. Removing the cap leaves this origin unchanged.'},
  barricade:{working:true,height:1.08,span:270,
    note:'Low cover for a standing B1. The two joint centers are 3.60 m apart. A line of panels uses four crate widths per section. The end fittings project beyond this interval.'},
  carrier:{
    url:'https://www.deviantart.com/unusualsuspex/art/Platoon-Attack-Craft-ortho-%5BNew%5D-529270614',
    credit:'Hao Dinh · orthographic plate by unusualsuspex',length:26,height:6.76,axis:'length',span:1664,
    note:'Working scale from the dimensions on the model sheet. The bow grille and fork tips set length. Height includes the runners and upright guards.'
  },
  mtt:{
    url:'https://www.starwars.com/databank/mtt',
    credit:'Star Wars Databank · MTT',length:35.94,height:10.54,axis:'length',span:1700,
    note:'The transport is measured with both doors shut and the blasters level. Extending the rack changes the overall length.'
  },
  stap:standing('stap','STAP',2.09,1045.38,
    'The bottom tip and the level blaster hood set the scale. The rider and hover gap are excluded.'),
  hailfire:{
    url:'https://www.starwars.com/databank/hailfire-droid',
    credit:'Star Wars Databank · Hailfire Droid',length:8.5,axis:'length',span:1198.79,
    note:'Overall length runs between the front and rear guide shields. The canted wheels sit inside that span.'
  },
  persuader:{
    url:"https://www.starwars.com/databank/nr-n99-persuader-class-tank-droid",
    credit:"Star Wars Databank · NR-N99",length:10.96,height:6.2,axis:"length",span:1684.28,
    note:"Overall length includes the level lower cannon. Height includes the taller aerial."
  },
  aat:tank,
  ddt:{...tank,note:'The launcher uses the AAT hull scale. No separate overall length is established for this configuration.'},
  tactical:standing('t-series-tactical-droid','T-series Tactical Droid',1.93,1100.57,
    'Ground to the top of the T-series hood. The hood projects well beyond the face at the front.'),
  superTac:standing('super-tactical-droid','Super Tactical Droid',1.94,1092.38,
    'Ground to the top of the three-lens hood. A raised hand or staff can reach past the hood.'),
  b1:standing('battle-droid','Battle Droid',1.93,1108.5,
    'The sole and top of the standard head casting set the shared B1 scale. Receivers, lamps and aerials can extend above it.'),
  b2:standing('super-battle-droid','Super Battle Droid',1.91,1112,
    'The integrated sensor sets the standing height. The recessed hood and flight packs change the outline.'),
  bx:standing('commando-droid','Commando Droid',1.91,1109.12,
    'Height runs from sole to crown. The guard and blades can extend beyond the body.'),
  magna:standing('magna-guard','MagnaGuards',1.95,1120.56,
    'Height runs from the walking pads to the crest of the bare head casting. Both electrostaff settings use the same grip spacing.'),
  droideka:destroyer,
  ddkSniper:{...destroyer,note:'The sniper uses the scale of the standard deployed Droideka. The height of this rifle variant remains an estimate.'},
  hmp:{
    url:'https://www.starwars.com/databank/droid-gunship',
    credit:'Star Wars Databank · Droid Gunship',
    length:12.46,height:2.78,diameter:9.75,
    note:'Length includes the level chin gun. Diameter is the circular hull before the side openings. Height excludes hover clearance.'
  }
};

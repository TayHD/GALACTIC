// Radians around the deck's +Y axis, then around the trunnion's local
// +X. A negative pitch raises a gun whose bore points along +Z.
export function tankAngles({machine,bearing}) {
  if(machine==='ddt')return {
    yaw:bearing==='slew'?.577:0,
    pitch:bearing==='low'?-.144:bearing==='high'?-.728:-.44
  };
  return {yaw:bearing==='slew'?-.657:0,pitch:bearing==='rise'?-.149:0};
}

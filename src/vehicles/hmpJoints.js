// Local rotations about the bearings, in radians. The socket itself is
// canted, so cheek yaw is measured from the cup rather than the fuselage.
export function hmpAngles({aim,wings},side=1) {
  const down=aim==='down',split=aim==='spread';
  return {
    hinge:side*(wings==='level'?.29:0),
    gunPitch:down?.29:0,cheekYaw:side*(split?.21:0),
    chinPitch:down?.383:0,chinYaw:split?-.225:0
  };
}

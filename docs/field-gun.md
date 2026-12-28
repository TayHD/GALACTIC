# Separatist field gun

`fieldGun` is a dug-in J-1 pattern gun. Build it with `src/vehicles/fieldGun.js`.

## Contract with the game

One unit is 5 mm. The origin is on the ground under the mount, +Z forward.

| Joint | Rest position (m) | Motion |
| --- | --- | --- |
| `base` | 0, 0, 0 | Fixed. Reaches 0.55 m below ground |
| `head` | 0, 2.08, 0 | Yaw about +Y |
| `tube` | 0, 2.08, 0 | Pitch about +X. Negative raises the muzzle, from -0.45 to 0.31 rad. Recoil is 0.17 m along -Z |
| `muzzle` | 0, 2.08, 2.36 | Shot origin, child of `tube` |
| `crew_seat` | 0, 0.54, -2.05 | Root of the B1 operator |

`test/fieldGun.test.js` holds these numbers. It also checks the tube against
the hood and floor over its full travel, and the head against the fire control.
The crew deck, seat and fire control keep the solid shapes the operator already
fits. Add nothing between the side guards.

## Comparison

Three independent models were compared: CutRex, the 3AS model for Arma 3 and
the LVS model for Garry's Mod. The first pass was wrong in three ways against
the broadsides: the hood was 57% of the gun length instead of 61-66%, the flank
wheel 16% instead of 20-22% and the collar 14% instead of 11%. All three now
fall within the recorded spreads.

Provisional: the studies stand taller on open legs. The low hood, armored
column, folded legs, crew station, colors and small fittings are our design,
made to fit the collision boxes and the high camera.

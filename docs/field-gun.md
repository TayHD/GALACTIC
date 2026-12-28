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

## Standing gun (in review)

`fieldGunHeavy` is a new body on the same joints, built with
`src/vehicles/fieldGunHeavy.js`. The table above holds for it, except that it
stands on the ground: nothing reaches below y = 0. It stands on four open legs
under a hood of full height, as in all three studies.

| Extent | Metres |
| --- | --- |
| Hood roof | 2.85 up |
| Crest of the hood | 2.98 up, 0.23 wide |
| Greaves | 1.28 up, 1.6 from the center on the diagonals |
| Feet | about 2.0 from the center on the diagonals |
| Gunner's deck | x ±0.45, z -1.3 to -2.3, 0.85 up |

The roof is higher than the collision boxes of the dug-in gun and the feet lie
outside them. Set it on level ground. The gunner's deck keeps the seat and the
fire control where the operator already sits.
`test/fieldGunHeavy.test.js` checks the joints, the proportions and the travel
of the tube over the legs.

`fieldGunHeavyDamaged` still aims and fires. `fieldGunHeavyWreck` lies on its
hub with one leg off. Both keep every joint. The wreck lies within 3 m of
the origin and is baked in its fallen pose, so do not aim or tilt it again.

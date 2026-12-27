# Infantry figure review

Presets `p1` (with the squad leader fit), `b1`, `b2` and `droideka`, plus the
DC-15A and E-5. The pass starts from `a68d06b` on `development/unified`.
Each fault list was written before the edit, largest first. Compare in the
bind pose at one orthographic scale from front, side, rear and front quarter,
then at the game's play distance: 45° down, 26° lens, 51 m, 1080 lines.

The studies are public 3D viewers turned by hand to each side. Links and
the use of each one are in [studies.js](../src/references/studies.js). Views
have some perspective, and stance differs from ours. No images or meshes are
kept here. The older ArtStation entries could not be reopened in this pass
(the site refused the request), so their measured targets stand unchanged.

Joint names, joint transforms, grips, muzzles and standing height match the
starting commit in every figure.

## Clone and squad leader

Studies: `p1Aotc`, `p1Shiny`, `p1Kit`.

| # | Fault | Change |
| ---: | --- | --- |
| 1 | Shin was a straight tube with a bell collar at the top | New greave from ten sections: slim ankle, calf peak at 60–70%, flat-faced shin crest |
| 2 | Thigh was a plain cylinder | Fuller, forward quadriceps, drawn in above the knee, folded outer seam, inset hamstring panel |
| 3 | Kneecap was a wide diamond that hid the seal | Tall faceted cap with raised bar and return edges. Dark wedges show on both sides |
| 4 | Trunk and belt read as one shell | Dark abdominal channels, flank seam between front and back halves, inset belt cases, deeper lip on the chest |
| 5 | Seat plate ended in a point over loose coil rings | Broad rounded plate over one ribbed sleeve |
| 6 | Back unit was a small box | Long lower slope that seats into the cuirass |
| 7 | No visible elbow seal | Shorter forearm shell, three-ring dark band, smaller elbow cap |
| 8 | Hand plate was a small tile | Full shield over the back of the hand with a flared wrist edge |
| 9 | Plates had paper-thin hems | Rolled hems with an inside return on thigh and greave |
| 10 | Upper sleeve folds cut through the shoulder bell | Sleeve reduced beneath the bell |
| 11 | Squad leader collar cut through the back unit | Rear hem rides over the unit and ends at its upper edge |
| 12 | DC-15A optic was two equal drums | Broad rear cell, tapered shoulder, neck in the clamp, small front lens |

Front silhouette width of one leg or the trunk, as % of sole-to-crown height:

| Height | `p1Aotc` | Before | Now |
| --- | ---: | ---: | ---: |
| Ankle, 11% | 4.2 | 5.2 | 4.8 |
| Calf, 19% | 6.2 | 6.6 | 7.1 |
| Thigh, 34% | 8.8 | 8.1 | 8.2 |
| Thigh, 40% | 9.6–9.9 | 9.4 | 9.6 |
| Trunk, 66% | 22.1 | 19.3 | 20.0 |

The black speckles seen in software renders are not on the mesh. They come
from multisampling in the software rasterizer, where hidden dark surfaces
stand edge-on behind white plate. They vanish with multisampling off or on a
closer view. Folds hidden under the upper arm plate were removed anyway.

Still open: the trunk stays narrower than the stocky study so the arms keep
clearance. The boots keep their earlier shape. Fingers are plain tubes.
The hand shield can meet the cuff in an extreme wrist bend.

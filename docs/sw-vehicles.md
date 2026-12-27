# SW vehicle comparison

The supplied SW/Vehicles collection contains GLB studies identified as
ANE model conversions. The original model authors are uncredited in the
files. The private study files and rendered views stay outside this repo.
The three revisions use new procedural surfaces and the existing finishes.

## TX-130 Saber

Compare Armor/TX-130.glb in plan and profile with the sealed twin preset.
The runner length is 1,669 design units. Z starts at the midpoint and
increases toward the nose. Heights start at the runner sole. The two
runners now narrow earlier, the aft covers stand proud of the deck, and
raised rails frame a V above the bow lamps.

| Section in design units | SW | Before | Revised |
| --- | ---: | ---: | ---: |
| Outside edge of the right half of the plan at Z = 824 | 408 | 491 | 442 |
| Deck height at X = 480, Z = −380 | 169 | 129 | 172 |
| Center channel at X = 1, Z = 125 | 211 | 196 | 215 |
| Raised rail at X = 56, Z = 125 | 242 | 196 | 230 |

[Eudes de Nanteuil](https://www.artstation.com/artwork/RyrJze), plates 1–2,
governs the lamp pair, lower working deck and gun pivots.
[Daniel Parrish](https://www.artstation.com/artwork/yDRx23), views 4–7,
confirms the exposed side conduit and broad stern. The SW study has a
higher bridge, wider gun spacing and a single upper tube. Its turret
and raised hatch do not govern the sealed twin configuration.

## AT-TE

Walkers/AT-TE.glb shows a taller stride than the braced preset. Register
the foot shells by fore-to-aft ankle spacing, 1,377 units in the braced
pose. A transverse slice 47 units above the ground spans 181 units on a
short leg and 232 on the middle leg in the study. The old bells spanned
98 and 154. The revised bells span 149 and 209, leaving room for fork
travel inside the current cleat envelope.

[Keren Michella](https://www.artstation.com/artwork/JvL6O0), side view 5,
sets the folded leg pose. [Aleksandr Kiselev](https://www.artstation.com/artwork/L4AWLl),
views 2 and 8, and [Joazzz](https://www.artstation.com/artwork/Ry2BYE),
the side mesh and front three-quarter, show the wide skirt under each
ankle. The larger study stride would require a different running rig.

## HMP

Compare Gunships/HMP.glb from overhead and below. Normalize the round
hull to 1,500 units. Measure the back of the deck 24 units off center,
using the rim plane for height. At Z = −565 the revised shell rises to
106 units against 104 in the study and 91 before. At Z = −40 the new
hub reaches 123 units against 123 in the study and 139 before. The
four radial braces align with the ship axes, as in the supplied study.
[Fran G Castiglioni](https://www.artstation.com/artwork/3qQDWB), images
6–7, shows diagonal braces on a similar duct and guides the panel finish.

[Owen Tidy](https://www.artstation.com/artwork/oAGVmO), underside 3,
supports the staggered stores. The SW upper row steps aft 0.68 units
per unit outboard. The revised row steps aft 0.42, keeping the existing
launch pivots within the casings and the folded and extended shields
clear. [Brian West](https://www.artstation.com/artwork/lDOvbe), plate 1,
shows the longer chin gun retained on the game version. The optional
transport cradles still have only one direct study in the library.

## Outline checks

Use orthographic masks in the default pose, measured against d1c9485.
Fit both versions uniformly to the same overall length including guns.
Align the midpoints along the length and use ground level for the walker,
the lowest skid fitting for the Saber and the center of the bounds for
the HMP. The oblique projection is 35° from the front and 17° above.
Values are intersection over union in percent. Identical front and rear
outlines measure no internal detail. Differences under a tenth of a
point are within raster sampling error.

| Vehicle | Front and rear | Side | Plan | Oblique |
| --- | ---: | ---: | ---: | ---: |
| Saber | 72.7 → 72.8 | 76.1 → 78.3 | 83.2 → 85.8 | 80.4 → 82.4 |
| AT-TE | 60.7 → 61.7 | 55.5 → 56.1 | 81.3 → 82.8 | 63.0 → 63.6 |
| HMP | 64.9 → 66.9 | 59.8 → 61.1 | 88.3 → 88.3 | 79.3 → 81.2 |

The supplied HMP has underslung transport rails and lacks the long
chin gun. Those differences and the walker stance remain visible.
[Section tests](../test/sw-vehicles.test.js) allow for the different
beam, cleat envelope and shield clearance. The existing rig tests
cover the mechanical travel.

The current [AAT and MTT](sw-armor.md) reproduce the revised comparisons
against Armor/AAT.glb and Transports/MTT.glb. The [LAAT/i](laat-review.md)
already matches Gunships/LAAT-i.glb at 96.3% in plan and 91.9% in profile,
normalized by wing span. All three keep their existing assemblies.

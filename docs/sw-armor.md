# Supplementary armor comparison

These are additional shape checks against the supplied SW MTT and AAT studies.
Their source meshes and images stay outside the project. The existing Wilfred
and de Nanteuil targets in [MTT](../src/references/mttMeasures.js) and
[AAT](../src/references/tankMeasures.js) still govern the chassis and pivots.

Compare shut doors, level guns and empty hatches. Use the underside as zero
height. Measure stations forward from the stern. Each row gives the full
width at that station. H is keel to crown and L is stern to muzzle for the
transport, rear access plate to bow for the tank. The AAT reference turret
projects behind the fixed hull and is excluded from the length datum.

| Section | SW study | Before | Revised |
| --- | ---: | ---: | ---: |
| MTT at 57.1% L, above 72.2% H | 30.8% H | 51.0% H | 33.6% H |
| MTT at 61.8% L, above 87.3% H | 24.5% H | 31.6% H | 25.7% H |
| MTT at 61.8% L, above 96.3% H | 17.7% H | 20.9% H | 18.5% H |
| AAT bow at 74.0% L | 72.8% L | 70.6% L | 73.2% L |
| AAT bow at 80.0% L | 67.8% L | 64.1% L | 68.1% L |
| AAT bow at 86.0% L | 60.6% L | 55.5% L | 60.3% L |
| AAT bow at 91.9% L | 49.3% L | 43.0% L | 47.8% L |

The SW MTT is taller for its length (37.1% versus 29.3%) and its stern
spans about 114% of its height. Keep the 35.94 m by 10.54 m datums, the
narrower Wilfred drive armor, and the full rack opening. Draw in the
bridge shoulders, rake the rear cap, and flare the skirt to the sill.
The AAT study agrees on beam within one percentage point but has a lower
gun axis and wider turret. Retain the working gun geometry and extend the
shoulder of the bow, with six through-openings and a continuous raised
spine. The Defoliator inherits the common chassis only.

Orthographic silhouette intersection divided by union, in percent, uses
the same registration before and after. Fit MTT length and height separately,
scaling width with height. Fit the AAT uniformly by fixed hull length.
The oblique view is 33 degrees around the nose and 14 degrees up.
Equal front and rear masks measure outline only.

| Asset | Side | Top | Front and rear | Oblique |
| --- | ---: | ---: | ---: | ---: |
| MTT | 87.6 → 87.8 | 62.6 → 63.2 | 73.6 → 76.7 | 84.5 → 85.9 |
| AAT | 63.7 → 65.4 | 86.8 → 88.8 | 72.7 → 74.3 | 76.5 → 78.8 |

The large stern difference remains visible in plan. Neither closed study
establishes working travel. Check the open rack, gun bearings and hatch
with the dedicated rig tests. The [section tests](../test/sw-armor.test.js)
sample the crown and skirt near the measured stations. The allowances cover
the crown rails, the raised outer lips and uncertainty near open bores.

## Fixed hull and fitting pass

This check reuses the recorded studies. The measurements below compare
the assembled geometry at d1c9485 with the revised fittings in the same
local frames. They do not represent a new inspection of the private images.

For the AAT, cut the entire projected outline at each longitudinal station.
The widest edge at 80% L is below the outer launch chamber. The five rays
through the skirt measure the skin and can land inside that mouth. Keep
both tests and sight down each chamber to check for an obstructed bore.

| AAT station | SW study, % L | d1c9485 | Current |
| --- | ---: | ---: | ---: |
| 74.0% L | 72.82 | 73.25 | 72.81 |
| 80.0% L | 67.80 | 68.06 | 67.78 |
| 86.0% L | 60.64 | 60.32 | 60.53 |
| 91.9% L | 49.29 | 47.82 | 49.33 |

The paired elevations constrain the AAT pilot dome and hull blasters.
The forward shoulder turns more gently toward the nose. The six apertures
follow the local slope to keep similar projected diameters. The aft deck,
turret and main gun retain their original mounts. The sealed vehicle is
the comparison preset. The open commander and launcher still have gaps
in their separate equipment evidence.

For the TX-130, compare the level twin mount, sealed hatch and parked
side guns. The visor moves together with its surround. The circular seal
under the lid stays on the same race. A wider flange and reshaped shield
retain the hinge, bore and trunnion positions. The beam shield is separate.

| Assembly | Baseline for percentage | Study | d1c9485 | Current |
| --- | --- | ---: | ---: | ---: |
| AAT pilot dome | Bow width | 15.90 | 14.67 | 15.90 |
| AAT hull blaster spacing | Bow width | 19.40 | 19.95 | 19.40 |
| AAT outer port spacing | Bow width | 81.70 | 82.57 | 81.72 |
| Saber visor setback | Runner length | 57.64 | 57.01 | 57.64 |
| Saber outer lamp span | Frontal span | 10.06 | 10.46 | 10.06 |
| Saber lid width | Frontal span | 17.32 | 16.49 | 17.30 |
| Saber bore spacing | Twin shield width | 21.64 | 22.78 | 21.63 |
| Saber crown above bores | Twin shield width | 65.90 | 66.80 | 65.92 |

The [AAT](../src/references/tankMeasures.js) and
[Saber](../src/references/armor.js) records identify de Nanteuil’s
elevations and Antal’s front view, with view notes in the
[study library](../src/references/studies.js). These are checks on
proportions. They do not establish the unseen interior or approve the art.

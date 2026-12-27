# B1 and B2 silhouette review

This pass starts from `d0169e0` on `development/unified`. The standing
subjects are `b1` with an E-5 and receiver and `b2` with a twin wrist
blaster. The review uses front, side, back and front-quarter orthographic
views. Close views isolate the upper castings. The procedural B1 keeps
its rifle pose. The B2 comparison uses **Rest** to expose the chest.

## Measurements

Use the lowest sole and the crown as 0% and 100%. Exclude the B1
receiver and whips when establishing height. For the chest, intersect
the torso triangles with a horizontal plane and take the distance
between the outermost intersections along X or Z. Exclude the arms,
backpack and loose equipment. Measure the B1 receiver without either
whip. The side without aerials on the supplied pack gives the casing
height.

| Dimension as % of height | Supplied model | Before | Revised |
| --- | ---: | ---: | ---: |
| B1 chest width at 74% | 11.27 | 13.65 | 11.60 |
| B1 receiver width | 15.38 | 13.89 | 15.34 |
| B1 receiver height | 21.44 | 22.65 | 21.40 |
| B2 chest width at 79.14% | 22.16 | 29.81 | 22.17 |
| B2 chest depth at 79.14% | 18.05 | 25.87 | 18.41 |

The bare and equipped B1 bodies agree at this chest section. The two
equipped files have the same casing dimensions and count as one shape
comparison. On the B2 squad model the same section gives 21.98% width
and 17.27% depth. The standard model governs the regular B2. The
[section checks](../test/sw-droids.test.js) allow 0.55–0.70 percentage
points around transverse measurements for differences in shell seams,
stance and service fittings. The depth check allows 1 point to include
the B2 rear plate variation.

## How the studies fit together

- The [existing library](../src/references/studies.js) uses Choi's B1
  plate 3 for the bearings, Tegnemaskin's sheet 2 for the profile and
  Vitalii V.'s detail views for the rear pods. The supplied views
  clarify the thinner nose, diagonal lens dividers, opening below the
  chest and taper toward the bottom of the pack. Both unequal whips
  share the droid's left side on the equipped model.
- Juan_gm's B2 sheet 2 sets the shoulder and hip pivots. Angry Rancor's
  side view and Batista's rear view constrain the shoe and rear V.
  The supplied bodies show a much narrower arch above the bellows and
  a short sensor shield following the crown. The two optical openings
  use the existing indicator material. The revised thigh and shin have
  deeper profiles and the longer shoe has a separate heel pad.

The original pivots, weapon axes, arm solves and standing height remain
in place. The B1's neck leans forward in the armed pose and the supplied
models use a different bind pose. The B2 rear tip retains the prior
turnaround range. The flight gear and folded passengers need their own
evidence. The shared rigs, pose checks, export scale and mounted B1 tests
cover mechanical fit at sampled poses. This comparison does not establish
clearance throughout animation or engine import compatibility.

## B2 rebuild

The droid read as slim beside the gunship. This pass keeps the joints, bore,
status lamp, sole outline and every measured ratio above, and rebuilds the
shells around them. The new pass looked at one public preview picture each of
`b2Scort`, `b2Thzzy`, `b2Tiezed`, `b2Bare` and `b2Alloy`, front or front quarter.
They guided the order of the plates by eye. No model or texture was
downloaded, traced or converted, and every shape is built in code here.

| # | Fault | Change |
| ---: | --- | --- |
| 1 | Chest was a smooth egg with the shoulders hung beside it | One trunk form that keeps widening up to the yoke, with a rounded hump behind the crown. Two breast shells lap below it |
| 2 | Shoulder shield was a thin cap fixed to the chest | Deep dished shield over the whole joint. It turns with the arm |
| 3 | Plates met without depth | [Every plate](../src/machines/shell.js) has a rolled edge, a cut wall and a real gap over a dark frame |
| 4 | Flanks and back were blank | Open flank with looms and a hatch, louvres and a power unit under the V of the back plates. No added light |
| 5 | Thigh was a rod and the shin a tube | Full thigh in two shells, open on the inside over its rams. Shin plate, stepped calf and ankle rams |
| 6 | Foot was a single wedge | Heel, lapped instep and two separate toes |
| 7 | Shells were as bright as the machined parts | Shells use the shared `steel` type. Pins, collars and rims stay alloy |

Sections in the rest pose, width by depth as % of height:

| Section | Before | Now |
| --- | ---: | ---: |
| Shoulders and arms, 88% | 44.8 x 19.7 | 46.5 x 22.3 |
| Chest, 79.14% | 22.2 x 18.4 | 22.6 x 19.0 |
| Upper arm, 76% | 6.3 x 8.8 | 8.0 x 9.6 |
| Thigh, 46% | 6.8 x 11.3 | 8.2 x 10.5 |
| Calf, 22% | 5.8 x 9.9 | 7.4 x 10.0 |
| Foot, 3% | 7.2 x 15.7 | 8.8 x 13.5 |

`rig` attaches the shield to the shoulder joint through the upper arm. The
gearbox under the axle may not hang below the couplings: a droid without legs
rests on the axle, and a lower part would lift its gun.

Still open: chest width at 79.14% sits near the top of its measured band
(22.6% against 22.16 ± 0.7). A wider barrel at that height would leave the
supplied model. The 3D viewers did not open in this pass, so
the new side and rear shapes were not checked against a study.

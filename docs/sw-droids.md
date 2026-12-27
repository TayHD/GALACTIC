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

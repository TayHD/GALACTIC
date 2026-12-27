# LAAT/i airframe review

The `laat` preset was reviewed in a detached GAR checkout based on
`71d8adebfde0`. The comparison uses the paired flight crew, four ball
turrets, eight stores and raised ramp. The doors are closed unless noted.
The LAAT/c uses a separate airframe.

## Reference decisions

The dimensional survey used closed and open 3D references at a uniform
17.40 m span, including navigation lights. This is the working scale. The
references supply no independent calibration in meters. Only measurements
informed the rebuild. The source surfaces, materials and images stay out
of the project.

- [Matthias Eisenheld](https://www.artstation.com/artwork/49vNv1) shows
  the red wing intakes, olive bow chevron and canopy reach in the first
  render. The open views show the arch ahead of the moving doors.
- [Joazzz](https://www.artstation.com/artwork/elbRXG) shows the two
  cockpit crowns and launcher spacing in view 3. Views 6–8 inform the
  tread, overhead grips, service runs, latch strips and aft opening.
  Views 9–10 inform the dorsal vents, feed lines and launcher collars.
  This version has a longer nose, heavier turrets and a different stern.
  The measured hull governs those proportions.
- [jordi van hees](https://www.artstation.com/artwork/Xad1eR) shows the
  lower bow lobes, wing drop and offset turret supports in the low front
  view. [Matthew Greene](https://www.artstation.com/artwork/EzBo6e) shows
  the canopy sills and the contours under the launchers in views 3–4.
  The fleet finish keeps the warm white plate, burgundy markings, dark
  glazing, olive nose and small amber safety bars.
- The existing [Neo Terra Rex](https://sketchfab.com/3d-models/4b8242906a0e4080b8bc5b420fb05efc)
  underside measurement supports the side ball spacing. Its wing centers
  are about 80% of span apart. The measured hull puts them at 82%.
  The direct measurements govern both wing pivots.

The [eight projected checks](../src/references/gunship.js) include the
actual extent of both glass shells. The open camera fit uses 18 landmarks
on a 1920 × 1080 image, with a root mean square residual of 31 pixels per
coordinate. The tolerances allow for perspective and differences between
the builds. Joint locations have separate checks in
[gunship.test.js](../test/gunship.test.js).

## Side-by-side comparison

Each comparison used the same camera for the reference and both builds,
without recentering individual parts. The table gives the intersection of
the two silhouette masks divided by their union. Glass counts as solid.
These values describe outline agreement only.

| View | Before | Revised |
| --- | ---: | ---: |
| Front and rear | 40.6% | 93.3% |
| Side | 67.3% | 92.3% |
| Plan and underside | 57.5% | 96.7% |
| Front three-quarter | 57.5% | 96.6% |
| High three-quarter | 57.5% | 97.7% |
| Rear oblique | 64.1% | 96.9% |
| Low front | 66.7% | 95.7% |

The orthographic views span 18.80 m and aim 3.20 m above the root. The
perspective views span 19.80 m at the target. The front three-quarter
camera is 30.50 m away at −34° azimuth and +18° elevation, aiming 3.10 m
above the root. The shorter deck, lower glass, straighter leading edges
and forward wing turrets account for the largest changes.

The open side view reaches 89.7% overlap and the open three-quarter view
95.9%. The reference omits the forward leaf. The moving leaves in the
rig stack aft, so the width of the visible opening differs. The aft ramp
also needs a raised deck and sill for floor contact.

## Placement and operation

Coordinates are meters from the exported origin, with +Y up, +Z forward
and +X to the aircraft's left. The revised envelope runs from −7.93 to
+8.29 along Z and reaches 5.97 in Y. The survey gives −7.91 to +8.29 and
5.99 respectively. The muzzle lips and aft gun set the endpoints.

| Station | X | Y | Z |
| --- | ---: | ---: | ---: |
| Wing turret | ±7.135 | 2.115 | −1.66 |
| Side turret | ±3.14 | 1.03 | 3.24 |
| Chin pivot | ±0.68 | 0.67 | 6.32 |
| Launcher muzzle | ±1.38 | 5.46 | 3.00 |
| Pilot well | 0 | 2.84 | 5.70 |
| Gunner well | 0 | 3.62 | 3.64 |
| Ramp hinge | 0 | 0.55 | −3.32 |

The deck is at Y 0.60. Passenger files at X ±0.72 can run from Z −2.70
to +1.70. The open exit check spans Z −0.85 to +2.00. Tests sample mesh
vertices against the standing and exit envelopes. They do not cover a
swept collision test with moving passengers, weapons or equipment.
See [rigging](rigging.md#republic-gunship) for door travel, ramp contact
and export settings.

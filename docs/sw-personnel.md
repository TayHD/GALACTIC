# Phase I and two service rifles

Follow-up to [the helmet review](sw-helmets.md). The comparison uses the
existing line `p1` and standard `b1` builds. I inspected the supplied studies
and the credited game models below. Only original procedural geometry is
included here. I used orthographic views for the supplied models and a
3° studio camera for the paired captures, with the carrier's transform
removed. Pixel landmarks have about two pixels of uncertainty at each end.

## Phase I

The three supplied variants count as one head. Two have identical vertex
positions and the third has the same proportions to four decimal places.
For this check H runs from the base of the shell to the crest, including
the fin and excluding the neck of the suit.

| Measure as % H | Guide | Before | Revised |
|---|---:|---:|---:|
| Overall width | 73.12 | 76.28 | 72.63 |
| Rear grille height | 23–24 | 17.43 | 23.91 |
| Overall depth | 82.29 | 93.00 | 93.00 |

[Björn Arvidsson, sheet 11](https://www.artstation.com/artwork/J1x9Z)
shows the short round ear cap, the step behind the temple and the triangular
folds beside the grille. In a 540 px high copy the rear vent occupies about
55 px of the 240 px helmet. [Sparrow, sheet 1](https://www.artstation.com/artwork/B38nzl)
confirms a crest overhanging the back and a narrow dark channel between
the white returns. [Etienne Beschet, first airborne figure](https://www.artstation.com/artwork/WOJ0Q)
provides an oblique check on the cheek and fin, with limited rear detail.
The revised ear follows the taper of the skirt. The raised gasket stops
behind the temples. The grille has individual flutes.

The depth discrepancy remains. Moving the chin back or shortening the fin
would change the owner's preferred profile. I retained the existing visor,
cheeks, fin, jaw and optics attachment. The ARC casting, acoustic hood
and smooth flight shells keep their own ear and rear treatments. The
standard shell also sits under the gunner's fittings. The revised `p1`
model kept 89 joints and all 25,272 visible source vertices of the head
had unit weight on the head bone.

## Rifles

Use a broadside view with the muzzle to the right. L runs along local +X
from the rearmost cap or butt to the foremost part including the sight.
Distances below are percentages of L. I measured the guards and openings
with profile rays spaced a quarter of a sculpting unit apart.

| Measure | Guide | Before | Revised |
|---|---:|---:|---:|
| DC-15A side housing width | 6.9 ± 0.5 | 12.28 | 7.12 |
| DC-15A guard below bore at 32% L | 5.7 ± 0.5 | 7.65 | 5.91 |
| E-5 clearance above receiver at 44.5% L | 2.1 ± 0.6 | <0.2 | 1.78 |
| E-5 bottom of bow below bore at 45.5% L | 25–26 | 24.34 | 25.48 |

On the supplied DC-15A broadside at 950 px, the housing occupies about
59 of 862 px, and the guard reaches about 49 px below the barrel axis.
[Kuba Mazur, last view](https://www.artstation.com/artwork/mDN48E)
also shows a short window, swept heel and continuous lower rail with a
small downward catch. [Peter Francis Howell, angled assembly views](https://www.artstation.com/artwork/mAwo6d)
shows the taper into the butt, open front sight and the two drums under the
action. I kept the original parked optic and bore. The raked grip and
shallow guard bring overall height from 18.56 to 19.03% L, within the
existing 18.5 ± 1.5% envelope. The supplied study measures 18.45% L
including its small sight elements.

On [Nicholas Hunter's E-5 elevation](https://www.artstation.com/artwork/mzgPAZ)
at 790 px, mirrored for comparison, the exposed strip between tube and
action is about 16 of 769 px. The lower guard sits about 196 px below
the bore. The supplied variant has a similar rounded grip with a longer
heel and a separate return lever below the rear cylinder.
[Ghyslain Lespece, sheet 8](https://www.artstation.com/artwork/lxWVDV)
shows the openings and the step in the lower rail.
[Jorge Barros, sheets 1 and 3](https://www.artstation.com/artwork/J9QyR)
shows the claw positions. I used Hunter's short receiver underside and
kept the articulated claw clear of the cell latch. The heavy E-5C retains
its original grip, bridge and housing.

## Integration

The unscaled DC-15A grip stays at (-22, -41, 0). The E-5 grips stay at
(-3, -72, 0) and (153, -21, 0). Both muzzle positions, the right-hand
export origins and the +X barrel axes remain unchanged. The DC-15A butt
endpoint moved by less than 0.002 sculpting units. The standalone files
still require their existing export scales. Use the normal model build to
refresh the field meshes. No hand target or animation retuning is implied.

I checked the studio's front, profile, rear and oblique helmet views,
both broadside and both oblique weapon views, clean and full wear, and
the default hand poses on both carriers. These pose checks do not cover
every finger contact during dynamic reloads. Run
`node test/sw-personnel.test.js` for the focused geometry checks.

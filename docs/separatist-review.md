# Separatist vehicle review

Faults found by orbiting three independent public models beside the current
build, largest first. Rigs, joint names, scale and the measured ratios stay as
they were. Each vehicle was also reduced to three triangle levels to see which
shapes survive at the play camera.

## MTT

Studies: `mttFlanks`, `mttSeal`, `mttCrown`, with `mttBays` for the ratios.

1. **Drive armor was a flush slab.** It is now a stepped wedge standing off a
   narrower spine, with a broad shelf that folds into the long bow facet.
2. **Straight lower edge.** The keel steps up ahead of the stern. Slatted lift
   bays are let into a heavy rail along it.
3. **Vents were thin stripes.** Two long slots per bay sit behind a sill, a
   center rail and an overhanging eave. The roof gains a dorsal radiator.
4. **Drive bay was shallow and dark.** The casing is bare metal in front of a
   deep black recess, and radiator fins close the front of the wedge.
5. **One height and one tone.** Hull courses overlap at three heights, with
   darker lower courses. The paint is less metallic, so it no longer reads as
   polished copper.
6. **Smooth crown and door.** Added a brow over the viewport, stepped flank
   plates and a thick keystone panel and rim on the upper door.

Second pass, after review against sand at the play camera:

7. **Paint sank into the ground.** The hull is a deep brown-red again, with
   near-black lower courses.
8. **Front third was smooth.** The door has a heavy rim, dogs and thick plates,
   and sits in a raised collar behind a dark channel. Vented guards cover the
   shoulders. Each sponson has staggered staves, dorsal guards and a forged
   gun collar.

Detail pass, beside the LAAT at the same distance. The wedge, belt, roof, bridge
and hatch were large blank plates. `src/vehicles/mttDetail.js` dresses each
plate by its real size with hatches, vents, a second armor layer, fasteners,
stencils and worn edges, and adds rails, conduits and drive lines. Fasteners are
about four times over size, or they would not show on a 36 m vehicle.
`detail:'light'` is the build for middle and far levels. The outline is the same
in both.

Open: the crown and door plates are read from oblique views and are not
measured. The far level still loses the small gills and side intakes.

### Wide hull: outline against the studies

Opened again: the preview renders of `mttFlanks`, `mttSeal` and `mttCrown`.

- **Corrected.** The keel rises before the stern. The door carries its wedge. The
  flank has its two windows, banks of openings and ladder of slots, and the
  first plate of the wing is one light diagonal. Hatches and pipe bays that no
  study shows are gone from the flanks.
- **Corrected later.** The bridge is a smooth hood in front of a flat sided block
  that falls straight to the roof. The rear cover lies nearly flush. The skirt
  wears the hull paint. The red brown follows the film.
- **Still different.** The hull is 13.1 m high at 35.9 m long, like the studies,
  where the Databank gives 10.5 m. The game's boxes are fitted to this height.
- **Not checked.** No study in reach shows the vehicle from straight above, from
  behind or level from the front. The roof fittings are provisional.

## AAT

Studies: `aatCourses`, `aatShells`, `aatClay`, with `aatPair` for the ratios.
The DDT shares this hull and gains the same armor in its own colors.

1. **Skirt was one blank sheet.** Thick radial plates now cover the deck, with
   wide joints, a raised center plate and a dark lip course.
2. **Shell ports looked unused.** Each mouth has a shell nose over a black
   backing, which also keeps it dark at a distance.
3. **Casemate was a smooth egg.** Two courses of applied cheek plate, a sill, a
   louvre bank and split roof armor give it edges.
4. **Turret was a bun.** Armor hangs in two courses around a waist groove, and
   a slab shroud with a cooling slot covers the breech.
5. **Engine deck had no structure.** Two armor courses meet at a dark gap.
6. **Glossy cream finish.** Matte field paint with a darker second tone.

Second pass: the same tan livery, taken deeper, over near-black undersides,
keel rail and seams, so shape and shadow separate it from sand.

Third pass, after a look in the game: alternating dark plates made the skirt
read as a wheel. All plates now share one tan within a tenth in value. Dark is
kept for seams, ports, undersides and vents. Scorch marks were
removed: on the deck they read as dark triangular holes.

Detail pass, beside the LAAT at the same distance. The deck, casemate and turret
had one layer of plain plates. `src/vehicles/aatDetail.js` adds hatches, framed
vents, a second armor layer, fasteners, grab rails, lifting eyes, conduits,
smoke launchers, gun clamps, stencils and chipped edges. Frames and fasteners
use hull paint. Dark frames made the skirt read as a wheel again.

`detail:'light'` is the build without these fittings, for middle and far levels.
Simplified from the full build, each vent and hatch becomes a dark hole.

Open: the plate divisions follow perspective views and are not measured.

### Low hull: outline against the studies

Opened again: the preview renders of `aatClay`, `aatCourses` and `aatShells`.

- **Corrected.** The nose is a steep slope to a large dome instead of a round
  balloon. A straight pale brace with an arrowhead foot stands clear of it. The
  hull is taller and the gun line rises by 0.40 m, toward the 42.8 % of the hull
  length that `aatPair` gives. A dark ring closes the gap below the turret. The
  arms are thicker and sit higher.
- **Still different.** The turret stands on the tail. The studies let it sit
  deeper behind the hood, which the free full turn of the gun does not allow.

## HMP

Study opened for this pass: `hmpFront`. The other listed studies are on
ArtStation and Steam, which refused automated reads. Their recorded notes were
used, not a fresh look, so this vehicle is **provisional** on evidence.

1. **Deck was a flat graphic.** Three overlapping armor courses step down to an
   open pipe channel, with a separate lip and bolted segments around the rim.
2. **Gun balls were plain spheres.** Each has three thick shell plates with a
   dark joint between them.
3. **Neck and shields were blank.** Armor flitches cover the longerons. The
   shields have stiffeners, a slatted vent and a wear shoe.
4. **Exhaust was a yellow strip.** Burners now sit in a hooded bank with jambs.
5. **Showroom finish.** Two duller whites and a darker blue.

At the far level the first build grew a large spike below the hull. It no
longer does. The deck still breaks up at 3,400 triangles.

Detail pass, beside the LAAT at the same distance. The disc had three plain
courses. `src/vehicles/hmpDetail.js` adds hatches, framed vents, a second armor
layer, fasteners, junction boxes in the rim channel, rotor hub fittings, belly
plates, hoses, an ammunition belt and chipped edges. Doors have gray joints,
because black ones on white read as windows.

`detail:'light'` is the build for middle and far levels. The blue plates of the
rotor ring stand higher there, so that the ring below no longer tears through.
The far level still loses parts of its white plates.

### Smooth hull: outline against the study

Only the front render of `hmpFront` could be opened again, so the hull stays
**provisional**. Dish, nose, cheek balls, drooping shields and chin prongs agree
from that angle. Ours is flatter near the rim, its fan collar is level where the
study sinks it into a bowl, and the study's dish shows no joints from there.

Second pass: the cheeks now carry dark slots over one long red slit, upright
ribs fill the opening on both sides of the nose, and a red receiver sits between
the barrels of each cheek ball. The study shows the slit, slots and ribs. The
red receivers follow the Clone Wars picture of the Databank.


## Vulture droid

Studies: `vultureWing`, `vultureSpar`, `vultureStand`. The first pass kept a
wrong layout: four single vanes gripped at mid-length by bare links around a
round body. The model was rebuilt from measured views.

1. **Blades are stacked pairs.** Two hollow blades per side share one block with
   two short cannons. They open to the front like jaws.
2. **Body is a thin wing.** The broad leading edge droops to both hips, where a
   pointed fin hides the joint. Two slim guns lie flat on top.
3. **Head is a long egg**, narrow in front, over the rear edge of the wing. Each
   eye is one long slit. A short sloped arm of two struts lifts it for the walk.
4. **Feet are the bare spars.** Long flat dark steel spikes with a square
   actuator at the root.
5. **Paint is one weathered finish.** Cool grey with hard-edged fields of faded
   blue and near black, and nearly white zigzag strokes on each blade and on the
   wing. The source colors lean to blue on purpose: a low orange sun takes that
   away, and a neutral grey turned to khaki there. Soot lies at the drives and
   guns, bare metal on the edges of the spikes.
6. **Walking legs cross at the hip.** The upper blade runs outboard of the lower
   one and becomes the front leg. The feet stand 3.0 m apart along the body
   and lean outward, the front pair more than the rear pair.
7. **Three stances, one set of parts.** See `docs/rigging.md`.

| Ratio | Model | Study | Source |
| --- | ---: | ---: | --- |
| Body width / standing height | 46.7 | 43.4 | Boitte, front |
| Body center above ground | 59.3 | 57.4 | Boitte, front |
| Head width / body width | 37.9 | 38.4 | Boitte, front |
| Head center above body center | 19.3 | 17.4 | Boitte, front |
| Bare spar tip | 12.1 | 9.9 | Boitte, front |
| Painted blade / blade length | 89.0 | 89.1 | A308 Digital |
| Blade depth / blade length | 14.4 | 17.3 | A308 Digital |
| Root block / blade length | 16.5 | 18.5 | A308 Digital |
| Head length / blade length | 24.7 | 22.2 | A308 Digital |

Surface pass. The outside of the blades, the top of the wing and the head are now
one smooth sheet each, cut by `src/machines/splinter.js`. Patches, strokes, seams,
chips and rust are flush outlines in that sheet, and slots and ports are recesses.
Nothing stands proud except the low collar hoops. The light build uses the same
patches without the small marks, so the scheme also reads from far away. The
machinery stays inside the hollow of each blade and under the wing. The joints
did not change.

Open: the crossed legs, open jaws, wing thickness, neck and paint layout follow art direction,
not a measured study. DrEgguin's blades run parallel with a gap of 62 % of the
blade depth, and Boitte's legs meet near the top with the feet closer together
(27 % of the height along the body, 50 % across it). Boitte's head hangs nose
down, while ours is held almost level. A308 Digital has a narrower head (27 % of body width). The collar
rings stand at 22 % of the blade, between two studies (18 % and 25 %).

Later pass, against the renders of `vultureWing`, `vultureSpar` and
`vultureStand`: the weapon spars are bare metal instead of hull blue, the eyes
are two parallel slits, and the gun tubes on the body are shorter and bare. Each
wing wears one row of pale triangles. The head stays one long capsule, as on all three studies.

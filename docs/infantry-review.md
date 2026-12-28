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
starting commit in every figure. So do the sole outlines about the ankle
joint, because the game plants feet from fixed sizes. In metres, toe, heel
and ankle height: clone 0.189, 0.074, 0.082; B1 0.223, 0.079, 0.108; B2 0.235,
0.081, 0.105.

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
| 8 | Hand plate was a small tile | Curved shield over the back of the hand |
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
clearance. The hand shield is shorter than the studies, where it laps the
wrist, because it would pass through the forearm cuff.

### Boots and hands

These show when a casualty lies down or a medic kneels, so the soles count.

| # | Fault | Change |
| ---: | --- | --- |
| 1 | Boot was a bulky trainer with a tall toe | Low sloping toe, slimmer heel and ankle, seams read from the casting |
| 2 | Tread bars stuck out past a flat sole | Forefoot pad and separate heel block, lugs kept inside the outline |
| 3 | Pale patches broke through the heel | One raised heel counter |
| 4 | Fingers were plain tubes | Flat backs, soft pads, joint covers and a thumb heel on the palm |
| 5 | Hand shield folded into sharp corners | Evenly curved shell that ends at the cuff |

## B1 battle droid and E-5

Studies: `b1Rigged`, `b1Aged`, `b1Aim`. Blaster: `e5Slots`, `e5Works`,
`e5Cast`.

| # | Fault | Change |
| ---: | --- | --- |
| 1 | Shin was an even column in front view | Creased leaf-shaped casting, widest below the knee, slim at the ankle |
| 2 | Thigh was a thin tube with small steps | Deep faceted housing that steps down to a fork, with an inset vent |
| 3 | Foot was an extruded side profile, square from the front | Narrow heel, high instep, wide low toe, split sole and fanned seams |
| 4 | Receiver was a pointed slab in profile | Capsule profile with rounded ends, two raised tanks, side slots, latch and carry handle |
| 5 | Pelvis was only a drum | Angular plate that drops between the legs |
| 6 | Waist yoke was made of square bars | Curved pipes with end sleeves |
| 7 | Arm plates were flat rectangular stock | Tapered upper plates and waisted forearm links |
| 8 | E-5 had no cell on the left of its receiver | Projecting cell housing |

As % of sole-to-crown height. Study values are read from turned views and
carry about ±0.7.

| Section | Studies | Before | Now |
| --- | ---: | ---: | ---: |
| Thigh, widest | 5–6.7 | 4.3 | 5.4 |
| Thigh, deepest | 7–8 | 6.1 | 7.6 |
| Calf, widest | 4.8 | 3.6 | 4.8 |
| Ankle, width | 2.4 | 2.5 | 2.0 |

The claws, first left as square bars, now use tapered links on turned pins.
The BX and the electrostaff share them.

Still open: the chest keeps its measured
section and looks narrower than `b1Rigged`. The head is unchanged.

## B2 super battle droid

The [later rebuild](sw-droids.md#b2-rebuild) replaces the shells described here.

Studies: `b2Scort`, `b2Smooth`, `b2Polished`. The chest, hood, back plates
and the small red lamp were already close and are unchanged. No shield or
extra light was added.

| # | Fault | Change |
| ---: | --- | --- |
| 1 | Forearm was thin for the chest it hangs from | Sleeve widest just below the elbow, extra depth under the bore, raised outer rib |
| 2 | Gun hand was a small square block | Palm with heel and stepped guard, tapered finger links around the original joints, heavier thumb |
| 3 | Upper arm thinned to loose rods above the elbow | Deep casting along the full link with an actuator set in an open outer channel |
| 4 | Elbow and knee were blank drums | Proud rim, sunken face and hub on both sides |
| 5 | Shoulder shield was small | Larger, thicker shell with a bigger bearing |
| 6 | Shin pinched in to a rod | Fuller lower shin and wider clevis bars |

As % of standing height:

| Section | Studies | Before | Now |
| --- | ---: | ---: | ---: |
| Forearm, widest | 9–12 | 7.4 | 10.3 |
| Upper arm depth near the elbow | 9–12 | 5.0 | 7.4 |
| Palm, width | 7–9 | 6.2 | 8.3 |

The wrist blaster keeps its seat, bore and muzzle. The bind pose is 26 mm
wider on the gun side. The game's hit radius does not come from this mesh.

Still open: the upper arm stays slimmer than `b2Polished` to clear the chest
yoke. The rebuild settles
the shoulder shield and the thigh.

## Droideka

Studies: `ddkSphere`, `ddkClay`, `ddkCopper`.

| # | Fault | Change |
| ---: | --- | --- |
| 1 | Legs met the sphere as bare pipes | Bolted flange, gaiter and yoke seated in the sphere, larger hip bearing with an open face |
| 2 | Shell hung on long crossed bars with no footing | Lowest bars removed. Two arms and two rams end on shoes inside the arch |
| 3 | Spine read as a ladder of bright boxes | Overlapping plates that taper toward the cradle, front and back |
| 4 | Shoulder beams were constant boxes | Deep at the center block, tapering to the shoulder, with a recessed rod |
| 5 | Leg arch had hard kinks | Smooth arch, deep at the hip and slim at the ankle |
| 6 | Arm shields were thick and shaded in broken triangles | Thin curved shells |
| 7 | Deflector arrays were thick blocks with exposed rear ribs | Thin plates on one bent stay |

The tripod and wheel forms use the same parts. The rear stays keep the names
and direction that the game uses to retract them.

Still open: the array holes are dark insets, not through-holes. The head,
cannons and shell plates are unchanged. The sphere stays at its measured size.

## Detail pass against the LAAT/i

The gunship sets the bar for construction. Compare in the game's own bake and
finish, at 1 m of view height, next to a 2.4 m crop of its side.

### Clone and squad leader

| What the gunship has | What the clone lacked | Change |
| --- | --- | --- |
| Raised plates with an upright step | One smooth shell per limb | Laid-on guards at shoulder, bicep, forearm, flank, lumbar, thigh, shin and nape |
| Recessed joints | Pale lines that belonged to no plate | Every joint is marked as relief, so the bake shades a groove |
| Bolts at plate corners | None | Fasteners on every guard and both hems |
| Latches and hinges | Halves met with no fixing | Over-center latches on flank, bicep, forearm, thigh and greave |
| Fitted equipment | Plain belt boxes | Flaps, turn studs, gussets, bound web belt, knurled detonator with straps, pack ribs and lifting bar |
| Tone changes from panel to panel | One tone | Separate plates take their own tone in the bake |

`plates.js` holds the parts: `raised`, `groove`, `studs` and `latch` sit on any
form or finished loft. Grooves and fasteners exist in the near version only.
The source mesh grew from 183k to 227k triangles. The reduced versions stay
within the same limits, at 67.2k, 14.8k and 3.8k.

Phase I armor is smoother than this in all three clone studies. The guards,
latches and fasteners are our design for the game, not evidence of the kit.
No unit markings were added: the armor stays plain white, as this repository
asks.

### DC-15A

Already the closest to the gunship. Added: joints and pins in the receiver
side plates, a data plate, selector, charging handle, clamp lugs, a feed line
from the power pack, focus grips on the optic, vent slots between the barrel
vanes, a sling ring and a ribbed recoil pad. Source 36k to 48k triangles,
bake 14.2k, 2.7k and 0.8k as before. Grip, support and muzzle are unchanged.

### B1

| What the gunship has | What the B1 lacked | Change |
| --- | --- | --- |
| Plates over a structure | Bare castings | Guards on thigh and shin quarters, flank plates with louvers, pack hatches |
| Recessed joints | A few hairlines | Bands around every link and drum, closing joints behind thigh and calf, split crown |
| Fasteners | None | Bolt circles on shoulder, hip, knee and ankle, screws on every plate |
| Lines and hoses | None on the limbs | Leads behind the knee, along the forearm and from the pack to the chest |
| Latches | None | Thigh, calf, chest flank and pack lid |

Four dark bars that stood off each thigh are gone. Source 117k to 147k
triangles, bake 46.5k, 11.9k and 3.8k as before.

### Droideka

| What the gunship has | What the droideka lacked | Change |
| --- | --- | --- |
| Riveted plate courses | One smooth shell | Six raised plates outboard of the crown, a crown joint, rivets down every tine, ribs inside the arch |
| Panel joints | One seam on the sphere | Lines of latitude and closing segments, four hatches, a round lip where the neck seats |
| Fitted equipment | A plain center block | Split covers, louvers, side plates and cable ports |
| Fasteners | None | Screws on beams, link arms, forearms, shields, arrays, brow and ankle collars, bolt circles on hip and knee |
| Lines and hoses | Two main hoses | Leads on beams, arms, thighs, ankles, cradle and neck |

Raised plates stay off the center line, which touches the ground in wheel
form. The pins that carry the shell sit deeper, so they no longer show through
it. Joints, fold data and overall size are unchanged.

## Squad kits

Six roles share one plain white trooper. The play camera sees him from 26 to
36 m at 45°, where he is about 60 to 100 pixels tall, so each load is built
as an outline first. `src/model/kitPacks.js` holds the loads and
`detachedPack` in `src/rig/index.js` exports one on its own: origin at the
`spine_05` joint in the bind pose, meters, +Y up, +Z forward.

| Kit | In the hands | On the back | Outline from above |
| --- | --- | --- | --- |
| Heavy, `kitHeavy` | Z-6 | Two round magazines, feed housing, parked feed | Two pale discs outside the shoulders |
| Anti-armor, `kitArmor` | DC-15S or RPS-6 | Slung RPS-6, three rockets | A dark bar from right hip to left shoulder, a fan at the right |
| Medic, `kitMedic` | DC-15S | Rolled stretcher, two bacta cylinders, case, injectors, smoke | A pale bar wider than the shoulders, two lit columns |
| Officer, `kitOfficer` | DC-15S, DC-17 pair or optics | Field radio, ring antenna, short whip, folded beacon | A ring beside the helmet over a dark kama |
| Rifleman, `kitRifle` | DC-15A | Two square ammunition packs, ground sheet | A small square inside the shoulders, the long rifle |
| Engineer, `kitEngineer` | DC-15S | Lamp arm, two charges, tool chest, gas bottle, cutter | An arm over the left shoulder, square left, round right |

The launcher is its own weapon. `detachedPack(...).slung` gives the position
and rotation of the detached RPS-6 on the empty cradle, so a game can move it
from the back to the hands, and `slung.cabin` holds it upright for a ride.
`detachedItem` exports the cutter, charge, injector, slicer, smoke, EMP,
thermal detonator, optics, ammunition pack and standing beacon on their own.
A rocket and a cell magazine are there for the reloading hand. The officer
alone wears a white pauldron and a plain cloth kama, so he needs a trooper
mesh of his own. `detachedWeapon(config,'spin')` gives the turning barrels of
the Z-6. His open holsters
hang on the thighs outside the kama and belong to that mesh. The option
`sidearms:'drawn'` leaves them empty, and `antenna:'folded'` lays the ring of
his pack flat over the radio for a cabin seat and the jump out.

`node tools/kit-row.mjs out.png` draws all six in a row from three sides at
both distances, in the viewer's light. `detachedWeapon(...).hold` gives the support point, shoulder rest
and muzzle of each weapon. All loads bolt to the vented backplate that every
trooper wears and leave room for the helmet to turn.

Studies: a trooper with a slanted launcher (`rocketCarry`), a game rocket
trooper with a square pack (`rocketSoldier`), three field packs
(`fieldGroup`), a round pack with low feeds (`drumFeed`), a pack with a roll
(`packRoll`), a lit cylinder (`chargeCan`) and two cutters, next to the
weapon studies. None shows a Phase I trooper with these exact loads. The
magazines, cradle, rockets, lamp arm and charges are our design and stay **provisional**.

Checked on the game's skeleton through idle, aim, fire, run, turn and both
reloads: every load clears the upper arms by at least 18 mm and the helmet by
at least 89 mm. The raised ring grazes the
door frame on the jump out. The folded one clears it. In the gunship cabin the packs clear the hull. The slung
launcher meets the side wall, so it takes `slung.cabin` there. Two men with
magazines or tools in neighboring places brush arms by up to 21 mm.

The kama was posed with the game's jog, sprint, crouch, drag, revive and downed
clips. Its back stands 28 units further off the seat plates, which used to come
through in a long stride, and it swings with both thighs.

`riggedSubject(configuration('kitMedic'))` holds the body and the load in one
skinned mesh, bound to the same skeleton. Away from the camera a game can draw
that single mesh and keep the detached load for the near view and for swaps.

Open: the feed parks on the frame and does not reach the Z-6. With the rifle
pose the support palm floats 19 mm under the DC-15S. The Z-6 needs an overhand
grip and the RPS-6 a shoulder pose of its own.

## Hangar deck crew

Two clones who service gunships, on the plain Phase I body. The armor stays
white and unmarked, and everything they wear is an option on that body, so
skeleton, hands and proportions are those of `p1`.

| Preset | Worn | In the hands |
| --- | --- | --- |
| Mechanic, `deckMechanic` | Plain grey vest with two pockets, belt with an open tool pouch and a case, headset, work gloves | Empty, or the tool case |
| Marshaller, `deckMarshal` | The same vest with pale light tape, belt with one case, headset, work gloves | Two amber signal wands, extra `wands` |

`src/model/deckCrew.js` builds the vest, belt, headset, gloves, wand and case.
The vest hangs from the chest joint and eases to the lower spine at its hem.
The belt follows the pelvis and its pouches the thighs. The headset turns with
the head.

`detachedItem('wand')` has the grip at the origin and the lamp along +Y, like
the other hand tools. `detachedItem('toolCase')` hangs from the origin with its
0.55 m length along Z.

The clothes are **provisional**. Three work vests, two tool belts, a pair of
headphones, a marshalling wand and three tool cases were compared, but no game
model of a clone ground crew was found.

Checked on the game's skeleton at rest, crouched and in its walk clip, with the
arms set by hand to work a panel, wave both wands and carry the case, because
the game has no clips for these. The vest follows the chest and nothing cuts
through its back or sides. In a forward lean its front hem slips behind the
belt cases of the armor. The pouches follow the pelvis, with a quarter of the
thigh, and stay on the belt in a stride.

### At ease

`src/rig/stance.js` holds a standing pose without a rifle: feet together,
weight on his left leg, arms loose outside the vest and pouches. It is plain
data. Every joint has its turn away from the bind pose in the frame of the
whole man, so it fits any skeleton with these joint places and names, whatever
its axes. `layStance` in `src/rig/pose.js` shows how to lay it, and
`mirrored(stance)` puts the weight on the other leg. The viewer's pose list has
it as At ease.

It is one still pose. A game adds breathing, looks and the change of leg.
Blend from one leg to the other over a second or more with a small step, since
both feet are in other places. `node tools/stance.mjs` writes the file again.

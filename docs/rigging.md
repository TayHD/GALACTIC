# Skeletal exports

The **Rig** menu generates a separate bind mesh and a joint overlay. Each check
pose deforms that mesh with the exported weights and inverse bind matrices.
The **Rigged mesh** download always uses the bind pose. **Static model** keeps
the displayed equipment selection. A snapshot records the current view.
Check poses contain no animation clips.

## Static FBX for level placement

Choose **Static model** and pass its GLB to Blender 4.3 or later.
For an opaque prop such as a crate, use the following command.

```sh
blender --background --factory-startup --python-exit-code 1 \
  --python tools/ue_fbx.py -- --static --output Export --check path/to/crate.glb
```

This produces one static mesh in centimeters. Each input file keeps its
own placement origin. Surfaces with the same baked shader share a material
slot. Distinct emissive colors keep separate slots. The Blender check
reimports the file, checks the bounds and origin, counts triangles per
material and compares the embedded maps. Check tangents, normal convention,
collision and material connections in the target engine.

The static path expects the viewer's three-map opaque atlas. Transparent
deflectors need the GLB. For a movable lid, joint or mechanism, export
**Rigged mesh** and omit `--static`.

## Republic humanoids

The 89-joint profile targets UE5 Mannequin Simple. It includes five spine
links, two neck links, fingers with metacarpals, arm and leg twists, foot and
hand IK chains, the hand goal for the weapon, interaction and center of mass.
It omits the additional corrective joints on the full Manny mesh. Rigid plate
weights follow their carrier. Soft seals, sleeves and cloth have up to four
influences. Export the handheld model separately, with the grip at the
origin and the bore along local +X. Use one instance per hand for pistols.

1. In **Export**, choose **Rigged mesh**. Use the binary glTF for inspection in
   a DCC or convert to centimeter FBX with Blender 4.3 or later. For example,
   from the source directory run
   `blender --background --factory-startup --python-exit-code 1 --python tools/ue_fbx.py -- --output Export --check path/to/rigged.glb`.
   Multiple GLBs may follow the flags. The check reimports each FBX, tests
   every joint parent and bind transform, checks bounds and face count,
   rejects missing, unknown or unnormalized influences and compares each
   embedded surface map with the bytes connected before FBX export.
2. In Unreal, import the FBX as a skeletal mesh at scale 1. Use the project's
   matching UE5 Mannequin skeleton. Keep scene unit conversion on, leave
   force front X off and leave **Update Skeleton Reference Pose** off.
   Inspect the root, head height, wrist axes, feet, and finger curls first.
   If the importer requests changing the existing hierarchy, cancel and
   import as a separate skeleton. Use IK Rig and IK Retargeter for a pack
   with a different hierarchy, proportions, or rest pose.
3. Check a crouch, overhead reach, jog, two-handed grip and foot placement
   with the intended pack. Reposition the weapon socket and solve the off
   hand with IK. A matching skeleton alone cannot determine those offsets,
   accessory clearance, or the physics of soft equipment.

## Republic gunship

Select **LAAT/i** and use **Rig → Boarding** or **Flight** to check the
mechanical pivots. Export **Rigged mesh** and use the same Blender command
as above. In Unreal, import the vehicle as a separate skeleton. The two
small seated pilots are rigid cockpit details. For individually animated
crew choose empty seats and attach your separate rigged pilot models.

- The loaded four-turret build has 31 joints. Omitting the side turrets
  removes four joints, and empty hardpoints omit eight store joints.
- The root stays at the origin. `airframe` carries the fixed hull, the
  four door leaves, both hoods, the aft ramp and the moving gun stations.
  Yaw and pitch share a pivot. The gun geometry follows the pitch child.
- The current gear selection is the rest state. For a closed rest pose
  select **Closed** and **Raised** before exporting. To open from that
  state, move each forward leaf 25 cm outboard before sliding it 356 cm
  aft, then move the inner leaf 61 cm aft. The ramp pivots at the sill.
- The LAAT/i uses a centimeter per design unit, an authoring assumption.
  It spans 17.24 m across the foil tips and 17.40 m including lamps.
  The exporter removes the turntable scale and lift. Joint scales stay
  at one and the ramp pivot is at glTF (0, 0.55, −3.32) m. The 3.52 m
  ramp reaches the floor at the preview height of 0.693 m above ground.
  Use this height for the root in the lower ramp configuration.
- For manual material setup, use two-sided translucent glass on
  **Quartz glass** and **Smoke glass**. Their source opacities are
  0.455 and 0.733 on the LAAT/i. The atlas stores the opaque base color separately.

## AT-TE

Export the braced **AT-TE** with an empty seat if a separate character
will operate the gun. The 41-joint walker uses its own skeleton. Keep the
root on the ground. The shell measures 13.02 m along Z before cannons
and fittings, using an estimated 8.5 mm per design unit.

- The four outer legs have separate hip, knee and ankle joints. The main
  pair turns about the drive caps. **Tripod step** lifts the left fore
  and hind feet and the right center foot while the other three stay down.
- The center jacks have a housing on the chassis and a rod on the ankle.
  Aim each piece at its opposite pivot after posing. Maintain the overlap
  between the sleeves without scaling bones.
- **Traverse** checks the driver, gun sockets and exterior side panels.
  The pivot axes start in the model frame. Turn both parts of a gun with
  its yaw parent and elevate only the pitch child. The seated gunner
  follows the yaw assembly. The hatches have exterior detail only.

## LAAT/c

The carrier has 14 joints in **Empty sling** or **Arms open**. Attaching
the uncrewed AT-TE adds its 40 non-root joints. Both machines share one
root at the walker sole height. The estimated wing span is 30 m before
navigation lights. One design unit on the aircraft is a centimeter.

Use **Carry** to test the combined lift and **Uncouple** to inspect the
separated position. These are inspection poses only. To reproduce the
release from the default configuration, keep the walker braced with its
driver centered and level. Swing the clamps about the model Z axis by
±25° until clear of the lifting seats. Then move only the airframe up.
Independent wheel, gun or leg poses change the clearance envelope.
For separate actors export the empty carrier and a separate, empty-seat
AT-TE. In glTF coordinates the walker root is 1.4485 m ahead of the
carrier root with both on the same plane. The sockets are on the centers
of the outer caps. The single pilot is optional and follows the airframe.

## ARC-170

Use its own airframe skeleton. The standard export has 23 joints.
A fitted socket adds `service_dome`. One scene unit of the source assembly
represents a centimeter before the turntable transform. The nominal wing
span is 22.5 m, with small edge trim beyond the tips. This working scale
is inferred from the model studies.

- Rotate the four foil bones about the longitudinal Z axis by 15.1°
  between folded and deployed. Port upper and starboard lower open toward
  positive rotation. The engine faces turn independently on parallel axes.
- The three `gear_*` links swing about X. From the vertical position the
  nose folds 115° aft and each main link folds 95.7° forward. Each
  `skid_*` counter-rotates 90° on its link. This parks the nose ski on
  the sloping section and the two longer skis in the belly channels.
- Hoods open sideways on their sill rails. The third station faces aft.
  Traverse and pitch are separate joints for each tail cannon. The seated
  scale figures follow the airframe. Export Empty stations to seat other
  actors in the cockpit.
- Attack and Parked exercise the skinned model. The exported rest pose
  follows the selected equipment, including the foil and gear settings.
  The canopy motion and bay mechanisms are inferred.

## V-19 Torrent

The 14-joint assembly uses the inlet axes for the two side wings. Storage
raises each wing from a 42.3° downward angle to vertical. The center fin
turns 180° about the transverse axle, passing **below** the hull while the
airframe is raised. Use the Folding pose to check the intermediate
orientation. The intake points down at the midpoint and aft at the stop.
The two tip blasters translate back along their own wing mounts.

Fold the fins before putting the three pads on the floor. The preview
includes clearance for this swing. Root elevation in flight is a scene
adjustment, excluded from the export. The 4.6 m spacing between engine
axes and the pad arrangement are working choices. The model views do
not show the retraction mechanism.

## BTL-B Y-wing

The bomber uses 14 joints with the service dome or 13 with a vacant
socket. The forward seat stays on the airframe. The aft station follows
`turret_yaw` while `turret_pitch` carries only the gun pair. The nose
blasters have separate recoil slides. To use external crew, select
**Empty stations** before export.

The two engine skids and the forward runner have independent strut
and pad joints. Rotate each pad by the negative strut angle to keep
its sole level. Gear travel checks the 45° intermediate pose. Parked
also opens the pilot hood. The channels and hinges are inferred from
external views. The working length is approximately 23.8 m including
the nose guns. Scene lift is excluded from exported positions.

## AT-RT

The walker uses 15 joints with the standard gun and 16 with the optional
pair. Both feet share a transverse axle at the top of the legs. Each side
has its own hip, hock, knee, ankle and center toe. The molded links stay
the same length as the foot moves. Aligned puts both soles on the floor.
Step up raises the left ankle by about 31 cm and tips the central claw.
Traverse advances that leg, turns the gun post and retracts the tube in
its cradle. The two tubes have separate slides on the alternative fitting.
That fitting is provisional. Its dimensions have no independent model study.

The aerial reaches 3.19 m when the rider scale is set to 1.85 m standing.
The seated rider is rigid on the chassis. Select **Empty seat** to attach
a separately animated character. The footrests sit under the boots and
the hydraulic cylinders mount behind the heels.

## TX-130 Saber

The beam variant has 11 joints. The twin mount has 12. The top assembly
rotates on `turret_yaw`, carrying the notched shield, gunner, seat and lid.
The receiver rotates on `turret_pitch`. The independent barrel slides run
along the bore of the selected mount. Each side laser sits on a horizontal
trunnion. The pose named **Traverse** gives those trunnions different
elevations and retracts the left barrel.

Select **Open hatch** for an unoccupied turret. The seated gunner is rigid
on the turntable when present. **Open hatches** tests both the hinged lid
and the rear door. The poses keep the lid up while the station is occupied.
The working scale is 8.2 m from the leading armor plate to the end of the
aft runner. Fasteners, exhaust vanes and the lowered door add to that span.
The belly, lift coils, seat supports and linkage travel are estimates.

## A6 Juggernaut

The 124-joint skeleton is the same for **turbo**, **turboDamaged** and
**turboWreck**, so a game can exchange the mesh and keep the joints. The
hull is 26.1 m long at 15 mm per design unit. Forward is +Z and the root
stays on the ground. Export with the doors closed and the guns forward.

- Stations 1 to 5 run from bow to stern on `l` and `r`. `travel` slides on
  the vertical pillar, `steer` turns about the same pillar and `spin` rolls
  the wheel about local X. Keep `travel` within 0.5 m of rest. After moving
  it, aim `ram` and `rod` at each other as in the **Drive over** check.
  Steer the front and rear pairs in opposite directions, 11° at the ends
  and 5.6° at the second and fourth stations. Rolling radius is 2.4 m.
- `main`, `fore`, `aft`, `side_l` and `side_r` each have a `yaw`, a `pitch`
  and a `muzzle`. The muzzle joint lies on the bore center and has no mesh.
  `main_recoil_l` and `main_recoil_r` slide back along the bore. The roof
  gun clears the raised mast through a full turn.
- `mast_lower` and `mast_upper` retract into the hull. `survey` turns the
  array. `pod_l` and `pod_r` slide out 1.6 m before they turn.
- `ramp` opens 108° to the ground. `door_l` and `door_r` fold down 90° to
  make a sill beside the tires. Each `ladder` turns 90° about the sill, then
  its two inner stages slide 1.85 m each.
- `crate_01` to `crate_14` mark the floor of the 0.9 m crate places in the
  hold. `seat_01` to `seat_12` are in the hold and the rest are on the troop
  deck. Seats face local +Z. `hold_exit`, `deck_exit_l` and `deck_exit_r`
  mark where troops leave. These load points have no mesh.

The interior and every mechanism are our own working design. No study opens
a door. Wreck joints describe the settled hull, so don't animate them.

## BARC speeder

The solo bike has 16 joints. Either sidecar has 21. The front scoop
and both aft ducts have axial fan controls. Each pair of deflectors
turns about its cross pins. The upper guns pitch on the cradle pivots.
All four barrels recoil along their bores. The assumed length is 5.32 m
from the curled lip to the tail, based on a 1.85 m standing rider.

The sidecar rolls on the longitudinal coupling pin. **Cannon check**
traverses the empty station and retracts the repeater in its receiver.
The seated operator and driver are rigid. The check poses leave occupied
controls in the hands. To use separate UE characters, select **Empty seat**
and **Empty sidecar**. Use the three-dimensional seat and grip locations
for your own IK goals. The gunner fit remains a provisional design.

**Service** opens the cargo cover by 76° to clear the outboard fin.
The three covered cases are fixtures on the chassis. Their individual
straps and latches have no secondary controls. The enclosed sidecar is
based on one custom exterior study. Its opening and load are estimates.

## AT-AP

The attack pod has 18 joints including the root. Both rear legs have
independent hip, knee and ankle pins. Each foot rests on the ground in
the aligned and staggered configurations. **Step up** lifts one pad
while keeping both rear soles level. The center support has four pins.
**Half fold** samples the lift before the shoe turns sole-up. **Folded**
and **Tripod** can be inspected from either starting configuration.

The axial barrel slides in a fixed socket. The lower gun has an elevation
hinge and a slide. The top gun has a turntable, trunnion and slide.
**Cannon check** exercises all three. The gunner is rigid on the turntable.
Select **Empty seat** to use a separate character. Scale assumes 11 m from
ground to the ridge of the hood. The fold path and travel are estimates.
The viewer samples static poses. The exports contain the skeleton and
skin. To key the fold in Unreal, lift before swinging back and inverting
the center pad. Direct interpolation between endpoints can cross the floor.

## Field equipment

Each prop is authored in millimeters, standing on Y = 0 and looking along
+Z. The viewer scales the preview. Exports restore the physical scale. The
body bone starts at the ground pivot so that loose props and assembled
stations can use the same mounting points. The dimensions are working
estimates. Use the reference drawer for the proportion checks.

The supply crate has seven joints. Stow either handle, lower the two front
catches and raise the lid by 103° on its rear pin. The editor also offers an
undivided liner. The four stack pads sit 701.4 mm above the floor. Use this
height for the pivot of the next closed crate in a column. Allow room for
the handle ends when lifting.

The portable cover has four joints, including independently hinged rear
feet. Each turns up by 90° about its axle, 80 mm above the floor. Allow
713 mm behind the origin for a deployed foot or 421 mm for a folded one.
There is 1.73 m of clear space between the feet. The top of the end post
is 1.04 m above the ground.

The ammunition box has ten joints with a full rack or five when empty.
Rotate the two levers forward 120° before lifting the lid by 107°. The
five inserts each have a sliding carrier. The Lift insert check raises
the center insert by 116 mm with the lid open. The hoop span is about
720 mm and the top rises 352 mm above the ground when closed.

The 1.30 m cargo tub has five joints when fitted with its two removable
trays or three without them. The lid travels 342 mm up and 763 mm back
before lowering onto the floor. The lid's closed pivot is 610 mm above
the ground. Seat the lid by reversing these steps. The trays move up
independently. To stack closed chests, use a 694 mm pitch so the eight
pads land on the two top panels clear of the red lock and fasteners.

The coolant drum has four joints. The cap lifts 165 mm before moving
to the side. The forward coupling plate can move separately, 118 mm
out along the positive Z axis. Its support rails stay attached to the
drum. Allow about 720 mm to the right of the drum's local center
(negative X) for the unseated cap.

The water cask has five joints. Each ring turns 90° from the hanging
position. Lift the stopper by 92 mm, move it across the top and lower
it onto the flat inset. The cask is 579 mm high at the rim.

The medical chest has five joints when loaded and three when empty.
Its tub spans 1 m before connectors. Raise the lid 286 mm, move it
606 mm back, then lower it 594 mm. Both 390 mm cylinders are individually
weighted. When packed they stay inside the liner as the lid moves.
When displayed on top, both follow the lid. The lift check raises
the first cylinder 240 mm from its support with the lid removed.

The blast screen is 1.77 m high. Its five joints include a rear
platform and carry bar that each fold 90° and a shutter that slides
on two guides. The shutter has three stops at 0, 137 and 323 mm above
its open position. In the open position the aperture is clear.

The 720 mm field generator is 396 mm tall below the terminal.
Both grips fold down 90°. The lead assembly adds a release at the
socket and thirteen cable joints to the four-joint base rig. To
disconnect, slide the plug 98 mm along the outlet. Adjacent cable
joints share each intermediate vertex according to distance along the
hose. The rigid connector follows the final joint. Use the Turn lead
check to inspect the last bends against the ground.

The cargo pallet has a square 1.72 m deck, 202 mm above the floor.
Allow 1.727 m overall for the side fasteners. Four recessed eyes rise
90° on separate pins. The clear fork channels run at ±378 mm along
both axes. Keep the eyes flat when stacking. The empty pallet has six
joints. Each loaded preset uses the original case or drum joints with
an instance prefix. The deck stays at full scale.

| Load | Joints | Centers in local X and Z, mm |
| --- | ---: | --- |
| Four stowed supply crates | 30 | X ±410, Z ±410 |
| Two cargo chests | 14 | X 0, Z ±388 |
| Six drums and three casks | 36 | Drums X 0 and ±538, Z −505 and 57. Casks X 0 and ±513, Z 563 |

The command table spans 2.541 m. Its four joints include the root,
stationary plinth, vertical slide and central optical head. The console
travels 286 mm between the low and standing positions. The projection
follows the optical head through a 90° turn. Export the Standby option
to omit the terrain mesh. In UE, assign emissive materials to the scan
lines, spatial grid and markers and disable their cast shadows. The
terrain is an original static relief. The viewer contains no game data.

The cable reel has four joints. The skid spans 776 mm and the fixed
spindle is 319 mm above the ground. Release the brake by moving the
shoe 28 mm outward before rotating the drum. The winding and outlet
follow the drum together. Use the empty setting to omit the winding.
The check pose shows a quarter turn. Cable payout is not simulated.

## Surface maps

Every opaque exported surface uses UV 0 and three embedded textures. The
FBX converter also puts the original image bytes under `Textures` so that
the material can be rebuilt reliably if the importer drops a connection.
On desktop the texture atlas is 4096 square. Touch devices use 2048 where
supported. A GPU's texture limit can further restrict these sizes.

| File suffix | Unreal import | Connections |
| --- | --- | --- |
| BaseColor.jpg | Color, sRGB on | RGB to Base Color |
| NormalGL.png | Normalmap, sRGB off | Tangent space RGB to Normal. For a manual Unreal import enable Flip Green Channel once to convert the glTF +Y convention to DirectX. |
| ORM.png | Masks, sRGB off | Red to Ambient Occlusion, green to Roughness, blue to Metallic |

The base color has no studio illumination. The red channel stores visibility
sampled around the assembled model in its bind pose. The normal map is
computed in the same tangent frame supplied with the GLB. Retain imported
normals and tangents where the importer supports them. Do not invert the
green channel a second time when an importer already handled that conversion.
For luminous lenses or indicators, retain the source material's emissive
factor or recreate it on that slot. Set two-sided shading on thin panels
and cloth where applicable. Ground shadows and haze belong to the scene.

### Materials in both armies

The converter gives the packed GLB images unique paths and splits the
green and blue channels into grayscale roughness and metallic PNGs for
FBX. A current export embeds four maps. Earlier two-image GLBs keep
their per-material metallic factors and have no normal texture.

Check the material connections in the target engine. FBX readers differ
in their handling of shininess and reflection slots. Connect the exported
`_Roughness` and `_Metallic` maps directly to the corresponding linear
inputs, with sRGB disabled. Use sRGB for `_BaseColor`. The `_Normal`
map retains glTF's +Y convention. In Unreal, use normal-map compression
and flip the green channel once if the importer has preserved +Y.
Inspect mirrored parts under grazing light.

### Coordinate checks

The authored subject faces glTF +Z with +Y up, anatomical left at +X. glTF
positions are in meters. FBX data is stored in centimeters with Blender +Z
up and forward −Y. The converter uses the original joint TRS matrices for
both the component and local axes and applies the change of basis before
writing bone rolls. No additional leaf joints, animation tracks, or scaling
on the armature are required.

Technical cross-checks for joint names and rest coordinates

- [UE5 Simple hierarchy](https://github.com/delebash/just-stage/blob/HEAD/docs/plans/2026-10-29-spec-evidence/ue5-mannequin-bones.json)
- [Component-space joint transforms](https://github.com/j1m5s3/FTO/blob/HEAD/Tools/Blender/data/ue5_mannequin_skeleton.json)
- [Manny landmark template](https://github.com/lila-3d/Lila/blob/HEAD/extensions/RigTemplates/resources/templates/UE5_Manny.lilarig)

Reference meshes and third-party animation data are not distributed here.
A Blender round trip checks the exchange files. Actual playback must be
verified in the target project with the intended animation pack.

## CIS destroyer droids

Use a separate skeleton for each mechanical profile. The tripod and its
shielded configuration share the same 35 joints. The 36-joint folded rig
adds a roll axis at the center of the shell. The 24-joint sniper replaces
the paired arm assemblies with a single rifle pivot. The profiles have
different rest transforms and are not Mannequin skeletons.

- **Track target** turns the eleven spine links and raises both cannons.
  Each arm has a shoulder beam, shoulder hinge, elbow and wrist. The ram
  sleeve and sliding rod use separate rigid influences. The viewer aims
  their local Y axes along the line between the two pins after posing.
  Recreate that constraint in the target DCC or Control Rig. The GLB
  carries the joints and weights, without a live constraint solver.
- **Claw lift** tests the left hip and toe hinge while the other two feet
  stay planted. **Rifle elevation** checks the sniper aperture. The
  deflector field appears in the viewport and static export only.
- **Quarter turn** and **Half turn** rotate the folded assembly around
  local X and settle the rim on the floor. The wheel and deployed presets
  have different linkage lengths. These checks do not establish a continuous
  fold, collision-free interpolation or ground contact at every angle.

The rigid casings, talons and guns each follow a single carrier. The
spine core and feed hoses blend adjacent influences. Inspect the cables
and the hidden elbow clearances when extending the pose range.

## CIS blasters

The B1 and BX can export a **Weapon only** GLB for their E-5 and E-5s.
The B1 also supports the E-5C and E-60R. The local origin is the center
of the right claw at the grip. The bore points along local +X, the sight
is on top (+Y), and the mesh uses the same meter scale as its carrier.
This file excludes both claws, the wrist equipment and any shield.
For the left support point use the difference between the left and right
anchors in [blasters.js](../src/machines/blasters.js), scaled by
`UNIT * chassisScale('b1')`. Both carriers use the same blaster
dimensions. Use `chassisScale('bx')` instead for the vibrosword.

### Published heights and equipment

The Sources panel gives the dimensions of the entire selected model
and the published size of its reference chassis. A B1 measures 1.93 m
from the sole to the top of the head casting. A receiver can extend
above that. The B2 and BX both measure 1.91 m in their standard stances.
The deployed Droideka shell spans 1.83 m vertically. The folded version
and the sniper use the same conversion. The sniper height is an estimate.
See [dimensions.js](../src/references/dimensions.js) for sources and
the nominal standing spans in sculpting coordinates.

These factors apply to exported vertices, grip centers and all local
joint offsets. Skeletons from before this scale change keep their old
offsets. Reimport related equipment with its carrier. The HMP cradles
use the same infantry scale for the stowed passengers. Changing equipment
does not change the size of the underlying chassis. The
[rocket B1 entry](https://www.starwars.com/databank/b1-series-rocket-battle-droid)
lists 1.90 m. The configurable rocket pack here retains the common B1 body.

## B1 linkage

All eight standing B1 and OOM presets share a 35-joint mechanical hierarchy.
Use a separate skeleton in Unreal. Grip positions, elbow bends and finger
rest transforms vary with the equipment. Seated crew use their vehicle
anchors and are outside this profile.

- The hip drum and keel travel together. The waist bearing carries the
  chest, receiver, stowed rifle and neck. Each leg pivots at its own hip,
  knee and pedal. The forearm’s tool follows the elbow.
- The held model is rigidly bound to `grip_r`. Its local axes are the
  equipment axes. `grip_l` follows the other wrist. Each palm has three
  fingers and an opposing digit, each with two links. The separate blaster
  file is for reuse. The rig already includes the held equipment.
- **Knee lift** keeps the right foot on the floor. **Raise weapon** solves
  both elbow positions from the same movement of the two grip frames.
  **Look left** uses the observer’s head pivot and preserves eye relief.
  **Open claw** moves the support arm and opens its finger links.
  These are individual check poses. Implement the off-hand target and
  two-link solve again in the runtime rig before using new poses.

The meter-scale bind and weight checks in Blender do not validate Unreal
playback, collision throughout a transition or animation retargeting.

## B2 super battle droids

The shoulders, ventral bellows, forearm roll axes and finger links have a
dedicated mechanical skeleton. The sensor hood, shoulder shields and
flight pack stay on the chest. The ribbed waist blends between the chest
and hip axle. Each leg has a hip, knee and ankle bearing.

| Installed manipulators | Profile | Joints |
| --- | --- | ---: |
| Both | B2 · both hands | 33 |
| Left only | B2 · left hand | 24 |
| Right only | B2 · right hand | 24 |
| Neither | B2 · gun arms | 15 |

The two 24-joint profiles have different hierarchies. Choose the correct
side when importing. The heavy cannon and launcher replace a whole hand.
Each wrist blaster stays on the rolling forearm while its palm and digits
can move below the bore. The equipment selectors are independent. Older
saved builds recover the inferred left module from their original stance,
right module and pack. Changing the stance now preserves both selections.

- **Knee lift** flexes the left leg with the right sole planted. The test
  checks clearance between the struts and housings on either side of the
  raised knee pin.
- **Track target** turns the chest, elevates the gun arms and rolls a
  lowered forearm around its local Y axis. The firing axis follows +Y.
- **Flex hands** operates the wrists and all eight links per installed
  hand. A pair of gun arms omits this check.

The landmark measurements exclude flight packs from reference
height. The compact B2-RP pack follows a provisional ImageGen sheet. The
large pack has separate studies. The three-port wrist module remains an
interpretation. Plate 28 of the Battlefront II study supports the separate
four-port version.

## BX commandos

All six combinations of the E-5, E-5s or vibrosword with or without
the guard share a 41-joint mechanical hierarchy. Import the bind pose
for the selected grip. The waist has six rigid plates over a blended
spindle. Each elbow turns about its own local X axis. To pose the arms,
roll the shoulder to set the elbow pin perpendicular to the bend plane, solve both
links and set the wrist orientation last.

- **Raise weapon** moves both claws together for a two-handed hold.
  The rifle or sword follows `grip_r`. The separate sword GLB has its
  origin on the grip with its drive rod along +X and its edge below.
- **Raise shield** moves the projector, rim, translucent field and hand
  together on `grip_l`. The weapon can move independently. Check the
  amber material's translucency and emissive input after engine import.
- **Open claw** releases the front grip. The bare left hand instead
  flexes when a blade is fitted. **Knee lift** raises the leg opposite
  the guard. These individual checks do not supply runtime IK constraints.

## IG-100 MagnaGuards

The bare and head-wrapped builds have 41 joints. The full mantle adds
four cape joints for a total of 45. The wrap follows the head. The clasp
and yoke stay with the chest. The cape blends below the yoke, including
its border threads. Use the four cape joints to adjust the drape.
No cloth solver or collision volumes ship with the mesh.

- **Knee lift** checks the ankle and toe on the lifted foot. The right
  heel and toe stay on the floor.
- **Raise staff** and **Turn to guard** solve both wrists from one shaft
  transform. The elbows turn on their local X pins. The chest turns on
  four waist bearings. The cables blend across those bearings.
- Both staff settings include the weapon on `grip_r`. **Weapon only**
  exports the same shaft without either claw. Local +X runs from the
  right hand toward the left hand. The distance between grips is about
  0.794 m on the 1.95 m chassis. Set the second target at
  `2 * spacing * UNIT * chassisScale('magna')` on that axis using
  [electrostaff.js](../src/machines/electrostaff.js).

The discharge is fixed geometry with emissive materials. Check the
emissive strengths in the target engine. Implement the two-hand reach
and check the folds at the shoulder before extending the pose range.

## HMP gunship

The HMP uses a vehicle skeleton. The root stays at the ground origin. The
airframe pivots at the center of the circular hull and includes the hover
offset. A separate impeller turns under fixed radial braces. The hardpoints,
cheek cups and outrigger pins travel with the hull.

| Fitting | Joints | Moving equipment |
| --- | ---: | --- |
| Empty pylons | 15 | Three yaw and pitch pairs, two wing hinges and two tip guns |
| Missile clusters | 29 | The same mechanisms plus seven stores under each pylon |

The center barrel and each cheek battery elevate about local X after
turning about local Y. Each outboard guard turns about its own Z pin.
Its tip gun pivots about X in that moving frame. The three equipment
checks reproduce the corresponding gun and wing settings. **Bank left**
also tests the airframe and impeller. The stores are rigid children of
the two pylons. The check poses do not release them.

The selected aim and wing settings supply the bind angles. Import a
separate skeleton when these or the fitted joint hierarchy differ.
The [Databank](https://www.starwars.com/databank/droid-gunship) gives
a 9.75 m hull diameter. The studio scales the mesh and all joint offsets
together for export, leaving unit object and bone scales. In the standard
stance the tips span 10.58 m and the level gun sets the overall length
near 12.46 m. Folding the shields out increases the width. Depressing
the gun increases the height. Both dimensions exclude the hover offset.
The Sources panel lists the actual dimensions of the selected build.

### HMP deployment racks

| Deployment | Empty pylons | Missile clusters |
| --- | ---: | ---: |
| None | 15 | 29 |
| Empty racks | 29 | 43 |
| 12 folded B1s | 41 | 55 |

The two 29-joint layouts have different hierarchies. The transport adds
two longitudinal rails and six cross pins per rail. The mounting shoes
stay with the hull. **Tilt cradles** turns all twelve seats around their
local X axes. Each passenger is rigidly attached at the hip and can be
replaced with a separate infantry asset after dismounting. The checks
cover the secured and tilted positions only.

The Databank confirms optional deployment racks. The two low views in
[Headcrab_master’s model study](https://steamcommunity.com/sharedfiles/filedetails/?id=3794206833)
show six circular plates on each tubular rail. The plates remain fixed
when the seats tilt toward the tail. This is the only direct study of
the fitting so far. The earlier ImageGen concept informed the contact pads.
Pad shape and tilt travel are provisional. The standing and folded comparison in Luis Morales’s
[B1 model](https://www.artstation.com/artwork/WXXBlD) sets the passenger
height. The pack and rifle are omitted in the cradle.

## AAT and Defoliator

Both tanks have seven joints with a sealed hatch and nine with a B1
commander. The ground origin stays on the root. The hull carries the
hover offset. Use the selected configuration as the bind pose.

- **Traverse** turns the turret about Y. **Elevate gun** turns the
  trunnion about its local X. Both tests reproduce the corresponding
  loadout setting, including its other axis. The two joints can move
  independently in an engine. The Defoliator has a different axis
  height and pitch range.
- **Side guns** turns each three-barrel group around its own X pivot
  at the end of the tapered axle. The two short hull guns stay fixed.
- **Open hatch** rotates the lid on the rear pin. With a commander
  fitted, **Commander scan** turns the head and keeps the hands on the
  rim. Keep the lid up while the seat is occupied. The commander is an
  upper-body insert with a separate head.
- **Bank right** tests both the hover clearance and parent transforms.

The [Databank AAT length](https://www.starwars.com/databank/aat) of
9.19 m runs from the access cover at the rear to the bow on the fixed
assembly. The Defoliator uses the same scale. Its provisional extended
skirt reaches behind that datum. The launcher and command platform
remain under review.

## NR-N99 Persuader

The bare chassis has 173 joints. Fitting the four riders adds one joint
at each seated hip. Both builds use the same running gear. The cabling,
fairings and sight supports stay on the frame.

- Each of the 67 center shoes and 42 shoes on each side is a rigid
  child of the frame. The preview connects neighboring shoes to draw
  three closed tracks. The exported hierarchy has no cycles.
- **Roll forward** advances the three belts by 1.20 m. **Reverse**
  uses 0.55 m in the opposite direction. The frame stays in place.
  The lower run travels backwards relative to forward vehicle motion.
  The central pulley, five return drums and ten side rollers turn
  around their own X axes. Positive rotation carries the upper runs
  toward the bow.
- **Raise guns** and **Lower guns** move both gun pairs with their
  sights. **Check sights** moves the two optics independently of the
  cannons. A seated rider and its rifle use one rigid influence.

For continuous rolling, drive the shoes from distance traveled. See
[trackFrames](../src/vehicles/treads.js) and the per-belt index offset
in the [rig](../src/rig/persuader.js). Interpolating between check poses
alone would cut across the return drums. Export includes the joints and
skin weights. Recreate the path calculation in a Control Rig or DCC.

The [Databank](https://www.starwars.com/databank/nr-n99-persuader-class-tank-droid)
lists 10.96 m length and 6.20 m height. This model uses the rear tread
to the level lower muzzle, and the ground to the tall aerial tips. The
envelope changes a little with track phase. The boarding arrangement
has one direct model study.

## IG-227 Hailfire

The [Databank](https://www.starwars.com/databank/hailfire-droid) gives an
8.5 m length. Measure between the foremost and rearmost wheel guards.
The empty rig has 13 joints. Each installed round adds one, for a total
of 29 after a partial salvo or 45 when fully loaded.

- **Roll forward** turns each canted hoop by 1.6 m of travel. **Reverse**
  uses 0.8 m in the opposite direction. The core and guards stay fixed.
  Spin each hoop about local X by travel divided by tread radius. Both
  rollers on the same hoop turn the same way. Multiply the angle by the
  inner rail radius divided by the roller radius. The
  [drive](../src/vehicles/hailfireDrive.js) supplies all three radii.
- **Raise racks** and **Lower racks** turn two independent trunnions.
  Each round is a child of the corresponding rack. **Release pair**
  moves cell 07 on both sides through the open launch tubes. Use each
  round's local +Z. Cell numbers stay fixed as the racks empty.
- The gun hangs from a transverse pivot. **Retract gun** levels the
  blaster and moves the sleeve and muzzle back along their local Z axes.
  **Extend gun** restores the level configuration. Each slide contributes
  half of the travel. The vanes follow the sleeve.

The interior drive, empty cell pattern and nested barrel travel are
provisional. A real-time controller should extend the barrel before
lowering it. The exported file contains the selected bind pose and
independent rigid influences.

## STAP patrol platform

The [Databank height](https://www.starwars.com/databank/stap) of
2.09 m runs from the lowest tip to the level blaster hood. The hover
gap, elevated barrels, B1 and receiver are outside that measurement.
The empty platform has 11 joints. Either rider brings the total to 19.

- **Raise guns** and **Level guns** move the cowl on the upper column
  pin. The handlebars stay fixed. **Spin rotors** turns each impeller
  around its local Z axis inside the stationary nacelle.
- **Press pedals** turns both pedal axles about local X. Align each
  cylinder and rod along local Y toward its partner. Drive the ankle
  from the original foot offset in the pedal frame. Solve the hip and
  knee with the original link lengths and restore the foot orientation
  relative to the pedal. See the [pose check](../src/rig/stap.js).
- The pilot's trunk, arms, closed hands and optional receiver share
  one influence. **Pilot scan** turns the head above the neck.
  **Bank right** lifts and rolls the entire assembly.

Two model studies show a mounted B1. The exact finger contacts, pedal
linkage and travel limits are provisional. The exported skeleton
contains rigid joints. Recreate the leg solve in a DCC or Control Rig.

## Multi-Troop Transport

The [Databank](https://www.starwars.com/databank/mtt) lists 35.94 m
length and 10.54 m height. Measure with the doors shut, blasters level
and the hover clearance excluded. Both loadouts share one origin. The
empty transport has 13 joints. A folded passenger adds one rigid hip
joint, giving 69 with a half load and 125 with all 112 places filled.

- **Open doors** raises the top cover and lowers the lip. Both rotate
  around transverse pins. Leave the rack retracted until the doors clear
  its path. Each of the three slides advances 5.58 m along local +Z in
  **Extend rack**. **Stow rack** shows the opposite endpoint. Return the
  lift to its travel height before retracting and closing the doors.
- **Lower rack** sends the coupler 0.61 m down and 0.38 m forward.
  Solve the two [links](../src/rig/mtt.js) in the vertical plane,
  bending the elbow upward. Cancel the pitch at the coupler so the rails
  stay horizontal. **Raise guns** turns each pair on its own cradle.
- The letters in `cargo_l_1_14` and `cargo_r_1_14` identify the side.
  The numbers give the level from the bottom and column from the stern.
  Every passenger is parented directly to the rack. The inspection lines
  follow neighboring seats to keep the overlay legible.
- **Release pair** puts the foremost two passengers of the lowest level
  on the floor. Move them outboard clear of the ledge before lowering
  them. This is a placement check for folded cargo. The transport rig
  does not unfold or drive the passengers' limbs.

The rack layout and working travel are estimates from one open-bay
study. The exported skeleton contains the selected bind pose. Recreate
the lift solve and the order of operations in a DCC or Control Rig.

## CIS freight containers

The square crate is 0.90 m on each side. The cargo box is 1.80 m wide
and occupies two stations. These are working dimensions for arranging
cover. Both exports use the floor below the center of the container as
their origin. A pair of square cases fits on the sealed cargo box at
X = ±0.45 m, Y = 0.90 m and Z = 0. Keep the top of the stack clear
before lifting a cover.

Each wall lock turns a quarter turn about its local Z axis. The square
case has four locks. The wide case has six. **Lift lid** raises the lid
0.23 m above its seat. To reach **Set behind** in a DCC, move the clear
lid past the back of the case before tipping it upright and lowering it.
The check poses show the endpoints. The lid has no hinge.

**Sealed** and **Set behind** both retain the lid joint, giving seven
or nine joints including the root. Select **Removed** to export just
the open tub and its locks. The unseen liner, lock travel and open lid
placement are provisional.

## CIS blast barrier

The panel stands 1.08 m high on its two ground rails. The sockets are
3.60 m apart. These are layout dimensions. The end fittings project
beyond the socket positions. Each folding rear support uses a separate
transverse pin. A single panel has four joints including the root.

- For a single panel, measure from the floor at the panel center. The
  pin and socket centers are at X = ±1.80 m, Z = −0.168 m. Positive X
  carries the pin. Snap the next panel's empty socket to that pin.
- For a pair, the floor below the common axis is the origin. The first
  panel stays fixed. The second and both its supports move with
  `panel_b`. Rotate it from 0 to +90 degrees about Y for a corner.
  The paired rig has seven joints.
- Rotate each brace about local X from 0 to +90 degrees to stow it
  against the rear face. Set the layout and brace state in the editor
  before export. The poses in the Rig menu only check the mechanism.

The hinge and folding mechanism are provisional. The overhead plating
and rear bracing are easier to inspect from the back of a single panel.

## CIS power cell

The origin lies on the bottom of the rubber foot. The capped cartridge
is 268 mm high and needs 105 mm of width. These are working dimensions.
The standalone rig has a root, a cell and an insulating cap. To take
off the cap, turn it 60 degrees about Y, lift it past the terminals and
move it sideways before lowering it to the floor. The lift check uses
42 mm of travel. **Set beside** exports the cap resting on the ground.
Both options keep the same cell origin and physical scale. The contact
layout, motion and resting position are provisional.

## CIS ammunition box

The closed box measures 621 × 357 × 362 mm in width, depth and height.
The origin lies beneath the center of the tray. The working grid fits
four closed boxes inside one square supply crate. Set the two rows at
Z = ±188 mm and the floors at Y = 82 and 444 mm relative to the crate.
This leaves 10 mm below the lower face of the lid braces.

- The two catches rotate separately about local X from 0 to +165 degrees.
  Release them before opening the lid. Its two hinge pins share one axis
  at Y = 251 mm and Z = −172 mm. The lid travels from 0 to −105 degrees.
- The sockets run from negative to positive X at 120 mm intervals.
  The back row starts at (−180, 33, −62) mm and the front row starts
  at (−180, 33, 62) mm. Use the same origin for a loose power cell.
  Lift it above the rim before moving it horizontally.
- Empty, four-cell and eight-cell loads have five, nine and thirteen
  joints including the root. Occupied sockets retain their names from
  `cell_01` to `cell_08`. The partial load keeps 01, 02, 04 and 05.
  Each cell moves as one piece. Use the loose model for a removable cap.

The interior, catch travel and spacing are working designs. These props
do not include pickup logic, collision or animation clips.

## CIS supply drum

Place the center of the sole on the ground. Sealed drums stack at
610 mm intervals with the sole resting on the raised rim of the lower
lid. Allow 650 mm of width for the grip blocks. One sealed drum fits
inside a square supply crate at Y = 82 mm. These are working dimensions.

The rig has five joints. The `drum` joint carries the `lock_ring` and
`cover`. The `filler` belongs to the cover. Both release axes use +Y.

- For service, turn the plug 90 degrees, lift it 52 mm clear of the lip,
  move it 164 mm along local X and lower it 30 mm to rest on the lid.
- For full access, reseat the plug. Turn the large ring 22.5 degrees
  and lift the lid 70 mm. Move the lid to one side before lowering it
  to the floor. **Cover off** sets the center of the lid 615 mm along X
  and 36 mm along Z. The cover and its fitted plug remain one assembly.

The separate plug, lock travel and loose lid position are provisional.
The open vessel is empty. There is no simulated fluid.

## CIS freight pallet

Use the center of the footprint as the origin. The three shoes sit on
the floor. The deck is 150 mm above them. Use that pitch for an aligned
stack of bare pallets with the tie-downs stowed. The overall footprint
is 2031 × 1044 mm including the indicators. These are working dimensions.

The deck carries four eyes. Positive 90 degrees about each joint's
local Z raises its loop. The opposite end has its own reversed axis.
Both open fork passages run through the full deck length at Z = ±225 mm.
The transverse pair runs across its width at X = ±450 mm.
A 180 × 58 mm rectangular envelope centered 54 mm above the floor
clears the shoes and the overhead braces along all four paths.

All cargo seats are at Y = 150 mm. Positions below use X and Z in mm.

| Cargo | load_01 | load_02 | load_03 |
| --- | --- | --- | --- |
| Crate and drum | Drum (−460, 0) | Crate (460, 0) | |
| Cargo box | Box (0, 0) | | |
| Two drums | Drum (−460, 0) | Drum (460, 0) | |
| Ammo and drum | Drum (460, 0) | Case (−460, −195) | Case (−460, 195) |

Each load moves as one piece. Lift it vertically to remove it.
The ammo boxes each contain eight cells. Use the bare deck and separate
rigged supplies for interactive lids, latches or individual cartridges.
The lifted pose checks the deck and its children together. Forks, straps
and a suspended load simulation are outside this assembly.

## CIS transfer tank

The protective frame sets a working height of 1.22 m. Align two tanks
at that vertical interval or place one sealed supply crate on the four
landing pads centered at X and Z = ±303 mm. Use the center below the
tank as the floor origin. The bare assembly occupies 2.120 × 1.354 m.
Allow 3.021 × 1.590 m for the connected build.

The capped and open builds have four joints. Pull the dust cap 50 mm
along −X before moving it 340 mm up to the parking boss. Seat the cap
by moving it 50 mm along +X. Both sockets face −X. The wheel and cap
turn around local Z. The wheel has a quarter-turn inspection pose.

The connected build has 23 joints. The drum's center is X = −1650 mm
and Z = 590 mm. The hose runs from the lower outlet to the drum's open
filler. It uses 17 joints along a 993 mm centerline. Local Y follows the
line. Raise the pick-up 92 mm to clear the filler. Keep both end tangents
aligned with their fittings. The inspector checks link lengths and the
pose of the probe. The solve is not embedded as a constraint in the file.

The drum moves as one piece. Use the standalone drum for the removable
cover and plug. The fittings and connection are working designs. There
are no animation clips, fluid effects or collision shapes.

## CIS field charger

Seat the two cartridges at X = ±98, Y = 48 and Z = 54 mm in the
upright build. Use +Z for the open side. The uncapped contact faces
meet the pads at Y = 302.5 mm. The removable insulators sit at
X = ±98, Y = 196 and Z = −104 mm on the back. Pull along −Z.

The working envelope with the grip stowed and both cradles upright
is 411 × 261 mm on the ground and 515 mm high. The grip turns 90°
about X and reaches 608 mm above the floor. Keep the skids level.

Each ram retracts 20 mm up before the corresponding cradle tips
28.5° about X. Lift along the tilted cartridge's local Y axis.
The **Cell tipped** build starts with the right cradle open. Use
the two-cell build for the neutral skeleton in a new animation.
Both include 11 joints. The single-cell build uses nine joints
and the empty build seven.

The contacts and insulator parking positions are working designs.
The lights indicate the selected load and stay fixed through poses.
The exports have no animation clips, electrical logic or collision.

## Forward base set

`rayShield`, `shieldField`, `spawnBeacon`, `gnkStation` and `ewebNest` share
one kit in `src/field/fob`. Two settings apply to all of them.

- **Condition** (`state`): `work`, `build`, `hurt` or `wreck`. Each is its own
  mesh around the same ground pivot. `build` adds pegs and tape at the corners.
  A `wreck` has no lit material and no working poses. `hurt` keeps every joint
  and shows torn holes with soot around them. `burst`, `flake` and `shard` in
  `kit.js` make the holes, the enamel a fire has left and torn plates.
- **Detail** (`detail`): `studio` is the dense bake source. `near`, `mid` and
  `far` are built at game density with the same joints, so none of them needs
  simplifying. Skip mesh simplification when taking these levels.

| Preset | Near | Mid | Far | Moving parts |
| --- | ---: | ---: | ---: | --- |
| `rayShield` | 4.9k | 3.0k | 1.7k | five petals, collar, five stays, rotor, bail |
| `shieldField` dome | 3.8k | 2.2k | 2.0k | none |
| `shieldField` wall | 1.1k | 0.7k | 0.5k | none |
| `spawnBeacon` | 7.0k | 3.2k | 1.9k | four legs and level pads, two mast stages, halo, three wings |
| `gnkStation` | 6.4k | 3.2k | 1.9k | two lids, two drawers, droid hips, ankles and lamp |
| `ewebNest` | 6.8k | 3.3k | 1.9k | yaw, pitch, recoil, grips, triggers, four legs, two wings |

- All pieces wear worn bone white on the large plates, one oxblood band and
  grey steel on frames and feet. `Ray emitter`, `Ready lamp` and `Service lamp`
  are the emissive parts. A `wreck` has none of them.
- The petals drive the collar and stays as one linkage. For angles between the
  poses call `umbrella(degrees)` in `rayShield.js`. Interpolating the poses
  directly leaves the stays slightly off their pins.
- `spawnBeacon` carries a translucent light beam. A renderer must keep its own
  paint for the opaque part of such a model. If it cannot, export with
  `signal: 'off'` and draw the beam in the game, from `beacon_halo` upward.
- The ray field is a separate translucent mesh centered on the generator, with
  a 5 m radius. The wall is 6.4 by 2.5 m and stands across +Z. It is light, so
  it must not cast a shadow: switch `castShadow` off when the game draws it.
- Attach the gunner's palms at `eweb_grip_l` and `eweb_grip_r`. +Y runs up the
  bar and +Z points to the muzzle, with an 8° cant. The bore is 0.96 m above
  ground. A level barrel clears every cover plate through the full traverse.
  The muzzle ends short of the plates and touches nothing down to 39°. The
  plates would stop shots aimed lower than 11° ahead (within 18° of straight
  ahead) and 3 to 4.5° over the sides. In the game, let the crew's own shots
  pass their own cover. The plates still protect the crew.
- The wrecks stand 0.7 to 1.0 m high. Keep some collision or use them as cover.

`gnkDroid` is the droid of `gnkStation` alone, 1.1 m tall, facing +Z. `gonk_body`
rises and falls, `gonk_hull` rolls about Z, and each leg has a hip
(`gonk_leg_l`), a ram that slides along the leg (`gonk_lift_l`) and an ankle
(`gonk_foot_l`). `gait(phase)` in `src/field/fob/gnkDroid.js` gives all of them.
The droid has to move `stride` (0.25 m) along +Z per cycle, or the feet slide.
A slow walk takes 1.1 to 1.4 s per cycle.

`astromech` uses the same kit and `detail` levels (near 8.3k, mid 3.6k, far
2.0k) but has no condition. `stance` is `roll`, on three legs, or `stand`.
`livery` is `ochre` or `green`. The
outer feet stay fixed at the root. `astro_legs` turns at the ankles, `astro_body`
at the shoulders, `astro_dome` about the neck, `astro_leg` slides along the body
and `astro_foot` keeps the middle sole level. From three legs to two, turn
`astro_legs` by -18°, `astro_body` by +36° and `astro_foot` by -18° about X
while the middle leg slides home. +Z is the front.

The closed and open supply crates are the existing `cube` and `cargo` presets.

## Vulture droid

`stance` is `flight`, `walk` or `rack`. Each is the same mesh with these joints
in another position, so poses blend.

| Joint | Travel | Flight | Walk | Rack |
| --- | --- | ---: | ---: | ---: |
| `vulture_shoulder_l`, `_r` | turn about the lateral pin | 0° | 76° | 0° |
| `vulture_hip_l`, `_r` | pin slides out | 0 | 210 mm | 0 |
| `vulture_splay_l`, `_r` | lean outward | 0° | 9.5° | 0° |
| `vulture_toe_l`, `_r` | turn the front leg outward | 0° | 7° | 0° |
| `vulture_outrigger_l`, `_r` | upper blade outboard | 0 | 480 mm | 0 |
| `vulture_carriage_*` | blade across the root block | 130 mm | -500 mm | 30 mm |
| `vulture_blade_*` | open to the front at the block | 6° | 21° | 0° |
| `vulture_spar_*` | weapon slide | out | out | 900 mm in |
| `vulture_body` | nose down | 0° | 14° | 0° |
| `vulture_neck`, `_reach`, `_head` | raise and extend the strut, level the head | folded | raised | folded |

`*` is `l_upper`, `l_lower`, `r_upper` or `r_lower`. In the walk the body adds
14° to the shoulder, so the pair hangs straight down and its blades cross at the
hip. The four spar tips stand on the ground plane.

Going to `walk`, finish the hips and outriggers before the carriage and blade joints move.
Coming back, bring them in last. Moved together, the blades cut through each
other. Flight to rack can blend all joints at once. `test/vulture.test.js` checks
the clearance through each stage.

`detail:'light'` is an 8k source for distant levels. Its color bands are cut
into one closed skin. Raised plates break up below about 5,000 triangles.

### Shared conditions

`sharedStates` in `src/rig/states.js` packs several conditions of one vehicle
that use the same joints. Each part is stored once with a bit mask of the
states that show it, and every state has its own rest pose. A part is shared
when it matches after a single turn of its joint, so the settled wreck still
uses the plates of the intact hull. All parts must be rigid. For the A6 this
stores 497,000 source triangles instead of 1,147,000.

A shared part keeps the intact paint. Darken a wreck when it is drawn, not in
the file.

## Low AAT hull

`aat` with `hull: 'low'` has measures of its own in
`src/references/aatLowMeasures.js`. They come from one approved perspective
view, read by eye, and count as provisional. The tall hull keeps the measures
in `tankMeasures.js`.

| Ratio, in % of the skirt as seen | Read | Model | How sure |
| --- | ---: | ---: | --- |
| Muzzle from the left end | 77.5 | 79.2 | good |
| Yellow sleeve to muzzle | 18.9 | 19.3 | good, all on one line |
| Brown collar to muzzle | 6.4 | 6.5 | good, all on one line |
| First to second port | 15.3 | 15.7 | good |
| Second to third port | 19.0 | 19.8 | good |
| First port from the left end | 61.0 | 61.6 | good |
| Cupola ring width | 13.7 | 13.8 | fair |
| Nose dome width | 12.3 | 12.5 | fair |
| Turret height | 9.6 | 9.6 | fair |
| Side block height | 5.9 | 6.3 | fair |
| Side block width | 6.9 | 6.1 | poor, it stands at a slant |

Two sizes still differ from the view. The turret reaches further back there,
but the hull must stay inside its 9.34 m footprint. The two small nose guns
stand closer together there. Here they keep the muzzle stations of the rig.

The roof of the turret is 8 cm lower than before and the hatch 6 cm. All
joints and the main muzzle are where they were.

## Wide MTT

`mtt` with `hull: 'wide'` takes `condition`: `ready`, `damaged` or `wreck`.

- `damaged` hovers, opens its doors and unloads. Its joints rest where those of
  the intact vehicle do.
- `wreck` has sunk 0.82 m and leans a little to one side. It keeps every joint by name,
  but the upper door rests in the sand to its left. Do not play door poses.
- The wreck reaches wider than the vehicle: x -7.50 to 13.39, z -22.35 to 17.54
  and 12.80 m high, in metres, with the door and the spilled droids.
- The breach is on the left wing. A person can walk in 2 m deep between the
  frames. A solid collision box over the wing would close it.
- Bake distant levels from `detail: 'light'`. It leaves out the curled rims,
  whose teeth alone would use up a far budget.

## Republic base buildings

`src/field/base` holds the buildings of a base. They are static: one joint at
ground level under the center, +Z is the front. Each has `detail`: `studio`,
`near`, `mid` or `far`. All lights are emissive materials. A game adds none.

| Piece | Option | Footprint | Height | near / mid / far triangles |
| --- | --- | --- | ---: | --- |
| `baseTower` | `size: 'full'` | 6.3 m round | 12.9 m | 8,748 / 3,468 / 1,376 |
| `baseTower` | `size: 'small'` | 4.2 m round | 8.6 m | 8,748 / 3,436 / 1,376 |
| `baseDomes` | `set: 'ten'` | 42 x 18 m | 3.9 m | 24,404 / 6,884 / 3,124 |
| `baseDomes` | `set: 'three'` | 26 x 10 m | 3.9 m | 8,304 / 2,304 / 1,080 |
| `baseBarracks` | `set: 'fifteen'` | 40 x 24 m | 7.1 m, roofs 6.1 m | 28,960 / 12,960 / 5,680 |
| `baseBarracks` | `set: 'four'` | 16 x 16 m | 7.1 m, roofs 6.1 m | 10,600 / 5,404 / 2,036 |
| `baseArch` | `span: 'one'` | 21 x 4.4 m | 10.2 m | 6,952 / 1,940 / 580 |
| `baseArch` | `span: 'wide'` | 26.3 x 4.4 m | 10.7 m | 6,952 / 1,940 / 580 |
| `baseLamp` | | 0.9 m round | 6.2 m | 1,020 / 444 / 242 |
| `baseWall` | `part: 'run'` | 6 x 1.9 m | 2.1 m | 1,316 / 452 / 60 |
| `baseWall` | `part: 'end'` | 2.3 x 2.3 m | 2.6 m | 476 / 276 / 60 |
| `baseLightFrame` | `set: 'wide'` | opening 26 x 8 m | 9.5 m | 3,524 / 1,176 / 300 |
| `baseLightFrame` | `set: 'narrow'` | opening 14 x 8 m | 9.5 m | 2,996 / 1,176 / 300 |
| `basePad` | `size: 'gunship'` | 21 m round, ramp to 11.7 m | deck 0.3 m | 8,750 / 3,590 / 1,694 |
| `basePad` | `size: 'fighter'` | 9 m round, ramp to 5.7 m | deck 0.3 m | 5,962 / 2,458 / 1,318 |
| `baseHut` | `arm: 'closed'` or `'open'` | 4.1 x 4.8 m, arm to X 9.2 m | 4.3 m | 3,052 / 1,684 / 776 |
| `baseBowser` | | 2.4 x 7.1 m | 2.9 m | 7,964 / 3,928 / 2,416 |
| `baseComms` | | 5.8 x 5.3 m, dish 5 m | 7.7 m | 6,248 / 2,598 / 1,192 |
| `baseGenerator` | | 6 x 4 m, cables to Z 4.1 m | 3.4 m | 5,700 / 2,700 / 1,372 |
| `baseDock` | | 10 x 6 m, ramp to Z 4.1 m | 4.5 m, floor 0.3 m | 3,642 / 2,622 / 462 |
| `basePallet` | `load: 'full'` | 3.0 x 1.7 m | 1.8 m | 1,668 / 752 / 390 |
| `basePallet` | `load: 'empty'` | 3.0 x 1.7 m | 1.2 m | 580 / 494 / 308 |

`src/field/base/boxes.js` has the collision boxes in metres:
`[x, y, z, w, h, d, yaw]`, the middle, the full sizes and a turn in degrees.

These are level builds of their own. Use them as they are. A second reduction
eats the thin bands first.

- The passage of the barracks is 3 m wide and 3 m high. It runs along Z at
  X = 0 in the large block and at X = -4 in the small one. Its side doors are
  closed. The boxes leave it free.
- The first hangar arch leaves 13.9 m between its sills and 8.8 m under the
  crown. The wide one leaves 19 m and 9.1 m, and clears a hull of 17.4 by 6 m.
- The pad is a floor 0.3 m above the ground in two steps of 0.15 m, with a
  ramp to +Z. Its only box is the service post outside the rim.
- The barrier arm of the hut has a joint of its own, `hut_arm`, at
  (2.6, 1.0, 0.6). It turns 84 degrees about Z to open. The hut has no room
  inside; its door is closed.
- Runs of the gate wall tile every 6 m along X. The end pier closes a row.
- The light-wall frame has no field. Hang a sheet in the plane Z = 0.
- The dish of the comms station turns about Y on `comms_turn` at (0, 3.1, 0)
  and tilts about X on `comms_tilt` at (0, 4.95, 0). At rest it looks 40
  degrees up. It may look 22 to 82 degrees up without touching its block.
- The dock has a floor like the pads. It is 0.3 m high from X -4.6 to 4.6 and
  from Z -3 to 2.6, with a step of 0.15 m around it and a ramp 3.2 m wide. Its
  back goes against a wall at Z = -3. A pallet fits between the stores.
- The hover pallet stands on its feet. Lift it 0.3 m when it moves.

## Separatist base buildings

`src/field/separatist` follows the Republic set: +Z is the front, the foot is
at Y = 0, and `detail` picks `studio`, `near`, `mid` or `far`. The collision
boxes are in `boxes.js` there.

| Piece | Option | Footprint | Height | near / mid / far triangles |
| --- | --- | --- | ---: | --- |
| `sepTower` | | 13.9 x 13.9 m | 14.2 m | 25,814 / 8,888 / 2,896 |
| `sepHall` | `doors: 'open'` or `'closed'` | 26 x 20.2 m, Z -16.8 to 3.4 | 8.0 m, hangar 6 m | 28,449 / 6,033 / 1,761 |
| `sepPerch` | | 21.2 x 6.5 m | 11.3 m with aerials | 11,176 / 5,440 / 1,896 |
| `sepShield` | | 8.5 x 7.1 m | 8 m, ray to 13 m | 14,316 / 5,400 / 2,652 |
| `sepLander` | | 370 x 204.8 m, foot 34.4 x 70 m | 61 m | 44,662 / 14,460 / 3,920 |
| `sepCrate` | `form: 'stack'` | 4.6 x 2.7 m | 2.4 m | 6,944 / 1,680 / 1,536 |
| `sepCrate` | `form: 'cube'` | 1.2 x 1.2 m | 1.2 m | 1,142 / 268 / 244 |
| `sepCrate` | `form: 'long'` | 2.4 x 1.1 m | .9 m | 1,178 / 292 / 268 |
| `sepCrate` | `form: 'flat'` | 2.4 x .9 m | .6 m | 1,206 / 316 / 292 |
| `sepShuttle` | `deck: 'tiled'` | 21.7 x 25 m, deck .34 m high | 12.2 m | 24,090 / 5,258 / 2,194 |
| `sepShuttle` | `deck: 'none'` | 12.3 x 14.5 m | 11.9 m | 21,386 / 3,870 / 1,774 |
| `sepStaps` | `form: 'row'` | 5.4 x 1.7 m | 2.2 m | 11,296 / 4,864 / 2,480 |
| `sepStaps` | `form: 'one'` | .9 x 1.7 m | 2.2 m | 2,824 / 1,216 / 620 |
| `sepHologram` | | 1.4 m, cable to X 1.1 | .47 m | 1,934 / 750 / 378 |

- `control_tower_bowl` turns the bowl about Y at (0, 5.05, 0).
- `hall_door_l` (at +X) and `hall_door_r` slide along X. Each leaf travels
  2.72 m from the middle to open. The gate is 5.4 m wide with a round head.
- The Vultures stand on the plates at X = 7.6 and X = -7.6 and look to +Z.
- A closed hangar body stands behind the front of the hall. The room behind
  the gate is 3 m deep and ends in a dark wall.
- The ray of the shield generator is 5 m long. A game may carry it on.
- The landing craft stands with its ramp foot at (0, 0, 78) and the ramp top at
  Z = 54. The deck is .9 m high and runs back to Z = -16, through a door 19 m
  wide and 15.5 m high. A wide MTT drives straight out. Sources give the span
  as 370 m and as 149 m. The hangar needs the larger one, and the height
  follows the ratio of the smaller set.
- The shuttle looks to +Z. Its bow ramp ends at Z = 6.9 on the deck.
- The parked STAPs hover 7 to 15 cm above the ground, without rider or moving
  part. `stap` is the one to ride.
- `hologram_emblem` at (0, 1.75, 0) is an empty joint. It carries a picture up
  to 1.9 m wide, upright and facing +Z. None is included here.
- `node tools/outlines.mjs tools/outlines/droid-base.json scratch/base.png`
  draws the set and the outlines of planned pieces to one scale.

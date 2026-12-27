# Skeletal exports

The **Rig** menu generates a separate bind mesh and a joint overlay. Each check
pose deforms that mesh with the exported weights and inverse bind matrices.
The **Rigged mesh** download always uses the bind pose. **Static model** keeps
the displayed equipment selection. A snapshot records the current view.
Check poses contain no animation clips.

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
   every joint parent and bind transform, checks bounds and face count and
   rejects missing, unknown or unnormalized influences.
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
  It spans 17.4 m across the foil tips and 17.55 m including lamps.
  The exporter removes the turntable scale and lift. Joint scales stay
  at one and the ramp pivot is at glTF (0, 0.55, −3.32) m. The 4.38 m
  ramp reaches the floor at the preview height of 0.693 m above ground.
  Use this height for the root in the lower ramp configuration.
- For manual material setup, use two-sided translucent glass on
  **Quartz glass** and **Smoke glass**. Their source opacities are
  0.174 and 0.518. The atlas stores the opaque base color separately.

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

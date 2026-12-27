# Model review for GAR and CIS

Use this review on an existing asset, a new build, a rig and a revised part.
[AGENTS.md](../AGENTS.md) is the common art direction. Keep a working copy of
the original views until the comparison is finished.

## Evidence and measurements

1. Identify the exact chassis, equipment, deployment state and preset ID.
   Collect at least three independent 3D studies. Favor credited game artist
   portfolios and model turnarounds. Look at the source images before adding
   them. A search page, a repeated upload and a recolor of the same mesh do
   not add evidence. If rigged or folded, check the relevant state too.
2. Add one entry per project to [studies.js](../src/references/studies.js).
   Use the public project URL, creator, model title, view locator and the
   feature that view constrains. Use [infantry.js](../src/references/infantry.js)
   for clone kits and [machines.js](../src/references/machines.js) for
   chassis and vehicle configurations. A record contains
   `["studyA studyB studyC", "finding", "remaining limitation"]`.
   Share a study only where it actually shows the same part. Give variants
   a specific finding even when they inherit the chassis studies.
   For detachable Republic props use [handheld.js](../src/references/handheld.js).
   Check the selected part in its own frame in the Sources tab. The overall
   length includes the sight overhang if it projects past the muzzle.
   Positions run from the back end toward the front. The grip measurement
   is the hand socket. Recheck its placement visually whenever the grip changes.
   List direct evidence for interchangeable machine parts in
   [equipment.js](../src/references/equipment.js) by chassis, slot and value.
   Use an empty string for a fitted part with no matching study. Leave
   uninstalled options out. The viewer and review command flag each recorded
   part with fewer than three sources, independent of the body count.
   If one selector installs multiple parts, list separate label and study
   pairs for that option. The HMP uses this for the open cradles and the
   folded B1s. A seated or folded passenger study can inform the passenger
   without establishing how the vehicle mounts the seat.
3. Establish scale using a projected orthographic or long-lens view. Record
   the endpoints and uncertainty. Use floor to crown for a standing figure.
   For vehicles separate hull, tracks or stance, weapon travel and antennae.
   For handhelds compare receiver length, grip center, bore and muzzle.
   Keep protruding accessories out of the baseline body box.
4. Compare front, profile, rear and three-quarter. Add a top view for vehicles,
   a close view for a complex part and a deployed or folded view where needed.
   Set measured targets in [measure.js](../src/references/measure.js). Cite
   a study for every target and choose tolerances from source uncertainty.
   As an example, the line clone thigh plate spans about 8% and 9.8% of
   standing height at planes 34% and 43% above the sole on Arvidsson's
   Assault sheet 9. Use those sections on that body family only.
5. Show each discrepancy, the edit and a new capture in the same framing.
   If evidence conflicts, retain a review note and explain which variant
   governed the build. An image-generated three-view is a provisional design
   aid only. Record its origin separately from measured references.

## Construction and presentation

- Work in named local groups. The shared `UNIT` converts sculpting coordinates
  to meters. +Y is up, +Z is forward, +X is the subject's left. Preserve
  pivots when adjusting silhouette. Verify all material normals, mirrored
  winding, visible seams, mounts, ground clearance and contact points.
- Keep near-white armor neutral in the albedo. Separate dark seals, weave,
  polished lenses, painted plate and scuffed metal in roughness and normals.
  Inspect at grazing light. Abrade exposed edges and contact areas, collect
  dirt at seams and lower edges and leave protected flats quieter. Use the
  same finish functions for the viewport and the texture bake.
- Check default, clean and high wear at full body and close range. Test
  shadow contact under every support or the projected clearance of a hover
  vehicle. Keep the far end of large objects readable. Avoid painted shadows
  in the base color and lighting that hides silhouette problems.
- Review rigid shells separately from flexible joints. For bipeds check
  knee lift, reach, shoulders, fingers, belt, straps and weapon sockets.
  For a destroyer inspect spine, talons, drive axis and cannons through fold
  and deployment. For a vehicle check actual turret, barrel, wheel, hatch,
  articulated leg and suspension axes as applicable. See [rigging](rigging.md).
- Review the inspector on a phone and desktop, including loadout changes,
  references, snapshots, orbit, zoom and exports. Keep previews in-app.

## Verification

Run `npm ci` after a fresh checkout, then `npm test` and `npm run build`.
Use `npm run review -- gar` or `npm run review -- cis` to list missing evidence,
landmark checks and rig coverage. Use `npm run review -- gar p2` for one
preset. A narrow review still needs the relevant full-body comparison.
`test/facing.test.js` looks at each shipped preset from 26 sides and fails
if a visible part has its normals turned inward. The studio lights both
sides, so such a part looks right there, but an export bakes its exposure too low. Pass
`{reverse:true}` to the surface that built it. The list of known faults in
that test may only get shorter.
Validate actual downloads using `node test/validate.mjs path/to/model.glb`.
Check exported texture channels, UVs, bones, normalized weights and unit
scale. For a skeletal export, run the Blender round trip with `--check`.
Separate results obtained in a DCC from tests performed in Unreal.

Each current GLB uses one sRGB base color JPEG, one linear PNG with
roughness in green and metallic in blue, and one linear tangent-space
normal PNG. The normal map uses glTF's +Y convention. Each UV chart
has its own tangent and handedness. Inspect both sides of a mirrored
part under grazing light. Blank normal texels should be neutral blue,
and the clean metal setting should have very little surface relief.
The atlas is up to 4096 pixels square on desktop and 2048 on touch
devices. The transparent deflector has its own untextured material.

Keep the status as work in progress if any prescribed view, source,
proportion, mechanical fit or material check is unresolved. Include the
branch, commit, reviewed assets, evidence, known problems, checks actually
run and the next useful comparison in handoffs.

# Placing battlefield supplies

[The CIS field supply point](../layouts/cis-depot.json) places 13 pieces
from ten static downloads. The crate and drum on the deck are children
of the pallet. Move that node to move a loaded pallet. Move a child to
unload it. The center aisle leaves space for a standing droid.

## Rebuild the scene

Use **Export → Static model** in the viewer. Put the following ten GLBs
in one directory. File names can vary. For multiple downloads of one
preset, keep each file separately.

| Preset | Builds |
| --- | --- |
| `#barricade` | Single panel, deployed braces |
| `#cargoBox` | Sealed |
| `#supplyCrate` | Sealed |
| `#drum` | Sealed, service port and cover off |
| `#pallet` | Bare deck |
| `#ammoBox` | Open with eight cells and secured with an empty tray |
| `#powerCell` | Insulator set beside the cell |

Run the following after `npm ci`, with the models in `Downloads`.
The assembly command checks the GLB with the Khronos validator. The
Blender command writes a centimeter FBX beside it and reimports the
result to check the placements, hierarchy, face counts and embedded maps.

```sh
node tools/prop-layout.mjs layouts/cis-depot.json Supply.glb Downloads/*.glb
blender --background --factory-startup --python-exit-code 1 \
  --python tools/prop_layout_fbx.py -- Supply.glb
```

Use a separate output path for each layout. For a single mesh, see
[static FBX export](rigging.md#static-fbx-for-level-placement).
Import a layout as a scene to retain the individual placement pivots.
Check collision and material connections in the engine.

## Charging point

[The charging point](../layouts/cis-charging-point.json) distributes
one tray of eight cells between an open ammo box, two charging bays
and two loose cartridges. All four props have their own floor pivots.
Export the **Cell tipped** charger, an **Open** ammo box with **Four
cells**, and both **Power cell** options. Use the same commands with
`layouts/cis-charging-point.json` and `ChargingPoint.glb` as the paths.
The tipped cartridge stays attached to the charger in this static
scene. See [the charger rig](rigging.md#cis-field-charger) to move it.

## Edit a layout

Each entry in `assets` selects one download by its configuration fields.
The same source can be placed many times. Each unique build keeps its
own texture atlas. The assembler expects the current opaque inspector
exports with baked transforms. Use the individual rigged exports to
move joints within a prop.

Each row of `placements` needs a unique name, an asset key and local
`mm` coordinates in X, Y, Z order. +Y is up and +Z is forward. Positive
`yaw` rotates +Z toward +X in degrees. The optional `parent` names an
earlier row. A child's local origin is the parent's floor pivot.

For example, the bare pallet is 150 mm high. A crate at
`[460,150,0]` sits on the positive-X pad. Moving the deck changes that
crate's world position while keeping its offset fixed. The layout uses
the working dimensions in the inspector. It does not simulate support,
stacking stability or collision.

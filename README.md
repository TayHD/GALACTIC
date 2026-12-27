# GALACTIC

A procedural Three.js viewer for Republic and Separatist forces. Explore clone equipment, battle droids, walkers, tanks, speeders, artillery and battlefield props. Swap gear, compare 3D references, inspect wear and poses, save configurations locally and export GLB models or PNG renders.

Both armies use the [shared modeling standard](AGENTS.md), [asset review](docs/asset-review.md) and [skeletal export guide](docs/rigging.md).

## Run locally

Use Node.js 22.12+ and a WebGL 2 browser.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Append `#b1`, `#b2`, `#droideka`, `#rc` or `#supplyCrate` to open a particular model.

This branch combines both art catalogs. Open `#laat` and `#hmp` for the two gunship families. The former catalogs shared the IDs `drum` and `pallet`. Those bare links open CIS stores. Use `#garDrum` and `#garPallet` for Republic equipment. The viewer identifies older local saves by their fitted parts and preserves existing joint names.

## Build and verify

- `npm run build` creates a standalone viewer at `dist/index.html`.
- `npm test` checks the catalog, generated geometry, export atlas and camera framing.
- `npm run review -- gar` and `npm run review -- cis` list model review coverage for each army.
- `node test/validate.mjs path/to/model.glb` checks an exported GLB.
- [Convert static or rigged GLBs to FBX](docs/rigging.md) with Blender 4.3+.
- [Assemble a CIS supply point](docs/prop-layouts.md) from individual static downloads.
- [LAAT/i measurements, finish and reference views](docs/laat-review.md).

## Source guide

- `src/armory` contains the catalog, equipment options, editor and reference links.
- `src/model`, `src/machines`, `src/vehicles` and `src/props` generate meshes in code.
- `src/finish.js`, `src/reflectance.js` and `src/model/finishMaps.js` handle material response, wear and surface details.
- `src/visibility.js` and `src/bake.js` prepare occlusion, roughness, metallic, tangent normal and base color for export.
- `src/rig` and `tools/ue_fbx.py` handle skeletal profiles, skinning and the Blender interchange check.

This fan project interprets visual references. Rig export is available on supported builds. Some combinations of oversized equipment can overlap. Third-party reference images are excluded from the repository.

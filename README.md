# GALACTIC

A procedural Three.js viewer for Republic and Separatist ground forces. Explore clone equipment, battle droids, walkers, tanks, speeders and artillery. Swap gear, inspect surface wear, save configurations locally and export static GLB models or PNG renders.

## Run locally

Use Node.js 22.12+ and a WebGL 2 browser.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Append `#b1`, `#b2`, `#droideka` or `#rc` to open a particular unit.

## Build and verify

- `npm run build` creates a standalone viewer at `dist/index.html`.
- `npm test` checks the catalog, generated geometry, export atlas and camera framing.
- `node test/validate.mjs path/to/model.glb` checks an exported GLB.

## Source guide

- [Narrative](narrative/README.md) contains *Second Lift*, a 30-chapter infantry campaign, with field records and research notes.
- `src/armory` contains the catalog, equipment options, editor and reference links.
- `src/model`, `src/machines` and `src/vehicles` generate meshes in code.
- `src/finish.js` and `src/model/materials.js` handle weathering and surface details.
- `src/bake.js` prepares textures for export.

This fan project interprets visual references. Models are static, and some combinations of oversized equipment can overlap. Third-party reference images are excluded from the repository.

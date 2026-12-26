# GALACTIC shared model standard

This file applies to the entire repository and to **both GAR and CIS**.
Use [the asset checklist](docs/asset-review.md) and [skeletal interchange guide](docs/rigging.md)
in every model session. Keep the standards in this repository so the two
sessions use the same version.

## Ownership

- GAR owns Republic personnel, equipment, associated rigs and vehicles.
- CIS owns Separatist personnel, equipment, associated rigs and vehicles.
- The catalog, measurements, preview, studio lighting, finish, exporter,
  skeleton infrastructure and tests are shared. Extend the existing pipeline
  for both armies. Keep faction geometry separate from shared changes. Merge
  shared updates across branches without replacing the other army's entries.
- Start from the latest agreed common commit. Check the current branch,
  working tree and other contributions before editing. A branch created before
  this standard should bring it in before continuing.

## Art direction and evidence

1. Review each asset separately, including equipment that changes its silhouette.
   Use at least three **distinct game models or 3D model studies**. Inspect the
   actual renders. Several views of one project count once. Do not use film
   frames, drawings, cosplay, replicas, toys or unrelated variants as evidence.
   Use clean front, side and rear views wherever possible.
2. Maintain the living library in `src/references`. Credit each source, give
   its link, name the relevant view, record the comparison and keep limitations
   visible. If no viable source exists, use ImageGen for a consistent front,
   side and rear 3D concept sheet. Label it provisional. It cannot replace
   three independent model references or justify approval.
3. Measure the important ratios in matching views. Correct mismatches at the
   mesh or equipment level. Repeat the checks. Never mark an asset good based
   on a reference count, a nice perspective render or a passing build alone.
4. Equipment only. No division variants, skins, named paint schemes or custom
   clone markings. Use plain white GAR armor with small functional accents,
   reference-appropriate mechanical materials and restrained equipment colors.
   Colored studies may inform shape. Keep the same color policy in previews,
   saved builds and exports.
5. Use physically based materials, tangent-space normal maps, roughness and
   metallic response, scale-aware abrasion and edge wear, contact shadows,
   subtle atmospheric depth and fine finish detail. Preserve differences
   between white plate, cloth, rubber, glass, exposed metal and painted hulls.
   Inspect both clean and weathered surfaces.
6. Keep UE5 Mannequin Simple joint positions and axes for compatible bodies.
   Bind rigid plates to their carriers and blend the flexible parts. Use
   dedicated mechanical chains for different anatomy, including the Droideka.
   Use actual pivots for vehicle mechanisms. Verify deformed geometry and
   exported weights before describing a rig as ready.
7. Share in-app previews during work. Show before and after at the same
   angle and scale when correcting a discrepancy. Check the phone layout.
   Run the repository checks and report unresolved issues honestly.

Author original geometry and textures. Preserve editable source assemblies,
stable preset IDs and a standalone viewer. Keep third-party images, reference
meshes, credentials, generated builds and temporary inspection files out of Git.

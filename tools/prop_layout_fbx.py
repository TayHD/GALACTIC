"""Convert an assembled GALACTIC prop layout to a multi-object centimeter FBX."""
import argparse
from pathlib import Path
from math import pi
import sys

import bpy
from mathutils import Matrix, Quaternion, Vector

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from ue_fbx import centimeters, glb_header, prepare_textures, texture_bindings


def objects():
    return {obj.name: obj for obj in bpy.context.scene.objects if obj.type == "MESH"}


def place(data):
    """Keep the local basis of every piece so a loaded deck moves as one."""
    scene = objects()
    nodes = data["nodes"]
    basis = Matrix.Rotation(pi / 2, 4, "X")
    centers = {}
    for node in nodes:
        x, y, z, w = node["rotation"]
        rotation = Quaternion((w, x, y, z)).to_matrix().to_4x4()
        trs = Matrix.Translation(Vector(node["translation"]) * 100) @ rotation
        centers[node["name"]] = basis @ trs @ basis.inverted()
    seen = {}
    for node in nodes:
        obj = scene[node["name"]]
        mesh = obj.data
        key = node["mesh"]
        if key not in seen:
            mesh.transform(Matrix.Scale(100, 4))
            # Each unique mesh has one atlas, even if several nodes use it.
            prepare_textures(obj, data, data["meshes"][key]["name"])
            seen[key] = mesh
        else:
            obj.data = seen[key]
        obj.matrix_local = centers[obj.name]
    centimeters()
    bpy.context.view_layer.update()


def snapshot():
    return {name: (obj.parent and obj.parent.name, obj.matrix_world.copy(),
                   [obj.matrix_world @ Vector(p) for p in obj.bound_box],
                   len(obj.data.polygons), texture_bindings(obj, False))
            for name, obj in objects().items()}


def convert(source, destination):
    data = glb_header(source)
    if (data["asset"].get("generator") != "GALACTIC" or data.get("skins") or
            len(data["images"]) != len(data["meshes"]) * 3):
        raise ValueError("Choose a GLB created by prop-layout.mjs")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(source), import_pack_images=True)
    place(data)
    before = snapshot()
    bpy.ops.export_scene.fbx(
        filepath=str(destination), object_types={"MESH"}, axis_forward="-Y", axis_up="Z",
        global_scale=1, apply_unit_scale=True, apply_scale_options="FBX_SCALE_NONE",
        use_mesh_modifiers=False, bake_anim=False, bake_space_transform=False,
        mesh_smooth_type="FACE", use_tspace=True, path_mode="COPY", embed_textures=True
    )
    bpy.ops.wm.read_factory_settings(use_empty=True)
    centimeters()
    bpy.ops.import_scene.fbx(filepath=str(destination), use_anim=False, use_image_search=False)
    after = snapshot()
    if len(before) != len(data["nodes"]) or before.keys() != after.keys():
        raise ValueError("FBX changed the placement list")
    for name, (parent, matrix, bounds, faces, textures) in before.items():
        p, m, b, f, t = after[name]
        if (p != parent or f != faces or t != textures or
                max(abs(n) for row in m - matrix for n in row) > .001 or
                max((u - v).length for u, v in zip(bounds, b)) > .02):
            raise ValueError(f"FBX changed placement, faces or maps on {name}")
    print("Verified", destination.name, len(before), "placements",
          sum(item[3] for item in before.values()), "triangles",
          len({h for item in before.values() for h in item[4].values()}), "distinct maps")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("layout", type=Path)
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:])
    path = args.layout.resolve()
    if path.suffix.lower() != ".glb":
        raise ValueError("Expected a GLB layout")
    convert(path, path.with_suffix(".fbx"))

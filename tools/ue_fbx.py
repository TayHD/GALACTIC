"""Convert GALACTIC rigged or static GLBs to centimeter FBX files in Blender 4.3+.

blender --background --factory-startup --python-exit-code 1 \
    --python tools/ue_fbx.py -- --output Export --check phase-ii-rig.glb
"""
import argparse
from hashlib import sha256
import json
from math import pi
from pathlib import Path
import struct
import sys

import bpy
import numpy as np
from bpy_extras.node_shader_utils import PrincipledBSDFWrapper
from mathutils import Matrix, Quaternion, Vector


def glb_header(path):
    with path.open("rb") as stream:
        magic, version, size, length, chunk = struct.unpack("<4s4I", stream.read(20))
        if magic != b"glTF" or version != 2 or chunk != 0x4E4F534A or length > size - 20:
            raise ValueError(f"{path} is not a binary glTF 2 file")
        return json.loads(stream.read(length).decode("utf-8"))


def bone_frames(data):
    """Read exported TRS rather than the bone tails inferred by a DCC."""
    if len(data.get("skins", [])) != 1:
        raise ValueError("Choose a GALACTIC rigged GLB with one skin")
    skin = data["skins"][0]
    nodes = data["nodes"]
    axes = Matrix.Rotation(pi / 2, 4, "X")
    result = {}

    def visit(index, parent, frame):
        node = nodes[index]
        x, y, z, w = node.get("rotation", (0, 0, 0, 1))
        if "matrix" in node or any(abs(k - 1) > 1e-5 for k in node.get("scale", [])):
            raise ValueError("Expected unit-scale joint translation and rotation")
        current = frame @ Matrix.LocRotScale(
            Vector(node.get("translation", (0, 0, 0))), Quaternion((w, x, y, z)), None
        )
        # Conjugate to change both the component and local bone axes.
        # glTF (x,y,z) -> Blender (x,-z,y) -> UE mesh (x,z,y).
        rest = axes @ current @ axes.inverted()
        rest.translation *= 100
        name = node["name"]
        if name in result:
            raise ValueError(f"Duplicate joint {name}")
        result[name] = (parent, rest)
        for c in node.get("children", []):
            visit(c, name, current)

    visit(skin["skeleton"], None, Matrix.Identity(4))
    if len(result) != len(skin["joints"]) or set(result) != {nodes[i]["name"] for i in skin["joints"]}:
        raise ValueError("The hierarchy does not cover all joints")
    if next(iter(result)) != "root":
        raise ValueError("Expected a single root joint")
    return result


def texture_files(path, data, destination):
    """Keep the original bytes. FBX cannot express a packed ORM connection."""
    if not data.get("images"):
        return []
    atlas = next(m for m in data["materials"] if m.get("normalTexture"))
    pbr = atlas["pbrMetallicRoughness"]
    maps = {
        "BaseColor": pbr["baseColorTexture"]["index"],
        "NormalGL": atlas["normalTexture"]["index"],
        "ORM": pbr["metallicRoughnessTexture"]["index"]
    }
    if atlas["occlusionTexture"]["index"] != maps["ORM"]:
        raise ValueError("Expected a single occlusion, roughness, metallic map")
    folder = destination.parent / "Textures"
    folder.mkdir(exist_ok=True)
    prefix = "T_" + destination.stem.replace("-", "_") + "_"
    files = []
    with path.open("rb") as stream:
        stream.seek(12)
        json_length, = struct.unpack("<I", stream.read(4))
        stream.seek(20 + json_length)
        length, tag = struct.unpack("<2I", stream.read(8))
        if tag != 0x004E4942:
            raise ValueError("Missing GLB binary chunk")
        start = stream.tell()
        for key, texture in maps.items():
            image = data["images"][data["textures"][texture]["source"]]
            ext = {"image/jpeg": ".jpg", "image/png": ".png"}[image["mimeType"]]
            view = data["bufferViews"][image["bufferView"]]
            offset, size = view.get("byteOffset", 0), view["byteLength"]
            if offset < 0 or size < 1 or offset + size > length or view["buffer"] != 0:
                raise ValueError("Invalid texture data range")
            stream.seek(start + offset)
            content = stream.read(size)
            if len(content) != size:
                raise ValueError("Truncated texture data")
            output = folder / (prefix + key + ext)
            output.write_bytes(content)
            files.append(output.name)
    return files


def objects():
    # The glTF importer may add a hidden icosphere for bone display.
    arm, = [o for o in bpy.context.scene.objects if o.type == "ARMATURE"]
    mesh, = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.find_armature() == arm]
    return arm, mesh


def activate(arm, mesh):
    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.view_layer.objects.active = arm or mesh
    if arm:
        arm.select_set(True)
    mesh.select_set(True)


def check_skin(arm, mesh, expected):
    bones = arm.data.bones
    if set(bones.keys()) != set(expected):
        raise ValueError(f"Joint name mismatch {set(bones.keys()) ^ set(expected)}")
    distance, angle = 0.0, 0.0
    for name, (parent, reference) in expected.items():
        actual = bones[name]
        if (actual.parent.name if actual.parent else None) != parent:
            raise ValueError(f"Incorrect parent for {name}")
        matrix = arm.matrix_world @ actual.matrix_local
        distance = max(distance, (matrix.translation - reference.translation).length)
        # q and -q describe the same rotation. Use the vector part of the
        # relative quaternion to avoid loss of precision near identity.
        delta = matrix.to_quaternion().rotation_difference(reference.to_quaternion())
        angle = max(angle, 2 * Vector((delta.x, delta.y, delta.z)).length)
        if max(abs(v - 1) for v in matrix.to_scale()) > 1e-4:
            raise ValueError(f"Non-unit joint scale on {name}")
    if distance > 0.01 or angle > 0.001:
        raise ValueError(f"Bind changed by {distance:.6g} cm or {angle:.6g} rad")
    worst = 0.0
    influences = 0
    for v in mesh.data.vertices:
        groups = [item for item in v.groups if item.weight > 0]
        if not groups or len(groups) > 4:
            raise ValueError(f"Vertex {v.index} has {len(groups)} influences")
        if any(mesh.vertex_groups[item.group].name not in expected for item in groups):
            raise ValueError(f"Unknown bone on vertex {v.index}")
        worst = max(worst, abs(sum(item.weight for item in groups) - 1))
        influences = max(influences, len(groups))
    if worst > 1e-5:
        raise ValueError(f"Unnormalized weights, maximum error {worst}")
    return dict(joints=len(bones), vertices=len(mesh.data.vertices), faces=len(mesh.data.polygons),
                max_influences=influences, weight_error=worst, bind_cm=distance, bind_rad=angle)


def centimeters():
    units = bpy.context.scene.unit_settings
    units.system = "METRIC"
    units.scale_length = .01


def split_surface(source, stem, include_metallic):
    """FBX cannot express the glTF shader's Separate Color node."""
    width, height = source.size
    rgba = np.empty((width * height, 4), dtype=np.float32)
    source.pixels.foreach_get(rgba.ravel())
    result = {}
    # Read the two source channels before reusing the RGBA buffer.
    channels = {"Roughness": rgba[:, 1].copy()}
    if include_metallic:
        channels["Metallic"] = rgba[:, 2].copy()
    rgba[:, 3] = 1
    for role, channel in channels.items():
        rgba[:, :3] = channel[:, None]
        name = f"{stem}_{role}"
        image = bpy.data.images.new(name, width, height, alpha=False, is_data=True)
        image.filepath_raw = f"//{name}.png"
        image.file_format = "PNG"
        image.pixels.foreach_set(rgba.ravel())
        image.pack()
        result[role] = image
    return result


def prepare_textures(mesh, data, stem):
    """Give each packed image a path and connect single-channel maps directly."""
    # Blender deduplicates embedded files by path. All GLB images arrive
    # with an empty path, which would alias the normal map to the albedo.
    legacy = len(data["images"]) == 2
    factors = {m["name"]: m["pbrMetallicRoughness"].get("metallicFactor", 1)
               for m in data["materials"]} if legacy else {}
    surface = None
    for mat in mesh.data.materials:
        wrapper = PrincipledBSDFWrapper(mat)
        inputs = wrapper.node_principled_bsdf.inputs
        color = wrapper.base_color_texture.image
        color.filepath_raw = f"//{stem}_BaseColor.jpg"
        if not legacy:
            wrapper.normalmap_texture.image.filepath_raw = f"//{stem}_Normal.png"
        if surface is None:
            separator = inputs["Roughness"].links[0].from_node
            packed = separator.inputs[0].links[0].from_node.image
            surface = split_surface(packed, stem, not legacy)
        for role, image in surface.items():
            image_node = mat.node_tree.nodes.new("ShaderNodeTexImage")
            image_node.image = image
            mat.node_tree.links.new(image_node.outputs["Color"], inputs[role])
        if legacy:
            # Earlier two-map GALACTIC downloads store a white blue channel
            # with a different metallic factor for each material.
            metal = inputs["Metallic"]
            for link in list(metal.links):
                mat.node_tree.links.remove(link)
            metal.default_value = factors[mat.name]


def texture_bindings(mesh, legacy):
    """Compare the embedded bytes actually wired to each material input."""
    cache, result = {}, {}
    roles = ("base_color", "roughness") if legacy else ("base_color", "roughness", "metallic", "normalmap")
    for mat in mesh.data.materials:
        shader = PrincipledBSDFWrapper(mat)
        for role in roles:
            slot = getattr(shader, role + "_texture")
            image = slot.image if slot else None
            if not image:
                raise ValueError(f"Missing {role} map on {mat.name}")
            if image not in cache:
                if not image.packed_file or min(image.size) <= 0:
                    raise ValueError(f"Missing embedded {role} on {mat.name}")
                cache[image] = sha256(image.packed_file.data).digest()
            result[mat.name, role] = cache[image]
    return result


def prepare_skeleton(path, expected):
    arm, mesh = objects()
    activate(arm, mesh)
    # Import in meters first. Store centimeters in the data, never scale the
    # root or armature node by 100. UE treats Armature as the FBX wrapper.
    centimeters()
    arm.name = "Armature"
    arm.data.name = "Armature"
    mesh.name = "SK_" + path.stem.replace("-", "_")
    mesh.data.name = mesh.name
    world = mesh.matrix_world.copy()
    mesh.parent = arm
    mesh.matrix_parent_inverse.identity()
    arm.matrix_world = Matrix.Identity(4)
    mesh.matrix_world = Matrix.Identity(4)
    mesh.data.transform(Matrix.Scale(100, 4) @ world)
    bpy.ops.object.mode_set(mode="EDIT")
    edit = arm.data.edit_bones
    for bone in edit:
        bone.use_connect = False
    for name, (parent, matrix) in expected.items():
        bone = edit[name]
        bone.parent = edit[parent] if parent else None
        bone.matrix = matrix
        bone.length = 4
    bpy.ops.object.mode_set(mode="OBJECT")
    for pose in arm.pose.bones:
        pose.matrix_basis.identity()
        pose.custom_shape = None
    return arm, mesh


def prepare_static(path, data):
    """Bake all rigid parts into one floor-aligned mesh with one shared UV atlas."""
    parts = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
    if not parts or any(obj.find_armature() for obj in parts):
        raise ValueError("Expected unskinned parts")
    # The viewer keeps editable part names. A populated scene benefits
    # from drawing identical baked shaders together. Keep lights separate.
    signatures = {}
    for mat in data["materials"]:
        shader = {k: v for k, v in mat.items() if k not in ("name", "extras")}
        signatures[mat["name"]] = json.dumps(shader, sort_keys=True)
    common = {}
    centimeters()
    bpy.ops.object.select_all(action="DESELECT")
    for obj in parts:
        world = obj.matrix_world.copy()
        obj.parent = None
        obj.matrix_world = Matrix.Identity(4)
        obj.data.transform(Matrix.Scale(100, 4) @ world)
        for slot in obj.material_slots:
            material = slot.material
            slot.material = common.setdefault(signatures[material.name], material)
        obj.select_set(True)
    mesh = parts[0]
    bpy.context.view_layer.objects.active = mesh
    if len(parts) > 1:
        bpy.ops.object.join()
    mesh.name = "SM_" + path.stem.replace("-", "_")
    mesh.data.name = mesh.name
    for index, material in enumerate(mesh.data.materials):
        material.name = f"{mesh.name}_Surface_{index:02d}"
    return None, mesh


def static_stats(mesh):
    if mesh.parent or mesh.find_armature() or mesh.vertex_groups:
        raise ValueError("Unexpected hierarchy on static mesh")
    if not mesh.data.uv_layers.active:
        raise ValueError("Missing UV atlas")
    if max(abs(n) for row in mesh.matrix_world - Matrix.Identity(4) for n in row) > 1e-4:
        raise ValueError("Static mesh moved from its placement origin")
    counts = {mat.name: 0 for mat in mesh.data.materials}
    for face in mesh.data.polygons:
        if face.loop_total != 3:
            raise ValueError("Expected triangulated surface")
        counts[mesh.data.materials[face.material_index].name] += 1
    return dict(vertices=len(mesh.data.vertices), faces=len(mesh.data.polygons), materials=counts)


def convert(path, destination, check, static=False):
    data = glb_header(path)
    if static and (data.get("skins") or len(data.get("images", [])) != 3 or
                   any("normalTexture" not in m or m.get("alphaMode", "OPAQUE") != "OPAQUE"
                       for m in data["materials"])):
        raise ValueError("Choose a static GALACTIC model with one opaque three-map atlas")
    expected = None if static else bone_frames(data)
    maps = texture_files(path, data, destination) if any("occlusionTexture" in m for m in data["materials"]) else []
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(path), bone_heuristic="BLENDER", import_pack_images=True)
    arm, mesh = prepare_static(path, data) if static else prepare_skeleton(path, expected)
    bpy.context.view_layer.update()
    prepare_textures(mesh, data, destination.stem)
    before = static_stats(mesh) if static else check_skin(arm, mesh, expected)
    if check:
        legacy = len(data["images"]) == 2
        textures = texture_bindings(mesh, legacy)
    dims = mesh.dimensions.copy()
    corners = [Vector(p) for p in mesh.bound_box]
    activate(arm, mesh)
    bpy.ops.export_scene.fbx(
        filepath=str(destination), use_selection=True, object_types={"ARMATURE", "MESH"},
        axis_forward="-Y", axis_up="Z", primary_bone_axis="Y", secondary_bone_axis="X",
        global_scale=1, apply_unit_scale=True, apply_scale_options="FBX_SCALE_NONE",
        use_armature_deform_only=False, add_leaf_bones=False,
        use_mesh_modifiers=False, bake_anim=False, bake_space_transform=False,
        mesh_smooth_type="FACE", use_tspace=True, path_mode="COPY", embed_textures=True
    )
    if check:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        centimeters()
        bpy.ops.import_scene.fbx(filepath=str(destination), automatic_bone_orientation=False,
                                 ignore_leaf_bones=False, use_anim=False, use_image_search=False)
        if static:
            mesh, = [o for o in bpy.context.scene.objects if o.type == "MESH"]
            after = static_stats(mesh)
            if before["materials"] != after["materials"]:
                raise ValueError("Static mesh material assignments changed")
            if max((p - Vector(q)).length for p, q in zip(corners, mesh.bound_box)) > .02:
                raise ValueError("Static mesh placement changed")
        else:
            arm, mesh = objects()
            after = check_skin(arm, mesh, expected)
        imported = texture_bindings(mesh, legacy)
        if imported != textures:
            bad = [key for key in textures.keys() | imported.keys() if imported.get(key) != textures.get(key)]
            raise ValueError(f"FBX changed texture bindings: {bad}")
        after["embedded_maps"] = len(set(imported.values()))
        after["maps"] = maps
        if before["faces"] != after["faces"] or (dims - mesh.dimensions).length > .02:
            raise ValueError(f"FBX changed topology or dimensions {dims} -> {mesh.dimensions}")
        print("Verified", destination.name, json.dumps(after))
    else:
        print("Exported", destination.name, json.dumps(before))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("models", type=Path, nargs="+")
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--check", action="store_true", help="Reimport and check each exported FBX")
    parser.add_argument("--static", action="store_true", help="Combine opaque static parts into one placement mesh")
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:])
    output = args.output.resolve()
    output.mkdir(exist_ok=True, parents=True)
    for model in args.models:
        convert(model.resolve(), output / (model.stem + ".fbx"), args.check, args.static)

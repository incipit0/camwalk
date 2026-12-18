"""blender -b --factory-startup --python-exit-code 1 -P tools/export/check_blender.py -- [--render] [files.glb ...]"""

import argparse
import json
import math
from pathlib import Path
import sys

import bpy
from mathutils import Vector


def bounds(points):
    return [Vector([fn(p[i] for p in points) for i in range(3)]) for fn in (min, max)]


def render(path, points, floor, dimensions, camera, size):
    scene = bpy.context.scene
    # Look from the street, slightly above and off-axis so the roof and return are visible.
    x, z = camera.get("pos", [0, 1])
    u, v = camera.get("view", [0, 0])
    # Foreshorten very long, low groups such as the railway station.
    offset = -35 if max(dimensions.x, dimensions.y) > 8 * dimensions.z else 16
    angle = math.atan2(v - z, x - u) + math.radians(offset)
    back = Vector((math.cos(angle), math.sin(angle), 0.32)).normalized()
    rotation = (-back).to_track_quat("-Z", "Y")
    inverse = rotation.inverted()
    low, high = bounds([inverse @ p for p in points])
    span = high - low
    centre = rotation @ ((low + high) / 2)
    bpy.ops.object.camera_add(location=centre + back * span.length * 2, rotation=rotation.to_euler())
    scene.camera = bpy.context.object
    scene.camera.data.type = "ORTHO"
    scene.camera.data.ortho_scale = 1.14 * max(span.x, span.y)
    scene.camera.data.clip_end = 10 * span.length

    bpy.ops.mesh.primitive_plane_add(size=10 * span.length, location=(centre.x, centre.y, floor - 0.01))
    scene.world = bpy.data.worlds.new("Studio")
    scene.world.color = (0.55, 0.55, 0.55)
    key = back + rotation @ Vector((-0.85, 1, 0))
    bpy.ops.object.light_add(type="SUN", rotation=(-key).to_track_quat("-Z", "Y").to_euler())
    bpy.context.object.data.energy = 2.4
    bpy.context.object.data.angle = 0.18
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 12
    scene.cycles.use_denoising = True
    aspect = max(0.75, min(2.5, span.x / span.y))
    scene.render.resolution_x = round(size * min(1, aspect))
    scene.render.resolution_y = round(size * min(1, 1 / aspect))
    scene.render.resolution_percentage = 100
    scene.render.filepath = str(path.with_suffix(".blender.png"))
    if "FINISHED" not in bpy.ops.render.render(write_still=True):
        raise RuntimeError(f"Could not render {path.name}")


def check(path, args):
    manifest = json.loads(path.with_suffix(".json").read_text(encoding="utf-8"))
    if manifest["id"] != path.stem or manifest["units"] != "m" or manifest["upAxis"] != "Y":
        raise ValueError(f"{path.name} needs a matching Y-up, metre-scale manifest")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    if "FINISHED" not in bpy.ops.import_scene.gltf(filepath=str(path)):
        raise ValueError(f"Could not import {path}")
    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    if not meshes or any(not o.data.polygons or not o.material_slots for o in meshes):
        raise ValueError(f"{path.name} has missing geometry or materials")
    materials = {slot.material for o in meshes for slot in o.material_slots}
    if any(not m or not m.use_nodes for m in materials):
        raise ValueError(f"{path.name} has an empty or unshaded material")
    images = {n.image for m in materials for n in m.node_tree.nodes if n.type == "TEX_IMAGE"}
    if any(not image or not image.packed_file or not all(image.size) for image in images):
        raise ValueError(f"{path.name} has a missing or unreadable texture")

    points = [o.matrix_world @ vertex.co for o in meshes for vertex in o.data.vertices]
    if any(not math.isfinite(p.length_squared) for p in points):
        raise ValueError(f"{path.name} contains non-finite coordinates")
    low, high = bounds(points)
    # Blender maps glTF (x, y, z) to (x, -z, y). Check actual vertices, including parent transforms.
    a, b = manifest["bounds"]["min"], manifest["bounds"]["max"]
    expected_low, expected_high = Vector((a[0], -b[2], a[1])), Vector((b[0], -a[2], b[1]))
    span = high - low
    error = max((low - expected_low).length, (high - expected_high).length)
    if not (0 < min(span) and max(span) < 500 and error < 0.001):
        raise ValueError(f"{path.name} has implausible or mismatched bounds {low} to {high}, error {error:g} m")
    faces = sum(len(o.data.polygons) for o in meshes)
    if faces != manifest["stats"]["triangles"] or len(meshes) != manifest["stats"]["meshes"]:
        raise ValueError(f"{path.name} mesh or triangle count changed in Blender")
    print(
        f"{path.name} OK | {len(meshes)} meshes, {faces} faces, {len(materials)} materials, "
        f"{len(images)} images | Blender XYZ {span.x:.2f} x {span.y:.2f} x {span.z:.2f} m",
        flush=True,
    )
    if args.render:
        render(path, points, low.z, span, manifest.get("camera") or {}, args.size)


if __name__ == "__main__":
    if not bpy.app.background:
        raise RuntimeError("Run in a separate Blender --background process")
    parser = argparse.ArgumentParser(description="Validate CamWalk GLBs and their sibling JSON manifests.")
    parser.add_argument("files", type=Path, nargs="*")
    parser.add_argument("--render", action="store_true", help="Save a studio preview beside each GLB")
    parser.add_argument("--size", type=int, default=1200, help="Longest preview side in pixels")
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    if args.size <= 0:
        parser.error("--size must be positive")
    files = args.files or sorted(Path("test-results/building-export").glob("*.glb"))
    if not files:
        parser.error("No buildings to check")
    for file in files:
        check(file.resolve(), args)

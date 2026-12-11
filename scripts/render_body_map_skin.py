"""Render body-map materials and clothing-aware tints on the existing tap geometry.

Run from the app root with the fitness-automation Blender profile active:
  Blender -b --python-exit-code 1 --python scripts/render_body_map_skin.py -- male
Repeat for female. Append --turn after the model to render its turn sprite sheet.
The shipped body-map camera and frame are read from the pipeline
metadata. The content release's base images, masks and hit regions are independent.
"""

import json
import math
from pathlib import Path
import sys
from tempfile import TemporaryDirectory

import bpy
import numpy as np

APP = Path(__file__).resolve().parents[1]
PIPELINE = APP.parent / "fitness-automation"
sys.path.insert(0, str(PIPELINE))
from core.body import make_human
from core.clothes import add_clothing
from core.hair import add_hair
from core.look import muscle_material
from core.render import new_scene
from core.studio import camera, studio

model = sys.argv[sys.argv.index("--") + 1]
if model not in ("male", "female"):
    raise ValueError(f"Unknown body-map model: {model}")

# Keep the body-map silhouette and camera, including the distance from the canvas edges.
metadata = json.loads((PIPELINE / "bodymap" / model / "bodymap.json").read_text())
output = APP / "assets/ui/body-map"
output.mkdir(parents=True, exist_ok=True)
focus_dir = output / "tints"
focus_dir.mkdir(exist_ok=True)
bundle = json.loads((APP / "src/content/bundled.json").read_text())["bodymap"]


def load_alpha(path):
    image = bpy.data.images.load(str(path))
    width, height = image.size
    pixels = np.empty(width * height * 4, dtype=np.float32)
    image.pixels.foreach_get(pixels)
    bpy.data.images.remove(image)
    return pixels.reshape(-1, 4)[:, 3]


def write_tints(view, clothing):
    for mask in view["masks"].values():
        destination = focus_dir / f"{mask['sha256']}.png"
        alpha = load_alpha(APP / "assets/content" / mask["path"])
        if np.count_nonzero(alpha * clothing > .1) < 16:
            destination.unlink(missing_ok=True)
            continue
        # Keep the anatomy feathering, with more of the original fabric visible.
        pixels = np.ones((alpha.size, 4), dtype=np.float32)
        pixels[:, 3] = alpha * (1 - .38 * clothing)
        image = bpy.data.images.new("Clothing-aware tint", mask["width"], mask["height"], alpha=True)
        image.pixels.foreach_set(pixels.ravel())
        image.file_format = "PNG"
        image.filepath_raw = str(destination)
        image.save()
        bpy.data.images.remove(image)


def smooth_ramp(tree, value, low, high, start=0, end=1):
    node = tree.nodes.new("ShaderNodeMapRange")
    node.interpolation_type = "SMOOTHSTEP"
    tree.links.new(value, node.inputs["Value"])
    for key, amount in (("From Min", low), ("From Max", high), ("To Min", start), ("To Max", end)):
        node.inputs[key].default_value = amount
    return node.outputs["Result"]


def math_socket(tree, operation, left, right=None):
    node = tree.nodes.new("ShaderNodeMath")
    node.operation = operation
    tree.links.new(left, node.inputs[0])
    if right is not None:
        tree.links.new(right, node.inputs[1])
    return node.outputs[0]


def fade_position(tree):
    position = tree.nodes.new("ShaderNodeNewGeometry").outputs["Position"]
    axes = tree.nodes.new("ShaderNodeSeparateXYZ")
    tree.links.new(position, axes.inputs[0])
    lateral = math_socket(tree, "ABSOLUTE", axes.outputs["X"])
    # Raise the fade slightly around the ears and wrap it off before the face.
    rise = smooth_ramp(tree, lateral, .015, .078, 0, .017)
    height = math_socket(tree, "SUBTRACT", axes.outputs["Z"], rise)
    rear = smooth_ramp(tree, axes.outputs["Y"], -.065, -.018)
    return position, height, rear, lateral


def polish_male_fade(skin_shader, hair):
    # Suppress the overlapping long-hair cards at the nape, then put the
    # close-cropped portion on the scalp so it fades continuously into skin.
    tree = hair.data.materials[0].node_tree
    hair_shader = tree.nodes["Principled BSDF"]
    _, height, rear, _ = fade_position(tree)
    cutoff = smooth_ramp(tree, height, 1.606, 1.66, 1, 0)
    removed = math_socket(tree, "MULTIPLY", cutoff, rear)
    inverse = smooth_ramp(tree, removed, 0, 1, 1, 0)
    alpha = hair_shader.inputs["Alpha"].links[0].from_socket
    tree.links.new(math_socket(tree, "MULTIPLY", alpha, inverse), hair_shader.inputs["Alpha"])

    tree = skin_shader.id_data
    position, height, rear, lateral = fade_position(tree)
    density = smooth_ramp(tree, height, 1.565, 1.659)
    behind_ear = smooth_ramp(tree, lateral, .065, .082, 1, 0)
    density = math_socket(tree, "MULTIPLY", density, math_socket(tree, "MULTIPLY", rear, behind_ear))
    grain = tree.nodes.new("ShaderNodeTexNoise")
    grain.inputs["Scale"].default_value = 420
    grain.inputs["Detail"].default_value = 1
    tree.links.new(position, grain.inputs["Vector"])
    texture = smooth_ramp(tree, grain.outputs["Fac"], .25, .75, .91, 1)
    density = math_socket(tree, "MULTIPLY", density, texture)
    tint = tree.nodes.new("ShaderNodeMixRGB")
    tree.links.new(density, tint.inputs[0])
    tree.links.new(skin_shader.inputs["Base Color"].links[0].from_socket, tint.inputs[1])
    tint.inputs[2].default_value = (.020, .014, .011, 1)
    tree.links.new(tint.outputs[0], skin_shader.inputs["Base Color"])
    tree.links.new(smooth_ramp(tree, density, 0, 1, .09, .01), skin_shader.inputs["Emission Strength"])


scene = new_scene()
body, rig = make_human(gender=float(model == "male"))
body["fitness_body"] = True
scene["fitness_model"] = model
body.data.materials.clear()
# Warm midtones sampled from the approved athlete portraits, adjusted for studio lighting.
tone = (.75, .41, .255) if model == "male" else (.81, .44, .275)
skin = muscle_material(base=tone)
shader = skin.node_tree.nodes["Principled BSDF"]
shader.inputs["Roughness"].default_value = .57
shader.inputs["Specular IOR Level"].default_value = .32
# A little bounced light keeps the face from going grey in shadow.
shader.inputs["Emission Color"].default_value = (*tone, 1)
shader.inputs["Emission Strength"].default_value = .09
shader.inputs["Subsurface Weight"].default_value = .08
shader.inputs["Subsurface Scale"].default_value = .015
body.data.materials.append(skin)

garments = add_clothing(body, rig, model)
for garment in garments:
    fabric = garment.data.materials[0]
    nodes = {node.label: node for node in fabric.node_tree.nodes if node.label}
    nodes["Outer fabric over muscle tint"].inputs[2].default_value = (.032, .046, .059, 1)
    nodes["Solid waistband and hem binding"].inputs[1].default_value = (.065, .38, .36, 1)
hair, = add_hair(body, rig, model)
if model == "male":
    polish_male_fade(shader, hair)

studio(scene, floor=False, transparent=True)
scene.eevee.taa_render_samples = 64
key = scene.objects["key"]
key.data.angle = math.radians(26)
key.data.energy = 1.42
fill = scene.objects["fill"]
fill.data.angle = math.radians(32)
fill.data.energy = 1.08

render = scene.render
render.resolution_x = metadata["width"]
render.resolution_y = metadata["height"]
render.resolution_percentage = 100
render.image_settings.file_format = "WEBP"
render.image_settings.color_mode = "RGBA"
render.image_settings.quality = 93


def set_angle(name, yaw):
    framing = metadata["camera"]
    scene.camera = camera(scene, name, framing["target"], yaw, ortho=framing["ortho_scale"])
    key.rotation_euler = (math.radians(44), 0, math.radians(yaw - 32))
    fill.rotation_euler = (math.radians(69), 0, math.radians(yaw + 15))


def render_turn():
    config = json.loads((output / "turn.json").read_text())
    columns, rows = config["columns"], config["rows"]
    width, height = config["frameWidth"], config["frameHeight"]
    frames = columns * rows
    sheet = np.empty((rows * height, columns * width, 4), dtype=np.float32)
    render.resolution_x = width
    render.resolution_y = height
    render.image_settings.file_format = "PNG"
    front, back = (metadata["views"][side]["yaw_deg"] for side in ("front", "back"))
    with TemporaryDirectory() as temporary:
        frame_path = Path(temporary) / "frame.png"
        render.filepath = str(frame_path)
        for index in range(frames):
            set_angle(f"Turn {index + 1}", front + (back - front) * index / (frames - 1))
            bpy.ops.render.render(write_still=True)
            frame = bpy.data.images.load(str(frame_path))
            pixels = np.empty(width * height * 4, dtype=np.float32)
            frame.pixels.foreach_get(pixels)
            bpy.data.images.remove(frame)
            # Blender stores pixels from the bottom. Playback reads the grid from the top.
            row = (rows - 1 - index // columns) * height
            col = (index % columns) * width
            sheet[row:row + height, col:col + width] = pixels.reshape(height, width, 4)
    image = bpy.data.images.new("Body-map turn", columns * width, rows * height, alpha=True)
    image.pixels.foreach_set(sheet.ravel())
    image.file_format = "WEBP"
    image.filepath_raw = str(output / f"{model}-turn.webp")
    image.save()


if "--turn" in sys.argv:
    render_turn()
    sys.exit(0)


for side, view in metadata["views"].items():
    set_angle(side, view["yaw_deg"])
    render.filepath = str(output / f"{model}-{side}.webp")
    bpy.ops.render.render(write_still=True)

    # The garments use the same camera and geometry as the beauty pass. Render their
    # alpha with the rest of the model hidden so the attenuation follows the seams.
    objects = [obj for obj in scene.objects if obj.type in {"MESH", "CURVES", "CURVE"}
               and obj not in garments and not obj.hide_render]
    for obj in objects:
        obj.hide_render = True
    with TemporaryDirectory() as temporary:
        matte = Path(temporary) / "clothing.png"
        render.image_settings.file_format = "PNG"
        render.filepath = str(matte)
        bpy.ops.render.render(write_still=True)
        write_tints(bundle[model][side], load_alpha(matte))
    render.image_settings.file_format = "WEBP"
    for obj in objects:
        obj.hide_render = False

hashes = {mask["sha256"] for views in bundle.values() for view in views.values()
          for mask in view["masks"].values()}
entries = [f'  "{key}": require("../../assets/ui/body-map/tints/{key}.png"),'
           for key in sorted(hashes) if (focus_dir / f"{key}.png").exists()]
(APP / "src/components/bodyMapTints.ts").write_text(
    "// Generated by scripts/render_body_map_skin.py.\n"
    "export const bodyMapTints: Partial<Record<string, number>> = {\n"
    + "\n".join(entries) + "\n};\n"
)

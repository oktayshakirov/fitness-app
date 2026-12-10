"""Render alternate body-map materials on the existing tap-map geometry.

Run from the app root with the fitness-automation Blender profile active:
  Blender -b --python-exit-code 1 --python scripts/render_body_map_skin.py -- male
Repeat for female. The shipped body-map camera and frame are read from the pipeline
metadata. The content release's base images, masks and hit regions are independent.
"""

import json
import math
from pathlib import Path
import sys

import bpy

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

scene = new_scene()
body, rig = make_human(gender=float(model == "male"))
body["fitness_body"] = True
scene["fitness_model"] = model
body.data.materials.clear()
tone = (.57, .327, .22) if model == "male" else (.62, .377, .273)
skin = muscle_material(base=tone)
shader = skin.node_tree.nodes["Principled BSDF"]
shader.inputs["Roughness"].default_value = .54
shader.inputs["Subsurface Weight"].default_value = .08
shader.inputs["Subsurface Scale"].default_value = .015
body.data.materials.append(skin)

garments = add_clothing(body, rig, model)
for garment in garments:
    fabric = garment.data.materials[0]
    nodes = {node.label: node for node in fabric.node_tree.nodes if node.label}
    nodes["Outer fabric over muscle tint"].inputs[2].default_value = (.032, .046, .059, 1)
    nodes["Solid waistband and hem binding"].inputs[1].default_value = (.065, .38, .36, 1)
add_hair(body, rig, model)

studio(scene, floor=False, transparent=True)
scene.eevee.taa_render_samples = 64
key = scene.objects["key"]
key.data.angle = math.radians(26)
key.data.energy = 1.35
fill = scene.objects["fill"]
fill.data.angle = math.radians(32)
fill.data.energy = .75

render = scene.render
render.resolution_x = metadata["width"]
render.resolution_y = metadata["height"]
render.resolution_percentage = 100
render.image_settings.file_format = "WEBP"
render.image_settings.color_mode = "RGBA"
render.image_settings.quality = 93

for side, view in metadata["views"].items():
    yaw = view["yaw_deg"]
    framing = metadata["camera"]
    scene.camera = camera(scene, side, framing["target"], yaw, ortho=framing["ortho_scale"])
    # Both sides get the same soft key and camera-side fill.
    key.rotation_euler = (math.radians(40), 0, math.radians(yaw - 32))
    fill.rotation_euler = (math.radians(50), 0, math.radians(yaw + 42))
    render.filepath = str(output / f"{model}-{side}.webp")
    bpy.ops.render.render(write_still=True)

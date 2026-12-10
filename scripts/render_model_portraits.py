"""Render picker portraits with the same model, rig and equipment as exercise videos.

Run from the app root with the fitness-automation Blender profile active:
  Blender -b --python scripts/render_model_portraits.py -- male /tmp/model-references
Repeat for female. Output contains the full portrait and the avatar crop.
"""
from pathlib import Path
import math
import sys
from unittest.mock import patch

import bpy
from mathutils import Vector

APP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(APP.parent / "fitness-automation"))
from core.body import make_human
from core.clothes import add_clothing, _shell, fabric_material
from core.hair import add_hair
from core.look import muscle_material
from core.render import new_scene
from core.solver import Poser
from core.studio import camera, studio
from motion.patterns.arm_isolation import Pattern

model = sys.argv[sys.argv.index("--") + 1]
assert model in ("male", "female")
male = model == "male"
out = Path(sys.argv[sys.argv.index("--") + 2]).resolve()
out.mkdir(parents=True, exist_ok=True)
scene = new_scene()
body, rig = make_human(gender=float(male))
body.data.materials.clear()
skin = muscle_material(base=(.29, .145, .09) if male else (.42, .239, .161))
skin_shader = skin.node_tree.nodes["Principled BSDF"]
skin_shader.inputs["Subsurface Weight"].default_value = .1
skin_shader.inputs["Roughness"].default_value = .52
body.data.materials.append(skin)
garments = add_clothing(body, rig, model, refinement=2)
if male:
    shoulder = rig.data.bones["upperarm01.L"].head_local.z
    def singlet_neck(x, height):
        return height - .060 + min(1.0, abs(x) / .12)**2 * .12

    with patch("core.clothes.bra_neck", singlet_neck):
        garments.append(_shell(body, "Training singlet", fabric_material(),
                               (shoulder - .44, shoulder + .10),
                               top=True, shoulder=shoulder, refinement=2))

# Keep the fabric grain and bound seams from the exercise outfits.
for index, garment in enumerate(garments):
    garment.modifiers["Final skin clearance"].offset = .003
    fabric = garment.data.materials[0].copy()
    garment.data.materials[0] = fabric
    tint = (.026, .089, .104) if index == 0 else (.042, .239, .232)
    nodes = {node.label: node for node in fabric.node_tree.nodes if node.label}
    nodes["Outer fabric over muscle tint"].inputs[2].default_value = (*tint, 1)
    nodes["Solid waistband and hem binding"].inputs[1].default_value = (*(c * .52 for c in tint), 1)
add_hair(body, rig, model)
poser = Poser(rig)
poser.reset()
Pattern(poser, dict(joint="shoulder", plane=10, elev=[11, 11], elbow=13,
                    palm="in", fingers="relaxed")).pose(0)
for side in ("L", "R"):
    poser.curl_fingers(side, deg=(12, 20, 14), thumb=(6, 10, 6))

studio(scene, floor=False, transparent=True)
for name, rotation in (("Rim left", 38), ("Rim right", -38)):
    lamp = bpy.data.lights.new(name, "SUN")
    lamp.energy = 1.15
    lamp.angle = math.radians(12)
    rim = bpy.data.objects.new(name, lamp)
    scene.collection.objects.link(rim)
    rim.rotation_euler = (math.radians(-62), 0, math.radians(rotation))

render = scene.render
render.image_settings.file_format = "PNG"
render.image_settings.color_mode = "RGBA"
for kind, target, span, size in [
    ("body", (0, 0, .87), 1.85, (600, 900)),
    ("profile", (0, -.015, 1.52 if male else 1.46), .44, (256, 256)),
]:
    scene.camera = camera(scene, kind, target, 12, ortho=span, height=target[2])
    render.resolution_x, render.resolution_y = size
    render.resolution_percentage = 100
    render.filepath = str(out / f"{model}-{kind}.png")
    bpy.ops.render.render(write_still=True)

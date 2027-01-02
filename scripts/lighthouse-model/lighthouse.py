# Builds the lighthouse of the Demo Book in Blender and exports it as glTF, as File > Export > glTF 2.0 does:
#
#   blender --background --factory-startup --python scripts/lighthouse-model/lighthouse.py -- <file>.glb [<file>.png]
#
# The starter holds the result as static/assets/media/blyss/books/demo/lighthouse.glb. A second file gets a picture of it.
# Made with Blender 4.0.2. Blender points up with Z; the export turns this to Y, as glTF has it.
import math
import random
import sys

import bpy

target, *pictures = sys.argv[sys.argv.index("--") + 1:]
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)


def material(name, colour, roughness=.8, glow=0):
    made = bpy.data.materials.new(name)
    made.use_nodes = True
    shader = made.node_tree.nodes["Principled BSDF"]
    linear = [((part + .055) / 1.055) ** 2.4 if part > .04045 else part / 12.92 for part in (int(colour[at:at + 2], 16) / 255 for at in (0, 2, 4))]
    shader.inputs["Base Color"].default_value = (*linear, 1)
    shader.inputs["Roughness"].default_value = roughness
    if glow:
        shader.inputs["Emission Color"].default_value = (*linear, 1)
        shader.inputs["Emission Strength"].default_value = glow
    return made


white, red, dark = material("White", "f4f1ea"), material("Red", "c8402f"), material("Dark", "2b3a4a", .5)
light, rock, grass = material("Light", "ffd37a", .3, .9), material("Rock", "8a8378", 1), material("Grass", "6f9a5c", 1)
sea, foam, wood = material("Sea", "2f7fa8", .25), material("Foam", "d8eef4", .6), material("Wood", "6b4a32")


def finish(name, made, smooth=False):
    thing = bpy.context.object
    thing.name = name
    thing.data.materials.append(made)
    if smooth:
        bpy.ops.object.shade_smooth()
        thing.data.use_auto_smooth = True
        thing.data.auto_smooth_angle = math.radians(35)
    return thing


def cone(name, made, low, high, bottom, top, sides=32, at=(0, 0), smooth=True):
    bpy.ops.mesh.primitive_cone_add(vertices=sides, radius1=low, radius2=high, depth=top - bottom, location=(*at, (bottom + top) / 2))
    return finish(name, made, smooth)


def box(name, made, size, at, turn=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=at, rotation=(0, 0, turn))
    bpy.context.object.scale = size
    return finish(name, made)


def stone(name, made, size, at, rough, detail=3):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=detail, radius=1, location=at)
    for vertex in bpy.context.object.data.vertices:
        vertex.co *= 1 + random.uniform(-rough, rough)
    bpy.context.object.scale = size
    return finish(name, made)


# The island
cone("Sea", sea, 4.6, 4.6, -.25, 0, 64)
cone("Foam", foam, 2.95, 2.85, 0, .03, 40)
stone("Island", rock, (2.7, 2.5, .95), (0, 0, 0), .07)
stone("Meadow", grass, (2.0, 1.85, .5), (.1, 0, .62), .03)
for number in range(7):
    angle = number * 2.4
    size = random.uniform(.16, .34)
    stone(f"Stone {number + 1}", rock, (size, size * .8, size * .7), (3.1 * math.cos(angle), 3 * math.sin(angle), .02), .12, 2)

# The tower, from the ground to the vane
base, step = .95, .62
width = lambda height: .78 - .055 * height
for ring in range(6):
    cone(f"Ring {ring + 1}", (white, red)[ring % 2], width(ring * step), width((ring + 1) * step), base + ring * step, base + (ring + 1) * step)
top = base + 6 * step
cone("Gallery", dark, .82, .86, top, top + .1)
for post in range(12):
    angle = post * math.pi / 6
    cone(f"Post {post + 1}", dark, .02, .02, top + .1, top + .42, 6, (.79 * math.cos(angle), .79 * math.sin(angle)))
bpy.ops.mesh.primitive_torus_add(major_radius=.79, minor_radius=.025, major_segments=36, minor_segments=6, location=(0, 0, top + .42))
finish("Rail", dark, True)
cone("Lamp", light, .36, .36, top + .1, top + .7, 12, smooth=False)
for bar in range(6):
    angle = bar * math.pi / 3
    cone(f"Bar {bar + 1}", dark, .025, .025, top + .1, top + .7, 6, (.38 * math.cos(angle), .38 * math.sin(angle)))
cone("Roof", red, .52, .05, top + .7, top + 1.15)
bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=.08, location=(0, 0, top + 1.2))
finish("Vane", dark, True)
box("Door", wood, (.1, .34, .62), (.76, 0, base + .36))
for floor in (1.6, 2.9):
    box("Window", dark, (.1, .17, .26), (width(floor), 0, base + floor))

# The house of the keeper
home = (-.95, -.95)
turn = math.radians(45)
box("House", white, (1.05, .8, .62), (*home, 1.3), turn)
bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=.84, radius2=0, depth=.52, location=(*home, 1.87), rotation=(0, 0, turn + math.radians(45)))
finish("House roof", red)
box("Chimney", rock, (.14, .14, .4), (home[0] - .2, home[1] + .1, 1.95), turn)

bpy.ops.export_scene.gltf(filepath=target, export_format="GLB", export_apply=True, export_texcoords=False, export_yup=True)

if pictures:
    scene = bpy.context.scene
    bpy.ops.object.light_add(type="SUN", rotation=(math.radians(50), 0, math.radians(40)))
    bpy.context.object.data.energy = 3
    bpy.ops.object.camera_add(location=(13, -11, 7.5), rotation=(math.radians(70), 0, math.radians(50)))
    scene.camera = bpy.context.object
    scene.world = bpy.data.worlds.new("World")
    scene.world.color = (.5, .6, .7)
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 16
    scene.cycles.use_denoising = False
    scene.render.resolution_x, scene.render.resolution_y = 800, 600
    scene.render.filepath = pictures[0]
    bpy.ops.render.render(write_still=True)

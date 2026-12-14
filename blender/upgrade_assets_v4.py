"""V4 milestone 2: import existing local assets into the saved blockout.
Run this script in Blender with studio_v4_layout.blend open.
Saves a separate studio_v4_assets.blend. Original layout remains unchanged on disk.
Model orientations and materials still need visual review.
"""
import bpy
import math
from pathlib import Path
from mathutils import Vector

source = Path(bpy.data.filepath)
if source.name != 'studio_v4_layout.blend' or not source.is_file():
    raise RuntimeError('Open the saved studio_v4_layout.blend before running this upgrade.')
models = source.parent.parent.parent / 'assets' / 'models'
required = ['chair-executive.glb', 'crt.glb', 'wall-speaker.glb']
for filename in required:
    if not (models / filename).is_file():
        raise FileNotFoundError(str(models / filename))

def bounds(objects):
    points = [obj.matrix_world @ Vector(corner)
              for obj in objects if obj.type == 'MESH'
              for corner in obj.bound_box]
    if not points:
        raise RuntimeError('Imported asset has no mesh bounds')
    lo = Vector(tuple(min(p[i] for p in points) for i in range(3)))
    hi = Vector(tuple(max(p[i] for p in points) for i in range(3)))
    return lo, hi

def import_prop(filename, label, center_xy, base_z, height, max_width, angle=0):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(models / filename))
    imported = [obj for obj in bpy.data.objects if obj not in before]
    root = bpy.data.objects.new(label, None)
    bpy.context.scene.collection.objects.link(root)
    root.empty_display_size = .12
    root['asset_source'] = filename
    for obj in imported:
        if obj.parent not in imported:
            world = obj.matrix_world.copy()
            obj.parent = root
            obj.matrix_world = world
    root.rotation_euler.z = angle
    bpy.context.view_layer.update()
    lo, hi = bounds(imported)
    factor = min(height / max(hi.z-lo.z, .0001),
                 max_width / max(hi.x-lo.x, .0001))
    root.scale = (factor, factor, factor)
    bpy.context.view_layer.update()
    lo, hi = bounds(imported)
    root.location += Vector((center_xy[0]-(lo.x+hi.x)/2,
                             center_xy[1]-(lo.y+hi.y)/2,
                             base_z-lo.z))
    bpy.context.view_layer.update()
    return root

def hide_placeholders(names, prefixes=()):
    for obj in bpy.data.objects:
        if obj.name in names or any(obj.name.startswith(p) for p in prefixes):
            obj.hide_render = True
            obj.hide_set(True)

# Orientation assumptions: glTF front maps to Blender -Y.
# Chair faces the desk (+Y), CRT and speaker face camera (-Y).
# Check these visually before treating the assets as approved.
chair = import_prop('chair-executive.glb', 'V4 imported executive chair',
                    (-2.98,-1.82), .04, 1.26, .84, math.pi)
hide_placeholders({'chair rolling base','chair gas cylinder','chair seat','chair mesh back'},
                  ('chair armrest',))

crt = import_prop('crt.glb', 'V4 imported CRT', (.15,.12), .828, .93, 1.23)
hide_placeholders({'CRT base','CRT housing','CRT glass','arcade track',
                   'original red arcade character','1ST','LAP 1/3','RETRO ARCADE'},
                  ('arcade lane marker','CRT front button'))

speaker = import_prop('wall-speaker.glb', 'V4 imported bookshelf speaker',
                        (-1.91,1.02), 2.695, .58, .42)
hide_placeholders({'left bookshelf speaker','speaker cone','speaker tweeter'})

# Pack imported textures for portability; keep original blockout file untouched.
bpy.ops.file.pack_all()
scene = bpy.context.scene
scene.render.filepath = str(source.parent / 'studio_v4_assets_preview.png')
bpy.ops.wm.save_as_mainfile(filepath=str(source.parent / 'studio_v4_assets.blend'))
print('Asset pass saved. Press F12 to inspect the model orientations and scale.')

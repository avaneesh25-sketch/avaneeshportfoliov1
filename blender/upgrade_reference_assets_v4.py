"""Replace two V4 props without rebuilding the room.
Open output/studio_v4_detail.blend first, then run this script.
Original objects are retained but hidden; original .blend is never overwritten.
"""
import bpy
import math
from pathlib import Path
from mathutils import Vector

if not bpy.data.filepath or Path(bpy.data.filepath).name != 'studio_v4_detail.blend':
    raise RuntimeError('Open blender/output/studio_v4_detail.blend first.')
source = Path(bpy.data.filepath).resolve()
models = source.parent.parent.parent / 'assets' / 'models'
def asset(*names):
    for name in names:
        p = models / name
        if p.is_file():
            return p
    raise FileNotFoundError('Missing asset in ' + str(models) + ': ' + ', '.join(names))

chair_file = asset('chair-mesh-v4.glb', 'office-task-chair-with-mesh-back-and-armrests.glb')
plant_file = asset('plant-v4.glb', 'polyhaven-potted-plant-02.glb')

chair_root = bpy.data.objects.get('ergonomic office chair')
old_chair = ([chair_root] + list(chair_root.children_recursive)) if chair_root else [
    o for o in bpy.context.scene.objects if o.name.startswith(
        ('chair gas lift', 'chair seat', 'chair back', 'chair arm support',
         'chair armrest', 'chair spoke', 'chair caster'))]
old_plant = [o for o in bpy.context.scene.objects if o.name.startswith('foreground broadleaf plant')]
if not old_chair or not old_plant:
    raise RuntimeError('Original chair or foreground plant not found; no changes saved.')

def bounds(objects):
    bpy.context.view_layer.update()
    pts = [o.matrix_world @ Vector(c) for o in objects
           if o.type in {'MESH', 'CURVE', 'SURFACE'} for c in o.bound_box]
    if not pts:
        raise RuntimeError('No geometry found for bounds.')
    return (Vector(tuple(min(v[i] for v in pts) for i in range(3))),
            Vector(tuple(max(v[i] for v in pts) for i in range(3))))

def replace_asset(path, name, originals, angle, anchor=None):
    lo, hi = bounds(originals)
    old_size = hi - lo
    target = Vector(anchor) if anchor is not None else Vector(((lo.x+hi.x)/2, (lo.y+hi.y)/2, lo.z))
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(path))
    imported = [o for o in bpy.data.objects if o not in before]
    if not any(o.type == 'MESH' for o in imported):
        raise RuntimeError('No mesh imported from ' + path.name)
    root = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(root)
    bpy.context.view_layer.update()
    for obj in imported:
        if obj.parent not in imported:
            world = obj.matrix_world.copy()
            obj.parent = root
            obj.matrix_world = world
    root.rotation_euler.z = angle
    a, b = bounds(imported)
    size = b-a
    if min(size) <= 0.00001:
        raise RuntimeError('Invalid model dimensions: ' + path.name)
    # Fit to original height, with modest horizontal tolerance to avoid collisions.
    scale = min(old_size.z/size.z, 1.15*old_size.x/size.x, 1.15*old_size.y/size.y)
    root.scale = (scale,)*3
    a, b = bounds(imported)
    root.location += Vector((target.x-(a.x+b.x)/2, target.y-(a.y+b.y)/2, target.z-a.z))
    a, b = bounds(imported)
    print(name, 'dimensions (m):', tuple(round(v, 3) for v in b-a))
    return root

before_all = set(bpy.data.objects)
try:
    new_chair = replace_asset(chair_file, 'V4 mesh office chair', old_chair,
                              math.pi+1.32, (-.89,-1.73,.045))
    new_plant = replace_asset(plant_file, 'V4 foreground potted plant', old_plant,
                              0.0, (-2.98,-2.28,0.0))
    bpy.ops.file.pack_all()
except Exception:
    for o in list(bpy.data.objects):
        if o not in before_all:
            bpy.data.objects.remove(o, do_unlink=True)
    raise

for obj in old_chair + old_plant:
    obj.hide_render = True
    obj.hide_viewport = True
bpy.context.view_layer.update()
scene = bpy.context.scene
scene.render.filepath = str(source.parent / 'studio_v4_asset_upgrade.png')
destination = source.parent / 'studio_v4_asset_upgrade.blend'
bpy.ops.wm.save_as_mainfile(filepath=str(destination))
print('V4 asset upgrade saved:', destination)
print('Press F12 to render. Original room file remains unchanged.')

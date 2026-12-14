"""V8 full-body first-person preview with Mixamo X Bot and Zombie Walk.
Open the saved V7 complete scene. Original room and V7 file are preserved.
Put X Bot.fbx and Zombie Walk.fbx in assets/animations or Downloads.
The character and animation assets are not redistributed in this repository.
"""
import bpy, math
from pathlib import Path
from mathutils import Vector, Matrix

source = Path(bpy.data.filepath).resolve()
if source.name != 'studio_v7_zombie_complete.blend':
    raise RuntimeError('Open studio_v7_zombie_complete.blend first.')
dest = source.parent / 'studio_v8_full_body.blend'
if dest.exists():
    raise RuntimeError('V8 already exists. Open it instead of rebuilding.')
scene = bpy.context.scene
guide = scene.camera
if not guide:
    raise RuntimeError('Existing walking camera not found.')
asset_dir = source.parents[2] / 'assets' / 'animations'
def locate(names):
    for folder in (asset_dir, Path.home() / 'Downloads'):
        for name in names:
            p = folder / name
            if p.is_file():
                return p
    raise FileNotFoundError('Place ' + names[0] + ' in ' + str(asset_dir))
model_path = locate(['X Bot.fbx','X Bot(1).fbx','X Bot (1).fbx'])
walk_path = locate(['Zombie Walk.fbx','Zombie Walk(1).fbx','Zombie Walk (1).fbx','Zombie Walk (1)(1).fbx'])

def import_fbx(path):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.fbx(filepath=str(path), use_anim=True, automatic_bone_orientation=False)
    objs = list(set(bpy.data.objects) - before)
    rigs = [o for o in objs if o.type == 'ARMATURE']
    if len(rigs) != 1:
        raise RuntimeError('Expected one armature in ' + str(path))
    return objs, rigs[0]

model_objs, rig = import_fbx(model_path)
meshes = [o for o in model_objs if o.type == 'MESH']
if not meshes:
    raise RuntimeError('X Bot model must be exported With Skin.')
if not all(any(m.type=='ARMATURE' and m.object==rig for m in o.modifiers) for o in meshes):
    raise RuntimeError('Unexpected mesh binding in X Bot.')
rig.animation_data_clear()
bpy.context.view_layer.update()
def bone(suffix):
    found = [b for b in rig.data.bones if b.name.split(':')[-1] == suffix]
    if len(found) != 1:
        raise RuntimeError('Expected bone ' + suffix)
    return found[0]
def rest(suffix):
    return rig.matrix_world @ bone(suffix).head_local
def posed(suffix):
    return rig.matrix_world @ rig.pose.bones[bone(suffix).name].head

# Measure the actual imported character before changing scale or orientation.
bounds = [o.matrix_world @ Vector(v) for o in meshes for v in o.bound_box]
floor = min(v.z for v in bounds)
height = max(v.z for v in bounds) - floor
if height <= 0.001:
    raise RuntimeError('Invalid character height.')
factor = 1.75 / height
forward = ((rest('LeftToeBase')-rest('LeftFoot')) + (rest('RightToeBase')-rest('RightFoot')))/2
forward.z=0
if forward.length < .001:
    raise RuntimeError('Cannot determine character forward axis.')
forward.normalize()
scene.frame_set(scene.frame_start)
heading = guide.matrix_world.to_quaternion() @ Vector((0,0,-1))
heading.z=0
heading.normalize()
yaw = math.atan2(heading.y,heading.x)-math.atan2(forward.y,forward.x)

# Import the matching animation-only skeleton and transfer its action slot.
motion_objs, motion_rig = import_fbx(walk_path)
if set(rig.data.bones.keys()) != set(motion_rig.data.bones.keys()):
    raise RuntimeError('Animation skeleton differs from X Bot.')
ad = motion_rig.animation_data
if not ad or not ad.action:
    raise RuntimeError('No walk action found in FBX.')
action = ad.action
slot = getattr(ad,'action_slot',None)
action.name = 'V8 Zombie Walk | Mixamo'
action.use_fake_user=True
rig.animation_data_create()
rig.animation_data.action=action
if slot is not None:
    rig.animation_data.action_slot=slot
for o in motion_objs:
    bpy.data.objects.remove(o,do_unlink=True)

collection = bpy.data.collections.new('V8 FULL BODY PLAYER')
scene.collection.children.link(collection)
root = bpy.data.objects.new('V8 player movement root',None)
collection.objects.link(root)
for o in model_objs:
    if o.parent not in model_objs:
        world=o.matrix_world.copy()
        o.parent=root
        o.matrix_parent_inverse=Matrix.Identity(4)
        o.matrix_world=world
    for c in list(o.users_collection):
        c.objects.unlink(o)
    collection.objects.link(o)
root.scale=(factor,)*3
root.rotation_euler.z=yaw
base_loc=Vector((0,0,-floor*factor))
root.location=base_loc
bpy.context.view_layer.update()

# Hide only the first-person head geometry, not the skeleton or body.
# The mask is reversible for later third-person previews.
masked=0
for o in meshes:
    ids={g.index for g in o.vertex_groups if g.name.split(':')[-1] in ('Head','HeadTop_End')}
    verts=[v.index for v in o.data.vertices if sum(g.weight for g in v.groups if g.group in ids) > .5]
    if verts:
        vg=o.vertex_groups.new(name='V8 first person head mask')
        vg.add(verts,1.0,'REPLACE')
        mod=o.modifiers.new('V8 hide head in first person','MASK')
        mod.vertex_group=vg.name
        mod.invert_vertex_group=True
        masked+=len(verts)
if not masked:
    raise RuntimeError('No head-weighted vertices found; cannot safely place eye camera.')

# Hide the detached V5/V6/V7 arm objects. Keep all room objects intact.
for name in ('Left arm swing pivot','Right arm swing pivot','V6 anatomical viewmodel'):
    o=bpy.data.objects.get(name)
    if o:
        for child in [o]+list(o.children_recursive):
            child.hide_render=True
            child.hide_viewport=True

camera=guide.copy()
camera.data=guide.data.copy()
camera.animation_data_clear()
camera.parent=None
camera.name='V8 EYE LEVEL CAMERA'
collection.objects.link(camera)
camera.rotation_mode='QUATERNION'
camera.data.clip_start=.025
camera.data.shift_x=0
camera.data.shift_y=0
start,end=[int(round(x)) for x in action.frame_range]
scene.frame_start=start
scene.frame_end=end
scene.render.fps=30

# Reuse the existing safe walking path, cancel the clip's horizontal root
# displacement and place the camera near the animated eyes.
for f in range(start,end+1):
    scene.frame_set(f)
    root.location=base_loc
    bpy.context.view_layer.update()
    hip=posed('Hips')
    target=guide.matrix_world.translation.copy()
    root.location=base_loc+Vector((target.x-hip.x,target.y-hip.y,0))
    root.keyframe_insert(data_path='location',frame=f)
    bpy.context.view_layer.update()
    head=posed('Head')
    top=posed('HeadTop_End')
    eye=head.lerp(top,.65)+heading*.085
    camera.location=eye
    camera.rotation_quaternion=guide.matrix_world.to_quaternion()
    camera.keyframe_insert(data_path='location',frame=f)
    camera.keyframe_insert(data_path='rotation_quaternion',frame=f)

scene.camera=camera
rig.show_in_front=False
scene.frame_set(min(start+10,end))
bpy.context.view_layer.update()
scene.render.filepath=str(source.parent/'studio_v8_full_body.png')
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            area.spaces.active.overlay.show_overlays=False
            area.spaces.active.region_3d.view_perspective='CAMERA'
bpy.ops.wm.save_as_mainfile(filepath=str(dest))
print('V8 FULL BODY SAVED:',dest)
print('Character height target: 1.75m | Bones:',len(rig.data.bones),'| Head vertices masked:',masked)
print('Walk frames:',start,end,'| Eye camera:',tuple(round(v,3) for v in camera.location))
print('Preview the camera and walking motion before rendering.')

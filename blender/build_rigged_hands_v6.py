"""V6 anatomical arm preview using David Fischer's First Person Hands rig.
Source: https://sketchfab.com/3d-models/first-person-hands-rigged-547a45535f0c4fe787948f7a7a6a88db
Attribution: David Fischer; CC BY (verify original listing before publication).
Open studio_v5_first_person.blend before running. Saves a separate V6 file.
"""
import bpy, math
from pathlib import Path
from mathutils import Vector, Matrix

if Path(bpy.data.filepath).name != 'studio_v5_first_person.blend':
    raise RuntimeError('Open studio_v5_first_person.blend first.')
source = Path(bpy.data.filepath).resolve()
dest = source.parent / 'studio_v6_rigged_hands.blend'
if dest.exists():
    raise RuntimeError('V6 already exists; rename it before rebuilding.')
asset = Path.home() / 'Downloads' / 'first-person-hands-rigged' / 'source' / 'fa9cbf29f5ec44938854b5fcea3aca88' / 'fps-hands.blend'
if not asset.is_file():
    raise FileNotFoundError(str(asset))
scene = bpy.context.scene
camera = scene.camera
if not camera or camera.name != 'V5 WALKING CAMERA':
    raise RuntimeError('V5 walking camera not found.')
old = [bpy.data.objects.get(n) for n in ('Left arm swing pivot','Right arm swing pivot')]
if not all(old):
    raise RuntimeError('V5 procedural arms not found.')
if bpy.data.objects.get('V6 anatomical viewmodel'):
    raise RuntimeError('V6 objects already exist in memory. Reopen the saved V5 file.')

with bpy.data.libraries.load(str(asset), link=False) as (src, dst):
    names = ['basicRig','basicRig:Body']
    if not all(n in src.objects for n in names):
        raise RuntimeError('Expected rig and mesh not found in source.')
    dst.objects = names
rig, mesh = dst.objects
if rig.type != 'ARMATURE' or mesh.type != 'MESH':
    raise RuntimeError('Unexpected source object types.')
collection = bpy.data.collections.new('V6 ANATOMICAL HANDS')
scene.collection.children.link(collection)
for o in (rig, mesh):
    collection.objects.link(o)
    o.hide_viewport = False
    o.hide_render = False
    o.hide_set(False)
    if o.parent and o.parent not in (rig, mesh):
        raise RuntimeError('Unexpected source parent; reopen V5 without saving.')
bpy.context.view_layer.update()
rig.show_in_front = False
required = [n+'.'+s for s in ('L','R') for n in ('upper_arm','forearm','hand')]
if not all(n in rig.pose.bones for n in required):
    raise RuntimeError('Required arm bones missing.')
if not any(m.type == 'ARMATURE' and m.object == rig for m in mesh.modifiers):
    raise RuntimeError('Mesh is not bound to appended armature.')

# Keep the source finger pose. Only the imported rig's animation is replaced.
base = {p.name:p.matrix_basis.copy() for p in rig.pose.bones}
rig.animation_data_clear()
for p in rig.pose.bones:
    p.rotation_mode = 'QUATERNION'
    p.matrix_basis = base[p.name]
bpy.context.view_layer.update()
shoulders = [rig.matrix_world @ rig.pose.bones['upper_arm.'+s].head for s in ('L','R')]
center = (shoulders[0]+shoulders[1])/2
upper = rig.pose.bones['upper_arm.R']
length = ((rig.matrix_world @ upper.tail)-(rig.matrix_world @ upper.head)).length
if length < .0001:
    raise RuntimeError('Invalid source bone length.')
scale = .30 / length
# Source -X is anatomical right, -Y forward, +Z up.
# Camera local +X right, +Y up, -Z forward.
axis = Matrix(((-1,0,0),(0,0,1),(0,1,0)))
transform = (axis * scale).to_4x4()
# Deliberate viewmodel offset: arms are placed ahead of the camera to keep
# occasional hand swings visible without obscuring the middle of the screen.
transform.translation = Vector((0,-.08,-.48)) - axis @ center * scale
root = bpy.data.objects.new('V6 anatomical viewmodel', None)
collection.objects.link(root)
root.parent = camera
root.matrix_basis = transform
worlds = {o:o.matrix_world.copy() for o in (rig,mesh)}
for o in (rig,mesh):
    if o.parent not in (rig,mesh):
        o.parent = root
        o.matrix_parent_inverse = Matrix.Identity(4)
        o.matrix_basis = worlds[o]
bpy.context.view_layer.update()

# Aim each bone in armature coordinates while preserving its existing roll
# as far as possible. No edits to the source .blend or rest skeleton.
def aim_bone(name, direction):
    p = rig.pose.bones[name]
    target = rig.matrix_world.to_3x3().inverted() @ (camera.matrix_world.to_3x3() @ Vector(direction))
    current = p.tail-p.head
    q = current.normalized().rotation_difference(target.normalized())
    mat = q.to_matrix().to_4x4() @ p.matrix
    mat.translation = p.head.copy()
    p.matrix = mat
    bpy.context.view_layer.update()

for name in required:
    for constraint in rig.pose.bones[name].constraints:
        if not constraint.mute:
            print('V6 active constraint:',name,constraint.name)

start,end = scene.frame_start,scene.frame_end
for f in range(start,end+1):
    scene.frame_set(f)
    t=(f-start)/max(1,end-start)
    envelope=min(1,t/.13,(1-t)/.13)
    wave=math.sin(math.tau*3*t)*envelope
    for p in rig.pose.bones:
        p.matrix_basis=base[p.name]
    bpy.context.view_layer.update()
    for side,sign in (('R',1),('L',-1)):
        s=wave*sign
        aim_bone('upper_arm.'+side,(sign*.10,-.96+.13*s,-.22-.34*s))
        aim_bone('forearm.'+side,(-sign*.035,-.38+.28*s,-.92-.08*s))
        aim_bone('hand.'+side,(-sign*.035,-.32+.14*s,-.95))
    for name in required:
        rig.pose.bones[name].keyframe_insert(data_path='rotation_quaternion',frame=f)

# Hide only procedural arm hierarchies, never the camera.
for pivot in old:
    for o in [pivot]+list(pivot.children_recursive):
        o.hide_render=True
        o.hide_viewport=True
scene.frame_set(start+10)
scene.render.filepath=str(source.parent/'studio_v6_rigged_hands.png')
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(dest))
print('V6 RIGGED HANDS SAVED:',dest)
print('Scale:',round(scale,4),'| Preview frame:',scene.frame_current)
print('Use camera view and play; render a frame with F12.')

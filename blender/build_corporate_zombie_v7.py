"""V7 Corporate Zombie: non-gory first-person arm animation.
Open studio_v6_rigged_hands.blend. Save to a separate V7 project.
Arm mesh: David Fischer, First Person Hands (rigged), Sketchfab.
https://sketchfab.com/3d-models/first-person-hands-rigged-547a45535f0c4fe787948f7a7a6a88db
Verify license and retain attribution before publishing.
"""
import bpy, math
from pathlib import Path
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

source = Path(bpy.data.filepath)
if source.name != 'studio_v6_rigged_hands.blend':
    raise RuntimeError('Open studio_v6_rigged_hands.blend first.')
dest = source.parent / 'studio_v7_corporate_zombie.blend'
if dest.exists():
    raise RuntimeError('V7 already exists. Open it instead of rebuilding.')
scene = bpy.context.scene
camera = scene.camera
rig = bpy.data.objects.get('basicRig')
mesh = bpy.data.objects.get('basicRig:Body')
root = bpy.data.objects.get('V6 anatomical viewmodel')
if not all((camera,rig,mesh,root)) or root.parent != camera:
    raise RuntimeError('Expected V6 camera and arm rig not found.')
names = [n+'.'+s for s in ('R','L') for n in ('upper_arm','forearm','hand')]
if not all(n in rig.pose.bones for n in names):
    raise RuntimeError('Missing arm bones.')

# Remove only the old hand animation. Leave room and camera actions intact.
scene.frame_set(scene.frame_start)
rig.animation_data_clear()
root.animation_data_clear()
for p in rig.pose.bones:
    for con in p.constraints:
        if con.type == 'IK':
            con.mute = True
    p.rotation_mode = 'QUATERNION'
bpy.context.view_layer.update()
base = {p.name:p.matrix_basis.copy() for p in rig.pose.bones}

def aim(name, direction):
    p = rig.pose.bones[name]
    target = rig.matrix_world.to_3x3().inverted() @ (camera.matrix_world.to_3x3() @ Vector(direction))
    q = (p.tail-p.head).normalized().rotation_difference(target.normalized())
    m = q.to_matrix().to_4x4() @ p.matrix
    m.translation = p.head.copy()
    p.matrix = m
    bpy.context.view_layer.update()

def pose(t, strength):
    for p in rig.pose.bones:
        p.matrix_basis = base[p.name]
    bpy.context.view_layer.update()
    for side,sign in [('R',1),('L',-1)]:
        phase = math.tau*3*t + (0 if sign==1 else math.pi+.22)
        wave = math.sin(phase)*strength
        jitter = math.sin(phase*2.4+.7)*strength
        aim('upper_arm.'+side,(sign*.12,-.28+.10*wave,-.95))
        aim('forearm.'+side,(-sign*.06,.16+.17*wave,-.98))
        aim('hand.'+side,(sign*.06,-.19+.12*wave+.045*jitter,-.97))

# Establish neutral pose and calculate viewmodel placement from real wrists.
pose(0,0)
bpy.context.view_layer.update()
def wrist(side):
    return camera.matrix_world.inverted() @ rig.matrix_world @ rig.pose.bones['hand.'+side].head
w1,w2 = wrist('L'),wrist('R')
frame = camera.data.view_frame(scene=scene)
xs = [v.x/(-v.z) for v in frame]
ys = [v.y/(-v.z) for v in frame]
span = max(xs)-min(xs)
# Keep wrists roughly 22% and 78% across the image, 22% from bottom.
depth = max(.70,abs(w1.x-w2.x)/(.56*span))
target = Vector((depth*(min(xs)+.5*span),depth*(min(ys)+.22*(max(ys)-min(ys))),-depth))
root.location += target-(w1+w2)/2
bpy.context.view_layer.update()

# Muted olive/ash skin, subtle mottling and fine surface texture; no gore.
skin = bpy.data.materials.new('V7 Corporate Zombie - ash olive skin')
skin.diffuse_color=(.23,.29,.17,1)
skin.use_nodes=True
n=skin.node_tree.nodes
links=skin.node_tree.links
bs=n.get('Principled BSDF')
bs.inputs['Roughness'].default_value=.72
bs.inputs['Subsurface Weight'].default_value=.035
tex=n.new('ShaderNodeTexNoise')
tex.inputs['Scale'].default_value=8
tex.inputs['Detail'].default_value=3
ramp=n.new('ShaderNodeValToRGB')
ramp.color_ramp.elements[0].position=.20
ramp.color_ramp.elements[0].color=(.095,.125,.075,1)
ramp.color_ramp.elements[1].position=.82
ramp.color_ramp.elements[1].color=(.34,.40,.24,1)
links.new(tex.outputs['Fac'],ramp.inputs[0])
links.new(ramp.outputs['Color'],bs.inputs['Base Color'])
fine=n.new('ShaderNodeTexNoise')
fine.inputs['Scale'].default_value=115
fine.inputs['Detail'].default_value=2
bump=n.new('ShaderNodeBump')
bump.inputs['Strength'].default_value=.14
bump.inputs['Distance'].default_value=.003
links.new(fine.outputs['Fac'],bump.inputs['Height'])
links.new(bump.outputs['Normal'],bs.inputs['Normal'])
mesh.data.materials.clear()
mesh.data.materials.append(skin)
for p in mesh.data.polygons:
    p.material_index=0

# Animate the arms and wrists. Preserve the source's finger articulation.
# The existing camera movement is not rewritten.
start,end=scene.frame_start,scene.frame_end
for f in range(start,end+1):
    scene.frame_set(f)
    t=(f-start)/max(1,end-start)
    envelope=min(1,t/.10,(1-t)/.10)
    pose(t,envelope)
    for name in names:
        p=rig.pose.bones[name]
        for prop in ('location','rotation_quaternion','scale'):
            p.keyframe_insert(data_path=prop,frame=f)

scene.frame_set(start+10)
bpy.context.view_layer.update()
for side in ('L','R'):
    p=world_to_camera_view(scene,camera,rig.matrix_world @ rig.pose.bones['hand.'+side].head)
    print('V7 wrist',side,'normalized frame XY and depth:',tuple(round(v,3) for v in p))
for side in ('Left','Right'):
    old=bpy.data.objects.get(side+' arm swing pivot')
    if old:
        for o in [old]+list(old.children_recursive):
            o.hide_render=True
            o.hide_viewport=True
rig.show_in_front=False
scene.render.filepath=str(source.parent/'studio_v7_corporate_zombie.png')
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            area.spaces.active.overlay.show_overlays=False
            area.spaces.active.region_3d.view_perspective='CAMERA'
bpy.ops.wm.save_as_mainfile(filepath=str(dest))
print('V7 CORPORATE ZOMBIE SAVED:',dest)
print('Preview in camera view before rendering.')

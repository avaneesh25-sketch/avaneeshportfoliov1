"""V9 workstation sequence using the existing Mixamo X Bot.
Open studio_v8_full_body.blend. Saves a new file; no changes to V8.
Original Mixamo clips remain separate actions in an NLA sequence.
Chair and keyboard alignment are provisional and must be checked visually.
"""
import bpy, math
from pathlib import Path
from mathutils import Vector

source=Path(bpy.data.filepath).resolve()
if source.name!='studio_v8_full_body.blend':
    raise RuntimeError('Open studio_v8_full_body.blend first.')
dest=source.parent/'studio_v9_workstation.blend'
if dest.exists():
    raise RuntimeError('V9 already exists. Open it instead of rebuilding.')
scene=bpy.context.scene
root=bpy.data.objects.get('V8 player movement root')
guide=bpy.data.objects.get('V8 EYE LEVEL CAMERA')
chair=bpy.data.objects.get('V4 mesh office chair')
keyboard=bpy.data.objects.get('keyboard body')
if not all((root,guide,chair,keyboard)):
    raise RuntimeError('V8 player, camera, chair or keyboard not found.')
rigs=[o for o in root.children_recursive if o.type=='ARMATURE']
if len(rigs)!=1:
    raise RuntimeError('Expected one X Bot armature.')
rig=rigs[0]
asset_dir=source.parents[2]/'assets'/'animations'
def locate(stem):
    for folder in (asset_dir,Path.home()/'Downloads'):
        for name in (stem+'.fbx',stem+'(1).fbx',stem+' (1).fbx'):
            p=folder/name
            if p.is_file():
                return p
    raise FileNotFoundError('Missing '+stem+'.fbx in Downloads or '+str(asset_dir))
specs=[('Sit down','Sitting'),('Reach keyboard','Sit To Type'),('Typing','Typing'),('Return to sitting','Type To Sit'),('Stand up','Sit To Stand')]
paths=[locate(stem) for label,stem in specs]
def bone(suffix):
    bs=[b for b in rig.data.bones if b.name.split(':')[-1]==suffix]
    if len(bs)!=1:
        raise RuntimeError('Expected bone '+suffix)
    return bs[0]
def posed(suffix):
    return rig.matrix_world @ rig.pose.bones[bone(suffix).name].head
def rest(suffix):
    return rig.matrix_world @ bone(suffix).head_local
for name in ('Hips','Head','HeadTop_End','LeftHand','RightHand','LeftToeBase','LeftFoot','RightToeBase','RightFoot'):
    bone(name)
# Load and retain actions, not duplicate characters.
clips=[]
for (label,stem),path in zip(specs,paths):
    before=set(bpy.data.objects)
    bpy.ops.import_scene.fbx(filepath=str(path),use_anim=True,automatic_bone_orientation=False)
    imported=list(set(bpy.data.objects)-before)
    armatures=[o for o in imported if o.type=='ARMATURE']
    if len(armatures)!=1:
        raise RuntimeError('Expected one animation armature: '+path.name)
    a=armatures[0]
    if set(a.data.bones.keys())!=set(rig.data.bones.keys()):
        raise RuntimeError('Skeleton mismatch: '+path.name)
    ad=a.animation_data
    if not ad or not ad.action:
        raise RuntimeError('No action: '+path.name)
    action=ad.action
    slot=getattr(ad,'action_slot',None)
    action.name='V9 '+label+' | Mixamo'
    action.use_fake_user=True
    clips.append((label,action,slot))
    for o in imported:
        bpy.data.objects.remove(o,do_unlink=True)

# Keep the walking action available for subsequent web export.
if rig.animation_data and rig.animation_data.action:
    rig.animation_data.action.use_fake_user=True
rig.animation_data_clear()
ad=rig.animation_data_create()
track=ad.nla_tracks.new()
track.name='V9 workstation preview'
cursor=1
sections=[]
for label,action,slot in clips:
    strip=track.strips.new(label,cursor,action)
    if slot is not None:
        strip.action_slot=slot
    strip.extrapolation='NOTHING'
    strip.blend_type='REPLACE'
    strip.blend_in=0
    strip.blend_out=0
    sections.append((label,float(strip.frame_start),float(strip.frame_end)))
    cursor=int(math.ceil(strip.frame_end))
scene.frame_start=1
scene.frame_end=int(math.floor(sections[-1][2]))
scene.render.fps=30
# Retain the imported character scale and floor calibration.
scene.frame_set(1)
root.animation_data_clear()
bpy.context.view_layer.update()
root.location.x=0
root.location.y=0
bpy.context.view_layer.update()
forward=((rest('LeftToeBase')-rest('LeftFoot'))+(rest('RightToeBase')-rest('RightFoot')))/2
forward.z=0
if forward.length<.001:
    raise RuntimeError('Cannot determine character forward direction.')
forward.normalize()
heading=Vector((0,1,0))
root.rotation_euler.z+=math.atan2(heading.y,heading.x)-math.atan2(forward.y,forward.x)
bpy.context.view_layer.update()
# Align the typing wrist midpoint to the keyboard in XY, preserving floor Z.
typing=next(s for s in sections if s[0]=='Typing')
sample=int((typing[1]+typing[2])/2)
scene.frame_set(sample)
bpy.context.view_layer.update()
keys=keyboard.matrix_world.translation.copy()
hands=(posed('LeftHand')+posed('RightHand'))/2
target=keys-heading*.09
root.location+=Vector((target.x-hands.x,target.y-hands.y,0))
bpy.context.view_layer.update()
hip=posed('Hips')
# Move the existing chair near the seated pelvis. Preserve its height and
# original rotation until its seat/front direction can be visually checked.
pts=[o.matrix_world@Vector(v) for o in chair.children_recursive if o.type=='MESH' for v in o.bound_box]
if not pts:
    raise RuntimeError('Chair mesh bounds unavailable.')
center=Vector(tuple((min(p[i] for p in pts)+max(p[i] for p in pts))/2 for i in range(3)))
chair_target=hip-heading*.08
chair.location+=Vector((chair_target.x-center.x,chair_target.y-center.y,0))
bpy.context.view_layer.update()
print('V9 keyboard center:',tuple(round(x,3) for x in keys))
print('V9 typing wrist midpoint:',tuple(round(x,3) for x in (posed('LeftHand')+posed('RightHand'))/2))
print('V9 seated pelvis:',tuple(round(x,3) for x in hip))
# A separate eye camera follows the head position, not the full head rotation.
collection=root.users_collection[0]
camera=guide.copy()
camera.data=guide.data.copy()
camera.animation_data_clear()
camera.parent=None
camera.name='V9 WORKSTATION EYE CAMERA'
collection.objects.link(camera)
camera.rotation_mode='QUATERNION'
camera.data.clip_start=.025
camera.data.shift_x=0
camera.data.shift_y=0
view=Vector((0,1,-.16)).to_track_quat('-Z','Y')
for f in range(scene.frame_start,scene.frame_end+1):
    scene.frame_set(f)
    bpy.context.view_layer.update()
    head=posed('Head')
    top=posed('HeadTop_End')
    camera.location=head.lerp(top,.65)+heading*.085
    camera.rotation_quaternion=view
    camera.keyframe_insert(data_path='location',frame=f)
    camera.keyframe_insert(data_path='rotation_quaternion',frame=f)
scene.camera=camera
for label,start,end in sections:
    scene.timeline_markers.new('V9 '+label,frame=int(start))
    print('V9 clip:',label,round(start,2),round(end,2))
scene.frame_set(sample)
scene.render.filepath=str(source.parent/'studio_v9_workstation.png')
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            area.spaces.active.overlay.show_overlays=False
            area.spaces.active.region_3d.view_perspective='CAMERA'
bpy.ops.wm.save_as_mainfile(filepath=str(dest))
print('V9 WORKSTATION SAVED:',dest)
print('Preview typing frame:',sample,'| Scrub to frame 1 to play full sequence.')
print('Check chair direction, hand height, clip seams and desk collisions before rendering.')

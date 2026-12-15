"""V15.2: camera-only zombie motion polish on the saved V15.1 carpet scene.
No FBX imports, rig rebake, prop moves, or timeline changes.
Save a new .blend; the source remains intact.
"""
import bpy, math
from pathlib import Path
from mathutils import Vector, Euler

source=Path(bpy.data.filepath).resolve()
if source.name!='studio_v15_1_carpet_start.blend':
    raise RuntimeError('Open studio_v15_1_carpet_start.blend first.')
dest=source.parent/'studio_v15_2_zombie_camera.blend'
if dest.exists():
    raise RuntimeError('V15.2 already exists; open it rather than overwriting.')
scene=bpy.context.scene
cam=scene.camera
if not cam or cam.name!='V15.1 FIRST PERSON CAMERA' or cam.rotation_mode!='QUATERNION' or cam.parent:
    raise RuntimeError('Expected the original unparented V15.1 first-person camera.')
ad=cam.animation_data
if not ad or not ad.action:
    raise RuntimeError('Missing baked camera action.')
if scene.render.fps!=30 or abs(scene.render.fps_base-1.)>1e-6:
    raise RuntimeError('Expected 30 FPS.')
def marker(prefix):
    matches=[m.frame for m in scene.timeline_markers if m.name.startswith(prefix)]
    if len(matches)!=1: raise RuntimeError('Missing or ambiguous marker: '+prefix)
    return matches[0]
# Validate all boundaries before editing. Endpoints stay identical to the original.
ranges=[
    ('turn',marker('04 TURN'),marker('05 STAND TO SIT')),
    ('sit',marker('05 STAND TO SIT'),marker('07A HEAD LEAD')),
    ('swivel',marker('07A HEAD LEAD'),marker('07C ROLL')),
    ('roll',marker('07C ROLL'),marker('08 WORK')),
    ('roll',marker('12 LEG PUSH'),marker('13 CONTROLLER PICKUP')),
    ('return',marker('16 ROLL BACK'),marker('17 SIT TO STAND')),
    ('stand',marker('17 SIT TO STAND'),marker('18 STANDING')),
]
for i,(kind,a,b) in enumerate(ranges):
    if not scene.frame_start<=a<b<=scene.frame_end or (i and a<ranges[i-1][2]):
        raise RuntimeError('Invalid marker range: '+kind)
sit_end=marker('06 SEATED')
if not ranges[1][1]<sit_end<ranges[1][2]:
    raise RuntimeError('Invalid seated stabilization marker.')
def smooth(t):
    t=max(0.,min(1.,t))
    return t*t*(3-2*t)
def clamp(v,lo,hi): return max(lo,min(hi,v))
def motion(kind,f,a,b):
    t=(f-a)/(b-a)
    sec=(f-a)/30.
    # Zero displacement and velocity at the ends; no camera jump at a marker.
    env=smooth(t/.14)*smooth((1-t)/.20)
    w=math.tau*sec
    wobble=.68*math.sin(2.3*w+.2)+.32*math.sin(3.7*w+1.1)
    lateral=.72*math.sin(1.65*w+.7)+.28*math.sin(2.8*w)
    if kind=='sit':
        # Impact begins near the end of the actual sit clip, not at a fixed global frame.
        impact=sit_end-5
        d=(f-impact)/30.
        hit=math.exp(-((d)/.095)**2)
        rebound=math.exp(-((d-.16)/.115)**2)
        ring=math.exp(-max(d,0.)*7)*math.sin(math.tau*3.5*max(d,0.))
        pitch=env*(-2.8*hit+1.3*rebound+.65*wobble+.45*ring)
        yaw=env*.65*lateral
        roll=env*(1.35*lateral+.8*hit)
        dz=env*(-.025*hit+.011*rebound+.004*wobble)
        dx=env*.008*lateral
    elif kind in ('turn','swivel','return'):
        # Asymmetric inertia: lag, catch up, overshoot, then settle.
        inertia=math.sin(math.tau*t-.35)
        strength=1.0 if kind=='turn' else .8
        pitch=env*strength*(.75*wobble+.55*math.sin(math.pi*t))
        yaw=env*strength*(1.6*inertia+.65*wobble)
        roll=env*strength*(2.0*lateral+.55*math.sin(math.pi*t))
        dz=env*.007*wobble
        dx=env*.010*lateral
    else:
        strength=1. if kind=='stand' else .75
        pitch=env*strength*(1.2*wobble+.7*math.sin(math.pi*t))
        yaw=env*.5*lateral
        roll=env*strength*1.25*lateral
        dz=env*strength*.009*wobble
        dx=env*.006*lateral
    return (clamp(pitch,-3.2,3.2),clamp(yaw,-2.5,2.5),clamp(roll,-2.7,2.7),dx,clamp(dz,-.030,.020))

# Read original camera samples first. Only camera keys within the motion ranges change.
samples=[]
for kind,a,b in ranges:
    for f in range(a+1,b):
        scene.frame_set(f)
        q=cam.rotation_quaternion.copy().normalized()
        loc=cam.location.copy()
        pitch,yaw,roll,dx,dz=motion(kind,f,a,b)
        # Camera local X=pitch, Y=yaw, Z=roll; world Z=vertical impact.
        delta=Euler(tuple(math.radians(v) for v in (pitch,yaw,roll)),'XYZ').to_quaternion()
        new_q=(q@delta).normalized()
        if new_q.dot(q)<0: new_q.negate()
        new_loc=loc+q@Vector((dx,0,0))+Vector((0,0,dz))
        samples.append((f,new_loc,new_q))
    print('CAMERA POLISH',kind,a,b)
for f,loc,q in samples:
    cam.location=loc
    cam.rotation_quaternion=q
    cam.keyframe_insert(data_path='location',frame=f)
    cam.keyframe_insert(data_path='rotation_quaternion',frame=f)
# Match the original baked camera interpolation.
act=ad.action
curves=[]
if hasattr(act,'fcurves'): curves.extend(act.fcurves)
for layer in getattr(act,'layers',[]):
    for strip in layer.strips:
        for bag in getattr(strip,'channelbags',[]):
            curves.extend(bag.fcurves)
for fc in curves:
    if fc.data_path in ('location','rotation_quaternion'):
        for k in fc.keyframe_points: k.interpolation='LINEAR'
cam.data.show_passepartout=True
cam.data.passepartout_alpha=1.
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            sp=area.spaces.active
            sp.camera=cam; sp.use_local_camera=False
            sp.region_3d.view_perspective='CAMERA'
            sp.region_3d.view_camera_zoom=27.
            sp.region_3d.view_camera_offset=(0.,0.)
            sp.overlay.show_overlays=False
# The screen gateways, idle, walk, character, chair and all props remain unchanged.
scene['camera_polish']='V15.2: localized damped zombie camera motion; original screen gateways preserved.'
scene.frame_set(scene.frame_start)
bpy.context.view_layer.update()
scene.render.filepath=str(dest.with_suffix('.png'))
bpy.ops.wm.save_as_mainfile(filepath=str(dest))
print('V15.2 ZOMBIE CAMERA SAVED:',dest)
print('Camera frames adjusted:',len(samples),'| camera lens unchanged:',cam.data.lens)
print('Review TURN, STAND TO SIT, SWIVEL and ROLL markers; no full animation rebake.')

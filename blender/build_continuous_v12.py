"""V12 continuous first-person walk -> turn -> sit -> type preview.
Open the clean V10.3 room. Preserve all previous .blend files.
Uses the reverse of Sit To Stand as a provisional stand-to-sit clip.
Bakes blended poses, root motion and an eye-level camera onto one timeline.
"""
import bpy, math
from pathlib import Path
from mathutils import Vector, Quaternion

source=Path(bpy.data.filepath).resolve()
if source.name!='studio_v10_3_trimmed.blend':
    raise RuntimeError('Open studio_v10_3_trimmed.blend first.')
dest=source.parent/'studio_v12_continuous.blend'
if dest.exists(): raise RuntimeError('V12 already exists; open it instead.')
scene=bpy.context.scene
root=bpy.data.objects.get('V8 player movement root')
guide=bpy.data.objects.get('V8 EYE LEVEL CAMERA')
chair=bpy.data.objects.get('V4 mesh office chair')
keyboard=bpy.data.objects.get('V10 Mechanical keyboard')
if not all((root,guide,chair,keyboard)): raise RuntimeError('Missing V8 player or V10 props.')
rigs=[o for o in root.children_recursive if o.type=='ARMATURE']
if len(rigs)!=1: raise RuntimeError('Expected one player armature.')
rig=rigs[0]
def update(): bpy.context.view_layer.update()
def bone(n):
    b=[p for p in rig.pose.bones if p.name.split(':')[-1]==n]
    if len(b)!=1: raise RuntimeError('Missing or ambiguous bone '+n)
    return b[0]
def posed(n): return rig.matrix_world@bone(n).head
def rest(n): return rig.matrix_world@bone(n).bone.head_local
def smooth(t):
    t=max(0,min(1,t)); return t*t*(3-2*t)
def angle(a,b,t): return a+math.atan2(math.sin(b-a),math.cos(b-a))*t
def limits(pts):
    if not pts: raise RuntimeError('Empty mesh bounds.')
    return (Vector(tuple(min(p[i] for p in pts) for i in range(3))),
            Vector(tuple(max(p[i] for p in pts) for i in range(3))))
def points(obj):
    return [o.matrix_world@Vector(v) for o in [obj]+list(obj.children_recursive) if o.type=='MESH' for v in o.bound_box]
def locate(stem):
    for d in (source.parents[2]/'assets'/'animations',source.parents[2]/'assets'/'models',Path.home()/'Downloads'):
        for n in (stem+'.fbx',stem+'(1).fbx',stem+' (1).fbx'):
            p=d/n
            if p.is_file(): return p
    raise FileNotFoundError(stem+'.fbx')
scene.frame_set(scene.frame_start); update()
start_hip=posed('Hips').copy()
base_z=root.location.z
walk_ad=rig.animation_data
if not walk_ad or not walk_ad.action: raise RuntimeError('Original V8 walking action unavailable.')
walk=(walk_ad.action,getattr(walk_ad,'action_slot',None))
walk[0].use_fake_user=True
clips={'walk':walk}
for key,stem in [('stand','Sit To Stand'),('sit','Sitting'),('reach','Sit To Type'),('type','Typing'),('return','Type To Sit')]:
    before=set(bpy.data.objects)
    bpy.ops.import_scene.fbx(filepath=str(locate(stem)),use_anim=True,automatic_bone_orientation=False)
    imported=list(set(bpy.data.objects)-before)
    arms=[o for o in imported if o.type=='ARMATURE']
    if len(arms)!=1: raise RuntimeError('Invalid animation '+stem)
    a=arms[0]
    if set(a.data.bones.keys())!=set(rig.data.bones.keys()): raise RuntimeError('Skeleton mismatch '+stem)
    ad=a.animation_data
    if not ad or not ad.action: raise RuntimeError('Missing action '+stem)
    act=ad.action; slot=getattr(ad,'action_slot',None)
    act.name='V12 source | '+stem; act.use_fake_user=True
    clips[key]=(act,slot)
    for o in imported: bpy.data.objects.remove(o,do_unlink=True)
# Isolate original animation data and calibrate the player's forward direction.
root.animation_data_clear()
rig.animation_data_clear()
root.location=(0,0,base_z)
root.rotation_euler.z=0
update()
forward=(rest('LeftToeBase')-rest('LeftFoot')+rest('RightToeBase')-rest('RightFoot'))/2
forward.z=0
if forward.length<.001: raise RuntimeError('Invalid forward axis.')
offset=-math.atan2(forward.y,forward.x)
desk_yaw=math.pi/2
root.rotation_euler.z=desk_yaw+offset
update()
# Sample source clips before baking. Local pose matrices preserve FBX rig axes.
names=[p.name for p in rig.pose.bones]
ad=rig.animation_data_create()
cache={}
def sample(key,t):
    t=max(0,min(1,t))
    act,slot=clips[key]
    lo,hi=act.frame_range
    f=lo+(hi-lo)*t
    ck=(key,round(f,5))
    if ck in cache: return cache[ck]
    ad.action=act
    if slot is not None: ad.action_slot=slot
    scene.frame_set(math.floor(f),subframe=f-math.floor(f)); update()
    result=[p.matrix_basis.decompose() for p in (rig.pose.bones[n] for n in names)]
    cache[ck]=result
    return result
def mix(a,b,t):
    t=smooth(t)
    return [(x[0].lerp(y[0],t),x[1].slerp(y[1],t),x[2].lerp(y[2],t)) for x,y in zip(a,b)]
def apply(pose):
    for n,(loc,rot,scale) in zip(names,pose):
        p=rig.pose.bones[n]
        p.rotation_mode='QUATERNION'
        p.location=loc; p.rotation_quaternion=rot; p.scale=scale
# Pre-sample all source poses before disconnecting the source actions.
fps=30
walk_len=max(2,round(clips['walk'][0].frame_range[1]-clips['walk'][0].frame_range[0]))
def clip_frames(key,reverse=False,cap=None):
    n=max(2,round(clips[key][0].frame_range[1]-clips[key][0].frame_range[0])+1)
    if cap is not None: n=min(n,cap)
    full=max(1,clips[key][0].frame_range[1]-clips[key][0].frame_range[0])
    return [sample(key,1-min(1,i/full) if reverse else min(1,i/full)) for i in range(n)]
walk_poses=[sample('walk',i/walk_len) for i in range(walk_len)]
sit_down=clip_frames('stand',reverse=True)
seated=clip_frames('sit',cap=24)
reach=clip_frames('reach')
typing=clip_frames('type',cap=150)
back=clip_frames('return')
rig.animation_data_clear()
# Calculate actual keyboard and seated hip alignment using the typing pose.
root.location=(0,0,base_z); root.rotation_euler.z=desk_yaw+offset
apply(typing[len(typing)//2]); update()
klo,khi=limits(points(keyboard))
key=(klo+khi)/2; key.z=khi.z
hands=(posed('LeftHand')+posed('RightHand'))/2
shift=Vector((key.x-hands.x,key.y-.065-hands.y,0))
seat_hip=posed('Hips')+shift
wrist_delta=hands.z-key.z
# Seat alignment uses real mesh vertices and upward-facing seat surfaces.
def chair_pts():
    return [o.matrix_world@v.co for o in chair.children_recursive if o.type=='MESH' for v in o.data.vertices]
def mean(ps): return sum(ps,Vector((0,0,0)))/len(ps)
pts=chair_pts(); lo,hi=limits(pts); h=hi.z-lo.z
upper=[p for p in pts if p.z>lo.z+.83*h]
lower=[p for p in pts if p.z<lo.z+.18*h]
if upper and lower:
    facing=mean(lower)-mean(upper); facing.z=0
    if facing.length>.06: chair.rotation_euler.z+=desk_yaw-math.atan2(facing.y,facing.x)
update()
pts=chair_pts(); lo,hi=limits(pts); h=hi.z-lo.z
# Identify the dominant upward-facing surface within the seat-height band.
bins={}
for o in chair.children_recursive:
    if o.type!='MESH': continue
    normal_matrix=o.matrix_world.to_3x3().inverted().transposed()
    for p in o.data.polygons:
        c=o.matrix_world@p.center
        normal=(normal_matrix@p.normal).normalized()
        if normal.z>.65 and lo.z+.30*h<c.z<lo.z+.61*h:
            if abs(c.x-(lo.x+hi.x)/2)<.27*(hi.x-lo.x) and abs(c.y-(lo.y+hi.y)/2)<.35*(hi.y-lo.y):
                weight=max(p.area,1e-9)*o.matrix_world.to_3x3().col[0].length**2
                k=round(c.z/.025)
                bins.setdefault(k,[]).append((c,weight))
if bins:
    k=max(bins,key=lambda k:sum(w for c,w in bins[k]))
    ps=bins[k]; seat=sum((c*w for c,w in ps),Vector((0,0,0)))/sum(w for c,w in ps)
else:
    seat=Vector(((lo.x+hi.x)/2,(lo.y+hi.y)/2,lo.z+.43*h))
# Keep the chair on the floor. Adjust XY only, with a small rearward offset.
chair.location+=Vector((seat_hip.x-seat.x,seat_hip.y-.035-seat.y,0))
update()
print('Estimated chair seat height:',round(seat.z,3),'| seated hip height:',round(seat_hip.z,3))
print('Typing wrist minus keyboard top:',round(wrist_delta,3),'m')
# Reverse sit-to-stand gives a real lowering motion rather than a seated idle.
# Preserve its relative hip movement, anchoring its last pose at the chair.
def hip_for(pose):
    root.location=(0,0,base_z); root.rotation_euler.z=desk_yaw+offset
    apply(pose); update(); return posed('Hips').copy()
sit_hips=[hip_for(p) for p in sit_down]
sit_targets=[seat_hip+(p-sit_hips[-1]) for p in sit_hips]
stand_target=sit_targets[0]
# Approach from the right of the chair, then turn in front of the seat.
# Waypoints are a provisional clearance path to be checked in playback.
pts=chair_pts(); clo,chi=limits(pts)
side_x=max(chi.x+.36,stand_target.x+.75)
start=Vector((start_hip.x,start_hip.y,0))
end=Vector((stand_target.x,stand_target.y,0))
way=[start,Vector((side_x,min(start.y,clo.y-.35),0)),Vector((side_x,end.y,0)),end]
way=[p for i,p in enumerate(way) if i==0 or (p-way[i-1]).length>.04]
lengths=[(b-a).length for a,b in zip(way,way[1:])]
total=sum(lengths)
if total<.01: raise RuntimeError('Invalid approach path.')
def path_at(d):
    d=max(0,min(total,d))
    for i,l in enumerate(lengths):
        if d<=l or i==len(lengths)-1: return way[i].lerp(way[i+1],min(1,d/l))
        d-=l
# Bake the entire animation, including smooth pose transitions.
frames=[]
def add(p,xy,yaw,pitch,label=None):
    frames.append((p,Vector((xy.x,xy.y)),yaw,pitch,label))
n=max(70,round(total/.65*fps))
last_yaw=math.atan2((way[1]-way[0]).y,(way[1]-way[0]).x)
for i in range(n):
    t=i/max(1,n-1)
    d=total*t
    xy=path_at(d)
    tangent=path_at(min(total,d+.16))-path_at(max(0,d-.16))
    if tangent.length>.001: last_yaw=angle(last_yaw,math.atan2(tangent.y,tangent.x),.22)
    pose=walk_poses[i%len(walk_poses)]
    if i>=n-12: pose=mix(pose,sit_down[0],(i-(n-12))/11)
    add(pose,xy,last_yaw,-.035,'Walk to chair' if i==0 else None)
for i in range(1,25):
    add(sit_down[0],end,angle(last_yaw,desk_yaw,smooth(i/24)),-.08,'Turn towards desk' if i==1 else None)
for i,(p,xy) in enumerate(zip(sit_down,sit_targets)):
    add(p,xy,desk_yaw,-.08-.10*smooth(i/max(1,len(sit_down)-1)),'Lower into chair' if i==0 else None)
prev=sit_down[-1]
for label,seq in [('Seated pause',seated),('Reach keyboard',reach),('Typing',typing),('Hands return',back)]:
    for i,p in enumerate(seq):
        add(mix(prev,p,min(1,(i+1)/8)),seat_hip,desk_yaw,-.18,label if i==0 else None)
    prev=seq[-1]
# Hide legacy rigs using snapshots, never mutate a live collection iterator.
legacy=set()
for c in list(bpy.data.collections):
    if c.name=='V6 ANATOMICAL HANDS':
        legacy.update(o.name for o in list(c.all_objects) if o is not None)
for name in ('basicRig','basicRig:Body','V6 anatomical viewmodel','Left arm swing pivot','Right arm swing pivot'):
    o=bpy.data.objects.get(name)
    if o is not None: legacy.update(x.name for x in [o]+list(o.children_recursive) if x is not None)
player={o.name for o in [root]+list(root.children_recursive) if o is not None}
for name in legacy-player:
    o=bpy.data.objects.get(name)
    if o is not None and o.type!='CAMERA': o.hide_render=True; o.hide_viewport=True
# The only active camera is the continuous eye camera.
camera=guide.copy(); camera.data=guide.data.copy(); camera.animation_data_clear()
camera.parent=None; camera.name='V12 CONTINUOUS FIRST PERSON'
root.users_collection[0].objects.link(camera)
camera.rotation_mode='QUATERNION'
camera.data.clip_start=.025; camera.data.shift_x=0; camera.data.shift_y=0
scene.camera=camera
scene.frame_start=1; scene.frame_end=len(frames); scene.render.fps=fps
for marker in list(scene.timeline_markers): scene.timeline_markers.remove(marker)
# Bake without evaluating newly inserted keys while assigning the next pose.
# Set the scene frame first, then overwrite all animated transforms.
for f,(pose,xy,yaw,pitch,label) in enumerate(frames,1):
    scene.frame_set(f)
    root.location=(0,0,base_z); root.rotation_euler.z=yaw+offset
    apply(pose); update()
    hip=posed('Hips')
    root.location.x+=xy.x-hip.x; root.location.y+=xy.y-hip.y
    update()
    head=posed('Head'); top=posed('HeadTop_End')
    heading=Vector((math.cos(yaw),math.sin(yaw),0))
    camera.location=head.lerp(top,.65)+heading*.115+Vector((0,0,.018))
    camera.rotation_quaternion=Vector((heading.x,heading.y,pitch)).to_track_quat('-Z','Y')
    for p in rig.pose.bones:
        for prop in ('location','rotation_quaternion','scale'): p.keyframe_insert(data_path=prop,frame=f,group=p.name)
    root.keyframe_insert(data_path='location',frame=f)
    root.keyframe_insert(data_path='rotation_euler',frame=f)
    camera.keyframe_insert(data_path='location',frame=f)
    camera.keyframe_insert(data_path='rotation_quaternion',frame=f)
    if label: scene.timeline_markers.new(label,frame=f)
    if f%100==0: print('V12 baked',f,'/',len(frames))
# Remove stale camera assignments and force camera view on every 3D area.
scene.camera=camera
scene.frame_set(1); update()
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            sp=area.spaces.active
            sp.camera=camera; sp.use_local_camera=False
            sp.region_3d.view_perspective='CAMERA'
            sp.overlay.show_overlays=False
scene.render.filepath=str(source.parent/'studio_v12_continuous.png')
bpy.ops.wm.save_as_mainfile(filepath=str(dest))
print('V12 CONTINUOUS SAVED:',dest)
print('Active camera:',scene.camera.name,'| frames:',len(frames))
print('Play from frame 1. Inspect turn, chair contact, feet and wrist height.')

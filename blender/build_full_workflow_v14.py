"""V14: complete first-person portfolio choreography preview.
Run in Blender from studio_v10_3_trimmed.blend. New output only.
Source Mixamo FBX files stay local. No website or previous scene changes.
This is a blocking/animation pass, not a collision-certified final export.
"""
import bpy, math, statistics, re
from pathlib import Path
from mathutils import Vector, Matrix, Quaternion

source = Path(bpy.data.filepath).resolve()
if source.name != 'studio_v10_3_trimmed.blend':
    raise RuntimeError('Open studio_v10_3_trimmed.blend (NOT V12) first.')
dest = source.parent / 'studio_v14_full_workflow.blend'
if dest.exists():
    raise RuntimeError('V14 already exists. Open it instead of overwriting.')
scene = bpy.context.scene
FPS = 30
def update(): bpy.context.view_layer.update()
def require(name):
    o = bpy.data.objects.get(name)
    if o is None: raise RuntimeError('Missing object: '+name)
    return o
root = require('V8 player movement root')
guide = require('V8 EYE LEVEL CAMERA')
chair = require('V4 mesh office chair')
keyboard = require('V10 Mechanical keyboard')
monitor = require('V10 Curved monitor')
tv = require('V10 CRT television')
controller = require('V10 PS4 controller')
desk = require('long desk walnut slab')
leftdesk = require('left return walnut slab')
plant = require('V4 foreground potted plant')
table = require('coffee table smoked glass')
beanbag = require('leather lounge beanbag')
rigs = [o for o in root.children_recursive if o.type == 'ARMATURE']
if len(rigs) != 1: raise RuntimeError('Expected exactly one V8 player rig.')
rig = rigs[0]
meshes = [o for o in root.children_recursive if o.type == 'MESH']
if not meshes: raise RuntimeError('Player skin missing.')
def bone(n):
    b = [p for p in rig.pose.bones if p.name.split(':')[-1] == n]
    if len(b) != 1: raise RuntimeError('Missing bone: '+n)
    return b[0]
def pos(n): return rig.matrix_world @ bone(n).head
def rest(n): return rig.matrix_world @ bone(n).bone.head_local
def xy(v): return Vector((v.x,v.y,0))
def smooth(t):
    t = max(0.,min(1.,t)); return t*t*(3-2*t)
def turn(a,b,t): return a + math.atan2(math.sin(b-a),math.cos(b-a))*t
def bounds(o):
    update()
    dg = bpy.context.evaluated_depsgraph_get()
    pts = [e.matrix_world @ Vector(v) for m in [o]+list(o.children_recursive)
           if m.type == 'MESH' for e in [m.evaluated_get(dg)] for v in e.bound_box]
    if not pts: raise RuntimeError('No bounds: '+o.name)
    return (Vector(tuple(min(p[i] for p in pts) for i in range(3))),
            Vector(tuple(max(p[i] for p in pts) for i in range(3))))
def center(o):
    a,b=bounds(o); return (a+b)/2
def move(o,d):
    m=o.matrix_world.copy(); m.translation+=Vector(d); o.matrix_world=m; update()
def fmt(v): return tuple(round(float(x),3) for x in v)
def locate(stem):
    for folder in (source.parents[2]/'assets'/'animations',
                   source.parents[2]/'assets'/'models',Path.home()/'Downloads'):
        if not folder.is_dir(): continue
        pattern = re.compile(re.escape(stem)+r'(?:\s*\(\d+\))*\.fbx$',re.I)
        candidates=sorted((p for p in folder.iterdir() if p.is_file() and pattern.fullmatch(p.name)),
                          key=lambda p:(p.name.lower()!=stem.lower()+'.fbx',p.name))
        if candidates: return candidates[0]
    raise FileNotFoundError('Missing '+stem+'.fbx; put it in Downloads or assets/animations.')
stems={'idle':'Zombie Idle','walk':'Zombie Walk','down':'Stand To Sit',
       'sit':'Sitting','reach':'Sit To Type','type':'Typing',
       'return':'Type To Sit','game':'Gaming','up':'Sit To Stand'}
paths={k:locate(v) for k,v in stems.items()}
print('V14 PREFLIGHT:',source.name)
for k,p in paths.items(): print(k,p)
# Restore player visibility, including collection and the existing head mask.
for o in [root]+list(root.children_recursive):
    o.hide_viewport=False; o.hide_render=False
    try: o.hide_set(False)
    except RuntimeError: pass
for c in root.users_collection:
    c.hide_viewport=False; c.hide_render=False
for o in meshes:
    masks=[m for m in o.modifiers if m.type=='MASK' and 'head' in m.name.lower()]
    if not masks:
        ids={g.index for g in o.vertex_groups if g.name.split(':')[-1] in ('Head','HeadTop_End','Neck')}
        verts=[v.index for v in o.data.vertices if sum(g.weight for g in v.groups if g.group in ids)>.5]
        if verts:
            vg=o.vertex_groups.new(name='V14 first person head mask')
            vg.add(verts,1,'REPLACE')
            m=o.modifiers.new('V14 hide head','MASK'); m.vertex_group=vg.name
            m.invert_vertex_group=True; masks=[m]
    for m in masks: m.show_viewport=True; m.show_render=True
if not any(m.type=='MASK' and 'head' in m.name.lower() for o in meshes for m in o.modifiers):
    raise RuntimeError('No first-person head mask; cannot safely preview.')
for name in ('basicRig','basicRig:Body','V6 anatomical viewmodel','Left arm swing pivot','Right arm swing pivot'):
    o=bpy.data.objects.get(name)
    if o:
        for q in [o]+list(o.children_recursive):
            q.hide_render=True; q.hide_viewport=True
# Clear old V8/V9 motion, retain original model scale.
scene.frame_set(scene.frame_start); update()
base_z=root.location.z
root.animation_data_clear(); rig.animation_data_clear()
root.rotation_mode='XYZ'; root.location=(0,0,base_z); root.rotation_euler=(0,0,0)
for p in rig.pose.bones: p.matrix_basis=Matrix.Identity(4)
update()
forward=(rest('LeftToeBase')-rest('LeftFoot')+rest('RightToeBase')-rest('RightFoot'))/2
forward.z=0
if forward.length<.001: raise RuntimeError('Invalid character forward axis.')
offset=-math.atan2(forward.y,forward.x)
# Import animation-only skeletons at a consistent FPS; retain action slots.
scene.render.fps=FPS; scene.render.fps_base=1.0
clips={}
for k,path in paths.items():
    before=set(bpy.data.objects)
    bpy.ops.import_scene.fbx(filepath=str(path),use_anim=True,automatic_bone_orientation=False)
    imported=list(set(bpy.data.objects)-before)
    arms=[o for o in imported if o.type=='ARMATURE']
    if len(arms)!=1: raise RuntimeError('Expected one armature in '+path.name)
    a=arms[0]
    if set(a.data.bones.keys())!=set(rig.data.bones.keys()):
        raise RuntimeError('Skeleton mismatch: '+path.name)
    ad=a.animation_data
    if not ad or not ad.action: raise RuntimeError('No action: '+path.name)
    act=ad.action; slot=getattr(ad,'action_slot',None)
    act.name='V14 source | '+stems[k]; act.use_fake_user=True
    clips[k]=(act,slot)
    for o in imported: bpy.data.objects.remove(o,do_unlink=True)
names=[p.name for p in rig.pose.bones]
ad=rig.animation_data_create()
poses={}
for k,(act,slot) in clips.items():
    lo,hi=act.frame_range
    n=max(2,round(hi-lo)+1)
    ad.action=act
    if slot is not None: ad.action_slot=slot
    seq=[]
    for i in range(n):
        f=lo+(hi-lo)*i/(n-1)
        scene.frame_set(math.floor(f),subframe=f-math.floor(f)); update()
        seq.append([rig.pose.bones[nm].matrix_basis.decompose() for nm in names])
    poses[k]=seq
    print('CLIP',stems[k],n,'frames',round((n-1)/FPS,2),'seconds')
rig.animation_data_clear()
def apply(pose):
    for nm,(loc,rot,scale) in zip(names,pose):
        p=rig.pose.bones[nm]; p.rotation_mode='QUATERNION'
        p.location=loc; p.rotation_quaternion=rot; p.scale=scale
def blend(a,b,t):
    t=smooth(t)
    return [(x[0].lerp(y[0],t),x[1].slerp(y[1],t),x[2].lerp(y[2],t)) for x,y in zip(a,b)]
def loop(k,i):
    seq=poses[k]; n=max(1,len(seq)-1); j=i%n
    fade=min(8,max(1,n//5))
    return blend(seq[j],seq[0],(j-(n-fade))/fade) if j>=n-fade else seq[j]
def evaluate(pose,yaw):
    root.location=(0,0,base_z); root.rotation_euler=(0,0,yaw+offset)
    apply(pose); update()
    return pos('Hips').copy()
# Calibrate foot height from neutral model and walk stride from stance-foot travel.
for p in rig.pose.bones: p.matrix_basis=Matrix.Identity(4)
root.location=(0,0,base_z); root.rotation_euler=(0,0,math.pi/2+offset); update()
footnames=['LeftFoot','RightFoot','LeftToeBase','RightToeBase']
floor_offset=min(pos(n).z for n in footnames)
samples=[]
for p in poses['walk']:
    h=evaluate(p,math.pi/2)
    samples.append([(pos(n)-h,pos(n).z) for n in ('LeftToeBase','RightToeBase')])
speeds=[]
for a,b in zip(samples,samples[1:]):
    j=min(range(2),key=lambda j:(a[j][1]+b[j][1])/2)
    speed=-(b[j][0].y-a[j][0].y)*FPS
    if .10<speed<2.0: speeds.append(speed)
walk_speed=max(.25,min(.95,statistics.median(speeds))) if speeds else .55
print('Estimated stance speed:',round(walk_speed,3),'m/s','samples',len(speeds))
# Fix unsupported keyboard, preserve other props. Move monitor back only if
# necessary for a small keyboard/monitor bounding-box gap.
dl,dh=bounds(desk); kl,kh=bounds(keyboard)
dy=max(0.,dl.y+.025-kl.y)
move(keyboard,(0,dy,dh.z+.003-kl.z))
kl,kh=bounds(keyboard); ml,mh=bounds(monitor)
monitor_dy=max(0.,kh.y+.035-ml.y)
if mh.y+monitor_dy>dh.y-.025:
    print('WARNING: monitor cannot clear keyboard without leaving desk.')
else: move(monitor,(0,monitor_dy,0))
key=(kl+kh)/2; key.z=kh.z
print('KEYBOARD shift Y:',round(dy,3),'monitor shift Y:',round(monitor_dy,3),'target',fmt(key))
# Measure chair seat from actual upward-facing mesh surfaces.
chair.animation_data_clear()
chair.rotation_mode='QUATERNION'
update()
chair_base=chair.matrix_world.copy()
cl,ch=bounds(chair); height=ch.z-cl.z
pts=[o.matrix_world@v.co for o in chair.children_recursive if o.type=='MESH' for v in o.data.vertices]
def mean(ps): return sum(ps,Vector((0,0,0)))/len(ps)
upper=[p for p in pts if p.z>cl.z+.83*height]
lower=[p for p in pts if p.z<cl.z+.18*height]
if not upper or not lower: raise RuntimeError('Cannot infer chair orientation.')
facing=xy(mean(lower)-mean(upper))
if facing.length<.035: raise RuntimeError('Chair facing ambiguous; inspect chair first.')
chair_yaw=math.atan2(facing.y,facing.x)
bins={}
for o in chair.children_recursive:
    if o.type!='MESH': continue
    normal_matrix=o.matrix_world.to_3x3().inverted().transposed()
    for poly in o.data.polygons:
        c=o.matrix_world@poly.center
        normal=(normal_matrix@poly.normal).normalized()
        if normal.z>.65 and cl.z+.27*height<c.z<cl.z+.61*height:
            if abs(c.x-(cl.x+ch.x)/2)<.30*(ch.x-cl.x) and abs(c.y-(cl.y+ch.y)/2)<.36*(ch.y-cl.y):
                w=max(poly.area,1e-9)*o.matrix_world.to_3x3().col[0].length**2
                bins.setdefault(round(c.z/.025),[]).append((c,w))
if not bins: raise RuntimeError('Seat surface not identified; inspect chair mesh.')
ps=max(bins.values(),key=lambda ps:sum(w for c,w in ps))
seat=sum((c*w for c,w in ps),Vector((0,0,0)))/sum(w for c,w in ps)
seat_z=seat.z
# Pelvis joint is above the actual buttocks; use a provisional 10 cm
# offset, then verify in the seated inspection frames.
hip_z=seat_z+.10
print('SEAT surface estimate',fmt(seat),'pelvis target Z',round(hip_z,3))
entry_yaw=-math.pi/2; work_yaw=math.pi/2
entry_seat=Vector((-1.25,-1.10,seat_z))
def chair_matrix(target,yaw):
    return Matrix.Translation(target) @ Matrix.Rotation(yaw-chair_yaw,4,'Z') @ Matrix.Translation(-seat) @ chair_base
# Derive work seat from actual typing hand midpoint; constrain to the
# open knee bay, then apply small hand corrections.
h=evaluate(poses['type'][len(poses['type'])//2],work_yaw)
hands=(pos('LeftHand')+pos('RightHand'))/2
delta=hands-h
desired=key-delta
work_seat=Vector((max(-1.68,min(-1.42,desired.x)),max(-.95,min(-.50,desired.y)),seat_z))
game_seat=Vector((.40,-.72,seat_z))
print('WORK seat desired',fmt(desired),'constrained',fmt(work_seat),'gaming',fmt(game_seat))
# The sit clip is authored facing away from the chair. Preserve its actual
# horizontal pelvis displacement, rather than reversing Sit To Stand.
down=poses['down']
down_hips=[evaluate(p,entry_yaw) for p in down]
sit_xy=xy(entry_seat)
sit_targets=[sit_xy+xy(h-down_hips[-1]) for h in down_hips]
# In-place sit exports may lack enough backwards displacement to clear
# the chair before lowering. Add only the missing approach offset.
raw_start=sit_targets[0].copy()
safe_start=Vector((max(-1.50,min(-1.00,raw_start.x)),
                   min(entry_seat.y-.60,max(entry_seat.y-1.05,raw_start.y)),0))
correction=safe_start-raw_start
sit_targets=[p+correction*(1-smooth(i/max(1,len(down)-1))) for i,p in enumerate(sit_targets)]
p3=sit_targets[0]
print('SIT start correction',fmt(correction))
p1=Vector((.72,-5.,0)); waypoint=Vector((-.98,-3.55,0)); p2=Vector((-.98,-2.65,0))
print('PATH P1',fmt(p1),'waypoint',fmt(waypoint),'P2',fmt(p2),'P3',fmt(p3),'seat',fmt(entry_seat))
if not (-1.9<p3.x<-.4 and -2.55<p3.y<-.60):
    print('WARNING: stand-to-sit starting position outside expected corridor; inspect P3.')
# Preview path clearance against measured fixed props, using conservative
# 35 cm body radius. A warning is not a claim of collision-free motion.
obstacles=[(o.name,*bounds(o)) for o in (plant,table,beanbag,leftdesk,desk)]
def clearance(p):
    for name,a,b in obstacles:
        if a.x-.35<p.x<b.x+.35 and a.y-.35<p.y<b.y+.35: return name
    return None
def route(points):
    lengths=[(b-a).length for a,b in zip(points,points[1:])]
    total=sum(lengths)
    def at(d):
        d=max(0.,min(total,d))
        for i,L in enumerate(lengths):
            if d<=L or i==len(lengths)-1:
                return points[i].lerp(points[i+1],d/max(L,1e-6))
            d-=L
    return total,at
dist,at=route([p1,waypoint,p2])
approach_dist,approach_at=route([p2,p3])
warnings=set()
for length,fn in [(dist,at),(approach_dist,approach_at)]:
    for i in range(101):
        hit=clearance(fn(length*i/100))
        if hit: warnings.add(hit)
print('PATH conservative clearance warnings:',sorted(warnings))
# Timeline frames are preview holds; website will use the named state
# boundaries and loop/scroll control rather than autoplaying everything.
frames=[]
def add(pose,hip,yaw,seatpos,syaw,weight=0.,pitch=-.045,mode='',label=None,pick=0.,push=0.):
    frames.append((pose,xy(hip),yaw,seatpos.copy(),syaw,weight,pitch,mode,label,pick,push))
def walk_yaw(fn,d,total,previous):
    v=fn(min(total,d+.12))-fn(max(0,d-.12))
    return turn(previous,math.atan2(v.y,v.x),.22) if v.length>.0001 else previous
yaw=math.atan2((waypoint-p1).y,(waypoint-p1).x)
idle_n=len(poses['idle'])-1
for i in range(idle_n):
    add(loop('idle',i),p1,yaw,entry_seat,entry_yaw,label='01 ENTRANCE | idle loop' if i==0 else None)
n=max(2,round(dist/walk_speed*FPS)); walk_phase=0
for i in range(n+1):
    d=dist*i/n; yaw=walk_yaw(at,d,dist,yaw)
    p=loop('walk',walk_phase); walk_phase+=1
    if i<12: p=blend(loop('idle',idle_n-1),p,i/12)
    add(p,at(d),yaw,entry_seat,entry_yaw,label='02 SCROLL | repeated walk' if i==0 else None)
print('SCROLL WALK',round(dist,3),'m',n,'frames',round(n/max(1,len(poses['walk'])-1),2),'source clip cycles')
n=max(12,round(approach_dist/walk_speed*FPS))
for i in range(1,n+1):
    # Smooth deceleration during the last quarter of the approach.
    t=i/n; u=t if t<.75 else .75+.25*(1-(1-(t-.75)/.25)**2)
    d=approach_dist*u
    yaw=walk_yaw(approach_at,d,approach_dist,yaw)
    p=loop('walk',walk_phase); walk_phase+=1
    if i>n-12: p=blend(p,down[0],(i-(n-12))/12)
    add(p,approach_at(d),yaw,entry_seat,entry_yaw,label='03 APPROACH | decelerate' if i==1 else None)
start_yaw=yaw
for i in range(1,37):
    t=i/36
    # Small step-turn approximation using the existing walk, then settle.
    amount=.32*math.sin(math.pi*t)
    p=blend(down[0],loop('walk',walk_phase+i),amount)
    add(p,p3,turn(start_yaw,entry_yaw,smooth(t)),entry_seat,entry_yaw,label='04 TURN | face entrance' if i==1 else None)
for i,p in enumerate(down):
    t=i/max(1,len(down)-1)
    add(p,sit_targets[i],entry_yaw,entry_seat,entry_yaw,smooth(t),-.08-.08*t,label='05 STAND TO SIT' if i==0 else None)
prev=down[-1]
for i in range(18):
    add(blend(prev,loop('sit',i),min(1,(i+1)/12)),entry_seat,entry_yaw,entry_seat,entry_yaw,1,-.16,label='06 SEATED | stabilize' if i==0 else None)
# Rotate and roll into typing alignment, rather than jumping sideways.
for i in range(1,61):
    t=smooth(i/60); s=entry_seat.lerp(work_seat,t); a=turn(entry_yaw,work_yaw,t)
    add(loop('sit',18+i),s,a,s,a,1,-.12,label='07 SWIVEL | align workstation' if i==1 else None)
for i in range(60):
    add(loop('sit',78+i),work_seat,work_yaw,work_seat,work_yaw,1,-.12,label='08 WORK | seated idle' if i==0 else None)
for i,p in enumerate(poses['reach']):
    t=i/max(1,len(poses['reach'])-1)
    add(blend(loop('sit',137),p,min(1,(i+1)/8)),work_seat,work_yaw,work_seat,work_yaw,1,-.18,'type','09 SIT TO TYPE' if i==0 else None,pick=t)
for i in range(min(180,len(poses['type']))):
    p=blend(poses['reach'][-1],loop('type',i),min(1,(i+1)/8))
    add(p,work_seat,work_yaw,work_seat,work_yaw,1,-.18,'type','10 TYPING | loop' if i==0 else None,pick=1.)
prev=p
for i,p in enumerate(poses['return']):
    t=i/max(1,len(poses['return'])-1)
    add(blend(prev,p,min(1,(i+1)/8)),work_seat,work_yaw,work_seat,work_yaw,1,-.12,'type','11 TYPE TO SIT' if i==0 else None,pick=1-t)
# Roll parallel to desk, using a short procedural foot push correction.
for i in range(1,91):
    t=smooth(i/90); s=work_seat.lerp(game_seat,t)
    add(blend(poses['return'][-1],loop('sit',i),min(1,i/12)),s,work_yaw,s,work_yaw,1,-.10,'roll','12 LEG PUSH | roll to CRT' if i==1 else None,push=math.sin(math.pi*min(1,i/45)))
# Controller pickup is a procedural reach/attachment, not a downloaded clip.
for i in range(45):
    t=smooth((i+1)/45)
    add(blend(loop('sit',90),poses['game'][0],t),game_seat,work_yaw,game_seat,work_yaw,1,-.12,'pickup','13 CONTROLLER PICKUP' if i==0 else None,pick=t)
for i in range(min(180,len(poses['game']))):
    add(loop('game',i),game_seat,work_yaw,game_seat,work_yaw,1,-.10,'game','14 GAMING | loop' if i==0 else None,pick=1.)
prev=loop('game',min(180,len(poses['game']))-1)
for i in range(45):
    t=smooth((i+1)/45)
    add(blend(prev,loop('sit',i),t),game_seat,work_yaw,game_seat,work_yaw,1,-.12,'pickup','15 RETURN CONTROLLER' if i==0 else None,pick=1-t)
# Roll away from desk before standing, then turn to entrance.
exit_seat=Vector((-1.25,-1.10,seat_z))
for i in range(1,76):
    t=smooth(i/75); s=game_seat.lerp(exit_seat,t); a=turn(work_yaw,entry_yaw,t)
    add(loop('sit',45+i),s,a,s,a,1,-.10,label='16 ROLL BACK | face entrance' if i==1 else None)
up=poses['up']; up_hips=[evaluate(p,entry_yaw) for p in up]
for i,p in enumerate(up):
    t=i/max(1,len(up)-1)
    target=xy(exit_seat)+xy(up_hips[i]-up_hips[0])
    add(blend(loop('sit',120),p,min(1,(i+1)/8)),target,entry_yaw,exit_seat,entry_yaw,1-smooth(t),-.10*(1-t),label='17 SIT TO STAND' if i==0 else None)
end_xy=target
for i in range(45):
    add(blend(up[-1],loop('idle',i),min(1,(i+1)/12)),end_xy,entry_yaw,exit_seat,entry_yaw,label='18 STANDING | idle' if i==0 else None)
# Small world-space CCD corrections. Keep the original motion as the
# baseline, constrain corrections to avoid unnatural arm rotations.
def aim_joint(joint,end,target,max_angle):
    j=bone(joint); a=pos(end)-pos(joint); b=target-pos(joint)
    if a.length<.0001 or b.length<.0001: return
    q=a.rotation_difference(b)
    if q.angle>max_angle: q=Quaternion(q.axis,max_angle)
    world=rig.matrix_world@j.matrix
    pivot=world.translation.copy()
    world=Matrix.Translation(pivot)@q.to_matrix().to_4x4()@Matrix.Translation(-pivot)@world
    j.matrix=rig.matrix_world.inverted()@world; update()
def reach_hand(side,target,w):
    if w<=.001: return
    end=side+'Hand'
    target=pos(end).lerp(target,w)
    for _ in range(2):
        aim_joint(side+'ForeArm',end,target,.35)
        aim_joint(side+'Arm',end,target,.25)
def reach_foot(side,target,w):
    if w<=.001: return
    end=side+'Foot'; target=pos(end).lerp(target,w)
    for _ in range(2):
        aim_joint(side+'Leg',end,target,.30)
        aim_joint(side+'UpLeg',end,target,.20)
# Bake only the intended camera and player. Retain original hero camera.
camera=guide.copy(); camera.data=guide.data.copy(); camera.animation_data_clear()
camera.parent=None; camera.name='V14 FIRST PERSON CAMERA'
scene.collection.objects.link(camera)
camera.rotation_mode='QUATERNION'; camera.data.clip_start=.025
camera.data.shift_x=0; camera.data.shift_y=0; camera.data.lens=24
controller.animation_data_clear()
controller.rotation_mode='QUATERNION'
controller_home=controller.matrix_world.copy()
controller_center=center(controller)
controller_delta=controller_home.translation-controller_center
scene.camera=camera
for marker in list(scene.timeline_markers): scene.timeline_markers.remove(marker)
scene.frame_start=1; scene.frame_end=len(frames)
# Keyframe continuity and diagnostic errors.
previous_rot={}; previous_camera=None; previous_chair=None; previous_controller=None
last_eye=None; last_yaw=None; last_look=None; wrist_errors=[]; seat_errors=[]
def continuous(q,prev):
    q=q.copy()
    if prev is not None and q.dot(prev)<0: q.negate()
    return q
for f,(pose,target,yaw,s,syaw,w,pitch,mode,label,pick,push) in enumerate(frames,1):
    scene.frame_set(f)
    if last_yaw is not None: yaw=turn(last_yaw,yaw,1.)
    last_yaw=yaw
    root.location=(0,0,base_z); root.rotation_euler=(0,0,yaw+offset)
    apply(pose); update()
    h=pos('Hips')
    root.location.x+=target.x-h.x; root.location.y+=target.y-h.y
    # Standing feet floor calibration; seated pelvis matches measured cushion.
    foot_z=min(pos(n).z for n in footnames)
    dz_stand=max(-.12,min(.12,floor_offset-foot_z))
    dz_seat=hip_z-h.z
    root.location.z+=dz_stand*(1-w)+dz_seat*w
    chair.matrix_world=chair_matrix(s,syaw)
    update()
    if w>.98: seat_errors.append(abs(pos('Hips').z-hip_z))
    # Correct seated feet only when they visibly penetrate the floor.
    if w>.5:
        for side in ('Left','Right'):
            foot=pos(side+'Foot')
            toe=pos(side+'ToeBase')
            if min(foot.z,toe.z)<floor_offset-.025:
                target_foot=foot+Vector((0,0,floor_offset-min(foot.z,toe.z)))
                reach_foot(side,target_foot,w)
    if mode=='roll' and push>.01:
        foot=pos('RightFoot')
        target_foot=foot+Vector((.10*push,-.10*push,max(0.,floor_offset-foot.z)))
        reach_foot('Right',target_foot,push)
    if mode=='type':
        for side,sign in [('Left',-1),('Right',1)]:
            # Preserve source finger motion and a little wrist motion.
            hand=pos(side+'Hand')
            desired=Vector((key.x+sign*.12,key.y-.035,key.z+.035))
            desired.x+=max(-.035,min(.035,(hand.x-desired.x)*.12))
            reach_hand(side,desired,pick)
            if pick>.99: wrist_errors.append((pos(side+'Hand')-desired).length)
    if mode in ('pickup','game'):
        hands=(pos('LeftHand')+pos('RightHand'))/2
        if mode=='pickup':
            # First half reaches towards desk, second half brings controller to lap.
            q=min(1.,pick*2)
            hold=controller_center.lerp(hands,smooth(max(0.,2*pick-1)))
            for side,sign in [('Left',-1),('Right',1)]:
                reach_hand(side,hold+Vector((sign*.065,0,.015)),q)
            hands=(pos('LeftHand')+pos('RightHand'))/2
            carried=controller_center.lerp(hands+Vector((0,.035,-.025)),smooth(max(0.,2*pick-1)))
        else: carried=hands+Vector((0,.035,-.025))
        m=controller_home.copy(); m.translation=carried+controller_delta
        controller.matrix_world=m
    else: controller.matrix_world=controller_home
    update()
    head=pos('Head'); top=pos('HeadTop_End')
    heading=Vector((math.cos(yaw),math.sin(yaw),0))
    eye=head.lerp(top,.65)+heading*.115+Vector((0,0,.018))
    # Keep camera on character, damp small frame-to-frame head jitter.
    if last_eye is not None: eye=last_eye.lerp(eye,.65)
    last_eye=eye.copy(); camera.location=eye
    look=Vector((heading.x,heading.y,pitch))
    if mode in ('type','game'):
        screen=center(monitor if mode=='type' else tv)
        look=look.normalized().lerp((screen-eye).normalized(),.30*pick)
    look=look.normalized()
    if last_look is not None: look=last_look.lerp(look,.65).normalized()
    last_look=look.copy()
    camera.rotation_quaternion=continuous(look.to_track_quat('-Z','Y'),previous_camera)
    previous_camera=camera.rotation_quaternion.copy()
    for p in rig.pose.bones:
        p.rotation_quaternion=continuous(p.rotation_quaternion,previous_rot.get(p.name))
        previous_rot[p.name]=p.rotation_quaternion.copy()
        for prop in ('location','rotation_quaternion','scale'):
            p.keyframe_insert(data_path=prop,frame=f,group=p.name)
    chair.rotation_quaternion=continuous(chair.rotation_quaternion,previous_chair)
    previous_chair=chair.rotation_quaternion.copy()
    controller.rotation_quaternion=continuous(controller.rotation_quaternion,previous_controller)
    previous_controller=controller.rotation_quaternion.copy()
    for obj,props in [(root,('location','rotation_euler')),(chair,('location','rotation_quaternion')),
                      (controller,('location','rotation_quaternion')),(camera,('location','rotation_quaternion'))]:
        for prop in props: obj.keyframe_insert(data_path=prop,frame=f)
    if label:
        scene.timeline_markers.new(label,frame=f)
        print('MARKER',f,label,'eye Z',round(eye.z,3))
    if f%100==0: print('V14 BAKED',f,'/',len(frames))
# Linear interpolation between baked samples, including Blender 5 action slots.
for obj in (rig,root,chair,controller,camera):
    ad=obj.animation_data
    if not ad or not ad.action: continue
    act=ad.action
    curves=[]
    if hasattr(act,'fcurves'): curves.extend(act.fcurves)
    for layer in getattr(act,'layers',[]):
        for strip in layer.strips:
            for bag in getattr(strip,'channelbags',[]): curves.extend(bag.fcurves)
    for fc in curves:
        for k in fc.keyframe_points: k.interpolation='LINEAR'
scene.camera=camera
scene.frame_set(1); update()
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            sp=area.spaces.active; sp.camera=camera; sp.use_local_camera=False
            sp.region_3d.view_perspective='CAMERA'; sp.overlay.show_overlays=False
scene.render.filepath=str(source.parent/'studio_v14_full_workflow.png')
print('TYPING wrist residual median/max (m):',round(statistics.median(wrist_errors),3) if wrist_errors else 'N/A',round(max(wrist_errors),3) if wrist_errors else 'N/A')
print('SEATED pelvis residual max (m):',round(max(seat_errors),3) if seat_errors else 'N/A')
print('NOTE: seat estimate, turn steps, foot push, controller grip and collision clearance require visual validation.')
bpy.ops.wm.save_as_mainfile(filepath=str(dest))
print('V14 FULL WORKFLOW SAVED:',dest)
print('Active camera:',scene.camera.name,'| frames:',len(frames),'| duration:',round(len(frames)/FPS,2),'s')
print('Play from frame 1. Timeline markers identify every transition.')

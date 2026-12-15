"""V15.3: complete first-person portfolio choreography preview.
Run in Blender from studio_v10_3_trimmed.blend. New output only.
Source Mixamo FBX files stay local. No website or previous scene changes.
75-degree entry chair, measured approach screening, separate swivel/roll, and two screen gateways.
Blender preview only; /work and /play route markers are integration contracts, not deployed pages.
"""
import bpy, math, statistics, re
from pathlib import Path
from mathutils import Vector, Matrix, Quaternion, Euler

source = Path(bpy.data.filepath).resolve()
if source.name != 'studio_v10_3_trimmed.blend':
    raise RuntimeError('Open studio_v10_3_trimmed.blend (NOT V12) first.')
dest = source.parent / 'studio_v15_3_screen_immersion.blend'
if dest.exists():
    raise RuntimeError('V15.3 already exists. Open it instead of overwriting.')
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
# Read-only carpet check before importing FBX or changing the room.
# mathutils.Vector stores single-precision coordinates. Keep a real
# 1 cm inset beyond the minimum rather than comparing a rounded vector
# exactly against the double-precision lower bound.
rug=require('thick woven area rug')
rlo,rhi=bounds(rug)
p2=Vector((-.98,-2.65,0))
p1=Vector((p2.x,max(rlo.y+.31,p2.y-.65),0))
waypoint=p1.lerp(p2,.5)
print('CARPET PREFLIGHT bounds',fmt(rlo),fmt(rhi),'start',fmt(p1),'checkpoint',fmt(p2))
eps=1e-5
if not (rlo.x+.30-eps<=p1.x<=rhi.x-.30+eps and rlo.y+.30-eps<=p1.y<=rhi.y-.30+eps and p1.y<p2.y-.15):
    raise RuntimeError('Carpet start outside corridor: bounds='+str((fmt(rlo),fmt(rhi)))+' start='+str(fmt(p1))+' checkpoint='+str(fmt(p2)))
print('CARPET START PASSED: scroll distance',round((p2-p1).length,3),'m')
paths={k:locate(v) for k,v in stems.items()}
print('V15.3 PREFLIGHT:',source.name)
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
            vg=o.vertex_groups.new(name='V15.3 first person head mask')
            vg.add(verts,1,'REPLACE')
            m=o.modifiers.new('V15.3 hide head','MASK'); m.vertex_group=vg.name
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
    act.name='V15.3 source | '+stems[k]; act.use_fake_user=True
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
work_yaw=math.pi/2; entry_yaw=work_yaw-math.radians(75)
entry_seat=Vector((-1.25,-1.10,seat_z))
def chair_matrix(target,yaw):
    return Matrix.Translation(target) @ Matrix.Rotation(yaw-chair_yaw,4,'Z') @ Matrix.Translation(-seat) @ chair_base
# Derive work seat from actual typing hand midpoint; constrain to the
# open knee bay, then apply small hand corrections.
h=evaluate(poses['type'][len(poses['type'])//2],work_yaw)
hands=(pos('LeftHand')+pos('RightHand'))/2
delta=hands-h
desired=key-delta
work_seat=Vector((max(-1.68,min(-1.42,desired.x))+.064,max(-.95,min(-.50,desired.y)),seat_z))
game_seat=Vector((.40,-.72,seat_z))
print('WORK seat desired',fmt(desired),'constrained',fmt(work_seat),'gaming',fmt(game_seat))
# Validate candidate chair positions and approach using actual chair vertices.
# AABB/circle screening is conservative, not a skinned-mesh collision test.
obstacles=[(o.name,*bounds(o)) for o in (plant,table,beanbag,leftdesk,desk)]
chair_points=[p.copy() for p in pts]
def chair_bounds(target,yaw):
    q=Matrix.Rotation(yaw-chair_yaw,3,'Z')
    ps=[target+q@(p-seat) for p in chair_points]
    return (Vector(tuple(min(p[i] for p in ps) for i in range(3))),
            Vector(tuple(max(p[i] for p in ps) for i in range(3))))
def box_clear(a,b,margin=.02):
    return all(not all(a[i]<hi[i]+margin and b[i]>lo[i]-margin for i in range(3))
               for _,lo,hi in obstacles)
def circle_clear(p,boxes,r=.37):
    for name,a,b in boxes:
        dx=max(a.x-p.x,0.,p.x-b.x); dy=max(a.y-p.y,0.,p.y-b.y)
        if dx*dx+dy*dy<r*r: return False
    return True
def path_clear(points,boxes):
    return all(circle_clear(a.lerp(b,i/60),boxes)
               for a,b in zip(points,points[1:]) for i in range(61))
def chair_clear(s,yaw):
    a,b=chair_bounds(s,yaw)
    return box_clear(a,b)
# Keep the measured 5 cm left desk gap, even if source seat estimate varies.
a,b=chair_bounds(work_seat,work_yaw)
ldlo,ldhi=bounds(leftdesk)
work_seat.x+=max(0.,ldhi.x+.05-a.x)
if not chair_clear(work_seat,work_yaw):
    raise RuntimeError('V15.3 work chair clearance screening failed; inspect geometry before baking.')
down=poses['down']
down_hips=[evaluate(p,entry_yaw) for p in down]
# Carpet start and checkpoint were validated in read-only preflight.
heading=Vector((math.cos(entry_yaw),math.sin(entry_yaw),0))
candidates=[]
for ex in (-1.25,-1.30,-1.35,-1.40,-1.45):
    for ey in (-1.10,-1.00,-.95):
        s=Vector((ex,ey,seat_z))
        if not all(chair_clear(s,turn(entry_yaw,work_yaw,i/24)) for i in range(25)): continue
        if not all(chair_clear(s.lerp(work_seat,i/24),work_yaw) for i in range(25)): continue
        ca,cb=chair_bounds(s,entry_yaw)
        boxes=obstacles+[('entry chair',ca,cb)]
        if not path_clear([p1,waypoint,p2],boxes): continue
        for d in (.85,.95,1.05,1.15):
            start=xy(s)+heading*d
            for ax in (-.58,-.50,-.44,-.40):
                for ay in (-1.95,-1.75,-1.55):
                    ap=Vector((ax,ay,0))
                    if not path_clear([p2,ap,start],boxes): continue
                    v=start-ap
                    if v.length<.1: continue
                    ang=abs(math.atan2(math.sin(entry_yaw-math.atan2(v.y,v.x)),math.cos(entry_yaw-math.atan2(v.y,v.x))))
                    if ang>math.radians(100): continue
                    score=abs(ex+1.25)*2+abs(ey+1.10)*2+abs(d-.95)+abs(ang-math.radians(75))*.3+(ap-p2).length*.05
                    candidates.append((score,s.copy(),start.copy(),ap.copy(),ang))
if not candidates:
    raise RuntimeError('No screened 75-degree approach found. V10.3/V14 are unchanged; inspect clearance.')
_,entry_seat,p3,approach_waypoint,approach_turn=min(candidates,key=lambda c:c[0])
sit_xy=xy(entry_seat)
sit_targets=[sit_xy+xy(h-down_hips[-1]) for h in down_hips]
correction=p3-sit_targets[0]
sit_targets=[p+correction*(1-smooth(i/max(1,len(down)-1))) for i,p in enumerate(sit_targets)]
print('V15.3 CLEARANCE SCREEN PASSED: entry',fmt(entry_seat),'work',fmt(work_seat),
      'approach waypoint',fmt(approach_waypoint),'P3',fmt(p3),'turn degrees',round(math.degrees(approach_turn),1))
print('V15.3 SIT correction',fmt(correction),'chair angle from monitor: 75 degrees')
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
approach_dist,approach_at=route([p2,approach_waypoint,p3])
print('PATH screening complete; actual animated body clearance remains unverified.')
# Timeline frames are preview holds; website will use the named state
# boundaries and loop/scroll control rather than autoplaying everything.
frames=[]
gates={}
def gateway(pose,s,yaw,kind):
    # Freeze the held interaction pose during the preview; runtime pauses at TAKEOVER.
    for i in range(30+24+30):
        if i<30: amount=((i+1)/30)**2.5
        elif i<54: amount=1.
        else: amount=1-smooth((i-53)/30)
        label=(kind.upper()+' | SCREEN APPROACH' if i==0 else
               kind.upper()+' | TAKEOVER /'+kind if i==29 else
               kind.upper()+' | RETURN TO ROOM' if i==54 else None)
        add(pose,s,yaw,s,yaw,1,-.18 if kind=='work' else -.10,'type' if kind=='work' else 'game',label,pick=1.)
        gates[len(frames)]=(kind,amount)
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
print('TOTAL WALK estimate seconds:',round((dist+approach_dist)/walk_speed,2))
n=max(12,round(approach_dist/walk_speed*FPS))
for i in range(1,n+1):
    # Smooth deceleration during the last quarter of the approach.
    t=i/n; q=(t-.75)/.25; u=t if t<.75 else .75+.25*(q+q*q-q*q*q)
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
    add(p,p3,turn(start_yaw,entry_yaw,smooth(t)),entry_seat,entry_yaw,label='04 TURN | face angled chair' if i==1 else None)
for i,p in enumerate(down):
    t=i/max(1,len(down)-1)
    add(p,sit_targets[i],entry_yaw,entry_seat,entry_yaw,smooth(t),-.08-.08*t,label='05 STAND TO SIT' if i==0 else None)
prev=down[-1]
for i in range(18):
    add(blend(prev,loop('sit',i),min(1,(i+1)/12)),entry_seat,entry_yaw,entry_seat,entry_yaw,1,-.16,label='06 SEATED | stabilize' if i==0 else None)
# Head leads the chair, then swivel in place and roll separately.
head_lead={}
for i in range(1,13):
    add(loop('sit',18+i),entry_seat,entry_yaw,entry_seat,entry_yaw,1,-.12,label='07A HEAD LEAD | look to monitor' if i==1 else None)
    head_lead[len(frames)]=math.radians(12)*smooth(i/12)
for i in range(1,49):
    t=smooth(i/48); a=turn(entry_yaw,work_yaw,t)
    add(loop('sit',30+i),entry_seat,a,entry_seat,a,1,-.12,label='07B SWIVEL | 75 degrees' if i==1 else None)
    head_lead[len(frames)]=math.radians(12)*(1-t)
for i in range(1,31):
    t=smooth(i/30); s=entry_seat.lerp(work_seat,t)
    add(loop('sit',78+i),s,work_yaw,s,work_yaw,1,-.12,'roll',label='07C ROLL | align workstation' if i==1 else None,push=math.sin(math.pi*i/30))
for i in range(60):
    add(loop('sit',78+i),work_seat,work_yaw,work_seat,work_yaw,1,-.12,label='08 WORK | seated idle' if i==0 else None)
for i,p in enumerate(poses['reach']):
    t=i/max(1,len(poses['reach'])-1)
    add(blend(loop('sit',137),p,min(1,(i+1)/8)),work_seat,work_yaw,work_seat,work_yaw,1,-.18,'type','09 SIT TO TYPE' if i==0 else None,pick=t)
for i in range(90):
    p=blend(poses['reach'][-1],loop('type',i),min(1,(i+1)/8))
    add(p,work_seat,work_yaw,work_seat,work_yaw,1,-.18,'type','10 TYPING | loop' if i==0 else None,pick=1.)
prev=p
gateway(prev,work_seat,work_yaw,'work')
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
gateway(poses['game'][0],game_seat,work_yaw,'play')
for i in range(min(180,len(poses['game']))):
    add(loop('game',i),game_seat,work_yaw,game_seat,work_yaw,1,-.10,'game','14 GAMING | loop' if i==0 else None,pick=1.)
prev=loop('game',min(180,len(poses['game']))-1)
for i in range(45):
    t=smooth((i+1)/45)
    add(blend(prev,loop('sit',i),t),game_seat,work_yaw,game_seat,work_yaw,1,-.12,'pickup','15 RETURN CONTROLLER' if i==0 else None,pick=1-t)
# Roll away from desk before standing, then turn to entrance.
exit_seat=entry_seat.copy()
for i in range(1,76):
    t=smooth(i/75); s=game_seat.lerp(exit_seat,t); a=turn(work_yaw,entry_yaw,t)
    add(loop('sit',45+i),s,a,s,a,1,-.10,label='16 ROLL BACK | angled chair' if i==1 else None)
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
camera.parent=None; camera.name='V15.3 FIRST PERSON CAMERA'
scene.collection.objects.link(camera)
camera.rotation_mode='QUATERNION'; camera.data.clip_start=.025
camera.data.shift_x=0; camera.data.shift_y=0; camera.data.lens=24
controller.animation_data_clear()
controller.rotation_mode='QUATERNION'
controller_home=controller.matrix_world.copy()
controller_center=center(controller)
controller_delta=controller_home.translation-controller_center
# Find actual screen polygons by the material inherited from V10's original screens.
def screen_geometry(root_obj,old_name):
    old=require(old_name)
    mat=old.data.materials[0]
    ps=[]; normals=[]
    for o in root_obj.children_recursive:
        if o.type!='MESH': continue
        nm=o.matrix_world.to_3x3().inverted().transposed()
        for poly in o.data.polygons:
            if poly.material_index>=len(o.data.materials) or o.data.materials[poly.material_index]!=mat: continue
            ps.extend(o.matrix_world@o.data.vertices[i].co for i in poly.vertices)
            normals.append((nm@poly.normal).normalized()*poly.area)
    if not ps: raise RuntimeError('Cannot locate actual screen material: '+old_name)
    c=Vector(tuple((min(p[i] for p in ps)+max(p[i] for p in ps))/2 for i in range(3)))
    n=sum(normals,Vector((0,0,0)))
    n.z=0
    if n.length<.001: n=Vector((0,-1,0))
    n.normalize()
    return c,n,ps
screens={'work':screen_geometry(monitor,'portfolio monitor screen'),'play':screen_geometry(tv,'CRT game display')}
def screen_target(kind,eye):
    c,n,ps=screens[kind]; n=n.copy()
    if n.dot(eye-c)<0: n.negate()
    right=Vector((n.y,-n.x,0))
    w=max((p-c).dot(right) for p in ps)-min((p-c).dot(right) for p in ps)
    h=max(p.z for p in ps)-min(p.z for p in ps)
    aspect=(scene.render.resolution_x*scene.render.pixel_aspect_x)/(scene.render.resolution_y*scene.render.pixel_aspect_y)
    tanx=math.tan(camera.data.angle_x/2); tany=tanx/aspect
    d=max(.12+max((p-c).dot(n) for p in ps),.88*min(w/(2*tanx),h/(2*tany)))
    return c+n*d,c
scene.camera=camera
scene['portfolio_work_route']='/work'
scene['portfolio_play_route']='/play'
scene['portfolio_gateway_note']='Preview markers: pause at TAKEOVER; navigate in website; resume RETURN TO ROOM on exit.'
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
    look_yaw=yaw+head_lead.get(f,0.)
    look=Vector((math.cos(look_yaw),math.sin(look_yaw),pitch))
    if mode in ('type','game'):
        screen=screens['work' if mode=='type' else 'play'][0]
        look=look.normalized().lerp((screen-eye).normalized(),.30*pick)
    look=look.normalized()
    if last_look is not None: look=last_look.lerp(look,.65).normalized()
    last_look=look.copy()
    if f in gates:
        kind,amount=gates[f]
        target_eye,screen_center=screen_target(kind,eye)
        camera.location=eye.lerp(target_eye,amount)
        look=look.lerp((screen_center-camera.location).normalized(),amount).normalized()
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
    if f%100==0: print('V15.3 BAKED',f,'/',len(frames))
# Retain the localized V15.2 bodycam motion, without altering the gateways.
cam=camera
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

# Power on the actual screen materials while the character is still interacting.
# Both screen materials are inherited from the original room artwork.
def power_on(kind,old_name,lead_frames):
    approach=marker(kind.upper()+' | SCREEN APPROACH')
    takeover=marker(kind.upper()+' | TAKEOVER')
    on=approach-lead_frames
    old=require(old_name)
    mat=old.data.materials[0]
    if not mat or not mat.use_nodes:
        raise RuntimeError('Expected node material for '+old_name)
    nt=mat.node_tree
    output=next((n for n in nt.nodes if n.type=='OUTPUT_MATERIAL' and n.is_active_output),None)
    if output is None or not output.inputs['Surface'].is_linked:
        raise RuntimeError('Missing screen surface shader: '+old_name)
    link=output.inputs['Surface'].links[0]
    original=link.from_socket
    nt.links.remove(link)
    dark=nt.nodes.new('ShaderNodeBsdfPrincipled')
    dark.label='V15.3 screen powered off'
    dark.inputs['Base Color'].default_value=(.002,.003,.005,1)
    dark.inputs['Roughness'].default_value=.36
    mix=nt.nodes.new('ShaderNodeMixShader')
    mix.label='V15.3 power-on animation'
    nt.links.new(dark.outputs[0],mix.inputs[1])
    nt.links.new(original,mix.inputs[2])
    nt.links.new(mix.outputs[0],output.inputs['Surface'])
    factor=mix.inputs[0]
    # Short, non-repeating startup flicker; no sustained strobe.
    levels=[(1,0.),(on-1,0.),(on,.22),(on+3,.72),(on+5,.42),(on+8,1.),(approach,1.),(takeover,1.)]
    for f,v in levels:
        factor.default_value=v
        factor.keyframe_insert(data_path='default_value',frame=f)
    # A small area light simulates the screen illuminating the desk and hands.
    scene.frame_set(approach)
    c,n,ps=screens[kind]; n=n.copy()
    if n.dot(camera.location-c)<0: n.negate()
    light_data=bpy.data.lights.new('V15.3 '+kind+' screen glow','AREA')
    light=bpy.data.objects.new(light_data.name,light_data)
    scene.collection.objects.link(light)
    light.location=c+n*.045
    light.rotation_euler=n.to_track_quat('-Z','Y').to_euler()
    light_data.shape='RECTANGLE'
    light_data.size=.65 if kind=='work' else .40
    light_data.size_y=.38 if kind=='work' else .30
    light_data.color=(.72,.84,1.) if kind=='work' else (.68,.84,1.)
    for f,v in levels:
        light_data.energy=v*(18. if kind=='work' else 10.)
        light_data.keyframe_insert(data_path='energy',frame=f)
    scene.timeline_markers.new(kind.upper()+' | POWER ON',frame=on)
    print(kind.upper(),'power on',on,'approach',approach,'takeover',takeover)
power_on('work','portfolio monitor screen',15)
power_on('play','CRT game display',12)
scene['portfolio_gateway_note']='90 typing frames at 30 FPS; power on during final 15; 30-frame accelerating entry. Web runtime must hand off at TAKEOVER and reverse from RETURN TO ROOM.'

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
camera.data.show_passepartout=True
camera.data.passepartout_alpha=1.0
scene.frame_set(1); update()
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            sp=area.spaces.active; sp.camera=camera; sp.use_local_camera=False
            sp.region_3d.view_perspective='CAMERA'; sp.overlay.show_overlays=False
            sp.region_3d.view_camera_zoom=27.0
            sp.region_3d.view_camera_offset=(0.0,0.0)
scene.render.filepath=str(source.parent/'studio_v15_3_screen_immersion.png')
print('TYPING wrist residual median/max (m):',round(statistics.median(wrist_errors),3) if wrist_errors else 'N/A',round(max(wrist_errors),3) if wrist_errors else 'N/A')
print('SEATED pelvis residual max (m):',round(max(seat_errors),3) if seat_errors else 'N/A')
print('NOTE: AABB/circle screening is not mesh collision certification. Verify sit, grip, screen framing and return visually. Web routing not implemented.')
bpy.ops.wm.save_as_mainfile(filepath=str(dest))
print('V15.3 FULL WORKFLOW SAVED:',dest)
print('Active camera:',scene.camera.name,'| frames:',len(frames),'| duration:',round(len(frames)/FPS,2),'s')
print('Play from frame 1. POWER ON, TAKEOVER and RETURN markers are web integration points; no live navigation yet.')

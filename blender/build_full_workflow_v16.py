"""V16: one consolidated, non-destructive V14 first-person preview.
Open studio_v14_full_workflow.blend. Local PC GLB required.
Daniel Cardona, Dream Computer Setup (Sketchfab, CC BY; retain attribution).
No website deployment. Save a new .blend only; inspect diagnostic warnings.
"""
import bpy, math, os, statistics
from pathlib import Path
from mathutils import Vector, Matrix, Quaternion
from collections import defaultdict

src = Path(bpy.data.filepath).resolve()
if src.name != 'studio_v14_full_workflow.blend':
    raise RuntimeError('Open the original studio_v14_full_workflow.blend first.')
dst = src.parent / 'studio_v16_full_workflow.blend'
if dst.exists():
    raise RuntimeError('V16 already exists; no overwrite. Open the existing preview.')
project = src.parents[2]
override = globals().get('V16_PC_PATH') or os.environ.get('V16_PC_PATH')
if override:
    pc_path = Path(override).expanduser()
else:
    candidates = []
    for folder in (project/'assets'/'models', Path.home()/'Downloads'):
        if folder.is_dir():
            candidates += [p for p in folder.rglob('*') if p.is_file() and p.suffix.lower() in ('.glb','.gltf') and (('dream' in p.stem.lower() and 'computer' in p.stem.lower()) or 'thermaltake' in p.stem.lower())]
    candidates = sorted(set(candidates))
    if len(candidates) != 1:
        raise RuntimeError('Set V16_PC_PATH to the exact downloaded Dream Computer Setup GLB path. Candidates: '+str(candidates))
    pc_path = candidates[0]
if not pc_path.is_file():
    raise FileNotFoundError(str(pc_path))
s = bpy.context.scene
def req(n):
    o = bpy.data.objects.get(n)
    if not o: raise RuntimeError('Missing V14 object: '+n)
    return o
root = req('V8 player movement root')
rigs = [o for o in root.children_recursive if o.type=='ARMATURE']
if len(rigs)!=1: raise RuntimeError('Expected one player armature')
rig=rigs[0]
chair=req('V4 mesh office chair')
cam=req('V14 FIRST PERSON CAMERA')
mon=req('V10 Curved monitor')
key=req('V10 Mechanical keyboard')
mouse=req('V10 Wireless mouse rat')
crt=req('V10 CRT television')
pad=req('V10 PS4 controller')
ms=req('V10 monitor interactive screen')
ts=req('V10 CRT interactive screen')
desk=req('long desk walnut slab')
left=req('left return walnut slab')
shelf=req('left floating shelf')
led=req('shelf LED strip')
obstacles=[left,desk,req('coffee table smoked glass'),req('V4 foreground potted plant')]
bones=list(rig.pose.bones)
bn={p.name.split(':')[-1]:p for p in bones}
for n in ('Hips','Head','HeadTop_End','LeftHand','RightHand','LeftArm','RightArm','LeftForeArm','RightForeArm'):
    if n not in bn: raise RuntimeError('Missing bone '+n)
def upd(): bpy.context.view_layer.update()
def pos(n): return rig.matrix_world@bn[n].head
def clamp(t): return max(0.,min(1.,t))
def ease(t):
    t=clamp(t); return t*t*(3-2*t)
def rz(a): return Matrix.Rotation(math.radians(a),4,'Z')
def vxy(x,y,z): return Vector((x,y,z))
def around(old,new,deg):
    return Matrix.Translation(new)@rz(deg)@Matrix.Translation(-old)
def meshes(o): return [m for m in [o]+list(o.children_recursive) if m.type=='MESH']
def points(o):
    dg=bpy.context.evaluated_depsgraph_get()
    return [e.matrix_world@Vector(v) for m in meshes(o) for e in [m.evaluated_get(dg)] for v in e.bound_box]
def box(pts):
    if not pts: raise RuntimeError('Empty mesh bounds')
    return tuple(Vector([fn(p[i] for p in pts) for i in range(3)]) for fn in (min,max))
def bounds(o): return box(points(o))
def centre(o):
    a,b=bounds(o); return (a+b)/2
def gap(a,b):
    return max(max(a[0][i]-b[1][i],b[0][i]-a[1][i]) for i in range(3))
def fmt(v): return tuple(round(float(x),3) for x in v)
def move(o,d):
    m=o.matrix_world.copy(); m.translation+=Vector(d); o.matrix_world=m; upd()
def place(o,x,y,z=None,angle=0):
    a,b=bounds(o); c=(a+b)/2
    o.matrix_world=around(c,c,angle)@o.matrix_world; upd()
    a,b=bounds(o); c=(a+b)/2
    move(o,(x-c.x,y-c.y,0 if z is None else z-a.z))
    print('PLACED',o.name,fmt(bounds(o)[0]),fmt(bounds(o)[1]))
def group_move(prefixes,delta):
    found=[o for o in s.objects if any(o.name.startswith(p) for p in prefixes)]
    chosen=[o for o in found if not any(p in found for p in o.parent_recursive)]
    for o in chosen: move(o,delta)
    print('ACCESSORY MOVE',prefixes,len(chosen),delta)
def mix_pose(a,b,t):
    return [(x[0].lerp(y[0],t),x[1].slerp(y[1],t),x[2].lerp(y[2],t)) for x,y in zip(a,b)]
def apply_pose(p):
    for b,(l,q,sc) in zip(bones,p):
        b.rotation_mode='QUATERNION'; b.location=l; b.rotation_quaternion=q; b.scale=sc

expected=[128,443,542,578,646,664,724,784,821,1001,1030,1120,1165,1317,1362,1437,1506]
actual={m.frame for m in s.timeline_markers}
if not set(expected).issubset(actual) or s.frame_end<1550:
    raise RuntimeError('V14 timeline mismatch; do not apply to a different build.')
print('V16 PREFLIGHT OK',src,pc_path)
# Capture the exact baked V14 pose and world transforms before editing.
samples={}
for f in range(1,1551):
    s.frame_set(f); upd()
    samples[f]=(root.matrix_world.copy(),[b.matrix_basis.decompose() for b in bones],pos('Hips').copy(),cam.matrix_world.copy(),chair.matrix_world.copy(),pad.matrix_world.copy())
    if f%300==0: print('CAPTURED V14',f)
s.frame_set(646); upd()
base_chair=samples[646][4]
chair_pts=points(chair)
hip0=samples[646][2]
pivot=samples[578][2]
entry=around(pivot,pivot,-15)@hip0
work=vxy(-1.6,-.83,hip0.z)
way=vxy(-1.1,-.72,hip0.z)
game=vxy(.03,-.72,hip0.z)
# Fixed transforms match the previously measured V14 chair sweeps.
def chair_at(h,a): return around(hip0,h,a)@base_chair
ob={o.name:bounds(o) for o in obstacles}
routes=[('entry-work',entry,work,-15,-90),('work-way',work,way,-90,-180),('way-CRT',way,game,-180,-180),('CRT-way',game,way,-180,-180),('way-entry',way,entry,-180,-15)]
for label,a,b,r1,r2 in routes:
    gs={n:999. for n in ob}
    for i in range(101):
        t=i/100; m=around(hip0,a.lerp(b,t),r1+(r2-r1)*t)
        bb=box([m@p for p in chair_pts])
        for n,o in ob.items(): gs[n]=min(gs[n],gap(bb,o))
    print('CHAIR SWEEP CM',label,{n:round(v*100,1) for n,v in gs.items()})
    if min(gs.values())<-.005: raise RuntimeError('Unexpected chair overlap: '+label)
# Preserve original objects; move only the agreed workstation and affected accessories.
s.frame_set(1); upd()
place(mon,-2.68,-.83,.832,90)
place(key,-2.30,-.83,.829,90)
mat=bpy.data.objects.get('desk mat')
if mat: place(mat,-2.40,-.83,.827,90)
group_move(('tablet body','tablet screen','tablet stand'),(.45,1.24,.053))
group_move(('open notebook','notebook ruled line','notebook pen'),(0,-1.04,0))
group_move(('earbud charging case',),(0,-.88,0))
group_move(('desk lamp base','desk lamp lower arm','desk lamp upper arm','lamp joint','black task lamp shade','task lamp luminous diffuser'),(0,-1.55,0))
# Mouse scale uses evaluated bounds, including the animated asset, not a guessed source scale.
a,b=bounds(mouse); span=max(b-a)
if span<=0: raise RuntimeError('Invalid mouse dimensions')
mouse.scale*=.18/span; upd()
place(mouse,-2.30,-.39,.836,90)
mouse_home=mouse.matrix_world.copy()
mouse_target=centre(mouse)
mouse_target.z=bounds(mouse)[1].z+.018
key_target=centre(key); key_target.z=bounds(key)[1].z+.025
mon_target=centre(ms); crt_target=centre(ts)
# Controller home on the right side of the CRT, close to the front edge.
pad.animation_data_clear()
place(pad,.67,.17,.832)
pad_home=pad.matrix_world.copy()
pad_centre=centre(pad)
pad_offset=pad_home.translation-pad_centre
# Import only the selected PC asset; retain its hierarchy and animations.
before=set(bpy.data.objects)
bpy.ops.import_scene.gltf(filepath=str(pc_path))
imported=list(set(bpy.data.objects)-before)
if not any(o.type=='MESH' for o in imported): raise RuntimeError('PC import contains no mesh')
pc=bpy.data.objects.new('V16 Thermaltake Core P5',None); s.collection.objects.link(pc)
for o in imported:
    if o.parent not in imported:
        m=o.matrix_world.copy(); o.parent=pc; o.matrix_world=m
    if o.type in ('LIGHT','CAMERA'): o.hide_render=True; o.hide_viewport=True
upd()
s.frame_set(1); upd()
a,b=bounds(pc)
if b.z-a.z<1e-6: raise RuntimeError('Invalid PC height')
pc.scale*=.50/(b.z-a.z); upd()
# Imported glTF front is provisional; inspect exposed components in preview.
place(pc,-1.65,.86,.832)
pc['source']='Dream Computer Setup — Daniel Cardona — https://sketchfab.com/3d-models/dream-computer-setup-82f78bbaf2d34f01af854a52151dbf49'
pc['license']='CC Attribution; retain creator and source in portfolio credits'
# Conservative static batching: never join animated, skinned, shape-keyed or parent meshes.
def animated(o):
    return bool(o.animation_data and (o.animation_data.action or len(o.animation_data.nla_tracks)))
def safe_static(o):
    return (o.type=='MESH' and not o.children and not o.modifiers and not o.data.shape_keys and not any(animated(q) for q in [o]+list(o.parent_recursive)) and not o.constraints)
groups=defaultdict(list)
for o in imported:
    if safe_static(o): groups[tuple(m.name if m else '' for m in o.data.materials)].append(o)
bpy.ops.object.select_all(action='DESELECT')
merged=0
for group in groups.values():
    if len(group)<2: continue
    for o in group: o.select_set(True)
    bpy.context.view_layer.objects.active=group[0]
    bpy.ops.object.join()
    merged+=len(group)-1
    bpy.ops.object.select_all(action='DESELECT')
print('PC STATIC MESHES MERGED',merged,'remaining meshes',len(meshes(pc)))
a,b=bounds(pc)
print('PC SHELF LED CLEARANCE CM',round((bounds(led)[0].z-b.z)*100,1))
print('PC DESK BACK CLEARANCE CM',round((bounds(desk)[1].y-b.y)*100,1))
if a.x<bounds(desk)[0].x or b.x>bounds(desk)[1].x or a.y<bounds(desk)[0].y or b.y>bounds(desk)[1].y or b.z>bounds(led)[0].z:
    raise RuntimeError('PC does not fit the measured desk/shelf envelope')
# Preserve existing screen art; insert an animated black/off shader only on the screen material.
def power_node(obj,oldname):
    old=req(oldname)
    original=old.data.materials[0]
    ids=[i for i,m in enumerate(obj.data.materials) if m==original]
    if not ids: raise RuntimeError('Screen material not identified: '+obj.name)
    if obj.data.users>1: obj.data=obj.data.copy()
    material=original.copy(); material.name='V16 power | '+obj.name
    for i in ids: obj.data.materials[i]=material
    material.use_nodes=True
    nt=material.node_tree
    out=next((n for n in nt.nodes if n.type=='OUTPUT_MATERIAL' and n.is_active_output),None)
    if not out or not out.inputs['Surface'].links: raise RuntimeError('Screen shader not linked')
    link=out.inputs['Surface'].links[0]; signal=link.from_socket
    nt.links.remove(link)
    black=nt.nodes.new('ShaderNodeBsdfPrincipled'); black.inputs['Base Color'].default_value=(.008,.008,.008,1); black.inputs['Roughness'].default_value=.25
    mix=nt.nodes.new('ShaderNodeMixShader'); mix.name='V16 screen power'
    nt.links.new(black.outputs[0],mix.inputs[1]); nt.links.new(signal,mix.inputs[2]); nt.links.new(mix.outputs[0],out.inputs['Surface'])
    return mix.inputs[0]
power_m=power_node(ms,'portfolio monitor screen')
power_t=power_node(ts,'CRT game display')
# Original V14 remains on disk; only replace the in-memory baked actions.
for o in (root,rig,chair,cam,pad): o.animation_data_clear()
root.rotation_mode='XYZ'
for o in (chair,cam,pad): o.rotation_mode='QUATERNION'
cam.data.lens=24; cam.data.clip_start=.025
s.camera=cam
for m in list(s.timeline_markers): s.timeline_markers.remove(m)
# Timeline records: source pose, target pelvis, relative yaw, chair, camera mode.
timeline=[]
def add(f,h,ang,ch,mode,label=None,t=0.,blend=None):
    timeline.append((f,h.copy(),ang,ch.copy(),mode,label,t,blend))
def hsrc(f): return samples[f][2].copy()
def rotated_hip(f): return around(pivot,pivot,-15)@hsrc(f)
entry_ch=chair_at(entry,-15)
work_ch=chair_at(work,-90)
game_ch=chair_at(game,-180)
# Entrance idle at frame 280 position; preserve the original walking samples.
start=hsrc(280)
idle_angle=math.degrees(samples[280][0].to_euler().z-samples[1][0].to_euler().z)
for f in range(1,128):
    h=vxy(start.x,start.y,hsrc(f).z)
    add(f,h,idle_angle,entry_ch,'idle','01 ENTRANCE | idle loop' if f==1 else None)
# Short stationary pose transition; exact V14 walk follows.
for i in range(1,13):
    add(280,start,0,entry_ch,'idle','02 SCROLL | start blend' if i==1 else None,blend=(127,280,ease(i/12)))
for f in range(280,542):
    add(f,hsrc(f),0,entry_ch,'walk','03 WALK | original frame 280' if f==280 else ('04 APPROACH' if f==443 else None))
for f in range(542,578):
    t=(f-542)/35
    add(f,hsrc(f),-15*ease(t),entry_ch,'turn','05 TURN | realistic downward gaze' if f==542 else None,t)
for f in range(578,646):
    t=(f-578)/67
    add(f,rotated_hip(f),-15,entry_ch,'sit','06 STAND TO SIT | impact' if f==578 else None,t)
for f in range(646,664):
    add(f,entry,-15,entry_ch,'settle','07 SEATED | settle' if f==646 else None,(f-646)/17)
for f in range(664,724):
    t=ease((f-663)/60); h=entry.lerp(work,t); a=-15-75*t
    # Original V14 swivel body yaw already changes from -90 to +90.
    # Recover its relative yaw from the actual root, then impose the measured yaw.
    old_delta=math.degrees(samples[f][0].to_euler().z-samples[646][0].to_euler().z)
    add(f,h,a-old_delta,chair_at(h,a),'swivel','08 SWIVEL | 75 degrees' if f==664 else None,t)
for f in range(724,784):
    add(f,work,90,work_ch,'work','09 WORK | seated idle' if f==724 else None)
# +90 degrees rotates V14 +Y working pose to -X.
for i in range(60):
    f=783 if i<23 else 784+min(36,i-23)
    add(f,work,90,work_ch,'mouse','10 MOUSE | look and use' if i==0 else ('MOUSE SQUEAK CUE' if i==36 else None),i/59)
for i in range(90):
    add(821+i,work,90,work_ch,'type','11 TYPING | 90 frames' if i==0 else None,i/89)
def gateway(f,h,a,ch,prefix):
    for i in range(1,31):
        add(f,h,a,ch,prefix+'in',prefix.upper()+' | SCREEN IMMERSION' if i==1 else None,i/30)
    for i in range(12):
        add(f,h,a,ch,prefix+'hold',prefix.upper()+' | WEB TAKEOVER' if i==0 else None,1)
    for i in range(1,31):
        add(f,h,a,ch,prefix+'out',prefix.upper()+' | RETURN PREVIEW' if i==1 else None,i/30)
gateway(910,work,90,work_ch,'work')
for f in range(1001,1030):
    add(f,work,90,work_ch,'untype','12 TYPE TO SIT' if f==1001 else None,(f-1001)/28,blend=(910,f,ease((f-1000)/8)) if f<1009 else None)
# Preserve the leg-push source, split the roll at the measured safe waypoint.
for i in range(1,121):
    if i<=45:
        t=ease(i/45); h=work.lerp(way,t); a=-90-90*t
    else:
        t=ease((i-45)/75); h=way.lerp(game,t); a=-180
    f=1030+min(89,int((i-1)*90/120))
    add(f,h,a+180,chair_at(h,a),'roll','13 LEG PUSH | swivel then roll' if i==1 else None,i/120)
for f in range(1120,1165):
    add(f,game,0,game_ch,'pickup','14 CONTROLLER PICKUP' if f==1120 else None,(f-1120)/44)
gateway(1164,game,0,game_ch,'play')
for f in range(1165,1317):
    add(f,game,0,game_ch,'game','15 GAMING | loop' if f==1165 else None)
for f in range(1317,1362):
    add(f,game,0,game_ch,'putpad','16 RETURN CONTROLLER' if f==1317 else None,1-(f-1317)/44)
for i in range(1,101):
    if i<=55:
        t=ease(i/55); h=game.lerp(way,t); a=-180
    else:
        t=ease((i-55)/45); h=way.lerp(entry,t); a=-180+165*t
    f=1362+min(74,int((i-1)*75/100))
    old_delta=math.degrees(samples[f][0].to_euler().z-samples[646][0].to_euler().z)
    add(f,h,a-old_delta,chair_at(h,a),'back','17 ROLL BACK | safe waypoint' if i==1 else None,i/100)
for f in range(1437,1506):
    add(f,rotated_hip(f),-15,entry_ch,'stand','18 SIT TO STAND' if f==1437 else None,(f-1437)/68)
for f in range(1506,1551):
    add(f,rotated_hip(f),-15,entry_ch,'end','19 STANDING | idle' if f==1506 else None)
# Correct hands in world space, preserving source finger poses.
def aim(j,e,target,limit):
    a=pos(e)-pos(j); b=target-pos(j)
    if min(a.length,b.length)<1e-5: return
    q=a.rotation_difference(b)
    if q.angle>limit: q=Quaternion(q.axis,limit)
    m=rig.matrix_world@bn[j].matrix; p=m.translation.copy()
    bn[j].matrix=rig.matrix_world.inverted()@Matrix.Translation(p)@q.to_matrix().to_4x4()@Matrix.Translation(-p)@m
    upd()
def reach(side,target,w):
    if w<=0: return
    e=side+'Hand'; target=pos(e).lerp(target,clamp(w))
    for _ in range(4):
        aim(side+'ForeArm',e,target,.40); aim(side+'Arm',e,target,.32)
def keys(side):
    return key_target+Vector((.02,.12 if side=='Right' else -.12,0))
def cont(q,prev):
    q=q.copy()
    if prev is not None and q.dot(prev)<0: q.negate()
    return q
def setpower(socket,v,f):
    socket.default_value=v; socket.keyframe_insert(data_path='default_value',frame=f)
def look(eye,target,roll=0):
    q=(target-eye).normalized().to_track_quat('-Z','Y')
    return q@Quaternion((0,0,1),math.radians(roll))
prev={}
wrist=[]; mouse_err=[]; pad_err=[]
last_eye=None; gate_origin=None; gate_q=None
mon_on=0.; crt_on=0.
s.frame_start=1; s.frame_end=len(timeline)
s.render.fps=30; s.render.fps_base=1.
for i,(f,h,a,ch,mode,label,t,bl) in enumerate(timeline,1):
    s.frame_set(i)
    rm,pose,oldhip,cm,_,_=samples[f]
    root.matrix_world=around(oldhip,h,a)@rm
    apply_pose(mix_pose(samples[bl[0]][1],samples[bl[1]][1],bl[2]) if bl else pose)
    chair.matrix_world=ch; upd()
    # Keep pelvis exact even during pose blends.
    m=root.matrix_world.copy(); m.translation+=h-pos('Hips'); root.matrix_world=m; upd()
    mouse.matrix_world=mouse_home
    pad.matrix_world=pad_home
    if mode=='mouse':
        w=ease((t-.35)/.20)*(1-ease((t-.78)/.22))
        shift=.025*math.sin(math.pi*clamp((t-.48)/.30))*w
        m=mouse_home.copy(); m.translation.y+=shift; mouse.matrix_world=m
        reach('Right',mouse_target+Vector((0,shift,0)),w)
        if w>.8: mouse_err.append((pos('RightHand')-mouse_target-Vector((0,shift,0))).length)
        for side in ('Left','Right'): reach(side,keys(side),ease((t-.80)/.20))
    if mode in ('type','workin','workhold','workout','untype'):
        w=1-ease(t) if mode=='untype' else 1.
        for side in ('Left','Right'):
            reach(side,keys(side),w)
            if mode=='type': wrist.append((pos(side+'Hand')-keys(side)).length)
    if mode in ('pickup','putpad'):
        w=ease(t*2); carried=ease(max(0.,2*t-1))
        # First reach towards the prop, then bring it between both hands.
        hands=(pos('LeftHand')+pos('RightHand'))/2
        target=pad_centre.lerp(hands+Vector((0,.035,-.025)),carried)
        for side,sign in [('Left',-1),('Right',1)]:
            reach(side,target+Vector((sign*.065,0,.015)),w)
        hands=(pos('LeftHand')+pos('RightHand'))/2
        m=pad_home.copy(); m.translation=pad_centre.lerp(hands+Vector((0,.035,-.025)),carried)+pad_offset; pad.matrix_world=m
        if .45<t<.55: pad_err.append((hands-pad_centre).length)
    if mode in ('game','playin','playhold','playout'):
        hands=(pos('LeftHand')+pos('RightHand'))/2
        m=pad_home.copy(); m.translation=hands+Vector((0,.035,-.025))+pad_offset; pad.matrix_world=m
    upd()
    # Walking camera exactly follows the V14 bake; sit uses unsmoothed head movement.
    transformed=around(oldhip,h,a)@cm
    eye=transformed.translation.copy()
    q=transformed.to_quaternion()
    heading=q@Vector((0,0,-1)); heading.z=0
    if heading.length<.001: heading=Vector((0,1,0))
    heading.normalize()
    raw=pos('Head').lerp(pos('HeadTop_End'),.65)+heading*.115+Vector((0,0,.018))
    if mode=='walk' and f>=530:
        pitch=math.radians(65*ease((f-530)/11))
        q=look(eye,eye+heading*math.cos(pitch)+Vector((0,0,-math.sin(pitch))))
    elif mode in ('turn','sit','settle','stand','end'):
        eye=raw
        impact=math.exp(-((t-.94)/.065)**2) if mode=='sit' else 0
        rebound=math.exp(-t*5)*math.sin(t*19) if mode=='settle' else 0
        eye.z+=-.035*impact+.012*rebound
        eye+=Vector((.009*math.sin(i*.53),.006*math.sin(i*.41),.004*math.sin(i*.81)))
        pitch=math.radians(72+2.5*math.sin(i*.37))
        q=look(eye,eye+heading*math.cos(pitch)+Vector((0,0,-math.sin(pitch))),1.7*math.sin(i*.46))
    elif mode=='swivel':
        eye=raw
        down=math.radians(72*(1-ease(t)) + 10*ease(t))
        desired=eye+heading*math.cos(down)+Vector((0,0,-math.sin(down)))
        q=look(eye,desired.lerp(mon_target,ease((t-.65)/.35)),1.4*math.sin(i*.37)*(1-t))
    elif mode in ('work','mouse','type','untype'):
        eye=raw
        if mode=='mouse':
            target=mon_target.lerp((key_target+mouse_target)/2,ease(t/.25)*(1-ease((t-.78)/.22)))
        elif mode=='type':
            target=key_target.lerp(mon_target,ease(t))
        else: target=mon_target
        q=look(eye,target,.5*math.sin(i*.22))
    elif mode=='roll':
        eye=raw+Vector((0,0,.012*math.sin(i*.46)*(1-t)))
        target=eye+heading+Vector((0,0,-.18))
        q=look(eye,target.lerp(crt_target,ease((t-.55)/.45)),1.2*math.sin(i*.34)*(1-t))
    elif mode=='back':
        eye=raw
        pitch=math.radians(12+60*ease((t-.55)/.45))
        q=look(eye,eye+heading*math.cos(pitch)+Vector((0,0,-math.sin(pitch))),1.1*math.sin(i*.37))
    elif mode in ('pickup','putpad','game'):
        eye=raw
        target=crt_target if mode=='game' else crt_target.lerp(pad_centre,.5*math.sin(math.pi*t))
        q=look(eye,target)
    elif mode in ('workin','workhold','workout','playin','playhold','playout'):
        target=mon_target if mode.startswith('work') else crt_target
        normal=Vector((1,0,0)) if mode.startswith('work') else Vector((0,-1,0))
        if mode.endswith('in') and t<=1/30+.0001:
            gate_origin=last_eye.copy() if last_eye is not None else raw.copy()
            gate_q=prev.get('camera',look(gate_origin,target)).copy()
        if gate_origin is None: gate_origin=raw.copy(); gate_q=look(raw,target)
        end=target+normal*.11
        u=t**2.6 if mode.endswith('in') else (1-t)**2.6 if mode.endswith('out') else 1.
        eye=gate_origin.lerp(end,u)
        q=gate_q.slerp(look(eye,target),ease(min(1,u*3)))
    if mode=='type': mon_on=ease((t-.83)/.17)
    if mode=='pickup': crt_on=ease((t-.73)/.27)
    setpower(power_m,mon_on,i); setpower(power_t,crt_on,i)
    cam.location=eye; cam.rotation_quaternion=cont(q,prev.get('camera')); prev['camera']=cam.rotation_quaternion.copy()
    last_eye=eye.copy()
    for b in bones:
        b.rotation_quaternion=cont(b.rotation_quaternion,prev.get(b.name)); prev[b.name]=b.rotation_quaternion.copy()
        for prop in ('location','rotation_quaternion','scale'): b.keyframe_insert(data_path=prop,frame=i,group=b.name)
    for o,props in ((root,('location','rotation_euler')),(chair,('location','rotation_quaternion')),(cam,('location','rotation_quaternion')),(pad,('location','rotation_quaternion')),(mouse,('location',))):
        if o in (chair,pad):
            o.rotation_quaternion=cont(o.rotation_quaternion,prev.get(o.name)); prev[o.name]=o.rotation_quaternion.copy()
        for prop in props: o.keyframe_insert(data_path=prop,frame=i)
    if label: s.timeline_markers.new(label,frame=i); print('MARKER',i,label)
    if i%100==0: print('V16 BAKED',i,'/',len(timeline))
# Linear interpolation of dense baked samples, Blender 5 action slots supported.
def curves(act):
    if hasattr(act,'fcurves'):
        yield from act.fcurves
    for layer in getattr(act,'layers',[]):
        for strip in layer.strips:
            for bag in getattr(strip,'channelbags',[]): yield from bag.fcurves
for o in (root,rig,chair,cam,pad,mouse):
    if o.animation_data and o.animation_data.action:
        for fc in curves(o.animation_data.action):
            for k in fc.keyframe_points: k.interpolation='LINEAR'
# Extend existing imported fan and mouse idle animations without baking new geometry.
for o in [pc]+list(pc.children_recursive)+list(mouse.children_recursive):
    ad=o.animation_data
    if not ad: continue
    for tr in ad.nla_tracks:
        if tr.mute: continue
        if len(tr.strips)==1:
            st=tr.strips[0]; length=max(1.,st.frame_end-st.frame_start)/max(1.,st.repeat)
            st.repeat=max(st.repeat,math.ceil((s.frame_end-st.frame_start+1)/length))
    if ad.action and o!=mouse:
        for fc in curves(ad.action):
            if len(fc.keyframe_points)>1 and not any(m.type=='CYCLES' for m in fc.modifiers):
                fc.modifiers.new('CYCLES')
# Sample camera frustum rays in the critical turn/sit/return phases.
# Misses are warnings, not proof of visible or invisible unfinished space.
miss=[]
for i,record in enumerate(timeline,1):
    if i%6 or record[4] not in ('turn','sit','settle','swivel','roll','back','stand','end'): continue
    s.frame_set(i); upd()
    dg=bpy.context.evaluated_depsgraph_get()
    for x in (-.9,0,.9):
        for y in (-.9,0,.9):
            direction=cam.matrix_world.to_quaternion()@Vector((x*math.tan(cam.data.angle_x/2),y*math.tan(cam.data.angle_y/2),-1)).normalized()
            hit,*_=s.ray_cast(dg,cam.matrix_world.translation,direction,distance=30)
            if not hit: miss.append((i,record[4],x,y))
print('CAMERA FRUSTUM MISS SAMPLES',len(miss),'first',miss[:12])
for name,errors in [('typing wrist',wrist),('mouse hand',mouse_err),('controller pickup',pad_err)]:
    if errors: print('ALIGNMENT RESIDUAL M',name,'median',round(statistics.median(errors),3),'max',round(max(errors),3))
# Report actual new asset overlap against visible non-player props; do not silently delete.
s.frame_set(1); upd()
for a in (mon,key,mouse,pc,pad):
    print('FINAL BOUNDS',a.name,fmt(bounds(a)[0]),fmt(bounds(a)[1]))
    for b in (mon,key,mouse,pc,crt,pad):
        if a!=b and gap(bounds(a),bounds(b))<-.005: print('WARNING PROP AABB OVERLAP',a.name,b.name)
print('NOTE: PC facing, animated mouse scale, hand grip, camera coverage and full limb clearance require visual inspection.')
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            sp=area.spaces.active; sp.camera=cam; sp.use_local_camera=False
            sp.region_3d.view_perspective='CAMERA'; sp.region_3d.view_camera_zoom=27; sp.overlay.show_overlays=False
s.render.filepath=str(src.parent/'studio_v16_full_workflow.png')
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(dst))
print('V16 SAVED',dst,'frames',s.frame_end,'seconds',round(s.frame_end/30,2))
print('Preview only. /work and /play markers are integration cues; no website changed.')

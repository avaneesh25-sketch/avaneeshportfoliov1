"""V14.1: trim only the entrance walk of the already-baked V14 scene.
No FBX imports, no chair or furniture edits, no changes to later poses.
Run from studio_v14_full_workflow.blend; save a separate output.
"""
import bpy, math
from pathlib import Path
from mathutils import Vector, Quaternion

source=Path(bpy.data.filepath).resolve()
if source.name!='studio_v14_full_workflow.blend':
    raise RuntimeError('Open the original studio_v14_full_workflow.blend first.')
dest=source.parent/'studio_v14_1_carpet_start.blend'
if dest.exists():
    raise RuntimeError('V14.1 already exists; open it instead of overwriting.')
scene=bpy.context.scene
def require(name):
    obj=bpy.data.objects.get(name)
    if obj is None: raise RuntimeError('Missing object: '+name)
    return obj
def marker(prefix):
    found=[m.frame for m in scene.timeline_markers if m.name.startswith(prefix)]
    if len(found)!=1: raise RuntimeError('Missing or ambiguous marker: '+prefix)
    return found[0]
def fmt(v): return tuple(round(float(x),3) for x in v)
root=require('V8 player movement root')
camera=scene.camera
chair=require('V4 mesh office chair')
controller=require('V10 PS4 controller')
rug=require('thick woven area rug')
rigs=[o for o in root.children_recursive if o.type=='ARMATURE']
if len(rigs)!=1: raise RuntimeError('Expected exactly one player rig.')
rig=rigs[0]
hips=[p for p in rig.pose.bones if p.name.split(':')[-1]=='Hips']
if len(hips)!=1: raise RuntimeError('Missing unique Hips bone.')
if not camera or camera.name!='V14 FIRST PERSON CAMERA' or camera.parent or root.parent:
    raise RuntimeError('Expected original unparented V14 camera and movement root.')
if root.rotation_mode!='XYZ' or camera.rotation_mode!='QUATERNION':
    raise RuntimeError('Unexpected rotation mode.')
if scene.frame_start!=1 or abs(scene.render.fps/scene.render.fps_base-30)>1e-5:
    raise RuntimeError('Expected original 30 FPS timeline.')
walk=marker('02 SCROLL')
approach=marker('03 APPROACH')
end=scene.frame_end
if not 1<walk<approach<end: raise RuntimeError('Unexpected timeline.')
idle=walk-1
# Measure actual carpet and pelvis from the saved scene, not guessed coordinates.
scene.frame_set(1)
dg=bpy.context.evaluated_depsgraph_get()
ev=rug.evaluated_get(dg)
ps=[ev.matrix_world@Vector(v) for v in ev.bound_box]
lo=Vector(tuple(min(p[i] for p in ps) for i in range(3)))
hi=Vector(tuple(max(p[i] for p in ps) for i in range(3)))
def hip_at(f):
    scene.frame_set(f)
    bpy.context.view_layer.update()
    return rig.matrix_world@hips[0].head
old_hip=hip_at(1)
old_yaw=root.rotation_euler.z
checkpoint=hip_at(approach-1)
target_y=lo.y+.31
if not target_y<checkpoint.y-.15:
    raise RuntimeError('Insufficient carpet walk before original approach: '+str((fmt(lo),fmt(hi),fmt(checkpoint))))
# Original V14 walk moves monotonically forward along Y. Binary search the
# first baked frame at the rear carpet inset, preserving the remaining path.
a,b=walk,approach-1
while a<b:
    m=(a+b)//2
    if hip_at(m).y<target_y: a=m+1
    else: b=m
cut=a
new_hip=hip_at(cut)
new_yaw=root.rotation_euler.z
if not (lo.x+.30<=new_hip.x<=hi.x-.30 and lo.y+.30<=new_hip.y<=hi.y-.30):
    raise RuntimeError('Original path does not enter carpet safely: '+str(fmt(new_hip)))
removed=cut-walk
if removed<=0 or approach-cut<14:
    raise RuntimeError('Unexpected trim length.')
print('V14.1 CARPET',fmt(lo),fmt(hi),'old hip',fmt(old_hip),'new hip',fmt(new_hip))
print('V14.1 TRIM',removed,'frames',round(removed/30,2),'seconds; original approach frame',approach,'becomes',approach-removed)
# Read every dense baked channel before making any edits. Only these five
# actions are retimed; room, furniture geometry, lighting, and other actions
# remain untouched. Preserve all samples from the original approach onward.
objects=[root,rig,chair,controller,camera]
records={}
seen=set()
for obj in objects:
    ad=obj.animation_data
    if not ad or not ad.action: raise RuntimeError('Missing baked action: '+obj.name)
    if any(not tr.mute and len(tr.strips) for tr in ad.nla_tracks):
        raise RuntimeError('Unexpected active NLA: '+obj.name)
    act=ad.action
    curves=[]
    if getattr(act,'is_action_layered',False):
        slot=ad.action_slot
        if slot is None: raise RuntimeError('Missing action slot: '+obj.name)
        for layer in act.layers:
            for strip in layer.strips:
                if strip.type!='KEYFRAME': continue
                for bag in strip.channelbags:
                    if bag.slot_handle==slot.handle:
                        curves.extend(bag.fcurves)
    else:
        curves=list(getattr(act,'fcurves',[]))
    if not curves: raise RuntimeError('No baked curves: '+obj.name)
    data={}
    for fc in curves:
        k=(fc.data_path,fc.array_index)
        ptr=fc.as_pointer()
        if k in data or ptr in seen: raise RuntimeError('Shared or duplicate curve: '+obj.name)
        seen.add(ptr)
        kp=fc.keyframe_points
        if len(kp)!=end or any(abs(p.co.x-(i+1))>1e-4 for i,p in enumerate(kp)):
            raise RuntimeError('Not a dense original V14 bake: '+obj.name+' '+str(k))
        if fc.modifiers: raise RuntimeError('Unexpected curve modifier: '+obj.name)
        old=[float(p.co.y) for p in kp]
        data[k]=(fc,old,old[:idle]+old[cut-1:])
    records[obj.name]=data
def channels(data,path,n):
    return [data[(path,i)][2] for i in range(n)]
def getv(cs,i): return Vector(tuple(c[i] for c in cs))
def setv(cs,i,v):
    for c,x in zip(cs,v): c[i]=float(x)
# Rigidly relocate the existing idle to the original walk's carpet point,
# preserving head bob, body scale, and idle motion. Face the retained path.
angle=math.atan2(math.sin(new_yaw-old_yaw),math.cos(new_yaw-old_yaw))
qz=Quaternion((0,0,1),angle)
def relocate(v):
    p=new_hip+qz@(v-old_hip)
    p.z=v.z
    return p
rd=records[root.name]; cd=records[camera.name]
rl=channels(rd,'location',3); rr=channels(rd,'rotation_euler',3)
cl=channels(cd,'location',3); cq=channels(cd,'rotation_quaternion',4)
for i in range(idle):
    setv(rl,i,relocate(getv(rl,i)))
    rr[2][i]+=angle
    setv(cl,i,relocate(getv(cl,i)))
    setv(cq,i,qz@Quaternion(tuple(c[i] for c in cq)))
# Twelve-frame blend into the retained original walk. Translation continues
# along the original trajectory; only a decaying join offset is applied.
blend_frames=12
def weight(j):
    t=(j+1)/blend_frames
    return t*t*(3-2*t)
for obj in objects:
    data=records[obj.name]
    handled=set()
    for path in {k[0] for k in data if k[0].endswith('rotation_quaternion')}:
        cs=channels(data,path,4)
        q0=Quaternion(tuple(c[idle-1] for c in cs)).normalized()
        q1=Quaternion(tuple(c[idle] for c in cs)).normalized()
        if q0.dot(q1)<0:
            q0.negate()
            for c in cs:
                for i in range(idle): c[i]=-c[i]
        for j in range(blend_frames):
            i=idle+j
            q=Quaternion(tuple(c[i] for c in cs)).normalized()
            out=q0.slerp(q,weight(j))
            if out.dot(q)<0: out.negate()
            setv(cs,i,out)
        handled.update((path,i) for i in range(4))
    for k,(fc,old,vals) in data.items():
        if k in handled: continue
        start=vals[idle-1]
        if obj in (root,camera) and k[0]=='location':
            delta=start-vals[idle]
            for j in range(blend_frames):
                vals[idle+j]+=delta*(1-weight(j))
        elif obj==root and k[0]=='rotation_euler':
            for j in range(blend_frames):
                i=idle+j
                d=math.atan2(math.sin(start-vals[i]),math.cos(start-vals[i]))
                vals[i]+=d*(1-weight(j))
        else:
            for j in range(blend_frames):
                i=idle+j
                vals[i]=start+(vals[i]-start)*weight(j)
# Verify the later original samples are numerically identical before writing.
new_end=end-removed
for data in records.values():
    for fc,old,vals in data.values():
        if len(vals)!=new_end or vals[approach-removed-1:]!=old[approach-1:]:
            raise RuntimeError('Later animation preservation check failed.')
print('V14.1 PRESERVATION CHECK PASSED: all five baked actions from original approach onward.')
for obj in objects:
    for fc,old,vals in records[obj.name].values():
        kp=fc.keyframe_points
        kp.clear()
        kp.add(len(vals))
        kp.foreach_set('co',[v for i,y in enumerate(vals,1) for v in (float(i),y)])
        for p in kp: p.interpolation='LINEAR'
        fc.update()
    print('V14.1 RETIMED',obj.name)
for m in scene.timeline_markers:
    if m.frame>=cut: m.frame-=removed
    elif m.frame>walk: raise RuntimeError('Unexpected marker inside trimmed walk.')
scene.frame_end=new_end
scene.frame_set(1)
bpy.context.view_layer.update()
print('V14.1 ACTUAL START HIP',fmt(rig.matrix_world@hips[0].head))
scene.render.filepath=str(source.parent/'studio_v14_1_carpet_start.png')
bpy.ops.wm.save_as_mainfile(filepath=str(dest))
print('V14.1 SAVED:',dest,'| frames',new_end,'| removed seconds',round(removed/30,2))

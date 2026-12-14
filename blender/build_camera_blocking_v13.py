"""V13 camera-only blocking pass. No new assets or skeletal retargeting.
Preserves V10.3 and all prior files. Review this path before restoring body animation.
"""
import bpy, math
from pathlib import Path
from mathutils import Vector
source=Path(bpy.data.filepath).resolve()
if source.name!='studio_v10_3_trimmed.blend':
    raise RuntimeError('Open the clean studio_v10_3_trimmed.blend first.')
dest=source.parent/'studio_v13_camera_blocking.blend'
if dest.exists(): raise RuntimeError('V13 exists; open it instead.')
scene=bpy.context.scene
hero=bpy.data.objects.get('REFERENCE HERO CAMERA')
chair=bpy.data.objects.get('V4 mesh office chair')
keyboard=bpy.data.objects.get('V10 Mechanical keyboard')
monitor=bpy.data.objects.get('V10 Curved monitor')
root=bpy.data.objects.get('V8 player movement root')
if not all((hero,chair,keyboard,monitor,root)):
    raise RuntimeError('Missing room object: '+str([n for n,o in [('hero',hero),('chair',chair),('keyboard',keyboard),('monitor',monitor),('player',root)] if o is None]))
def update(): bpy.context.view_layer.update()
def pts(o):
    return [m.matrix_world@Vector(v) for m in [o]+list(o.children_recursive) if m.type=='MESH' for v in m.bound_box]
def bounds(o):
    p=pts(o)
    if not p: raise RuntimeError('No bounds for '+o.name)
    return Vector(tuple(min(v[i] for v in p) for i in range(3))),Vector(tuple(max(v[i] for v in p) for i in range(3)))
def smooth(t): return t*t*(3-2*t)
scene.frame_set(scene.frame_start); update()
# Keep the rig and all animation assets, but hide it in this blocking pass.
names={o.name for o in [root]+list(root.children_recursive) if o is not None and o.type!='CAMERA'}
for n in ('V6 anatomical viewmodel','basicRig','basicRig:Body','Left arm swing pivot','Right arm swing pivot'):
    o=bpy.data.objects.get(n)
    if o is not None:
        names.update(x.name for x in [o]+list(o.children_recursive) if x is not None and x.type!='CAMERA')
for n in sorted(names):
    o=bpy.data.objects.get(n)
    if o is not None: o.hide_render=True; o.hide_viewport=True
update()
kl,kh=bounds(keyboard); ml,mh=bounds(monitor)
key=(kl+kh)/2
# Keep a safe gap from the desktop, and face the real monitor.
look=Vector(((ml.x+mh.x)/2,ml.y,(ml.z+mh.z)/2))
seat=Vector((key.x+.26,kl.y-.74,1.23))
stand=seat+Vector((.06,.22,.39))
# Orient chair from its upper backrest towards the keyboard.
def chair_vertices():
    return [m.matrix_world@v.co for m in chair.children_recursive if m.type=='MESH' for v in m.data.vertices]
def mean(p): return sum(p,Vector((0,0,0)))/len(p)
cl,ch=bounds(chair); h=ch.z-cl.z
p=chair_vertices()
upper=[v for v in p if v.z>cl.z+.83*h]
lower=[v for v in p if v.z<cl.z+.18*h]
heading=look-seat; heading.z=0; heading.normalize()
if upper and lower:
    face=mean(lower)-mean(upper); face.z=0
    if face.length>.06:
        chair.rotation_euler.z+=math.atan2(heading.y,heading.x)-math.atan2(face.y,face.x)
update()
cl,ch=bounds(chair)
p=chair_vertices()
mid=[v for v in p if cl.z+.37*(ch.z-cl.z)<v.z<cl.z+.56*(ch.z-cl.z)]
center=mean(mid) if mid else (cl+ch)/2
chair.location+=Vector((seat.x-center.x,seat.y-.10-center.y,0))
update()
# Camera begins at the original room entrance and travels left of the table.
start=hero.matrix_world.translation.copy(); start.z=1.62
table=bpy.data.objects.get('coffee table smoked glass')
if table:
    tl,th=bounds(table)
    left=min(-.55,tl.x-.55)
    approach_y=tl.y-.45
else:
    left=-.65; approach_y=-3.3
way=[start,Vector((left,approach_y,1.62)),Vector((max(left,seat.x+.85),stand.y-.48,1.62)),stand]
# Catmull-Rom interpolation creates a rounded path without hard corners.
def curve(a,b,c,d,t):
    return .5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t)
dense=[]
for i in range(len(way)-1):
    a=way[max(0,i-1)]; b=way[i]; c=way[i+1]; d=way[min(len(way)-1,i+2)]
    for j in range(81):
        v=curve(a,b,c,d,j/80)
        # Never approach the desk closer than the standing endpoint.
        v.y=min(v.y,stand.y); v.z=1.62
        if not dense or (v-dense[-1]).length>1e-5: dense.append(v)
length=[0.]
for a,b in zip(dense,dense[1:]): length.append(length[-1]+(b-a).length)
import bisect
def at(t):
    d=t*length[-1]; i=max(1,min(len(dense)-1,bisect.bisect_left(length,d)))
    return dense[i-1].lerp(dense[i],(d-length[i-1])/max(1e-8,length[i]-length[i-1]))
camera=hero.copy(); camera.data=hero.data.copy(); camera.animation_data_clear()
camera.parent=None; camera.name='V13 CAMERA BLOCKING'
scene.collection.objects.link(camera)
camera.rotation_mode='QUATERNION'
camera.data.lens=26; camera.data.shift_x=0; camera.data.shift_y=0; camera.data.clip_start=.025
scene.camera=camera
fps=30; walk=max(100,round(length[-1]/.75*fps)); hold=18; sit=55; final=90
scene.frame_start=1; scene.frame_end=walk+hold+sit+final; scene.render.fps=fps
for m in list(scene.timeline_markers): scene.timeline_markers.remove(m)
for label,f in [('Approach',1),('At chair',walk+1),('Sit down',walk+hold+1),('Seated view',walk+hold+sit+1)]:
    scene.timeline_markers.new(label,frame=f)
# Initial look direction is inherited from the hero camera; gently converge
# on the monitor, never rotate with the movement tangent or head bones.
initial=hero.matrix_world.to_quaternion()
for f in range(1,scene.frame_end+1):
    if f<=walk:
        t=(f-1)/max(1,walk-1)
        # Short easing at the endpoints; no head bob in the blocking pass.
        t2=t*t*(3-2*t)
        pos=at(t2)
        target=look+Vector((0,0,.04))
        q=(target-pos).to_track_quat('-Z','Y')
        q=initial.slerp(q,smooth(min(1,t*3)))
    elif f<=walk+hold:
        pos=stand.copy(); q=(look-pos).to_track_quat('-Z','Y')
    elif f<=walk+hold+sit:
        t=smooth((f-walk-hold)/sit)
        pos=stand.lerp(seat,t)
        q=(look.lerp(look+Vector((0,0,-.07)),t)-pos).to_track_quat('-Z','Y')
    else:
        pos=seat.copy(); q=(look+Vector((0,0,-.07))-pos).to_track_quat('-Z','Y')
    camera.location=pos; camera.rotation_quaternion=q
    camera.keyframe_insert(data_path='location',frame=f)
    camera.keyframe_insert(data_path='rotation_quaternion',frame=f)
scene.frame_set(1); scene.camera=camera; update()
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            sp=area.spaces.active
            sp.camera=camera; sp.use_local_camera=False
            sp.region_3d.view_perspective='CAMERA'
            sp.overlay.show_overlays=False
scene.render.filepath=str(source.parent/'studio_v13_camera_blocking.png')
bpy.ops.wm.save_as_mainfile(filepath=str(dest))
print('V13 CAMERA BLOCKING SAVED:',dest)
print('Camera only; character hidden temporarily. Review approach and seated framing.')
print('Standing:',tuple(round(v,3) for v in stand),'Seated:',tuple(round(v,3) for v in seat))
print('Frames:',scene.frame_end,'| Camera:',scene.camera.name)

"""V10.2: route right pothos foliage outside the desktop and cabinet fronts.
Run from studio_v10_1_prop_fix.blend. Saves a separate scene.
"""
import bpy
from pathlib import Path
from mathutils import Vector

source=Path(bpy.data.filepath).resolve()
if source.name!='studio_v10_1_prop_fix.blend':
    raise RuntimeError('Open studio_v10_1_prop_fix.blend first.')
dest=source.parent/'studio_v10_2_plant_fix.blend'
if dest.exists():
    raise RuntimeError('V10.2 already exists. Open it instead of rebuilding.')
scene=bpy.context.scene
desk=bpy.data.objects.get('long desk walnut slab')
pot=bpy.data.objects.get('right trailing pothos pot')
if not desk or not pot:
    raise RuntimeError('Right plant or desktop not found.')
prefix='right trailing pothos'
vines=[o for o in scene.objects if o.name.startswith(prefix+' trailing vine') and o.type=='CURVE']
leaves=[o for o in scene.objects if o.name.startswith(prefix+' trailing leaf') and o.type=='MESH']
if not vines or not leaves:
    raise RuntimeError('Right plant trailing geometry not found.')
bpy.context.view_layer.update()

def bounds(o):
    pts=[o.matrix_world@Vector(v) for v in o.bound_box]
    return (Vector(tuple(min(p[i] for p in pts) for i in range(3))),
            Vector(tuple(max(p[i] for p in pts) for i in range(3))))
lo,hi=bounds(desk)
front=lo.y
top=hi.z
# Use the most forward relevant cupboard face as the obstacle, too.
px=pot.matrix_world.translation.x
for o in scene.objects:
    if o.type=='MESH' and o.name.startswith(('cabinet carcass','brushed metal drawer front','drawer handle','drawer pull','open shelf recess')):
        a,b=bounds(o)
        if a.x-.35<=px<=b.x+.35 and a.z<top:
            front=min(front,a.y)
target=front-.085
# The curve begins at the pot rim. Keep that attachment in place.
# All descending foliage is brought forward BEFORE reaching the desk.
rim=bounds(pot)[1].z
finish=top+.095
start=max(finish+.045,rim)
def route(p):
    p=Vector(p)
    t=max(0.0,min(1.0,(start-p.z)/(start-finish)))
    t=t*t*(3-2*t)
    p.y=(1-t)*p.y+t*min(p.y,target)
    return p
for o in vines:
    if o.data.users>1: o.data=o.data.copy()
    inv=o.matrix_world.inverted()
    for sp in o.data.splines:
        for p in sp.points:
            q=inv@route(o.matrix_world@Vector(p.co[:3]))
            p.co=(*q,p.co.w)
        for p in sp.bezier_points:
            p.co=inv@route(o.matrix_world@p.co)
            p.handle_left=inv@route(o.matrix_world@p.handle_left)
            p.handle_right=inv@route(o.matrix_world@p.handle_right)
for o in leaves:
    if o.data.users>1: o.data=o.data.copy()
    inv=o.matrix_world.inverted()
    # Apply the same continuous routing field to the actual leaf mesh,
    # not just its origin. This prevents tips from entering the furniture.
    for v in o.data.vertices:
        v.co=inv@route(o.matrix_world@v.co)
    o.data.update()
bpy.context.view_layer.update()
# Verify the complete mesh edges against the conservative clearance plane.
# If a leaf crosses the desktop-height band, ensure the whole leaf is
# outside the cabinet face, including tips and interpolated edges.
adjusted=0
for o in leaves:
    a,b=bounds(o)
    if a.z<=top+.015 and b.y>front-.035:
        m=o.matrix_world.copy()
        m.translation.y+=front-.045-b.y
        o.matrix_world=m
        adjusted+=1
bpy.context.view_layer.update()
violations=[]
for o in leaves:
    for v in o.data.vertices:
        p=o.matrix_world@v.co
        if p.z<=top+.015 and p.y>front-.035+1e-5:
            violations.append(o.name)
            break
for o in vines:
    for sp in o.data.splines:
        points=[o.matrix_world@Vector(p.co[:3]) for p in sp.points]
        for a,b in zip(points,points[1:]):
            for j in range(21):
                p=a.lerp(b,j/20)
                if p.z<=top+.015 and p.y>front-.025:
                    violations.append(o.name)
                    break
if violations:
    raise RuntimeError('Clearance check failed: '+', '.join(sorted(set(violations))))
scene.render.filepath=str(source.parent/'studio_v10_2_plant_fix.png')
bpy.ops.wm.save_as_mainfile(filepath=str(dest))
print('V10.2 RIGHT PLANT FIX SAVED:',dest)
print('Rerouted',len(vines),'vines and',len(leaves),'leaves; adjusted',adjusted,'leaf bounds.')
print('Clearance check passed for leaf vertices and sampled vine segments.')
print('Pot and headphone stand unchanged. Inspect the result before rendering.')

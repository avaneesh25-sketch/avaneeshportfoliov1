"""V10.1: support headphones on the console and clear left-side plant intersections.
Run from either V10 asset preview. Save a separate corrected scene.
"""
import bpy, math
from pathlib import Path
from mathutils import Vector

source=Path(bpy.data.filepath).resolve()
if source.name not in ('studio_v10_assets.blend','studio_v10_assets_from_v8.blend'):
    raise RuntimeError('Open your V10 assets scene first.')
dest=source.parent/'studio_v10_1_prop_fix.blend'
if dest.exists():
    raise RuntimeError('V10.1 already exists. Open it instead of rebuilding.')
scene=bpy.context.scene
def require(name):
    o=bpy.data.objects.get(name)
    if not o: raise RuntimeError('Missing object: '+name)
    return o
headphones=require('V10 Steampunk headphones')
console=require('game console')
plant=require('V4 foreground potted plant')
desk=require('left return walnut slab')
wall=require('left wall')
shelf=require('left floating shelf')
pot=require('left shelf trailing pothos pot')
collection=headphones.users_collection[0]

def bounds(objects):
    bpy.context.view_layer.update()
    dg=bpy.context.evaluated_depsgraph_get()
    pts=[]
    for o in objects:
        if o.type in ('MESH','CURVE','SURFACE'):
            e=o.evaluated_get(dg)
            pts.extend(e.matrix_world@Vector(v) for v in e.bound_box)
    if not pts: raise RuntimeError('Missing geometry for bounds.')
    return (Vector(tuple(min(p[i] for p in pts) for i in range(3))),
            Vector(tuple(max(p[i] for p in pts) for i in range(3))))
def move(o,delta):
    m=o.matrix_world.copy()
    m.translation+=Vector(delta)
    o.matrix_world=m
def mat(name,color,roughness,metal=0):
    m=bpy.data.materials.new(name)
    m.diffuse_color=(*color,1)
    m.use_nodes=True
    bs=m.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=(*color,1)
    bs.inputs['Roughness'].default_value=roughness
    bs.inputs['Metallic'].default_value=metal
    return m
metal=mat('V10.1 graphite stand metal',(.035,.032,.029),.37,.65)
rubber=mat('V10.1 stand soft saddle',(.022,.019,.017),.75)
def finish(o,name,material):
    o.name=name
    o.data.materials.append(material)
    for c in list(o.users_collection): c.objects.unlink(o)
    collection.objects.link(o)
    for p in o.data.polygons: p.use_smooth=True
    return o
def cyl(name,loc,r,depth,material):
    bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=r,depth=depth,location=loc)
    o=finish(bpy.context.object,name,material)
    mod=o.modifiers.new('Soft machined edges','BEVEL')
    mod.width=min(.004,depth*.18); mod.segments=3
    return o
def cube(name,loc,dims,material):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc)
    o=finish(bpy.context.object,name,material)
    o.dimensions=dims
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    mod=o.modifiers.new('Rounded edges','BEVEL');mod.width=.009;mod.segments=4
    return o

# The black game console beside the CRT is the support surface.
lo,hi=bounds([console])
x,y=(lo.x+hi.x)/2,(lo.y+hi.y)/2
z=hi.z
hlo,hhi=bounds(headphones.children_recursive)
# Keep original headphone orientation and scale. Seat its cable/lowest
# point above the console; support the band just below the uppermost mesh.
move(headphones,(x-(hlo.x+hhi.x)/2,y-.035-(hlo.y+hhi.y)/2,z+.025-hlo.z))
hlo,hhi=bounds(headphones.children_recursive)
base_r=min(.105,(hi.x-lo.x)*.37,(hi.y-lo.y)*.37)
post_y=y+.055
saddle_z=hhi.z-.025
cyl('V10.1 headphone stand base',(x,post_y,z+.012),base_r,.024,metal)
post_bottom=z+.024
post_top=saddle_z-.012
if post_top<=post_bottom: raise RuntimeError('Headphone stand height invalid.')
cyl('V10.1 headphone stand upright',(x,post_y,(post_bottom+post_top)/2),.012,post_top-post_bottom,metal)
# The horizontal padded support reaches under the headband from behind.
saddle_y=(hlo.y+hhi.y)/2
depth=max(.065,2*abs(post_y-saddle_y)+.025)
cube('V10.1 padded headband saddle',(x,(post_y+saddle_y)/2,saddle_z),(.085,depth,.025),rubber)

# Move the entire imported plant, including its pot, away from the desk.
plo,phi=bounds(plant.children_recursive)
dlo,dhi=bounds([desk])
wlo,whi=bounds([wall])
target_min_x=whi.x+.08
target_max_y=dlo.y-.15
move(plant,(target_min_x-plo.x,target_max_y-phi.y,0))
plo,phi=bounds(plant.children_recursive)
print('Foreground plant clearances (m): wall',round(plo.x-whi.x,3),'desk',round(dlo.y-phi.y,3))

# Keep the potted shelf plant, but route all trailing geometry forward of
# the shelf front edge before it drops below the shelf top.
slo,shi=bounds([shelf])
front=slo.y
top=shi.z
prefix='left shelf trailing pothos'
trailing=[o for o in scene.objects if o.name.startswith((prefix+' trailing vine',prefix+' trailing leaf'))]
def route(p):
    p=Vector(p)
    # Smoothly approach the front edge before the vine reaches shelf height.
    t=max(0,min(1,(top+.24-p.z)/.18))
    t=t*t*(3-2*t)
    p.y=p.y*(1-t)+min(p.y,front-.09)*t
    p.x=max(p.x,whi.x+.09)
    return p
for o in trailing:
    if o.type=='CURVE':
        inv=o.matrix_world.inverted()
        for sp in o.data.splines:
            for p in sp.points:
                q=inv@route(o.matrix_world@Vector(p.co[:3]))
                p.co=(*q,p.co.w)
    elif o.type=='MESH':
        p=o.matrix_world.translation.copy()
        move(o,route(p)-p)
        a,b=bounds([o])
        dx=max(0,whi.x+.035-a.x)
        dy=min(0,front-.025-b.y) if a.z<top+.02 else 0
        if dx or dy: move(o,(dx,dy,0))
# Keep the upper leaves clear of the left wall as well.
for o in scene.objects:
    if o.name.startswith(prefix+' leaf') and o.type=='MESH':
        a,b=bounds([o])
        if a.x<whi.x+.035: move(o,(whi.x+.035-a.x,0,0))

bpy.context.view_layer.update()
scene.render.filepath=str(source.parent/'studio_v10_1_prop_fix.png')
bpy.ops.wm.save_as_mainfile(filepath=str(dest))
print('V10.1 PROP FIX SAVED:',dest)
print('Headphone stand on game console; foreground plant moved; shelf vines rerouted.')
print('Inspect headband contact and shelf leaves in the viewport before rendering.')

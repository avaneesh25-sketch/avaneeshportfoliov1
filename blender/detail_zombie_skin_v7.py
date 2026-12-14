"""V7 zombie skin detail pass. Open studio_v7_corporate_zombie.blend.
Preserves mesh, armature, pose, camera and animation. Saves a new .blend.
Procedural Cycles materials; bake textures before exporting to glTF.
"""
import bpy
from pathlib import Path
source = Path(bpy.data.filepath)
if source.name != 'studio_v7_corporate_zombie.blend':
    raise RuntimeError('Open studio_v7_corporate_zombie.blend first.')
dest = source.parent / 'studio_v7_zombie_skin.blend'
if dest.exists():
    raise RuntimeError('Zombie skin project already exists. Open it instead.')
mesh = bpy.data.objects.get('basicRig:Body')
if not mesh or mesh.type != 'MESH':
    raise RuntimeError('Rigged arm mesh not found.')
mat = bpy.data.materials.new('Corporate Zombie | desaturated olive, mottling, veins and dry skin')
mat.diffuse_color = (.24,.28,.19,1)
mat.use_nodes = True
nodes = mat.node_tree.nodes
links = mat.node_tree.links
bs = nodes.get('Principled BSDF')
bs.inputs['Subsurface Weight'].default_value = .045
bs.inputs['Roughness'].default_value = .77
def node(kind, name, xy):
    n=nodes.new(kind); n.label=name; n.location=xy; return n
def ramp(name, stops, xy):
    n=node('ShaderNodeValToRGB',name,xy)
    r=n.color_ramp
    for i,(pos,col) in enumerate(stops):
        e=r.elements[i] if i<2 else r.elements.new(pos)
        e.position=pos; e.color=col
    return n
coord=node('ShaderNodeTexCoord','Stable mesh coordinates',(-1200,0))
def noise(name,scale,detail,xy):
    n=node('ShaderNodeTexNoise',name,xy)
    n.inputs['Scale'].default_value=scale
    n.inputs['Detail'].default_value=detail
    links.new(coord.outputs['Generated'],n.inputs['Vector'])
    return n
mottle=noise('Uneven ash and olive pigmentation',9,4,(-970,350))
pigment=ramp('Skin palette',[(.16,(.075,.095,.055,1)),(.85,(.37,.40,.29,1)),(.42,(.19,.235,.135,1)),(.62,(.30,.31,.22,1))],(-710,350))
links.new(mottle.outputs['Fac'],pigment.inputs['Fac'])
warp=noise('Organic vein distortion',7,3,(-970,-10))
scale=node('ShaderNodeVectorMath','Small distortion',(-740,-20)); scale.operation='SCALE'
scale.inputs['Scale'].default_value=.075
links.new(warp.outputs['Color'],scale.inputs[0])
add=node('ShaderNodeVectorMath','Warped coordinates',(-530,-20)); add.operation='ADD'
links.new(coord.outputs['Generated'],add.inputs[0]); links.new(scale.outputs['Vector'],add.inputs[1])
vein=node('ShaderNodeTexVoronoi','Irregular fine vein network',(-310,-20)); vein.feature='DISTANCE_TO_EDGE'
vein.inputs['Scale'].default_value=12
links.new(add.outputs['Vector'],vein.inputs['Vector'])
mask=ramp('Narrow soft veins',[(.006,(.56,.56,.56,1)),(.042,(0,0,0,1))],(-90,-20))
links.new(vein.outputs['Distance'],mask.inputs['Fac'])
mix=node('ShaderNodeMixRGB','Subtle blue-grey veins',(170,350))
mix.blend_type='MIX'
mix.inputs[2].default_value=(.055,.085,.075,1)
links.new(mask.outputs['Color'],mix.inputs[0])
links.new(pigment.outputs['Color'],mix.inputs[1])
links.new(mix.outputs['Color'],bs.inputs['Base Color'])
rough=noise('Dry patches',24,3,(-970,-360))
roughmap=ramp('Uneven skin roughness',[(.15,(.48,.48,.48,1)),(.85,(.9,.9,.9,1))],(-710,-360))
links.new(rough.outputs['Fac'],roughmap.inputs['Fac'])
links.new(roughmap.outputs['Color'],bs.inputs['Roughness'])
fine=noise('Fine dry skin pores',145,2,(-970,-650))
bump=node('ShaderNodeBump','Fine skin texture',(-430,-550))
bump.inputs['Strength'].default_value=.24
bump.inputs['Distance'].default_value=.0018
links.new(fine.outputs['Fac'],bump.inputs['Height'])
links.new(bump.outputs['Normal'],bs.inputs['Normal'])
# Assign to the arms only; leave all other room materials intact.
mesh.data.materials.clear()
mesh.data.materials.append(mat)
for p in mesh.data.polygons:
    p.material_index=0
bs.location=(450,300)
nodes.get('Material Output').location=(760,300)
scene=bpy.context.scene
scene.render.filepath=str(source.parent/'studio_v7_zombie_skin.png')
bpy.ops.wm.save_as_mainfile(filepath=str(dest))
print('ZOMBIE SKIN DETAIL SAVED:',dest)
print('F12 to render. Geometry and animation unchanged.')

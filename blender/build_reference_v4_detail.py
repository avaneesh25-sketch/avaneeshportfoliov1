"""V4 reference-matching pass. Open this script in a NEW General Blender file.
Creates real 3D geometry and saves output/studio_v4_detail.blend.
Required: the supplied 1648x928 concept image as blender/reference.png.
Only individual poster/screen/album surfaces sample that image; no room backdrop.
"""
import bpy, math, random, sys
from pathlib import Path
from mathutils import Vector
random.seed(27)
candidates = [Path(__file__)] if '__file__' in globals() else []
candidates += [Path(bpy.path.abspath(t.filepath)) for t in bpy.data.texts
               if t.filepath and t.name.startswith('build_reference_v4_detail.py')]
candidates += [Path.home()/'avaneeshportfoliov1'/'blender'/'build_reference_v4_detail.py']
ROOT = next((p.resolve().parent for p in candidates if p.is_absolute() and p.is_file()), None)
if ROOT is None:
    raise RuntimeError('Open build_reference_v4_detail.py from the cloned repository.')
OUTPUT = ROOT/'output'
OUTPUT.mkdir(parents=True, exist_ok=True)
MODELS = ROOT.parent/'assets'/'models'
TEXTURES = ROOT.parent/'assets'/'textures'
if not (ROOT/'reference.png').is_file():
    raise RuntimeError('Missing reference.png in blender folder. Check the filename extension.')
if bpy.data.filepath and Path(bpy.data.filepath).name not in ('studio_v4_detail.blend',):
    raise RuntimeError('Start a NEW General Blender file before running this builder.')
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
for m in list(bpy.data.materials):
    bpy.data.materials.remove(m)
def material(name, rgb, roughness=.65, metallic=0, emission=None, strength=0):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*rgb, 1)
    m.use_nodes = True
    bs = m.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value = (*rgb, 1)
    bs.inputs['Roughness'].default_value = roughness
    bs.inputs['Metallic'].default_value = metallic
    if emission is not None:
        bs.inputs['Emission Color'].default_value = (*emission, 1)
        bs.inputs['Emission Strength'].default_value = strength
    return m


def wood(name, base, grain_scale=5):
    m = material(name, base, .36)
    n = m.node_tree.nodes
    links = m.node_tree.links
    tex = n.new('ShaderNodeTexNoise')
    tex.inputs['Scale'].default_value = grain_scale
    tex.inputs['Detail'].default_value = 3
    tex.inputs['Roughness'].default_value = .72
    mapping = n.new('ShaderNodeVectorMath')
    mapping.operation = 'MULTIPLY'
    mapping.inputs[1].default_value = (1, 24, 1)
    coord = n.new('ShaderNodeTexCoord')
    links.new(coord.outputs['Generated'], mapping.inputs[0])
    links.new(mapping.outputs['Vector'], tex.inputs['Vector'])
    ramp = n.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position = .24
    ramp.color_ramp.elements[0].color = (*[v * .47 for v in base], 1)
    ramp.color_ramp.elements[1].position = .78
    ramp.color_ramp.elements[1].color = (*[min(1, v * 1.42) for v in base], 1)
    links.new(tex.outputs['Fac'], ramp.inputs[0])
    bs = n.get('Principled BSDF')
    links.new(ramp.outputs['Color'], bs.inputs['Base Color'])
    bump = n.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = .09
    bump.inputs['Distance'].default_value = .025
    links.new(tex.outputs['Fac'], bump.inputs['Height'])
    links.new(bump.outputs['Normal'], bs.inputs['Normal'])
    return m

WALL = material('warm taupe plaster', (.39, .295, .255), .94)
DARK = material('charcoal anodized aluminum', (.045, .043, .042), .4, .6)
BLACK = material('CRT black polymer', (.075, .063, .058), .52)
BRASS = material('brushed warm brass', (.49, .31, .17), .27, .78)
STEEL = material('soft brushed silver', (.51, .49, .46), .3, .76)
CREAM = material('warm off-white', (.82, .70, .57), .75)
WALNUT = wood('walnut wood PBR procedural preview', (.38, .205, .11), 5.5)
FLOOR = wood('dark oak plank floor', (.25, .135, .075), 3.5)
RUG = material('woven taupe rug', (.37, .31, .27), .98)
GLASS = material('smoky glass', (.14, .15, .15), .07, .2)
GLOW = material('warm amber bulb', (1, .62, .25), .3, emission=(1, .42, .12), strength=4)
NIGHT = material('night sky through window', (.014, .029, .063), 1, emission=(.025, .035, .095), strength=.25)
SCREEN = material('monitor deep black', (.012, .013, .02), .22, emission=(.025, .04, .065), strength=.7)
BLUE = material('retro game sky', (.08, .26, .56), .5, emission=(.12, .32, .6), strength=.55)
GREEN = material('retro game ground', (.1, .36, .18), .65)
RED = material('retro game accent', (.65, .08, .045), .45)


def cube(name, loc, dims, mat, bevel=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(mat)
    if bevel:
        mod = obj.modifiers.new('subtle realistic edges', 'BEVEL')
        mod.width = bevel
        mod.segments = 3
        obj.modifiers.new('weighted corner normals', 'WEIGHTED_NORMAL')
    return obj


def cyl(name, loc, radius, depth, mat, vertices=48, rotation=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=loc)
    obj = bpy.context.object
    obj.name = name
    if rotation:
        obj.rotation_euler = rotation
    obj.data.materials.append(mat)
    mod = obj.modifiers.new('soft machined edges', 'BEVEL')
    mod.width = min(.008, depth / 5)
    mod.segments = 2
    obj.modifiers.new('weighted normals', 'WEIGHTED_NORMAL')
    return obj


def uv(name, loc, scale, mat):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, location=loc)
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    obj.data.materials.append(mat)
    bpy.ops.object.shade_smooth()
    return obj


def text_obj(label, loc, size=.12, mat=CREAM, rot=(math.pi/2, 0, 0), name=None):
    cu = bpy.data.curves.new('3D text', type='FONT')
    cu.body = label
    cu.size = size
    cu.extrude = .001
    obj = bpy.data.objects.new(name or label, cu)
    bpy.context.collection.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = rot
    obj.data.materials.append(mat)
    return obj


def point_light(name, loc, color, energy, size=.5):
    data = bpy.data.lights.new(name, 'AREA')
    data.energy = energy
    data.color = color
    data.shape = 'DISK'
    data.size = size
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.location = loc
    return obj


def aim(obj, target):
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()


# Reference-specific materials and local CC0 textures.
WALL=material('warm mocha plaster',(.25,.16,.12),.91)
DARK=material('matte charcoal',(.022,.018,.015),.42,.15)
BLACK=material('black polymer',(.028,.025,.023),.49)
BRASS=material('brushed bronze',(.44,.27,.11),.24,.82)
STEEL=material('brushed silver',(.47,.43,.38),.25,.8)
CREAM=material('warm ivory',(.78,.68,.53),.63)
WALNUT=wood('walnut',(.29,.12,.047),4)
FLOOR=wood('dark oak floor',(.17,.073,.031),5)
RUG=material('oatmeal woven rug',(.25,.18,.13),.98)
GLASS=material('warm clear glass',(.91,.86,.78),.085,0)
glass_bs=GLASS.node_tree.nodes.get('Principled BSDF')
glass_bs.inputs['Transmission Weight'].default_value=.94
glass_bs.inputs['IOR'].default_value=1.46
GLOW=material('amber lamp',(.98,.69,.32),.25,emission=(1,.50,.14),strength=4)
NIGHT=material('blue hour sky',(.016,.036,.09),.8,emission=(.028,.065,.17),strength=.45)
SCREEN=material('black screen',(.014,.014,.02),.24,emission=(.04,.055,.085),strength=.55)
BLUE=material('arcade sky',(.08,.24,.62),.4,emission=(.12,.30,.7),strength=.7)
GREEN=material('leaf green',(.055,.16,.025),.37)
RED=material('red accent',(.55,.025,.015),.45)
LEATHER=material('brown leather',(.09,.045,.024),.46)
def bump_noise(mat,scale,strength,distance):
    n=mat.node_tree.nodes; l=mat.node_tree.links
    t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=scale
    t.inputs['Detail'].default_value=3
    b=n.new('ShaderNodeBump'); b.inputs['Strength'].default_value=strength
    b.inputs['Distance'].default_value=distance
    l.new(t.outputs['Fac'],b.inputs['Height'])
    l.new(b.outputs['Normal'],n.get('Principled BSDF').inputs['Normal'])
bump_noise(WALL,65,.20,.025)
# Multi-scale woven pile shading, not a flat solid rug.
n=RUG.node_tree.nodes; l=RUG.node_tree.links
coord=n.new('ShaderNodeTexCoord')
noise=n.new('ShaderNodeTexNoise'); noise.inputs['Scale'].default_value=180
noise.inputs['Detail'].default_value=4
l.new(coord.outputs['Generated'],noise.inputs['Vector'])
ramp=n.new('ShaderNodeValToRGB')
ramp.color_ramp.elements[0].color=(.085,.053,.035,1)
ramp.color_ramp.elements[1].color=(.43,.32,.23,1)
l.new(noise.outputs['Fac'],ramp.inputs['Fac'])
l.new(ramp.outputs['Color'],n.get('Principled BSDF').inputs['Base Color'])
bump_noise(RUG,240,.82,.035)
n.get('Principled BSDF').inputs['Sheen Weight'].default_value=.32
bump_noise(LEATHER,85,.35,.018)
CHAIR_FRAME=material('chair warm graphite frame',(.24,.20,.16),.48,.12)
CHAIR_MESH=material('chair woven charcoal mesh',(.115,.091,.068),.86)
CHAIR_BASE=material('chair brushed alloy base',(.29,.25,.21),.31,.72)
# Fine crossing weave on the existing chair fabric.
n=CHAIR_MESH.node_tree.nodes; l=CHAIR_MESH.node_tree.links
coord=n.new('ShaderNodeTexCoord')
w1=n.new('ShaderNodeTexWave'); w1.bands_direction='X'; w1.inputs['Scale'].default_value=145
w2=n.new('ShaderNodeTexWave'); w2.bands_direction='Z'; w2.inputs['Scale'].default_value=145
for w in (w1,w2): l.new(coord.outputs['Generated'],w.inputs['Vector'])
weave=n.new('ShaderNodeMath'); weave.operation='MULTIPLY'
l.new(w1.outputs['Fac'],weave.inputs[0]); l.new(w2.outputs['Fac'],weave.inputs[1])
ramp=n.new('ShaderNodeValToRGB')
ramp.color_ramp.elements[0].color=(.045,.034,.026,1)
ramp.color_ramp.elements[1].color=(.22,.18,.13,1)
l.new(weave.outputs[0],ramp.inputs['Fac'])
bs=n.get('Principled BSDF')
l.new(ramp.outputs['Color'],bs.inputs['Base Color'])
b=n.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.48; b.inputs['Distance'].default_value=.006
l.new(weave.outputs[0],b.inputs['Height']); l.new(b.outputs['Normal'],bs.inputs['Normal'])
bs.inputs['Sheen Weight'].default_value=.25
if (TEXTURES/'wood-color.jpg').is_file():
    n=WALNUT.node_tree.nodes; l=WALNUT.node_tree.links
    bs=n.get('Principled BSDF')
    for filename,channel in [('wood-color.jpg','Base Color'),('wood-roughness.jpg','Roughness'),('wood-normal.jpg','Normal')]:
        p=TEXTURES/filename
        if not p.is_file(): continue
        t=n.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(str(p),check_existing=True)
        if channel!='Base Color': t.image.colorspace_settings.name='Non-Color'
        if channel=='Normal':
            normal=n.new('ShaderNodeNormalMap'); normal.inputs['Strength'].default_value=.65
            l.new(t.outputs['Color'],normal.inputs['Color']); l.new(normal.outputs['Normal'],bs.inputs['Normal'])
        else:
            l.new(t.outputs['Color'],bs.inputs[channel])

def area(name,loc,target,color,energy,size):
    obj=point_light(name,loc,color,energy,size)
    aim(obj,target)
    return obj

def rod(name,a,b,r,mat):
    a,b=Vector(a),Vector(b)
    obj=cyl(name,(a+b)/2,r,(b-a).length,mat,24)
    obj.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler()
    return obj

def torus(name,loc,major,minor,mat,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_segments=48,minor_segments=12,
        location=loc,rotation=rot,major_radius=major,minor_radius=minor)
    o=bpy.context.object; o.name=name; o.data.materials.append(mat)
    for p in o.data.polygons: p.use_smooth=True
    return o

def mesh_quad(name,loc,w,h,mat):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata([(-w/2,0,-h/2),(w/2,0,-h/2),(w/2,0,h/2),(-w/2,0,h/2)],[],[(0,1,2,3)])
    mesh.update()
    uv=mesh.uv_layers.new()
    for i,coord in enumerate([(0,0),(1,0),(1,1),(0,1)]): uv.data[i].uv=coord
    obj=bpy.data.objects.new(name,mesh); bpy.context.collection.objects.link(obj)
    obj.location=loc; obj.data.materials.append(mat)
    return obj

# Optional rectified crops from the user-supplied reference, only for individual
# planar artwork and screen surfaces. No full-room image is used.
refpath=ROOT/'reference.png'
ref_pixels=None
if refpath.is_file():
    try:
        import numpy as np
        ref=bpy.data.images.load(str(refpath),check_existing=True)
        rw,rh=ref.size
        ref_pixels=np.empty(rw*rh*4,dtype=np.float32)
        ref.pixels.foreach_get(ref_pixels)
        ref_pixels=ref_pixels.reshape(rh,rw,4)
    except Exception as e:
        raise RuntimeError('Cannot load reference.png: '+str(e)) from e
print('Reference artwork loaded:',refpath)
def art(name,quad,fallback,emission=0):
    if ref_pixels is None: return fallback
    # Quad order: top-left, top-right, bottom-right, bottom-left; reference pixels
    # normalized from the supplied 1648 x 928 composition.
    q=np.array(quad,dtype=np.float32)
    q[:,0]*=rw/1648; q[:,1]*=rh/928
    width=512
    height=max(64,min(768,int(width*(np.linalg.norm(q[3]-q[0])+np.linalg.norm(q[2]-q[1]))/max(1,np.linalg.norm(q[1]-q[0])+np.linalg.norm(q[2]-q[3])))))
    u,v=np.meshgrid(np.linspace(0,1,width),np.linspace(1,0,height))
    u=u[...,None]; v=v[...,None]
    xy=(1-v)*((1-u)*q[0]+u*q[1])+v*((1-u)*q[3]+u*q[2])
    x=np.clip(np.rint(xy[...,0]).astype(int),0,rw-1)
    y=np.clip(rh-1-np.rint(xy[...,1]).astype(int),0,rh-1)
    pixels=np.ascontiguousarray(ref_pixels[y,x],dtype=np.float32)
    img=bpy.data.images.new(name,width=width,height=height,alpha=True)
    img.pixels.foreach_set(pixels.ravel()); img.update(); img.pack()
    m=material(name,(.5,.5,.5),.6)
    n=m.node_tree.nodes; l=m.node_tree.links
    t=n.new('ShaderNodeTexImage'); t.image=img
    bs=n.get('Principled BSDF')
    l.new(t.outputs['Color'],bs.inputs['Base Color'])
    if emission:
        l.new(t.outputs['Color'],bs.inputs['Emission Color'])
        bs.inputs['Emission Strength'].default_value=emission
    return m

# Architecture: wall reaches beyond frame, no visible cutaway edge.
cube('continuous oak floor',(0,-2.25,-.06),(10,7.0,.12),FLOOR)
for i in range(28):
    y=-5.5+i*.24
    cube('floor plank seam',(0,y,.001),(10,.004,.003),DARK)
cube('back plaster wall',(.75,1.23,2.08),(8.3,.16,4.16),WALL)
cube('left wall',(-3.32,-2.1,2.08),(.16,6.8,4.16),WALL)
cube('right wall outside hero frame',(4.82,-2.1,2.08),(.16,6.8,4.16),WALL)
cube('ceiling',(.75,-2.1,4.20),(8.3,6.8,.10),WALL)
cube('back skirting',(.75,1.12,.055),(8.1,.055,.11),WALNUT)
# Left blue-hour city window and blinds.
cube('window dark frame',(-3.21,-.22,2.12),(.12,2.66,2.72),DARK,.018)
cube('night window',(-3.135,-.22,2.12),(.025,2.48,2.54),NIGHT)
for j in range(12):
    y=-1.34+j*.20; h=random.uniform(.32,1.5)
    cube('city tower',(-3.108,y,.86+h/2),(.014,.16,h),BLACK)
    for k in range(int(h/.11)):
        for q in [-.045,.045]:
            if random.random()<.64:
                cube('distant illuminated window',(-3.096,y+q,.91+k*.11),(.008,.026,.042),GLOW)
for i in range(20):
    z=1.64+i*.087
    cube('dark horizontal blind',(-3.045,-.22,z),(.10,2.54,.029),WALNUT,.005)
for y in [-1.43,-.23,1.0]:
    cube('window mullion',(-3.045,y,2.12),(.09,.036,2.56),DARK)
cube('window sill',(-3.06,-.22,.83),(.32,2.70,.065),WALNUT,.012)
# L desk: thick walnut top, legs and storage console.
cube('long desk walnut slab',(.65,.62,.79),(7.65,1.03,.072),WALNUT,.018)
cube('left return walnut slab',(-2.69,-.83,.79),(1.17,2.43,.072),WALNUT,.018)
for x,y in [(-3.13,-1.94),(-2.20,-1.94),(-1.50,.18)]:
    cyl('brushed desk leg',(x,y,.39),.032,.76,STEEL)
for x,w in [(-.60,.95),(.48,1.13),(2.10,1.94),(3.65,1.10)]:
    cube('cabinet carcass',(x,.69,.37),(w,.85,.69),WALNUT,.01)
    if x>=2:
        for z in [.25,.56]:
            cube('brushed metal drawer front',(x,.235,z),(w-.025,.05,.285),STEEL,.012)
    else:
        cube('open shelf recess',(x,.235,.39),(w-.08,.045,.61),DARK,.006)
        cube('shelf ledge',(x,.17,.36),(w-.06,.34,.04),WALNUT,.005)
        for j in range(7):
            cube('shelf book',(x-w/2+.10+j*.09,.10,.51),(.065,.20,random.uniform(.20,.28)),random.choice([DARK,CREAM,WALNUT]),.004)
        cube('metal equipment case',(x,.13,.19),(w*.73,.30,.21),STEEL,.012)
        cube('case handle',(x,-.035,.19),(.13,.025,.04),DARK,.006)
cube('underdesk amber strip',(.1,.12,.34),(2.0,.022,.012),GLOW)
# Monitor and detailed desktop props.
cube('monitor stand foot',(-2.05,.35,.85),(.42,.28,.035),STEEL,.012)
cube('monitor stand upright',(-2.05,.43,1.04),(.065,.08,.37),STEEL,.008)
cube('monitor body',(-2.05,.37,1.39),(1.23,.085,.84),BLACK,.022)
mon=art('portfolio display',[(355,326),(582,336),(581,474),(355,486)],SCREEN,.55)
mesh_quad('portfolio monitor screen',(-2.05,.321,1.39),1.15,.75,mon)
if ref_pixels is None:
    text_obj('My Portfolio',(-2.55,.312,1.48),.12)
    text_obj('Design / Build / Play',(-2.55,.312,1.28),.047)
cube('monitor light bar',(-2.05,.32,1.84),(.54,.055,.032),BLACK,.01)
cube('desk mat',(-1.97,-.08,.832),(1.19,.51,.007),DARK,.008)
cube('keyboard body',(-2.02,-.09,.854),(.69,.24,.028),CREAM,.01)
for i in range(14):
    for j in range(5):
        cube('mechanical key',(-2.32+i*.045,-.185+j*.043,.879),(.039,.037,.018),random.choice([CREAM,CREAM,BLACK]),.003)
uv('wireless mouse',(-1.53,-.10,.868),(.066,.10,.029),CREAM)
tablet=cube('tablet body',(-2.83,-.37,1.02),(.38,.045,.50),BLACK,.018)
tablet.rotation_euler.x=-.38
tab=mesh_quad('tablet screen',(-2.83,-.394,1.02),.34,.44,art('tablet interface',[(215,480),(282,474),(309,546),(244,558)],SCREEN,.35))
tab.rotation_euler.x=-.38
cube('tablet stand',(-2.83,-.25,.88),(.30,.22,.08),DARK,.008)
cube('open notebook',(-2.50,-.70,.851),(.57,.37,.028),CREAM,.008)
for i in range(13):
    cube('notebook ruled line',(-2.50,-.84+i*.021,.868),(.48,.002,.002),DARK)
rod('notebook pen',(-2.65,-.65,.881),(-2.29,-.61,.881),.008,BLACK)
cyl('metal pen cup',(-2.58,.16,.93),.065,.20,DARK)
for i in range(5):
    rod('pencil',(-2.62+i*.02,.16,.94),(-2.64+i*.025,.15,1.14+random.random()*.08),.005,BRASS)
uv('earbud charging case',(-2.91,-.72,.856),(.074,.045,.027),CREAM)
# Articulated desk lamp.
cyl('desk lamp base',(-3.02,-.28,.85),.12,.035,BRASS)
rod('desk lamp lower arm',(-3.02,-.28,.88),(-3.04,-.24,1.30),.015,STEEL)
rod('desk lamp upper arm',(-3.04,-.24,1.30),(-2.77,-.14,1.56),.015,STEEL)
for p in [(-3.04,-.24,1.30),(-2.77,-.14,1.56)]: uv('lamp joint',p,(.038,.038,.038),BRASS)
uv('black task lamp shade',(-2.72,-.12,1.52),(.19,.17,.085),BLACK)
cyl('task lamp luminous diffuser',(-2.72,-.12,1.47),.15,.012,GLOW)
area('task lamp pool',(-2.72,-.12,1.45),(-2.52,-.35,.8),(1,.55,.25),38,.30)
# CRT with bevelled housing, glass screen and front controls.
cube('CRT chassis',(.03,.62,1.27),(1.13,.74,.86),BLACK,.085)
cube('CRT front bezel',(.03,.229,1.30),(1.04,.09,.76),DARK,.065)
crtmat=art('retro arcade display',[(866,382),(1015,380),(1012,492),(867,496)],BLUE,.85)
mesh_quad('CRT game display',(.03,.177,1.35),.87,.60,crtmat)
cube('CRT control strip',(.03,.172,.927),(.92,.035,.105),BLACK,.012)
for i in range(6): cyl('CRT control',(.27+i*.047,.145,.926),.009,.013,BRASS,rotation=(math.pi/2,0,0))
for i in range(12): cube('CRT side ventilation',(.604,.36+i*.035,1.31),(.005,.016,.32),DARK,.002)
text_obj('RETRO',(-.06,.146,.99),.027,CREAM)
cube('game console',(.91,.40,.91),(.44,.36,.16),BLACK,.025)
cube('game controller',(.93,.04,.855),(.30,.13,.035),CREAM,.026)
for x in [.84,.98,1.02]: cyl('controller button',(x,.04,.88),.014,.013,random.choice([RED,DARK,BLUE]))
cube('amber pixel cube',(-.71,.39,.96),(.23,.23,.23),GLOW,.012)
text_obj('?',(-.76,.266,.88),.17,DARK)
# Framed resume and award-like decorative sculpture (not a claimed award).
cube('resume frame',(-1.12,.99,1.23),(.38,.055,.53),DARK,.01)
mesh_quad('resume paper',(-1.12,.958,1.23),.33,.48,art('resume design',[(632,402),(704,401),(702,492),(632,490)],CREAM))
if ref_pixels is None: text_obj('Resume',(-1.25,.95,1.39),.05,DARK)
cube('decorative trophy base',(-.77,.91,.85),(.24,.18,.05),DARK,.01)
rod('decorative geometric sculpture',(-.77,.91,.88),(-.72,.91,1.27),.035,BRASS)
# Three wall art panels and four small photo prints.
posters=[(-.88,.70,1.00,2.36,[(650,101),(790,94),(790,315),(650,320)]),
         (-.12,.68,.94,2.39,[(818,90),(955,84),(955,270),(818,275)]),
         (.57,.54,.91,2.42,[(982,82),(1091,77),(1091,267),(982,270)])]
for i,(x,w,h,z,q) in enumerate(posters):
    cube('poster brass frame',(x,1.105,z),(w,.048,h),BRASS,.008)
    mesh_quad('poster artwork',(x,1.077,z),w-.028,h-.028,art('poster %d'%i,q,DARK))
    if ref_pixels is None: text_obj(['Design Build Play','Electronic Music','Sound'][i],(x-w/2+.04,1.069,z-h/2+.08),.045,CREAM)
for i,(x,q) in enumerate([(-.38,[(824,309),(853,307),(853,336),(824,337)]),(-.12,[(872,302),(909,302),(909,327),(872,327)]),(.13,[(930,303),(958,301),(958,334),(930,336)]),(.38,[(980,299),(1005,299),(1005,334),(980,335)])]):
    cube('instant photo print',(x,1.105,1.73),(.19,.022,.23),CREAM,.003)
    mesh_quad('photo artwork',(x,1.091,1.75),.155,.15,art('photo %d'%i,q,DARK))
# Wall-mounted six-CD player with individually modeled discs and grille.
cube('CD changer back plate',(2.30,1.075,2.28),(2.12,.15,.65),STEEL,.024)
cube('CD changer dark inner panel',(2.30,.984,2.38),(2.01,.045,.42),DARK,.018)
for i in range(6):
    x=1.46+i*.336
    cyl('CD disc %d'%(i+1),(x,.948,2.39),.143,.012,random.choice([STEEL,CREAM,BRASS]),64,(math.pi/2,0,0))
    torus('CD concentric rim',(x,.937,2.39),.137,.003,DARK,(math.pi/2,0,0))
    cyl('CD spindle',(x,.932,2.39),.028,.013,DARK,32,(math.pi/2,0,0))
cube('CD changer lower grille',(2.30,.92,2.08),(1.98,.14,.29),BLACK,.015)
for i in range(20): cube('fine grille slot',(2.30,.843,1.95+i*.013),(1.92,.008,.003),STEEL)
for x in [1.38,1.42,1.46]: cyl('status indicator',(x,.842,2.21),.006,.008,GLOW,16,(math.pi/2,0,0))
cube('CD player amber light',(2.30,.90,1.91),(1.28,.06,.023),GLOW,.007)
area('CD player wall wash',(2.30,.82,1.89),(2.30,1.12,1.37),(1,.48,.18),44,1.1)
# Record display shelf and album covers.
cube('record shelf',(2.30,.91,1.51),(2.18,.34,.055),CREAM,.012)
album_quads=[[(1184,359),(1243,358),(1238,405),(1177,404)],[(1253,358),(1307,358),(1304,406),(1248,405)],[(1317,358),(1370,358),(1370,407),(1314,407)],[(1380,358),(1435,358),(1435,407),(1380,407)],[(1446,358),(1500,358),(1501,407),(1446,407)],[(1511,358),(1573,358),(1574,407),(1512,407)]]
for i,q in enumerate(album_quads):
    x=1.39+i*.36
    cube('record sleeve',(x,.91,1.70),(.32,.035,.32),DARK,.004)
    mesh_quad('album artwork',(x,.889,1.70),.31,.31,art('album %d'%i,q,random.choice([CREAM,BRASS,DARK])))
# Shelf on left with books, camera and warm lamp.
cube('left floating shelf',(-2.18,.94,2.05),(1.90,.40,.06),WALNUT,.012)
cube('shelf LED strip',(-2.18,.75,2.005),(1.76,.025,.014),GLOW)
area('shelf underlight',(-2.18,.70,1.98),(-2.18,1.08,1.45),(1,.49,.17),55,1.4)
for i in range(11):
    h=random.uniform(.28,.45)
    cube('shelf book',(-2.76+i*.065,.97,2.08+h/2),(.052,.21,h),random.choice([CREAM,BLACK,WALNUT]),.003)
cube('camera body',(-1.99,.87,2.17),(.25,.15,.17),BLACK,.014)
cyl('camera lens',(-1.99,.77,2.17),.067,.09,DARK,48,(math.pi/2,0,0))
cyl('camera lens glass',(-1.99,.715,2.17),.051,.012,GLASS,48,(math.pi/2,0,0))
# Import existing licensed candidate assets. Fall back to procedural meshes if
# unavailable or malformed. Imported front orientation needs visual validation.
def import_prop(filename,label,xy,z,height,width,angle=0):
    if not (MODELS/filename).is_file(): return None
    before=set(bpy.data.objects)
    try:
        bpy.ops.import_scene.gltf(filepath=str(MODELS/filename))
        imported=[o for o in bpy.data.objects if o not in before]
        root=bpy.data.objects.new(label,None); bpy.context.collection.objects.link(root)
        for o in imported:
            if o.parent not in imported:
                world=o.matrix_world.copy(); o.parent=root; o.matrix_world=world
        def bounds():
            bpy.context.view_layer.update()
            p=[o.matrix_world@Vector(c) for o in imported if o.type=='MESH' for c in o.bound_box]
            return Vector(tuple(min(v[i] for v in p) for i in range(3))),Vector(tuple(max(v[i] for v in p) for i in range(3)))
        root.rotation_euler.z=angle
        lo,hi=bounds(); f=min(height/max(.0001,hi.z-lo.z),width/max(.0001,hi.x-lo.x))
        root.scale=(f,f,f)
        lo,hi=bounds(); root.location+=Vector((xy[0]-(lo.x+hi.x)/2,xy[1]-(lo.y+hi.y)/2,z-lo.z))
        bpy.context.view_layer.update(); return root
    except Exception as e:
        print('Asset fallback:',filename,e)
        for o in list(bpy.data.objects):
            if o not in before: bpy.data.objects.remove(o,do_unlink=True)
        return None
if not import_prop('wall-speaker.glb','bookshelf speaker',(-1.43,.96),2.08,.48,.31):
    cube('speaker cabinet',(-1.43,.96,2.32),(.31,.25,.48),BLACK,.02)
    for z,r in [(2.23,.10),(2.43,.043)]: cyl('speaker driver',(-1.43,.825,z),r,.025,DARK,48,(math.pi/2,0,0))
# Reuse the existing CC0 office chair mesh but discard ALL imported
# texture-based materials. This avoids magenta from missing image maps.
chair=import_prop('chair.glb','ergonomic office chair',(-.89,-1.73),.045,1.47,1.02,math.pi+1.32)
if chair:
    for obj in chair.children_recursive:
        if obj.type!='MESH': continue
        name=obj.name.lower()
        mat=CHAIR_MESH if 'mesh' in name else CHAIR_BASE if 'base' in name else CHAIR_FRAME
        obj.data.materials.clear()
        obj.data.materials.append(mat)
        for face in obj.data.polygons: face.material_index=0
    print('Chair: replaced imported materials with local texture-independent materials')
else:
    x,y=-.89,-1.73
    cyl('chair gas lift',(x,y,.35),.04,.55,CHAIR_BASE)
    cube('chair seat',(x,y,.65),(.69,.65,.13),CHAIR_MESH,.065)
    cube('chair back',(x,y-.29,1.08),(.68,.12,.79),CHAIR_MESH,.10)
    for dx in [-.38,.38]:
        rod('chair arm support',(x+dx,y,.65),(x+dx,y,.89),.025,CHAIR_FRAME)
        cube('chair armrest',(x+dx,y,.91),(.10,.40,.05),CHAIR_FRAME,.02)
    for i in range(5):
        a=i*math.tau/5; end=(x+.40*math.cos(a),y+.40*math.sin(a),.09)
        rod('chair spoke',(x,y,.15),end,.024,CHAIR_BASE); uv('chair caster',end,(.045,.045,.045),BLACK)
# Headphone stand and earcups.
cyl('headphone stand base',(2.15,.35,.85),.14,.025,BRASS)
rod('headphone stand stem',(2.15,.35,.87),(2.15,.35,1.37),.015,BRASS)
torus('headphone arch',(2.15,.31,1.25),.21,.025,BLACK,(math.pi/2,0,0))
for x in [1.97,2.33]:
    uv('headphone ear cup',(x,.29,1.10),(.09,.06,.13),BLACK)
    uv('headphone cushion',(x,.25,1.10),(.07,.025,.10),LEATHER)
# Warm mushroom lamps and glass dome practical.
def mushroom(name,x,y,z,s=1):
    cyl(name+' base',(x,y,z+.018*s),.12*s,.036*s,BRASS)
    cyl(name+' stem',(x,y,z+.17*s),.045*s,.30*s,BRASS)
    uv(name+' shade',(x,y,z+.35*s),(.23*s,.23*s,.11*s),GLOW)
    area(name+' light',(x,y,z+.28*s),(x,y,z),(1,.59,.27),22*s,.35*s)
mushroom('shelf mushroom',-2.24,.95,2.08,.74)
cyl('right lamp base',(2.79,.34,.85),.12,.035,BRASS)
cyl('right lamp glowing filament',(2.79,.34,1.02),.023,.24,GLOW)
torus('right lamp dome rim',(2.79,.34,.89),.12,.007,BRASS)
# Hollow glass lamp shade, open at bottom.
verts=[]; faces=[]; rings=16; segments=48
for j in range(rings+1):
    t=(math.pi/2)*j/rings
    radius=.125*math.cos(t)
    for k in range(segments):
        a=math.tau*k/segments
        verts.append((2.79+radius*math.cos(a),.34+radius*math.sin(a),.89+.29*math.sin(t)))
for j in range(rings):
    for k in range(segments):
        a=j*segments+k; b=j*segments+(k+1)%segments
        faces.append((a,b,b+segments,a+segments))
mesh=bpy.data.meshes.new('glass dome'); mesh.from_pydata(verts,[],faces); mesh.update()
dome=bpy.data.objects.new('right lamp glass dome',mesh); bpy.context.collection.objects.link(dome)
mesh.materials.append(GLASS)
for p in mesh.polygons: p.use_smooth=True
dome.modifiers.new('glass thickness','SOLIDIFY').thickness=.002
area('right lamp pool',(2.79,.34,1.08),(2.79,.38,.79),(1,.46,.15),28,.25)
# Curved leaf meshes, with branching stems and genuinely trailing vines.
POT=material('stoneware pots',(.23,.19,.15),.84)
leaf_mats=[material('pothos leaf '+str(i),rgb,.35) for i,rgb in enumerate([
    (.025,.085,.014),(.055,.16,.025),(.10,.23,.035),(.17,.27,.055)])]
for m in leaf_mats:
    m.node_tree.nodes.get('Principled BSDF').inputs['Subsurface Weight'].default_value=.035
def leaf_mesh(name,p,length,width,angle,tilt,mat):
    # Pointed blade, raised central vein, curved surface; local long axis Y.
    verts=[]; faces=[]
    for j in range(9):
        t=j/8
        span=width*(.025+.975*math.sin(math.pi*t)**.72)
        for k in [-1,0,1]:
            verts.append((k*span/2,length*t,.12*length*math.sin(math.pi*t)*(1-.65*abs(k))-.10*length*t*t))
    for j in range(8):
        for k in range(2):
            i=j*3+k; faces.append((i,i+1,i+4,i+3))
    mesh=bpy.data.meshes.new(name); mesh.from_pydata(verts,[],faces); mesh.update()
    o=bpy.data.objects.new(name,mesh); bpy.context.collection.objects.link(o)
    o.location=p; o.rotation_euler=(tilt,random.uniform(-.45,.45),angle)
    mesh.materials.append(mat)
    for f in mesh.polygons: f.use_smooth=True
    return o
def vine(name,points,radius):
    c=bpy.data.curves.new(name,'CURVE'); c.dimensions='3D'; c.bevel_depth=radius; c.bevel_resolution=2
    sp=c.splines.new('POLY'); sp.points.add(len(points)-1)
    for q,p in zip(sp.points,points): q.co=(*p,1)
    o=bpy.data.objects.new(name,c); bpy.context.collection.objects.link(o); c.materials.append(GREEN)
def plant(name,loc,h,spread,trailing=False):
    x,y,z=loc
    pot_r=.21 if not trailing else .15
    cyl(name+' pot',(x,y,z+.12),pot_r,.24,POT,48)
    cyl(name+' soil',(x,y,z+.242),pot_r*.92,.008,DARK,48)
    torus(name+' pot lip',(x,y,z+.24),pot_r,.012,POT)
    for i in range(36 if trailing else 23):
        angle=random.uniform(0,math.tau); rr=random.uniform(.08,spread)
        zz=z+.25+random.uniform(.04,h)
        p=(x+rr*math.cos(angle),y+rr*math.sin(angle),zz)
        vine(name+' branch',[(x,y,z+.23),((x+p[0])/2,(y+p[1])/2,zz-.06),p],.003)
        leaf_mesh(name+' leaf',p,random.uniform(.13,.25) if trailing else random.uniform(.28,.48),random.uniform(.09,.16) if trailing else random.uniform(.17,.29),angle,random.uniform(-.75,.55),random.choice(leaf_mats))
    if trailing:
        for i in range(8):
            angle=math.tau*i/8
            length=random.uniform(.45,1.05)
            points=[]
            for j in range(13):
                t=j/12
                p=(x+(.12+spread*.45*t)*math.cos(angle)+.05*math.sin(t*7+i),
                   y+(.12+spread*.35*t)*math.sin(angle)-.12*t,
                   z+.22-length*t)
                points.append(p)
                if j>1:
                    leaf_mesh(name+' trailing leaf',p,random.uniform(.12,.20),random.uniform(.075,.13),angle+(-1)**j*1.1,random.uniform(-1.15,-.35),random.choice(leaf_mats))
            vine(name+' trailing vine',points,.0035)
plant('left shelf trailing pothos',(-2.95,.83,2.08),.50,.35,True)
plant('right trailing pothos',(3.28,.52,.83),.38,.29,True)
plant('foreground broadleaf plant',(-2.98,-2.28,0),1.10,.43)
# Foreground rug, glass coffee table and books.
cube('thick woven area rug',(-.35,-1.90,.022),(4.5,2.9,.045),RUG,.025)
cyl('coffee table bronze base',(.84,-2.17,.24),.52,.43,BRASS,64)
cyl('coffee table smoked glass',(.84,-2.17,.49),.67,.025,GLASS,96)
torus('coffee table brass rim',(.84,-2.17,.49),.66,.012,BRASS)
for i,label in enumerate(['Interaction Design','Creative Direction','Design Systems','Portfolio']):
    z=.525+i*.038
    cube('coffee table book '+label,(.65,-2.16,z),(.43,.32,.036),CREAM if i<3 else BLACK,.004)
    text_obj(label,(.46,-2.324,z-.009),.025,DARK if i<3 else CREAM)
mushroom('coffee table mushroom',1.09,-2.16,.505,.75)
# Continuous pleated leather pouf, rather than separate spherical tufts.
verts=[]; faces=[]; rings=32; segments=96
for j in range(rings+1):
    t=math.pi*j/rings
    for k in range(segments):
        a=math.tau*k/segments
        r=math.sin(t)*(1+.065*math.cos(12*a+1.8*t)*math.sin(t))
        z=.36+.37*math.cos(t)-.11*math.exp(-((t-.20)/.30)**2)
        verts.append((2.36+.78*r*math.cos(a),-2.18+.69*r*math.sin(a),max(.025,z)))
for j in range(rings):
    for k in range(segments):
        a=j*segments+k; b=j*segments+(k+1)%segments
        faces.append((a,b,b+segments,a+segments))
mesh=bpy.data.meshes.new('pleated leather pouf'); mesh.from_pydata(verts,[],faces); mesh.update()
o=bpy.data.objects.new('leather lounge beanbag',mesh); bpy.context.collection.objects.link(o); mesh.materials.append(LEATHER)
for p in mesh.polygons: p.use_smooth=True
# Raise the wall display groups to match the reference's tighter vertical layout.
# Only move roots of imported models, so child transforms are not doubled.
for obj in list(bpy.context.scene.objects):
    name=obj.name
    if name.startswith(('poster brass frame','poster artwork')):
        obj.location.z+=.33; obj.scale.x*=1.10; obj.scale.z*=1.12
    elif name.startswith(('instant photo print','photo artwork')):
        obj.location.z+=.31
    elif name.startswith(('CD changer','CD disc','CD concentric rim','CD spindle','fine grille slot','status indicator','CD player amber light','CD player wall wash')):
        obj.location.z+=.25
    elif name.startswith(('record shelf','record sleeve','album artwork')):
        obj.location.z+=.12
    elif name.startswith(('left floating shelf','shelf LED strip','shelf underlight','camera body','camera lens','shelf mushroom','left shelf trailing pothos','bookshelf speaker','speaker cabinet','speaker driver')) or (name.startswith('shelf book') and obj.location.z>1.5):
        if obj.parent is None: obj.location.z+=.28
    elif name.startswith(('coffee table','Interaction Design','Creative Direction','Design Systems','Portfolio')) and obj.location.z<1.0:
        obj.location.x-=.18; obj.location.y+=.12
# Clear cover over the six-disc bay, with fine perimeter trim.
cover=material('CD cover clear acrylic',(.98,.98,.98),.07)
bs=cover.node_tree.nodes.get('Principled BSDF')
bs.inputs['Transmission Weight'].default_value=.98; bs.inputs['IOR'].default_value=1.46
cube('CD transparent cover',(2.30,.905,2.63),(2.07,.008,.45),cover,.003)
for z in (2.405,2.855):
    cube('CD acrylic edge',(2.30,.905,z),(2.08,.018,.012),STEEL,.003)
for x in (1.26,3.34):
    cube('CD acrylic side edge',(x,.905,2.63),(.012,.018,.45),STEEL,.003)

# Warm, localized practical lighting, subdued ambient fill, cool window contrast.
world=bpy.data.worlds.new('blue hour ambient')
bpy.context.scene.world=world; world.use_nodes=True
world.node_tree.nodes['Background'].inputs['Color'].default_value=(.055,.075,.14,1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value=.18
area('soft warm key',(-.9,-3.5,3.1),(-.4,.6,1.3),(1,.81,.65),145,3.0)
area('cool window fill',(-3.0,-.7,2.35),(-.5,-.4,1.3),(.35,.53,1),65,1.5)
area('right wall warm bounce',(3.4,-.4,2.85),(2.2,1.05,2.1),(1,.72,.48),48,1.7)
area('left underdesk glow',(-2.45,-.70,.70),(-3.1,-.75,.25),(1,.60,.30),12,.7)
# Hero composition: angled camera, lower eye level, close foreground.
bpy.ops.object.camera_add(location=(.72,-5.0,1.62))
camera=bpy.context.object; camera.name='REFERENCE HERO CAMERA'
aim(camera,(.20,.90,1.40)); camera.data.lens=24
camera.data.shift_x=-.055
camera.data.shift_y=-.030
scene=bpy.context.scene; scene.camera=camera
scene.render.engine='CYCLES'; scene.cycles.samples=128; scene.cycles.use_denoising=True
scene.render.resolution_x=1648; scene.render.resolution_y=928; scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.render.filepath=str(OUTPUT/'studio_v4_detail.png')
try:
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
except Exception: pass
scene.view_settings.exposure=-.22
scene.cycles.device='CPU'
try:
    prefs=bpy.context.preferences.addons['cycles'].preferences
    for backend in ('OPTIX','CUDA'):
        try:
            prefs.compute_device_type=backend; prefs.get_devices()
            gpu=[d for d in prefs.devices if d.type==backend]
            if gpu:
                for d in prefs.devices: d.use=d.type==backend
                scene.cycles.device='GPU'; break
        except Exception: pass
except Exception as e: print('GPU selection fallback:',e)
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(OUTPUT/'studio_v4_detail.blend'))
print('Reference pass saved. Press F12 to render.')
if '--render' in sys.argv: bpy.ops.render.render(write_still=True)

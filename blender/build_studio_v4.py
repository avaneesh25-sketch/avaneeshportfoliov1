"""Build the first Blender layout study for Avaneesh's V4 interactive portfolio.

Run in Blender's Scripting workspace (Open > Run Script) or:
    blender --background --python blender/build_studio_v4.py -- --render

Creates a real 3D scene, not an image-plane backdrop. This is a BLOCKOUT / lighting
study; professional assets, textures and screenshot comparison are subsequent passes.
The existing Three.js V3 interaction system is intentionally not touched.
"""
import bpy
import math
import random
import sys
from pathlib import Path
from mathutils import Vector

random.seed(14)
# Blender's Text Editor can supply a synthetic __file__ (including a .blend
# filename as a directory). Use only a real, existing source script path.
def find_script_root():
    candidates = []
    if '__file__' in globals():
        candidates.append(Path(__file__))
    for text in bpy.data.texts:
        if text.filepath and text.name.startswith('build_studio_v4.py'):
            candidates.append(Path(bpy.path.abspath(text.filepath)))
    candidates.append(Path.home() / 'avaneeshportfoliov1' / 'blender' / 'build_studio_v4.py')
    for candidate in candidates:
        if candidate.is_absolute() and candidate.is_file():
            return candidate.resolve().parent
    raise RuntimeError('Cannot locate build_studio_v4.py on disk. Open the script from the cloned portfolio blender folder.')

ROOT = find_script_root()
OUTPUT = ROOT / 'output'
OUTPUT.mkdir(parents=True, exist_ok=True)
RENDER = '--render' in sys.argv

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
for data in bpy.data.materials:
    bpy.data.materials.remove(data)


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

# Scene coordinate convention: X across wall, Y toward back wall, Z vertical.
# Reference image composition: window at far left; L-desk + workstation left;
# CRT centered; wall CD player and records right; chair and coffee table foreground.
cube('dark wood floor', (0, -.35, -.065), (9.8, 8.3, .13), FLOOR)
cube('back plaster wall', (0, 1.45, 2.18), (9.8, .12, 4.36), WALL)
cube('left return wall', (-4.88, -.3, 2.18), (.12, 3.6, 4.36), WALL)
cube('ceiling edge', (0, .9, 4.35), (9.8, 1.2, .08), WALL)

# Night window with blinds and distant illuminated city lights.
cube('window outer frame', (-4.77, -.36, 2.52), (.11, 2.48, 2.98), DARK, .015)
cube('window night glazing', (-4.69, -.36, 2.52), (.04, 2.30, 2.80), NIGHT)
for i in range(19):
    z = 1.18 + i * .145
    cube('horizontal walnut blind %02d' % i, (-4.62, -.36, z), (.08, 2.35, .038), DARK, .006)
for i in range(23):
    y = random.uniform(-1.46, .65)
    z = random.uniform(1.35, 3.38)
    if random.random() < .6:
        cube('distant city window %02d' % i, (-4.665, y, z), (.009, .022, .032), GLOW)

# Continuous walnut desk, with right console and left return forming an L.
cube('long walnut work surface', (-.12, .05, .79), (8.9, 1.22, .075), WALNUT, .02)
cube('left desk return', (-3.48, -1.05, .79), (2.15, 2.20, .075), WALNUT, .02)
for x in [-4.30, -2.55, 1.75, 4.25]:
    cube('metal desk leg', (x, -.43, .38), (.045, .05, .76), DARK, .007)
for x in [2.0, 3.18, 4.1]:
    cube('right storage cabinet', (x, .49, .39), (1.1, .91, .72), WALNUT, .012)
    cube('cabinet drawer seam', (x, -.001, .46), (.95, .014, .004), DARK)
    cube('cabinet drawer pull', (x, -.025, .42), (.16, .023, .012), BRASS, .004)
cube('open underdesk shelving', (.15, .71, .37), (2.18, .5, .72), DARK)
for x in [-.69, -.40, -.11, .18, .47, .76]:
    cube('shelved books', (x, .37, .42), (.19, .19, .45), random.choice([WALNUT, CREAM, BLACK, DARK]), .004)

# Workstation monitor: separately selectable mesh groups.
cube('monitor stand', (-2.62, -.10, 1.04), (.07, .12, .36), STEEL, .012)
cube('monitor stand foot', (-2.62, -.10, .88), (.40, .26, .027), DARK, .015)
cube('main monitor bezel', (-2.57, .02, 1.57), (1.48, .11, .94), BLACK, .034)
cube('main monitor screen', (-2.57, -.045, 1.57), (1.36, .013, .82), SCREEN, .01)
text_obj('My', (-3.16, -.065, 1.77), .17)
text_obj('Portfolio', (-3.16, -.065, 1.57), .17)
text_obj('DESIGN  /  BUILD  /  PLAY', (-3.16, -.066, 1.39), .048)
cyl('monitor metallic disc', (-2.20, -.07, 1.61), .28, .014, STEEL, rotation=(math.pi/2, 0, 0))
cyl('monitor disc label', (-2.20, -.082, 1.61), .10, .015, BLACK, rotation=(math.pi/2, 0, 0))
cube('keyboard', (-2.58, -.77, .85), (1.04, .25, .038), CREAM, .015)
for i in range(15):
    for j in range(4):
        cube('keyboard key', (-3.03 + i*.065, -.86 + j*.055, .876), (.052, .04, .012), BLACK, .002)
uv('mouse', (-1.73, -.83, .87), (.075, .11, .026), CREAM)
cube('tablet', (-3.90, -.98, .87), (.49, .32, .024), BLACK, .014)
cube('tablet screen', (-3.90, -.98, .886), (.45, .28, .008), SCREEN, .009)
cube('desk notebook', (-3.16, -1.77, .86), (.65, .45, .035), CREAM, .006)

# CRT: curved bezel and inset original stylized arcade game graphics.
cube('CRT base', (.15, -.03, .94), (1.10, .80, .14), BLACK, .065)
cube('CRT housing', (.15, .25, 1.49), (1.27, .92, 1.12), BLACK, .115)
cube('CRT glass', (.15, -.229, 1.56), (1.03, .019, .79), BLUE, .075)
cube('arcade track', (.15, -.245, 1.33), (.94, .012, .21), GREEN, .015)
for i in range(6):
    cube('arcade lane marker', (-.26 + i*.16, -.256, 1.34), (.065, .01, .023), CREAM)
uv('original red arcade character', (.14, -.275, 1.42), (.085, .03, .14), RED)
text_obj('1ST', (-.29, -.25, 1.84), .105, GLOW)
text_obj('LAP 1/3', (.28, -.25, 1.84), .055, CREAM)
text_obj('RETRO ARCADE', (-.30, -.257, 1.13), .045)
for i in range(5):
    cyl('CRT front button', (.35 + i*.09, -.24, .99), .014, .018, BRASS, rotation=(math.pi/2, 0, 0))

# Six-disc wall-mounted player with independently selectable meshes.
cube('wall-mounted CD changer chassis', (2.85, 1.29, 2.81), (2.63, .22, .86), STEEL, .055)
cube('CD player lower dark grille', (2.85, 1.11, 2.57), (2.57, .16, .31), DARK, .028)
for i in range(6):
    x = 1.77 + i*.43
    cyl('removable CD disc %d' % (i+1), (x, 1.12, 2.96), .19, .012, random.choice([STEEL, BLACK, BRASS]), rotation=(math.pi/2, 0, 0))
    cyl('CD spindle %d' % (i+1), (x, 1.10, 2.96), .043, .018, BLACK, rotation=(math.pi/2, 0, 0))
cube('CD player underlight', (2.85, 1.06, 2.36), (1.55, .08, .025), GLOW, .009)

# Wall posters and shelf objects.
for x, w, h, z, title in [(-1.13,.83,1.35,2.75,'DESIGN'),(-.17,.77,1.38,2.78,'MUSIC'),(.69,.64,1.37,2.79,'SOUND')]:
    cube('framed poster '+title, (x, 1.32, z), (w, .065, h), BRASS, .009)
    cube('poster inset '+title, (x, 1.28, z), (w-.035, .012, h-.04), BLACK)
    text_obj(title, (x-w/2+.09, 1.265, z-h/2+.16), .08)
for x in [-.78,-.44,-.11,.22]:
    cube('small framed photograph', (x, 1.30, 1.84), (.26, .048, .35), BRASS, .005)
    cube('photo inset', (x, 1.266, 1.84), (.23, .012, .31), CREAM)
cube('floating CD shelf', (2.85, .95, 1.86), (2.85, .43, .075), CREAM, .014)
for i in range(7):
    cube('vinyl sleeve %d' % i, (1.65+i*.39, 1.23, 2.06), (.31, .025, .36), random.choice([DARK, BLACK, BRASS, WALNUT, CREAM]), .004)

# Left shelf, books, speaker, and wall lamp.
cube('left wall shelf', (-3.06, 1.06, 2.66), (2.78, .45, .07), WALNUT, .018)
for i in range(12):
    cube('left shelf book', (-4.20+i*.13, .99, 2.90), (.085, .22, random.uniform(.25,.44)), random.choice([BLACK, CREAM, WALNUT]), .002)
cube('left bookshelf speaker', (-1.91, 1.02, 2.92), (.43, .38, .65), BLACK, .026)
cyl('speaker cone', (-1.91, .818, 2.84), .14, .018, DARK, rotation=(math.pi/2,0,0))
cyl('speaker tweeter', (-1.91, .816, 3.11), .057, .017, BRASS, rotation=(math.pi/2,0,0))

# Warm desk lamps and practical light sources.
cyl('left lamp base', (-4.02, -1.53, .87), .15, .025, DARK)
cyl('left lamp stem', (-4.02, -1.53, 1.12), .018, .49, STEEL)
uv('left lamp shade', (-4.02, -1.53, 1.36), (.25, .25, .10), BLACK)
point_light('left desk lamp warm glow', (-4.02,-1.55,1.27), (1.0,.57,.25), 90, .48)
cyl('right accent lamp base', (3.68, -.15, .85), .16, .04, BRASS)
cyl('right accent lamp stem', (3.68, -.15, 1.04), .015, .36, BRASS)
uv('right accent glass globe', (3.68, -.15, 1.25), (.17,.17,.20), GLOW)
point_light('right desk lamp glow', (3.68,-.14,1.33), (1.0,.51,.21), 65, .55)

# Plant with separate 3D leaves (placeholder for botanical asset).
LEAF = material('dark glossy leaves', (.08,.18,.072), .42)
POT = material('warm ceramic plant pot', (.27,.22,.19), .82)
def plant(name, base, height, spread, count=22):
    cyl(name+' pot', base, .19, .33, POT)
    for i in range(count):
        angle = 2*math.pi*i/count + random.uniform(-.2,.2)
        radius = spread*random.uniform(.30,1)
        z = base[2] + random.uniform(.26,height)
        uv(name+' leaf %d'%i,(base[0]+math.cos(angle)*radius,base[1]+math.sin(angle)*radius,z),(.13,.065,.035),LEAF)
plant('right trailing pothos',(4.12,.13,1.04),1.10,.38)
plant('left monstera',(-4.37,-2.56,.19),1.35,.45,27)

# Ergonomic chair: blockout only; replace with existing chair-executive.glb later.
MESH = material('chair mesh textile', (.25,.24,.21), .9)
cyl('chair rolling base', (-2.06,-1.83,.21), .34, .07, DARK)
cyl('chair gas cylinder', (-2.06,-1.83,.45), .04, .47, STEEL)
seat = cube('chair seat',(-2.06,-1.83,.67),(.75,.69,.13),MESH,.09)
back = cube('chair mesh back',(-2.06,-1.51,1.20),(.73,.13,1.06),MESH,.12)
back.rotation_euler[0] = -.10
for x in [-2.44,-1.68]:
    cube('chair armrest',(x,-1.84,.86),(.11,.49,.065),DARK,.025)

# Foreground coffee table and rug, to hold reference composition.
cube('woven area rug',(-.12,-2.25,.025),(5.25,2.45,.025),RUG,.015)
cyl('glass table brass ring',(.77,-2.35,.44),.84,.025,BRASS,64)
cyl('glass table top',(.77,-2.35,.465),.81,.018,GLASS,64)
for x in [.23,1.30]:
    cyl('coffee table leg',(x,-2.35,.23),.018,.43,BRASS)
for i in range(3):
    cube('portfolio coffee-table book',(.58,-2.31,.50+i*.035),(.50,.33,.036),random.choice([BLACK,CREAM,WALNUT]),.005)

# Bean bag sofa is only a massing placeholder.
LEATHER = material('dark brown leather',(.12,.075,.055),.58)
uv('right foreground leather lounge',(3.86,-2.65,.47),(1.18,.92,.47),LEATHER)

# World and photographic lighting.
world = bpy.data.worlds.new('dark blue nighttime ambient')
bpy.context.scene.world = world
world.use_nodes = True
world.node_tree.nodes['Background'].inputs['Color'].default_value = (.065,.08,.11,1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value = .30
key = point_light('large softbox camera left',(-3.0,-4.8,3.6),(1,.69,.45),380,4.2)
aim(key,(-.5,0,1.6))
fill = point_light('soft studio fill camera right',(4.4,-3.1,3.4),(.65,.72,1),115,3.0)
aim(fill,(1.0,0,1.6))
backlight = point_light('warm shelf bounce',(-3.0,.6,3.0),(1,.44,.19),120,1.3)
aim(backlight,(-2.6,-.3,1.5))

# Hero camera framing: reference uses an eye-level wide interior composition.
bpy.ops.object.camera_add(location=(0,-7.95,2.25))
camera = bpy.context.object
camera.name = 'HERO_CAMERA — 16:9 reference framing'
aim(camera,(0,-.05,1.80))
camera.data.type = 'PERSP'
camera.data.lens = 27
bpy.context.scene.camera = camera

scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 48 if RENDER else 24
scene.cycles.use_denoising = True
scene.render.resolution_x = 1648
scene.render.resolution_y = 928
scene.render.resolution_percentage = 100 if RENDER else 70
scene.render.image_settings.file_format = 'PNG'
scene.render.filepath = str(OUTPUT / ('studio_v4_render.png' if RENDER else 'studio_v4_preview.png'))
try:
    scene.view_settings.view_transform = 'AgX'
except Exception:
    pass
scene.render.film_transparent = False
scene.camera.data.dof.use_dof = False

# Prefer OptiX on an RTX card, but don't fail if not configured.
try:
    prefs = bpy.context.preferences.addons['cycles'].preferences
    prefs.get_devices()
    if any(d.type == 'OPTIX' for d in prefs.devices):
        prefs.compute_device_type = 'OPTIX'
        for d in prefs.devices:
            d.use = d.type == 'OPTIX'
        scene.cycles.device = 'GPU'
except Exception as ex:
    print('OptiX not enabled; CPU fallback:', ex)

bpy.ops.wm.save_as_mainfile(filepath=str(OUTPUT / 'studio_v4_layout.blend'))
print('V4 room scene saved:', OUTPUT / 'studio_v4_layout.blend')
if RENDER:
    bpy.ops.render.render(write_still=True)
    print('V4 reference-layout render saved:', scene.render.filepath)

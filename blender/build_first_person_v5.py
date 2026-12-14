"""V5 first-person walking proof of concept, non-destructive.
Open studio_v4_asset_upgrade.blend before running.
Procedural articulated proxy hands; not a photorealistic skinned hand rig.
"""
import bpy
import math
from pathlib import Path
from mathutils import Vector

if not bpy.data.filepath or Path(bpy.data.filepath).name != 'studio_v4_asset_upgrade.blend':
    raise RuntimeError('Open blender/output/studio_v4_asset_upgrade.blend first.')
source = Path(bpy.data.filepath).resolve()
destination = source.parent / 'studio_v5_first_person.blend'
if destination.exists():
    raise RuntimeError('V5 already exists. Rename that file before rebuilding.')
scene = bpy.context.scene
original = scene.camera
if original is None:
    raise RuntimeError('Room camera not found.')
collection = bpy.data.collections.new('V5 FIRST PERSON PROTOTYPE')
scene.collection.children.link(collection)

def put(obj, parent=None):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    collection.objects.link(obj)
    if parent:
        obj.parent = parent
    return obj

def material(name, color, roughness):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color, 1)
    m.use_nodes = True
    p = m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value = (*color, 1)
    p.inputs['Roughness'].default_value = roughness
    return m

skin = material('V5 warm skin proxy', (.40,.21,.135), .49)
skin.node_tree.nodes.get('Principled BSDF').inputs['Subsurface Weight'].default_value = .07
sleeve = material('V5 charcoal cotton sleeve', (.028,.033,.041), .86)
cuff = material('V5 ribbed dark cuff', (.017,.020,.025), .9)
nail = material('V5 muted fingernail', (.46,.28,.22), .48)

def empty(name, parent, loc):
    o = bpy.data.objects.new(name, None)
    collection.objects.link(o)
    o.parent = parent
    o.location = loc
    return o

def ellipsoid(name, center, radii, mat, parent, direction=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16)
    o = put(bpy.context.object, parent)
    o.name = name
    o.location = center
    o.scale = radii
    if direction is not None:
        o.rotation_euler = Vector(direction).to_track_quat('Z','Y').to_euler()
    o.data.materials.append(mat)
    for p in o.data.polygons:
        p.use_smooth = True
    return o

def segment(name, a, b, r1, r2, mat, parent):
    a,b = Vector(a),Vector(b)
    d = b-a
    bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=r1, radius2=r2, depth=d.length)
    o = put(bpy.context.object, parent)
    o.name = name
    o.location = (a+b)/2
    o.rotation_euler = d.to_track_quat('Z','Y').to_euler()
    o.data.materials.append(mat)
    bevel = o.modifiers.new('Soft edges', 'BEVEL')
    bevel.width = min(r1,r2)*.22
    bevel.segments = 3
    for p in o.data.polygons:
        p.use_smooth = True
    return o

# Independent camera: retain the original hero camera and composition.
camera = original.copy()
camera.data = original.data.copy()
camera.name = 'V5 WALKING CAMERA'
collection.objects.link(camera)
camera.parent = None
camera.matrix_world = original.matrix_world.copy()
camera.data.shift_x = 0
camera.data.shift_y = 0
camera.data.clip_start = .025
scene.camera = camera
base_location = camera.location.copy()
base_rotation = camera.rotation_euler.copy()
forward = camera.rotation_euler.to_matrix() @ Vector((0,0,-1))
forward.z = 0
forward.normalize()
right = camera.rotation_euler.to_matrix() @ Vector((1,0,0))
right.z = 0
right.normalize()

def arm(side):
    label = 'Right' if side > 0 else 'Left'
    # Camera local coordinates: X right, Y up, -Z forward.
    pivot = empty(label+' arm swing pivot', camera, (side*.36,-.43,-.12))
    elbow = Vector((-side*.035,.055,-.19))
    wrist = Vector((-side*.125,.245,-.49))
    direction = (wrist-elbow).normalized()
    cuff_start = wrist-direction*.075
    segment(label+' upper sleeve', (0,0,0), elbow, .078,.064,sleeve,pivot)
    ellipsoid(label+' sleeve elbow', elbow, (.064,.064,.064),sleeve,pivot)
    segment(label+' forearm sleeve', elbow,cuff_start,.064,.040,sleeve,pivot)
    segment(label+' sleeve cuff', cuff_start,wrist-direction*.015,.041,.035,cuff,pivot)
    hand = empty(label+' wrist pivot', pivot, wrist)
    # A relaxed hand pointing forward, palm roughly horizontal.
    segment(label+' wrist', (0,0,.018),(0,.008,-.033),.029,.032,skin,hand)
    ellipsoid(label+' palm', (0,.013,-.064),(.041,.023,.066),skin,hand)
    # Four separately articulated, gently curled fingers.
    for i,(x,length) in enumerate(zip([-.028,-.009,.010,.029],[.072,.083,.078,.060])):
        x *= side
        finger = empty(label+' finger '+str(i+1),hand,(x,.012,-.108))
        radius = [.010,.0105,.010,.0085][i]
        a=Vector((0,0,0)); b=Vector((0,-.004,-length*.48))
        c=Vector((0,-.015,-length*.80)); d=Vector((0,-.029,-length))
        for j,(p,q) in enumerate(((a,b),(b,c),(c,d))):
            segment(label+' phalanx '+str(i)+'-'+str(j),p,q,radius*(1-j*.09),radius*(.94-j*.09),skin,finger)
            ellipsoid(label+' finger joint '+str(i)+'-'+str(j),q,(radius*.86,)*3,skin,finger)
        ellipsoid(label+' nail '+str(i),d+Vector((0,.007,.004)),(radius*.66,.003,.010),nail,finger)
    thumb = empty(label+' thumb pivot',hand,(-side*.033,.003,-.035))
    b=Vector((-side*.025,-.004,-.025))
    c=Vector((-side*.035,-.017,-.053))
    segment(label+' thumb base',(0,0,0),b,.015,.012,skin,thumb)
    segment(label+' thumb tip',b,c,.012,.010,skin,thumb)
    ellipsoid(label+' thumb tip round',c,(.010,.010,.010),skin,thumb)
    return pivot, hand

left, left_hand = arm(-1)
right_arm, right_hand = arm(1)
scene.render.fps = 30
scene.frame_start = 1
scene.frame_end = 120

# Four-second preview: gentle acceleration, six steps, gentle stop.
for frame in range(1,121):
    t=(frame-1)/119
    travel=t*t*(3-2*t)
    envelope=min(1,t/.13,(1-t)/.13)
    phase=math.tau*3*t
    swing=math.sin(phase)*envelope
    bob=(1-math.cos(phase*2))*.009*envelope
    camera.location=base_location+forward*(.85*travel)+right*(.012*swing)+Vector((0,0,bob))
    camera.rotation_euler=base_rotation
    camera.rotation_euler.rotate_axis('Z', .004*swing)
    camera.keyframe_insert(data_path='location',frame=frame)
    camera.keyframe_insert(data_path='rotation_euler',frame=frame)
    for pivot,hand,sign in ((left,left_hand,-1),(right_arm,right_hand,1)):
        pivot.rotation_euler=(sign*.16*swing, sign*.025*envelope, 0)
        hand.rotation_euler=(.035*sign*swing,0,0)
        pivot.keyframe_insert(data_path='rotation_euler',frame=frame)
        hand.keyframe_insert(data_path='rotation_euler',frame=frame)

scene.frame_set(30)
scene.render.filepath = str(source.parent/'studio_v5_first_person.png')
# Set viewport camera view for convenient preview.
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            area.spaces.active.region_3d.view_perspective='CAMERA'
bpy.ops.wm.save_as_mainfile(filepath=str(destination))
print('V5 walking prototype saved:', destination)
print('Switch to Layout, Numpad 0 for camera view, Space to play. F12 renders one frame.')

"""V10: install downloaded props in the V9 room; retain Mixamo Gaming action.
No source .blend or downloaded asset is overwritten. All placements are previews.
Run from studio_v9_workstation.blend (or V8 for a props-only preview).
"""
import bpy, math
from pathlib import Path
from mathutils import Vector

source=Path(bpy.data.filepath).resolve()
if source.name not in ('studio_v9_workstation.blend','studio_v8_full_body.blend'):
    raise RuntimeError('Open studio_v9_workstation.blend (preferred) or studio_v8_full_body.blend.')
dest=source.parent/('studio_v10_assets.blend' if source.name.startswith('studio_v9') else 'studio_v10_assets_from_v8.blend')
if dest.exists():
    raise RuntimeError('Output exists: '+str(dest))
scene=bpy.context.scene
project=source.parents[2]
folders=[project/'assets'/'models',project/'assets'/'animations',Path.home()/'Downloads']
def locate(*names):
    for folder in folders:
        for name in names:
            p=folder/name
            if p.is_file(): return p
    raise FileNotFoundError('Missing '+names[0]+'; put it in Downloads or assets/models.')
paths={
    'keyboard':locate('keyboard.glb','keyboard (1).glb'),
    'monitor':locate('curved_gaming_monitor.glb'),
    'tv':locate('crt_tv.glb'),
    'controller':locate('ps4_controller.glb','ps4_controller(1).glb','ps4_controller (1).glb'),
    'headphones':locate('steampunk_headphones.glb'),
    'mug':locate('game_ready_-_used_coffee_mug.glb'),
    'mouse':locate('mouse.glb'),
    'gaming':locate('Gaming.fbx','Gaming(1).fbx','Gaming (1).fbx'),
}
originals=list(scene.objects)
for name in ('keyboard body','portfolio monitor screen','CRT game display','V8 player movement root'):
    if not bpy.data.objects.get(name):
        raise RuntimeError('Missing expected room object: '+name)
collection=bpy.data.collections.new('V10 DOWNLOADED PROPS')
scene.collection.children.link(collection)
preview_frame=scene.frame_current

def update():
    bpy.context.view_layer.update()
def bounds(objects):
    update()
    dg=bpy.context.evaluated_depsgraph_get()
    pts=[]
    for o in objects:
        if o.type=='MESH':
            ev=o.evaluated_get(dg)
            pts.extend(ev.matrix_world@Vector(v) for v in ev.bound_box)
    if not pts: raise RuntimeError('No mesh bounds.')
    lo=Vector(tuple(min(v[i] for v in pts) for i in range(3)))
    hi=Vector(tuple(max(v[i] for v in pts) for i in range(3)))
    return lo,hi

def import_prop(key,label,xy,z,size,axis=0,rotation=(0,0,0),animated=False):
    before=set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(paths[key]))
    objs=list(set(bpy.data.objects)-before)
    meshes=[o for o in objs if o.type=='MESH']
    if not meshes: raise RuntimeError('No mesh: '+label)
    root=bpy.data.objects.new('V10 '+label,None)
    collection.objects.link(root)
    update()
    for o in objs:
        if o.parent not in objs:
            world=o.matrix_world.copy()
            o.parent=root
            o.matrix_world=world
        for c in list(o.users_collection):
            c.objects.unlink(o)
        collection.objects.link(o)
        if o.type in ('LIGHT','CAMERA'):
            o.hide_render=True
            o.hide_viewport=True
    if animated:
        idle_found=False
        for o in objs:
            ad=o.animation_data
            if not ad: continue
            for track in ad.nla_tracks:
                idle=any('idol' in (s.action.name if s.action else s.name).lower() or 'idle' in (s.action.name if s.action else s.name).lower() for s in track.strips)
                track.mute=not idle
                if idle:
                    idle_found=True
                    ad.action=None
                    for s in track.strips:
                        length=max(1,s.frame_end-s.frame_start)
                        s.frame_start=scene.frame_start
                        s.repeat=max(1,math.ceil((scene.frame_end-scene.frame_start+1)/length))
                        if s.action: s.action.use_fake_user=True
        if not idle_found:
            print('WARNING: mouse idle track not identified; inspect imported actions.')
        scene.frame_set(scene.frame_start)
    root.rotation_euler=rotation
    lo,hi=bounds(meshes)
    span=max((hi-lo).x,(hi-lo).y) if axis=='horizontal' else (hi-lo)[axis]
    if span<1e-7: raise RuntimeError('Invalid size: '+label)
    root.scale=(size/span,)*3
    lo,hi=bounds(meshes)
    root.location+=Vector((xy[0]-(lo.x+hi.x)/2,xy[1]-(lo.y+hi.y)/2,z-lo.z))
    lo,hi=bounds(meshes)
    print(label,'dimensions:',tuple(round(v,3) for v in hi-lo))
    return root,meshes

def hide(*prefixes):
    for o in originals:
        if any(o.name.startswith(p) for p in prefixes):
            o.hide_render=True
            o.hide_viewport=True

def screen_material(meshes,material_prefix,old_screen,label):
    # Use the original room artwork on the actual curved screen mesh.
    old=bpy.data.objects[old_screen]
    if not old.data.materials: raise RuntimeError('Missing screen material: '+old_screen)
    material=old.data.materials[0]
    candidates=[]
    for o in meshes:
        ids=[i for i,m in enumerate(o.data.materials) if m and m.name.startswith(material_prefix)]
        if ids:
            candidates.append((o,ids))
    if not candidates:
        raise RuntimeError('Screen surface not identified: '+label)
    update()
    pts=[o.matrix_world@o.data.vertices[i].co for o,ids in candidates for p in o.data.polygons if p.material_index in ids for i in p.vertices]
    if not pts: raise RuntimeError('Screen has no faces: '+label)
    xmin,xmax=min(v.x for v in pts),max(v.x for v in pts)
    zmin,zmax=min(v.z for v in pts),max(v.z for v in pts)
    for o,ids in candidates:
        if o.data.users>1: o.data=o.data.copy()
        uv=o.data.uv_layers.active or o.data.uv_layers.new(name='V10 screen UV')
        for p in o.data.polygons:
            if p.material_index in ids:
                for li in p.loop_indices:
                    v=o.matrix_world@o.data.vertices[o.data.loops[li].vertex_index].co
                    uv.data[li].uv=((v.x-xmin)/max(.0001,xmax-xmin),(v.z-zmin)/max(.0001,zmax-zmin))
        for i in ids: o.data.materials[i]=material
        o.name='V10 '+label+' interactive screen'
    print('Screen material assigned:',label)

keyboard=bpy.data.objects['keyboard body']
kp=keyboard.matrix_world.translation.copy()
import_prop('keyboard','Mechanical keyboard',(kp.x,kp.y),.837,.55)
hide('keyboard body','mechanical key')
monitor,mm=import_prop('monitor','Curved monitor',(-2.05,.43),.832,1.18,rotation=(0,0,-math.atan2(.69,.724)))
screen_material(mm,'Material.001','portfolio monitor screen','monitor')
hide('monitor stand foot','monitor stand upright','monitor body','portfolio monitor screen','monitor light bar')
tv,tm=import_prop('tv','CRT television',(.03,.62),.832,1.02,rotation=(0,0,math.pi))
screen_material(tm,'TVScreen','CRT game display','CRT')
hide('CRT chassis','CRT front bezel','CRT game display','CRT control strip','CRT control','CRT side ventilation')
import_prop('controller','PS4 controller',(.93,.20),.832,.18,rotation=(-math.pi/2,0,0))
hide('game controller','controller button')
import_prop('headphones','Steampunk headphones',(2.15,.35),.832,.42,axis=2)
hide('headphone stand base','headphone stand stem','headphone arch','headphone ear cup','headphone cushion')
import_prop('mug','Coffee mug',(-1.27,.37),.832,.11,axis=2)
mouse,mouse_meshes=import_prop('mouse','Wireless mouse rat',(-1.53,.25),.832,.26,axis='horizontal',animated=True)
hide('wireless mouse')
# Keep Gaming as a reusable character action; do not disturb the V9 typing NLA.
root=bpy.data.objects['V8 player movement root']
rigs=[o for o in root.children_recursive if o.type=='ARMATURE']
if len(rigs)!=1: raise RuntimeError('Expected one player rig.')
rig=rigs[0]
before=set(bpy.data.objects)
bpy.ops.import_scene.fbx(filepath=str(paths['gaming']),use_anim=True,automatic_bone_orientation=False)
objs=list(set(bpy.data.objects)-before)
arms=[o for o in objs if o.type=='ARMATURE']
if len(arms)!=1: raise RuntimeError('Expected one Gaming armature.')
a=arms[0]
if set(a.data.bones.keys())!=set(rig.data.bones.keys()):
    raise RuntimeError('Gaming skeleton does not match X Bot.')
if not a.animation_data or not a.animation_data.action:
    raise RuntimeError('Gaming FBX has no action.')
action=a.animation_data.action
action.name='V10 Seated Gaming | Mixamo'
action.use_fake_user=True
print('Gaming action retained:',tuple(action.frame_range))
for o in objs: bpy.data.objects.remove(o,do_unlink=True)
scene.frame_set(preview_frame)
bpy.ops.file.pack_all()
scene.render.filepath=str(source.parent/'studio_v10_assets.png')
bpy.ops.wm.save_as_mainfile(filepath=str(dest))
print('V10 ASSETS SAVED:',dest)
print('Inspect hero camera and typing view. Check rat scale/orientation, screen mapping and prop contact.')
print('Gaming action is retained, not yet connected to the chair/controller.')

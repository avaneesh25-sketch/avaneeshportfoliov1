"""V10.3: remove right pothos trailing foliage from the preview.
Keep pot, soil, upright branches and leaves. Preserve earlier scenes.
"""
import bpy
from pathlib import Path

source=Path(bpy.data.filepath).resolve()
if source.name not in ('studio_v10_1_prop_fix.blend','studio_v10_2_plant_fix.blend'):
    raise RuntimeError('Open V10.1 or V10.2 first.')
dest=source.parent/'studio_v10_3_trimmed.blend'
if dest.exists():
    raise RuntimeError('V10.3 already exists. Open that file instead.')
scene=bpy.context.scene
prefix='right trailing pothos'
trim=[o for o in scene.objects if o.name.startswith((prefix+' trailing vine',prefix+' trailing leaf'))]
if not trim:
    raise RuntimeError('No matching right-side trailing foliage found.')
# Hide rather than delete, so the trim remains reversible.
for o in trim:
    o.hide_render=True
    o.hide_viewport=True
    o.hide_set(True)
bpy.context.view_layer.update()
scene.render.filepath=str(source.parent/'studio_v10_3_trimmed.png')
bpy.ops.wm.save_as_mainfile(filepath=str(dest))
print('V10.3 TRIM SAVED:',dest)
print('Hidden trailing foliage objects:',len(trim))
print('Right pot and upright foliage retained. Other room objects unchanged.')

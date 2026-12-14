# Portfolio V4 — Blender-first studio

This is **Milestone 1: composition and lighting blockout**, based on the user's cozy nighttime creative-studio reference image. It creates actual editable 3D meshes and lights, not a flat backdrop. It is **not** a final photorealistic model, nor has it been tested by running Blender in the author's environment.

## Run it on Windows

1. In Git Bash, clone the existing repo and switch to the isolated branch:
   ```bash
   cd ~/Desktop
   git clone https://github.com/avaneesh25-sketch/avaneeshportfoliov1.git
   cd avaneeshportfoliov1
   git switch portfolio-v4-blender
   ```
   If the repository is already cloned, do not clone again: open that folder and use `git fetch origin` then `git switch portfolio-v4-blender`.
2. Copy `build_studio_v4.py` into a `blender` subfolder of that repository.
3. Open Blender > **Scripting** workspace > **Open** > select `blender/build_studio_v4.py` > **Run Script**.
4. The script saves `blender/output/studio_v4_layout.blend`. Press **F12** to render a preview, then use **Image > Save As** to save the render. Rendering may take several minutes on an RTX 3060 Laptop GPU.
5. Send the rendered image back for composition and lighting feedback before detailed asset replacement.

Optional, if `blender` is available on your command line:

```bash
blender --background --python blender/build_studio_v4.py -- --render
```

This generates `blender/output/studio_v4_render.png` and a `.blend` file. The script attempts OptiX but falls back if unavailable. Blender's **Edit > Preferences > System > Cycles Render Devices** should have OptiX selected for best GPU performance.

## What is in this blockout

- Actual room geometry, warm wall, walnut L-desk, cabinetry, night window and blinds
- Monitor, CRT, wall-mounted six-disc player, frames, shelves, books and lamps
- Chair, rug, plants, record shelf and foreground coffee table
- Warm practical lights, camera, procedural materials and editable objects

## Known limitations / next passes

- Procedural placeholders are **not** substitutes for professional chair, CRT, music-player, keyboard, plants, and other GLBs.
- Current V3 repository already has local candidate GLBs in `assets/models/`. Inspect their licenses in `assets/models/ASSET-SOURCES.md` before reuse.
- Final PBR texture maps, baked lighting, animation, optimization, exact screenshot match and Three.js integration are **not** implemented yet.
- Do not merge this branch into `main` or overwrite `portfolio-v3` until the scene has been rendered, reviewed and integrated.
- Keep `blender/output/` out of version control while iterating (large `.blend` and PNG files).

## Target

Reference composition: 16:9, walnut workstation on the left, CRT at center, wall-mounted six-disc player on the right, warm nighttime lighting, cozy shelves/plants, foreground chair/table, and retained V3 walking/sitting navigation after integration.

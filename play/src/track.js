import * as T from "../../work/src/components/three.module.min.js";

/**
 * STUDIO CIRCUIT — RETRO 16-BIT / MK64 MARIO KART EDITION
 * - Classic pixelated NearestFilter textures: Red/White Mario Kart curbs, bright asphalt,
 *   Mode-7 emerald checkered turf, chunky blocky white clouds, rainbow speed zippers,
 *   colorful racing grandstands & bunting banners!
 * - Floating 3D Mini SPILL Coffee Cups (wrapped in the REAL spill-logo.png) for instant boost!
 * - 4 Avaneesh World Landmarks (Yokogawa Towers, Giant Original Blender SPILL Mug,
 *   Dobby Cyan AI Tunnel, Masters' Union Arches)
 */

export const ROAD_HALF_WIDTH = 12.5;
export const WALL_HALF_WIDTH = 18.5;

export const SECTORS = [
  { start: 0.0, end: 0.24, code: "SECTOR 01", name: "YOKOGAWA STRAIGHT" },
  { start: 0.24, end: 0.50, code: "SECTOR 02", name: "SPILL ESPRESSO PIT" },
  { start: 0.50, end: 0.76, code: "SECTOR 03", name: "DOBBY AI TUNNEL" },
  { start: 0.76, end: 1.0, code: "SECTOR 04", name: "MASTERS’ UNION CHICANE" }
];

function makePixelTex(canvas, repeatX = 1, repeatY = 1) {
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.magFilter = T.NearestFilter;
  tex.minFilter = T.NearestMipmapLinearFilter;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = T.RepeatWrapping;
    tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  return tex;
}

function createRetroRoadTexture() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");

  // Classic SNES/N64 Mario Kart crisp slate-gray tarmac
  ctx.fillStyle = "#525866";
  ctx.fillRect(0, 0, 128, 128);

  // Subtle retro pixel asphalt dither
  for (let y = 0; y < 128; y += 4) {
    for (let x = 14; x < 114; x += 4) {
      if ((x + y) % 8 === 0) {
        ctx.fillStyle = "rgba(255,255,255,0.06)";
        ctx.fillRect(x, y, 2, 2);
      } else if ((x * 3 + y) % 12 === 0) {
        ctx.fillStyle = "rgba(0,0,0,0.12)";
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }

  // Iconic Mario Kart RED & WHITE alternating checkered rumble curbs!
  const curbW = 12;
  const blocks = 4;
  const bh = 128 / blocks;
  for (let i = 0; i < blocks; i++) {
    ctx.fillStyle = i % 2 === 0 ? "#e63228" : "#ffffff";
    ctx.fillRect(0, i * bh, curbW, bh);
    ctx.fillRect(128 - curbW, i * bh, curbW, bh);
  }

  // Crisp bright white lane border lines
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(curbW + 2, 0, 2, 128);
  ctx.fillRect(128 - curbW - 4, 0, 2, 128);

  // Classic Mario Kart bright yellow dashed center stripes
  ctx.fillStyle = "#ffd93d";
  ctx.fillRect(62, 12, 4, 38);
  ctx.fillRect(62, 76, 4, 38);

  const tex = makePixelTex(c);
  tex.wrapS = T.ClampToEdgeWrapping;
  tex.wrapT = T.RepeatWrapping;
  return tex;
}

function createMode7GrassTexture() {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d");
  // Iconic Mario Kart checkered emerald & bright lime grass!
  ctx.fillStyle = "#3eb449";
  ctx.fillRect(0, 0, 64, 64);
  ctx.fillStyle = "#2f993a";
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillRect(32, 32, 32, 32);
  // Tiny retro grass tufts
  ctx.fillStyle = "#5ed662";
  ctx.fillRect(6, 10, 4, 2);
  ctx.fillRect(42, 18, 4, 2);
  ctx.fillRect(18, 48, 4, 2);
  ctx.fillRect(50, 52, 4, 2);
  return makePixelTex(c, 96, 96);
}

function createCheckeredTexture() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 32;
  const ctx = c.getContext("2d");
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 16; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? "#ffffff" : "#15161a";
      ctx.fillRect(x * 8, y * 8, 8, 8);
    }
  }
  return makePixelTex(c);
}

function createBoostPadTexture() {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 128;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#182034";
  ctx.fillRect(0, 0, 64, 128);
  const colors = ["#ff3b3b", "#ff9f1c", "#ffd93d", "#2ec4b6", "#3a86ff", "#c084fc"];
  for (let i = 0; i < 6; i++) {
    const y = 12 + i * 20;
    ctx.strokeStyle = colors[i % colors.length];
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(8, y + 12);
    ctx.lineTo(32, y);
    ctx.lineTo(56, y + 12);
    ctx.stroke();
  }
  ctx.strokeStyle = "#ffd93d";
  ctx.lineWidth = 3;
  ctx.strokeRect(2, 2, 60, 124);
  const tex = makePixelTex(c);
  tex.wrapT = T.RepeatWrapping;
  return tex;
}

function createItemBoxTexture() {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d");
  const grad = ctx.createLinearGradient(0, 0, 64, 64);
  grad.addColorStop(0, "#ff4d6d");
  grad.addColorStop(0.25, "#ffd93d");
  grad.addColorStop(0.5, "#34d399");
  grad.addColorStop(0.75, "#38bdf8");
  grad.addColorStop(1, "#a855f7");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 4;
  ctx.strokeRect(3, 3, 58, 58);
  ctx.fillStyle = "#14161f";
  ctx.font = "900 40px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("?", 34, 36);
  ctx.fillStyle = "#ffffff";
  ctx.fillText("?", 32, 34);
  return makePixelTex(c);
}

function createSignTexture(title, sub, accent = "#ffd93d", bg = "#162038") {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext("2d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 10;
  ctx.strokeRect(6, 6, 500, 148);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  ctx.strokeRect(16, 16, 480, 128);
  ctx.fillStyle = accent;
  ctx.font = "700 22px monospace";
  ctx.textAlign = "center";
  ctx.fillText(sub, 256, 54);
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 42px Inter, sans-serif";
  ctx.fillText(title, 256, 114);
  return makePixelTex(c);
}

/**
 * Builds a chunky, unmistakable 3D MINI SPILL COFFEE CUP Boost Pickup
 * wrapped with Avaneesh's real `spill-logo.png` artwork + golden halo + rising steam!
 */
function createMiniSpillCupMesh(logoTex) {
  const grp = new T.Group();

  // Glossy black ceramic mini mug body
  const ceramicMat = new T.MeshStandardMaterial({ color: 0x111215, roughness: 0.2, metalness: 0.25 });
  const body = new T.Mesh(new T.CylinderGeometry(1.05, 0.92, 1.85, 16), ceramicMat);
  grp.add(body);

  // Curved front & back SPILL logo wrap plates so the SPILL logo is always bold & readable!
  const labelMat = new T.MeshBasicMaterial({ map: logoTex, transparent: true, side: T.DoubleSide });
  const labelArc1 = new T.Mesh(new T.CylinderGeometry(1.08, 0.96, 1.15, 16, 1, true, -0.95, 1.9), labelMat);
  const labelArc2 = labelArc1.clone();
  labelArc2.rotation.y = Math.PI;
  grp.add(labelArc1, labelArc2);

  // Rich coffee surface inside rim
  const coffee = new T.Mesh(
    new T.CircleGeometry(0.95, 14),
    new T.MeshBasicMaterial({ color: 0x6b3a19 })
  );
  coffee.rotation.x = -Math.PI / 2;
  coffee.position.y = 0.94;
  grp.add(coffee);

  // Ceramic handle
  const handle = new T.Mesh(new T.TorusGeometry(0.52, 0.14, 8, 14, Math.PI), ceramicMat);
  handle.rotation.z = -Math.PI / 2;
  handle.position.set(1.02, 0, 0);
  grp.add(handle);

  // Glowing golden boost halo ring beneath the cup
  const halo = new T.Mesh(
    new T.TorusGeometry(1.42, 0.12, 8, 20),
    new T.MeshBasicMaterial({ color: 0xffd93d })
  );
  halo.rotation.x = Math.PI / 2;
  halo.position.y = -1.1;
  grp.add(halo);

  // Pixel steam puffs rising out of the mini cup
  const steamMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.72 });
  const puffs = [];
  for (let i = 0; i < 3; i++) {
    const puff = new T.Mesh(new T.BoxGeometry(0.32, 0.32, 0.32), steamMat);
    puff.position.set((i - 1) * 0.32, 1.35 + i * 0.42, 0);
    grp.add(puff);
    puffs.push(puff);
  }
  grp.userData.puffs = puffs;
  return grp;
}

export function buildTrack(scene) {
  const ctrl = [
    new T.Vector3(0, 0, 0),
    new T.Vector3(0, 0, -110),
    new T.Vector3(44, 1.5, -195),
    new T.Vector3(140, 3.2, -220),
    new T.Vector3(235, 1.2, -165),
    new T.Vector3(255, 0, -68),
    new T.Vector3(195, 0, 8),
    new T.Vector3(235, 1.8, 108),
    new T.Vector3(185, 2.8, 198),
    new T.Vector3(75, 0.8, 215),
    new T.Vector3(-42, 0, 175),
    new T.Vector3(-92, 0, 96),
    new T.Vector3(-25, 0, 55)
  ];

  const curve = new T.CatmullRomCurve3(ctrl, true, "catmullrom", 0.5);
  const SAMPLES = 480;
  const totalLen = curve.getLength();

  const samples = [];
  const up = new T.Vector3(0, 1, 0);
  for (let i = 0; i < SAMPLES; i++) {
    const t = i / SAMPLES;
    const pos = curve.getPointAt(t);
    const tan = curve.getTangentAt(t).normalize();
    const right = new T.Vector3().crossVectors(tan, up).normalize();
    samples.push({ t, pos, tan, right });
  }

  // 1. Road Surface Ribbon + Mario Kart Guardrail Walls (Red/White/Blue retro bumpers!)
  const roadSegs = SAMPLES;
  const roadPos = new Float32Array((roadSegs + 1) * 2 * 3);
  const roadNorm = new Float32Array((roadSegs + 1) * 2 * 3);
  const roadUv = new Float32Array((roadSegs + 1) * 2 * 2);
  const roadIdx = new Uint32Array(roadSegs * 6);

  const wallPosL = new Float32Array((roadSegs + 1) * 2 * 3);
  const wallPosR = new Float32Array((roadSegs + 1) * 2 * 3);
  const wallUv = new Float32Array((roadSegs + 1) * 2 * 2);
  const wallIdx = new Uint32Array(roadSegs * 6);

  for (let i = 0; i <= roadSegs; i++) {
    const s = samples[i % SAMPLES];
    const vBase = i * 2;
    roadPos[vBase * 3 + 0] = s.pos.x - s.right.x * ROAD_HALF_WIDTH;
    roadPos[vBase * 3 + 1] = s.pos.y + 0.08;
    roadPos[vBase * 3 + 2] = s.pos.z - s.right.z * ROAD_HALF_WIDTH;
    roadPos[(vBase + 1) * 3 + 0] = s.pos.x + s.right.x * ROAD_HALF_WIDTH;
    roadPos[(vBase + 1) * 3 + 1] = s.pos.y + 0.08;
    roadPos[(vBase + 1) * 3 + 2] = s.pos.z + s.right.z * ROAD_HALF_WIDTH;

    roadNorm[vBase * 3 + 1] = 1;
    roadNorm[(vBase + 1) * 3 + 1] = 1;

    const vTile = (i / roadSegs) * (totalLen / 16);
    roadUv[vBase * 2 + 0] = 0;
    roadUv[vBase * 2 + 1] = vTile;
    roadUv[(vBase + 1) * 2 + 0] = 1;
    roadUv[(vBase + 1) * 2 + 1] = vTile;

    const wlx = s.pos.x - s.right.x * (WALL_HALF_WIDTH + 0.4);
    const wlz = s.pos.z - s.right.z * (WALL_HALF_WIDTH + 0.4);
    const wrx = s.pos.x + s.right.x * (WALL_HALF_WIDTH + 0.4);
    const wrz = s.pos.z + s.right.z * (WALL_HALF_WIDTH + 0.4);
    const wy = s.pos.y;

    wallPosL[vBase * 3 + 0] = wlx;
    wallPosL[vBase * 3 + 1] = wy;
    wallPosL[vBase * 3 + 2] = wlz;
    wallPosL[(vBase + 1) * 3 + 0] = wlx;
    wallPosL[(vBase + 1) * 3 + 1] = wy + 1.5;
    wallPosL[(vBase + 1) * 3 + 2] = wlz;

    wallPosR[vBase * 3 + 0] = wrx;
    wallPosR[vBase * 3 + 1] = wy;
    wallPosR[vBase * 3 + 2] = wrz;
    wallPosR[(vBase + 1) * 3 + 0] = wrx;
    wallPosR[(vBase + 1) * 3 + 1] = wy + 1.5;
    wallPosR[(vBase + 1) * 3 + 2] = wrz;

    wallUv[vBase * 2 + 0] = vTile * 0.6;
    wallUv[vBase * 2 + 1] = 0;
    wallUv[(vBase + 1) * 2 + 0] = vTile * 0.6;
    wallUv[(vBase + 1) * 2 + 1] = 1;

    if (i < roadSegs) {
      const a = vBase;
      const b = vBase + 1;
      const c = vBase + 2;
      const d = vBase + 3;
      const ti = i * 6;
      roadIdx[ti + 0] = a;
      roadIdx[ti + 1] = b;
      roadIdx[ti + 2] = c;
      roadIdx[ti + 3] = b;
      roadIdx[ti + 4] = d;
      roadIdx[ti + 5] = c;

      wallIdx[ti + 0] = a;
      wallIdx[ti + 1] = b;
      wallIdx[ti + 2] = c;
      wallIdx[ti + 3] = b;
      wallIdx[ti + 4] = d;
      wallIdx[ti + 5] = c;
    }
  }

  const roadGeo = new T.BufferGeometry();
  roadGeo.setAttribute("position", new T.BufferAttribute(roadPos, 3));
  roadGeo.setAttribute("normal", new T.BufferAttribute(roadNorm, 3));
  roadGeo.setAttribute("uv", new T.BufferAttribute(roadUv, 2));
  roadGeo.setIndex(new T.BufferAttribute(roadIdx, 1));
  const roadMat = new T.MeshStandardMaterial({
    map: createRetroRoadTexture(),
    roughness: 0.85,
    metalness: 0.05,
    side: T.DoubleSide
  });
  scene.add(new T.Mesh(roadGeo, roadMat));

  // Classic Mario Kart Red/White/Blue Striped Racing Barrier Texture!
  const wallCan = document.createElement("canvas");
  wallCan.width = 64;
  wallCan.height = 32;
  const wctx = wallCan.getContext("2d");
  wctx.fillStyle = "#ffffff";
  wctx.fillRect(0, 0, 64, 32);
  wctx.fillStyle = "#e63228";
  wctx.fillRect(0, 0, 32, 16);
  wctx.fillStyle = "#2563eb";
  wctx.fillRect(32, 16, 32, 16);
  const wallTex = makePixelTex(wallCan);
  wallTex.wrapS = T.RepeatWrapping;
  wallTex.wrapT = T.ClampToEdgeWrapping;
  const wallMat = new T.MeshStandardMaterial({ map: wallTex, roughness: 0.65, side: T.DoubleSide });
  for (const wPos of [wallPosL, wallPosR]) {
    const wg = new T.BufferGeometry();
    wg.setAttribute("position", new T.BufferAttribute(wPos, 3));
    wg.setAttribute("uv", new T.BufferAttribute(wallUv, 2));
    wg.setIndex(new T.BufferAttribute(wallIdx, 1));
    wg.computeVertexNormals();
    scene.add(new T.Mesh(wg, wallMat));
  }

  // Iconic SNES Mode-7 Checkered Emerald Grass Ground!
  const ground = new T.Mesh(
    new T.PlaneGeometry(1600, 1600),
    new T.MeshStandardMaterial({ map: createMode7GrassTexture(), roughness: 0.95 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.15;
  scene.add(ground);

  // Rolling Retro Mario Kart Distant Hills & Blocky Pixel Clouds!
  const hillMat = new T.MeshStandardMaterial({ color: 0x34a853, roughness: 0.9, flatShading: true });
  const hillCoords = [
    [-260, -280, 75, 42], [290, -340, 95, 52], [380, 40, 88, 46],
    [280, 330, 80, 44], [-180, 320, 90, 48], [-320, 60, 76, 38]
  ];
  for (const [hx, hz, hr, hh] of hillCoords) {
    const hill = new T.Mesh(new T.ConeGeometry(hr, hh, 8), hillMat);
    hill.position.set(hx, hh * 0.45, hz);
    scene.add(hill);
  }

  const cloudMat = new T.MeshBasicMaterial({ color: 0xffffff });
  const clouds = [];
  for (let i = 0; i < 18; i++) {
    const cl = new T.Group();
    const b1 = new T.Mesh(new T.BoxGeometry(18, 6, 10), cloudMat);
    const b2 = new T.Mesh(new T.BoxGeometry(11, 5, 8), cloudMat);
    b2.position.set(2, 4.5, 0);
    cl.add(b1, b2);
    const ang = (i / 18) * Math.PI * 2;
    const rad = 220 + (i % 3) * 85;
    cl.position.set(60 + Math.cos(ang) * rad, 64 + (i % 4) * 10, Math.sin(ang) * rad);
    cl.lookAt(60, 68, 0);
    scene.add(cl);
    clouds.push({ mesh: cl, ang, rad, speed: 0.015 + (i % 3) * 0.006 });
  }

  function placeOnTrack(obj, t, lateral = 0, yOffset = 0) {
    const idx = Math.floor((((t % 1) + 1) % 1) * SAMPLES) % SAMPLES;
    const s = samples[idx];
    obj.position.set(
      s.pos.x + s.right.x * lateral,
      s.pos.y + yOffset,
      s.pos.z + s.right.z * lateral
    );
    const look = s.pos.clone().add(s.tan);
    look.y = obj.position.y;
    obj.lookAt(look);
    return s;
  }

  // 2. Classic Checkered Start/Finish Line + Retro Mario Kart Red/White Gantry + Traffic Lights
  const startStrip = new T.Mesh(
    new T.PlaneGeometry(ROAD_HALF_WIDTH * 1.9, 5.4),
    new T.MeshStandardMaterial({ map: createCheckeredTexture(), roughness: 0.65, side: T.DoubleSide })
  );
  startStrip.rotation.x = -Math.PI / 2;
  const s0 = samples[0];
  startStrip.position.set(s0.pos.x, s0.pos.y + 0.16, s0.pos.z);
  startStrip.rotation.z = Math.atan2(s0.tan.x, s0.tan.z);
  scene.add(startStrip);

  const gantry = new T.Group();
  const redMat = new T.MeshStandardMaterial({ color: 0xe63228, roughness: 0.45 });
  const whiteMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 });
  const goldMat = new T.MeshStandardMaterial({ color: 0xffd93d, emissive: 0x7c5800, emissiveIntensity: 0.35, roughness: 0.35 });
  for (const side of [-1, 1]) {
    const p1 = new T.Mesh(new T.BoxGeometry(1.6, 13.5, 1.6), redMat);
    p1.position.set(side * (ROAD_HALF_WIDTH + 1.8), 6.75, 0);
    gantry.add(p1);
  }
  const beam = new T.Mesh(new T.BoxGeometry((ROAD_HALF_WIDTH + 2.6) * 2, 2.8, 1.8), whiteMat);
  beam.position.set(0, 12.6, 0);
  gantry.add(beam);

  const signBoard = new T.Mesh(
    new T.PlaneGeometry(19, 4.4),
    new T.MeshBasicMaterial({ map: createSignTexture("STUDIO GRAND PRIX", "AVANEESH · 16-BIT CIRCUIT", "#FFD93D", "#1E3A8A") })
  );
  signBoard.position.set(0, 12.6, 0.96);
  gantry.add(signBoard);
  const signBack = signBoard.clone();
  signBack.rotation.y = Math.PI;
  signBack.position.z = -0.96;
  gantry.add(signBack);

  const startLamps = [];
  for (let i = 0; i < 3; i++) {
    const lampMat = new T.MeshStandardMaterial({ color: 0x222222, emissive: 0x111111, emissiveIntensity: 1.0, roughness: 0.2 });
    const lamp = new T.Mesh(new T.SphereGeometry(0.82, 12, 12), lampMat);
    lamp.position.set((i - 1) * 3.2, 9.9, 0.4);
    gantry.add(lamp);
    startLamps.push(lampMat);
  }
  placeOnTrack(gantry, 0.0, 0, 0);
  scene.add(gantry);

  // Retro Racing Grandstand beside Start Straight
  const stand = new T.Group();
  const standBase = new T.Mesh(new T.BoxGeometry(28, 7, 10), new T.MeshStandardMaterial({ color: 0xd97706, roughness: 0.7 }));
  standBase.position.set(0, 3.5, 0);
  const standRoof = new T.Mesh(new T.BoxGeometry(30, 1.2, 11), redMat);
  standRoof.position.set(0, 10.5, 0);
  stand.add(standBase, standRoof);
  // Pixelated crowd blocks cheering!
  const crowdColors = [0xff4d6d, 0xffd93d, 0x38bdf8, 0xffffff, 0xa855f7];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 11; c++) {
      const fan = new T.Mesh(
        new T.BoxGeometry(1.1, 1.4, 1.1),
        new T.MeshBasicMaterial({ color: crowdColors[(r * 7 + c) % crowdColors.length] })
      );
      fan.position.set(-11 + c * 2.2, 5.2 + r * 1.1, -2.5 + r * 2.0);
      stand.add(fan);
    }
  }
  placeOnTrack(stand, 0.015, 29, 0);
  stand.rotation.y += Math.PI / 2;
  scene.add(stand);

  // 3. Rainbow Boost Chevron Pads
  const boostTex = createBoostPadTexture();
  const boostMat = new T.MeshBasicMaterial({ map: boostTex, transparent: true, opacity: 0.98, side: T.DoubleSide });
  const boostPads = [];
  const boostSpecs = [
    { t: 0.045, lat: 0.0 },
    { t: 0.12, lat: -3.8 },
    { t: 0.22, lat: 3.6 },
    { t: 0.39, lat: 0.0 },
    { t: 0.56, lat: -3.2 },
    { t: 0.73, lat: 3.2 },
    { t: 0.89, lat: 0.0 }
  ];
  for (const b of boostSpecs) {
    const pad = new T.Mesh(new T.PlaneGeometry(5.0, 12.0), boostMat);
    const holder = new T.Group();
    pad.rotation.x = -Math.PI / 2;
    holder.add(pad);
    const s = placeOnTrack(holder, b.t, b.lat, 0.18);
    scene.add(holder);
    boostPads.push({ pos: holder.position.clone(), radius: 5.2, t: b.t, tan: s.tan });
  }

  // 4. FLOATING 3D MINI SPILL COFFEE CUPS (Actual SPILL Logo Boost Pickups on the Track!)
  const spillLogoTex = new T.TextureLoader().load("../work/assets/spill-logo.png");
  spillLogoTex.colorSpace = T.SRGBColorSpace;
  const spillCups = [];
  const cupSpecs = [
    { t: 0.075, lat: 3.6 },
    { t: 0.18, lat: -3.4 },
    { t: 0.29, lat: 2.2 },
    { t: 0.45, lat: -3.8 },
    { t: 0.53, lat: 3.4 },
    { t: 0.67, lat: -2.4 },
    { t: 0.79, lat: 3.5 },
    { t: 0.93, lat: -2.5 }
  ];
  for (const cs of cupSpecs) {
    const cupMesh = createMiniSpillCupMesh(spillLogoTex);
    placeOnTrack(cupMesh, cs.t, cs.lat, 1.85);
    scene.add(cupMesh);
    spillCups.push({
      mesh: cupMesh,
      basePos: cupMesh.position.clone(),
      phase: Math.random() * Math.PI * 2,
      respawn: 0
    });
  }

  // 5. Floating Spinning Rainbow `?` Item Boxes
  const itemBoxGeo = new T.BoxGeometry(2.4, 2.4, 2.4);
  const itemBoxMat = new T.MeshStandardMaterial({
    map: createItemBoxTexture(),
    emissive: 0x3b2c4e,
    emissiveIntensity: 0.35,
    roughness: 0.22
  });
  const itemBoxes = [];
  const itemRows = [0.145, 0.34, 0.61, 0.82];
  for (const rowT of itemRows) {
    for (const lat of [-5.2, 0, 5.2]) {
      const mesh = new T.Mesh(itemBoxGeo, itemBoxMat);
      placeOnTrack(mesh, rowT, lat, 1.95);
      scene.add(mesh);
      itemBoxes.push({
        mesh,
        basePos: mesh.position.clone(),
        phase: Math.random() * Math.PI * 2,
        respawn: 0
      });
    }
  }

  // 6. FOUR AVANEESH WORLD LANDMARKS!
  const animatedLandmarks = [];

  // A: Yokogawa Industrial Towers
  const yokoGroup = new T.Group();
  const steelMat = new T.MeshStandardMaterial({ color: 0x334155, metalness: 0.55, roughness: 0.4 });
  const cyanNeon = new T.MeshBasicMaterial({ color: 0x38bdf8 });
  const greenNeon = new T.MeshBasicMaterial({ color: 0x22c55e });
  for (let i = 0; i < 3; i++) {
    const h = 18 + i * 7;
    const silo = new T.Mesh(new T.CylinderGeometry(2.6, 3.0, h, 12), steelMat);
    silo.position.set(i * 7 - 7, h * 0.5, 0);
    yokoGroup.add(silo);
    const ring = new T.Mesh(new T.TorusGeometry(3.1, 0.32, 6, 16), i % 2 === 0 ? cyanNeon : greenNeon);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(i * 7 - 7, h - 2.5, 0);
    yokoGroup.add(ring);
  }
  const yokoSign = new T.Mesh(
    new T.PlaneGeometry(18, 5.5),
    new T.MeshBasicMaterial({ map: createSignTexture("YOKOGAWA DCS", "SECTOR 01 · AUTOMATION", "#34D399", "#0F2922"), side: T.DoubleSide })
  );
  yokoSign.position.set(0, 14, 5.5);
  yokoGroup.add(yokoSign);
  placeOnTrack(yokoGroup, 0.12, -26, 0);
  scene.add(yokoGroup);

  // B: Giant Original Blender SPILL Mug Monument
  const spillMonument = new T.Group();
  const plinth = new T.Mesh(new T.CylinderGeometry(9.5, 11.5, 3.2, 16), new T.MeshStandardMaterial({ color: 0x1f2430, roughness: 0.5 }));
  plinth.position.y = 1.6;
  spillMonument.add(plinth);
  const plinthRim = new T.Mesh(new T.TorusGeometry(9.6, 0.35, 8, 24), goldMat);
  plinthRim.rotation.x = Math.PI / 2;
  plinthRim.position.y = 3.25;
  spillMonument.add(plinthRim);
  const spillSign = new T.Mesh(
    new T.PlaneGeometry(17, 5.2),
    new T.MeshBasicMaterial({ map: createSignTexture("SPILL ESPRESSO PIT", "SECTOR 02 · GRAB CUPS!", "#FFD93D", "#24160E"), side: T.DoubleSide })
  );
  spillSign.position.set(0, 19.5, 0);
  spillMonument.add(spillSign);
  placeOnTrack(spillMonument, 0.35, 29, 0);
  scene.add(spillMonument);

  const mugSpinner = new T.Group();
  mugSpinner.position.y = 9.4;
  spillMonument.add(mugSpinner);
  animatedLandmarks.push((time) => {
    mugSpinner.rotation.y = time * 0.65;
    mugSpinner.position.y = 9.4 + Math.sin(time * 2.0) * 0.6;
  });

  fetch("../work/assets/spill.json")
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (!data) return;
      const ceramicMat = new T.MeshStandardMaterial({ color: 0x111214, roughness: 0.2, metalness: 0.25 });
      const mugObj = new T.Group();
      for (const part of data.parts || []) {
        const g = new T.BufferGeometry();
        g.setAttribute("position", new T.Float32BufferAttribute(part.positions, 3));
        if (part.normals) g.setAttribute("normal", new T.Float32BufferAttribute(part.normals, 3));
        if (part.uvs) g.setAttribute("uv", new T.Float32BufferAttribute(part.uvs, 2));
        if (part.indices) g.setIndex(part.indices);
        const mat =
          part.name && part.name.toLowerCase().includes("logo")
            ? new T.MeshBasicMaterial({ map: spillLogoTex, transparent: true, side: T.DoubleSide })
            : part.name && part.name.toLowerCase().includes("coffee")
            ? new T.MeshStandardMaterial({ color: 0x4d2812, roughness: 0.2 })
            : ceramicMat;
        mugObj.add(new T.Mesh(g, mat));
      }
      const box = new T.Box3().setFromObject(mugObj);
      const sz = new T.Vector3();
      const ctr = new T.Vector3();
      box.getSize(sz);
      box.getCenter(ctr);
      const sc = 12 / (Math.max(sz.x, sz.y, sz.z) || 1);
      mugObj.scale.setScalar(sc);
      mugObj.position.sub(ctr.multiplyScalar(sc));
      mugSpinner.add(mugObj);
    })
    .catch(() => {
      mugSpinner.add(createMiniSpillCupMesh(spillLogoTex));
    });

  // C: Dobby Local AI Rainbow/Cyan Neon Speed Tunnel
  const tunnelArchGeo = new T.TorusGeometry(ROAD_HALF_WIDTH + 2.2, 0.58, 6, 8, Math.PI);
  const tunnelRings = [];
  for (let i = 0; i < 8; i++) {
    const mat = new T.MeshBasicMaterial({ color: i % 2 === 0 ? 0x38bdf8 : 0xf472b6 });
    const arch = new T.Mesh(tunnelArchGeo, mat);
    placeOnTrack(arch, 0.565 + i * 0.0155, 0, 0.2);
    scene.add(arch);
    tunnelRings.push({ mat, idx: i });
  }
  animatedLandmarks.push((time) => {
    for (const r of tunnelRings) {
      r.mat.color.setHSL(((time * 0.22 + r.idx * 0.09) % 1 + 1) % 1, 0.9, 0.58);
    }
  });

  // D: Masters' Union Golden Chicane Arches
  for (let i = 0; i < 3; i++) {
    const muArch = new T.Group();
    muArch.add(new T.Mesh(new T.TorusGeometry(ROAD_HALF_WIDTH + 2.4, 0.62, 8, 20, Math.PI), goldMat));
    placeOnTrack(muArch, 0.835 + i * 0.028, 0, 0.2);
    scene.add(muArch);
  }

  // Retro Mario Kart Stylized Pine Trees & Colorful Pennant Flagpoles!
  const treeMat1 = new T.MeshStandardMaterial({ color: 0x168a3e, flatShading: true });
  const treeMat2 = new T.MeshStandardMaterial({ color: 0x22c55e, flatShading: true });
  const trunkMat = new T.MeshStandardMaterial({ color: 0x854d27, flatShading: true });
  const flagPalette = [0xe63228, 0xffd93d, 0x38bdf8, 0xa855f7];
  for (let i = 0; i < 52; i++) {
    const t = i / 52;
    const side = i % 2 === 0 ? -1 : 1;
    const dist = WALL_HALF_WIDTH + 5.5 + (i % 4) * 4.5;
    if (i % 4 === 0) {
      // Racing Pennant Flagpole
      const fp = new T.Group();
      const pole = new T.Mesh(new T.CylinderGeometry(0.18, 0.22, 12, 6), whiteMat);
      pole.position.y = 6;
      const flag = new T.Mesh(
        new T.BoxGeometry(3.4, 1.8, 0.16),
        new T.MeshBasicMaterial({ color: flagPalette[i % flagPalette.length] })
      );
      flag.position.set(1.7, 10.6, 0);
      fp.add(pole, flag);
      placeOnTrack(fp, t, side * (WALL_HALF_WIDTH + 2.2), 0);
      scene.add(fp);
    } else {
      const tree = new T.Group();
      const trunk = new T.Mesh(new T.CylinderGeometry(0.5, 0.72, 3.2, 6), trunkMat);
      trunk.position.y = 1.6;
      const c1 = new T.Mesh(new T.ConeGeometry(3.1, 6.2, 6), treeMat1);
      c1.position.y = 5.4;
      const c2 = new T.Mesh(new T.ConeGeometry(2.3, 4.8, 6), treeMat2);
      c2.position.y = 8.4;
      tree.add(trunk, c1, c2);
      placeOnTrack(tree, t, side * dist, 0);
      scene.add(tree);
    }
  }

  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const s of samples) {
    if (s.pos.x < minX) minX = s.pos.x;
    if (s.pos.x > maxX) maxX = s.pos.x;
    if (s.pos.z < minZ) minZ = s.pos.z;
    if (s.pos.z > maxZ) maxZ = s.pos.z;
  }

  function getSampleAt(t) {
    const norm = ((t % 1) + 1) % 1;
    const fIdx = norm * SAMPLES;
    const i0 = Math.floor(fIdx) % SAMPLES;
    const i1 = (i0 + 1) % SAMPLES;
    const frac = fIdx - Math.floor(fIdx);
    const a = samples[i0];
    const b = samples[i1];
    return {
      t: norm,
      pos: a.pos.clone().lerp(b.pos, frac),
      tan: a.tan.clone().lerp(b.tan, frac).normalize(),
      right: a.right.clone().lerp(b.right, frac).normalize()
    };
  }

  function projectPoint(x, z, hintT = null) {
    let bestIdx = 0;
    let bestDistSq = Infinity;
    if (hintT !== null) {
      const center = Math.floor((((hintT % 1) + 1) % 1) * SAMPLES) % SAMPLES;
      for (let off = -28; off <= 28; off++) {
        const idx = (center + off + SAMPLES) % SAMPLES;
        const p = samples[idx].pos;
        const d2 = (x - p.x) ** 2 + (z - p.z) ** 2;
        if (d2 < bestDistSq) {
          bestDistSq = d2;
          bestIdx = idx;
        }
      }
    }
    if (bestDistSq > 1600) {
      for (let i = 0; i < SAMPLES; i++) {
        const p = samples[i].pos;
        const d2 = (x - p.x) ** 2 + (z - p.z) ** 2;
        if (d2 < bestDistSq) {
          bestDistSq = d2;
          bestIdx = i;
        }
      }
    }
    const s = samples[bestIdx];
    const lateral = (x - s.pos.x) * s.right.x + (z - s.pos.z) * s.right.z;
    return {
      t: s.t,
      pos: s.pos,
      tan: s.tan,
      right: s.right,
      lateral,
      absLateral: Math.abs(lateral),
      onRoad: Math.abs(lateral) <= ROAD_HALF_WIDTH + 0.6,
      hitWall: Math.abs(lateral) >= WALL_HALF_WIDTH - 1.2
    };
  }

  function update(dt, time) {
    boostTex.offset.y = -time * 2.2;
    for (const cl of clouds) {
      cl.ang += dt * cl.speed;
      cl.mesh.position.x = 60 + Math.cos(cl.ang) * cl.rad;
      cl.mesh.position.z = Math.sin(cl.ang) * cl.rad;
    }
    for (const cup of spillCups) {
      if (cup.respawn > 0) {
        cup.respawn -= dt;
        if (cup.respawn <= 0) cup.mesh.visible = true;
      } else {
        cup.mesh.rotation.y = time * 2.4 + cup.phase;
        cup.mesh.position.y = cup.basePos.y + Math.sin(time * 3.4 + cup.phase) * 0.38;
        const puffs = cup.mesh.userData.puffs || [];
        puffs.forEach((pf, idx) => {
          const cycle = (time * 1.6 + idx * 0.33 + cup.phase) % 1;
          pf.position.y = 1.15 + cycle * 1.1;
          pf.scale.setScalar(0.6 + Math.sin(cycle * Math.PI) * 0.6);
        });
      }
    }
    for (const box of itemBoxes) {
      if (box.respawn > 0) {
        box.respawn -= dt;
        if (box.respawn <= 0) box.mesh.visible = true;
      } else {
        box.mesh.rotation.y = time * 2.2 + box.phase;
        box.mesh.rotation.x = Math.sin(time * 1.8 + box.phase) * 0.35;
        box.mesh.position.y = box.basePos.y + Math.sin(time * 3.0 + box.phase) * 0.32;
      }
    }
    for (const fn of animatedLandmarks) fn(time);
  }

  function setStartLight(stage) {
    startLamps.forEach((mat, idx) => {
      if (stage === 4) {
        mat.color.setHex(0x22c55e);
        mat.emissive.setHex(0x22c55e);
        mat.emissiveIntensity = 2.6;
      } else if (stage > idx) {
        mat.color.setHex(0xff2b2b);
        mat.emissive.setHex(0xff2b2b);
        mat.emissiveIntensity = 2.4;
      } else {
        mat.color.setHex(0x222222);
        mat.emissive.setHex(0x111111);
        mat.emissiveIntensity = 0.2;
      }
    });
  }

  return {
    samples,
    totalLen,
    boostPads,
    spillCups,
    itemBoxes,
    bounds: { minX, maxX, minZ, maxZ },
    getSampleAt,
    projectPoint,
    update,
    setStartLight
  };
}

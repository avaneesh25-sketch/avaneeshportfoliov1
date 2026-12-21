import * as T from "./three.module.min.js";
import { GLTFLoader } from "./GLTFLoader.js";

/**
 * Shared Three.js Hero Props Renderer for /work
 * - Role 0: Realistic green-soldermask PCB + ESP32 devkit + animated electrical trace pulses & LEDs
 * - Role 1: Exploded-view Wearable Bio-Tracker (sapphire glass, OLED ECG, titanium bezel, sensor PCB, battery, optical PPG, housing & strap)
 * - Role 2: Original Blender SPILL Mug (spill.json + spill-logo.png) with physical obsidian glaze & custom shader steam
 * - Role 3: Dobby (dobby-spritesheet.webp) with arrival bounce, one-shot greeting wave, idle breathing/blinking, tap-to-greet & 7-node local AI constellation
 * - Role 4: Convergence — miniature quartet orbiting harmoniously above the palm
 */

const AI_CAPABILITY_NODES = [
  "Local inference",
  "Ollama",
  "Reasoning",
  "Tool calling",
  "MCP",
  "Human approval",
  "Agent workflows"
];

const PRODUCT_CALLOUTS = [
  { label: "USER NEED", y: 0.72, z: 0.92, side: 1 },
  { label: "TECHNICAL FEASIBILITY", y: 0.16, z: 0.08, side: -1 },
  { label: "BUSINESS VIABILITY", y: -0.26, z: -0.35, side: 1 },
  { label: "EXECUTION", y: -0.70, z: -0.88, side: -1 }
];

function makeCanvasTex(w, h, paint, options = {}) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  paint(ctx, w, h);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = options.anisotropy ?? 4;
  if (options.nearest) {
    tex.magFilter = T.NearestFilter;
    tex.minFilter = T.LinearFilter;
  }
  return tex;
}

function rrectShape(w, h, r) {
  const s = new T.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function rrectSlab(w, h, r, d, bevel = true) {
  const g = new T.ExtrudeGeometry(rrectShape(w, h, r), {
    depth: d,
    bevelEnabled: bevel,
    bevelThickness: bevel ? 0.018 : 0,
    bevelSize: bevel ? 0.018 : 0,
    bevelSegments: 3,
    curveSegments: 20
  });
  g.translate(0, 0, -d / 2);
  return g;
}

function rrectFrame(w, h, r, thickness, d) {
  const outer = rrectShape(w, h, r);
  const hole = new T.Path();
  const iw = w - 2 * thickness;
  const ih = h - 2 * thickness;
  const ir = Math.max(0.04, r - thickness);
  const x = -iw / 2;
  const y = -ih / 2;
  hole.moveTo(x + ir, y);
  hole.quadraticCurveTo(x, y, x, y + ir);
  hole.lineTo(x, y + ih - ir);
  hole.quadraticCurveTo(x, y + ih, x + ir, y + ih);
  hole.lineTo(x + iw - ir, y + ih);
  hole.quadraticCurveTo(x + iw, y + ih, x + iw, y + ih - ir);
  hole.lineTo(x + iw, y + ir);
  hole.quadraticCurveTo(x + iw, y, x + iw - ir, y);
  hole.lineTo(x + ir, y);
  outer.holes.push(hole);
  const g = new T.ExtrudeGeometry(outer, {
    depth: d,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.018,
    bevelSegments: 4,
    curveSegments: 22
  });
  g.translate(0, 0, -d / 2);
  return g;
}

function buildStudioEnvMap(renderer) {
  const pmrem = new T.PMREMGenerator(renderer);
  const envScene = new T.Scene();
  envScene.background = new T.Color(0x0b0b0c);

  const softboxMat1 = new T.MeshBasicMaterial({ color: 0xffe4c4 });
  const topBox = new T.Mesh(new T.PlaneGeometry(14, 14), softboxMat1);
  topBox.position.set(2, 8, 4);
  topBox.lookAt(0, 0, 0);
  envScene.add(topBox);

  const warmSide = new T.Mesh(
    new T.PlaneGeometry(10, 8),
    new T.MeshBasicMaterial({ color: 0xd7ad79 })
  );
  warmSide.position.set(-8, 2, 3);
  warmSide.lookAt(0, 0, 0);
  envScene.add(warmSide);

  const coolRim = new T.Mesh(
    new T.PlaneGeometry(10, 8),
    new T.MeshBasicMaterial({ color: 0x72b8cb })
  );
  coolRim.position.set(8, 3, -5);
  coolRim.lookAt(0, 0, 0);
  envScene.add(coolRim);

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return rt.texture;
}

export function props(root, opts = {}) {
  const el = document.createElement("div");
  el.className = "aw-prop-stage";
  root.append(el);

  // Subtle floating callout layer (for Product Guy layers + AI Builder node labels)
  const calloutLayer = document.createElement("div");
  calloutLayer.className = "aw-prop-callouts";
  el.append(calloutLayer);

  const renderer = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: "high-performance"
  });
  const basePx = opts.isMobile ? 540 : 820;
  renderer.setSize(basePx, basePx, false);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.outputColorSpace = T.SRGBColorSpace;
  el.append(renderer.domElement);

  const scene = new T.Scene();
  scene.environment = buildStudioEnvMap(renderer);

  const cam = new T.PerspectiveCamera(32, 1, 0.1, 40);
  cam.position.set(0, 0.25, 7.6);
  cam.lookAt(0, -0.05, 0);

  // Consistent studio lighting rig
  const keyLight = new T.DirectionalLight(0xffe5c8, 2.7);
  keyLight.position.set(3.8, 5.5, 5.2);
  const fillLight = new T.DirectionalLight(0x9ec8dc, 1.35);
  fillLight.position.set(-4.5, 2.5, 3.2);
  const rimLight = new T.DirectionalLight(0xd7ad79, 2.2);
  rimLight.position.set(-2.5, 4.0, -4.8);
  const hemiLight = new T.HemisphereLight(0xf6ede0, 0x201914, 1.0);
  scene.add(keyLight, fillLight, rimLight, hemiLight);

  // Soft contact shadow sitting directly on Avaneesh's palm
  const shadowTex = makeCanvasTex(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
    g.addColorStop(0, "rgba(0, 0, 0, 0.68)");
    g.addColorStop(0.55, "rgba(0, 0, 0, 0.28)");
    g.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
  const palmShadow = new T.Mesh(
    new T.PlaneGeometry(2.65, 1.15),
    new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.72 })
  );
  palmShadow.position.set(0, -1.28, -0.2);
  scene.add(palmShadow);

  const groups = Array.from({ length: 5 }, () => new T.Group());
  scene.add(...groups);
  const [pcbGroup, wearableGroup, mugGroup, aiGroup, quartetGroup] = groups;

  const goldMat = new T.MeshStandardMaterial({ color: 0xe6bc72, metalness: 0.92, roughness: 0.2 });
  const copperMat = new T.MeshStandardMaterial({ color: 0xc47e45, metalness: 0.88, roughness: 0.28 });
  const darkChipMat = new T.MeshStandardMaterial({ color: 0x16191f, metalness: 0.22, roughness: 0.44 });
  const silverMat = new T.MeshStandardMaterial({ color: 0xd0d8e0, metalness: 0.9, roughness: 0.22 });
  const gltfLoader = new GLTFLoader();

  // =========================================================================
  // ROLE 0 — REALISTIC PRINTED CIRCUIT BOARD + ESP32 + ANIMATED SIGNAL PULSES
  // =========================================================================
  const pcbCore = new T.Group();
  pcbGroup.add(pcbCore);

  const pcbTex = makeCanvasTex(1024, 700, (ctx, w, h) => {
    // Rich realistic FR4 matte emerald solder mask
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#0d5239");
    g.addColorStop(0.5, "#0a432e");
    g.addColorStop(1, "#073424");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Subtle copper ground plane hatch
    ctx.strokeStyle = "rgba(184, 117, 66, 0.14)";
    ctx.lineWidth = 2;
    for (let x = 28; x < w; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, 24);
      ctx.lineTo(x, h - 24);
      ctx.stroke();
    }

    // Crisp copper-under-soldermask routed bus traces
    const traces = [
      [[110, 140], [260, 140], [320, 200], [490, 200]],
      [[110, 175], [240, 175], [305, 240], [490, 240]],
      [[110, 210], [220, 210], [290, 280], [490, 280]],
      [[540, 220], [720, 220], [780, 160], [900, 160]],
      [[540, 270], [700, 270], [770, 340], [900, 340]],
      [[540, 350], [660, 350], [730, 440], [880, 440]],
      [[140, 520], [340, 520], [420, 440], [510, 440]],
      [[140, 565], [380, 565], [470, 475], [760, 475], [840, 555]]
    ];
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const path of traces) {
      ctx.strokeStyle = "#187a53";
      ctx.lineWidth = 9;
      ctx.beginPath();
      path.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
      ctx.stroke();

      ctx.strokeStyle = "#c9954c";
      ctx.lineWidth = 3.2;
      ctx.stroke();

      // ENIG gold via pads at trace ends
      for (const pt of [path[0], path[path.length - 1]]) {
        ctx.fillStyle = "#e6bc72";
        ctx.beginPath();
        ctx.arc(pt[0], pt[1], 8.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#08291d";
        ctx.beginPath();
        ctx.arc(pt[0], pt[1], 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // White silkscreen border, markings, component designators & fiducials
    ctx.strokeStyle = "rgba(242, 237, 228, 0.72)";
    ctx.lineWidth = 3;
    ctx.strokeRect(22, 22, w - 44, h - 44);
    ctx.fillStyle = "rgba(242, 237, 228, 0.85)";
    ctx.font = "600 22px monospace";
    ctx.fillText("AP-CTRL REV 2.4 · 3V3 / PROSAFE BUS", 48, 62);
    ctx.font = "500 17px monospace";
    ctx.fillText("U1 MCU-32", 455, 165);
    ctx.fillText("J1 SPI/I2C", 82, 118);
    ctx.fillText("J2 GPIO", 812, 132);
    ctx.fillText("R1  R2  R3  C1  C2", 146, 488);
    ctx.fillText("LED1 PWR   LED2 TX   LED3 RX   LED4 OK", 535, 626);
  });

  const pcbBoard = new T.Mesh(
    rrectSlab(2.55, 1.72, 0.08, 0.075, true),
    new T.MeshStandardMaterial({ map: pcbTex, roughness: 0.42, metalness: 0.18 })
  );
  pcbCore.add(pcbBoard);

  // 4 Gold mounting holes at corners
  for (const [mx, my] of [[-1.12, 0.72], [1.12, 0.72], [-1.12, -0.72], [1.12, -0.72]]) {
    const ring = new T.Mesh(new T.CylinderGeometry(0.082, 0.082, 0.09, 24), goldMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(mx, my, 0);
    pcbCore.add(ring);
    const hole = new T.Mesh(new T.CylinderGeometry(0.044, 0.044, 0.1, 20), new T.MeshBasicMaterial({ color: 0x050607 }));
    hole.rotation.x = Math.PI / 2;
    hole.position.set(mx, my, 0);
    pcbCore.add(hole);
  }

  // Central QFP Microcontroller IC with gull-wing pins
  const mcu = new T.Mesh(new T.BoxGeometry(0.46, 0.46, 0.07), darkChipMat);
  mcu.position.set(0.06, 0.08, 0.07);
  pcbCore.add(mcu);
  const mcuCapTex = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#171a21";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#d7ad79";
    ctx.beginPath();
    ctx.arc(38, 38, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#d9d4cb";
    ctx.font = "600 28px monospace";
    ctx.textAlign = "center";
    ctx.fillText("AP-32", w / 2, 124);
    ctx.font = "500 18px monospace";
    ctx.fillStyle = "#72b8cb";
    ctx.fillText("CTRL-M4", w / 2, 162);
  });
  const mcuLabel = new T.Mesh(new T.PlaneGeometry(0.41, 0.41), new T.MeshBasicMaterial({ map: mcuCapTex }));
  mcuLabel.position.set(0.06, 0.08, 0.108);
  pcbCore.add(mcuLabel);
  for (let i = -3; i <= 3; i++) {
    const p1 = new T.Mesh(new T.BoxGeometry(0.075, 0.022, 0.028), silverMat);
    p1.position.set(-0.20, 0.08 + i * 0.056, 0.052);
    pcbCore.add(p1);
    const p2 = p1.clone();
    p2.position.x = 0.32;
    pcbCore.add(p2);
    const p3 = new T.Mesh(new T.BoxGeometry(0.022, 0.075, 0.028), silverMat);
    p3.position.set(0.06 + i * 0.056, 0.34, 0.052);
    pcbCore.add(p3);
    const p4 = p3.clone();
    p4.position.y = -0.18;
    pcbCore.add(p4);
  }

  // USB-C connector + Pin headers + SMD resistors & capacitors
  const usbc = new T.Mesh(new T.BoxGeometry(0.24, 0.34, 0.12), silverMat);
  usbc.position.set(-1.18, 0.02, 0.09);
  pcbCore.add(usbc);

  // Pin headers along top/right edges
  for (let i = 0; i < 8; i++) {
    const hdr = new T.Mesh(new T.BoxGeometry(0.068, 0.068, 0.14), darkChipMat);
    hdr.position.set(-0.62 + i * 0.105, 0.68, 0.1);
    pcbCore.add(hdr);
    const pin = new T.Mesh(new T.CylinderGeometry(0.011, 0.011, 0.24, 8), goldMat);
    pin.rotation.x = Math.PI / 2;
    pin.position.set(-0.62 + i * 0.105, 0.68, 0.16);
    pcbCore.add(pin);
  }
  // SMD resistors & electrolytic capacitors
  const smdPositions = [
    [-0.78, -0.44], [-0.62, -0.44], [-0.46, -0.44],
    [0.64, 0.36], [0.78, 0.36], [0.64, -0.14]
  ];
  for (const [sx, sy] of smdPositions) {
    const body = new T.Mesh(new T.BoxGeometry(0.095, 0.048, 0.04), darkChipMat);
    body.position.set(sx, sy, 0.06);
    pcbCore.add(body);
    const capL = new T.Mesh(new T.BoxGeometry(0.025, 0.05, 0.044), silverMat);
    capL.position.set(sx - 0.045, sy, 0.06);
    const capR = capL.clone();
    capR.position.x = sx + 0.045;
    pcbCore.add(capL, capR);
  }
  for (const [cx, cy] of [[-0.86, 0.38], [0.88, -0.42]]) {
    const cap = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 0.2, 20), silverMat);
    cap.rotation.x = Math.PI / 2;
    cap.position.set(cx, cy, 0.14);
    pcbCore.add(cap);
  }

  // 4 Sequential Status LEDs along bottom-right
  const ledColors = [0xff5245, 0x72b8cb, 0xd7ad79, 0x62e296];
  const pcbLeds = ledColors.map((col, idx) => {
    const mat = new T.MeshStandardMaterial({
      color: col,
      emissive: col,
      emissiveIntensity: 0.2,
      roughness: 0.2
    });
    const led = new T.Mesh(new T.BoxGeometry(0.068, 0.042, 0.046), mat);
    led.position.set(0.18 + idx * 0.22, -0.58, 0.062);
    pcbCore.add(led);
    return mat;
  });

  // Animated electrical pulse traveling through 3D copper traces
  const pulseCurves = [
    new T.CatmullRomCurve3([
      new T.Vector3(-1.05, 0.02, 0.056),
      new T.Vector3(-0.52, 0.02, 0.056),
      new T.Vector3(-0.22, 0.08, 0.056),
      new T.Vector3(0.06, 0.08, 0.056),
      new T.Vector3(0.45, 0.08, 0.056),
      new T.Vector3(0.62, -0.25, 0.056),
      new T.Vector3(0.84, -0.58, 0.056)
    ]),
    new T.CatmullRomCurve3([
      new T.Vector3(-0.92, -0.44, 0.056),
      new T.Vector3(-0.35, -0.44, 0.056),
      new T.Vector3(0.06, -0.18, 0.056),
      new T.Vector3(0.06, 0.34, 0.056),
      new T.Vector3(0.55, 0.44, 0.056),
      new T.Vector3(0.92, 0.44, 0.056)
    ]),
    new T.CatmullRomCurve3([
      new T.Vector3(-0.62, 0.68, 0.056),
      new T.Vector3(-0.18, 0.42, 0.056),
      new T.Vector3(0.28, 0.26, 0.056),
      new T.Vector3(0.4, -0.58, 0.056)
    ])
  ];
  const traceGlowMats = [];
  const pulseOrbs = [];
  for (const curve of pulseCurves) {
    const tubeGeo = new T.TubeGeometry(curve, 36, 0.011, 8, false);
    const tubeMat = new T.MeshStandardMaterial({
      color: 0xd7ad79,
      emissive: 0x72b8cb,
      emissiveIntensity: 0.35,
      metalness: 0.7,
      roughness: 0.25
    });
    pcbCore.add(new T.Mesh(tubeGeo, tubeMat));
    traceGlowMats.push(tubeMat);

    const orb = new T.Mesh(
      new T.SphereGeometry(0.036, 12, 12),
      new T.MeshBasicMaterial({ color: 0x9cf0ff })
    );
    pcbCore.add(orb);
    pulseOrbs.push({ mesh: orb, curve });
  }

  // Seat Avaneesh's real esp32_devkit.glb delicately as a removable daughter module
  const espDock = new T.Group();
  espDock.position.set(0.0, 0.0, 0.14);
  espDock.scale.setScalar(13.5);
  pcbCore.add(espDock);
  let espLedMat = null;
  gltfLoader.load(
    new URL("../../assets/esp32_devkit.glb", import.meta.url).href,
    (g) => {
      g.scene.rotation.x = Math.PI / 2;
      g.scene.traverse((o) => {
        if (o.isMesh && o.name === "led_pwr" && o.material) {
          espLedMat = o.material;
          if (espLedMat.emissive) espLedMat.emissive.setHex(0xff4234);
        }
      });
      espDock.add(g.scene);
    },
    undefined,
    () => {}
  );

  // Subtle formation spark burst particles around PCB
  const pcbSparks = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    const m = new T.Mesh(
      new T.SphereGeometry(0.022, 8, 8),
      new T.MeshBasicMaterial({ color: i % 2 ? 0x72b8cb : 0xffd28b, transparent: true, opacity: 0 })
    );
    pcbGroup.add(m);
    return { mesh: m, a, r: 0.55 + (i % 4) * 0.28, yOff: ((i % 5) - 2) * 0.16 };
  });

  // =========================================================================
  // ROLE 1 — EXPLODED-VIEW WEARABLE BIO-TRACKER / SMARTWATCH
  // =========================================================================
  const watchRig = new T.Group();
  wearableGroup.add(watchRig);

  const WW = 1.24;
  const WH = 1.46;
  const WR = 0.34;
  const tiMat = new T.MeshStandardMaterial({ color: 0xbfc7d1, metalness: 0.9, roughness: 0.22 });
  const darkHousingMat = new T.MeshStandardMaterial({ color: 0x181b21, metalness: 0.65, roughness: 0.32 });
  const strapMat = new T.MeshStandardMaterial({ color: 0x1c1e23, metalness: 0.08, roughness: 0.78 });

  // Layer 1: Sport Strap Lugs + Rear Machined Housing
  const wHousingLayer = new T.Group();
  watchRig.add(wHousingLayer);
  wHousingLayer.add(new T.Mesh(rrectSlab(WW - 0.04, WH - 0.04, WR - 0.02, 0.12, true), darkHousingMat));
  // Sculpted top & bottom fluorocarbon strap tails
  for (const dir of [-1, 1]) {
    const lug = new T.Mesh(rrectSlab(0.66, 0.72, 0.12, 0.07, true), strapMat);
    lug.position.set(0, dir * 1.02, -0.08);
    lug.rotation.x = dir * 0.34;
    wHousingLayer.add(lug);
    const pinBar = new T.Mesh(new T.CylinderGeometry(0.028, 0.028, 0.74, 16), tiMat);
    pinBar.rotation.z = Math.PI / 2;
    pinBar.position.set(0, dir * 0.72, -0.02);
    wHousingLayer.add(pinBar);
  }

  // Layer 2: Rear Optical PPG Heart-Rate & SpO2 Sensor Array
  const wOpticalLayer = new T.Group();
  watchRig.add(wOpticalLayer);
  const optDome = new T.Mesh(
    new T.CylinderGeometry(0.36, 0.42, 0.08, 36),
    new T.MeshPhysicalMaterial({ color: 0x0c1015, metalness: 0.25, roughness: 0.12, clearcoat: 0.9 })
  );
  optDome.rotation.x = Math.PI / 2;
  wOpticalLayer.add(optDome);
  const optRing = new T.Mesh(new T.TorusGeometry(0.37, 0.022, 12, 40), copperMat);
  optRing.position.z = 0.02;
  wOpticalLayer.add(optRing);
  const ppgLedGreen = new T.MeshStandardMaterial({ color: 0x45f29b, emissive: 0x45f29b, emissiveIntensity: 1.5 });
  const ppgLedRed = new T.MeshStandardMaterial({ color: 0xff5a52, emissive: 0xff5a52, emissiveIntensity: 1.1 });
  for (const [ox, oy, mat] of [[-0.14, 0, ppgLedGreen], [0.14, 0, ppgLedGreen], [0, 0.14, ppgLedRed]]) {
    const emitter = new T.Mesh(new T.BoxGeometry(0.09, 0.06, 0.05), mat);
    emitter.position.set(ox, oy, 0.045);
    wOpticalLayer.add(emitter);
  }
  const photodiode = new T.Mesh(new T.BoxGeometry(0.11, 0.11, 0.045), darkChipMat);
  photodiode.position.set(0, -0.12, 0.045);
  wOpticalLayer.add(photodiode);

  // Layer 3: Compact Li-Po Battery Pack
  const wBatteryLayer = new T.Group();
  watchRig.add(wBatteryLayer);
  const batSlab = new T.Mesh(rrectSlab(0.84, 0.92, 0.09, 0.11, true), darkChipMat);
  wBatteryLayer.add(batSlab);
  const batTex = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#191d24";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(215, 173, 121, 0.5)";
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.fillStyle = "#d7ad79";
    ctx.font = "600 24px monospace";
    ctx.textAlign = "center";
    ctx.fillText("LI-PO CELL", w / 2, 102);
    ctx.fillStyle = "#f2ede4";
    ctx.font = "700 32px monospace";
    ctx.fillText("380 mAh", w / 2, 148);
    ctx.fillStyle = "#72b8cb";
    ctx.font = "500 18px monospace";
    ctx.fillText("3.85V · 1.46Wh", w / 2, 192);
  });
  const batFace = new T.Mesh(new T.PlaneGeometry(0.76, 0.84), new T.MeshBasicMaterial({ map: batTex }));
  batFace.position.z = 0.074;
  wBatteryLayer.add(batFace);

  // Layer 4: Internal Bio-Sensor Mainboard PCB
  const wPcbLayer = new T.Group();
  watchRig.add(wPcbLayer);
  wPcbLayer.add(
    new T.Mesh(
      rrectSlab(0.96, 1.12, 0.22, 0.055, false),
      new T.MeshStandardMaterial({ color: 0x0c5540, roughness: 0.36, metalness: 0.22 })
    )
  );
  const bioSoc = new T.Mesh(new T.BoxGeometry(0.32, 0.32, 0.065), darkChipMat);
  bioSoc.position.set(0, 0.08, 0.045);
  wPcbLayer.add(bioSoc);
  for (let i = -2; i <= 2; i++) {
    const pad = new T.Mesh(new T.BoxGeometry(0.05, 0.022, 0.03), goldMat);
    pad.position.set(-0.22, 0.08 + i * 0.055, 0.035);
    const padR = pad.clone();
    padR.position.x = 0.22;
    wPcbLayer.add(pad, padR);
  }
  const flexCable = new T.Mesh(new T.BoxGeometry(0.18, 0.38, 0.018), copperMat);
  flexCable.position.set(0.18, -0.32, 0.038);
  wPcbLayer.add(flexCable);

  // Layer 5: Machined Brushed Titanium Bezel + Digital Crown
  const wBezelLayer = new T.Group();
  watchRig.add(wBezelLayer);
  wBezelLayer.add(new T.Mesh(rrectFrame(WW + 0.04, WH + 0.04, WR + 0.02, 0.11, 0.16), tiMat));
  const crown = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, 0.12, 24), copperMat);
  crown.rotation.z = Math.PI / 2;
  crown.position.set(WW / 2 + 0.08, 0.22, 0);
  wBezelLayer.add(crown);
  const sideBtn = new T.Mesh(new T.BoxGeometry(0.055, 0.26, 0.07), tiMat);
  sideBtn.position.set(WW / 2 + 0.05, -0.22, 0);
  wBezelLayer.add(sideBtn);

  // Layer 6: Glowing OLED Athlete Bio-Tracker Display
  const wDisplayLayer = new T.Group();
  watchRig.add(wDisplayLayer);
  wDisplayLayer.add(
    new T.Mesh(
      rrectSlab(WW - 0.14, WH - 0.14, WR - 0.06, 0.036, false),
      new T.MeshStandardMaterial({ color: 0x070a0e, roughness: 0.14, metalness: 0.4 })
    )
  );
  const watchOledTex = makeCanvasTex(512, 600, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(12, 12, w - 24, h - 24, 118);
    ctx.clip();
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#0b141a");
    bg.addColorStop(0.55, "#080b0f");
    bg.addColorStop(1, "#16110c");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Header
    ctx.fillStyle = "#72b8cb";
    ctx.font = "600 20px monospace";
    ctx.fillText("BIO-TRACKER · ATHLETE", 52, 82);

    // Primary HR & SpO2
    ctx.fillStyle = "#f2ede4";
    ctx.font = "700 84px sans-serif";
    ctx.fillText("142", 52, 186);
    ctx.fillStyle = "#d7ad79";
    ctx.font = "600 24px monospace";
    ctx.fillText("BPM", 215, 166);
    ctx.fillStyle = "#7cb897";
    ctx.font = "600 32px monospace";
    ctx.fillText("98%", 355, 162);
    ctx.fillStyle = "#a69e91";
    ctx.font = "500 18px monospace";
    ctx.fillText("SpO2", 358, 192);

    // ECG / Arrhythmia Waveform Card
    ctx.fillStyle = "rgba(255,255,255,0.045)";
    ctx.strokeStyle = "rgba(114,184,203,0.34)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(44, 224, w - 88, 180, 28);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#7cb897";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(64, 326);
    ctx.lineTo(126, 326);
    ctx.lineTo(148, 294);
    ctx.lineTo(166, 358);
    ctx.lineTo(192, 250);
    ctx.lineTo(216, 376);
    ctx.lineTo(238, 326);
    ctx.lineTo(312, 326);
    ctx.lineTo(334, 296);
    ctx.lineTo(356, 344);
    ctx.lineTo(378, 266);
    ctx.lineTo(400, 360);
    ctx.lineTo(422, 326);
    ctx.lineTo(448, 326);
    ctx.stroke();

    // Arrhythmia priority badge (verified roadmap insight!)
    ctx.fillStyle = "rgba(215,173,121,0.16)";
    ctx.strokeStyle = "rgba(215,173,121,0.55)";
    ctx.beginPath();
    ctx.roundRect(44, 434, w - 88, 72, 22);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#d7ad79";
    ctx.font = "600 20px monospace";
    ctx.fillText("● ARRHYTHMIA GUARD ACTIVE", 74, 478);

    ctx.restore();
  });
  const watchOledMesh = new T.Mesh(
    new T.PlaneGeometry(WW - 0.16, WH - 0.16),
    new T.MeshBasicMaterial({ map: watchOledTex, transparent: true })
  );
  watchOledMesh.position.z = 0.025;
  wDisplayLayer.add(watchOledMesh);

  // Layer 7: Curved Sapphire Protective Crystal Glass
  const wGlassLayer = new T.Group();
  watchRig.add(wGlassLayer);
  const sapphireMat = new T.MeshPhysicalMaterial({
    color: 0xdff5ff,
    metalness: 0.05,
    roughness: 0.06,
    transparent: true,
    opacity: 0.28,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    reflectivity: 1.0
  });
  wGlassLayer.add(new T.Mesh(rrectSlab(WW - 0.08, WH - 0.08, WR - 0.04, 0.028, true), sapphireMat));
  const glassSheen = new T.Mesh(
    new T.PlaneGeometry(WW - 0.22, WH - 0.22),
    new T.MeshBasicMaterial({
      map: makeCanvasTex(256, 256, (ctx, w, h) => {
        const g = ctx.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, "rgba(255,255,255,0.28)");
        g.addColorStop(0.32, "rgba(255,255,255,0.05)");
        g.addColorStop(0.6, "rgba(255,255,255,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }),
      transparent: true,
      depthWrite: false
    })
  );
  glassSheen.position.z = 0.028;
  wGlassLayer.add(glassSheen);

  // Subtle architectural explosion guide rails
  const guideMat = new T.LineBasicMaterial({ color: 0x72b8cb, transparent: true, opacity: 0 });
  const watchGuides = new T.Group();
  watchRig.add(watchGuides);
  for (const [gx, gy] of [[-0.48, -0.56], [0.48, -0.56], [-0.48, 0.56], [0.48, 0.56]]) {
    watchGuides.add(
      new T.Line(
        new T.BufferGeometry().setFromPoints([new T.Vector3(gx, gy, -1.35), new T.Vector3(gx, gy, 1.35)]),
        guideMat
      )
    );
  }

  // =========================================================================
  // ROLE 2 — ORIGINAL BLENDER SPILL MUG + CUSTOM VOLUMETRIC SHADER STEAM
  // =========================================================================
  const ceramicRig = new T.Group();
  ceramicRig.scale.setScalar(14.8);
  mugGroup.add(ceramicRig);

  // Subtle golden formation rings that collapse as mug materializes
  const mugFormRings = Array.from({ length: 4 }, (_, i) => {
    const ring = new T.Mesh(
      new T.TorusGeometry(0.65 + i * 0.14, 0.012, 10, 48),
      new T.MeshBasicMaterial({ color: 0xd7ad79, transparent: true, opacity: 0 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.35 + i * 0.28;
    mugGroup.add(ring);
    return ring;
  });

  const spillLogoTex = new T.TextureLoader().load(
    new URL("../../assets/spill-logo.png", import.meta.url).href
  );
  spillLogoTex.colorSpace = T.SRGBColorSpace;
  spillLogoTex.anisotropy = 4;

  const mugPartColors = {
    "Obsidian glaze": 0x161517,
    "Dark roast": 0x3b1808,
    "Warm transfer print": 0xe8c78d,
    Meniscus: 0x6b3210
  };
  let mugLoaded = false;
  fetch(new URL("../../assets/spill.json", import.meta.url).href)
    .then((res) => res.json())
    .then((parts) => {
      for (const [name, data] of Object.entries(parts)) {
        const geom = new T.BufferGeometry();
        const buf = new T.InterleavedBuffer(new Float32Array(data), 5);
        geom.setAttribute("position", new T.InterleavedBufferAttribute(buf, 3, 0));
        geom.setAttribute("uv", new T.InterleavedBufferAttribute(buf, 2, 3));
        geom.computeVertexNormals();

        const isArt = name === "SPILL | original deck artwork";
        const isGlaze = name === "Obsidian glaze";
        const isCoffee = name === "Dark roast" || name === "Meniscus";

        const mat = isGlaze
          ? new T.MeshPhysicalMaterial({
              color: mugPartColors[name],
              roughness: 0.18,
              metalness: 0.06,
              clearcoat: 0.92,
              clearcoatRoughness: 0.12,
              side: T.DoubleSide
            })
          : isArt
          ? new T.MeshStandardMaterial({
              color: 0xffffff,
              map: spillLogoTex,
              roughness: 0.24,
              metalness: 0.04,
              side: T.DoubleSide
            })
          : new T.MeshPhysicalMaterial({
              color: mugPartColors[name] ?? 0x222022,
              roughness: isCoffee ? 0.12 : 0.28,
              metalness: name === "Warm transfer print" ? 0.55 : 0.05,
              clearcoat: isCoffee ? 0.85 : 0.2,
              side: T.DoubleSide
            });

        const mesh = new T.Mesh(geom, mat);
        ceramicRig.add(mesh);
      }
      mugLoaded = true;
    })
    .catch(() => {});

  // Volumetric Shader Steam Ribbons (curling translucent wisps, zero polka dots!)
  const steamUniforms = {
    uTime: { value: 0 },
    uOpacity: { value: 0.52 }
  };
  const steamMat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.NormalBlending,
    uniforms: steamUniforms,
    vertexShader: `
      uniform float uTime;
      attribute float aPhase;
      varying vec2 vUv;
      varying float vPhase;
      void main() {
        vUv = uv;
        vPhase = aPhase;
        vec3 pos = position;
        float h = uv.y;
        float sway = sin(h * 4.5 - uTime * 1.45 + aPhase) * 0.18 * h;
        float drift = cos(h * 3.1 - uTime * 1.05 + aPhase * 1.7) * 0.10 * h;
        pos.x += sway;
        pos.z += drift;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;
      varying float vPhase;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }
      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.04;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec2 uv = vUv;
        float horiz = 1.0 - smoothstep(0.04, 0.50, abs(uv.x - 0.5));
        float vert = smoothstep(0.0, 0.22, uv.y) * (1.0 - smoothstep(0.52, 1.0, uv.y));
        float n = fbm(vec2(uv.x * 3.2 + sin(uv.y * 2.5 + vPhase) * 0.4, uv.y * 2.8 - uTime * 0.52 + vPhase));
        float wisp = smoothstep(0.28, 0.78, n) * horiz * vert;
        vec3 col = mix(vec3(0.95, 0.90, 0.82), vec3(0.84, 0.68, 0.48), uv.y * 0.35);
        gl_FragColor = vec4(col, wisp * uOpacity);
      }
    `
  });

  const steamGroup = new T.Group();
  steamGroup.position.set(0, 0.86, 0);
  mugGroup.add(steamGroup);
  for (let i = 0; i < 6; i++) {
    const geo = new T.PlaneGeometry(0.74, 1.55, 8, 22);
    const count = geo.attributes.position.count;
    const phases = new Float32Array(count).fill(i * 1.37);
    geo.setAttribute("aPhase", new T.BufferAttribute(phases, 1));
    const ribbon = new T.Mesh(geo, steamMat);
    ribbon.position.set((i - 2.5) * 0.08, 0.72, (i % 2 ? 0.08 : -0.08));
    ribbon.rotation.y = (i / 6) * Math.PI;
    steamGroup.add(ribbon);
  }

  // =========================================================================
  // ROLE 3 — DOBBY (SPRITESHEET) + 7-NODE LOCAL AI CAPABILITY CONSTELLATION
  // =========================================================================
  const aiConstellation = new T.Group();
  aiConstellation.position.set(0, 0.08, -0.55);
  aiGroup.add(aiConstellation);

  const aiNodes = AI_CAPABILITY_NODES.map((label, i) => {
    const angle = (i / AI_CAPABILITY_NODES.length) * Math.PI * 2 - Math.PI / 2;
    const rad = 1.62 + (i % 2) * 0.16;
    const pos = new T.Vector3(
      Math.cos(angle) * rad,
      Math.sin(angle) * (rad * 0.76) + 0.12,
      Math.sin(angle * 2.0) * 0.45
    );
    const isCyan = i % 2 === 0;
    const nodeMesh = new T.Mesh(
      new T.IcosahedronGeometry(0.115, 1),
      new T.MeshStandardMaterial({
        color: isCyan ? 0x72b8cb : 0xd7ad79,
        emissive: isCyan ? 0x3b869b : 0x7c4e24,
        emissiveIntensity: 0.75,
        metalness: 0.65,
        roughness: 0.24
      })
    );
    nodeMesh.position.copy(pos);
    aiConstellation.add(nodeMesh);

    // Subtle orbit ring around node
    const halo = new T.Mesh(
      new T.TorusGeometry(0.16, 0.008, 8, 24),
      new T.MeshBasicMaterial({ color: isCyan ? 0x72b8cb : 0xd7ad79, transparent: true, opacity: 0.48 })
    );
    halo.position.copy(pos);
    aiConstellation.add(halo);

    // Connection filament to center
    const lineGeo = new T.BufferGeometry().setFromPoints([new T.Vector3(0, -0.05, 0), pos]);
    const line = new T.Line(
      lineGeo,
      new T.LineBasicMaterial({ color: isCyan ? 0x72b8cb : 0xd7ad79, transparent: true, opacity: 0.34 })
    );
    aiConstellation.add(line);

    // Traveling data pulse along link
    const pulse = new T.Mesh(
      new T.SphereGeometry(0.032, 8, 8),
      new T.MeshBasicMaterial({ color: isCyan ? 0xb4f3ff : 0xffe0aa })
    );
    aiConstellation.add(pulse);

    return { label, basePos: pos, mesh: nodeMesh, halo, pulse, phase: i * 0.91 };
  });

  // Connect adjacent nodes in a clean subtle constellation loop
  for (let i = 0; i < aiNodes.length; i++) {
    const a = aiNodes[i].basePos;
    const b = aiNodes[(i + 1) % aiNodes.length].basePos;
    const ringLine = new T.Line(
      new T.BufferGeometry().setFromPoints([a, b]),
      new T.LineBasicMaterial({ color: 0x72b8cb, transparent: true, opacity: 0.16 })
    );
    aiConstellation.add(ringLine);
  }

  // Dobby character sprite (192x208 grid, 9 rows: row 0=idle/blink, row 3=waving, row 4=jumping)
  const dobbyRig = new T.Group();
  aiGroup.add(dobbyRig);

  const dobbyCanvas = document.createElement("canvas");
  dobbyCanvas.width = 192;
  dobbyCanvas.height = 208;
  const dobbyCtx = dobbyCanvas.getContext("2d");
  const dobbyTex = new T.CanvasTexture(dobbyCanvas);
  dobbyTex.colorSpace = T.SRGBColorSpace;
  dobbyTex.magFilter = T.NearestFilter;
  dobbyTex.minFilter = T.LinearFilter;

  let dobbyReady = false;
  let lastDobbyKey = "";
  const dobbyImg = new Image();
  dobbyImg.onload = () => {
    dobbyReady = true;
    lastDobbyKey = "";
  };
  dobbyImg.src = new URL("../../assets/dobby-spritesheet.webp", import.meta.url).href;

  const dobbySprite = new T.Mesh(
    new T.PlaneGeometry(1.92, 2.08),
    new T.MeshBasicMaterial({ map: dobbyTex, transparent: true, alphaTest: 0.02 })
  );
  dobbySprite.position.set(-0.04, -0.18, 0.72);
  dobbyRig.add(dobbySprite);

  // Two clean editorial speech bubbles: "Hi! 👋" -> "I'm Dobby."
  function makeBubbleTex(text) {
    return makeCanvasTex(360, 170, (ctx, w, h) => {
      ctx.fillStyle = "rgba(246, 239, 226, 0.96)";
      ctx.strokeStyle = "#d7ad79";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(16, 14, w - 32, 112, 54);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(86, 122);
      ctx.lineTo(50, 162);
      ctx.lineTo(126, 122);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#12151a";
      ctx.font = "600 48px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, w / 2, 70);
    });
  }
  const bubbleHiTex = makeBubbleTex("Hi! 👋");
  const bubbleNameTex = makeBubbleTex("I’m Dobby.");
  const bubbleMat = new T.MeshBasicMaterial({ map: bubbleHiTex, transparent: true, opacity: 0 });
  const hiBubble = new T.Mesh(new T.PlaneGeometry(1.38, 0.65), bubbleMat);
  hiBubble.position.set(0.76, 1.05, 0.95);
  dobbyRig.add(hiBubble);

  // Dobby greeting state machine: wave ONCE on arrival, then calm idle + occasional blink, re-wave on hover/click!
  let dobbyWaveClock = 0;
  let dobbyWasActive = false;
  let dobbyGreetingPhase = 0; // 0 = Hi!, 1 = I'm Dobby., 2 = quiet idle

  function triggerDobbyGreet() {
    dobbyWaveClock = 2.4;
    dobbyGreetingPhase = 0;
  }

  // Interactive click/hover trigger on the prop canvas when Dobby is visible
  el.addEventListener("pointerenter", () => {
    if (dobbyWasActive && dobbyWaveClock <= 0) triggerDobbyGreet();
  });
  el.addEventListener("click", () => {
    if (dobbyWasActive) triggerDobbyGreet();
  });

  // =========================================================================
  // ROLE 4 — SCENE 08 CONVERGENCE: ALL 4 MINIATURES ORBITING TOGETHER
  // =========================================================================
  const miniPcb = new T.Mesh(
    new T.BoxGeometry(0.62, 0.44, 0.05),
    new T.MeshStandardMaterial({ color: 0x0e583e, metalness: 0.25, roughness: 0.35 })
  );
  const miniPcbChip = new T.Mesh(new T.BoxGeometry(0.18, 0.18, 0.06), darkChipMat);
  miniPcbChip.position.z = 0.035;
  miniPcb.add(miniPcbChip);

  const miniWatch = new T.Mesh(rrectSlab(0.42, 0.5, 0.12, 0.12, true), tiMat);
  const miniWatchFace = new T.Mesh(
    new T.PlaneGeometry(0.32, 0.38),
    new T.MeshBasicMaterial({ color: 0x10232b })
  );
  miniWatchFace.position.z = 0.08;
  miniWatch.add(miniWatchFace);

  const miniMug = new T.Group();
  const miniCup = new T.Mesh(
    new T.CylinderGeometry(0.22, 0.19, 0.42, 24),
    new T.MeshPhysicalMaterial({ color: 0x181719, roughness: 0.16, clearcoat: 0.9 })
  );
  const miniHandle = new T.Mesh(new T.TorusGeometry(0.12, 0.032, 10, 20), copperMat);
  miniHandle.position.set(0.22, 0, 0);
  miniMug.add(miniCup, miniHandle);

  const miniAi = new T.Mesh(
    new T.OctahedronGeometry(0.24, 1),
    new T.MeshStandardMaterial({
      color: 0x72b8cb,
      emissive: 0x357f96,
      emissiveIntensity: 0.9,
      metalness: 0.7,
      roughness: 0.2
    })
  );
  const quartetItems = [miniPcb, miniWatch, miniMug, miniAi];
  quartetGroup.add(...quartetItems);

  // =========================================================================
  // DOM CALLOUT PILLS (Product thinking labels & AI capability labels)
  // =========================================================================
  const productTagEls = PRODUCT_CALLOUTS.map((item) => {
    const tag = document.createElement("span");
    tag.className = "aw-prop-tag aw-prop-tag--product";
    tag.textContent = item.label;
    tag.hidden = true;
    calloutLayer.append(tag);
    return { el: tag, item };
  });

  const aiTagEls = AI_CAPABILITY_NODES.map((label) => {
    const tag = document.createElement("span");
    tag.className = "aw-prop-tag aw-prop-tag--ai";
    tag.textContent = label;
    tag.hidden = true;
    calloutLayer.append(tag);
    return { el: tag, label };
  });

  const projVec = new T.Vector3();
  function projectToPct(worldPos) {
    projVec.copy(worldPos).project(cam);
    return {
      x: (projVec.x * 0.5 + 0.5) * 100,
      y: (-projVec.y * 0.5 + 0.5) * 100
    };
  }

  let prevTime = 0;

  return {
    el,
    triggerDobbyGreet,
    render(role, t, p, x, y, size, opacity, optsFrame = {}) {
      const dt = Math.min(0.05, Math.max(0, t - prevTime));
      prevTime = t;

      const visible = role >= 0 && opacity > 0.01;
      el.hidden = !visible;
      if (!visible) {
        dobbyWasActive = false;
        return;
      }

      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.opacity = String(opacity);
      el.style.pointerEvents = role === 3 ? "auto" : "none";
      el.style.cursor = role === 3 ? "pointer" : "default";

      groups.forEach((g, idx) => {
        g.visible = idx === role;
      });

      // Dynamic role-tuned lighting color temperature
      if (role === 0) {
        rimLight.color.setHex(0x72b8cb);
        fillLight.color.setHex(0x9bd6eb);
      } else if (role === 1) {
        rimLight.color.setHex(0xd7ad79);
        fillLight.color.setHex(0xb8dce8);
      } else if (role === 2) {
        rimLight.color.setHex(0xffbe7a);
        fillLight.color.setHex(0xd7ad79);
      } else if (role === 3) {
        rimLight.color.setHex(0x72b8cb);
        fillLight.color.setHex(0x72b8cb);
      } else {
        rimLight.color.setHex(0xd7ad79);
        fillLight.color.setHex(0x9ec8dc);
      }

      // Contact shadow scales subtly with float height
      palmShadow.position.y = role === 2 ? -1.16 : -1.28;
      palmShadow.scale.setScalar(role === 2 ? 0.85 : 0.95 + 0.05 * Math.sin(t * 2.2));
      palmShadow.material.opacity = 0.65 * opacity;

      // --- ROLE 0: ELECTRICAL ENGINEER PCB ---
      if (role === 0) {
        const settle = Math.min(1, p * 1.45);
        pcbCore.rotation.set(
          0.62 - 0.1 * settle,
          -0.38 + 0.34 * Math.sin(t * 0.72),
          -0.12 + 0.04 * Math.cos(t * 0.6)
        );
        pcbCore.position.y = -0.08 + 0.06 * Math.sin(t * 1.9);
        pcbCore.scale.setScalar(0.74 + 0.26 * settle);

        // ESP32 daughterboard seats gently onto the PCB
        espDock.position.z = 0.14 + (1 - settle) * 0.65;
        if (espLedMat) {
          espLedMat.emissiveIntensity = settle > 0.6 ? 1.4 + 1.1 * Math.sin(t * 4.5) : 0.15;
        }

        // Animated electrical pulses along traces + sequential LED illumination
        pulseOrbs.forEach(({ mesh, curve }, idx) => {
          const u = (t * 0.42 + idx * 0.33) % 1;
          curve.getPointAt(u, mesh.position);
          const s = 0.8 + 0.4 * Math.sin(t * 12 + idx);
          mesh.scale.setScalar(s);
        });
        const seqStep = Math.floor(t * 3.2) % pcbLeds.length;
        pcbLeds.forEach((mat, idx) => {
          mat.emissiveIntensity = idx === seqStep ? 2.4 : 0.32 + 0.18 * Math.sin(t * 3 + idx);
        });

        // Formation sparks flare when entering scene (p < 0.38)
        const sparkLife = Math.max(0, 1 - p * 2.6);
        pcbSparks.forEach((sp, idx) => {
          sp.mesh.visible = sparkLife > 0.02;
          if (sp.mesh.visible) {
            const rad = sp.r * (0.4 + (1 - sparkLife) * 1.35);
            sp.mesh.position.set(
              Math.cos(sp.a + t * 2) * rad,
              sp.yOff + (1 - sparkLife) * 0.45,
              Math.sin(sp.a + t * 2) * rad * 0.5
            );
            sp.mesh.material.opacity = sparkLife * 0.9;
          }
        });
      }

      // --- ROLE 1: EXPLODED WEARABLE BIO-TRACKER ---
      if (role === 1) {
        // Assemble briefly (0..0.22), then smoothly explode layers apart (0.22..0.95)
        const explode = Math.max(0, Math.min(1, (p - 0.14) / 0.68));
        const breathe = explode * (0.94 + 0.06 * Math.sin(t * 1.9));
        watchRig.rotation.set(
          -0.26 + 0.06 * Math.sin(t * 0.8),
          0.56 + 0.2 * Math.sin(t * 0.65),
          -0.08
        );
        watchRig.position.y = 0.02 + 0.05 * Math.sin(t * 1.8);
        watchRig.scale.setScalar(0.92);

        wHousingLayer.position.z = -0.18 - 1.02 * breathe;
        wOpticalLayer.position.z = -0.10 - 0.66 * breathe;
        wBatteryLayer.position.z = -0.04 - 0.32 * breathe;
        wPcbLayer.position.z = 0.02 + 0.04 * breathe;
        wBezelLayer.position.z = 0.07 + 0.40 * breathe;
        wDisplayLayer.position.z = 0.11 + 0.76 * breathe;
        wGlassLayer.position.z = 0.15 + 1.08 * breathe;

        watchGuides.scale.z = Math.max(0.001, breathe);
        guideMat.opacity = 0.42 * breathe;

        // Pulse optical PPG green/red sensors
        ppgLedGreen.emissiveIntensity = 1.1 + 0.9 * Math.sin(t * 5.2);
        ppgLedRed.emissiveIntensity = 0.9 + 0.6 * Math.cos(t * 3.8);

        // Reveal subtle product-thinking callout labels cleanly on the left flank (never crossing Avaneesh's face/chest!)
        const showTags = explode > 0.34 && !optsFrame.isMobile;
        productTagEls.forEach(({ el: tag }, idx) => {
          tag.hidden = !showTags;
          if (!showTags) return;
          const tagAlpha = Math.max(0, Math.min(1, (explode - 0.34 - idx * 0.06) / 0.24));
          tag.style.opacity = String(tagAlpha);
          tag.style.left = "4%";
          tag.style.top = `${20 + idx * 19}%`;
        });
      } else {
        productTagEls.forEach(({ el: tag }) => {
          tag.hidden = true;
        });
      }

      // --- ROLE 2: ORIGINAL BLENDER SPILL MUG + SHADER STEAM ---
      if (role === 2) {
        const settle = Math.min(1, p * 1.55);
        // Handle positioned naturally to right, original SPILL logo facing visitor!
        mugGroup.rotation.set(0.24, 0.48 + 0.18 * Math.sin(t * 0.8), 0);
        mugGroup.position.y = -0.52 + (1 - settle) * 0.42 + 0.03 * Math.sin(t * 1.7);
        ceramicRig.scale.setScalar(14.8 * (0.78 + 0.22 * settle));

        // Golden ring formation collapses cleanly on arrival
        const ringAlpha = Math.max(0, 1 - p * 2.5);
        mugFormRings.forEach((ring, i) => {
          ring.visible = ringAlpha > 0.02;
          if (ring.visible) {
            ring.scale.setScalar(1 + ringAlpha * 0.55);
            ring.rotation.z = t * (i % 2 ? 1.1 : -1.1);
            ring.material.opacity = ringAlpha * 0.65;
          }
        });

        steamUniforms.uTime.value = t;
        steamUniforms.uOpacity.value = 0.56 * settle;
      }

      // --- ROLE 3: DOBBY + LOCAL AI CAPABILITY CONSTELLATION ---
      if (role === 3) {
        if (!dobbyWasActive) {
          dobbyWasActive = true;
          triggerDobbyGreet();
        }
        if (dobbyWaveClock > 0) {
          dobbyWaveClock = Math.max(0, dobbyWaveClock - dt);
        }

        // Choose authentic sprite row & frame:
        // Arrival bounce -> single natural wave (row 3) -> calm idle breathing & blinking (row 0)
        if (dobbyReady) {
          let row = 0;
          let frame = 0;
          if (p < 0.16) {
            // Gentle arrival hop (jumping row 4)
            row = 4;
            frame = Math.min(4, Math.floor((p / 0.16) * 5));
          } else if (dobbyWaveClock > 0.05) {
            // Natural greeting wave once (row 3: frames 0, 1, 2, 1, 2, 1, 0, 3)
            row = 3;
            const waveSeq = [0, 1, 2, 1, 2, 1, 0, 3];
            const progress = 1 - dobbyWaveClock / 2.4;
            frame = waveSeq[Math.min(waveSeq.length - 1, Math.floor(progress * waveSeq.length))];
          } else {
            // Calm idle breathing + occasional blinking (row 0, frame 2 is eyes-closed blink!)
            row = 0;
            const idleSeq = [0, 0, 0, 1, 0, 0, 2, 0, 3, 4, 5, 0, 0, 1, 0, 0];
            frame = idleSeq[Math.floor(t * 2.4) % idleSeq.length];
          }
          const key = `${row}:${frame}`;
          if (key !== lastDobbyKey) {
            lastDobbyKey = key;
            dobbyCtx.clearRect(0, 0, 192, 208);
            dobbyCtx.drawImage(dobbyImg, frame * 192, row * 208, 192, 208, 0, 0, 192, 208);
            dobbyTex.needsUpdate = true;
          }
        }

        // Gentle arrival bounce & subtle breathing/head-bob
        const arriveBounce = p < 0.2 ? Math.sin((p / 0.2) * Math.PI) * 0.24 : 0;
        dobbySprite.position.y = -0.18 + arriveBounce + 0.045 * Math.sin(t * 2.4);
        dobbySprite.rotation.z = 0.025 * Math.sin(t * 1.4);

        // Greeting speech bubble transitions cleanly: "Hi! 👋" -> "I'm Dobby."
        const showName = dobbyWaveClock < 1.15 && p > 0.35;
        const desiredTex = showName ? bubbleNameTex : bubbleHiTex;
        if (bubbleMat.map !== desiredTex) {
          bubbleMat.map = desiredTex;
          bubbleMat.needsUpdate = true;
        }
        const bubbleVis = Math.max(0, Math.min(1, (p - 0.08) / 0.18));
        bubbleMat.opacity = bubbleVis;
        hiBubble.position.y = 1.06 + 0.04 * Math.sin(t * 2.4 + 0.7);
        hiBubble.rotation.z = 0.03 * Math.sin(t * 3.1);

        // Animate AI constellation nodes & pulses
        aiConstellation.rotation.y = 0.22 * Math.sin(t * 0.55);
        aiConstellation.rotation.x = 0.12 * Math.cos(t * 0.48);
        aiConstellation.updateMatrixWorld();

        const showAiLabels = !optsFrame.isMobile && p > 0.2;
        // Pre-balanced non-overlapping orbital label anchors clear of Dobby's body and Avaneesh's face
        const aiLabelAnchors = [
          [14, 14], // Local inference
          [56, 8],  // Ollama
          [78, 28], // Reasoning
          [76, 56], // Tool calling
          [66, 82], // MCP
          [14, 78], // Human approval
          [6, 46]   // Agent workflows
        ];
        aiNodes.forEach((node, idx) => {
          const pulseU = (t * 0.55 + node.phase) % 1;
          node.pulse.position.lerpVectors(new T.Vector3(0, -0.05, 0), node.basePos, pulseU);
          node.halo.rotation.x = t * 1.2 + idx;
          node.halo.rotation.y = t * 0.8;

          const tagObj = aiTagEls[idx];
          tagObj.el.hidden = !showAiLabels;
          if (showAiLabels) {
            const [ax, ay] = aiLabelAnchors[idx % aiLabelAnchors.length];
            const driftX = Math.sin(t * 0.9 + idx) * 1.4;
            const driftY = Math.cos(t * 0.8 + idx) * 1.4;
            tagObj.el.style.left = `${(ax + driftX).toFixed(1)}%`;
            tagObj.el.style.top = `${(ay + driftY).toFixed(1)}%`;
            tagObj.el.style.opacity = String(Math.min(1, (p - 0.2) * 3.2) * 0.92);
          }
        });
      } else {
        dobbyWasActive = false;
        aiTagEls.forEach(({ el: tag }) => {
          tag.hidden = true;
        });
      }

      // --- ROLE 4: SCENE 08 MINIATURE QUARTET CONVERGENCE ---
      if (role === 4) {
        const radius = 0.85 * (1 - Math.max(0, p - 0.55) * 0.9);
        quartetItems.forEach((item, idx) => {
          const a = t * 1.25 + (idx * Math.PI) / 2;
          item.position.set(
            Math.cos(a) * radius,
            Math.sin(a * 1.5) * 0.22 + 0.05,
            Math.sin(a) * radius * 0.65
          );
          item.rotation.y = t * 1.3 + idx;
          item.rotation.x = 0.25;
        });
      }

      renderer.render(scene, cam);
    },
    dispose() {
      renderer.dispose();
    }
  };
}

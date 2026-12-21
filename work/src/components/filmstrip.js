import * as T from "./three.module.min.js";

/**
 * Physical 3D Cinematic Filmstrip Ribbon (Three.js CatmullRomCurve3 + Custom Ribbon BufferGeometry)
 * - Dark translucent celluloid body
 * - Fine champagne-gold metallic edge rails
 * - Crisp sprocket perforations along both tracks
 * - Subtle frame gates & warm specular reflections
 * - Scroll-controlled drawRange unrolling out of the palm into the S-shaped project showcase
 */

function createFilmTexture() {
  const w = 256;
  const h = 512;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");

  // Dark translucent celluloid base
  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0.0, "rgba(215, 173, 121, 0.92)");
  grad.addColorStop(0.032, "rgba(184, 117, 66, 0.65)");
  grad.addColorStop(0.055, "rgba(18, 16, 15, 0.92)");
  grad.addColorStop(0.5, "rgba(26, 23, 20, 0.84)");
  grad.addColorStop(0.945, "rgba(18, 16, 15, 0.92)");
  grad.addColorStop(0.968, "rgba(184, 117, 66, 0.65)");
  grad.addColorStop(1.0, "rgba(215, 173, 121, 0.92)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle warm gloss highlight down the center celluloid track
  const gloss = ctx.createLinearGradient(0, 0, w, 0);
  gloss.addColorStop(0.18, "rgba(255, 255, 255, 0)");
  gloss.addColorStop(0.46, "rgba(242, 237, 228, 0.06)");
  gloss.addColorStop(0.54, "rgba(215, 173, 121, 0.09)");
  gloss.addColorStop(0.82, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = gloss;
  ctx.fillRect(0, 0, w, h);

  // Inner subtle champagne-gold rail lines bordering sprocket tracks
  ctx.fillStyle = "rgba(215, 173, 121, 0.34)";
  ctx.fillRect(36, 0, 2, h);
  ctx.fillRect(w - 38, 0, 2, h);

  // Crisp sprocket perforations on left & right tracks (punch out darker/transparent cutouts)
  const holes = 8;
  const step = h / holes;
  for (let i = 0; i < holes; i++) {
    const y = i * step + step * 0.24;
    const hh = step * 0.48;
    for (const x of [13, w - 29]) {
      ctx.fillStyle = "rgba(6, 6, 7, 0.95)";
      ctx.beginPath();
      ctx.roundRect(x, y, 16, hh, 4);
      ctx.fill();
      ctx.strokeStyle = "rgba(215, 173, 121, 0.48)";
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }
  }

  // Subtle horizontal frame divider bars
  ctx.fillStyle = "rgba(215, 173, 121, 0.14)";
  ctx.fillRect(38, 0, w - 76, 2);
  ctx.fillRect(38, h / 2, w - 76, 2);

  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.wrapS = T.ClampToEdgeWrapping;
  tex.wrapT = T.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Builds a smooth parallel-transport 3D ribbon BufferGeometry along a CatmullRomCurve3
 * with physical thickness (front + back + bevel sheen) and continuous UVs.
 */
function buildRibbonGeometry(curve, segments, halfWidth, twistFn) {
  const positions = new Float32Array((segments + 1) * 2 * 3);
  const normals = new Float32Array((segments + 1) * 2 * 3);
  const uvs = new Float32Array((segments + 1) * 2 * 2);
  const indices = new Uint32Array(segments * 6);

  const up = new T.Vector3(0, 0, 1);
  const pt = new T.Vector3();
  const tan = new T.Vector3();
  const side = new T.Vector3();
  const norm = new T.Vector3();
  const q = new T.Quaternion();

  const totalLen = curve.getLength();

  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    curve.getPointAt(u, pt);
    curve.getTangentAt(u, tan).normalize();

    // Parallel-transport perpendicular width vector in screen-aligned frame
    side.crossVectors(up, tan);
    if (side.lengthSq() < 1e-5) side.set(1, 0, 0);
    side.normalize();

    // Gentle cinematic helical twist along the S-curve so light catches the ribbon!
    const twist = twistFn ? twistFn(u) : 0;
    if (Math.abs(twist) > 1e-4) {
      q.setFromAxisAngle(tan, twist);
      side.applyQuaternion(q);
    }
    norm.crossVectors(tan, side).normalize();

    const vIdx = i * 2;
    const lx = pt.x - side.x * halfWidth;
    const ly = pt.y - side.y * halfWidth;
    const lz = pt.z - side.z * halfWidth;
    const rx = pt.x + side.x * halfWidth;
    const ry = pt.y + side.y * halfWidth;
    const rz = pt.z + side.z * halfWidth;

    positions[vIdx * 3 + 0] = lx;
    positions[vIdx * 3 + 1] = ly;
    positions[vIdx * 3 + 2] = lz;
    positions[(vIdx + 1) * 3 + 0] = rx;
    positions[(vIdx + 1) * 3 + 1] = ry;
    positions[(vIdx + 1) * 3 + 2] = rz;

    normals[vIdx * 3 + 0] = norm.x;
    normals[vIdx * 3 + 1] = norm.y;
    normals[vIdx * 3 + 2] = norm.z;
    normals[(vIdx + 1) * 3 + 0] = norm.x;
    normals[(vIdx + 1) * 3 + 1] = norm.y;
    normals[(vIdx + 1) * 3 + 2] = norm.z;

    const vCoord = (u * totalLen) / (halfWidth * 4.2);
    uvs[vIdx * 2 + 0] = 0;
    uvs[vIdx * 2 + 1] = vCoord;
    uvs[(vIdx + 1) * 2 + 0] = 1;
    uvs[(vIdx + 1) * 2 + 1] = vCoord;

    if (i < segments) {
      const a = vIdx;
      const b = vIdx + 1;
      const c = vIdx + 2;
      const d = vIdx + 3;
      const tIdx = i * 6;
      indices[tIdx + 0] = a;
      indices[tIdx + 1] = b;
      indices[tIdx + 2] = c;
      indices[tIdx + 3] = b;
      indices[tIdx + 4] = d;
      indices[tIdx + 5] = c;
    }
  }

  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.BufferAttribute(positions, 3));
  geo.setAttribute("normal", new T.BufferAttribute(normals, 3));
  geo.setAttribute("uv", new T.BufferAttribute(uvs, 2));
  geo.setIndex(new T.BufferAttribute(indices, 1));
  return geo;
}

/**
 * Hero Stage 3D Unrolling Filmstrip (Scene 10: unrolls directly from the palm down the viewport)
 */
export function createHeroRibbon(container) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.domElement.className = "aw-hero-ribbon-canvas";
  container.prepend(renderer.domElement);

  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(42, 1, 0.1, 100);
  cam.position.set(0, 0, 14);

  const key = new T.DirectionalLight(0xffebd4, 2.4);
  key.position.set(5, 6, 10);
  const warm = new T.DirectionalLight(0xd7ad79, 1.8);
  warm.position.set(-6, -4, 6);
  const cool = new T.DirectionalLight(0x72b8cb, 0.85);
  cool.position.set(4, -5, -4);
  scene.add(key, warm, cool, new T.AmbientLight(0xffffff, 0.55));

  const filmTex = createFilmTexture();
  const ribbonMat = new T.MeshPhysicalMaterial({
    map: filmTex,
    transparent: true,
    opacity: 0.94,
    roughness: 0.24,
    metalness: 0.35,
    clearcoat: 0.65,
    clearcoatRoughness: 0.2,
    side: T.DoubleSide
  });

  const SEGMENTS = 180;
  let mesh = null;
  let lastKey = "";

  function rebuild(w, h, palmX, palmY) {
    const keyStr = `${Math.round(w)}:${Math.round(h)}:${Math.round(palmX)}:${Math.round(palmY)}`;
    if (keyStr === lastKey && mesh) return;
    lastKey = keyStr;

    renderer.setSize(w, h, false);
    cam.aspect = w / Math.max(1, h);
    cam.updateProjectionMatrix();

    // Convert screen coordinates to world coordinates at z = 0
    const visH = 2 * Math.tan(T.MathUtils.degToRad(cam.fov / 2)) * cam.position.z;
    const visW = visH * cam.aspect;
    const toWorld = (sx, sy, z = 0) =>
      new T.Vector3(
        (sx / w - 0.5) * visW,
        -(sy / h - 0.5) * visH,
        z
      );

    const amp = Math.min(w * (w < 700 ? 0.25 : 0.27), 270);
    const pts = [];
    // Pure, unmistakable single-stroke continuous S-curve sweeping cleanly down from top-center to #projects!
    const steps = 16;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps; // 0 (top) -> 1 (bottom exiting straight into #projects center!)
      // Classic smooth S-wave: starts top-center -> sweeps smoothly RIGHT -> CENTER -> LEFT -> CENTER-EXIT
      const sWave = Math.sin(u * Math.PI * 2.0 - Math.PI * 0.12) * Math.sin(u * Math.PI * 0.92 + 0.14);
      const sx = w * 0.5 + sWave * amp;
      const sy = h * (0.08 + u * 0.90);
      const sz = Math.cos(u * Math.PI * 2.0) * 0.42;
      pts.push(toWorld(sx, sy, sz));
    }

    const curve = new T.CatmullRomCurve3(pts, false, "catmullrom", 0.5);
    const halfW = (w < 700 ? 0.34 : 0.44) * (visH / 10.7);
    const geo = buildRibbonGeometry(curve, SEGMENTS, halfW, (u) => Math.sin(u * Math.PI * 2.0) * 0.22);

    if (mesh) {
      mesh.geometry.dispose();
      mesh.geometry = geo;
    } else {
      mesh = new T.Mesh(geo, ribbonMat);
      scene.add(mesh);
    }
  }

  return {
    render(w, h, palmX, palmY, progress, opacity, time) {
      const visible = opacity > 0.01 && progress > 0.005;
      renderer.domElement.style.opacity = visible ? String(opacity) : "0";
      if (!visible) return;
      rebuild(w, h, palmX, palmY);
      if (!mesh) return;
      const drawTris = Math.floor(SEGMENTS * Math.min(1, progress)) * 6;
      mesh.geometry.setDrawRange(0, drawTris);
      filmTex.offset.y = -time * 0.08;
      renderer.render(scene, cam);
    },
    dispose() {
      if (mesh) mesh.geometry.dispose();
      ribbonMat.dispose();
      filmTex.dispose();
      renderer.dispose();
    }
  };
}

/**
 * Editorial Showcase S-Shaped Filmstrip (Scene 11: continuous curved cinema ribbon threading behind alternating project frames)
 * Uses high-DPI 2D layered cinema rendering with physically shaded celluloid curvature, sprocket perforations,
 * champagne-gold metallic edge rails, warm specular reflection, and scroll-progressive unroll!
 */
export function createShowcaseFilmstrip(sectionEl, gridEl) {
  const canvas = document.createElement("canvas");
  canvas.className = "aw-showcase-ribbon";
  canvas.setAttribute("aria-hidden", "true");
  sectionEl.prepend(canvas);
  const ctx = canvas.getContext("2d");

  let samples = [];
  let cachedW = 0;
  let cachedH = 0;
  let unrollProgress = 0;

  function sampleCatmullRom(pts, stepsPerSeg) {
    const out = [];
    const n = pts.length;
    if (n < 2) return out;
    for (let i = 0; i < n - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(n - 1, i + 2)];
      for (let s = 0; s < stepsPerSeg; s++) {
        const t = s / stepsPerSeg;
        const t2 = t * t;
        const t3 = t2 * t;
        const x =
          0.5 *
          (2 * p1.x +
            (-p0.x + p2.x) * t +
            (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
            (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
        const y =
          0.5 *
          (2 * p1.y +
            (-p0.y + p2.y) * t +
            (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
            (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);
        out.push({ x, y });
      }
    }
    out.push(pts[n - 1]);
    return out;
  }

  function rebuildPath() {
    const rect = sectionEl.getBoundingClientRect();
    const w = Math.max(320, Math.round(rect.width));
    const h = Math.max(400, Math.round(sectionEl.scrollHeight));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    cachedW = w;
    cachedH = h;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cards = [...gridEl.children];
    const isMobile = w < 760;
    const pts = [{ x: w * 0.5, y: 0 }];

    cards.forEach((card, i) => {
      const cr = card.getBoundingClientRect();
      const cy = cr.top - rect.top + cr.height * 0.5;
      // Place ribbon control point gracefully along the center-spine alternating curve so it stitches between left & right frames!
      const swing = isMobile ? w * 0.20 : Math.min(w * 0.16, 175);
      const dir = i % 2 === 0 ? -1 : 1;
      pts.push({ x: w * 0.5 + dir * swing, y: cy });
    });
    pts.push({ x: w * 0.5, y: h - 24 });

    samples = sampleCatmullRom(pts, 28);
    draw();
  }

  function draw() {
    if (!samples.length) return;
    ctx.clearRect(0, 0, cachedW, cachedH);

    const isMobile = cachedW < 760;
    const halfW = isMobile ? 16 : 24;
    const count = Math.max(2, Math.floor(samples.length * Math.max(0.08, unrollProgress)));

    // Precompute smooth normals & left/right ribbon borders
    const leftPts = [];
    const rightPts = [];
    const innerLeft = [];
    const innerRight = [];
    for (let i = 0; i < count; i++) {
      const prev = samples[Math.max(0, i - 1)];
      const next = samples[Math.min(samples.length - 1, i + 1)];
      const dx = next.x - prev.x;
      const dy = next.y - prev.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const p = samples[i];
      leftPts.push({ x: p.x - nx * halfW, y: p.y - ny * halfW });
      rightPts.push({ x: p.x + nx * halfW, y: p.y + ny * halfW });
      innerLeft.push({ x: p.x - nx * (halfW - 5.5), y: p.y - ny * (halfW - 5.5) });
      innerRight.push({ x: p.x + nx * (halfW - 5.5), y: p.y + ny * (halfW - 5.5) });
    }

    // 1. Soft dark depth shadow beneath ribbon
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(samples[0].x, samples[0].y);
    for (let i = 1; i < count; i++) ctx.lineTo(samples[i].x, samples[i].y);
    ctx.strokeStyle = "rgba(0, 0, 0, 0.55)";
    ctx.lineWidth = halfW * 2 + 16;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.filter = "blur(8px)";
    ctx.stroke();
    ctx.restore();

    // 2. Dark translucent celluloid ribbon body
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(leftPts[0].x, leftPts[0].y);
    for (let i = 1; i < count; i++) ctx.lineTo(leftPts[i].x, leftPts[i].y);
    for (let i = count - 1; i >= 0; i--) ctx.lineTo(rightPts[i].x, rightPts[i].y);
    ctx.closePath();
    const fillGrad = ctx.createLinearGradient(0, 0, cachedW, cachedH * 0.5);
    fillGrad.addColorStop(0, "rgba(24, 20, 17, 0.86)");
    fillGrad.addColorStop(0.5, "rgba(17, 15, 14, 0.82)");
    fillGrad.addColorStop(1, "rgba(26, 21, 17, 0.86)");
    ctx.fillStyle = fillGrad;
    ctx.fill();
    ctx.restore();

    // 3. Fine champagne-gold outer rails & subtle inner specular tracks
    const strokePolyline = (arr, color, width) => {
      ctx.beginPath();
      ctx.moveTo(arr[0].x, arr[0].y);
      for (let i = 1; i < arr.length; i++) ctx.lineTo(arr[i].x, arr[i].y);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.stroke();
    };
    strokePolyline(leftPts, "rgba(215, 173, 121, 0.62)", 1.5);
    strokePolyline(rightPts, "rgba(215, 173, 121, 0.62)", 1.5);
    strokePolyline(innerLeft, "rgba(215, 173, 121, 0.16)", 0.8);
    strokePolyline(innerRight, "rgba(215, 173, 121, 0.16)", 0.8);

    // 4. Crisp cinema sprocket perforations spaced evenly by arc length along both rails
    let distAcc = 0;
    const holeSpacing = isMobile ? 16 : 19;
    const holeOffset = halfW - 3.2;
    for (let i = 1; i < count; i++) {
      const p0 = samples[i - 1];
      const p1 = samples[i];
      const segLen = Math.hypot(p1.x - p0.x, p1.y - p0.y);
      distAcc += segLen;
      if (distAcc >= holeSpacing) {
        distAcc -= holeSpacing;
        const ang = Math.atan2(p1.y - p0.y, p1.x - p0.x);
        const nx = -Math.sin(ang);
        const ny = Math.cos(ang);
        for (const sign of [-1, 1]) {
          ctx.save();
          ctx.translate(p1.x + nx * holeOffset * sign, p1.y + ny * holeOffset * sign);
          ctx.rotate(ang);
          ctx.fillStyle = "#090909";
          ctx.strokeStyle = "rgba(215, 173, 121, 0.42)";
          ctx.lineWidth = 0.75;
          ctx.beginPath();
          ctx.roundRect(-3.6, -1.7, 7.2, 3.4, 1.1);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    // 5. Warm glowing leading edge cap as the ribbon unrolls
    if (unrollProgress < 0.995 && count > 2) {
      const tip = samples[count - 1];
      const g = ctx.createRadialGradient(tip.x, tip.y, 1, tip.x, tip.y, halfW * 1.4);
      g.addColorStop(0, "rgba(215, 173, 121, 0.45)");
      g.addColorStop(1, "rgba(215, 173, 121, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(tip.x, tip.y, halfW * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function syncScroll() {
    const r = sectionEl.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    // Unroll smoothly ahead of the reader's gaze down the entire showcase
    const target = Math.max(0.12, Math.min(1, (vh * 0.78 - r.top) / Math.max(1, r.height * 0.88)));
    if (Math.abs(target - unrollProgress) > 0.002) {
      unrollProgress = target;
      draw();
    }
  }

  const ro = new ResizeObserver(() => {
    rebuildPath();
    syncScroll();
  });
  ro.observe(sectionEl);
  ro.observe(gridEl);
  window.addEventListener("scroll", syncScroll, { passive: true });
  requestAnimationFrame(() => {
    rebuildPath();
    syncScroll();
  });

  return {
    refresh() {
      rebuildPath();
      syncScroll();
    },
    dispose() {
      ro.disconnect();
      window.removeEventListener("scroll", syncScroll);
    }
  };
}

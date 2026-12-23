import * as THREE from 'three';

/**
 * Procedural low-poly cel-shaded character factory & Haikyuu!! volleyball
 * animation module for SMORS CAFE (Three.js 0.160.0).
 *
 * All characters face +Z locally with feet resting strictly at local y = 0.
 * Place Hollow Knight at y = 0.42 with mode 'bench' to seat naturally on the
 * wooden bench. Place Cinnamoroll at desired air height with 'referee'/'float'.
 */

// ---------------------------------------------------------------------------
// Internal helpers: math, resource tracking, toon materials, outlines
// ---------------------------------------------------------------------------

function clamp01(v) {
  if (!Number.isFinite(v)) return 0;
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0 || 1));
  return t * t * (3 - 2 * t);
}

function easeOutCubic(t) {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}

function easeInOutQuad(t) {
  const x = clamp01(t);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

function createTracker() {
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();

  return {
    geo(g) {
      if (g) geometries.add(g);
      return g;
    },
    mat(m) {
      if (m) materials.add(m);
      return m;
    },
    tex(t) {
      if (t) textures.add(t);
      return t;
    },
    dispose() {
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
      for (const t of textures) t.dispose();
      geometries.clear();
      materials.clear();
      textures.clear();
    },
  };
}

function makeToonMaterial(tracker, toonMap, color, extra = {}) {
  const mat = new THREE.MeshToonMaterial({
    color,
    gradientMap: toonMap || null,
    ...extra,
  });
  return tracker.mat(mat);
}

function makeOutlineMaterial(tracker, color, extra = {}) {
  const mat = new THREE.MeshBasicMaterial({
    color,
    side: THREE.BackSide,
    ...extra,
  });
  return tracker.mat(mat);
}

function createMesh(geo, mat, { castShadow = true, receiveShadow = true } = {}) {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  return mesh;
}

/**
 * Adds a subtle inverted-hull cel outline child sharing the parent geometry.
 */
function addOutline(mesh, outlineMat, scale = 1.055) {
  const outline = new THREE.Mesh(mesh.geometry, outlineMat);
  if (Array.isArray(scale)) {
    outline.scale.set(scale[0], scale[1], scale[2]);
  } else {
    outline.scale.setScalar(scale);
  }
  outline.castShadow = false;
  outline.receiveShadow = false;
  mesh.add(outline);
  return outline;
}

function ellipsoidZ(x, y, rx, ry, rz, offset = 0) {
  const t = 1 - (x * x) / (rx * rx) - (y * y) / (ry * ry);
  return Math.sqrt(Math.max(0.001, t)) * rz + offset;
}

function saveRest(obj) {
  if (!obj) return;
  obj.userData.restPos = obj.position.clone();
  obj.userData.restRot = obj.rotation.clone();
  obj.userData.restScale = obj.scale.clone();
}

function resetToRest(obj) {
  if (!obj || !obj.userData.restPos) return;
  obj.position.copy(obj.userData.restPos);
  obj.rotation.copy(obj.userData.restRot);
  obj.scale.copy(obj.userData.restScale);
}

function finalizeCharacterRest(charObj) {
  if (charObj.parts.root) saveRest(charObj.parts.root);
  for (const key of Object.keys(charObj.parts)) {
    const val = charObj.parts[key];
    if (Array.isArray(val)) {
      for (const item of val) saveRest(item);
    } else if (val && val.isObject3D) {
      saveRest(val);
    }
  }
  return charObj;
}

function resetRigToRest(parts) {
  for (const key of Object.keys(parts)) {
    const val = parts[key];
    if (Array.isArray(val)) {
      for (let i = 0; i < val.length; i++) resetToRest(val[i]);
    } else if (val && val.isObject3D) {
      resetToRest(val);
    }
  }
}

// ---------------------------------------------------------------------------
// Internal helpers: procedural canvas textures
// ---------------------------------------------------------------------------

function makeCanvasTexture(tracker, width, height, drawFn, { crisp = false } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (crisp) {
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
  } else {
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = 4;
  }
  tex.needsUpdate = true;
  return tracker.tex(tex);
}

/**
 * Generates a sporty volleyball jersey texture (collar trim, side panels,
 * piping, hem band). Numbers are rendered via curved front/back decal patches
 * so they never split across UV seams or mirror.
 */
function createJerseyTexture(
  tracker,
  {
    base = '#F28C28',
    trim = '#2A2220',
    piping = '#FFFFFF',
    sideColor = '#2A2220',
    vNeck = true,
  } = {}
) {
  return makeCanvasTexture(tracker, 256, 256, (ctx, w, h) => {
    // Base fabric color
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);

    // Subtle woven horizontal athletic sheen bands
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    for (let y = 0; y < h; y += 16) {
      ctx.fillRect(0, y, w, 4);
    }

    // Side panels centered at u = 0.25 and u = 0.75 (for rotated cylinder/lathe where front = 0.5 or 0.0)
    // Placing panels at both side azimuths works seamlessly for CylinderGeometry and LatheGeometry.
    const panelW = 34;
    for (const cx of [w * 0.25, w * 0.75]) {
      ctx.fillStyle = sideColor;
      ctx.fillRect(cx - panelW / 2, 0, panelW, h);
      ctx.fillStyle = piping;
      ctx.fillRect(cx - panelW / 2 - 4, 0, 4, h);
      ctx.fillRect(cx + panelW / 2, 0, 4, h);
    }

    // Top collar band + crisp piping
    ctx.fillStyle = trim;
    ctx.fillRect(0, 0, w, 26);
    ctx.fillStyle = piping;
    ctx.fillRect(0, 26, w, 5);

    // Bottom hem band + piping
    ctx.fillStyle = trim;
    ctx.fillRect(0, h - 24, w, 24);
    ctx.fillStyle = piping;
    ctx.fillRect(0, h - 29, w, 5);

    // Subtle Karasuno-style chest collar tab centered at +Z front seam (u = 0 / u = 1)
    if (vNeck) {
      ctx.fillStyle = trim;
      ctx.fillRect(0, 0, w * 0.08, 42);
      ctx.fillRect(w * 0.92, 0, w * 0.08, 42);
      ctx.fillStyle = piping;
      ctx.fillRect(0, 26, w * 0.06, 6);
      ctx.fillRect(w * 0.94, 26, w * 0.06, 6);
    }
  });
}

/**
 * Generates a high-contrast transparent athletic jersey numeral badge.
 */
function createNumberBadgeTexture(
  tracker,
  numberStr,
  {
    fill = '#FFFFFF',
    stroke = '#2A2220',
    accentBar = null,
    subLabel = null,
  } = {}
) {
  return makeCanvasTexture(tracker, 256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);

    // Subtle athletic top bar (like classic Japanese school volleyball jerseys)
    if (accentBar) {
      ctx.fillStyle = accentBar;
      ctx.fillRect(w * 0.22, h * 0.12, w * 0.56, 14);
    }

    if (subLabel) {
      ctx.font = '900 28px "Arial Black", "Impact", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 7;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = stroke;
      ctx.strokeText(subLabel, w / 2, h * 0.22);
      ctx.fillStyle = fill;
      ctx.fillText(subLabel, w / 2, h * 0.22);
    }

    // Crisp chunky jersey numeral
    const isDouble = numberStr.length >= 2;
    const fontSize = isDouble ? 156 : 174;
    ctx.font = `900 ${fontSize}px "Arial Black", "Impact", "Trebuchet MS", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;

    const cy = subLabel ? h * 0.57 : h * 0.52;

    // Thick outer contrast stroke for instant silhouette readability
    ctx.lineWidth = isDouble ? 24 : 26;
    ctx.strokeStyle = stroke;
    ctx.strokeText(numberStr, w / 2, cy);

    // Clean inner fill
    ctx.fillStyle = fill;
    ctx.fillText(numberStr, w / 2, cy);
  });
}

/**
 * Generates crisp vertical black-and-white stripes for Cinnamoroll's referee vest.
 */
function createRefereeStripeTexture(tracker, stripes = 14) {
  return makeCanvasTexture(
    tracker,
    256,
    256,
    (ctx, w, h) => {
      const bandW = w / stripes;
      for (let i = 0; i < stripes; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#1C1F26' : '#FFFFFF';
        ctx.fillRect(Math.floor(i * bandW), 0, Math.ceil(bandW) + 1, h);
      }
      // Crisp black collar and hem trim
      ctx.fillStyle = '#1C1F26';
      ctx.fillRect(0, 0, w, 24);
      ctx.fillRect(0, h - 22, w, 22);
      ctx.fillStyle = '#E8EDF5';
      ctx.fillRect(0, 24, w, 4);
      ctx.fillRect(0, h - 26, w, 4);
    },
    { crisp: false }
  );
}

/**
 * Generates a delicate cracked-ivory texture for Hollow Knight's mask.
 * SphereGeometry maps u = 0.25 to +Z (front face).
 */
function createCrackedMaskTexture(tracker) {
  return makeCanvasTexture(tracker, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#F0EDE4';
    ctx.fillRect(0, 0, w, h);

    // Subtle soft bone vignette around edges
    const grad = ctx.createRadialGradient(w * 0.25, h * 0.45, 18, w * 0.25, h * 0.5, w * 0.52);
    grad.addColorStop(0, 'rgba(255,253,248,0.45)');
    grad.addColorStop(1, 'rgba(182,175,160,0.32)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Hairline mask cracks on brow/cheek aligned to SphereGeometry front face (u = 0.25)
    ctx.strokeStyle = 'rgba(42,38,34,0.72)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const drawCrack = (pts) => {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();
    };

    // Forehead crack
    drawCrack([
      [w * 0.265, h * 0.18],
      [w * 0.28, h * 0.27],
      [w * 0.255, h * 0.34],
      [w * 0.272, h * 0.41],
    ]);
    // Tiny fork
    drawCrack([
      [w * 0.28, h * 0.27],
      [w * 0.305, h * 0.31],
    ]);
    // Subtle cheek crack
    drawCrack([
      [w * 0.195, h * 0.56],
      [w * 0.182, h * 0.63],
      [w * 0.198, h * 0.69],
    ]);
  });
}

// ---------------------------------------------------------------------------
// Internal helpers: procedural geometry builders
// ---------------------------------------------------------------------------

/**
 * Builds a curved front-facing decal patch hugging any radial profile `radiusAtY(y)`.
 * Placed centered at theta = 0 (+Z). Duplicate with rotation.y = Math.PI for back (-Z).
 */
function buildCurvedDecalGeo(
  tracker,
  yMin,
  yMax,
  arcRad,
  radiusAtY,
  { zScale = 1.0, offset = 0.011, segX = 12, segY = 8 } = {}
) {
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let iy = 0; iy <= segY; iy++) {
    const v = iy / segY;
    const y = lerp(yMin, yMax, v);
    const r = radiusAtY(y) + offset;

    for (let ix = 0; ix <= segX; ix++) {
      const u = ix / segX;
      const theta = lerp(-arcRad * 0.5, arcRad * 0.5, u);
      const x = Math.sin(theta) * r;
      const z = Math.cos(theta) * r * zScale;
      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  const stride = segX + 1;
  for (let iy = 0; iy < segY; iy++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iy * stride + ix;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, b, c);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return tracker.geo(geo);
}

function attachJerseyNumbers(tracker, toonMap, parent, geo, numberStr, badgeOpts = {}) {
  const tex = createNumberBadgeTexture(tracker, numberStr, badgeOpts);
  const mat = makeToonMaterial(tracker, toonMap, '#FFFFFF', {
    map: tex,
    transparent: true,
    alphaTest: 0.14,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  const front = createMesh(geo, mat, { castShadow: false, receiveShadow: false });
  parent.add(front);

  const back = createMesh(geo, mat, { castShadow: false, receiveShadow: false });
  back.rotation.y = Math.PI;
  parent.add(back);

  return { front, back, mat, tex };
}

function buildPaddleEarShape(length, baseHalfW, tipHalfW) {
  const s = new THREE.Shape();
  s.moveTo(0, baseHalfW);
  s.bezierCurveTo(
    length * 0.35, baseHalfW * 1.15,
    length * 0.78, tipHalfW * 1.28,
    length, tipHalfW * 0.15
  );
  s.quadraticCurveTo(length * 1.06, 0, length, -tipHalfW * 0.15);
  s.bezierCurveTo(
    length * 0.78, -tipHalfW * 1.28,
    length * 0.35, -baseHalfW * 1.15,
    0, -baseHalfW
  );
  s.quadraticCurveTo(-baseHalfW * 0.55, 0, 0, baseHalfW);
  return s;
}

function buildTaperedHornGeometry(tracker, points, radii, tubularSegs = 20, radialSegs = 10) {
  const curve = new THREE.CatmullRomCurve3(points);
  const frames = curve.computeFrenetFrames(tubularSegs, false);

  const positions = [];
  const uvs = [];
  const indices = [];
  const vertex = new THREE.Vector3();

  for (let i = 0; i <= tubularSegs; i++) {
    const u = i / tubularSegs;
    const p = curve.getPointAt(u);
    const N = frames.normals[i];
    const B = frames.binormals[i];

    const rf = u * (radii.length - 1);
    const r0 = Math.floor(rf);
    const r1 = Math.min(radii.length - 1, r0 + 1);
    const rt = rf - r0;
    const radius = lerp(radii[r0], radii[r1], rt);

    for (let j = 0; j <= radialSegs; j++) {
      const v = j / radialSegs;
      const theta = v * Math.PI * 2;
      const cos = Math.cos(theta);
      const sin = Math.sin(theta);

      vertex.set(
        p.x + radius * (cos * N.x + sin * B.x * 0.78),
        p.y + radius * (cos * N.y + sin * B.y * 0.78),
        p.z + radius * (cos * N.z + sin * B.z * 0.78)
      );
      positions.push(vertex.x, vertex.y, vertex.z);
      uvs.push(v, u);
    }
  }

  const stride = radialSegs + 1;
  for (let i = 0; i < tubularSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return tracker.geo(geo);
}

function buildWebbedFoot(tracker, footMat, outlineMat, footH = 0.055, width = 0.16, length = 0.24) {
  const foot = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(-width * 0.32, -length * 0.28);
  s.quadraticCurveTo(-width * 0.62, length * 0.25, -width * 0.52, length * 0.62);
  s.quadraticCurveTo(-width * 0.26, length * 0.72, -width * 0.16, length * 0.56);
  s.quadraticCurveTo(0, length * 0.84, width * 0.16, length * 0.56);
  s.quadraticCurveTo(width * 0.26, length * 0.72, width * 0.52, length * 0.62);
  s.quadraticCurveTo(width * 0.62, length * 0.25, width * 0.32, -length * 0.28);
  s.quadraticCurveTo(0, -length * 0.44, -width * 0.32, -length * 0.28);

  const geo = tracker.geo(
    new THREE.ExtrudeGeometry(s, {
      depth: footH * 0.72,
      bevelEnabled: true,
      bevelThickness: footH * 0.14,
      bevelSize: 0.012,
      bevelSegments: 2,
      curveSegments: 6,
    })
  );
  geo.rotateX(Math.PI / 2);
  geo.computeBoundingBox();
  geo.translate(0, -geo.boundingBox.min.y, 0.03);

  const mesh = createMesh(geo, footMat);
  if (outlineMat) addOutline(mesh, outlineMat, 1.07);
  foot.add(mesh);
  return foot;
}

function buildMouthArc(tracker, points, radius, mat) {
  const curve = new THREE.QuadraticBezierCurve3(points[0], points[1], points[2]);
  const geo = tracker.geo(new THREE.TubeGeometry(curve, 10, radius, 6, false));
  return createMesh(geo, mat, { castShadow: false, receiveShadow: false });
}

function evalProfile(profile, y) {
  if (y <= profile[0].y) return profile[0].x;
  for (let i = 1; i < profile.length; i++) {
    if (y <= profile[i].y) {
      const a = profile[i - 1];
      const b = profile[i];
      const t = (y - a.y) / (b.y - a.y || 1);
      return lerp(a.x, b.x, t);
    }
  }
  return profile[profile.length - 1].x;
}

// ---------------------------------------------------------------------------
// 1. Pompompurin — Spiker Protagonist (#10 Karasuno-inspired orange/navy-espresso)
// ---------------------------------------------------------------------------

function buildPompompurin(tracker, toonMap) {
  const group = new THREE.Group();
  group.name = 'pompompurin';
  const root = new THREE.Group();
  group.add(root);

  const furMat = makeToonMaterial(tracker, toonMap, '#F4D378');
  const beretMat = makeToonMaterial(tracker, toonMap, '#6E3F24');
  const darkMat = makeToonMaterial(tracker, toonMap, '#3B2418');
  const blushMat = makeToonMaterial(tracker, toonMap, '#F497A9');
  const glintMat = makeToonMaterial(tracker, toonMap, '#FFFFFF', {
    emissive: '#FFFFFF',
    emissiveIntensity: 0.4,
  });
  const trimMat = makeToonMaterial(tracker, toonMap, '#2A2220');
  const orangeMat = makeToonMaterial(tracker, toonMap, '#F28C28');
  const whiteMat = makeToonMaterial(tracker, toonMap, '#FFFFFF');
  const outlineMat = makeOutlineMaterial(tracker, '#4E301F');

  // Plump pear-shaped golden body base
  const bodyProfile = [
    new THREE.Vector2(0.001, 0.12),
    new THREE.Vector2(0.24, 0.13),
    new THREE.Vector2(0.39, 0.23),
    new THREE.Vector2(0.43, 0.39),
    new THREE.Vector2(0.39, 0.56),
    new THREE.Vector2(0.31, 0.68),
    new THREE.Vector2(0.18, 0.72),
    new THREE.Vector2(0.001, 0.73),
  ];
  const bodyGeo = tracker.geo(new THREE.LatheGeometry(bodyProfile, 24));
  bodyGeo.scale(1.0, 1.0, 0.93);
  const body = createMesh(bodyGeo, furMat);
  addOutline(body, outlineMat, 1.042);
  root.add(body);

  // Subtle Karasuno-inspired orange/navy-espresso volleyball shorts band
  const shortsProfile = [
    new THREE.Vector2(0.315, 0.165),
    new THREE.Vector2(0.402, 0.23),
    new THREE.Vector2(0.422, 0.295),
    new THREE.Vector2(0.415, 0.315),
  ];
  const shortsGeo = tracker.geo(new THREE.LatheGeometry(shortsProfile, 24));
  shortsGeo.scale(1.0, 1.0, 0.935);
  const shorts = createMesh(shortsGeo, trimMat);
  addOutline(shorts, outlineMat, 1.032);
  root.add(shorts);

  // Karasuno-inspired orange jersey torso shell over the golden body
  const jerseyProfile = [
    new THREE.Vector2(0.425, 0.295),
    new THREE.Vector2(0.440, 0.39),
    new THREE.Vector2(0.402, 0.56),
    new THREE.Vector2(0.324, 0.675),
    new THREE.Vector2(0.225, 0.71),
  ];
  const jerseyGeo = tracker.geo(new THREE.LatheGeometry(jerseyProfile, 24));
  jerseyGeo.scale(1.0, 1.0, 0.935);
  const jerseyTex = createJerseyTexture(tracker, {
    base: '#F28C28',
    trim: '#2A2220',
    piping: '#FFFFFF',
    sideColor: '#2A2220',
  });
  const jerseyMat = makeToonMaterial(tracker, toonMap, '#FFFFFF', { map: jerseyTex });
  const jersey = createMesh(jerseyGeo, jerseyMat);
  addOutline(jersey, outlineMat, 1.035);
  root.add(jersey);

  // Crisp #10 jersey collar ring for extra anime silhouette pop
  const collarGeo = tracker.geo(new THREE.TorusGeometry(0.235, 0.024, 8, 22));
  collarGeo.rotateX(Math.PI / 2);
  collarGeo.scale(1.0, 1.0, 0.92);
  const collar = createMesh(collarGeo, trimMat, { castShadow: false, receiveShadow: false });
  collar.position.set(0, 0.695, 0);
  root.add(collar);

  // Crisp procedural #10 on front & back hugging the curved jersey torso
  const numGeo = buildCurvedDecalGeo(
    tracker,
    0.34,
    0.625,
    1.18,
    (y) => evalProfile(jerseyProfile, y),
    { zScale: 0.935, offset: 0.012 }
  );
  attachJerseyNumbers(tracker, toonMap, root, numGeo, '10', {
    fill: '#FFFFFF',
    stroke: '#2A2220',
    accentBar: '#2A2220',
  });

  // Plump rounded head (pivots cleanly at neck y = 0.62)
  const head = new THREE.Group();
  head.position.set(0, 0.62, 0.01);
  root.add(head);

  const headRx = 0.36;
  const headRy = 0.295;
  const headRz = 0.33;
  const headCenterY = 0.20;

  const headGeo = tracker.geo(new THREE.SphereGeometry(1, 22, 16));
  headGeo.scale(headRx, headRy, headRz);
  const headMesh = createMesh(headGeo, furMat);
  headMesh.position.y = headCenterY;
  addOutline(headMesh, outlineMat, 1.045);
  head.add(headMesh);

  // Iconic flat brown beret with curved stem & button tip
  const beretGroup = new THREE.Group();
  beretGroup.position.set(0, headCenterY + headRy - 0.03, -0.01);
  beretGroup.rotation.set(-0.04, 0, -0.055);
  head.add(beretGroup);

  const beretProfile = [
    new THREE.Vector2(0.001, -0.025),
    new THREE.Vector2(0.17, -0.025),
    new THREE.Vector2(0.275, 0.012),
    new THREE.Vector2(0.285, 0.045),
    new THREE.Vector2(0.22, 0.088),
    new THREE.Vector2(0.10, 0.108),
    new THREE.Vector2(0.001, 0.112),
  ];
  const beretGeo = tracker.geo(new THREE.LatheGeometry(beretProfile, 22));
  const beretMesh = createMesh(beretGeo, beretMat);
  addOutline(beretMesh, outlineMat, 1.055);
  beretGroup.add(beretMesh);

  const stemCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, 0.10, 0),
    new THREE.Vector3(0.008, 0.145, -0.01),
    new THREE.Vector3(0.025, 0.175, -0.012)
  );
  const stemGeo = tracker.geo(new THREE.TubeGeometry(stemCurve, 8, 0.028, 8, false));
  const stemMesh = createMesh(stemGeo, beretMat);
  addOutline(stemMesh, outlineMat, 1.18);
  beretGroup.add(stemMesh);

  const stemTipGeo = tracker.geo(new THREE.SphereGeometry(0.034, 10, 8));
  const stemTip = createMesh(stemTipGeo, beretMat);
  stemTip.position.set(0.025, 0.175, -0.012);
  addOutline(stemTip, outlineMat, 1.16);
  beretGroup.add(stemTip);

  // Floppy golden side ears
  const earShape = buildPaddleEarShape(0.42, 0.095, 0.115);
  const earGeo = tracker.geo(
    new THREE.ExtrudeGeometry(earShape, {
      depth: 0.085,
      bevelEnabled: true,
      bevelThickness: 0.038,
      bevelSize: 0.028,
      bevelSegments: 2,
      curveSegments: 8,
    })
  );
  earGeo.center();
  earGeo.translate(0.19, 0, 0);

  const leftEar = new THREE.Group();
  leftEar.position.set(0.28, headCenterY + 0.13, 0.0);
  leftEar.rotation.set(0.06, -0.08, -1.08);
  const leftEarMesh = createMesh(earGeo, furMat);
  addOutline(leftEarMesh, outlineMat, 1.06);
  leftEar.add(leftEarMesh);
  head.add(leftEar);

  const rightEarGeo = tracker.geo(earGeo.clone());
  rightEarGeo.rotateY(Math.PI);

  const rightEar = new THREE.Group();
  rightEar.position.set(-0.28, headCenterY + 0.13, 0.0);
  rightEar.rotation.set(0.06, 0.08, 1.08);
  const rightEarMesh = createMesh(rightEarGeo, furMat);
  addOutline(rightEarMesh, outlineMat, 1.06);
  rightEar.add(rightEarMesh);
  head.add(rightEar);

  // Determined, joyful protagonist eyes + anime glints + subtle determined brows
  const eyeGeo = tracker.geo(new THREE.SphereGeometry(0.039, 12, 10));
  eyeGeo.scale(0.92, 1.08, 0.55);
  const glintGeo = tracker.geo(new THREE.SphereGeometry(0.014, 8, 8));
  const browGeo = tracker.geo(new THREE.CapsuleGeometry(0.012, 0.055, 4, 8));
  browGeo.rotateZ(Math.PI / 2);

  const eyeY = 0.035;
  const eyeX = 0.145;
  for (const sign of [-1, 1]) {
    const ex = sign * eyeX;
    const ez = ellipsoidZ(ex, eyeY, headRx, headRy, headRz, 0.008);
    const eye = createMesh(eyeGeo, darkMat, { castShadow: false, receiveShadow: false });
    eye.position.set(ex, headCenterY + eyeY, ez);
    head.add(eye);

    const glint = createMesh(glintGeo, glintMat, { castShadow: false, receiveShadow: false });
    glint.position.set(ex - sign * 0.01, headCenterY + eyeY + 0.014, ez + 0.02);
    head.add(glint);

    // Subtle heroic determined eyebrow angled lightly inward
    const brow = createMesh(browGeo, beretMat, { castShadow: false, receiveShadow: false });
    brow.position.set(ex, headCenterY + eyeY + 0.068, ellipsoidZ(ex, eyeY + 0.068, headRx, headRy, headRz, 0.008));
    brow.rotation.z = sign * 0.24;
    brow.rotation.y = sign * 0.34;
    head.add(brow);
  }

  // Oval brown nose
  const noseGeo = tracker.geo(new THREE.SphereGeometry(0.038, 12, 10));
  noseGeo.scale(1.22, 0.82, 0.55);
  const noseY = -0.015;
  const nose = createMesh(noseGeo, darkMat, { castShadow: false, receiveShadow: false });
  nose.position.set(0, headCenterY + noseY, ellipsoidZ(0, noseY, headRx, headRy, headRz, 0.012));
  head.add(nose);

  // Cute joyful 'w' mouth
  const mZ0 = ellipsoidZ(0, -0.055, headRx, headRy, headRz, 0.01);
  const mZ1 = ellipsoidZ(0.04, -0.088, headRx, headRy, headRz, 0.012);
  const mZ2 = ellipsoidZ(0.078, -0.056, headRx, headRy, headRz, 0.012);
  head.add(
    buildMouthArc(
      tracker,
      [
        new THREE.Vector3(0, headCenterY - 0.042, mZ0),
        new THREE.Vector3(0.036, headCenterY - 0.095, mZ1),
        new THREE.Vector3(0.078, headCenterY - 0.056, mZ2),
      ],
      0.012,
      darkMat
    )
  );
  head.add(
    buildMouthArc(
      tracker,
      [
        new THREE.Vector3(0, headCenterY - 0.042, mZ0),
        new THREE.Vector3(-0.036, headCenterY - 0.095, mZ1),
        new THREE.Vector3(-0.078, headCenterY - 0.056, mZ2),
      ],
      0.012,
      darkMat
    )
  );

  // Rosy pink blush cheeks
  const blushGeo = tracker.geo(new THREE.SphereGeometry(0.052, 12, 8));
  blushGeo.scale(1.3, 0.72, 0.35);
  const blushY = -0.025;
  const blushX = 0.22;
  for (const sign of [-1, 1]) {
    const bx = sign * blushX;
    const blush = createMesh(blushGeo, blushMat, { castShadow: false, receiveShadow: false });
    blush.position.set(bx, headCenterY + blushY, ellipsoidZ(bx, blushY, headRx, headRy, headRz, 0.004));
    blush.rotation.y = sign * 0.56;
    head.add(blush);
  }

  // Arms with sporty Karasuno-style short jersey sleeve & trim cuff
  const armGeo = tracker.geo(new THREE.CapsuleGeometry(0.092, 0.16, 6, 12));
  armGeo.translate(0, -0.09, 0);
  const sleeveGeo = tracker.geo(new THREE.CylinderGeometry(0.102, 0.11, 0.11, 12));
  const cuffGeo = tracker.geo(new THREE.TorusGeometry(0.106, 0.015, 6, 12));
  cuffGeo.rotateX(Math.PI / 2);

  const buildArm = (sign) => {
    const arm = new THREE.Group();
    arm.position.set(sign * 0.32, 0.57, 0.04);
    arm.rotation.set(0.12, 0, sign * 0.58);
    const armMesh = createMesh(armGeo, furMat);
    addOutline(armMesh, outlineMat, 1.07);
    arm.add(armMesh);

    const sleeve = createMesh(sleeveGeo, orangeMat);
    sleeve.position.y = -0.02;
    addOutline(sleeve, outlineMat, 1.06);
    arm.add(sleeve);

    const cuff = createMesh(cuffGeo, trimMat, { castShadow: false, receiveShadow: false });
    cuff.position.y = -0.072;
    arm.add(cuff);

    // Subtle white wristband near paw for spiker charm
    const band = createMesh(
      tracker.geo(new THREE.TorusGeometry(0.088, 0.012, 6, 12)),
      whiteMat,
      { castShadow: false, receiveShadow: false }
    );
    band.rotation.x = Math.PI / 2;
    band.position.y = -0.145;
    arm.add(band);

    return arm;
  };

  const leftArm = buildArm(1);
  root.add(leftArm);
  const rightArm = buildArm(-1);
  root.add(rightArm);

  // Stubby golden legs + iconic low-poly toon athletic court sneakers resting strictly at local y = 0
  const gumSoleMat = makeToonMaterial(tracker, toonMap, '#DCBA7D');
  const creamMidMat = makeToonMaterial(tracker, toonMap, '#F7F3EA');

  const legY = 0.19;
  const calfGeo = tracker.geo(new THREE.CapsuleGeometry(0.088, 0.06, 6, 12));
  calfGeo.translate(0, 0.012, 0.005);

  // Shared analytical court sneaker footprint (heel z = -0.115 -> toe z = +0.185)
  const shoeZMin = -0.115;
  const shoeZMax = 0.185;
  const shoeLen = shoeZMax - shoeZMin;
  const shoeHalfWidth = (z, scale = 1.0) => {
    const u = clamp01((z - shoeZMin) / shoeLen);
    if (u <= 0 || u >= 1) return 0;
    return 0.165 * Math.pow(u, 0.42) * Math.pow(1 - u, 0.36) * scale;
  };
  const upperSlope = (z) => {
    const u = clamp01((z - shoeZMin) / shoeLen);
    return lerp(1.0, 0.56, easeInOutQuad(smoothstep(0.32, 0.96, u)));
  };
  const upperRawH = 0.082;
  const upperEffH = upperRawH + 0.012;
  const upperBaseY = 0.042;
  const upperWallX = (z, y, baseY = upperBaseY, rawH = upperEffH, scale = 0.99) => {
    const ny = clamp01((y - baseY) / Math.max(0.001, rawH * upperSlope(z)));
    return shoeHalfWidth(z, scale) * (1 - 0.14 * ny * ny);
  };
  const makeShoeFootprintShape = (scale = 1.0, clipMinZ = shoeZMin, clipMaxZ = shoeZMax, steps = 16) => {
    const shape = new THREE.Shape();
    const z0 = clamp01((clipMinZ - shoeZMin) / shoeLen) * shoeLen + shoeZMin;
    const z1 = clamp01((clipMaxZ - shoeZMin) / shoeLen) * shoeLen + shoeZMin;
    // Shape uses (sx, sy); after rotateX(-PI/2), (sx, sy, sz) -> (sx, sz, -sy), so sy = -z
    for (let i = 0; i <= steps; i++) {
      const z = lerp(z0, z1, i / steps);
      const hw = shoeHalfWidth(z, scale);
      if (i === 0) shape.moveTo(hw, -z);
      else shape.lineTo(hw, -z);
    }
    for (let i = steps; i >= 0; i--) {
      const z = lerp(z0, z1, i / steps);
      const hw = shoeHalfWidth(z, scale);
      if ((i === steps || i === 0) && hw === 0) continue;
      shape.lineTo(-hw, -z);
    }
    shape.closePath();
    return shape;
  };
  const sculptUpperGeo = (geo, rawH, baseY = 0.044, zShift = 0, toeExtraDrop = 0.011) => {
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i) + zShift;
      const u = clamp01((z - shoeZMin) / shoeLen);
      const slope = upperSlope(z);
      const ny = clamp01(y / rawH);
      x *= 1 - 0.14 * ny * ny;
      let newY = y * slope;
      if (u > 0.84) {
        const dt = (u - 0.84) / 0.16;
        newY -= dt * dt * toeExtraDrop * ny;
      }
      pos.setXYZ(i, x, Math.max(0, newY), z);
    }
    geo.computeVertexNormals();
    geo.translate(0, baseY, 0);
    return tracker.geo(geo);
  };

  // 1. Gum-rubber court outsole (bottom strictly at local y = 0.000, top at y = 0.020)
  const outsoleGeo = tracker.geo(
    new THREE.ExtrudeGeometry(makeShoeFootprintShape(1.035), {
      depth: 0.020,
      bevelEnabled: false,
      curveSegments: 10,
    })
  );
  outsoleGeo.rotateX(-Math.PI / 2);

  // 2. Crisp cream midsole strip (y = 0.020 to y = 0.046)
  const midsoleGeo = tracker.geo(
    new THREE.ExtrudeGeometry(makeShoeFootprintShape(1.015), {
      depth: 0.024,
      bevelEnabled: true,
      bevelThickness: 0.002,
      bevelSize: 0.002,
      bevelSegments: 1,
      curveSegments: 10,
    })
  );
  midsoleGeo.rotateX(-Math.PI / 2);
  midsoleGeo.translate(0, 0.021, 0);

  // 3. Sculpted bright white athletic sneaker upper (y = 0.042 to ~0.136)
  const upperBaseGeo = new THREE.ExtrudeGeometry(makeShoeFootprintShape(0.99), {
    depth: upperRawH,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.004,
    bevelSegments: 2,
    curveSegments: 10,
  });
  upperBaseGeo.rotateX(-Math.PI / 2);
  // Shift bottom bevel up slightly before sculpting so bottom starts cleanly at y = 0
  upperBaseGeo.translate(0, 0.006, 0);
  const upperGeo = sculptUpperGeo(upperBaseGeo, upperEffH, upperBaseY, 0, 0.011);

  // 4. Bold orange toe-cap wrapping the front nose (z >= 0.088)
  const toeCapRawH = 0.082;
  const toeCapBaseGeo = new THREE.ExtrudeGeometry(
    makeShoeFootprintShape(1.035, 0.088, shoeZMax, 12),
    {
      depth: toeCapRawH,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.003,
      bevelSegments: 2,
      curveSegments: 8,
    }
  );
  toeCapBaseGeo.rotateX(-Math.PI / 2);
  toeCapBaseGeo.translate(0, 0.005, 0);
  const toeCapGeo = sculptUpperGeo(toeCapBaseGeo, toeCapRawH + 0.010, 0.043, 0.004, 0.010);

  // 5. Dark navy-espresso heel counter wrapping rear curve (z <= -0.042)
  const heelRawH = 0.082;
  const heelBaseGeo = new THREE.ExtrudeGeometry(
    makeShoeFootprintShape(1.045, shoeZMin, -0.042, 12),
    {
      depth: heelRawH,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.003,
      bevelSegments: 2,
      curveSegments: 8,
    }
  );
  heelBaseGeo.rotateX(-Math.PI / 2);
  heelBaseGeo.translate(0, 0.005, 0);
  const heelGeo = sculptUpperGeo(heelBaseGeo, heelRawH + 0.010, 0.043, -0.004, 0.0);

  // 6. Side accent stripe tubes (sweeping volleyball-shoe orange speed slashes on both sides)
  const makeSideStripeGeo = (side, zStart, yStart, zMid, yMid, zEnd, yEnd, radius) => {
    const pts = [
      new THREE.Vector3(side * (upperWallX(zStart, yStart) + 0.0025), yStart, zStart),
      new THREE.Vector3(side * (upperWallX(zMid, yMid) + 0.0035), yMid, zMid),
      new THREE.Vector3(side * (upperWallX(zEnd, yEnd) + 0.0025), yEnd, zEnd),
    ];
    return tracker.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, radius, 6, false));
  };
  const stripeGeos = [];
  for (const side of [-1, 1]) {
    stripeGeos.push(makeSideStripeGeo(side, 0.072, 0.056, 0.006, 0.078, -0.064, 0.105, 0.0095));
    stripeGeos.push(makeSideStripeGeo(side, 0.036, 0.051, -0.012, 0.069, -0.068, 0.086, 0.0062));
  }

  // 7. Dark navy-espresso collar ring, raised tongue, orange tongue tag, heel tab, laces & sock cuff
  const collarRingGeo = tracker.geo(new THREE.TorusGeometry(0.068, 0.017, 8, 18));
  collarRingGeo.rotateX(Math.PI / 2);
  collarRingGeo.scale(1.0, 1.0, 1.18);

  const tongueGeo = tracker.geo(new THREE.BoxGeometry(0.078, 0.062, 0.022));
  const tongueTagGeo = tracker.geo(new THREE.BoxGeometry(0.044, 0.018, 0.008));
  const heelTabGeo = tracker.geo(new THREE.TorusGeometry(0.018, 0.0055, 6, 12, Math.PI));
  const sockGeo = tracker.geo(new THREE.CylinderGeometry(0.064, 0.068, 0.042, 14));
  const laceGeos = [0.048, 0.072, 0.095].map((lz) => {
    const ly = upperBaseY + upperEffH * upperSlope(lz) - 0.004;
    const hw = upperWallX(lz, ly, upperBaseY, upperEffH, 0.99) * 0.72;
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-hw, ly - 0.006, lz),
      new THREE.Vector3(0, ly + 0.009, lz + 0.003),
      new THREE.Vector3(hw, ly - 0.006, lz)
    );
    return tracker.geo(new THREE.TubeGeometry(curve, 8, 0.0055, 6, false));
  });
  const eyeletGeo = tracker.geo(new THREE.SphereGeometry(0.007, 6, 6));

  const buildCourtSneaker = (sign) => {
    const shoe = new THREE.Group();
    shoe.position.set(0, -legY, 0);
    shoe.rotation.y = sign * 0.085;

    // Outsole (scale y = 1.0 on outline keeps bottom strictly flush at y = 0)
    const outsole = createMesh(outsoleGeo, gumSoleMat);
    addOutline(outsole, outlineMat, [1.038, 1.0, 1.038]);
    shoe.add(outsole);

    // Cream midsole strip
    const midsole = createMesh(midsoleGeo, creamMidMat);
    addOutline(midsole, outlineMat, [1.035, 1.03, 1.035]);
    shoe.add(midsole);

    // Bright white upper
    const upper = createMesh(upperGeo, whiteMat);
    addOutline(upper, outlineMat, 1.038);
    shoe.add(upper);

    // Orange toe-cap
    const toeCap = createMesh(toeCapGeo, orangeMat);
    addOutline(toeCap, outlineMat, 1.038);
    shoe.add(toeCap);

    // Dark navy-espresso heel counter
    const heel = createMesh(heelGeo, trimMat);
    addOutline(heel, outlineMat, 1.036);
    shoe.add(heel);

    // Crisp orange side accent stripes (both outer & inner sides)
    for (const sGeo of stripeGeos) {
      const stripe = createMesh(sGeo, orangeMat, { castShadow: false, receiveShadow: false });
      shoe.add(stripe);
    }

    // Dark navy-espresso padded ankle collar
    const shoeCollar = createMesh(collarRingGeo, trimMat);
    shoeCollar.position.set(0, 0.132, -0.025);
    shoeCollar.rotation.x = 0.14;
    addOutline(shoeCollar, outlineMat, 1.04);
    shoe.add(shoeCollar);

    // Subtle white ankle sock cuff meeting golden leg
    const sock = createMesh(sockGeo, whiteMat, { castShadow: false, receiveShadow: true });
    sock.position.set(0, 0.146, -0.020);
    shoe.add(sock);

    // Raised dark navy-espresso tongue + orange woven tag
    const tongue = createMesh(tongueGeo, trimMat);
    tongue.position.set(0, 0.138, 0.044);
    tongue.rotation.x = 0.44;
    addOutline(tongue, outlineMat, 1.06);
    shoe.add(tongue);

    const tongueTag = createMesh(tongueTagGeo, orangeMat, { castShadow: false, receiveShadow: false });
    tongueTag.position.set(0, 0.015, 0.011);
    tongue.add(tongueTag);

    // Crisp rear orange heel pull-tab
    const heelTab = createMesh(heelTabGeo, orangeMat, { castShadow: false, receiveShadow: false });
    heelTab.position.set(0, 0.136, -0.106);
    heelTab.rotation.x = -0.25;
    shoe.add(heelTab);

    // Crisp athletic white laces & dark eyelets
    for (let i = 0; i < laceGeos.length; i++) {
      const lace = createMesh(laceGeos[i], whiteMat, { castShadow: false, receiveShadow: false });
      shoe.add(lace);
      const lz = [0.048, 0.072, 0.095][i];
      const ly = upperBaseY + upperEffH * upperSlope(lz) - 0.004;
      const hw = upperWallX(lz, ly, upperBaseY, upperEffH, 0.99) * 0.72;
      for (const side of [-1, 1]) {
        const eyelet = createMesh(eyeletGeo, trimMat, { castShadow: false, receiveShadow: false });
        eyelet.position.set(side * hw, ly - 0.006, lz);
        shoe.add(eyelet);
      }
    }

    return shoe;
  };

  const leftLeg = new THREE.Group();
  leftLeg.position.set(0.18, legY, 0.01);
  const leftLegMesh = createMesh(calfGeo, furMat);
  addOutline(leftLegMesh, outlineMat, 1.07);
  leftLeg.add(leftLegMesh);
  leftLeg.add(buildCourtSneaker(1));
  root.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(-0.18, legY, 0.01);
  const rightLegMesh = createMesh(calfGeo, furMat);
  addOutline(rightLegMesh, outlineMat, 1.07);
  rightLeg.add(rightLegMesh);
  rightLeg.add(buildCourtSneaker(-1));
  root.add(rightLeg);

  // Tiny wagging puff tail
  const tail = new THREE.Group();
  tail.position.set(0, 0.28, -0.37);
  const tailGeo = tracker.geo(new THREE.SphereGeometry(0.095, 12, 10));
  const tailMesh = createMesh(tailGeo, furMat);
  tailMesh.position.z = -0.04;
  addOutline(tailMesh, outlineMat, 1.08);
  tail.add(tailMesh);
  root.add(tail);

  const rig = finalizeCharacterRest({
    name: 'pompompurin',
    group,
    parts: {
      root,
      body,
      jersey,
      head,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      leftEar,
      rightEar,
      tail,
      beret: beretGroup,
    },
    dispose() {
      tracker.dispose();
    },
  });

  return rig;
}

// ---------------------------------------------------------------------------
// 2. Badtz-Maru — Setter (#9 navy-espresso / orange trim)
// ---------------------------------------------------------------------------

function buildBadtzMaru(tracker, toonMap) {
  const group = new THREE.Group();
  group.name = 'badtzMaru';
  const root = new THREE.Group();
  group.add(root);

  const blackMat = makeToonMaterial(tracker, toonMap, '#23262E');
  const whiteMat = makeToonMaterial(tracker, toonMap, '#F7F8FB');
  const yellowMat = makeToonMaterial(tracker, toonMap, '#F7C948');
  const pupilMat = makeToonMaterial(tracker, toonMap, '#12131A');
  const orangeMat = makeToonMaterial(tracker, toonMap, '#F28C28');
  const trimMat = makeToonMaterial(tracker, toonMap, '#2A2220');
  const outlineMat = makeOutlineMaterial(tracker, '#101116');

  // Sleek black penguin torso
  const bodyGeo = tracker.geo(new THREE.SphereGeometry(1, 20, 14));
  bodyGeo.scale(0.285, 0.285, 0.26);
  const body = createMesh(bodyGeo, blackMat);
  body.position.set(0, 0.36, 0);
  addOutline(body, outlineMat, 1.048);
  root.add(body);

  // Subtle white belly peeking beneath jersey hem
  const bellyGeo = tracker.geo(new THREE.SphereGeometry(1, 16, 12));
  bellyGeo.scale(0.21, 0.16, 0.14);
  const belly = createMesh(bellyGeo, whiteMat, { castShadow: false, receiveShadow: true });
  belly.position.set(0, 0.24, 0.125);
  root.add(belly);

  // Sleek setter jersey shell (#2A2220 navy-espresso with #F28C28 orange trim & #9)
  const jZScale = 0.274 / 0.298;
  const jerseyProfile = [
    new THREE.Vector2(0.258, 0.245),
    new THREE.Vector2(0.298, 0.335),
    new THREE.Vector2(0.300, 0.43),
    new THREE.Vector2(0.265, 0.535),
    new THREE.Vector2(0.205, 0.585),
  ];
  const jerseyGeo = tracker.geo(new THREE.LatheGeometry(jerseyProfile, 24));
  jerseyGeo.scale(1.0, 1.0, jZScale);
  const jerseyTex = createJerseyTexture(tracker, {
    base: '#2A2220',
    trim: '#F28C28',
    piping: '#FFFFFF',
    sideColor: '#F28C28',
  });
  const jerseyMat = makeToonMaterial(tracker, toonMap, '#FFFFFF', { map: jerseyTex });
  const jersey = createMesh(jerseyGeo, jerseyMat);
  addOutline(jersey, outlineMat, 1.038);
  root.add(jersey);

  // Crisp orange collar piping
  const collarGeo = tracker.geo(new THREE.TorusGeometry(0.205, 0.02, 8, 22));
  collarGeo.rotateX(Math.PI / 2);
  collarGeo.scale(1.0, 1.0, jZScale);
  const collar = createMesh(collarGeo, orangeMat, { castShadow: false, receiveShadow: false });
  collar.position.set(0, 0.578, 0);
  root.add(collar);

  // Crisp #9 on front & back
  const numGeo = buildCurvedDecalGeo(
    tracker,
    0.275,
    0.535,
    1.22,
    (y) => evalProfile(jerseyProfile, y),
    { zScale: jZScale, offset: 0.011 }
  );
  attachJerseyNumbers(tracker, toonMap, root, numGeo, '9', {
    fill: '#F28C28',
    stroke: '#FFFFFF',
    accentBar: '#FFFFFF',
  });

  // Head
  const head = new THREE.Group();
  head.position.set(0, 0.60, 0.0);
  root.add(head);

  const headRx = 0.315;
  const headRy = 0.295;
  const headRz = 0.295;
  const headCenterY = 0.22;

  const headGeo = tracker.geo(new THREE.SphereGeometry(1, 22, 16));
  headGeo.scale(headRx, headRy, headRz);
  const headMesh = createMesh(headGeo, blackMat);
  headMesh.position.y = headCenterY;
  addOutline(headMesh, outlineMat, 1.048);
  head.add(headMesh);

  // Crisp white lower face mask & cheeks
  const faceMaskGeo = tracker.geo(new THREE.SphereGeometry(1, 18, 12));
  faceMaskGeo.scale(0.245, 0.145, 0.16);
  const faceMask = createMesh(faceMaskGeo, whiteMat, { castShadow: false, receiveShadow: true });
  faceMask.position.set(0, headCenterY - 0.105, 0.155);
  head.add(faceMask);

  const cheekPatchGeo = tracker.geo(new THREE.SphereGeometry(1, 14, 10));
  cheekPatchGeo.scale(0.125, 0.115, 0.13);
  for (const sign of [-1, 1]) {
    const patch = createMesh(cheekPatchGeo, whiteMat, { castShadow: false, receiveShadow: true });
    patch.position.set(sign * 0.14, headCenterY - 0.055, 0.175);
    head.add(patch);
  }

  // 4 iconic spiky black feathers jutting from top of head
  const spikeSpecs = [
    { x: -0.17, y: 0.45, z: 0.0, rotZ: 0.62, rotX: -0.05, r: 0.082, h: 0.29 },
    { x: -0.055, y: 0.49, z: 0.01, rotZ: 0.20, rotX: -0.08, r: 0.088, h: 0.34 },
    { x: 0.075, y: 0.48, z: 0.005, rotZ: -0.22, rotX: -0.04, r: 0.084, h: 0.31 },
    { x: 0.185, y: 0.435, z: -0.01, rotZ: -0.60, rotX: -0.03, r: 0.076, h: 0.26 },
  ];
  const spikesGroup = new THREE.Group();
  head.add(spikesGroup);
  for (const s of spikeSpecs) {
    const sGeo = tracker.geo(new THREE.ConeGeometry(s.r, s.h, 5));
    sGeo.scale(1.0, 1.0, 0.72);
    sGeo.translate(0, s.h * 0.42, 0);
    const spike = createMesh(sGeo, blackMat);
    spike.position.set(s.x, s.y, s.z);
    spike.rotation.set(s.rotX, 0, s.rotZ);
    addOutline(spike, outlineMat, 1.09);
    spikesGroup.add(spike);
  }

  // Signature serious half-lidded eyes & angled setter eyebrows
  const scleraGeo = tracker.geo(new THREE.SphereGeometry(0.082, 14, 10));
  scleraGeo.scale(1.08, 0.92, 0.42);
  const pupilGeo = tracker.geo(new THREE.SphereGeometry(0.033, 10, 8));
  pupilGeo.scale(0.95, 1.0, 0.45);
  const lidGeo = tracker.geo(new THREE.BoxGeometry(0.205, 0.095, 0.062));
  const browGeo = tracker.geo(new THREE.BoxGeometry(0.215, 0.028, 0.04));

  const eyeX = 0.125;
  const eyeY = 0.025;
  for (const sign of [-1, 1]) {
    const ex = sign * eyeX;
    const ez = ellipsoidZ(ex, eyeY, headRx, headRy, headRz, 0.005);

    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(ex, headCenterY + eyeY, ez);
    eyeGroup.rotation.y = sign * 0.26;
    head.add(eyeGroup);

    const sclera = createMesh(scleraGeo, whiteMat, { castShadow: false, receiveShadow: false });
    eyeGroup.add(sclera);

    const pupil = createMesh(pupilGeo, pupilMat, { castShadow: false, receiveShadow: false });
    pupil.position.set(-sign * 0.012, -0.006, 0.032);
    eyeGroup.add(pupil);

    // Stern angled lid + fierce eyebrow line
    const lid = createMesh(lidGeo, blackMat, { castShadow: false, receiveShadow: false });
    lid.position.set(0, 0.050, 0.025);
    lid.rotation.z = sign * 0.19;
    eyeGroup.add(lid);

    const brow = createMesh(browGeo, blackMat, { castShadow: false, receiveShadow: false });
    brow.position.set(-sign * 0.01, 0.088, 0.032);
    brow.rotation.z = sign * 0.22;
    eyeGroup.add(brow);
  }

  // Bright yellow triangular beak
  const beakGeo = tracker.geo(new THREE.ConeGeometry(0.072, 0.145, 4));
  beakGeo.rotateX(Math.PI / 2);
  beakGeo.rotateZ(Math.PI / 4);
  beakGeo.scale(1.22, 0.68, 1.0);
  const beak = createMesh(beakGeo, yellowMat);
  beak.position.set(0, headCenterY - 0.072, headRz + 0.02);
  addOutline(beak, outlineMat, 1.09);
  head.add(beak);

  // Sleek penguin flipper arms with sporty orange setter cuffs
  const flipperGeo = tracker.geo(new THREE.SphereGeometry(1, 12, 10));
  flipperGeo.scale(0.068, 0.185, 0.095);
  flipperGeo.translate(0, -0.115, 0);
  const cuffGeo = tracker.geo(new THREE.TorusGeometry(0.068, 0.016, 6, 12));
  cuffGeo.rotateX(Math.PI / 2);
  cuffGeo.scale(1.0, 1.0, 1.32);

  const buildFlipper = (sign) => {
    const arm = new THREE.Group();
    arm.position.set(sign * 0.265, 0.51, 0.01);
    arm.rotation.set(0.05, 0, sign * 0.42);
    const mesh = createMesh(flipperGeo, blackMat);
    addOutline(mesh, outlineMat, 1.09);
    arm.add(mesh);

    const sleeve = createMesh(
      tracker.geo(new THREE.CylinderGeometry(0.068, 0.078, 0.08, 10)),
      trimMat
    );
    sleeve.scale.set(1.0, 1.0, 1.25);
    sleeve.position.y = -0.04;
    arm.add(sleeve);

    const cuff = createMesh(cuffGeo, orangeMat, { castShadow: false, receiveShadow: false });
    cuff.position.y = -0.078;
    arm.add(cuff);
    return arm;
  };

  const leftArm = buildFlipper(1);
  root.add(leftArm);
  const rightArm = buildFlipper(-1);
  root.add(rightArm);

  // Legs + bright yellow webbed feet flush at local y = 0
  const leftLeg = new THREE.Group();
  leftLeg.position.set(0.115, 0.125, 0.01);
  const stubGeo = tracker.geo(new THREE.CylinderGeometry(0.052, 0.048, 0.09, 10));
  const leftStub = createMesh(stubGeo, blackMat);
  leftStub.position.y = -0.045;
  leftLeg.add(leftStub);
  const leftFoot = buildWebbedFoot(tracker, yellowMat, outlineMat, 0.052, 0.145, 0.22);
  leftFoot.position.y = -0.125;
  leftFoot.rotation.y = 0.14;
  leftLeg.add(leftFoot);
  root.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(-0.115, 0.125, 0.01);
  const rightStub = createMesh(stubGeo, blackMat);
  rightStub.position.y = -0.045;
  rightLeg.add(rightStub);
  const rightFoot = buildWebbedFoot(tracker, yellowMat, outlineMat, 0.052, 0.145, 0.22);
  rightFoot.position.y = -0.125;
  rightFoot.rotation.y = -0.14;
  rightLeg.add(rightFoot);
  root.add(rightLeg);

  // Pointy penguin tail
  const tail = new THREE.Group();
  tail.position.set(0, 0.21, -0.23);
  const tailGeo = tracker.geo(new THREE.ConeGeometry(0.068, 0.13, 6));
  tailGeo.rotateX(-Math.PI * 0.62);
  tailGeo.translate(0, 0, -0.04);
  const tailMesh = createMesh(tailGeo, blackMat);
  addOutline(tailMesh, outlineMat, 1.09);
  tail.add(tailMesh);
  root.add(tail);

  return finalizeCharacterRest({
    name: 'badtzMaru',
    group,
    parts: {
      root,
      body,
      jersey,
      head,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      spikes: spikesGroup,
      tail,
    },
    dispose() {
      tracker.dispose();
    },
  });
}

// ---------------------------------------------------------------------------
// 3. Piplup — Defender / Blocker (#4 sky-teal jersey bib / white trim)
// ---------------------------------------------------------------------------

function buildPiplup(tracker, toonMap) {
  const group = new THREE.Group();
  group.name = 'piplup';
  const root = new THREE.Group();
  group.add(root);

  const skyBlueMat = makeToonMaterial(tracker, toonMap, '#4C98DA');
  const navyMat = makeToonMaterial(tracker, toonMap, '#1F4E96');
  const bellyWhiteMat = makeToonMaterial(tracker, toonMap, '#FFFFFF');
  const beakYellowMat = makeToonMaterial(tracker, toonMap, '#F8B832');
  const eyeMat = makeToonMaterial(tracker, toonMap, '#121C30');
  const glintMat = makeToonMaterial(tracker, toonMap, '#FFFFFF', {
    emissive: '#FFFFFF',
    emissiveIntensity: 0.35,
  });
  const tealMat = makeToonMaterial(tracker, toonMap, '#2FA4B8');
  const outlineMat = makeOutlineMaterial(tracker, '#132E5C');

  // Plump penguin torso
  const bodyGeo = tracker.geo(new THREE.SphereGeometry(1, 20, 14));
  bodyGeo.scale(0.28, 0.27, 0.255);
  const body = createMesh(bodyGeo, bellyWhiteMat);
  body.position.set(0, 0.35, 0);
  addOutline(body, outlineMat, 1.048);
  root.add(body);

  // Cool sky-teal volleyball jersey bib (#2FA4B8 / #FFFFFF trim & #4)
  const jZScale = 0.270 / 0.294;
  const jerseyProfile = [
    new THREE.Vector2(0.252, 0.22),
    new THREE.Vector2(0.294, 0.33),
    new THREE.Vector2(0.290, 0.44),
    new THREE.Vector2(0.242, 0.535),
    new THREE.Vector2(0.205, 0.565),
  ];
  const jerseyGeo = tracker.geo(new THREE.LatheGeometry(jerseyProfile, 24));
  jerseyGeo.scale(1.0, 1.0, jZScale);
  const jerseyTex = createJerseyTexture(tracker, {
    base: '#2FA4B8',
    trim: '#FFFFFF',
    piping: '#1F4E96',
    sideColor: '#FFFFFF',
  });
  const jerseyMat = makeToonMaterial(tracker, toonMap, '#FFFFFF', { map: jerseyTex });
  const jersey = createMesh(jerseyGeo, jerseyMat);
  addOutline(jersey, outlineMat, 1.04);
  root.add(jersey);

  // Bold #4 on front & back of Piplup's bib
  const numGeo = buildCurvedDecalGeo(
    tracker,
    0.26,
    0.515,
    1.18,
    (y) => evalProfile(jerseyProfile, y),
    { zScale: jZScale, offset: 0.012 }
  );
  attachJerseyNumbers(tracker, toonMap, root, numGeo, '4', {
    fill: '#FFFFFF',
    stroke: '#132E5C',
    accentBar: '#FFFFFF',
  });

  // Fluffy pale blue/white collar ruff + back navy mantle
  const cloak = new THREE.Group();
  cloak.position.set(0, 0.565, -0.02);
  root.add(cloak);

  const mantleMat = makeToonMaterial(tracker, toonMap, '#1F4E96', { side: THREE.DoubleSide });
  const mantleGeo = tracker.geo(
    new THREE.CylinderGeometry(0.215, 0.285, 0.125, 16, 1, true, Math.PI * 0.60, Math.PI * 0.80)
  );
  const mantle = createMesh(mantleGeo, mantleMat);
  mantle.position.set(0, -0.055, -0.015);
  mantle.scale.set(1.0, 1.0, 0.96);
  addOutline(mantle, outlineMat, 1.055);
  cloak.add(mantle);

  const collarGeo = tracker.geo(new THREE.TorusGeometry(0.22, 0.062, 8, 16));
  collarGeo.rotateX(Math.PI / 2);
  const collar = createMesh(collarGeo, bellyWhiteMat);
  addOutline(collar, outlineMat, 1.08);
  cloak.add(collar);

  // Rounded sky-blue head with deep navy crown crest & forehead chevron
  const head = new THREE.Group();
  head.position.set(0, 0.59, 0.01);
  root.add(head);

  const headR = 0.335;
  const headCenterY = 0.27;

  const headGeo = tracker.geo(new THREE.SphereGeometry(headR, 24, 18));
  const headMesh = createMesh(headGeo, skyBlueMat);
  headMesh.position.y = headCenterY;
  addOutline(headMesh, outlineMat, 1.045);
  head.add(headMesh);

  // Deep navy crown cap
  const capGeo = tracker.geo(
    new THREE.SphereGeometry(headR * 1.022, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.56)
  );
  const cap = createMesh(capGeo, navyMat);
  cap.position.set(0, headCenterY + 0.012, -0.012);
  cap.rotation.x = -0.34;
  head.add(cap);

  // Iconic Piplup crown crest tuft on top of head
  const crestGeo = tracker.geo(new THREE.ConeGeometry(0.062, 0.13, 6));
  crestGeo.scale(1.0, 1.0, 0.72);
  const crest = createMesh(crestGeo, navyMat);
  crest.position.set(0, headCenterY + headR + 0.04, 0.02);
  crest.rotation.x = 0.25;
  addOutline(crest, outlineMat, 1.1);
  head.add(crest);

  // Side navy feather masks
  const maskSideGeo = tracker.geo(new THREE.SphereGeometry(headR * 0.66, 14, 12));
  maskSideGeo.scale(0.62, 1.0, 0.96);
  for (const sign of [-1, 1]) {
    const sideMask = createMesh(maskSideGeo, navyMat);
    sideMask.position.set(sign * 0.22, headCenterY - 0.025, 0.01);
    sideMask.rotation.z = sign * 0.14;
    head.add(sideMask);
  }

  // Navy forehead chevron pointing down between eyes
  const chevronShape = new THREE.Shape();
  chevronShape.moveTo(-0.10, 0.14);
  chevronShape.quadraticCurveTo(0, 0.09, 0.10, 0.14);
  chevronShape.lineTo(0, -0.03);
  chevronShape.closePath();
  const chevronGeo = tracker.geo(
    new THREE.ExtrudeGeometry(chevronShape, {
      depth: 0.055,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.012,
      bevelSegments: 1,
    })
  );
  chevronGeo.center();
  const chevron = createMesh(chevronGeo, navyMat, { castShadow: false, receiveShadow: false });
  chevron.position.set(0, headCenterY + 0.115, headR - 0.045);
  chevron.rotation.x = -0.38;
  head.add(chevron);

  // Cute white cheek ovals & sparkling determined eyes
  const eyePatchGeo = tracker.geo(new THREE.SphereGeometry(0.108, 14, 12));
  eyePatchGeo.scale(1.02, 1.12, 0.36);
  const eyeGeo = tracker.geo(new THREE.SphereGeometry(0.056, 12, 10));
  eyeGeo.scale(0.86, 1.24, 0.42);
  const glintGeo = tracker.geo(new THREE.SphereGeometry(0.02, 8, 8));

  for (const sign of [-1, 1]) {
    const ex = sign * 0.145;
    const ey = 0.0;
    const ez = ellipsoidZ(ex, ey, headR, headR, headR, 0.002);

    const patch = createMesh(eyePatchGeo, bellyWhiteMat, { castShadow: false, receiveShadow: false });
    patch.position.set(ex * 0.94, headCenterY + ey - 0.005, ez - 0.016);
    patch.rotation.y = sign * 0.38;
    head.add(patch);

    const eye = createMesh(eyeGeo, eyeMat, { castShadow: false, receiveShadow: false });
    eye.position.set(ex, headCenterY + ey + 0.005, ez + 0.01);
    eye.rotation.y = sign * 0.4;
    head.add(eye);

    const glint = createMesh(glintGeo, glintMat, { castShadow: false, receiveShadow: false });
    glint.position.set(ex - sign * 0.015, headCenterY + ey + 0.032, ez + 0.032);
    head.add(glint);
  }

  // Sunny beak (#F8B832)
  const beakGeo = tracker.geo(new THREE.ConeGeometry(0.068, 0.135, 8));
  beakGeo.rotateX(Math.PI / 2);
  beakGeo.scale(1.15, 0.85, 1.0);
  const beak = createMesh(beakGeo, beakYellowMat);
  beak.position.set(0, headCenterY - 0.072, headR + 0.022);
  addOutline(beak, outlineMat, 1.09);
  head.add(beak);

  // Flippers with sky-teal blocker cuff accent
  const flipperGeo = tracker.geo(new THREE.SphereGeometry(1, 12, 10));
  flipperGeo.scale(0.072, 0.185, 0.105);
  flipperGeo.translate(0, -0.115, 0);
  const cuffGeo = tracker.geo(new THREE.TorusGeometry(0.072, 0.014, 6, 12));
  cuffGeo.rotateX(Math.PI / 2);
  cuffGeo.scale(1.0, 1.0, 1.32);

  const buildFlipper = (sign) => {
    const arm = new THREE.Group();
    arm.position.set(sign * 0.275, 0.50, 0.02);
    arm.rotation.set(0.08, 0, sign * 0.62);
    const flip = createMesh(flipperGeo, navyMat);
    addOutline(flip, outlineMat, 1.09);
    arm.add(flip);

    const cuff = createMesh(cuffGeo, tealMat, { castShadow: false, receiveShadow: false });
    cuff.position.y = -0.055;
    arm.add(cuff);
    return arm;
  };

  const leftArm = buildFlipper(1);
  root.add(leftArm);
  const rightArm = buildFlipper(-1);
  root.add(rightArm);

  // Bright yellow webbed feet resting strictly at local y = 0
  const leftLeg = new THREE.Group();
  leftLeg.position.set(0.12, 0.115, 0.02);
  const lFoot = buildWebbedFoot(tracker, beakYellowMat, outlineMat, 0.058, 0.155, 0.23);
  lFoot.position.y = -0.115;
  lFoot.rotation.y = 0.16;
  leftLeg.add(lFoot);
  root.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(-0.12, 0.115, 0.02);
  const rFoot = buildWebbedFoot(tracker, beakYellowMat, outlineMat, 0.058, 0.155, 0.23);
  rFoot.position.y = -0.115;
  rFoot.rotation.y = -0.16;
  rightLeg.add(rFoot);
  root.add(rightLeg);

  // Tiny navy tail puff
  const tail = new THREE.Group();
  tail.position.set(0, 0.22, -0.24);
  const tailGeo = tracker.geo(new THREE.SphereGeometry(0.075, 10, 8));
  tailGeo.scale(1.0, 0.8, 1.3);
  const tailMesh = createMesh(tailGeo, navyMat);
  tailMesh.position.z = -0.04;
  addOutline(tailMesh, outlineMat, 1.1);
  tail.add(tailMesh);
  root.add(tail);

  return finalizeCharacterRest({
    name: 'piplup',
    group,
    parts: {
      root,
      body,
      jersey,
      head,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      cloak,
      tail,
    },
    dispose() {
      tracker.dispose();
    },
  });
}

// ---------------------------------------------------------------------------
// 4. Keroppi — Defender / Blocker (#7 sky-teal/white sporty jersey)
// ---------------------------------------------------------------------------

function buildKeroppi(tracker, toonMap) {
  const group = new THREE.Group();
  group.name = 'keroppi';
  const root = new THREE.Group();
  group.add(root);

  const greenMat = makeToonMaterial(tracker, toonMap, '#68C346');
  const whiteMat = makeToonMaterial(tracker, toonMap, '#FFFFFF');
  const darkMat = makeToonMaterial(tracker, toonMap, '#1B1F1B');
  const blushMat = makeToonMaterial(tracker, toonMap, '#F5889E');
  const shortsMat = makeToonMaterial(tracker, toonMap, '#1B6D7C');
  const tealMat = makeToonMaterial(tracker, toonMap, '#2FA4B8');
  const glintMat = makeToonMaterial(tracker, toonMap, '#FFFFFF', {
    emissive: '#FFFFFF',
    emissiveIntensity: 0.35,
  });
  const outlineMat = makeOutlineMaterial(tracker, '#27581C');

  // Sporty sky-teal & white volleyball jersey torso
  const jerseyTex = createJerseyTexture(tracker, {
    base: '#2FA4B8',
    trim: '#FFFFFF',
    piping: '#1B6D7C',
    sideColor: '#FFFFFF',
  });
  const jerseyMat = makeToonMaterial(tracker, toonMap, '#FFFFFF', { map: jerseyTex });
  const bodyGeo = tracker.geo(new THREE.CylinderGeometry(0.205, 0.275, 0.37, 22));
  const body = createMesh(bodyGeo, jerseyMat);
  body.position.set(0, 0.455, 0);
  addOutline(body, outlineMat, 1.055);
  root.add(body);

  // Crisp #7 on front & back hugging the tapered jersey cylinder
  const numGeo = buildCurvedDecalGeo(
    tracker,
    0.315,
    0.585,
    1.28,
    (y) => lerp(0.275, 0.205, (y - 0.27) / 0.37),
    { zScale: 1.0, offset: 0.011 }
  );
  attachJerseyNumbers(tracker, toonMap, root, numGeo, '7', {
    fill: '#FFFFFF',
    stroke: '#164F59',
    accentBar: '#FFFFFF',
  });

  // Sporty teal shorts base under jersey hem
  const hipGeo = tracker.geo(new THREE.SphereGeometry(0.222, 16, 10));
  hipGeo.scale(1.02, 0.56, 0.94);
  const hip = createMesh(hipGeo, shortsMat);
  hip.position.set(0, 0.275, 0);
  addOutline(hip, outlineMat, 1.05);
  root.add(hip);

  // Wide cute bright green frog head
  const head = new THREE.Group();
  head.position.set(0, 0.61, 0.01);
  root.add(head);

  const headRx = 0.38;
  const headRy = 0.245;
  const headRz = 0.305;
  const headCenterY = 0.20;

  const headGeo = tracker.geo(new THREE.SphereGeometry(1, 22, 16));
  headGeo.scale(headRx, headRy, headRz);
  const headMesh = createMesh(headGeo, greenMat);
  headMesh.position.y = headCenterY;
  addOutline(headMesh, outlineMat, 1.045);
  head.add(headMesh);

  // Two large round white eyes perched high on head with determined brows!
  const eyeSocketGeo = tracker.geo(
    new THREE.SphereGeometry(0.185, 16, 12, 0, Math.PI * 2, Math.PI * 0.48, Math.PI * 0.52)
  );
  const eyeBallGeo = tracker.geo(new THREE.SphereGeometry(0.172, 18, 14));
  const pupilGeo = tracker.geo(new THREE.SphereGeometry(0.058, 12, 10));
  pupilGeo.scale(1.0, 1.0, 0.45);
  const glintGeo = tracker.geo(new THREE.SphereGeometry(0.019, 8, 8));
  const browGeo = tracker.geo(new THREE.CapsuleGeometry(0.018, 0.125, 4, 8));
  browGeo.rotateZ(Math.PI / 2);

  for (const sign of [-1, 1]) {
    const eyePivot = new THREE.Group();
    eyePivot.position.set(sign * 0.175, headCenterY + 0.23, 0.045);
    head.add(eyePivot);

    const ball = createMesh(eyeBallGeo, whiteMat);
    addOutline(ball, outlineMat, 1.06);
    eyePivot.add(ball);

    const socket = createMesh(eyeSocketGeo, greenMat);
    socket.scale.setScalar(1.035);
    eyePivot.add(socket);

    const pupil = createMesh(pupilGeo, darkMat, { castShadow: false, receiveShadow: false });
    pupil.position.set(-sign * 0.012, 0.012, 0.162);
    eyePivot.add(pupil);

    const glint = createMesh(glintGeo, glintMat, { castShadow: false, receiveShadow: false });
    glint.position.set(-sign * 0.012 + 0.022, 0.038, 0.184);
    eyePivot.add(glint);

    // Determined angled eyebrow across top of eye sphere
    const brow = createMesh(browGeo, darkMat, { castShadow: false, receiveShadow: false });
    brow.position.set(-sign * 0.01, 0.115, 0.145);
    brow.rotation.z = sign * 0.30;
    brow.rotation.x = -0.32;
    eyePivot.add(brow);
  }

  // Rosy pink cheeks
  const blushGeo = tracker.geo(new THREE.SphereGeometry(0.064, 12, 8));
  blushGeo.scale(1.12, 0.85, 0.35);
  const blushX = 0.265;
  const blushY = -0.02;
  for (const sign of [-1, 1]) {
    const bx = sign * blushX;
    const blush = createMesh(blushGeo, blushMat, { castShadow: false, receiveShadow: false });
    blush.position.set(bx, headCenterY + blushY, ellipsoidZ(bx, blushY, headRx, headRy, headRz, 0.005));
    blush.rotation.y = sign * 0.6;
    head.add(blush);
  }

  // Wide determined V-shaped smile
  const smZLeft = ellipsoidZ(-0.18, 0.0, headRx, headRy, headRz, 0.014);
  const smZMid = ellipsoidZ(0, -0.10, headRx, headRy, headRz, 0.018);
  const smZRight = ellipsoidZ(0.18, 0.0, headRx, headRy, headRz, 0.014);
  head.add(
    buildMouthArc(
      tracker,
      [
        new THREE.Vector3(-0.18, headCenterY + 0.0, smZLeft),
        new THREE.Vector3(-0.08, headCenterY - 0.058, (smZLeft + smZMid) * 0.5 + 0.03),
        new THREE.Vector3(0, headCenterY - 0.105, smZMid),
      ],
      0.013,
      darkMat
    )
  );
  head.add(
    buildMouthArc(
      tracker,
      [
        new THREE.Vector3(0, headCenterY - 0.105, smZMid),
        new THREE.Vector3(0.08, headCenterY - 0.058, (smZRight + smZMid) * 0.5 + 0.03),
        new THREE.Vector3(0.18, headCenterY + 0.0, smZRight),
      ],
      0.013,
      darkMat
    )
  );

  // Slender green arms with white/teal jersey sleeves & rounded blocker mittens
  const armTubeGeo = tracker.geo(new THREE.CapsuleGeometry(0.048, 0.19, 6, 10));
  armTubeGeo.translate(0, -0.105, 0);
  const handGeo = tracker.geo(new THREE.SphereGeometry(0.072, 10, 8));
  handGeo.scale(1.14, 0.88, 0.72);
  const sleeveGeo = tracker.geo(new THREE.CylinderGeometry(0.06, 0.064, 0.085, 10));

  const buildArm = (sign) => {
    const arm = new THREE.Group();
    arm.position.set(sign * 0.215, 0.57, 0.01);
    arm.rotation.set(0.1, 0, sign * 0.56);
    const mesh = createMesh(armTubeGeo, greenMat);
    addOutline(mesh, outlineMat, 1.11);
    arm.add(mesh);

    const sleeve = createMesh(sleeveGeo, tealMat);
    sleeve.position.y = -0.025;
    addOutline(sleeve, outlineMat, 1.07);
    arm.add(sleeve);

    const cuff = createMesh(
      tracker.geo(new THREE.TorusGeometry(0.062, 0.011, 6, 10)),
      whiteMat,
      { castShadow: false, receiveShadow: false }
    );
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.065;
    arm.add(cuff);

    const hand = createMesh(handGeo, greenMat);
    hand.position.set(0, -0.23, 0.01);
    addOutline(hand, outlineMat, 1.1);
    arm.add(hand);
    return arm;
  };

  const leftArm = buildArm(1);
  root.add(leftArm);
  const rightArm = buildArm(-1);
  root.add(rightArm);

  // Slender green legs with flipper feet resting flush at y = 0
  const legTubeGeo = tracker.geo(new THREE.CapsuleGeometry(0.052, 0.15, 6, 10));
  legTubeGeo.translate(0, -0.10, 0);

  const leftLeg = new THREE.Group();
  leftLeg.position.set(0.125, 0.25, 0.0);
  const lLegMesh = createMesh(legTubeGeo, greenMat);
  addOutline(lLegMesh, outlineMat, 1.1);
  leftLeg.add(lLegMesh);
  const lFoot = buildWebbedFoot(tracker, greenMat, outlineMat, 0.05, 0.15, 0.24);
  lFoot.position.y = -0.25;
  lFoot.rotation.y = 0.15;
  leftLeg.add(lFoot);
  root.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(-0.125, 0.25, 0.0);
  const rLegMesh = createMesh(legTubeGeo, greenMat);
  addOutline(rLegMesh, outlineMat, 1.1);
  rightLeg.add(rLegMesh);
  const rFoot = buildWebbedFoot(tracker, greenMat, outlineMat, 0.05, 0.15, 0.24);
  rFoot.position.y = -0.25;
  rFoot.rotation.y = -0.15;
  rightLeg.add(rFoot);
  root.add(rightLeg);

  const tail = new THREE.Group();
  root.add(tail);

  return finalizeCharacterRest({
    name: 'keroppi',
    group,
    parts: {
      root,
      body,
      jersey: body,
      head,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      tail,
    },
    dispose() {
      tracker.dispose();
    },
  });
}

// ---------------------------------------------------------------------------
// 5. Cinnamoroll — Floating Referee (striped vest + silver whistle lanyard)
// ---------------------------------------------------------------------------

function buildCinnamoroll(tracker, toonMap) {
  const group = new THREE.Group();
  group.name = 'cinnamoroll';
  const root = new THREE.Group();
  group.add(root);

  const whiteMat = makeToonMaterial(tracker, toonMap, '#FFFFFF');
  const bodyWhiteMat = makeToonMaterial(tracker, toonMap, '#F5F9FF');
  const eyeBlueMat = makeToonMaterial(tracker, toonMap, '#60B5F5');
  const glintMat = makeToonMaterial(tracker, toonMap, '#FFFFFF', {
    emissive: '#FFFFFF',
    emissiveIntensity: 0.35,
  });
  const blushMat = makeToonMaterial(tracker, toonMap, '#F8A9BD');
  const smileMat = makeToonMaterial(tracker, toonMap, '#6C5462');
  const refDarkMat = makeToonMaterial(tracker, toonMap, '#1C1F26');
  const lanyardMat = makeToonMaterial(tracker, toonMap, '#E0424F');
  const silverMat = makeToonMaterial(tracker, toonMap, '#DCE3EC', {
    emissive: '#7E8FA6',
    emissiveIntensity: 0.15,
  });
  const outlineMat = makeOutlineMaterial(tracker, '#7EA4D1');
  const darkOutlineMat = makeOutlineMaterial(tracker, '#14171E');

  // Compact plump cloud puppy torso
  const bodyGeo = tracker.geo(new THREE.SphereGeometry(1, 20, 14));
  bodyGeo.scale(0.24, 0.21, 0.22);
  const body = createMesh(bodyGeo, bodyWhiteMat);
  body.position.set(0, 0.31, 0);
  addOutline(body, outlineMat, 1.055);
  root.add(body);

  // Crisp black-and-white striped referee shirt vest
  const refZScale = 0.236 / 0.256;
  const vestProfile = [
    new THREE.Vector2(0.215, 0.195),
    new THREE.Vector2(0.254, 0.285),
    new THREE.Vector2(0.252, 0.38),
    new THREE.Vector2(0.212, 0.46),
    new THREE.Vector2(0.178, 0.482),
  ];
  const vestGeo = tracker.geo(new THREE.LatheGeometry(vestProfile, 24));
  vestGeo.scale(1.0, 1.0, refZScale);
  const refTex = createRefereeStripeTexture(tracker, 14);
  const vestMat = makeToonMaterial(tracker, toonMap, '#FFFFFF', { map: refTex });
  const jersey = createMesh(vestGeo, vestMat);
  addOutline(jersey, darkOutlineMat, 1.045);
  root.add(jersey);

  // Crisp black referee collar ring
  const collarGeo = tracker.geo(new THREE.TorusGeometry(0.182, 0.018, 6, 20));
  collarGeo.rotateX(Math.PI / 2);
  collarGeo.scale(1.0, 1.0, refZScale);
  const collar = createMesh(collarGeo, refDarkMat, { castShadow: false, receiveShadow: false });
  collar.position.set(0, 0.478, 0);
  root.add(collar);

  // Neck lanyard cord descending cleanly to front chest
  const lanyardCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.12, 0.48, 0.09),
    new THREE.Vector3(-0.085, 0.435, 0.215),
    new THREE.Vector3(0.0, 0.355, 0.256),
    new THREE.Vector3(0.085, 0.435, 0.215),
    new THREE.Vector3(0.12, 0.48, 0.09),
  ]);
  const lanyardGeo = tracker.geo(new THREE.TubeGeometry(lanyardCurve, 20, 0.011, 6, false));
  const lanyard = createMesh(lanyardGeo, lanyardMat, { castShadow: false, receiveShadow: false });
  root.add(lanyard);

  // Tiny silver whistle dangling & bobbing at bottom of neck lanyard
  const whistle = new THREE.Group();
  whistle.position.set(0, 0.345, 0.262);
  root.add(whistle);

  // Jump ring
  const ringGeo = tracker.geo(new THREE.TorusGeometry(0.016, 0.004, 6, 12));
  const ring = createMesh(ringGeo, silverMat, { castShadow: false, receiveShadow: false });
  ring.position.set(0, 0.008, 0);
  whistle.add(ring);

  // Round whistle pea chamber
  const chamberGeo = tracker.geo(new THREE.CylinderGeometry(0.026, 0.026, 0.032, 12));
  chamberGeo.rotateZ(Math.PI / 2);
  const chamber = createMesh(chamberGeo, silverMat);
  chamber.position.set(0, -0.022, 0.006);
  addOutline(chamber, darkOutlineMat, 1.18);
  whistle.add(chamber);

  // Whistle mouthpiece & dark air slot
  const mouthGeo = tracker.geo(new THREE.BoxGeometry(0.028, 0.018, 0.045));
  const mouth = createMesh(mouthGeo, silverMat);
  mouth.position.set(0, -0.012, 0.032);
  addOutline(mouth, darkOutlineMat, 1.18);
  whistle.add(mouth);

  const slotGeo = tracker.geo(new THREE.BoxGeometry(0.018, 0.007, 0.014));
  const slot = createMesh(slotGeo, refDarkMat, { castShadow: false, receiveShadow: false });
  slot.position.set(0, -0.002, 0.026);
  whistle.add(slot);

  // Big soft marshmallow head
  const head = new THREE.Group();
  head.position.set(0, 0.49, 0.01);
  root.add(head);

  const headRx = 0.41;
  const headRy = 0.285;
  const headRz = 0.32;
  const headCenterY = 0.23;

  const headGeo = tracker.geo(new THREE.SphereGeometry(1, 22, 16));
  headGeo.scale(headRx, headRy, headRz);
  const headMesh = createMesh(headGeo, whiteMat);
  headMesh.position.y = headCenterY;
  addOutline(headMesh, outlineMat, 1.045);
  head.add(headMesh);

  // Long wide wing-like floppy ears spanning horizontally out for flight
  const earShape = buildPaddleEarShape(0.76, 0.11, 0.195);
  const earGeo = tracker.geo(
    new THREE.ExtrudeGeometry(earShape, {
      depth: 0.075,
      bevelEnabled: true,
      bevelThickness: 0.036,
      bevelSize: 0.03,
      bevelSegments: 2,
      curveSegments: 10,
    })
  );
  earGeo.center();
  earGeo.translate(0.36, 0, 0);

  const leftEar = new THREE.Group();
  leftEar.position.set(0.30, headCenterY + 0.15, -0.02);
  leftEar.rotation.set(0.18, -0.10, -0.22);
  const leftEarMesh = createMesh(earGeo, whiteMat);
  addOutline(leftEarMesh, outlineMat, 1.055);
  leftEar.add(leftEarMesh);
  head.add(leftEar);

  const rightEarGeo = tracker.geo(earGeo.clone());
  rightEarGeo.rotateY(Math.PI);

  const rightEar = new THREE.Group();
  rightEar.position.set(-0.30, headCenterY + 0.15, -0.02);
  rightEar.rotation.set(0.18, 0.10, 0.22);
  const rightEarMesh = createMesh(rightEarGeo, whiteMat);
  addOutline(rightEarMesh, outlineMat, 1.055);
  rightEar.add(rightEarMesh);
  head.add(rightEar);

  // Sky-blue oval eyes (#60B5F5) + tiny white sparkle glint
  const eyeGeo = tracker.geo(new THREE.SphereGeometry(0.056, 14, 10));
  eyeGeo.scale(1.1, 0.92, 0.42);
  const glintGeo = tracker.geo(new THREE.SphereGeometry(0.017, 8, 8));
  const eyeX = 0.21;
  const eyeY = -0.005;
  for (const sign of [-1, 1]) {
    const ex = sign * eyeX;
    const ez = ellipsoidZ(ex, eyeY, headRx, headRy, headRz, 0.006);
    const eye = createMesh(eyeGeo, eyeBlueMat, { castShadow: false, receiveShadow: false });
    eye.position.set(ex, headCenterY + eyeY, ez);
    eye.rotation.y = sign * 0.34;
    head.add(eye);

    const glint = createMesh(glintGeo, glintMat, { castShadow: false, receiveShadow: false });
    glint.position.set(ex - sign * 0.016, headCenterY + eyeY + 0.018, ez + 0.022);
    head.add(glint);
  }

  // Tiny rosy blush ovals
  const blushGeo = tracker.geo(new THREE.SphereGeometry(0.058, 12, 8));
  blushGeo.scale(1.28, 0.70, 0.3);
  const blushX = 0.275;
  const blushY = -0.09;
  for (const sign of [-1, 1]) {
    const bx = sign * blushX;
    const blush = createMesh(blushGeo, blushMat, { castShadow: false, receiveShadow: false });
    blush.position.set(bx, headCenterY + blushY, ellipsoidZ(bx, blushY, headRx, headRy, headRz, 0.004));
    blush.rotation.y = sign * 0.56;
    head.add(blush);
  }

  // Cute tiny puppy smile
  const smZ0 = ellipsoidZ(0, -0.06, headRx, headRy, headRz, 0.012);
  const smZ1 = ellipsoidZ(0.03, -0.095, headRx, headRy, headRz, 0.014);
  const smZ2 = ellipsoidZ(0.062, -0.068, headRx, headRy, headRz, 0.012);
  head.add(
    buildMouthArc(
      tracker,
      [
        new THREE.Vector3(0, headCenterY - 0.055, smZ0),
        new THREE.Vector3(0.03, headCenterY - 0.095, smZ1),
        new THREE.Vector3(0.062, headCenterY - 0.068, smZ2),
      ],
      0.01,
      smileMat
    )
  );
  head.add(
    buildMouthArc(
      tracker,
      [
        new THREE.Vector3(0, headCenterY - 0.055, smZ0),
        new THREE.Vector3(-0.03, headCenterY - 0.095, smZ1),
        new THREE.Vector3(-0.062, headCenterY - 0.068, smZ2),
      ],
      0.01,
      smileMat
    )
  );

  // Stubby cute arms
  const armGeo = tracker.geo(new THREE.CapsuleGeometry(0.07, 0.11, 6, 10));
  armGeo.translate(0, -0.065, 0);

  const leftArm = new THREE.Group();
  leftArm.position.set(0.21, 0.41, 0.05);
  leftArm.rotation.set(0.15, 0, 0.72);
  const leftArmMesh = createMesh(armGeo, bodyWhiteMat);
  addOutline(leftArmMesh, outlineMat, 1.09);
  leftArm.add(leftArmMesh);
  root.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(-0.21, 0.41, 0.05);
  rightArm.rotation.set(0.15, 0, -0.72);
  const rightArmMesh = createMesh(armGeo, bodyWhiteMat);
  addOutline(rightArmMesh, outlineMat, 1.09);
  rightArm.add(rightArmMesh);
  root.add(rightArm);

  // Stubby little cloud legs resting strictly at y = 0
  const legGeo = tracker.geo(new THREE.CapsuleGeometry(0.076, 0.06, 6, 10));
  legGeo.translate(0, -0.039, 0.02);

  const leftLeg = new THREE.Group();
  leftLeg.position.set(0.115, 0.145, 0.01);
  const leftLegMesh = createMesh(legGeo, bodyWhiteMat);
  addOutline(leftLegMesh, outlineMat, 1.09);
  leftLeg.add(leftLegMesh);
  root.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(-0.115, 0.145, 0.01);
  const rightLegMesh = createMesh(legGeo, bodyWhiteMat);
  addOutline(rightLegMesh, outlineMat, 1.09);
  rightLeg.add(rightLegMesh);
  root.add(rightLeg);

  // Iconic curly cinnamon-roll spiral tail
  const tail = new THREE.Group();
  tail.position.set(0, 0.27, -0.22);
  const spiralPts = [];
  const spiralSteps = 26;
  for (let i = 0; i <= spiralSteps; i++) {
    const f = i / spiralSteps;
    const angle = f * Math.PI * 3.15;
    const rad = 0.018 + f * 0.105;
    spiralPts.push(new THREE.Vector3(Math.cos(angle) * rad, Math.sin(angle) * rad + 0.05, -0.075 - f * 0.025));
  }
  const spiralCurve = new THREE.CatmullRomCurve3(spiralPts);
  const tailGeo = tracker.geo(new THREE.TubeGeometry(spiralCurve, 28, 0.044, 8, false));
  const tailMesh = createMesh(tailGeo, whiteMat);
  addOutline(tailMesh, outlineMat, 1.12);
  tail.add(tailMesh);
  root.add(tail);

  return finalizeCharacterRest({
    name: 'cinnamoroll',
    group,
    parts: {
      root,
      body,
      jersey,
      head,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      leftEar,
      rightEar,
      tail,
      whistle,
    },
    dispose() {
      tracker.dispose();
    },
  });
}

// ---------------------------------------------------------------------------
// 6. Hollow Knight — Silent Spectator on Bench
// ---------------------------------------------------------------------------

function buildHollowKnight(tracker, toonMap) {
  const group = new THREE.Group();
  group.name = 'hollowKnight';
  const root = new THREE.Group();
  group.add(root);

  const maskTex = createCrackedMaskTexture(tracker);
  const maskMat = makeToonMaterial(tracker, toonMap, '#FFFFFF', { map: maskTex });
  const hornMat = makeToonMaterial(tracker, toonMap, '#F0EDE4');
  const voidMat = makeToonMaterial(tracker, toonMap, '#0D0D14');
  const cloakDarkMat = makeToonMaterial(tracker, toonMap, '#25293A', { side: THREE.DoubleSide });
  const cloakUpperMat = makeToonMaterial(tracker, toonMap, '#353B52', { side: THREE.DoubleSide });
  const nailMat = makeToonMaterial(tracker, toonMap, '#CFD6DE');
  const nailEdgeMat = makeToonMaterial(tracker, toonMap, '#EDF2F7');
  const hiltMat = makeToonMaterial(tracker, toonMap, '#282C3A');
  const outlineMat = makeOutlineMaterial(tracker, '#090910');

  // Slender void body inside cloak
  const bodyGeo = tracker.geo(new THREE.CylinderGeometry(0.115, 0.145, 0.42, 12));
  const body = createMesh(bodyGeo, voidMat);
  body.position.set(0, 0.44, 0);
  root.add(body);

  // Layered tattered dark indigo-charcoal cloak (#25293A)
  const cloak = new THREE.Group();
  cloak.position.set(0, 0.65, 0);
  root.add(cloak);

  const lowerCloakGeo = tracker.geo(new THREE.CylinderGeometry(0.16, 0.305, 0.36, 14, 1, true));
  const lowerCloak = createMesh(lowerCloakGeo, cloakDarkMat);
  lowerCloak.position.y = -0.18;
  cloak.add(lowerCloak);

  const upperCloakGeo = tracker.geo(new THREE.CylinderGeometry(0.165, 0.315, 0.22, 14, 1, true));
  const upperCloak = createMesh(upperCloakGeo, cloakUpperMat);
  upperCloak.position.y = -0.10;
  upperCloak.scale.set(1.03, 1.0, 1.02);
  cloak.add(upperCloak);

  // Scalloped/tattered hem flaps
  const cloakFlaps = [];
  const flapGeo = tracker.geo(new THREE.ConeGeometry(0.088, 0.19, 3));
  flapGeo.rotateX(Math.PI);
  flapGeo.scale(1.15, 1.0, 0.28);
  flapGeo.translate(0, -0.085, 0);

  const lowerFlapCount = 10;
  for (let i = 0; i < lowerFlapCount; i++) {
    const a = (i / lowerFlapCount) * Math.PI * 2;
    const flapPivot = new THREE.Group();
    flapPivot.position.set(Math.sin(a) * 0.28, -0.34, Math.cos(a) * 0.28);
    flapPivot.rotation.y = a;
    flapPivot.rotation.x = -0.26;
    const lenScale = i % 2 === 0 ? 1.15 : 0.78;
    const flap = createMesh(flapGeo, i % 3 === 0 ? cloakUpperMat : cloakDarkMat);
    flap.scale.set(1.0, lenScale, 1.0);
    flapPivot.add(flap);
    cloak.add(flapPivot);
    cloakFlaps.push(flapPivot);
  }

  const upperFlapCount = 8;
  for (let i = 0; i < upperFlapCount; i++) {
    const a = (i / upperFlapCount) * Math.PI * 2 + 0.2;
    const flapPivot = new THREE.Group();
    flapPivot.position.set(Math.sin(a) * 0.30, -0.19, Math.cos(a) * 0.29);
    flapPivot.rotation.y = a;
    flapPivot.rotation.x = -0.34;
    const flap = createMesh(flapGeo, cloakUpperMat);
    flap.scale.set(0.95, 0.68, 0.9);
    flapPivot.add(flap);
    cloak.add(flapPivot);
    cloakFlaps.push(flapPivot);
  }

  // Tiny pale silver nail & hilt peeking cleanly on back over shoulder
  const nail = new THREE.Group();
  nail.position.set(0.02, 0.56, -0.265);
  nail.rotation.set(0.14, -0.08, -0.62);
  root.add(nail);

  const bladeGeo = tracker.geo(new THREE.ConeGeometry(0.072, 0.78, 4));
  bladeGeo.scale(0.88, 1.0, 0.24);
  bladeGeo.rotateZ(Math.PI);
  const blade = createMesh(bladeGeo, nailMat);
  blade.position.y = -0.06;
  addOutline(blade, outlineMat, 1.07);
  nail.add(blade);

  const edgeGeo = tracker.geo(new THREE.ConeGeometry(0.028, 0.70, 4));
  edgeGeo.scale(0.75, 1.0, 0.34);
  edgeGeo.rotateZ(Math.PI);
  const edge = createMesh(edgeGeo, nailEdgeMat, { castShadow: false, receiveShadow: false });
  edge.position.set(0, -0.06, -0.012);
  nail.add(edge);

  const guardGeo = tracker.geo(new THREE.CylinderGeometry(0.085, 0.062, 0.055, 8));
  guardGeo.scale(1.05, 1.0, 0.52);
  const guard = createMesh(guardGeo, hiltMat);
  guard.position.y = 0.34;
  addOutline(guard, outlineMat, 1.08);
  nail.add(guard);

  const gripGeo = tracker.geo(new THREE.CylinderGeometry(0.032, 0.028, 0.20, 8));
  const grip = createMesh(gripGeo, hiltMat);
  grip.position.y = 0.45;
  addOutline(grip, outlineMat, 1.12);
  nail.add(grip);

  // Pale cracked-ivory vessel mask head (#F0EDE4)
  const head = new THREE.Group();
  head.position.set(0, 0.65, 0.02);
  root.add(head);

  const maskRx = 0.275;
  const maskRy = 0.245;
  const maskRz = 0.235;
  const headCenterY = 0.24;

  const maskGeo = tracker.geo(new THREE.SphereGeometry(1, 22, 16));
  maskGeo.scale(maskRx, maskRy, maskRz);
  const posAttr = maskGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const z = posAttr.getZ(i);
    const yNorm = y / maskRy;
    const widthMod = 1 + yNorm * 0.06 - yNorm * yNorm * 0.04;
    const zMod = z > 0 ? 0.90 : 0.96;
    posAttr.setXYZ(i, x * widthMod, y, z * zMod);
  }
  maskGeo.computeVertexNormals();
  const maskMesh = createMesh(maskGeo, maskMat);
  maskMesh.position.y = headCenterY;
  addOutline(maskMesh, outlineMat, 1.045);
  head.add(maskMesh);

  // Hollow dark oval eye sockets
  const socketGeo = tracker.geo(new THREE.SphereGeometry(0.072, 14, 12));
  socketGeo.scale(0.84, 1.18, 0.32);
  for (const sign of [-1, 1]) {
    const ex = sign * 0.118;
    const ey = -0.028;
    const ez = ellipsoidZ(ex, ey, maskRx, maskRy, maskRz * 0.90, 0.008);
    const eye = createMesh(socketGeo, voidMat, { castShadow: false, receiveShadow: false });
    eye.position.set(ex, headCenterY + ey, ez);
    eye.rotation.y = sign * 0.28;
    eye.rotation.z = sign * -0.06;
    head.add(eye);
  }

  // Curved sweeping white horns
  const makeHornPoints = (sign) => [
    new THREE.Vector3(sign * 0.155, headCenterY + 0.165, -0.01),
    new THREE.Vector3(sign * 0.245, headCenterY + 0.31, -0.015),
    new THREE.Vector3(sign * 0.235, headCenterY + 0.455, 0.0),
    new THREE.Vector3(sign * 0.145, headCenterY + 0.56, 0.02),
  ];
  const hornRadii = [0.072, 0.056, 0.042, 0.018];

  const leftHornGeo = buildTaperedHornGeometry(tracker, makeHornPoints(1), hornRadii, 18, 10);
  const rightHornGeo = buildTaperedHornGeometry(tracker, makeHornPoints(-1), hornRadii, 18, 10);

  const leftEar = new THREE.Group();
  const leftHorn = createMesh(leftHornGeo, hornMat);
  addOutline(leftHorn, outlineMat, 1.07);
  leftEar.add(leftHorn);
  head.add(leftEar);

  const rightEar = new THREE.Group();
  const rightHorn = createMesh(rightHornGeo, hornMat);
  addOutline(rightHorn, outlineMat, 1.07);
  rightEar.add(rightHorn);
  head.add(rightEar);

  const tipGeo = tracker.geo(new THREE.ConeGeometry(0.026, 0.095, 6));
  for (const [sign, holder] of [[1, leftEar], [-1, rightEar]]) {
    const tip = createMesh(tipGeo, hornMat);
    tip.position.set(sign * 0.228, headCenterY + 0.465, 0.005);
    tip.rotation.z = sign * -0.45;
    addOutline(tip, outlineMat, 1.12);
    holder.add(tip);
  }

  // Slender void arms peeking subtly beneath the cloak
  const armGeo = tracker.geo(new THREE.CapsuleGeometry(0.032, 0.16, 4, 8));
  armGeo.translate(0, -0.09, 0);

  const leftArm = new THREE.Group();
  leftArm.position.set(0.165, 0.55, 0.06);
  leftArm.rotation.set(0.12, 0, 0.25);
  leftArm.add(createMesh(armGeo, voidMat));
  root.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(-0.165, 0.55, 0.06);
  rightArm.rotation.set(0.12, 0, -0.25);
  rightArm.add(createMesh(armGeo, voidMat));
  root.add(rightArm);

  // Slender void legs resting strictly at local y = 0
  const legGeo = tracker.geo(new THREE.CapsuleGeometry(0.036, 0.21, 5, 8));
  legGeo.translate(0, -0.139, 0);

  const leftLeg = new THREE.Group();
  leftLeg.position.set(0.088, 0.28, 0.0);
  leftLeg.add(createMesh(legGeo, voidMat));
  root.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(-0.088, 0.28, 0.0);
  rightLeg.add(createMesh(legGeo, voidMat));
  root.add(rightLeg);

  const tail = new THREE.Group();
  root.add(tail);

  return finalizeCharacterRest({
    name: 'hollowKnight',
    group,
    parts: {
      root,
      body,
      head,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      leftEar,
      rightEar,
      cloak,
      cloakFlaps,
      nail,
      tail,
    },
    dispose() {
      tracker.dispose();
    },
  });
}

// ---------------------------------------------------------------------------
// Public API: createHaikyuuCast(toonMap)
// ---------------------------------------------------------------------------

/**
 * Creates the full 6-character Haikyuu!! volleyball cinematic cast.
 *
 * @param {THREE.Texture|null} toonMap - Optional gradient map for MeshToonMaterial.
 * @returns {{ pompompurin, badtzMaru, piplup, keroppi, cinnamoroll, hollowKnight, dispose }}
 */
export function createHaikyuuCast(toonMap = null) {
  const pompompurin = buildPompompurin(createTracker(), toonMap);
  const badtzMaru = buildBadtzMaru(createTracker(), toonMap);
  const piplup = buildPiplup(createTracker(), toonMap);
  const keroppi = buildKeroppi(createTracker(), toonMap);
  const cinnamoroll = buildCinnamoroll(createTracker(), toonMap);
  const hollowKnight = buildHollowKnight(createTracker(), toonMap);

  const all = [pompompurin, badtzMaru, piplup, keroppi, cinnamoroll, hollowKnight];

  return {
    pompompurin,
    badtzMaru,
    piplup,
    keroppi,
    cinnamoroll,
    hollowKnight,
    dispose() {
      for (const rig of all) {
        if (rig && typeof rig.dispose === 'function') rig.dispose();
      }
    },
  };
}

// ---------------------------------------------------------------------------
// Public API: animateHaikyuuCharacter(rig, mode, t, phase = 0)
// ---------------------------------------------------------------------------

/**
 * Animates a character rig created by createHaikyuuCast(toonMap).
 * Resets all animated parts to rest transforms each call so zero drift occurs.
 *
 * @param {Object} rig - Character descriptor `{ name, group, parts, dispose }`.
 * @param {'idle'|'breathe'|'spinBall'|'run'|'set'|'spike'|'block'|'referee'|'float'|'bench'} mode - Animation mode.
 * @param {number} t - Elapsed time in seconds.
 * @param {number} [phase=0] - Normalized choreography phase in [0, 1].
 */
export function animateHaikyuuCharacter(rig, mode = 'idle', t = 0, phase = 0) {
  if (!rig || !rig.parts) return;
  const { name, parts } = rig;
  const {
    root,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    leftEar,
    rightEar,
    tail,
    beret,
    spikes,
    cloak,
    cloakFlaps,
    nail,
    whistle,
  } = parts;

  // Always reset cleanly to rest transforms before applying this frame's pose
  resetRigToRest(parts);

  const p = clamp01(phase);
  const time = Number.isFinite(t) ? t : 0;

  switch (mode) {
    case 'run': {
      // Energetic anime sprint approach!
      const w = time * 13.8;
      const s = Math.sin(w);
      const c = Math.cos(w);
      const bounce = Math.abs(s);

      if (root) {
        root.position.y += bounce * 0.115;
        root.rotation.x += 0.23 + Math.cos(w * 2) * 0.03;
        root.rotation.y += s * 0.13;
        root.rotation.z += s * 0.065;
      }

      if (leftLeg) leftLeg.rotation.x += s * 0.88;
      if (rightLeg) rightLeg.rotation.x -= s * 0.88;

      if (leftArm) {
        leftArm.rotation.x -= s * 0.92 + 0.18;
        leftArm.rotation.z += 0.12;
      }
      if (rightArm) {
        rightArm.rotation.x += s * 0.92 - 0.18;
        rightArm.rotation.z -= 0.12;
      }

      if (head) {
        head.rotation.x -= 0.16; // eyes locked forward toward the net
        head.rotation.z -= s * 0.05;
        head.rotation.y += c * 0.06;
      }

      if (leftEar) {
        leftEar.rotation.z += bounce * 0.28 + 0.16;
        leftEar.rotation.y -= 0.26 + Math.sin(w * 2 - 0.6) * 0.14;
      }
      if (rightEar) {
        rightEar.rotation.z -= bounce * 0.28 + 0.16;
        rightEar.rotation.y += 0.26 + Math.sin(w * 2 - 0.6) * 0.14;
      }

      if (beret) {
        beret.position.y += bounce * 0.022;
        beret.rotation.x -= 0.08 + Math.sin(w * 2 - 0.4) * 0.06;
        beret.rotation.z += s * 0.08;
      }

      if (tail) tail.rotation.y += Math.sin(w * 2) * 0.55;
      if (spikes) spikes.rotation.x -= 0.08 + bounce * 0.06;
      break;
    }

    case 'set': {
      // Focused setter crouch -> rising overhead set with delicate wrist flick peaking at p ≈ 0.9–1.0
      const crouch = 1 - smoothstep(0.55, 0.92, p);
      const rise = smoothstep(0.52, 0.96, p);
      const flick = smoothstep(0.84, 1.0, p);
      const microBreath = Math.sin(time * 6.0) * 0.012;

      if (root) {
        root.position.y += -0.078 * crouch + 0.065 * rise + microBreath;
        root.rotation.x += lerp(0.18, -0.10, rise);
        root.scale.y += -0.07 * crouch + 0.065 * flick;
        root.scale.x += 0.045 * crouch - 0.03 * flick;
        root.scale.z += 0.045 * crouch - 0.03 * flick;
      }

      // Slight athletic stagger knee bend relaxing at release
      if (leftLeg) leftLeg.rotation.x += lerp(-0.24, 0.06, rise);
      if (rightLeg) rightLeg.rotation.x += lerp(0.22, 0.08, rise);

      // Intense tilted gaze locked upward at the soaring ball
      if (head) {
        head.rotation.x += lerp(-0.32, -0.48, rise);
        head.rotation.z += 0.055;
        head.rotation.y += Math.sin(time * 2.5) * 0.02;
      }

      // Both arms rising overhead to cup & delicately flick the volleyball
      const armLift = easeInOutQuad(smoothstep(0.05, 0.72, p));
      const setArmX = lerp(-0.95, -2.55, armLift) - flick * 0.42;
      const setInwardZ = lerp(0.32, -0.22, armLift) + flick * 0.14;

      if (leftArm) {
        leftArm.rotation.set(setArmX, -0.14 * armLift, setInwardZ);
        leftArm.scale.y = 1 + flick * 0.10;
      }
      if (rightArm) {
        rightArm.rotation.set(setArmX, 0.14 * armLift, -setInwardZ);
        rightArm.scale.y = 1 + flick * 0.10;
      }

      if (spikes) spikes.rotation.x += flick * 0.14 - crouch * 0.05;
      if (tail) tail.rotation.x += lerp(0.18, -0.16, rise);
      break;
    }

    case 'spike': {
      // Iconic Haikyuu!! airborne spike:
      // phase < 0.85: heroic mid-air bow arch, left arm aiming, right paw pulled far back
      // phase >= 0.85: explosive whip-through strike!
      if (p < 0.85) {
        const coil = smoothstep(0.0, 0.68, p);
        const tension = p > 0.68 ? Math.sin(time * 28.0) * 0.015 * smoothstep(0.68, 0.85, p) : 0;

        if (root) {
          // Heroic bow-shaped arch opening hitting shoulder on right (-X)
          root.rotation.x += -0.36 * coil + tension;
          root.rotation.y += -0.30 * coil;
          root.rotation.z += -0.06 * coil;
          root.scale.y += 0.04 * coil;
          root.scale.z -= 0.025 * coil;
        }

        // Left aiming arm pointing forward & up toward the ball
        if (leftArm) {
          leftArm.rotation.set(
            lerp(0.12, -2.28, coil),
            0.12 * coil,
            lerp(0.58, 0.24, coil)
          );
        }

        // Right hitting paw pulled FAR back high behind head (Rx > 0 rotates downward arm backward & up!)
        if (rightArm) {
          rightArm.rotation.set(
            lerp(0.12, 2.48, coil) + tension * 2.0,
            -0.25 * coil,
            lerp(-0.58, -0.52, coil)
          );
        }

        // Legs tucked back behind in dramatic bow arc
        if (leftLeg) {
          leftLeg.rotation.x += 0.88 * coil;
          leftLeg.rotation.z += 0.12 * coil;
        }
        if (rightLeg) {
          rightLeg.rotation.x += 1.06 * coil;
          rightLeg.rotation.z -= 0.10 * coil;
        }

        // Keep determined eyes fixed on the volleyball
        if (head) {
          head.rotation.x += 0.16 * coil;
          head.rotation.y += 0.18 * coil;
        }

        // Ears streaming dramatically back in mid-air rush
        const flutter = Math.sin(time * 18.0) * 0.07;
        if (leftEar) {
          leftEar.rotation.y -= 0.56 * coil;
          leftEar.rotation.z += (0.28 + flutter) * coil;
        }
        if (rightEar) {
          rightEar.rotation.y += 0.56 * coil;
          rightEar.rotation.z -= (0.28 + flutter) * coil;
        }

        if (beret) {
          beret.rotation.x -= 0.14 * coil;
          beret.position.y += 0.015 * coil;
        }

        if (tail) tail.rotation.x -= 0.35 * coil;
      } else {
        // Explosive whip-through strike!
        const k = easeOutCubic((p - 0.85) / 0.15);
        const snapPulse = Math.sin(k * Math.PI);

        if (root) {
          root.rotation.x += lerp(-0.36, 0.54, k);
          root.rotation.y += lerp(-0.30, 0.30, k);
          root.rotation.z += lerp(-0.06, 0.08, k);
          root.scale.y += 0.08 * snapPulse - 0.03 * k;
          root.scale.x -= 0.04 * snapPulse;
        }

        // Right hitting paw whips OVER THE TOP (2.48 -> 5.58 rad) straight down-forward across body!
        if (rightArm) {
          const swingX = lerp(2.48, 5.58, k);
          const swingZ = lerp(-0.52, 0.34, k);
          rightArm.rotation.set(swingX, lerp(-0.25, 0.28, k), swingZ);
          rightArm.scale.y = 1 + 0.14 * snapPulse;
        }

        // Left aiming arm pulls sharply down-back to ribs for whip torque
        if (leftArm) {
          leftArm.rotation.set(
            lerp(-2.28, 0.62, k),
            lerp(0.12, -0.18, k),
            lerp(0.24, 0.46, k)
          );
        }

        // Legs whip sharply forward in iconic anime crunch follow-through
        if (leftLeg) {
          leftLeg.rotation.x += lerp(0.88, -0.72, k);
          leftLeg.rotation.z += lerp(0.12, 0.06, k);
        }
        if (rightLeg) {
          rightLeg.rotation.x += lerp(1.06, -0.54, k);
          rightLeg.rotation.z -= lerp(0.10, 0.05, k);
        }

        if (head) {
          head.rotation.x += lerp(0.16, -0.26, k);
          head.rotation.y += lerp(0.18, -0.10, k);
        }

        // Ears whip forward from sudden body stop
        if (leftEar) {
          leftEar.rotation.y += lerp(-0.56, 0.18, k);
          leftEar.rotation.z += lerp(0.28, -0.10, k);
        }
        if (rightEar) {
          rightEar.rotation.y += lerp(0.56, -0.18, k);
          rightEar.rotation.z += lerp(-0.28, 0.10, k);
        }

        if (beret) {
          beret.position.y += 0.048 * snapPulse;
          beret.rotation.x += lerp(-0.14, 0.18, k);
        }

        if (tail) tail.rotation.x += lerp(-0.35, 0.42, k);
      }
      break;
    }

    case 'block': {
      // Intense defensive crouch (p < 0.25) launching into stiff vertical wall block (p >= 0.25)
      if (p < 0.25) {
        const c = easeOutCubic(p / 0.25);

        if (root) {
          root.position.y -= 0.125 * c;
          root.scale.y -= 0.11 * c;
          root.scale.x += 0.08 * c;
          root.scale.z += 0.08 * c;
          root.rotation.x += 0.22 * c;
        }

        if (head) head.rotation.x -= 0.20 * c;

        // Flippers/arms coiled low & wide beside knees ready to explode upward
        if (leftArm) leftArm.rotation.set(-0.55 * c, 0, lerp(0.58, 0.36, c));
        if (rightArm) rightArm.rotation.set(-0.55 * c, 0, lerp(-0.58, -0.36, c));

        if (leftLeg) leftLeg.rotation.x -= 0.22 * c;
        if (rightLeg) rightLeg.rotation.x -= 0.22 * c;
        if (cloak) cloak.rotation.x += 0.16 * c;
      } else {
        const k = easeOutCubic((p - 0.25) / 0.20);
        const launchPulse = Math.sin(k * Math.PI);
        const wallTension = Math.sin(time * 22.0) * 0.015;

        if (root) {
          root.position.y += lerp(-0.125, 0.025, k);
          root.scale.y += lerp(-0.11, 0.02, k) + 0.07 * launchPulse;
          root.scale.x += lerp(0.08, -0.02, k) - 0.03 * launchPulse;
          root.scale.z += lerp(0.08, -0.02, k) - 0.03 * launchPulse;
          root.rotation.x += lerp(0.22, -0.06, k);
        }

        if (head) head.rotation.x += lerp(-0.20, -0.22, k);

        // Stiff vertical wall block straight above head angled slightly over the net
        const blockArmX = lerp(-0.55, -2.86, k) + wallTension;
        if (leftArm) {
          leftArm.rotation.set(blockArmX, 0.06 * k, lerp(0.36, -0.07, k));
          leftArm.scale.y = 1 + 0.12 * k;
        }
        if (rightArm) {
          rightArm.rotation.set(blockArmX, -0.06 * k, lerp(-0.36, 0.07, k));
          rightArm.scale.y = 1 + 0.12 * k;
        }

        if (leftLeg) {
          leftLeg.rotation.x += lerp(-0.22, 0.12, k);
          leftLeg.rotation.z += 0.08 * k;
        }
        if (rightLeg) {
          rightLeg.rotation.x += lerp(-0.22, 0.12, k);
          rightLeg.rotation.z -= 0.08 * k;
        }

        if (cloak) cloak.rotation.x += lerp(0.16, -0.22, k);
        if (tail) tail.rotation.x -= 0.22 * k;
      }
      break;
    }

    case 'referee':
    case 'float': {
      // Cinnamoroll hovering gently, long ears flapping softly, whistle bob & optional arm wave
      const hover = Math.sin(time * 2.5);
      const sway = Math.sin(time * 1.4);
      const flap = Math.sin(time * 5.0);
      const flapLag = Math.sin(time * 5.0 - 0.65);

      if (root) {
        root.position.y += 0.16 + hover * 0.085;
        root.rotation.x += 0.10 + Math.cos(time * 2.5) * 0.035;
        root.rotation.z += sway * 0.075;
      }

      if (leftEar) {
        leftEar.rotation.z += flap * 0.44;
        leftEar.rotation.x += flapLag * 0.14;
      }
      if (rightEar) {
        rightEar.rotation.z -= flap * 0.44;
        rightEar.rotation.x += flapLag * 0.14;
      }

      if (mode === 'referee') {
        // Cheerful referee call wave
        if (rightArm) {
          rightArm.rotation.set(-0.34, 0.16, -2.18 + Math.sin(time * 6.2) * 0.28);
        }
        if (leftArm) {
          leftArm.rotation.set(-0.18, 0, 0.56 + flap * 0.14);
        }
      } else {
        if (leftArm) leftArm.rotation.z += 0.18 + flap * 0.12;
        if (rightArm) rightArm.rotation.z -= 0.18 + flap * 0.12;
      }

      if (leftLeg) leftLeg.rotation.x += 0.18 + Math.sin(time * 2.8) * 0.10;
      if (rightLeg) rightLeg.rotation.x += 0.18 - Math.sin(time * 2.8) * 0.10;
      if (tail) tail.rotation.z += Math.sin(time * 3.0) * 0.18;

      if (whistle) {
        whistle.rotation.z += Math.sin(time * 2.5 - 0.7) * 0.14 + sway * 0.08;
        whistle.rotation.x += Math.cos(time * 2.5 - 0.5) * 0.16;
      }
      break;
    }

    case 'bench': {
      // Hollow Knight seated calmly on the y = 0.42 wooden bench
      const breath = Math.sin(time * 1.65);

      if (root) {
        root.position.y -= 0.22;
        root.scale.y += breath * 0.016;
        root.scale.x -= breath * 0.008;
        root.scale.z -= breath * 0.008;
      }

      // Legs tucked naturally forward over bench front edge
      if (leftLeg) {
        leftLeg.rotation.x = -Math.PI * 0.44;
        leftLeg.rotation.z = 0.08;
      }
      if (rightLeg) {
        rightLeg.rotation.x = -Math.PI * 0.44;
        rightLeg.rotation.z = -0.08;
      }

      // Quiet calm posture watching the epic rally
      if (head) {
        head.rotation.x -= 0.06;
        head.rotation.y += Math.sin(time * 0.55) * 0.09;
        head.rotation.z += Math.sin(time * 0.9) * 0.025;
      }

      if (leftArm) leftArm.rotation.x -= 0.28 + breath * 0.03;
      if (rightArm) rightArm.rotation.x -= 0.28 + breath * 0.03;

      if (cloak) cloak.rotation.z += Math.sin(time * 1.15) * 0.018;
      if (cloakFlaps) {
        for (let i = 0; i < cloakFlaps.length; i++) {
          const ripple = Math.sin(time * 2.4 + i * 0.72) * 0.09 + Math.sin(time * 1.2 + i * 1.05) * 0.04;
          cloakFlaps[i].rotation.x -= 0.26 + ripple;
        }
      }
      if (nail) nail.rotation.z += breath * 0.015;
      break;
    }

    case 'breathe': {
      // Focused pre-match deep inhalation/exhalation cycle (14.0–20.0s)
      const cycle = Math.sin(time * 1.45);
      const inhale = (cycle + 1) * 0.5;
      const lag = Math.sin(time * 1.45 - 0.35);
      const earLag = Math.sin(time * 1.45 - 0.45);

      // Gentle torso/chest expansion & lift while keeping feet strictly rooted at y = 0
      if (root) {
        root.scale.y += inhale * 0.032;
        root.scale.x += cycle * 0.014;
        root.scale.z += cycle * 0.022;
        root.rotation.x -= inhale * 0.025;
      }

      // Shoulders rising subtly with calm readiness
      if (leftArm) {
        leftArm.position.y += inhale * 0.022;
        leftArm.rotation.x += 0.06 - inhale * 0.05;
        leftArm.rotation.z += cycle * 0.035;
      }
      if (rightArm) {
        rightArm.position.y += inhale * 0.022;
        rightArm.rotation.x += 0.06 - inhale * 0.05;
        rightArm.rotation.z -= cycle * 0.035;
      }

      // Head lifting gently with resolute eyes fixed ahead
      if (head) {
        head.position.y += inhale * 0.018;
        head.rotation.x -= 0.06 + inhale * 0.07;
        head.rotation.z += Math.sin(time * 0.725) * 0.015;
      }

      // Subtle beret & ear bounce with soft phase lag
      if (beret) {
        beret.position.y += inhale * 0.012;
        beret.rotation.x -= lag * 0.035;
      }
      if (leftEar) {
        leftEar.rotation.z += earLag * 0.065 + inhale * 0.03;
      }
      if (rightEar) {
        rightEar.rotation.z -= earLag * 0.065 + inhale * 0.03;
      }

      // Calm rooted court stance (soles stay flat on the floor)
      if (leftLeg) leftLeg.rotation.z += 0.015;
      if (rightLeg) rightLeg.rotation.z -= 0.015;

      if (tail) tail.rotation.y += cycle * 0.05;
      if (spikes) spikes.rotation.x -= inhale * 0.03;
      if (cloak) cloak.rotation.x += cycle * 0.02;
      break;
    }

    case 'spinBall': {
      // Serious Kageyama-style poised stance (20.0–25.5s):
      // Right flipper raised steadily forward & up aimed toward the volleyball at world (-1.32, 1.25, -0.18)
      // when Badtz-Maru stands at (-1.65, 0, -0.55), rotY = 0.65 (bottom contact at (-1.32, 1.01, -0.18)).
      const breath = Math.sin(time * 1.6);
      const bounce = Math.sin(time * 5.2);
      const micro = Math.sin(time * 10.4) * 0.012;

      if (root) {
        root.scale.y += breath * 0.015;
        root.scale.x -= breath * 0.007;
        root.scale.z -= breath * 0.007;
        root.rotation.x -= 0.045;
        root.rotation.y += 0.04;
      }

      // Right flipper raised out in front/upward with subtle wrist micro-bounce to spin the ball
      if (rightArm) {
        rightArm.position.x += 0.03;
        rightArm.position.y += 0.04 + bounce * 0.010;
        rightArm.position.z += 0.06;
        rightArm.rotation.set(-2.319 + bounce * 0.042, micro, 0.377 + micro * 0.5);
        rightArm.scale.y = 1.42 + bounce * 0.028;
      }

      // Left flipper poised calmly at his side as athletic counterbalance
      if (leftArm) {
        leftArm.rotation.set(0.18, -0.08, 0.44 + bounce * 0.025);
      }

      // Focused tilted head gaze locked up toward the spinning volleyball
      if (head) {
        head.rotation.x -= 0.42 + bounce * 0.018;
        head.rotation.y += 0.08;
        head.rotation.z += 0.065;
      }

      // Grounded stance with slight confident toe stagger (feet remain flat at y = 0)
      if (leftLeg) leftLeg.rotation.y += 0.10;
      if (rightLeg) rightLeg.rotation.y -= 0.08;

      if (spikes) spikes.rotation.x -= 0.06 + bounce * 0.03;
      if (tail) tail.rotation.y += Math.sin(time * 2.1) * 0.05;
      break;
    }

    case 'idle':
    default: {
      // Gentle living breathing & ear/cloak sway (graceful fallback for unknown modes)
      if (name === 'hollowKnight') {
        const breath = Math.sin(time * 1.65);
        if (root) root.scale.y += breath * 0.015;
        if (head) head.rotation.z += Math.sin(time * 0.8) * 0.022;
        if (cloakFlaps) {
          for (let i = 0; i < cloakFlaps.length; i++) {
            const breeze = Math.sin(time * 2.5 + i * 0.65) * 0.12 + Math.sin(time * 1.1 + i * 1.1) * 0.05;
            cloakFlaps[i].rotation.x -= 0.06 + breeze;
          }
        }
        if (cloak) cloak.rotation.z += Math.sin(time * 1.3) * 0.02;
      } else if (name === 'badtzMaru') {
        const breath = Math.sin(time * 1.45);
        if (root) root.scale.y += breath * 0.014;
        if (head) {
          head.rotation.y += Math.sin(time * 0.72) * 0.065;
          head.rotation.x -= 0.025;
        }
        if (tail) tail.rotation.y += Math.sin(time * 1.4) * 0.06;
      } else {
        const breath = Math.sin(time * 2.1);
        if (root) {
          root.scale.y += breath * 0.024;
          root.scale.x -= breath * 0.012;
          root.scale.z -= breath * 0.012;
        }
        if (head) {
          head.rotation.z += Math.sin(time * 1.15) * 0.035;
          head.rotation.x += Math.sin(time * 1.7) * 0.02;
        }
        if (leftEar) leftEar.rotation.z += Math.sin(time * 2.1 - 0.3) * 0.06;
        if (rightEar) rightEar.rotation.z -= Math.sin(time * 2.1 - 0.3) * 0.06;
        if (tail) tail.rotation.y += Math.sin(time * 2.8) * 0.22;
        if (cloak) cloak.rotation.x += Math.sin(time * 2.0) * 0.03;
        if (whistle) whistle.rotation.z += Math.sin(time * 2.0 - 0.5) * 0.06;
      }
      break;
    }
  }
}

import * as THREE from 'three';

/**
 * Procedural low-poly cel-shaded character factory & animation module
 * for SMORS CAFE's "Inner Palace Sunset Stroll" (Los Diarios de la Boticaria)
 * Three.js 0.160.0 cinematic.
 *
 * All characters face +Z locally with feet resting accurately at local y = 0.
 * Zero external frameworks; all geometries, materials, and canvas textures
 * are tracked per character rig and disposed cleanly via rig.dispose() or cast.dispose().
 */

// ---------------------------------------------------------------------------
// Internal helpers: resource tracking, toon materials, outlines, geometry
// ---------------------------------------------------------------------------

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
 * Adds a subtle inverted-hull cel outline child to a mesh.
 * Shares geometry (no extra GPU buffer) and never casts shadows.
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

/**
 * Returns the Z coordinate on an ellipsoid (rx, ry, rz) for a given (x, y)
 * on the front (+Z) face, keeping eyes, blush, and beaks flush on heads.
 */
function ellipsoidZ(x, y, rx, ry, rz, offset = 0) {
  const t = 1 - (x * x) / (rx * rx) - (y * y) / (ry * ry);
  return Math.sqrt(Math.max(0.001, t)) * rz + offset;
}

/**
 * Captures the rest transform on any Object3D so animations never drift.
 */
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
  saveRest(charObj.parts.root);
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

/**
 * Builds a rounded flat paddle/ear shape for Pompompurin & Cinnamoroll.
 */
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

/**
 * Builds a tapered curved horn BufferGeometry along a CatmullRomCurve3.
 */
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
    const radius = radii[r0] + (radii[r1] - radii[r0]) * rt;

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

/**
 * Builds a simple webbed bird/frog foot resting strictly at local y = 0..footH.
 */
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

/**
 * Helper to create a curved smile/mouth arc mesh.
 */
function buildMouthArc(tracker, points, radius, mat) {
  const curve = new THREE.QuadraticBezierCurve3(points[0], points[1], points[2]);
  const geo = tracker.geo(new THREE.TubeGeometry(curve, 10, radius, 6, false));
  return createMesh(geo, mat, { castShadow: false, receiveShadow: false });
}

/**
 * Builds a single tiny flat oval petal shape radiating from (0, 0) along +Y.
 */
function buildLeafShape(length = 0.12, halfW = 0.045) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(halfW * 1.1, length * 0.3, halfW * 0.9, length * 0.78, 0, length);
  s.bezierCurveTo(-halfW * 0.9, length * 0.78, -halfW * 1.1, length * 0.3, 0, 0);
  return s;
}

/**
 * Procedural cracked-ivory shell CanvasTexture for the Hollow Knight mask.
 * On Three.js SphereGeometry, u = 0.25 maps straight to +Z (front center),
 * v = 0.5 is equator, v = 1 is +Y top.
 */
function createCrackedMaskTexture(tracker) {
  if (typeof document === 'undefined') return null;

  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Warm pale ivory shell base
  ctx.fillStyle = '#F0EDE4';
  ctx.fillRect(0, 0, w, h);

  // Subtle cool moonlit shading toward lower chin and edges
  const grad = ctx.createRadialGradient(w * 0.25, h * 0.42, 18, w * 0.25, h * 0.5, 160);
  grad.addColorStop(0, 'rgba(255, 253, 248, 0.28)');
  grad.addColorStop(0.65, 'rgba(220, 224, 232, 0.0)');
  grad.addColorStop(1, 'rgba(175, 182, 198, 0.22)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Hairline shell cracks placed across the front (+Z -> u ~ 0.25) brow & temple
  const drawCrack = (pts, widthPx, color = '#454858') => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0] * w, pts[0][1] * h);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i][0] * w, pts[i][1] * h);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = widthPx;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  };

  // Faint ivory highlight edge next to main cracks for crisp carved depth
  const mainBrowCrack = [
    [0.215, 0.16],
    [0.224, 0.24],
    [0.214, 0.31],
    [0.232, 0.38],
    [0.226, 0.45],
  ];
  drawCrack(mainBrowCrack.map(([u, v]) => [u + 0.0025, v + 0.002]), 2.6, 'rgba(255,255,255,0.55)');
  drawCrack(mainBrowCrack, 2.2, '#3D4150');
  // Fine secondary branches from brow crack
  drawCrack([[0.224, 0.24], [0.242, 0.27], [0.252, 0.295]], 1.4, '#505466');
  drawCrack([[0.214, 0.31], [0.198, 0.345], [0.194, 0.378]], 1.2, '#595D70');

  // Delicate hairline crack curving down from the right-upper temple
  const cheekCrack = [
    [0.298, 0.22],
    [0.289, 0.29],
    [0.295, 0.355],
    [0.281, 0.415],
  ];
  drawCrack(cheekCrack, 1.7, '#4B4E60');
  drawCrack([[0.289, 0.29], [0.276, 0.32]], 1.1, '#5F6376');

  // Subtle lower cheek fissure near chin
  drawCrack([
    [0.272, 0.67],
    [0.264, 0.72],
    [0.270, 0.77],
  ], 1.3, '#585C6E');

  // Light weathering specks on shell
  ctx.fillStyle = 'rgba(130, 128, 120, 0.14)';
  const specks = [
    [0.24, 0.21, 2.1], [0.265, 0.24, 1.6], [0.205, 0.41, 1.8],
    [0.31, 0.48, 2.0], [0.19, 0.57, 1.5], [0.25, 0.64, 1.7],
    [0.23, 0.74, 2.2], [0.285, 0.58, 1.4],
  ];
  for (const [su, sv, sr] of specks) {
    ctx.beginPath();
    ctx.arc(su * w, sv * h, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tracker.tex(tex);
}

/**
 * Emissive companion texture for Hollow Knight's mask: keeps moonlit ivory glow
 * soft across the shell while leaving cracks crisp and un-washed-out.
 */
function createMaskEmissiveTexture(tracker) {
  if (typeof document === 'undefined') return null;

  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#D9E4F8';
  ctx.fillRect(0, 0, w, h);

  const darkenCrack = (pts, widthPx) => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0] * w, pts[0][1] * h);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i][0] * w, pts[i][1] * h);
    }
    ctx.strokeStyle = '#181C26';
    ctx.lineWidth = widthPx;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  };

  darkenCrack([[0.215, 0.16], [0.224, 0.24], [0.214, 0.31], [0.232, 0.38], [0.226, 0.45]], 2.8);
  darkenCrack([[0.224, 0.24], [0.242, 0.27], [0.252, 0.295]], 1.8);
  darkenCrack([[0.214, 0.31], [0.198, 0.345], [0.194, 0.378]], 1.5);
  darkenCrack([[0.298, 0.22], [0.289, 0.29], [0.295, 0.355], [0.281, 0.415]], 2.2);
  darkenCrack([[0.289, 0.29], [0.276, 0.32]], 1.4);
  darkenCrack([[0.272, 0.67], [0.264, 0.72], [0.270, 0.77]], 1.6);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tracker.tex(tex);
}

/**
 * Builds the tiny blooming green medicinal herb sprig held in Pompompurin's right paw.
 */
function buildHerbSprig(tracker, toonMap, outlineMat) {
  const sprig = new THREE.Group();

  const stemMat = makeToonMaterial(tracker, toonMap, '#387A45');
  const leafLightMat = makeToonMaterial(tracker, toonMap, '#64C674', { side: THREE.DoubleSide });
  const leafDarkMat = makeToonMaterial(tracker, toonMap, '#2F8A55', { side: THREE.DoubleSide });
  const petalCreamMat = makeToonMaterial(tracker, toonMap, '#FFF7E8', { side: THREE.DoubleSide });
  const petalBlushMat = makeToonMaterial(tracker, toonMap, '#F4B6CA', { side: THREE.DoubleSide });
  const pollenMat = makeToonMaterial(tracker, toonMap, '#F6C948', { emissive: '#E5A92A', emissiveIntensity: 0.22 });
  const twineMat = makeToonMaterial(tracker, toonMap, '#D9C096');

  // Delicate curved green main stem rising upward-forward
  const mainStemCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, -0.05, 0),
    new THREE.Vector3(-0.015, 0.14, 0.03),
    new THREE.Vector3(0.025, 0.31, 0.08)
  );
  const stemGeo = tracker.geo(new THREE.TubeGeometry(mainStemCurve, 10, 0.012, 6, false));
  const stemMesh = createMesh(stemGeo, stemMat, { castShadow: false, receiveShadow: false });
  addOutline(stemMesh, outlineMat, 1.24);
  sprig.add(stemMesh);

  // Small side branch
  const sideStemCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.008, 0.13, 0.025),
    new THREE.Vector3(-0.065, 0.19, 0.055),
    new THREE.Vector3(-0.095, 0.25, 0.075)
  );
  const sideStemGeo = tracker.geo(new THREE.TubeGeometry(sideStemCurve, 6, 0.009, 5, false));
  sprig.add(createMesh(sideStemGeo, stemMat, { castShadow: false, receiveShadow: false }));

  // Tiny cream twine wrap near grip
  const twineGeo = tracker.geo(new THREE.TorusGeometry(0.018, 0.0055, 6, 12));
  const twine = createMesh(twineGeo, twineMat, { castShadow: false, receiveShadow: false });
  twine.position.set(-0.004, 0.02, 0.004);
  twine.rotation.x = Math.PI * 0.45;
  sprig.add(twine);

  // Layered medicinal leaves
  const leafGeo = tracker.geo(new THREE.ShapeGeometry(buildLeafShape(0.115, 0.044), 6));
  const leafSpecs = [
    { pos: [-0.01, 0.09, 0.02], rot: [0.3, 0.4, 0.95], scale: 1.0, light: true },
    { pos: [0.005, 0.14, 0.032], rot: [0.15, -0.3, -0.82], scale: 0.92, light: false },
    { pos: [-0.012, 0.20, 0.05], rot: [0.42, 0.25, 0.65], scale: 0.84, light: true },
    { pos: [0.018, 0.23, 0.062], rot: [0.22, -0.45, -0.58], scale: 0.78, light: true },
    { pos: [-0.072, 0.20, 0.06], rot: [0.35, 0.18, 1.05], scale: 0.72, light: false },
  ];
  for (const spec of leafSpecs) {
    const leaf = createMesh(leafGeo, spec.light ? leafLightMat : leafDarkMat, {
      castShadow: false,
      receiveShadow: false,
    });
    leaf.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
    leaf.rotation.set(spec.rot[0], spec.rot[1], spec.rot[2]);
    leaf.scale.setScalar(spec.scale);
    sprig.add(leaf);
  }

  // Cute blooming star-shaped medicinal flower cluster at top
  const makeBloom = (cx, cy, cz, scale, petalMat) => {
    const bloom = new THREE.Group();
    bloom.position.set(cx, cy, cz);
    bloom.rotation.set(0.55, 0.2, 0.15);
    bloom.scale.setScalar(scale);

    const petalGeo = tracker.geo(new THREE.ShapeGeometry(buildLeafShape(0.056, 0.025), 5));
    const count = 5;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const p = createMesh(petalGeo, petalMat, { castShadow: false, receiveShadow: false });
      p.rotation.z = a;
      p.rotation.x = -0.35;
      bloom.add(p);
    }
    const centerGeo = tracker.geo(new THREE.SphereGeometry(0.016, 8, 8));
    bloom.add(createMesh(centerGeo, pollenMat, { castShadow: false, receiveShadow: false }));
    return bloom;
  };

  sprig.add(makeBloom(0.028, 0.315, 0.088, 1.0, petalCreamMat));
  sprig.add(makeBloom(-0.095, 0.258, 0.082, 0.72, petalBlushMat));

  return sprig;
}

// ---------------------------------------------------------------------------
// 1. Pompompurin — Curious Apothecary Protagonist (~1.30 tall incl. beret stem)
// ---------------------------------------------------------------------------

function buildPompompurin(tracker, toonMap) {
  const group = new THREE.Group();
  group.name = 'pompompurin';
  const root = new THREE.Group();
  group.add(root);

  const goldMat = makeToonMaterial(tracker, toonMap, '#F4D378');
  const beretMat = makeToonMaterial(tracker, toonMap, '#6E3F24');
  const darkMat = makeToonMaterial(tracker, toonMap, '#382214');
  const glintMat = makeToonMaterial(tracker, toonMap, '#FFFFFF', { emissive: '#FFF5DC', emissiveIntensity: 0.4 });
  const blushMat = makeToonMaterial(tracker, toonMap, '#F294A4');
  const jadeMat = makeToonMaterial(tracker, toonMap, '#2D8A68', { side: THREE.DoubleSide });
  const creamMat = makeToonMaterial(tracker, toonMap, '#F8E8C4', { side: THREE.DoubleSide });
  const woodMat = makeToonMaterial(tracker, toonMap, '#8C5A34');
  const woodDarkMat = makeToonMaterial(tracker, toonMap, '#5E391F');
  const brassMat = makeToonMaterial(tracker, toonMap, '#E3B85A');
  const outlineMat = makeOutlineMaterial(tracker, '#4A2B18');

  // Plump pear-shaped lower body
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
  const bodyGeo = tracker.geo(new THREE.LatheGeometry(bodyProfile, 22));
  bodyGeo.scale(1.0, 1.0, 0.93);
  const body = createMesh(bodyGeo, goldMat);
  addOutline(body, outlineMat, 1.042);
  root.add(body);

  // Emerald-jade & cream apothecary waist sash (#2D8A68 / #F8E8C4)
  const sash = new THREE.Group();
  sash.position.set(0, 0.39, 0);
  root.add(sash);

  // Slightly tapered snug obi band wrapping torso waist
  const sashBandGeo = tracker.geo(new THREE.CylinderGeometry(0.415, 0.435, 0.115, 24, 1, true));
  sashBandGeo.scale(1.015, 1.0, 0.948);
  const sashBand = createMesh(sashBandGeo, jadeMat);
  addOutline(sashBand, outlineMat, 1.04);
  sash.add(sashBand);

  // Cream cord/trim along upper and lower waist sash edge
  const cordGeo = tracker.geo(new THREE.TorusGeometry(0.422, 0.015, 8, 28));
  cordGeo.rotateX(Math.PI / 2);
  cordGeo.scale(1.015, 1.0, 0.948);

  const upperTrim = createMesh(cordGeo, creamMat);
  upperTrim.position.y = 0.056;
  sash.add(upperTrim);

  const lowerTrim = createMesh(cordGeo, creamMat);
  lowerTrim.position.y = -0.056;
  lowerTrim.scale.set(1.028, 1.0, 1.028);
  sash.add(lowerTrim);

  // Cute front-center cream obijime cord knot
  const centerKnotGeo = tracker.geo(new THREE.SphereGeometry(0.032, 10, 8));
  centerKnotGeo.scale(1.2, 0.92, 0.72);
  const centerKnot = createMesh(centerKnotGeo, creamMat);
  centerKnot.position.set(0, 0.0, 0.405);
  addOutline(centerKnot, outlineMat, 1.12);
  sash.add(centerKnot);

  // Tied emerald bow + fluttering cream-tipped sash tails on back (-Z)
  const sashBow = new THREE.Group();
  sashBow.position.set(0, 0.0, -0.405);
  sash.add(sashBow);

  const bowLoopGeo = tracker.geo(new THREE.TorusGeometry(0.058, 0.022, 8, 14));
  for (const sign of [-1, 1]) {
    const loop = createMesh(bowLoopGeo, jadeMat);
    loop.position.set(sign * 0.068, 0.01, -0.012);
    loop.rotation.set(0.1, sign * 0.25, sign * 0.2);
    loop.scale.set(1.15, 0.72, 0.65);
    addOutline(loop, outlineMat, 1.09);
    sashBow.add(loop);
  }
  const bowTailShape = new THREE.Shape();
  bowTailShape.moveTo(-0.026, 0);
  bowTailShape.lineTo(0.026, 0);
  bowTailShape.lineTo(0.038, -0.155);
  bowTailShape.lineTo(0, -0.125);
  bowTailShape.lineTo(-0.038, -0.155);
  bowTailShape.closePath();
  const bowTailGeo = tracker.geo(new THREE.ExtrudeGeometry(bowTailShape, { depth: 0.014, bevelEnabled: false }));
  for (const sign of [-1, 1]) {
    const bt = createMesh(bowTailGeo, sign > 0 ? jadeMat : creamMat);
    bt.position.set(sign * 0.028, -0.01, -0.02);
    bt.rotation.set(0.18, 0, sign * 0.28);
    addOutline(bt, outlineMat, 1.08);
    sashBow.add(bt);
  }

  // Small wooden apothecary medicine pouch/inro hanging cleanly outside his left hip (+X)
  const pouch = new THREE.Group();
  pouch.position.set(0.445, -0.015, 0.155);
  sash.add(pouch);

  const strapGeo = tracker.geo(new THREE.CylinderGeometry(0.01, 0.01, 0.095, 6));
  const strap = createMesh(strapGeo, creamMat, { castShadow: false, receiveShadow: false });
  strap.position.set(0, -0.04, 0.01);
  pouch.add(strap);

  const pouchBodyGeo = tracker.geo(new THREE.BoxGeometry(0.115, 0.135, 0.072));
  const pouchBody = createMesh(pouchBodyGeo, woodMat);
  pouchBody.position.set(0.015, -0.125, 0.015);
  pouchBody.rotation.z = -0.14;
  addOutline(pouchBody, outlineMat, 1.08);
  pouch.add(pouchBody);

  // Carved darker lid seam + brass toggle bead on medicine pouch
  const lidBandGeo = tracker.geo(new THREE.BoxGeometry(0.124, 0.024, 0.08));
  const lidBand = createMesh(lidBandGeo, woodDarkMat);
  lidBand.position.set(0.01, -0.088, 0.015);
  lidBand.rotation.z = -0.14;
  pouch.add(lidBand);

  const beadGeo = tracker.geo(new THREE.SphereGeometry(0.018, 8, 8));
  const bead = createMesh(beadGeo, brassMat);
  bead.position.set(0.018, -0.128, 0.056);
  pouch.add(bead);

  // Tiny decorative cream collar strap around neck
  const neckCollarGeo = tracker.geo(new THREE.TorusGeometry(0.245, 0.024, 8, 22));
  neckCollarGeo.rotateX(Math.PI / 2);
  neckCollarGeo.scale(1.0, 1.0, 0.94);
  const neckCollar = createMesh(neckCollarGeo, jadeMat);
  neckCollar.position.set(0, 0.675, 0.01);
  addOutline(neckCollar, outlineMat, 1.08);
  root.add(neckCollar);

  const clasp = createMesh(beadGeo, creamMat);
  clasp.position.set(0, 0.665, 0.245);
  clasp.scale.setScalar(1.25);
  root.add(clasp);

  // Plump rounded head group (pivots cleanly at neck y = 0.62)
  const head = new THREE.Group();
  head.position.set(0, 0.62, 0.01);
  root.add(head);

  const headRx = 0.36;
  const headRy = 0.295;
  const headRz = 0.33;
  const headCenterY = 0.20;

  const headGeo = tracker.geo(new THREE.SphereGeometry(1, 22, 16));
  headGeo.scale(headRx, headRy, headRz);
  const headMesh = createMesh(headGeo, goldMat);
  headMesh.position.y = headCenterY;
  addOutline(headMesh, outlineMat, 1.045);
  head.add(headMesh);

  // Iconic flat brown beret (#6E3F24) with curved stem on top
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
  const leftEarMesh = createMesh(earGeo, goldMat);
  addOutline(leftEarMesh, outlineMat, 1.06);
  leftEar.add(leftEarMesh);
  head.add(leftEar);

  const rightEarGeo = tracker.geo(earGeo.clone());
  rightEarGeo.rotateY(Math.PI);

  const rightEar = new THREE.Group();
  rightEar.position.set(-0.28, headCenterY + 0.13, 0.0);
  rightEar.rotation.set(0.06, 0.08, 1.08);
  const rightEarMesh = createMesh(rightEarGeo, goldMat);
  addOutline(rightEarMesh, outlineMat, 1.06);
  rightEar.add(rightEarMesh);
  head.add(rightEar);

  // Happy curious eyes with warm tiny sparkle glints
  const eyeGeo = tracker.geo(new THREE.SphereGeometry(0.038, 12, 10));
  eyeGeo.scale(0.92, 1.08, 0.56);
  const glintGeo = tracker.geo(new THREE.SphereGeometry(0.012, 8, 8));
  const eyeY = 0.035;
  const eyeX = 0.145;
  for (const sign of [-1, 1]) {
    const ex = sign * eyeX;
    const ez = ellipsoidZ(ex, eyeY, headRx, headRy, headRz, 0.008);
    const eye = createMesh(eyeGeo, darkMat, { castShadow: false, receiveShadow: false });
    eye.position.set(ex, headCenterY + eyeY, ez);
    head.add(eye);

    const glint = createMesh(glintGeo, glintMat, { castShadow: false, receiveShadow: false });
    glint.position.set(ex - sign * 0.01, headCenterY + eyeY + 0.014, ez + 0.019);
    head.add(glint);
  }

  // Oval dark brown nose
  const noseGeo = tracker.geo(new THREE.SphereGeometry(0.038, 12, 10));
  noseGeo.scale(1.22, 0.82, 0.55);
  const noseY = -0.015;
  const nose = createMesh(noseGeo, darkMat, { castShadow: false, receiveShadow: false });
  nose.position.set(0, headCenterY + noseY, ellipsoidZ(0, noseY, headRx, headRy, headRz, 0.012));
  head.add(nose);

  // Happy 'w' mouth
  const mZ0 = ellipsoidZ(0, -0.055, headRx, headRy, headRz, 0.01);
  const mZ1 = ellipsoidZ(0.04, -0.088, headRx, headRy, headRz, 0.012);
  const mZ2 = ellipsoidZ(0.078, -0.056, headRx, headRy, headRz, 0.012);
  head.add(
    buildMouthArc(tracker, [
      new THREE.Vector3(0, headCenterY - 0.042, mZ0),
      new THREE.Vector3(0.036, headCenterY - 0.095, mZ1),
      new THREE.Vector3(0.078, headCenterY - 0.056, mZ2),
    ], 0.012, darkMat)
  );
  head.add(
    buildMouthArc(tracker, [
      new THREE.Vector3(0, headCenterY - 0.042, mZ0),
      new THREE.Vector3(-0.036, headCenterY - 0.095, mZ1),
      new THREE.Vector3(-0.078, headCenterY - 0.056, mZ2),
    ], 0.012, darkMat)
  );

  // Rosy blush cheeks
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

  // Stubby arms (pivots at shoulders)
  const armGeo = tracker.geo(new THREE.CapsuleGeometry(0.095, 0.14, 6, 12));
  armGeo.translate(0, -0.08, 0);

  const leftArm = new THREE.Group();
  leftArm.position.set(0.32, 0.56, 0.05);
  leftArm.rotation.set(0.12, 0, 0.58);
  const leftArmMesh = createMesh(armGeo, goldMat);
  addOutline(leftArmMesh, outlineMat, 1.07);
  leftArm.add(leftArmMesh);
  root.add(leftArm);

  // Right arm (character anatomical right = -X) held slightly forward cradling the herb sprig!
  const rightArm = new THREE.Group();
  rightArm.position.set(-0.32, 0.56, 0.07);
  rightArm.rotation.set(-0.52, -0.18, -0.44);
  const rightArmMesh = createMesh(armGeo, goldMat);
  addOutline(rightArmMesh, outlineMat, 1.07);
  rightArm.add(rightArmMesh);
  root.add(rightArm);

  // Tiny blooming green medicinal herb sprig held curiously in right paw
  const herbSprig = buildHerbSprig(tracker, toonMap, outlineMat);
  herbSprig.position.set(-0.02, -0.175, 0.08);
  herbSprig.rotation.set(0.62, 0.15, 0.36);
  rightArm.add(herbSprig);

  // Stubby legs resting strictly at local y = 0
  const legGeo = tracker.geo(new THREE.CapsuleGeometry(0.105, 0.08, 6, 12));
  const legY = 0.19;
  legGeo.translate(0, -0.045, 0.02);

  const leftLeg = new THREE.Group();
  leftLeg.position.set(0.18, legY, 0.01);
  const leftLegMesh = createMesh(legGeo, goldMat);
  addOutline(leftLegMesh, outlineMat, 1.07);
  leftLeg.add(leftLegMesh);
  root.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(-0.18, legY, 0.01);
  const rightLegMesh = createMesh(legGeo, goldMat);
  addOutline(rightLegMesh, outlineMat, 1.07);
  rightLeg.add(rightLegMesh);
  root.add(rightLeg);

  // Wagging puff tail
  const tail = new THREE.Group();
  tail.position.set(0, 0.29, -0.37);
  const tailGeo = tracker.geo(new THREE.SphereGeometry(0.095, 12, 10));
  const tailMesh = createMesh(tailGeo, goldMat);
  tailMesh.position.z = -0.04;
  addOutline(tailMesh, outlineMat, 1.08);
  tail.add(tailMesh);
  root.add(tail);

  return finalizeCharacterRest({
    name: 'pompompurin',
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
      tail,
      beret: beretGroup,
      sash,
      pouch,
      herbSprig,
    },
    meta: {
      walkSpeed: 6.2,
      walkBob: 0.068,
    },
    dispose() {
      tracker.dispose();
    },
  });
}

// ---------------------------------------------------------------------------
// 2. Badtz-Maru — Dignified Court Attendant (~1.34 tall incl. spikes)
// ---------------------------------------------------------------------------

function buildBadtzMaru(tracker, toonMap) {
  const group = new THREE.Group();
  group.name = 'badtzMaru';
  const root = new THREE.Group();
  group.add(root);

  // Subtle cool emissive lift keeps dark silhouette legible in golden-hour sunset
  const blackMat = makeToonMaterial(tracker, toonMap, '#23262E', {
    emissive: '#20263A',
    emissiveIntensity: 0.28,
  });
  const whiteMat = makeToonMaterial(tracker, toonMap, '#F7F8FB');
  const yellowMat = makeToonMaterial(tracker, toonMap, '#F7C948');
  const pupilMat = makeToonMaterial(tracker, toonMap, '#12131A');
  const indigoMat = makeToonMaterial(tracker, toonMap, '#2E3868', { side: THREE.DoubleSide });
  const goldTrimMat = makeToonMaterial(tracker, toonMap, '#E8B854', {
    emissive: '#C99636',
    emissiveIntensity: 0.14,
  });
  const outlineMat = makeOutlineMaterial(tracker, '#131622');

  // Sleek penguin torso
  const bodyGeo = tracker.geo(new THREE.SphereGeometry(1, 20, 14));
  bodyGeo.scale(0.285, 0.285, 0.26);
  const body = createMesh(bodyGeo, blackMat);
  body.position.set(0, 0.36, 0);
  addOutline(body, outlineMat, 1.048);
  root.add(body);

  // Crisp white round belly patch
  const bellyGeo = tracker.geo(new THREE.SphereGeometry(1, 16, 12));
  bellyGeo.scale(0.215, 0.22, 0.14);
  const belly = createMesh(bellyGeo, whiteMat, { castShadow: false, receiveShadow: true });
  belly.position.set(0, 0.34, 0.145);
  root.add(belly);

  // Subtle imperial indigo-gold silk sash (#2E3868 / #E8B854)
  const sash = new THREE.Group();
  sash.position.set(0, 0.33, 0);
  root.add(sash);

  const sashBandGeo = tracker.geo(new THREE.CylinderGeometry(0.288, 0.295, 0.088, 22, 1, true));
  sashBandGeo.scale(1.01, 1.0, 0.935);
  const sashBand = createMesh(sashBandGeo, indigoMat);
  addOutline(sashBand, outlineMat, 1.045);
  sash.add(sashBand);

  const trimGeo = tracker.geo(new THREE.TorusGeometry(0.292, 0.011, 8, 24));
  trimGeo.rotateX(Math.PI / 2);
  trimGeo.scale(1.01, 1.0, 0.935);
  const topTrim = createMesh(trimGeo, goldTrimMat);
  topTrim.position.y = 0.044;
  sash.add(topTrim);
  const botTrim = createMesh(trimGeo, goldTrimMat);
  botTrim.position.y = -0.044;
  sash.add(botTrim);

  // Diagonal imperial court silk stole wrapping shoulder across chest to opposite hip
  const stoleGeo = tracker.geo(new THREE.TorusGeometry(0.285, 0.024, 8, 28));
  stoleGeo.rotateX(Math.PI / 2);
  const stole = createMesh(stoleGeo, indigoMat);
  stole.position.set(0.0, 0.10, 0.0);
  stole.rotation.set(0.0, 0.0, 0.62);
  stole.scale.set(0.98, 1.05, 0.94);
  addOutline(stole, outlineMat, 1.08);
  sash.add(stole);

  // Gold seal clasp medallion on sash front-left
  const sealGeo = tracker.geo(new THREE.CylinderGeometry(0.03, 0.03, 0.014, 8));
  sealGeo.rotateX(Math.PI / 2);
  const seal = createMesh(sealGeo, goldTrimMat);
  seal.position.set(0.11, 0.0, 0.258);
  seal.rotation.y = 0.4;
  sash.add(seal);

  // Short poised ribbon tails at back
  const sashTailGeo = tracker.geo(new THREE.BoxGeometry(0.048, 0.15, 0.012));
  sashTailGeo.translate(0, -0.075, 0);
  const sashTailL = createMesh(sashTailGeo, indigoMat);
  sashTailL.position.set(0.035, -0.02, -0.265);
  sashTailL.rotation.set(0.18, 0, 0.18);
  addOutline(sashTailL, outlineMat, 1.08);
  sash.add(sashTailL);
  const sashTailR = createMesh(sashTailGeo, goldTrimMat);
  sashTailR.position.set(-0.035, -0.02, -0.265);
  sashTailR.rotation.set(0.22, 0, -0.22);
  addOutline(sashTailR, outlineMat, 1.08);
  sash.add(sashTailR);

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

  // Crisp white lower face mask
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

  // 4 iconic spiky hair feathers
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

  // Signature serious angled eyebrows & half-lidded eyes
  const scleraGeo = tracker.geo(new THREE.SphereGeometry(0.082, 14, 10));
  scleraGeo.scale(1.08, 0.92, 0.42);
  const pupilGeo = tracker.geo(new THREE.SphereGeometry(0.033, 10, 8));
  pupilGeo.scale(0.95, 1.0, 0.45);
  const lidGeo = tracker.geo(new THREE.BoxGeometry(0.205, 0.098, 0.062));

  const eyeX = 0.125;
  const eyeY = 0.025;
  for (const sign of [-1, 1]) {
    const ex = sign * eyeX;
    const ez = ellipsoidZ(ex, eyeY, headRx, headRy, headRz, 0.005);

    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(ex, headCenterY + eyeY, ez);
    eyeGroup.rotation.y = sign * 0.26;
    head.add(eyeGroup);

    eyeGroup.add(createMesh(scleraGeo, whiteMat, { castShadow: false, receiveShadow: false }));

    const pupil = createMesh(pupilGeo, pupilMat, { castShadow: false, receiveShadow: false });
    pupil.position.set(-sign * 0.014, -0.008, 0.032);
    eyeGroup.add(pupil);

    const lid = createMesh(lidGeo, blackMat, { castShadow: false, receiveShadow: false });
    lid.position.set(0, 0.048, 0.025);
    lid.rotation.z = sign * 0.19;
    eyeGroup.add(lid);
  }

  // Yellow triangular beak
  const beakGeo = tracker.geo(new THREE.ConeGeometry(0.072, 0.145, 4));
  beakGeo.rotateX(Math.PI / 2);
  beakGeo.rotateZ(Math.PI / 4);
  beakGeo.scale(1.22, 0.68, 1.0);
  const beak = createMesh(beakGeo, yellowMat);
  beak.position.set(0, headCenterY - 0.072, headRz + 0.02);
  addOutline(beak, outlineMat, 1.09);
  head.add(beak);

  // Sleek penguin flippers angled calmly
  const flipperGeo = tracker.geo(new THREE.SphereGeometry(1, 12, 10));
  flipperGeo.scale(0.068, 0.175, 0.095);
  flipperGeo.translate(0, -0.11, 0);

  const leftArm = new THREE.Group();
  leftArm.position.set(0.255, 0.50, 0.01);
  leftArm.rotation.set(0.05, 0, 0.44);
  const leftArmMesh = createMesh(flipperGeo, blackMat);
  addOutline(leftArmMesh, outlineMat, 1.09);
  leftArm.add(leftArmMesh);
  root.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(-0.255, 0.50, 0.01);
  rightArm.rotation.set(0.05, 0, -0.44);
  const rightArmMesh = createMesh(flipperGeo, blackMat);
  addOutline(rightArmMesh, outlineMat, 1.09);
  rightArm.add(rightArmMesh);
  root.add(rightArm);

  // Legs + yellow webbed feet resting strictly at local y = 0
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
      head,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      spikes: spikesGroup,
      sash,
      tail,
    },
    meta: {
      walkSpeed: 5.5,
      walkBob: 0.036,
    },
    dispose() {
      tracker.dispose();
    },
  });
}

// ---------------------------------------------------------------------------
// 3. Keroppi — Pondside Friend (~1.26 tall incl. big perched eyes)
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
  const glintMat = makeToonMaterial(tracker, toonMap, '#FFFFFF', { emissive: '#FFFFFF', emissiveIntensity: 0.35 });
  const vermilionMat = makeToonMaterial(tracker, toonMap, '#D95448', { side: THREE.DoubleSide });
  const creamMat = makeToonMaterial(tracker, toonMap, '#FFF5E1', { side: THREE.DoubleSide });
  const goldCordMat = makeToonMaterial(tracker, toonMap, '#E8B854');
  const outlineMat = makeOutlineMaterial(tracker, '#255218');

  // Cream inner tunic torso under the haori vest
  const bodyGeo = tracker.geo(new THREE.CylinderGeometry(0.20, 0.265, 0.36, 18));
  const body = createMesh(bodyGeo, creamMat);
  body.position.set(0, 0.45, 0);
  addOutline(body, outlineMat, 1.055);
  root.add(body);

  // Cute green lower shorts/hip base under the vest hem
  const hipGeo = tracker.geo(new THREE.SphereGeometry(0.215, 16, 10));
  hipGeo.scale(1.02, 0.56, 0.94);
  const hip = createMesh(hipGeo, greenMat);
  hip.position.set(0, 0.28, 0);
  addOutline(hip, outlineMat, 1.055);
  root.add(hip);

  // Warm vermilion-cream haori vest (#D95448 / #FFF5E1)
  const haori = new THREE.Group();
  haori.position.set(0, 0.615, 0);
  root.add(haori);

  // Open-front sleeveless haori shell wrapping back and sides (+Z gap open for cream tunic!)
  const vestGeo = tracker.geo(
    new THREE.CylinderGeometry(0.228, 0.305, 0.34, 20, 1, true, 0.46, Math.PI * 2 - 0.92)
  );
  const vestShell = createMesh(vestGeo, vermilionMat);
  vestShell.position.y = -0.17;
  addOutline(vestShell, outlineMat, 1.052);
  haori.add(vestShell);

  // Cream lower hem trim ring around haori back/sides (open across +Z front)
  const hemGeo = tracker.geo(
    new THREE.TorusGeometry(0.298, 0.017, 6, 20, Math.PI * 2 - 0.92)
  );
  hemGeo.rotateX(Math.PI / 2);
  hemGeo.rotateY(-(Math.PI / 2 + 0.46));
  const hemTrim = createMesh(hemGeo, creamMat);
  hemTrim.position.y = -0.335;
  haori.add(hemTrim);

  // Crisp cream front lapel strips framing the open front
  const lapelGeo = tracker.geo(new THREE.BoxGeometry(0.048, 0.35, 0.032));
  for (const sign of [-1, 1]) {
    const lapel = createMesh(lapelGeo, creamMat);
    lapel.position.set(sign * 0.118, -0.165, 0.239);
    lapel.rotation.set(-0.20, sign * 0.46, sign * 0.10);
    addOutline(lapel, outlineMat, 1.08);
    haori.add(lapel);
  }

  // Tiny warm cream-gold haori himo tie cord with center knot
  const cordCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.095, -0.105, 0.242),
    new THREE.Vector3(0, -0.132, 0.275),
    new THREE.Vector3(0.095, -0.105, 0.242)
  );
  const himoGeo = tracker.geo(new THREE.TubeGeometry(cordCurve, 10, 0.0085, 6, false));
  haori.add(createMesh(himoGeo, goldCordMat, { castShadow: false, receiveShadow: false }));

  const himoKnotGeo = tracker.geo(new THREE.SphereGeometry(0.018, 8, 8));
  const himoKnot = createMesh(himoKnotGeo, goldCordMat, { castShadow: false, receiveShadow: false });
  himoKnot.position.set(0, -0.125, 0.268);
  haori.add(himoKnot);

  // Wide cute green frog head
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

  // Two large round white eyes perched high on head
  const eyeSocketGeo = tracker.geo(
    new THREE.SphereGeometry(0.185, 16, 12, 0, Math.PI * 2, Math.PI * 0.48, Math.PI * 0.52)
  );
  const eyeBallGeo = tracker.geo(new THREE.SphereGeometry(0.172, 18, 14));
  const pupilGeo = tracker.geo(new THREE.SphereGeometry(0.058, 12, 10));
  pupilGeo.scale(1.0, 1.0, 0.45);
  const glintGeo = tracker.geo(new THREE.SphereGeometry(0.019, 8, 8));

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
    pupil.position.set(-sign * 0.01, 0.015, 0.162);
    eyePivot.add(pupil);

    const glint = createMesh(glintGeo, glintMat, { castShadow: false, receiveShadow: false });
    glint.position.set(-sign * 0.01 + 0.022, 0.04, 0.185);
    eyePivot.add(glint);
  }

  // Rosy cheek dots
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

  // Joyful wide V-shaped smile
  const smZLeft = ellipsoidZ(-0.18, 0.0, headRx, headRy, headRz, 0.014);
  const smZMid = ellipsoidZ(0, -0.10, headRx, headRy, headRz, 0.018);
  const smZRight = ellipsoidZ(0.18, 0.0, headRx, headRy, headRz, 0.014);
  head.add(
    buildMouthArc(tracker, [
      new THREE.Vector3(-0.18, headCenterY, smZLeft),
      new THREE.Vector3(-0.08, headCenterY - 0.058, (smZLeft + smZMid) * 0.5 + 0.03),
      new THREE.Vector3(0, headCenterY - 0.105, smZMid),
    ], 0.013, darkMat)
  );
  head.add(
    buildMouthArc(tracker, [
      new THREE.Vector3(0, headCenterY - 0.105, smZMid),
      new THREE.Vector3(0.08, headCenterY - 0.058, (smZRight + smZMid) * 0.5 + 0.03),
      new THREE.Vector3(0.18, headCenterY, smZRight),
    ], 0.013, darkMat)
  );

  // Slender green arms with rounded hand mittens
  const armTubeGeo = tracker.geo(new THREE.CapsuleGeometry(0.048, 0.18, 6, 10));
  armTubeGeo.translate(0, -0.10, 0);
  const handGeo = tracker.geo(new THREE.SphereGeometry(0.068, 10, 8));
  handGeo.scale(1.12, 0.85, 0.72);

  const leftArm = new THREE.Group();
  leftArm.position.set(0.22, 0.56, 0.01);
  leftArm.rotation.set(0.1, 0, 0.58);
  const lArmMesh = createMesh(armTubeGeo, greenMat);
  addOutline(lArmMesh, outlineMat, 1.11);
  leftArm.add(lArmMesh);
  const lHand = createMesh(handGeo, greenMat);
  lHand.position.set(0, -0.22, 0.01);
  addOutline(lHand, outlineMat, 1.1);
  leftArm.add(lHand);
  root.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(-0.22, 0.56, 0.01);
  rightArm.rotation.set(0.1, 0, -0.58);
  const rArmMesh = createMesh(armTubeGeo, greenMat);
  addOutline(rArmMesh, outlineMat, 1.11);
  rightArm.add(rArmMesh);
  const rHand = createMesh(handGeo, greenMat);
  rHand.position.set(0, -0.22, 0.01);
  addOutline(rHand, outlineMat, 1.1);
  rightArm.add(rHand);
  root.add(rightArm);

  // Slender green legs with flipper feet resting strictly at local y = 0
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
      head,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      haori,
      tail,
    },
    meta: {
      walkSpeed: 7.4,
      walkBob: 0.078,
    },
    dispose() {
      tracker.dispose();
    },
  });
}

// ---------------------------------------------------------------------------
// 4. Piplup — Pondside Friend (~1.28 tall)
// ---------------------------------------------------------------------------

function buildPiplup(tracker, toonMap) {
  const group = new THREE.Group();
  group.name = 'piplup';
  const root = new THREE.Group();
  group.add(root);

  const blueMat = makeToonMaterial(tracker, toonMap, '#4C98DA');
  const navyMat = makeToonMaterial(tracker, toonMap, '#1F4E96');
  const bellyBlueMat = makeToonMaterial(tracker, toonMap, '#BCE4FA');
  const whiteMat = makeToonMaterial(tracker, toonMap, '#FFFFFF');
  const beakMat = makeToonMaterial(tracker, toonMap, '#F8B832');
  const goldSilkMat = makeToonMaterial(tracker, toonMap, '#EBB944', {
    emissive: '#C99528',
    emissiveIntensity: 0.16,
  });
  const crimsonKnotMat = makeToonMaterial(tracker, toonMap, '#D45646');
  const eyeMat = makeToonMaterial(tracker, toonMap, '#121C30');
  const glintMat = makeToonMaterial(tracker, toonMap, '#FFFFFF', { emissive: '#FFFFFF', emissiveIntensity: 0.35 });
  const outlineMat = makeOutlineMaterial(tracker, '#132E5C');

  // Plump penguin belly torso
  const bodyGeo = tracker.geo(new THREE.SphereGeometry(1, 20, 14));
  bodyGeo.scale(0.28, 0.27, 0.255);
  const body = createMesh(bodyGeo, bellyBlueMat);
  body.position.set(0, 0.35, 0);
  addOutline(body, outlineMat, 1.048);
  root.add(body);

  // Two crisp white chest buttons
  const buttonGeo = tracker.geo(new THREE.SphereGeometry(0.056, 12, 10));
  buttonGeo.scale(0.95, 1.05, 0.42);
  for (const sign of [-1, 1]) {
    const btn = createMesh(buttonGeo, whiteMat, { castShadow: false, receiveShadow: true });
    btn.position.set(sign * 0.088, 0.42, 0.225);
    btn.rotation.y = sign * 0.22;
    root.add(btn);
  }

  // Deep navy mantle/cape behind shoulders
  const cloak = new THREE.Group();
  cloak.position.set(0, 0.56, -0.02);
  root.add(cloak);

  const mantleMat = makeToonMaterial(tracker, toonMap, '#1F4E96', { side: THREE.DoubleSide });
  const mantleGeo = tracker.geo(
    new THREE.CylinderGeometry(0.215, 0.33, 0.32, 16, 1, true, Math.PI * 0.52, Math.PI * 0.96)
  );
  const mantle = createMesh(mantleGeo, mantleMat);
  mantle.position.set(0, -0.14, 0.0);
  mantle.scale.set(1.0, 1.0, 0.95);
  addOutline(mantle, outlineMat, 1.06);
  cloak.add(mantle);

  // Fluffy pale-blue collar ruff around neck
  const collarGeo = tracker.geo(new THREE.TorusGeometry(0.22, 0.068, 8, 16));
  collarGeo.rotateX(Math.PI / 2);
  const collar = createMesh(collarGeo, bellyBlueMat);
  addOutline(collar, outlineMat, 1.08);
  cloak.add(collar);

  // Tiny golden palace silk collar cord & swinging tassel accent
  const goldCollarGeo = tracker.geo(new THREE.TorusGeometry(0.232, 0.014, 8, 22));
  goldCollarGeo.rotateX(Math.PI / 2);
  const goldCollar = createMesh(goldCollarGeo, goldSilkMat);
  goldCollar.position.set(0, -0.045, 0.018);
  addOutline(goldCollar, outlineMat, 1.12);
  cloak.add(goldCollar);

  const tassel = new THREE.Group();
  tassel.position.set(0, -0.055, 0.252);
  cloak.add(tassel);

  const knotGeo = tracker.geo(new THREE.SphereGeometry(0.026, 10, 8));
  knotGeo.scale(1.15, 0.9, 0.8);
  const knot = createMesh(knotGeo, crimsonKnotMat);
  addOutline(knot, outlineMat, 1.12);
  tassel.add(knot);

  const beadGeo = tracker.geo(new THREE.SphereGeometry(0.016, 8, 8));
  for (const sign of [-1, 1]) {
    const sideBead = createMesh(beadGeo, goldSilkMat);
    sideBead.position.set(sign * 0.042, 0.012, -0.008);
    tassel.add(sideBead);
  }

  const tasselDropGeo = tracker.geo(new THREE.ConeGeometry(0.028, 0.098, 8));
  const tasselDrop = createMesh(tasselDropGeo, goldSilkMat);
  tasselDrop.position.set(0, -0.072, 0.005);
  addOutline(tasselDrop, outlineMat, 1.1);
  tassel.add(tasselDrop);

  // Rounded sky-blue head with deep navy crown crest & forehead chevron
  const head = new THREE.Group();
  head.position.set(0, 0.59, 0.01);
  root.add(head);

  const headR = 0.335;
  const headCenterY = 0.27;

  const headGeo = tracker.geo(new THREE.SphereGeometry(headR, 24, 18));
  const headMesh = createMesh(headGeo, blueMat);
  headMesh.position.y = headCenterY;
  addOutline(headMesh, outlineMat, 1.045);
  head.add(headMesh);

  const capGeo = tracker.geo(
    new THREE.SphereGeometry(headR * 1.022, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.56)
  );
  const cap = createMesh(capGeo, navyMat);
  cap.position.set(0, headCenterY + 0.012, -0.012);
  cap.rotation.x = -0.34;
  head.add(cap);

  // Side navy feather mask cheeks
  const maskSideGeo = tracker.geo(new THREE.SphereGeometry(headR * 0.66, 14, 12));
  maskSideGeo.scale(0.62, 1.0, 0.96);
  for (const sign of [-1, 1]) {
    const sideMask = createMesh(maskSideGeo, navyMat);
    sideMask.position.set(sign * 0.22, headCenterY - 0.025, 0.01);
    sideMask.rotation.z = sign * 0.14;
    head.add(sideMask);
  }

  // Iconic navy forehead chevron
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

  // Cute twin crown crest tuft dots
  const crestGeo = tracker.geo(new THREE.SphereGeometry(0.042, 10, 8));
  crestGeo.scale(0.85, 1.25, 0.72);
  const crest = createMesh(crestGeo, blueMat);
  crest.position.set(0, headCenterY + headR + 0.005, 0.015);
  crest.rotation.x = 0.22;
  addOutline(crest, outlineMat, 1.12);
  head.add(crest);

  // Soft white cheek ovals framing bright eyes
  const eyePatchGeo = tracker.geo(new THREE.SphereGeometry(0.108, 14, 12));
  eyePatchGeo.scale(1.02, 1.12, 0.36);
  const eyeGeo = tracker.geo(new THREE.SphereGeometry(0.056, 12, 10));
  eyeGeo.scale(0.86, 1.24, 0.42);
  const glintGeo = tracker.geo(new THREE.SphereGeometry(0.02, 8, 8));

  for (const sign of [-1, 1]) {
    const ex = sign * 0.145;
    const ey = 0.0;
    const ez = ellipsoidZ(ex, ey, headR, headR, headR, 0.002);

    const patch = createMesh(eyePatchGeo, whiteMat, { castShadow: false, receiveShadow: false });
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

  // Bright golden-amber beak (#F8B832)
  const beakGeo = tracker.geo(new THREE.ConeGeometry(0.068, 0.135, 8));
  beakGeo.rotateX(Math.PI / 2);
  beakGeo.scale(1.15, 0.85, 1.0);
  const beak = createMesh(beakGeo, beakMat);
  beak.position.set(0, headCenterY - 0.072, headR + 0.022);
  addOutline(beak, outlineMat, 1.09);
  head.add(beak);

  // Stubby navy flippers
  const flipperGeo = tracker.geo(new THREE.SphereGeometry(1, 12, 10));
  flipperGeo.scale(0.072, 0.175, 0.105);
  flipperGeo.translate(0, -0.105, 0);

  const leftArm = new THREE.Group();
  leftArm.position.set(0.265, 0.50, 0.02);
  leftArm.rotation.set(0.08, 0, 0.62);
  const lFlip = createMesh(flipperGeo, navyMat);
  addOutline(lFlip, outlineMat, 1.09);
  leftArm.add(lFlip);
  root.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(-0.265, 0.50, 0.02);
  rightArm.rotation.set(0.08, 0, -0.62);
  const rFlip = createMesh(flipperGeo, navyMat);
  addOutline(rFlip, outlineMat, 1.09);
  rightArm.add(rFlip);
  root.add(rightArm);

  // Bright webbed feet resting strictly at local y = 0
  const leftLeg = new THREE.Group();
  leftLeg.position.set(0.12, 0.115, 0.02);
  const lFoot = buildWebbedFoot(tracker, beakMat, outlineMat, 0.058, 0.155, 0.23);
  lFoot.position.y = -0.115;
  lFoot.rotation.y = 0.16;
  leftLeg.add(lFoot);
  root.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(-0.12, 0.115, 0.02);
  const rFoot = buildWebbedFoot(tracker, beakMat, outlineMat, 0.058, 0.155, 0.23);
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
      head,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      cloak,
      tassel,
      tail,
    },
    meta: {
      walkSpeed: 6.8,
      walkBob: 0.064,
    },
    dispose() {
      tracker.dispose();
    },
  });
}

// ---------------------------------------------------------------------------
// 5. Cinnamoroll — Floating Among Petals (~1.10 tall)
// ---------------------------------------------------------------------------

function buildCinnamoroll(tracker, toonMap) {
  const group = new THREE.Group();
  group.name = 'cinnamoroll';
  const root = new THREE.Group();
  group.add(root);

  // Snowy white with soft blush-gold sunset bounce tint
  const whiteMat = makeToonMaterial(tracker, toonMap, '#FFFFFF', {
    emissive: '#FFDFCC',
    emissiveIntensity: 0.14,
  });
  const bodyWhiteMat = makeToonMaterial(tracker, toonMap, '#FFF8F4', {
    emissive: '#FFD6C4',
    emissiveIntensity: 0.12,
  });
  const eyeBlueMat = makeToonMaterial(tracker, toonMap, '#60B5F5');
  const glintMat = makeToonMaterial(tracker, toonMap, '#FFFFFF', {
    emissive: '#FFFFFF',
    emissiveIntensity: 0.38,
  });
  const blushMat = makeToonMaterial(tracker, toonMap, '#F8A9BD');
  const smileMat = makeToonMaterial(tracker, toonMap, '#765864');
  const petalPinkMat = makeToonMaterial(tracker, toonMap, '#F7A9C4', { side: THREE.DoubleSide });
  const petalSoftMat = makeToonMaterial(tracker, toonMap, '#FCD7E4', { side: THREE.DoubleSide });
  const stamenGoldMat = makeToonMaterial(tracker, toonMap, '#F7CA5E');
  const outlineMat = makeOutlineMaterial(tracker, '#8B9CC4');

  // Compact plump cloud puppy torso
  const bodyGeo = tracker.geo(new THREE.SphereGeometry(1, 20, 14));
  bodyGeo.scale(0.24, 0.21, 0.22);
  const body = createMesh(bodyGeo, bodyWhiteMat);
  body.position.set(0, 0.31, 0);
  addOutline(body, outlineMat, 1.055);
  root.add(body);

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

  // Extra-long fluffy wing-like ears spanning wide for soaring flight
  const earShape = buildPaddleEarShape(0.82, 0.112, 0.205);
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
  earGeo.translate(0.39, 0, 0);

  const leftEar = new THREE.Group();
  leftEar.position.set(0.30, headCenterY + 0.15, -0.02);
  leftEar.rotation.set(0.18, -0.10, -0.22);
  const leftEarMesh = createMesh(earGeo, whiteMat);
  addOutline(leftEarMesh, outlineMat, 1.055);
  leftEar.add(leftEarMesh);
  head.add(leftEar);

  // Tiny pink blossom petal tucked behind left ear
  const blossom = new THREE.Group();
  blossom.position.set(0.125, 0.125, 0.068);
  blossom.rotation.set(0.28, -0.16, 0.35);
  leftEar.add(blossom);

  const blossomPetalGeo = tracker.geo(new THREE.ShapeGeometry(buildLeafShape(0.082, 0.038), 6));
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const p = createMesh(blossomPetalGeo, i % 2 === 0 ? petalPinkMat : petalSoftMat, {
      castShadow: false,
      receiveShadow: false,
    });
    p.rotation.z = a;
    p.rotation.x = -0.24;
    blossom.add(p);
  }
  const centerDotGeo = tracker.geo(new THREE.SphereGeometry(0.022, 8, 8));
  blossom.add(createMesh(centerDotGeo, stamenGoldMat, { castShadow: false, receiveShadow: false }));

  // Graceful trailing extra pink petal tucked delicately beside the ear
  const tuckedPetal = createMesh(blossomPetalGeo, petalPinkMat, {
    castShadow: false,
    receiveShadow: false,
  });
  tuckedPetal.position.set(0.08, -0.02, -0.015);
  tuckedPetal.rotation.set(0.22, 0.25, -1.9);
  tuckedPetal.scale.setScalar(1.18);
  blossom.add(tuckedPetal);

  const rightEarGeo = tracker.geo(earGeo.clone());
  rightEarGeo.rotateY(Math.PI);

  const rightEar = new THREE.Group();
  rightEar.position.set(-0.30, headCenterY + 0.15, -0.02);
  rightEar.rotation.set(0.18, 0.10, 0.22);
  const rightEarMesh = createMesh(rightEarGeo, whiteMat);
  addOutline(rightEarMesh, outlineMat, 1.055);
  rightEar.add(rightEarMesh);
  head.add(rightEar);

  // Sky-blue oval eyes (#60B5F5) + white sparkle glint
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

  // Rosy pink blush ovals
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
    buildMouthArc(tracker, [
      new THREE.Vector3(0, headCenterY - 0.055, smZ0),
      new THREE.Vector3(0.03, headCenterY - 0.095, smZ1),
      new THREE.Vector3(0.062, headCenterY - 0.068, smZ2),
    ], 0.01, smileMat)
  );
  head.add(
    buildMouthArc(tracker, [
      new THREE.Vector3(0, headCenterY - 0.055, smZ0),
      new THREE.Vector3(-0.03, headCenterY - 0.095, smZ1),
      new THREE.Vector3(-0.062, headCenterY - 0.068, smZ2),
    ], 0.01, smileMat)
  );

  // Stubby cute arms
  const armGeo = tracker.geo(new THREE.CapsuleGeometry(0.07, 0.10, 6, 10));
  armGeo.translate(0, -0.06, 0);

  const leftArm = new THREE.Group();
  leftArm.position.set(0.20, 0.41, 0.05);
  leftArm.rotation.set(0.15, 0, 0.72);
  const leftArmMesh = createMesh(armGeo, bodyWhiteMat);
  addOutline(leftArmMesh, outlineMat, 1.09);
  leftArm.add(leftArmMesh);
  root.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(-0.20, 0.41, 0.05);
  rightArm.rotation.set(0.15, 0, -0.72);
  const rightArmMesh = createMesh(armGeo, bodyWhiteMat);
  addOutline(rightArmMesh, outlineMat, 1.09);
  rightArm.add(rightArmMesh);
  root.add(rightArm);

  // Stubby cloud legs resting strictly at local y = 0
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

  // Curled cinnamon-roll spiral tail
  const tail = new THREE.Group();
  tail.position.set(0, 0.27, -0.205);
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
      head,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      leftEar,
      rightEar,
      blossom,
      tail,
    },
    meta: {
      walkSpeed: 6.4,
      walkBob: 0.06,
    },
    dispose() {
      tracker.dispose();
    },
  });
}

// ---------------------------------------------------------------------------
// 6. Hollow Knight — Shadowed Alcove Figure (~1.45 tall incl. curved horns)
// ---------------------------------------------------------------------------

function buildHollowKnight(tracker, toonMap) {
  const group = new THREE.Group();
  group.name = 'hollowKnight';
  const root = new THREE.Group();
  group.add(root);

  const maskTex = createCrackedMaskTexture(tracker);
  const maskEmissiveTex = createMaskEmissiveTexture(tracker);

  // Pale cracked-ivory shell mask (#F0EDE4) with soft moonlit emissive lift
  const maskMat = makeToonMaterial(tracker, toonMap, maskTex ? '#FFFFFF' : '#F0EDE4', {
    map: maskTex || undefined,
    emissive: '#CAD8EE',
    emissiveMap: maskEmissiveTex || undefined,
    emissiveIntensity: 0.24,
  });
  const hornMat = makeToonMaterial(tracker, toonMap, '#F0EDE4', {
    emissive: '#C5D3EA',
    emissiveIntensity: 0.20,
  });
  const voidMat = makeToonMaterial(tracker, toonMap, '#0B0C12');
  // Tattered dark indigo-charcoal cloak (#25293A)
  const cloakDarkMat = makeToonMaterial(tracker, toonMap, '#25293A', {
    side: THREE.DoubleSide,
    emissive: '#181C2E',
    emissiveIntensity: 0.14,
  });
  const cloakUpperMat = makeToonMaterial(tracker, toonMap, '#353C54', {
    side: THREE.DoubleSide,
    emissive: '#22283E',
    emissiveIntensity: 0.16,
  });
  const nailMat = makeToonMaterial(tracker, toonMap, '#CFD6DE', {
    emissive: '#AAB6CA',
    emissiveIntensity: 0.14,
  });
  const nailEdgeMat = makeToonMaterial(tracker, toonMap, '#EFF4FA', {
    emissive: '#D4DEF0',
    emissiveIntensity: 0.2,
  });
  const hiltMat = makeToonMaterial(tracker, toonMap, '#1E2232');
  const outlineMat = makeOutlineMaterial(tracker, '#090A12');

  // Slender void body inside cloak
  const bodyGeo = tracker.geo(new THREE.CylinderGeometry(0.115, 0.145, 0.42, 12));
  const body = createMesh(bodyGeo, voidMat);
  body.position.set(0, 0.44, 0);
  root.add(body);

  // Tattered dark indigo-charcoal cloak with scalloped hem
  const cloak = new THREE.Group();
  cloak.position.set(0, 0.65, 0);
  root.add(cloak);

  const lowerCloakGeo = tracker.geo(new THREE.CylinderGeometry(0.16, 0.305, 0.36, 16, 1, true));
  const lowerCloak = createMesh(lowerCloakGeo, cloakDarkMat);
  lowerCloak.position.y = -0.18;
  cloak.add(lowerCloak);

  const upperCloakGeo = tracker.geo(new THREE.CylinderGeometry(0.165, 0.315, 0.22, 16, 1, true));
  const upperCloak = createMesh(upperCloakGeo, cloakUpperMat);
  upperCloak.position.y = -0.10;
  upperCloak.scale.set(1.03, 1.0, 1.02);
  cloak.add(upperCloak);

  // Scalloped tattered hem flaps around both cloak tiers
  const cloakFlaps = [];
  const scallopShape = new THREE.Shape();
  scallopShape.moveTo(-0.088, 0.02);
  scallopShape.lineTo(0.088, 0.02);
  scallopShape.quadraticCurveTo(0.072, -0.10, 0, -0.18);
  scallopShape.quadraticCurveTo(-0.072, -0.10, -0.088, 0.02);
  const flapGeo = tracker.geo(new THREE.ShapeGeometry(scallopShape, 6));

  const lowerFlapCount = 12;
  for (let i = 0; i < lowerFlapCount; i++) {
    const a = (i / lowerFlapCount) * Math.PI * 2;
    const flapPivot = new THREE.Group();
    flapPivot.position.set(Math.sin(a) * 0.292, -0.35, Math.cos(a) * 0.292);
    flapPivot.rotation.y = a;
    flapPivot.rotation.x = -0.26;
    const lenScale = i % 2 === 0 ? 1.12 : 0.78;
    const flap = createMesh(flapGeo, i % 3 === 0 ? cloakUpperMat : cloakDarkMat);
    flap.scale.set(1.05, lenScale, 1.0);
    flapPivot.add(flap);
    cloak.add(flapPivot);
    cloakFlaps.push(flapPivot);
  }

  const upperFlapCount = 8;
  for (let i = 0; i < upperFlapCount; i++) {
    const a = (i / upperFlapCount) * Math.PI * 2 + 0.22;
    const flapPivot = new THREE.Group();
    flapPivot.position.set(Math.sin(a) * 0.305, -0.195, Math.cos(a) * 0.295);
    flapPivot.rotation.y = a;
    flapPivot.rotation.x = -0.34;
    const flap = createMesh(flapGeo, cloakUpperMat);
    flap.scale.set(1.0, 0.68, 1.0);
    flapPivot.add(flap);
    cloak.add(flapPivot);
    cloakFlaps.push(flapPivot);
  }

  // Tiny pale nail hilt peeking cleanly over the back shoulder
  const nail = new THREE.Group();
  nail.position.set(0.03, 0.56, -0.26);
  nail.rotation.set(0.14, -0.08, -0.58);
  root.add(nail);

  const bladeGeo = tracker.geo(new THREE.ConeGeometry(0.068, 0.76, 4));
  bladeGeo.scale(0.88, 1.0, 0.24);
  bladeGeo.rotateZ(Math.PI);
  const blade = createMesh(bladeGeo, nailMat);
  blade.position.y = -0.06;
  addOutline(blade, outlineMat, 1.07);
  nail.add(blade);

  const edgeGeo = tracker.geo(new THREE.ConeGeometry(0.026, 0.68, 4));
  edgeGeo.scale(0.75, 1.0, 0.34);
  edgeGeo.rotateZ(Math.PI);
  const edge = createMesh(edgeGeo, nailEdgeMat, { castShadow: false, receiveShadow: false });
  edge.position.set(0, -0.06, -0.012);
  nail.add(edge);

  const guardGeo = tracker.geo(new THREE.CylinderGeometry(0.082, 0.058, 0.052, 8));
  guardGeo.scale(1.05, 1.0, 0.52);
  const guard = createMesh(guardGeo, hiltMat);
  guard.position.y = 0.33;
  addOutline(guard, outlineMat, 1.08);
  nail.add(guard);

  const gripGeo = tracker.geo(new THREE.CylinderGeometry(0.03, 0.026, 0.21, 8));
  const grip = createMesh(gripGeo, nailMat);
  grip.position.y = 0.445;
  addOutline(grip, outlineMat, 1.12);
  nail.add(grip);

  // Pale cracked-ivory shell mask head
  const head = new THREE.Group();
  head.position.set(0, 0.65, 0.02);
  root.add(head);

  const maskRx = 0.275;
  const maskRy = 0.245;
  const maskRz = 0.235;
  const headCenterY = 0.24;

  const maskGeo = tracker.geo(new THREE.SphereGeometry(1, 24, 18));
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

  // Curved white hollow horns sweeping upward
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

  // Outer upper horn notch tips
  const tipGeo = tracker.geo(new THREE.ConeGeometry(0.026, 0.095, 6));
  for (const [sign, holder] of [[1, leftEar], [-1, rightEar]]) {
    const tip = createMesh(tipGeo, hornMat);
    tip.position.set(sign * 0.228, headCenterY + 0.465, 0.005);
    tip.rotation.z = sign * -0.45;
    addOutline(tip, outlineMat, 1.12);
    holder.add(tip);
  }

  // Slender void arms tucked subtly beneath cloak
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
    meta: {
      walkSpeed: 6.0,
      walkBob: 0.038,
    },
    dispose() {
      tracker.dispose();
    },
  });
}

// ---------------------------------------------------------------------------
// Public API: createApothecaryCast(toonMap)
// ---------------------------------------------------------------------------

/**
 * Creates all 6 stylized Inner Palace Sunset Stroll characters with full
 * per-rig and cast-level GPU resource disposal.
 *
 * @param {THREE.Texture|null} toonMap - Optional gradient map for MeshToonMaterial.
 * @returns {{ pompompurin, badtzMaru, keroppi, piplup, cinnamoroll, hollowKnight, dispose() }}
 */
export function createApothecaryCast(toonMap = null) {
  const pomTracker = createTracker();
  const badtzTracker = createTracker();
  const keroppiTracker = createTracker();
  const piplupTracker = createTracker();
  const cinnaTracker = createTracker();
  const hollowTracker = createTracker();

  const pompompurin = buildPompompurin(pomTracker, toonMap);
  const badtzMaru = buildBadtzMaru(badtzTracker, toonMap);
  const keroppi = buildKeroppi(keroppiTracker, toonMap);
  const piplup = buildPiplup(piplupTracker, toonMap);
  const cinnamoroll = buildCinnamoroll(cinnaTracker, toonMap);
  const hollowKnight = buildHollowKnight(hollowTracker, toonMap);

  return {
    pompompurin,
    badtzMaru,
    keroppi,
    piplup,
    cinnamoroll,
    hollowKnight,
    dispose() {
      pompompurin.dispose();
      badtzMaru.dispose();
      keroppi.dispose();
      piplup.dispose();
      cinnamoroll.dispose();
      hollowKnight.dispose();
    },
  };
}

// ---------------------------------------------------------------------------
// Public API: animateApothecaryCharacter(rig, mode, t)
// ---------------------------------------------------------------------------

/**
 * Animates a character rig created by createApothecaryCast(toonMap).
 * Resets every animated part to its rest transform each frame so zero drift
 * accumulates across mode switches or long runs.
 *
 * @param {Object} rig - Character rig `{ name, group, parts, meta, dispose }`.
 * @param {'walk'|'idle'|'float'|'inspect'} mode - Animation mode (unknown modes fall back to 'idle').
 * @param {number} t - Elapsed time in seconds.
 */
export function animateApothecaryCharacter(rig, mode = 'idle', t = 0) {
  if (!rig || !rig.parts) return;
  const { name, parts, meta = {} } = rig;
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
    sash,
    pouch,
    herbSprig,
    haori,
    tassel,
    cloak,
    cloakFlaps,
    nail,
    blossom,
  } = parts;

  // Reset every tracked part to rest transform before applying frame offsets
  resetToRest(root);
  resetToRest(parts.body);
  resetToRest(head);
  resetToRest(leftArm);
  resetToRest(rightArm);
  resetToRest(leftLeg);
  resetToRest(rightLeg);
  resetToRest(leftEar);
  resetToRest(rightEar);
  resetToRest(tail);
  resetToRest(beret);
  resetToRest(sash);
  resetToRest(pouch);
  resetToRest(herbSprig);
  resetToRest(haori);
  resetToRest(tassel);
  resetToRest(cloak);
  resetToRest(nail);
  resetToRest(blossom);
  if (cloakFlaps) {
    for (let i = 0; i < cloakFlaps.length; i++) resetToRest(cloakFlaps[i]);
  }

  // Helper: Badtz-Maru's decisive folded/crossed-arms court official stance over his indigo-gold sash
  const applyBadtzCrossedArms = (bobY = 0, swayX = 0, swayZ = 0) => {
    if (leftArm) {
      leftArm.position.set(0.23, 0.46 + bobY, 0.165);
      leftArm.rotation.set(-0.40 + swayX, 0.48, -1.32 + swayZ);
    }
    if (rightArm) {
      rightArm.position.set(-0.23, 0.442 + bobY * 0.9, 0.19);
      rightArm.rotation.set(-0.42 + swayX, -0.52, 1.32 - swayZ);
    }
  };

  const resolvedMode =
    mode === 'walk' || mode === 'float' || mode === 'inspect' ? mode : 'idle';
  const walkSpeed = meta.walkSpeed || 6.2;
  const walkBob = meta.walkBob || 0.06;

  if (resolvedMode === 'walk') {
    const w = t * walkSpeed;
    const s = Math.sin(w);
    const c = Math.cos(w);
    const bounce = Math.abs(s);

    const legSwing =
      name === 'badtzMaru' ? 0.34 :
      name === 'piplup' ? 0.40 :
      name === 'hollowKnight' ? 0.42 : 0.50;

    if (leftLeg) leftLeg.rotation.x += s * legSwing;
    if (rightLeg) rightLeg.rotation.x -= s * legSwing;

    if (name !== 'badtzMaru') {
      if (leftArm) leftArm.rotation.x -= s * 0.40;
      if (rightArm) {
        // Pompompurin cradles the medicinal herb sprig carefully while strolling
        rightArm.rotation.x += name === 'pompompurin' ? s * 0.14 : s * 0.40;
      }
    }

    if (root) {
      root.position.y += bounce * walkBob;
      root.rotation.x += name === 'badtzMaru' ? 0.012 : 0.04;
      root.rotation.z += s * (name === 'piplup' ? 0.13 : name === 'badtzMaru' ? 0.026 : 0.05);
    }

    if (head) {
      head.rotation.z -= s * (name === 'piplup' ? 0.065 : name === 'badtzMaru' ? 0.016 : 0.025);
      head.rotation.y += name === 'pompompurin' ? Math.sin(t * 1.15) * 0.16 : c * (name === 'badtzMaru' ? 0.024 : 0.035);
    }

    if (name === 'pompompurin') {
      const earBounce = Math.sin(w * 2 - 0.8);
      if (leftEar) leftEar.rotation.z += earBounce * 0.20;
      if (rightEar) rightEar.rotation.z -= earBounce * 0.20;
      if (beret) beret.rotation.z += Math.sin(w * 2 - 0.5) * 0.025;
      if (herbSprig) {
        herbSprig.rotation.z += Math.sin(w * 1.0 + 0.4) * 0.16;
        herbSprig.rotation.x += Math.cos(w * 2.0) * 0.08;
      }
      if (pouch) pouch.rotation.z += Math.sin(w - 0.4) * 0.18;
      if (sash) sash.rotation.y += s * 0.035;
      if (tail) tail.rotation.y += Math.sin(w * 2) * 0.42;
    } else if (name === 'badtzMaru') {
      // Dignified court official / bodyguard stride with folded arms and upright head posture
      if (head) head.rotation.x -= 0.045;
      applyBadtzCrossedArms(bounce * 0.011, bounce * 0.024, s * 0.018);
      if (sash) sash.rotation.y += s * 0.018;
      if (tail) tail.rotation.y += s * 0.14;
    } else if (name === 'keroppi') {
      if (haori) haori.rotation.x += bounce * 0.045;
    } else if (name === 'piplup') {
      if (leftArm) leftArm.rotation.z += 0.22 + bounce * 0.10;
      if (rightArm) rightArm.rotation.z -= 0.22 + bounce * 0.10;
      if (cloak) cloak.rotation.x += 0.07 + bounce * 0.05;
      if (tassel) tassel.rotation.z += Math.sin(w - 0.5) * 0.22;
      if (tail) tail.rotation.y += s * 0.25;
    } else if (name === 'cinnamoroll') {
      const earLift = Math.sin(w * 2 - 0.5);
      if (leftEar) leftEar.rotation.z += earLift * 0.20;
      if (rightEar) rightEar.rotation.z -= earLift * 0.20;
      if (tail) tail.rotation.z += s * 0.16;
    } else if (name === 'hollowKnight') {
      if (cloak) cloak.rotation.x += 0.14 + bounce * 0.06;
      if (cloakFlaps) {
        for (let i = 0; i < cloakFlaps.length; i++) {
          cloakFlaps[i].rotation.x -= 0.10 + Math.sin(w + i * 0.8) * 0.13;
        }
      }
      if (nail) nail.rotation.z += s * 0.035;
    }
  } else if (resolvedMode === 'inspect') {
    // 'inspect' — curious apothecary inspection pose (19.5–24.5s for Pompompurin)
    const sway = Math.sin(t * 1.15);
    const breath = Math.sin(t * 1.85);
    if (name === 'pompompurin') {
      if (root) {
        root.rotation.x += 0.22 + Math.sin(t * 1.3) * 0.024;
        root.rotation.z += sway * 0.03;
        root.scale.y += breath * 0.018;
        root.scale.x -= breath * 0.009;
        root.scale.z -= breath * 0.009;
      }
      if (head) {
        head.rotation.x += 0.28 + Math.sin(t * 1.65) * 0.026;
        head.rotation.z += Math.sin(t * 1.4) * 0.14;
        head.rotation.y += Math.sin(t * 0.9) * 0.18;
      }
      // Raise right paw gently up and forward to inspect the green medicinal herb sprig
      if (rightArm) {
        rightArm.rotation.set(
          -1.02 + Math.sin(t * 1.55) * 0.045,
          0.28 + Math.sin(t * 0.95) * 0.05,
          0.34 + Math.sin(t * 1.25) * 0.035
        );
      }
      // Left paw balances softly behind
      if (leftArm) {
        leftArm.rotation.x += 0.38 + Math.sin(t * 1.45) * 0.055;
        leftArm.rotation.z += 0.14 + Math.sin(t * 1.2) * 0.035;
      }
      // Beret and floppy ears dip softly with curiosity
      if (beret) {
        beret.rotation.x += 0.085 + Math.sin(t * 1.5) * 0.022;
        beret.rotation.z += Math.sin(t * 1.4 - 0.35) * 0.048;
      }
      if (leftEar) {
        leftEar.rotation.x -= 0.09 + Math.sin(t * 1.4 - 0.4) * 0.04;
        leftEar.rotation.z -= 0.055 - Math.sin(t * 1.4 - 0.45) * 0.07;
      }
      if (rightEar) {
        rightEar.rotation.x -= 0.09 + Math.sin(t * 1.4 - 0.4) * 0.04;
        rightEar.rotation.z += 0.055 + Math.sin(t * 1.4 - 0.45) * 0.07;
      }
      if (herbSprig) {
        herbSprig.rotation.set(
          1.28 + Math.sin(t * 1.8) * 0.06,
          0.10 + Math.sin(t * 0.95) * 0.16,
          0.22 + Math.sin(t * 1.45) * 0.10
        );
      }
      if (pouch) pouch.rotation.z += Math.sin(t * 1.35 - 0.3) * 0.065;
      if (sash) sash.rotation.y += sway * 0.022;
      if (tail) tail.rotation.y += Math.sin(t * 2.2) * 0.24;
    } else if (name === 'badtzMaru') {
      if (root) {
        root.rotation.x += 0.08;
        root.scale.y += breath * 0.014;
      }
      if (head) {
        head.rotation.x += 0.12;
        head.rotation.y += Math.sin(t * 0.85) * 0.12;
        head.rotation.z += Math.sin(t * 1.2) * 0.045;
      }
      applyBadtzCrossedArms(breath * 0.006, breath * 0.016, 0);
      if (sash) sash.rotation.z += Math.sin(t * 1.3) * 0.012;
      if (tail) tail.rotation.y += Math.sin(t * 1.35) * 0.055;
    } else {
      if (root) {
        root.rotation.x += 0.14 + Math.sin(t * 1.3) * 0.018;
        root.scale.y += breath * 0.018;
      }
      if (head) {
        head.rotation.x += 0.20;
        head.rotation.z += Math.sin(t * 1.3) * 0.09;
        head.rotation.y += Math.sin(t * 0.85) * 0.12;
      }
      if (leftEar) leftEar.rotation.z += Math.sin(t * 1.6 - 0.3) * 0.07;
      if (rightEar) rightEar.rotation.z -= Math.sin(t * 1.6 - 0.3) * 0.07;
    }
  } else if (resolvedMode === 'float') {
    const hover = Math.sin(t * 2.2);
    const sway = Math.sin(t * 1.25);

    if (root) {
      root.position.y += 0.18 + hover * 0.095;
      root.rotation.x += 0.12 + Math.cos(t * 2.2) * 0.042;
      root.rotation.z += sway * 0.085;
    }

    // Weightless soaring wing-ear flapping tailored for Cinnamoroll
    const flapSpeed = name === 'cinnamoroll' ? 4.8 : 3.2;
    const flapAmp = name === 'cinnamoroll' ? 0.48 : 0.20;
    const flap = Math.sin(t * flapSpeed);
    const lag = Math.sin(t * flapSpeed - 0.65);

    if (leftEar) {
      leftEar.rotation.z += flap * flapAmp;
      leftEar.rotation.x += lag * 0.14;
    }
    if (rightEar) {
      rightEar.rotation.z -= flap * flapAmp;
      rightEar.rotation.x += lag * 0.14;
    }

    if (leftLeg) leftLeg.rotation.x += 0.18 + Math.sin(t * 2.6) * 0.09;
    if (rightLeg) rightLeg.rotation.x += 0.18 - Math.sin(t * 2.6) * 0.09;
    if (leftArm) leftArm.rotation.z += 0.16 + flap * 0.11;
    if (rightArm) rightArm.rotation.z -= 0.16 + flap * 0.11;
    if (tail) tail.rotation.z += Math.sin(t * 2.8) * 0.22;
    if (herbSprig) herbSprig.rotation.z += Math.sin(t * 2.4) * 0.10;
    if (tassel) tassel.rotation.z += Math.sin(t * 2.5) * 0.14;
    if (pouch) pouch.rotation.z += Math.sin(t * 2.0) * 0.12;
    if (cloakFlaps) {
      for (let i = 0; i < cloakFlaps.length; i++) {
        cloakFlaps[i].rotation.x -= 0.16 + Math.sin(t * 3.2 + i * 0.7) * 0.14;
      }
    }
  } else {
    // 'idle' — serene breathing, gentle ear/sash/cloak sway, curious gaze
    if (name === 'pompompurin') {
      const breath = Math.sin(t * 1.9);
      if (root) {
        root.scale.y += breath * 0.022;
        root.scale.x -= breath * 0.011;
        root.scale.z -= breath * 0.011;
      }
      if (head) {
        head.rotation.y += Math.sin(t * 0.85) * 0.10;
        head.rotation.z += Math.sin(t * 1.1) * 0.045;
        head.rotation.x += Math.sin(t * 1.45) * 0.025;
      }
      if (leftEar) leftEar.rotation.z += Math.sin(t * 1.9 - 0.3) * 0.065;
      if (rightEar) rightEar.rotation.z -= Math.sin(t * 1.9 - 0.3) * 0.065;
      if (herbSprig) {
        herbSprig.rotation.z += Math.sin(t * 2.1) * 0.09;
        herbSprig.rotation.x += Math.cos(t * 1.6) * 0.05;
      }
      if (pouch) pouch.rotation.z += Math.sin(t * 1.55) * 0.075;
      if (tail) tail.rotation.y += Math.sin(t * 2.4) * 0.20;
    } else if (name === 'badtzMaru') {
      // Crossed-arms court official / bodyguard idle stance with subtle breathing bob
      const breath = Math.sin(t * 1.4);
      if (root) root.scale.y += breath * 0.014;
      if (head) {
        head.rotation.y += Math.sin(t * 0.65) * 0.065;
        head.rotation.x -= 0.035;
      }
      applyBadtzCrossedArms(breath * 0.008, breath * 0.018, Math.sin(t * 1.1) * 0.01);
      if (sash) sash.rotation.z += Math.sin(t * 1.3) * 0.014;
      if (tail) tail.rotation.y += Math.sin(t * 1.35) * 0.055;
    } else if (name === 'hollowKnight') {
      // Quiet alcove watchfulness with rippling tattered scalloped cloak
      const breath = Math.sin(t * 1.55);
      if (root) root.scale.y += breath * 0.014;
      if (head) {
        head.rotation.z += Math.sin(t * 0.72) * 0.024;
        head.rotation.y += Math.sin(t * 0.52) * 0.045;
      }
      if (cloakFlaps) {
        for (let i = 0; i < cloakFlaps.length; i++) {
          const breeze = Math.sin(t * 2.2 + i * 0.65) * 0.12 + Math.sin(t * 1.0 + i * 1.1) * 0.05;
          cloakFlaps[i].rotation.x -= 0.06 + breeze;
        }
      }
      if (cloak) cloak.rotation.z += Math.sin(t * 1.15) * 0.02;
    } else {
      const breath = Math.sin(t * 2.0);
      if (root) {
        root.scale.y += breath * 0.022;
        root.scale.x -= breath * 0.011;
        root.scale.z -= breath * 0.011;
      }
      if (head) {
        head.rotation.z += Math.sin(t * 1.05) * 0.038;
        head.rotation.x += Math.sin(t * 1.5) * 0.022;
      }
      if (leftEar) leftEar.rotation.z += Math.sin(t * 2.0 - 0.3) * 0.065;
      if (rightEar) rightEar.rotation.z -= Math.sin(t * 2.0 - 0.3) * 0.065;
      if (haori) haori.rotation.z += Math.sin(t * 1.4) * 0.018;
      if (tassel) tassel.rotation.z += Math.sin(t * 1.9 + 0.3) * 0.11;
      if (cloak) cloak.rotation.x += Math.sin(t * 1.8) * 0.028;
      if (tail) tail.rotation.y += Math.sin(t * 2.5) * 0.19;
    }
  }
}

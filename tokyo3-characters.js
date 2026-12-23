import * as THREE from 'three';

/**
 * Procedural low-poly cel-shaded character factory & animation module
 * for SMORS CAFE / Tokyo-3 cameo characters (Three.js 0.160.0).
 *
 * All characters face +Z with their feet resting accurately at local y = 0.
 * Placing group.position.y = 0.12 rests them flush on the sidewalk;
 * placing group.position.y = 0.62 with mode 'sit' seats them on chairs.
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
 * Outline mesh shares geometry (no extra GPU buffer) and never casts shadows.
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
 * on the front (+Z) face, useful for placing eyes/blush/beaks flush on heads.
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

/**
 * Saves rest transforms on all named parts plus root and cloak flaps.
 */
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
 * Builds a tapered curved horn BufferGeometry along a CatmullRomCurve3.
 * Used for Hollow Knight's iconic curved upward-sweeping hollow horns.
 */
function buildTaperedHornGeometry(tracker, points, radii, tubularSegs = 22, radialSegs = 10) {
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

    // Interpolate radius piecewise linearly along curve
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

      // Slightly flatten horn front-to-back for crisp iconic silhouette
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
 * Creates a rounded flat paddle/ear shape for Cinnamoroll & Pompompurin.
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
 * Builds a crisp horizontal striped CanvasTexture for Keroppi's red/white shirt.
 */
function createStripeTexture(tracker, colorA = '#E64552', colorB = '#FFFFFF', bands = 6) {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const bandH = canvas.height / bands;
  for (let i = 0; i < bands; i++) {
    ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
    ctx.fillRect(0, Math.floor(i * bandH), canvas.width, Math.ceil(bandH) + 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tracker.tex(tex);
}

/**
 * Builds a simple webbed bird foot resting strictly at local y = 0..footH.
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
  // Rotate so shape lies in XZ plane (+Y in shape -> +Z forward), bottom flush at y = 0
  geo.rotateX(Math.PI / 2);
  geo.computeBoundingBox();
  geo.translate(0, -geo.boundingBox.min.y, 0.03);

  const mesh = createMesh(geo, footMat);
  if (outlineMat) addOutline(mesh, outlineMat, 1.07);
  foot.add(mesh);
  return foot;
}

/**
 * Helper to create a small arc smile/mouth tube mesh.
 */
function buildMouthArc(tracker, points, radius, mat) {
  const curve = new THREE.QuadraticBezierCurve3(points[0], points[1], points[2]);
  const geo = tracker.geo(new THREE.TubeGeometry(curve, 10, radius, 6, false));
  return createMesh(geo, mat, { castShadow: false, receiveShadow: false });
}

// ---------------------------------------------------------------------------
// 1. Pompompurin (~1.30 tall incl. beret stem)
// ---------------------------------------------------------------------------

function buildPompompurin(tracker, toonMap) {
  const group = new THREE.Group();
  group.name = 'pompompurin';
  const root = new THREE.Group();
  group.add(root);

  const yellowMat = makeToonMaterial(tracker, toonMap, '#F7E26E');
  const beretMat = makeToonMaterial(tracker, toonMap, '#744532');
  const darkMat = makeToonMaterial(tracker, toonMap, '#3B2418');
  const blushMat = makeToonMaterial(tracker, toonMap, '#F497A9');
  const outlineMat = makeOutlineMaterial(tracker, '#4E301F');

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
  const body = createMesh(bodyGeo, yellowMat);
  addOutline(body, outlineMat, 1.042);
  root.add(body);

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
  const headMesh = createMesh(headGeo, yellowMat);
  headMesh.position.y = headCenterY;
  addOutline(headMesh, outlineMat, 1.045);
  head.add(headMesh);

  // Iconic flat brown beret with stem button on top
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

  // Beret stem button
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
  // Shift so pivot sits at the ear base (x = 0)
  earGeo.translate(0.19, 0, 0);

  const leftEar = new THREE.Group();
  leftEar.position.set(0.28, headCenterY + 0.13, 0.0);
  leftEar.rotation.set(0.06, -0.08, -1.08);
  const leftEarMesh = createMesh(earGeo, yellowMat);
  addOutline(leftEarMesh, outlineMat, 1.06);
  leftEar.add(leftEarMesh);
  head.add(leftEar);

  const rightEarGeo = tracker.geo(earGeo.clone());
  rightEarGeo.rotateY(Math.PI);

  const rightEar = new THREE.Group();
  rightEar.position.set(-0.28, headCenterY + 0.13, 0.0);
  rightEar.rotation.set(0.06, 0.08, 1.08);
  const rightEarMesh = createMesh(rightEarGeo, yellowMat);
  addOutline(rightEarMesh, outlineMat, 1.06);
  rightEar.add(rightEarMesh);
  head.add(rightEar);

  // Face details on +Z ellipsoid surface
  const eyeGeo = tracker.geo(new THREE.SphereGeometry(0.036, 12, 10));
  eyeGeo.scale(0.9, 1.05, 0.55);
  const eyeY = 0.035;
  const eyeX = 0.145;
  for (const sign of [-1, 1]) {
    const ex = sign * eyeX;
    const eye = createMesh(eyeGeo, darkMat, { castShadow: false, receiveShadow: false });
    eye.position.set(ex, headCenterY + eyeY, ellipsoidZ(ex, eyeY, headRx, headRy, headRz, 0.008));
    head.add(eye);
  }

  // Oval brown nose
  const noseGeo = tracker.geo(new THREE.SphereGeometry(0.038, 12, 10));
  noseGeo.scale(1.22, 0.82, 0.55);
  const noseY = -0.015;
  const nose = createMesh(noseGeo, darkMat, { castShadow: false, receiveShadow: false });
  nose.position.set(0, headCenterY + noseY, ellipsoidZ(0, noseY, headRx, headRy, headRz, 0.012));
  head.add(nose);

  // Cute 'w' mouth made of two tiny curved arcs meeting under the nose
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

  // Stubby arms (pivots at shoulders)
  const armGeo = tracker.geo(new THREE.CapsuleGeometry(0.095, 0.14, 6, 12));
  armGeo.translate(0, -0.08, 0);

  const leftArm = new THREE.Group();
  leftArm.position.set(0.32, 0.56, 0.05);
  leftArm.rotation.set(0.12, 0, 0.58);
  const leftArmMesh = createMesh(armGeo, yellowMat);
  addOutline(leftArmMesh, outlineMat, 1.07);
  leftArm.add(leftArmMesh);
  root.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(-0.32, 0.56, 0.05);
  rightArm.rotation.set(0.12, 0, -0.58);
  const rightArmMesh = createMesh(armGeo, yellowMat);
  addOutline(rightArmMesh, outlineMat, 1.07);
  rightArm.add(rightArmMesh);
  root.add(rightArm);

  // Stubby legs resting accurately at local y = 0
  const legGeo = tracker.geo(new THREE.CapsuleGeometry(0.105, 0.08, 6, 12));
  // Bottom of capsule is at -(0.04 + 0.105) = -0.145 -> shift pivot to y = 0.19 so bottom is y = 0
  const legY = 0.19;
  legGeo.translate(0, -0.045, 0.02);

  const leftLeg = new THREE.Group();
  leftLeg.position.set(0.18, legY, 0.01);
  const leftLegMesh = createMesh(legGeo, yellowMat);
  addOutline(leftLegMesh, outlineMat, 1.07);
  leftLeg.add(leftLegMesh);
  root.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(-0.18, legY, 0.01);
  const rightLegMesh = createMesh(legGeo, yellowMat);
  addOutline(rightLegMesh, outlineMat, 1.07);
  rightLeg.add(rightLegMesh);
  root.add(rightLeg);

  // Tiny wagging puff tail
  const tail = new THREE.Group();
  tail.position.set(0, 0.29, -0.37);
  const tailGeo = tracker.geo(new THREE.SphereGeometry(0.095, 12, 10));
  const tailMesh = createMesh(tailGeo, yellowMat);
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
    },
    meta: {
      sitDropY: 0.11,
      walkSpeed: 7.4,
      walkBob: 0.075,
    },
  });
}

// ---------------------------------------------------------------------------
// 2. Cinnamoroll (~1.10 tall)
// ---------------------------------------------------------------------------

function buildCinnamoroll(tracker, toonMap) {
  const group = new THREE.Group();
  group.name = 'cinnamoroll';
  const root = new THREE.Group();
  group.add(root);

  const whiteMat = makeToonMaterial(tracker, toonMap, '#FFFFFF');
  const bodyWhiteMat = makeToonMaterial(tracker, toonMap, '#F4F8FF');
  const eyeBlueMat = makeToonMaterial(tracker, toonMap, '#5BA8E8');
  const glintMat = makeToonMaterial(tracker, toonMap, '#FFFFFF', { emissive: '#FFFFFF', emissiveIntensity: 0.35 });
  const blushMat = makeToonMaterial(tracker, toonMap, '#F8A9BD');
  const smileMat = makeToonMaterial(tracker, toonMap, '#6C5462');
  const outlineMat = makeOutlineMaterial(tracker, '#7EA4D1');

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

  // Long wide wing-like floppy ears spanning horizontally out for flight!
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
  // Pivot at base so flapping sweeps the wing smoothly up & down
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

  // Soft sky-blue oval eyes + tiny white sparkle glint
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

  // Tiny pink blush ovals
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

  // Stubby little cloud legs resting strictly at y = 0
  const legGeo = tracker.geo(new THREE.CapsuleGeometry(0.076, 0.06, 6, 10));
  // Bottom = -(0.03 + 0.076) = -0.106 -> shift down inside pivot at y = 0.145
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

  // Iconic curly cinnamon-roll spiral tail!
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
      tail,
    },
    meta: {
      sitDropY: 0.08,
      walkSpeed: 6.8,
      walkBob: 0.065,
    },
  });
}

// ---------------------------------------------------------------------------
// 3. Badtz-Maru (~1.34 tall incl. 4 iconic spiky feathers)
// ---------------------------------------------------------------------------

function buildBadtzMaru(tracker, toonMap) {
  const group = new THREE.Group();
  group.name = 'badtzMaru';
  const root = new THREE.Group();
  group.add(root);

  const blackMat = makeToonMaterial(tracker, toonMap, '#252730');
  const whiteMat = makeToonMaterial(tracker, toonMap, '#F7F8FB');
  const yellowMat = makeToonMaterial(tracker, toonMap, '#F7C948');
  const pupilMat = makeToonMaterial(tracker, toonMap, '#12131A');
  const outlineMat = makeOutlineMaterial(tracker, '#101116');

  // Sleek black penguin torso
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

  // Crisp white lower face mask (smooth penguin cheeks + jaw)
  const faceMaskGeo = tracker.geo(new THREE.SphereGeometry(1, 18, 12));
  faceMaskGeo.scale(0.245, 0.145, 0.16);
  const faceMask = createMesh(faceMaskGeo, whiteMat, { castShadow: false, receiveShadow: true });
  faceMask.position.set(0, headCenterY - 0.105, 0.155);
  head.add(faceMask);

  // Upper cheek curves overlapping smoothly under eyes
  const cheekPatchGeo = tracker.geo(new THREE.SphereGeometry(1, 14, 10));
  cheekPatchGeo.scale(0.125, 0.115, 0.13);
  for (const sign of [-1, 1]) {
    const patch = createMesh(cheekPatchGeo, whiteMat, { castShadow: false, receiveShadow: true });
    patch.position.set(sign * 0.14, headCenterY - 0.055, 0.175);
    head.add(patch);
  }

  // 4 iconic spiky black feathers jutting coolly out from top of head!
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

  // Cool serious half-lidded eyes (angled white sclera + dark pupils + stern flat brow lids)
  const scleraGeo = tracker.geo(new THREE.SphereGeometry(0.082, 14, 10));
  scleraGeo.scale(1.08, 0.92, 0.42);
  const pupilGeo = tracker.geo(new THREE.SphereGeometry(0.033, 10, 8));
  pupilGeo.scale(0.95, 1.0, 0.45);
  const lidGeo = tracker.geo(new THREE.BoxGeometry(0.20, 0.095, 0.06));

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
    pupil.position.set(-sign * 0.014, -0.008, 0.032);
    eyeGroup.add(pupil);

    // Stern flat half-lid tilted down toward the center
    const lid = createMesh(lidGeo, blackMat, { castShadow: false, receiveShadow: false });
    lid.position.set(0, 0.048, 0.025);
    lid.rotation.z = sign * 0.16;
    eyeGroup.add(lid);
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

  // Sleek penguin flipper arms
  const flipperGeo = tracker.geo(new THREE.SphereGeometry(1, 12, 10));
  flipperGeo.scale(0.068, 0.175, 0.095);
  flipperGeo.translate(0, -0.11, 0);

  const leftArm = new THREE.Group();
  leftArm.position.set(0.255, 0.50, 0.01);
  leftArm.rotation.set(0.05, 0, 0.42);
  const leftArmMesh = createMesh(flipperGeo, blackMat);
  addOutline(leftArmMesh, outlineMat, 1.09);
  leftArm.add(leftArmMesh);
  root.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(-0.255, 0.50, 0.01);
  rightArm.rotation.set(0.05, 0, -0.42);
  const rightArmMesh = createMesh(flipperGeo, blackMat);
  addOutline(rightArmMesh, outlineMat, 1.09);
  rightArm.add(rightArmMesh);
  root.add(rightArm);

  // Legs + bright yellow webbed feet flush at local y = 0
  const leftLeg = new THREE.Group();
  leftLeg.position.set(0.115, 0.125, 0.01);
  const leftStubGeo = tracker.geo(new THREE.CylinderGeometry(0.052, 0.048, 0.09, 10));
  const leftStub = createMesh(leftStubGeo, blackMat);
  leftStub.position.y = -0.045;
  leftLeg.add(leftStub);
  const leftFoot = buildWebbedFoot(tracker, yellowMat, outlineMat, 0.052, 0.145, 0.22);
  leftFoot.position.y = -0.125;
  leftFoot.rotation.y = 0.14;
  leftLeg.add(leftFoot);
  root.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(-0.115, 0.125, 0.01);
  const rightStub = createMesh(leftStubGeo, blackMat);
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
      tail,
    },
    meta: {
      sitDropY: 0.08,
      walkSpeed: 6.4,
      walkBob: 0.055,
    },
  });
}

// ---------------------------------------------------------------------------
// 4. Keroppi (~1.26 tall incl. big perched eyes)
// ---------------------------------------------------------------------------

function buildKeroppi(tracker, toonMap) {
  const group = new THREE.Group();
  group.name = 'keroppi';
  const root = new THREE.Group();
  group.add(root);

  const greenMat = makeToonMaterial(tracker, toonMap, '#6BD34E');
  const whiteMat = makeToonMaterial(tracker, toonMap, '#FFFFFF');
  const darkMat = makeToonMaterial(tracker, toonMap, '#1B1F1B');
  const blushMat = makeToonMaterial(tracker, toonMap, '#F5889E');
  const glintMat = makeToonMaterial(tracker, toonMap, '#FFFFFF', { emissive: '#FFFFFF', emissiveIntensity: 0.35 });
  const stripeTex = createStripeTexture(tracker, '#E64552', '#FFFFFF', 6);
  const shirtMat = makeToonMaterial(tracker, toonMap, '#FFFFFF', { map: stripeTex });
  const outlineMat = makeOutlineMaterial(tracker, '#27581C');

  // Red-and-white horizontally striped shirt torso
  const bodyGeo = tracker.geo(new THREE.CylinderGeometry(0.20, 0.27, 0.36, 18));
  const body = createMesh(bodyGeo, shirtMat);
  body.position.set(0, 0.45, 0);
  addOutline(body, outlineMat, 1.055);
  root.add(body);

  // Cute green lower shorts/hip base under the shirt hem
  const hipGeo = tracker.geo(new THREE.SphereGeometry(0.215, 16, 10));
  hipGeo.scale(1.02, 0.56, 0.94);
  const hip = createMesh(hipGeo, greenMat);
  hip.position.set(0, 0.28, 0);
  addOutline(hip, outlineMat, 1.055);
  root.add(hip);

  // Wide cute lime-green frog head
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

  // Two large round white eyes perched high on top of his head!
  const eyeSocketGeo = tracker.geo(new THREE.SphereGeometry(0.185, 16, 12, 0, Math.PI * 2, Math.PI * 0.48, Math.PI * 0.52));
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

  // Rosy pink cheek dots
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

  // Cute wide V-shaped smile
  const smZLeft = ellipsoidZ(-0.18, 0.0, headRx, headRy, headRz, 0.014);
  const smZMid = ellipsoidZ(0, -0.10, headRx, headRy, headRz, 0.018);
  const smZRight = ellipsoidZ(0.18, 0.0, headRx, headRy, headRz, 0.014);
  head.add(
    buildMouthArc(tracker, [
      new THREE.Vector3(-0.18, headCenterY + 0.0, smZLeft),
      new THREE.Vector3(-0.08, headCenterY - 0.058, (smZLeft + smZMid) * 0.5 + 0.03),
      new THREE.Vector3(0, headCenterY - 0.105, smZMid),
    ], 0.013, darkMat)
  );
  head.add(
    buildMouthArc(tracker, [
      new THREE.Vector3(0, headCenterY - 0.105, smZMid),
      new THREE.Vector3(0.08, headCenterY - 0.058, (smZRight + smZMid) * 0.5 + 0.03),
      new THREE.Vector3(0.18, headCenterY + 0.0, smZRight),
    ], 0.013, darkMat)
  );

  // Slender green arms with rounded hand mittens
  const armTubeGeo = tracker.geo(new THREE.CapsuleGeometry(0.048, 0.18, 6, 10));
  armTubeGeo.translate(0, -0.10, 0);
  const handGeo = tracker.geo(new THREE.SphereGeometry(0.068, 10, 8));
  handGeo.scale(1.12, 0.85, 0.72);

  const leftArm = new THREE.Group();
  leftArm.position.set(0.21, 0.56, 0.01);
  leftArm.rotation.set(0.1, 0, 0.56);
  const lArmMesh = createMesh(armTubeGeo, greenMat);
  addOutline(lArmMesh, outlineMat, 1.11);
  leftArm.add(lArmMesh);
  const lHand = createMesh(handGeo, greenMat);
  lHand.position.set(0, -0.22, 0.01);
  addOutline(lHand, outlineMat, 1.1);
  leftArm.add(lHand);
  root.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(-0.21, 0.56, 0.01);
  rightArm.rotation.set(0.1, 0, -0.56);
  const rArmMesh = createMesh(armTubeGeo, greenMat);
  addOutline(rArmMesh, outlineMat, 1.11);
  rightArm.add(rArmMesh);
  const rHand = createMesh(handGeo, greenMat);
  rHand.position.set(0, -0.22, 0.01);
  addOutline(rHand, outlineMat, 1.1);
  rightArm.add(rHand);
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
      head,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      tail,
    },
    meta: {
      sitDropY: 0.16,
      walkSpeed: 7.8,
      walkBob: 0.085,
    },
  });
}

// ---------------------------------------------------------------------------
// 5. Piplup (~1.28 tall)
// ---------------------------------------------------------------------------

function buildPiplup(tracker, toonMap) {
  const group = new THREE.Group();
  group.name = 'piplup';
  const root = new THREE.Group();
  group.add(root);

  const skyBlueMat = makeToonMaterial(tracker, toonMap, '#4DA3E8');
  const navyMat = makeToonMaterial(tracker, toonMap, '#1F4E96');
  const bellyBlueMat = makeToonMaterial(tracker, toonMap, '#B8E4FA');
  const whiteMat = makeToonMaterial(tracker, toonMap, '#FFFFFF');
  const yellowMat = makeToonMaterial(tracker, toonMap, '#F6C945');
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

  // Two crisp white chest buttons on pale baby-blue belly
  const buttonGeo = tracker.geo(new THREE.SphereGeometry(0.056, 12, 10));
  buttonGeo.scale(0.95, 1.05, 0.42);
  for (const sign of [-1, 1]) {
    const btn = createMesh(buttonGeo, whiteMat, { castShadow: false, receiveShadow: false });
    btn.position.set(sign * 0.088, 0.42, 0.225);
    btn.rotation.y = sign * 0.22;
    root.add(btn);
  }

  // Deep navy mantle / cape behind shoulders
  const cloak = new THREE.Group();
  cloak.position.set(0, 0.56, -0.02);
  root.add(cloak);

  const mantleMat = makeToonMaterial(tracker, toonMap, '#1F4E96', { side: THREE.DoubleSide });
  const mantleGeo = tracker.geo(
    new THREE.CylinderGeometry(0.215, 0.33, 0.32, 16, 1, true, Math.PI * 0.52, Math.PI * 0.96)
  );
  // theta = PI faces -Z (back), leaving +Z open for pale blue belly & white buttons
  const mantle = createMesh(mantleGeo, mantleMat);
  mantle.position.set(0, -0.14, 0.0);
  mantle.scale.set(1.0, 1.0, 0.95);
  addOutline(mantle, outlineMat, 1.06);
  cloak.add(mantle);

  // Fluffy pale-blue collar ruff around neck
  const collarGeo = tracker.geo(new THREE.TorusGeometry(0.22, 0.068, 8, 16));
  collarGeo.rotateX(Math.PI / 2);
  const collar = createMesh(collarGeo, bellyBlueMat);
  collar.position.set(0, 0.0, 0.0);
  addOutline(collar, outlineMat, 1.08);
  cloak.add(collar);

  // Rounded sky-blue head with deep navy crown/cap & forehead chevron
  const head = new THREE.Group();
  head.position.set(0, 0.59, 0.01);
  root.add(head);

  const headR = 0.335;
  const headCenterY = 0.27;

  // Base sky-blue head
  const headGeo = tracker.geo(new THREE.SphereGeometry(headR, 24, 18));
  const headMesh = createMesh(headGeo, skyBlueMat);
  headMesh.position.y = headCenterY;
  addOutline(headMesh, outlineMat, 1.045);
  head.add(headMesh);

  // Deep navy crown cap covering top and back of head
  const capGeo = tracker.geo(
    new THREE.SphereGeometry(headR * 1.022, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.56)
  );
  const cap = createMesh(capGeo, navyMat);
  cap.position.set(0, headCenterY + 0.012, -0.012);
  cap.rotation.x = -0.34;
  head.add(cap);

  // Side navy feather mask cheeks wrapping cleanly downward on left & right
  const maskSideGeo = tracker.geo(new THREE.SphereGeometry(headR * 0.66, 14, 12));
  maskSideGeo.scale(0.62, 1.0, 0.96);
  for (const sign of [-1, 1]) {
    const sideMask = createMesh(maskSideGeo, navyMat);
    sideMask.position.set(sign * 0.22, headCenterY - 0.025, 0.01);
    sideMask.rotation.z = sign * 0.14;
    head.add(sideMask);
  }

  // Tiny iconic navy forehead chevron pointing down between eyes
  const chevronShape = new THREE.Shape();
  chevronShape.moveTo(-0.10, 0.14);
  chevronShape.quadraticCurveTo(0, 0.09, 0.10, 0.14);
  chevronShape.lineTo(0, -0.03);
  chevronShape.closePath();
  const chevronGeo = tracker.geo(
    new THREE.ExtrudeGeometry(chevronShape, { depth: 0.055, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 1 })
  );
  chevronGeo.center();
  const chevron = createMesh(chevronGeo, navyMat, { castShadow: false, receiveShadow: false });
  chevron.position.set(0, headCenterY + 0.115, headR - 0.045);
  chevron.rotation.x = -0.38;
  head.add(chevron);

  // Soft white cheek ovals inside sky-blue face framing eyes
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

  // Cute sunny yellow beak
  const beakTopGeo = tracker.geo(new THREE.ConeGeometry(0.068, 0.135, 8));
  beakTopGeo.rotateX(Math.PI / 2);
  beakTopGeo.scale(1.15, 0.85, 1.0);
  const beak = createMesh(beakTopGeo, yellowMat);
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

  // Bright yellow webbed feet resting strictly at local y = 0
  const leftLeg = new THREE.Group();
  leftLeg.position.set(0.12, 0.115, 0.02);
  const lFoot = buildWebbedFoot(tracker, yellowMat, outlineMat, 0.058, 0.155, 0.23);
  lFoot.position.y = -0.115;
  lFoot.rotation.y = 0.16;
  leftLeg.add(lFoot);
  root.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(-0.12, 0.115, 0.02);
  const rFoot = buildWebbedFoot(tracker, yellowMat, outlineMat, 0.058, 0.155, 0.23);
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
      tail,
    },
    meta: {
      sitDropY: 0.08,
      walkSpeed: 7.0,
      walkBob: 0.068,
    },
  });
}

// ---------------------------------------------------------------------------
// 6. Hollow Knight — El Caballerito (~1.45 tall incl. curved hollow horns)
// ---------------------------------------------------------------------------

function buildHollowKnight(tracker, toonMap) {
  const group = new THREE.Group();
  group.name = 'hollowKnight';
  const root = new THREE.Group();
  group.add(root);

  const maskMat = makeToonMaterial(tracker, toonMap, '#F7F7F2');
  const voidMat = makeToonMaterial(tracker, toonMap, '#0D0D14');
  const cloakDarkMat = makeToonMaterial(tracker, toonMap, '#363B4E', { side: THREE.DoubleSide });
  const cloakUpperMat = makeToonMaterial(tracker, toonMap, '#4E556E', { side: THREE.DoubleSide });
  const nailMat = makeToonMaterial(tracker, toonMap, '#CFD6DE');
  const nailEdgeMat = makeToonMaterial(tracker, toonMap, '#EDF2F7');
  const hiltMat = makeToonMaterial(tracker, toonMap, '#282C3A');
  const outlineMat = makeOutlineMaterial(tracker, '#090910');

  // Slender void body inside cloak
  const bodyGeo = tracker.geo(new THREE.CylinderGeometry(0.115, 0.145, 0.42, 12));
  const body = createMesh(bodyGeo, voidMat);
  body.position.set(0, 0.44, 0);
  root.add(body);

  // Layered dark indigo-slate tattered cloak
  const cloak = new THREE.Group();
  cloak.position.set(0, 0.65, 0);
  root.add(cloak);

  // Lower longer cloak skirt
  const lowerCloakGeo = tracker.geo(new THREE.CylinderGeometry(0.16, 0.305, 0.36, 14, 1, true));
  const lowerCloak = createMesh(lowerCloakGeo, cloakDarkMat);
  lowerCloak.position.y = -0.18;
  cloak.add(lowerCloak);

  // Upper slate-blue shoulder mantle / capelet
  const upperCloakGeo = tracker.geo(new THREE.CylinderGeometry(0.165, 0.315, 0.22, 14, 1, true));
  const upperCloak = createMesh(upperCloakGeo, cloakUpperMat);
  upperCloak.position.y = -0.10;
  upperCloak.scale.set(1.03, 1.0, 1.02);
  cloak.add(upperCloak);

  // Jagged tattered hem triangles swaying around both cloak layers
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

  // Upper shoulder mantle jagged tips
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

  // Pale silver nail sword angled cleanly across the back
  const nail = new THREE.Group();
  nail.position.set(0.02, 0.56, -0.265);
  nail.rotation.set(0.14, -0.08, -0.62);
  root.add(nail);

  // Tapered diamond-blade profile
  const bladeGeo = tracker.geo(new THREE.ConeGeometry(0.072, 0.78, 4));
  bladeGeo.scale(0.88, 1.0, 0.24);
  bladeGeo.rotateZ(Math.PI); // point downward toward bottom-right
  const blade = createMesh(bladeGeo, nailMat);
  blade.position.y = -0.06;
  addOutline(blade, outlineMat, 1.07);
  nail.add(blade);

  // Bright pale silver center fuller/edge highlight
  const edgeGeo = tracker.geo(new THREE.ConeGeometry(0.028, 0.70, 4));
  edgeGeo.scale(0.75, 1.0, 0.34);
  edgeGeo.rotateZ(Math.PI);
  const edge = createMesh(edgeGeo, nailEdgeMat, { castShadow: false, receiveShadow: false });
  edge.position.set(0, -0.06, -0.012);
  nail.add(edge);

  // Guard & wrapped dark hilt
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

  // Crisp bone-white curved mask head
  const head = new THREE.Group();
  head.position.set(0, 0.65, 0.02);
  root.add(head);

  const maskRx = 0.275;
  const maskRy = 0.245;
  const maskRz = 0.235;
  const headCenterY = 0.24;

  const maskGeo = tracker.geo(new THREE.SphereGeometry(1, 22, 16));
  maskGeo.scale(maskRx, maskRy, maskRz);
  // Subtle rounded-square silhouette refinement for Hollow Knight's iconic vessel mask
  const posAttr = maskGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const z = posAttr.getZ(i);
    const yNorm = y / maskRy;
    // Slight wide brow and softly tapered chin
    const widthMod = 1 + yNorm * 0.06 - yNorm * yNorm * 0.04;
    // Flatten the front mask face gently
    const zMod = z > 0 ? 0.90 : 0.96;
    posAttr.setXYZ(i, x * widthMod, y, z * zMod);
  }
  maskGeo.computeVertexNormals();
  const maskMesh = createMesh(maskGeo, maskMat);
  maskMesh.position.y = headCenterY;
  addOutline(maskMesh, outlineMat, 1.045);
  head.add(maskMesh);

  // Deep void-black oval eye sockets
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

  // Two iconic curved upward-sweeping hollow horns (total height ≈ 1.45!)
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
  const leftHorn = createMesh(leftHornGeo, maskMat);
  addOutline(leftHorn, outlineMat, 1.07);
  leftEar.add(leftHorn);
  head.add(leftEar);

  const rightEar = new THREE.Group();
  const rightHorn = createMesh(rightHornGeo, maskMat);
  addOutline(rightHorn, outlineMat, 1.07);
  rightEar.add(rightHorn);
  head.add(rightEar);

  // Subtle horn-tip notch accent on outer upper horn
  const tipGeo = tracker.geo(new THREE.ConeGeometry(0.026, 0.095, 6));
  for (const [sign, holder] of [[1, leftEar], [-1, rightEar]]) {
    const tip = createMesh(tipGeo, maskMat);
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
  // Bottom = -(0.105 + 0.036) = -0.141 -> shift pivot at y = 0.28 so bottom sits accurately at y = 0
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
      sitDropY: 0.16,
      walkSpeed: 7.2,
      walkBob: 0.048,
    },
  });
}

// ---------------------------------------------------------------------------
// Public API: createAllCharacters(toonMap)
// ---------------------------------------------------------------------------

/**
 * Creates all 6 stylized cel-shaded characters with shared resource tracking.
 *
 * @param {THREE.Texture|null} toonMap - Optional gradient map for MeshToonMaterial.
 * @returns {{ pompompurin, cinnamoroll, badtzMaru, keroppi, piplup, hollowKnight, dispose }}
 */
export function createAllCharacters(toonMap = null) {
  const tracker = createTracker();

  const pompompurin = buildPompompurin(tracker, toonMap);
  const cinnamoroll = buildCinnamoroll(tracker, toonMap);
  const badtzMaru = buildBadtzMaru(tracker, toonMap);
  const keroppi = buildKeroppi(tracker, toonMap);
  const piplup = buildPiplup(tracker, toonMap);
  const hollowKnight = buildHollowKnight(tracker, toonMap);

  return {
    pompompurin,
    cinnamoroll,
    badtzMaru,
    keroppi,
    piplup,
    hollowKnight,
    dispose() {
      tracker.dispose();
    },
  };
}

// ---------------------------------------------------------------------------
// Public API: animateCharacter(charObj, mode, t)
// ---------------------------------------------------------------------------

/**
 * Animates a character created by createAllCharacters(toonMap).
 *
 * @param {Object} charObj - Character descriptor `{ name, group, parts, meta }`.
 * @param {'walk'|'float'|'idle'|'sit'|'wave'} mode - Animation cycle name.
 * @param {number} t - Elapsed time in seconds.
 */
export function animateCharacter(charObj, mode = 'idle', t = 0) {
  if (!charObj || !charObj.parts) return;
  const { name, parts, meta = {} } = charObj;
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
    cloak,
    cloakFlaps,
    nail,
  } = parts;

  // Reset every part cleanly to rest transforms so mode switches never drift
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
  resetToRest(cloak);
  resetToRest(nail);
  if (cloakFlaps) {
    for (let i = 0; i < cloakFlaps.length; i++) resetToRest(cloakFlaps[i]);
  }

  const walkSpeed = meta.walkSpeed || 7.2;
  const walkBob = meta.walkBob || 0.07;

  if (mode === 'walk') {
    const w = t * walkSpeed;
    const s = Math.sin(w);
    const c = Math.cos(w);
    const bounce = Math.abs(s);

    // Legs & arms alternate
    const legSwing = name === 'piplup' ? 0.42 : name === 'hollowKnight' ? 0.48 : 0.56;
    if (leftLeg) leftLeg.rotation.x += s * legSwing;
    if (rightLeg) rightLeg.rotation.x -= s * legSwing;

    if (leftArm) leftArm.rotation.x -= s * 0.46;
    if (rightArm) rightArm.rotation.x += s * 0.46;

    // Body bob & subtle forward lean
    if (root) {
      root.position.y += bounce * walkBob;
      root.rotation.x += 0.045;
      root.rotation.z += s * (name === 'piplup' ? 0.14 : 0.055);
    }

    if (head) {
      head.rotation.z -= s * (name === 'piplup' ? 0.07 : 0.03);
      head.rotation.y += c * 0.04;
    }

    // Character-specific walk personality
    if (name === 'pompompurin') {
      const earBounce = Math.sin(w * 2 - 0.8);
      if (leftEar) leftEar.rotation.z += earBounce * 0.22;
      if (rightEar) rightEar.rotation.z -= earBounce * 0.22;
      if (tail) tail.rotation.y += Math.sin(w * 2) * 0.45;
    } else if (name === 'cinnamoroll') {
      const earLift = Math.sin(w * 2 - 0.5);
      if (leftEar) leftEar.rotation.z += earLift * 0.18;
      if (rightEar) rightEar.rotation.z -= earLift * 0.18;
      if (tail) tail.rotation.z += s * 0.18;
    } else if (name === 'piplup') {
      // Extra proud penguin waddle: flippers held out briskly!
      if (leftArm) leftArm.rotation.z += 0.24 + bounce * 0.12;
      if (rightArm) rightArm.rotation.z -= 0.24 + bounce * 0.12;
      if (cloak) cloak.rotation.x += 0.08 + bounce * 0.06;
      if (tail) tail.rotation.y += s * 0.28;
    } else if (name === 'badtzMaru') {
      // Cool swagger penguin strut
      if (head) head.rotation.x -= 0.05;
      if (leftArm) leftArm.rotation.z += 0.14;
      if (rightArm) rightArm.rotation.z -= 0.14;
      if (tail) tail.rotation.y += s * 0.24;
    } else if (name === 'hollowKnight') {
      // Quiet nimble cloak-billowing stride
      if (cloak) cloak.rotation.x += 0.16 + bounce * 0.08;
      if (cloakFlaps) {
        for (let i = 0; i < cloakFlaps.length; i++) {
          cloakFlaps[i].rotation.x -= 0.12 + Math.sin(w + i * 0.85) * 0.14;
        }
      }
      if (nail) nail.rotation.z += s * 0.04;
    }
  } else if (mode === 'float') {
    const hover = Math.sin(t * 2.4);
    const sway = Math.sin(t * 1.35);

    if (root) {
      root.position.y += 0.20 + hover * 0.085;
      root.rotation.x += 0.14 + Math.cos(t * 2.4) * 0.04;
      root.rotation.z += sway * 0.09;
    }

    // Rhythmic wing-ear flapping tailored especially for Cinnamoroll!
    const flapSpeed = name === 'cinnamoroll' ? 5.2 : 3.4;
    const flapAmp = name === 'cinnamoroll' ? 0.52 : 0.22;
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

    // Gentle dangling legs & relaxed floating arms
    if (leftLeg) leftLeg.rotation.x += 0.18 + Math.sin(t * 2.8) * 0.10;
    if (rightLeg) rightLeg.rotation.x += 0.18 - Math.sin(t * 2.8) * 0.10;
    if (leftArm) leftArm.rotation.z += 0.18 + flap * 0.12;
    if (rightArm) rightArm.rotation.z -= 0.18 + flap * 0.12;
    if (tail) tail.rotation.z += Math.sin(t * 3.0) * 0.18;

    if (cloakFlaps) {
      for (let i = 0; i < cloakFlaps.length; i++) {
        cloakFlaps[i].rotation.x -= 0.18 + Math.sin(t * 3.6 + i * 0.7) * 0.16;
      }
    }
  } else if (mode === 'sit') {
    const breath = Math.sin(t * 2.2);
    const headBob = Math.sin(t * 3.1);
    const sitDrop = meta.sitDropY || 0.1;

    if (root) {
      root.position.y -= sitDrop;
      root.scale.y += breath * 0.022;
      root.scale.x -= breath * 0.011;
      root.scale.z -= breath * 0.011;
    }

    // Rotate legs cleanly forward onto chair seat
    if (leftLeg) {
      leftLeg.rotation.x = -Math.PI * 0.47;
      leftLeg.rotation.z = 0.08;
    }
    if (rightLeg) {
      rightLeg.rotation.x = -Math.PI * 0.47;
      rightLeg.rotation.z = -0.08;
    }

    // Happy head bob & gentle arm tap while enjoying café puddings
    if (head) {
      head.rotation.x += headBob * 0.045;
      head.rotation.z += Math.sin(t * 1.55) * 0.04;
    }
    if (leftArm) {
      leftArm.rotation.x -= 0.35 + Math.abs(Math.sin(t * 3.4)) * 0.18;
    }
    if (rightArm) {
      rightArm.rotation.x -= 0.35 + Math.abs(Math.cos(t * 3.4)) * 0.18;
    }

    if (name === 'pompompurin') {
      if (leftEar) leftEar.rotation.z += Math.sin(t * 2.4) * 0.08;
      if (rightEar) rightEar.rotation.z -= Math.sin(t * 2.4) * 0.08;
      if (tail) tail.rotation.y += Math.sin(t * 4.2) * 0.25;
    } else if (name === 'cinnamoroll') {
      if (leftEar) leftEar.rotation.z += Math.sin(t * 2.2) * 0.10;
      if (rightEar) rightEar.rotation.z -= Math.sin(t * 2.2) * 0.10;
    } else if (name === 'hollowKnight' && cloakFlaps) {
      for (let i = 0; i < cloakFlaps.length; i++) {
        cloakFlaps[i].rotation.x -= 0.25 + Math.sin(t * 2.2 + i * 0.6) * 0.06;
      }
    }
  } else if (mode === 'wave') {
    const wave = Math.sin(t * 9.0);
    const bounce = Math.abs(Math.sin(t * 4.5));

    if (root) {
      root.position.y += bounce * 0.055;
      root.rotation.z += Math.sin(t * 4.5) * 0.045;
    }

    // Joyful raised right arm waving side-to-side (character's left/right screen-friendly)
    if (rightArm) {
      rightArm.rotation.set(-0.28, 0.18, -2.35 + wave * 0.34);
    }
    if (leftArm) {
      leftArm.rotation.z += 0.18 + bounce * 0.12;
      leftArm.rotation.x -= bounce * 0.10;
    }

    if (head) {
      head.rotation.z += 0.08 + Math.sin(t * 4.5) * 0.045;
      head.rotation.x -= 0.04;
    }

    if (leftEar) leftEar.rotation.z += bounce * 0.20;
    if (rightEar) rightEar.rotation.z -= bounce * 0.20;
    if (tail) tail.rotation.y += Math.sin(t * 8.5) * 0.52;
  } else {
    // 'idle' mode — subtle living breathing tailored to each character's personality
    if (name === 'badtzMaru') {
      // Serious cool attitude stillness with subtle slow attitude head glance
      const breath = Math.sin(t * 1.45);
      if (root) {
        root.scale.y += breath * 0.014;
      }
      if (head) {
        head.rotation.y += Math.sin(t * 0.72) * 0.07;
        head.rotation.x -= 0.025;
      }
      if (tail) tail.rotation.y += Math.sin(t * 1.4) * 0.06;
    } else if (name === 'hollowKnight') {
      // Mysterious stillness & gentle cloak breeze
      const breath = Math.sin(t * 1.65);
      if (root) {
        root.scale.y += breath * 0.015;
      }
      if (head) {
        head.rotation.z += Math.sin(t * 0.8) * 0.022;
      }
      if (cloakFlaps) {
        for (let i = 0; i < cloakFlaps.length; i++) {
          const breeze = Math.sin(t * 2.5 + i * 0.65) * 0.13 + Math.sin(t * 1.1 + i * 1.1) * 0.05;
          cloakFlaps[i].rotation.x -= 0.06 + breeze;
        }
      }
      if (cloak) {
        cloak.rotation.z += Math.sin(t * 1.3) * 0.02;
      }
    } else {
      const breath = Math.sin(t * 2.1);
      if (root) {
        root.scale.y += breath * 0.024;
        root.scale.x -= breath * 0.012;
        root.scale.z -= breath * 0.012;
      }
      if (head) {
        head.rotation.z += Math.sin(t * 1.15) * 0.035;
        head.rotation.x += Math.sin(t * 1.7) * 0.02;
      }
      if (leftEar) leftEar.rotation.z += Math.sin(t * 2.1 - 0.3) * 0.06;
      if (rightEar) rightEar.rotation.z -= Math.sin(t * 2.1 - 0.3) * 0.06;
      if (tail) tail.rotation.y += Math.sin(t * 2.8) * 0.22;
      if (cloak) cloak.rotation.x += Math.sin(t * 2.0) * 0.03;
    }
  }
}

// ---------------------------------------------------------------------------
// Public API: createCafePuddingProp(toonMap)
// ---------------------------------------------------------------------------

/**
 * Creates a classic SMORS CAFE Japanese purin dessert prop resting at local y = 0.
 * Porcelain saucer (~0.42 diameter), golden pudding dome, dark caramel cap with drips,
 * whipped cream rosette, and tiny glossy cherry on top.
 *
 * @param {THREE.Texture|null} toonMap - Optional gradient map for MeshToonMaterial.
 * @returns {THREE.Group}
 */
export function createCafePuddingProp(toonMap = null) {
  const tracker = createTracker();
  const group = new THREE.Group();
  group.name = 'cafePuddingProp';

  const saucerMat = makeToonMaterial(tracker, toonMap, '#FFFDF7');
  const rimGoldMat = makeToonMaterial(tracker, toonMap, '#E3B66A');
  const puddingMat = makeToonMaterial(tracker, toonMap, '#F9D45C');
  const caramelMat = makeToonMaterial(tracker, toonMap, '#5A2C16');
  const creamMat = makeToonMaterial(tracker, toonMap, '#FFFBF0');
  const cherryMat = makeToonMaterial(tracker, toonMap, '#DF2F3E');
  const stemMat = makeToonMaterial(tracker, toonMap, '#593420');
  const outlineMat = makeOutlineMaterial(tracker, '#6B492D');

  // Porcelain saucer (~0.42 diameter) resting flat at y = 0
  const saucerProfile = [
    new THREE.Vector2(0.001, 0.0),
    new THREE.Vector2(0.11, 0.0),
    new THREE.Vector2(0.15, 0.014),
    new THREE.Vector2(0.205, 0.04),
    new THREE.Vector2(0.212, 0.048),
    new THREE.Vector2(0.198, 0.052),
    new THREE.Vector2(0.145, 0.025),
    new THREE.Vector2(0.001, 0.022),
  ];
  const saucerGeo = tracker.geo(new THREE.LatheGeometry(saucerProfile, 24));
  const saucer = createMesh(saucerGeo, saucerMat);
  addOutline(saucer, outlineMat, 1.03);
  group.add(saucer);

  // Delicate golden saucer rim band
  const rimGeo = tracker.geo(new THREE.TorusGeometry(0.204, 0.0065, 6, 24));
  rimGeo.rotateX(Math.PI / 2);
  const rim = createMesh(rimGeo, rimGoldMat, { castShadow: false, receiveShadow: false });
  rim.position.y = 0.048;
  group.add(rim);

  // Golden Japanese custard pudding dome
  const puddingProfile = [
    new THREE.Vector2(0.001, 0.022),
    new THREE.Vector2(0.135, 0.022),
    new THREE.Vector2(0.132, 0.05),
    new THREE.Vector2(0.112, 0.14),
    new THREE.Vector2(0.095, 0.195),
    new THREE.Vector2(0.072, 0.212),
    new THREE.Vector2(0.001, 0.215),
  ];
  const puddingGeo = tracker.geo(new THREE.LatheGeometry(puddingProfile, 22));
  const pudding = createMesh(puddingGeo, puddingMat);
  addOutline(pudding, outlineMat, 1.038);
  group.add(pudding);

  // Dark caramel cap with rounded drips
  const capProfile = [
    new THREE.Vector2(0.001, 0.168),
    new THREE.Vector2(0.106, 0.168),
    new THREE.Vector2(0.099, 0.198),
    new THREE.Vector2(0.076, 0.218),
    new THREE.Vector2(0.001, 0.222),
  ];
  const capGeo = tracker.geo(new THREE.LatheGeometry(capProfile, 22));
  const cap = createMesh(capGeo, caramelMat);
  group.add(cap);

  // Subtle caramel drip droplets around upper edge
  const dripGeo = tracker.geo(new THREE.CapsuleGeometry(0.015, 0.032, 4, 8));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.25;
    const len = i % 2 === 0 ? 1.15 : 0.72;
    const drip = createMesh(dripGeo, caramelMat, { castShadow: false, receiveShadow: false });
    drip.position.set(Math.cos(a) * 0.102, 0.162 - (len - 1) * 0.018, Math.sin(a) * 0.102);
    drip.scale.set(1.0, len, 0.8);
    group.add(drip);
  }

  // Tiny whipped cream puff
  const creamGeo = tracker.geo(new THREE.SphereGeometry(0.042, 10, 8));
  creamGeo.scale(1.15, 0.65, 1.15);
  const cream = createMesh(creamGeo, creamMat);
  cream.position.set(0, 0.23, 0);
  group.add(cream);

  // Tiny bright cherry on top + curved stem
  const cherryGeo = tracker.geo(new THREE.SphereGeometry(0.032, 12, 10));
  const cherry = createMesh(cherryGeo, cherryMat);
  cherry.position.set(0, 0.262, 0);
  group.add(cherry);

  const stemCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, 0.286, 0),
    new THREE.Vector3(0.018, 0.33, 0.005),
    new THREE.Vector3(0.042, 0.345, -0.008)
  );
  const stemGeo = tracker.geo(new THREE.TubeGeometry(stemCurve, 8, 0.0045, 6, false));
  const stem = createMesh(stemGeo, stemMat, { castShadow: false, receiveShadow: false });
  group.add(stem);

  group.userData.dispose = () => tracker.dispose();
  return group;
}

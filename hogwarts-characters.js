import * as THREE from 'three';

/**
 * Hogwarts / Black Lake crossing character & rowboat module for SMORS CAFE
 * (ES Module, Three.js 0.160.0, pure procedural geometry + canvas textures).
 *
 * Conventions:
 * - Rowboat bow points toward -Z; keel rests slightly below y = 0 (waterline y = 0).
 * - Characters face +Z locally with feet resting at local y = 0.
 *   Callers can rotate characters toward -Z (facing the castle) as needed.
 * - All geometries, materials, and CanvasTextures are tracked for full GPU .dispose().
 */

// ---------------------------------------------------------------------------
// Internal helpers: resource tracking, toon materials, outlines, textures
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
  if (charObj.lanternAnchor) saveRest(charObj.lanternAnchor);
  return charObj;
}

function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

function createRadialGlowTexture(tracker, innerHex = '#fff5cc', midHex = '#ffbe55', outerHex = 'rgba(255,140,30,0)') {
  const canvas = makeCanvas(128, 128);
  const ctx = canvas.getContext('2d');
  const cx = 64;
  const cy = 64;
  const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 62);
  grad.addColorStop(0.0, innerHex);
  grad.addColorStop(0.28, midHex);
  grad.addColorStop(0.68, 'rgba(255, 168, 62, 0.28)');
  grad.addColorStop(1.0, outerHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tracker.tex(tex);
}

function createHaloGlowTexture(tracker) {
  const canvas = makeCanvas(128, 128);
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0.0, 'rgba(235, 250, 255, 0.82)');
  grad.addColorStop(0.32, 'rgba(170, 224, 255, 0.42)');
  grad.addColorStop(0.7, 'rgba(145, 200, 255, 0.12)');
  grad.addColorStop(1.0, 'rgba(145, 200, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tracker.tex(tex);
}

function createStripeTexture(tracker, colorA = '#E05252', colorB = '#FFFFFF', bands = 6) {
  const canvas = makeCanvas(64, 128);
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

function createWoodPlankTexture(tracker, baseA = '#4e3524', baseB = '#3d281b', seam = '#21140c', planks = 6) {
  const canvas = makeCanvas(256, 256);
  const ctx = canvas.getContext('2d');
  const plankH = canvas.height / planks;

  for (let i = 0; i < planks; i++) {
    const y0 = i * plankH;
    ctx.fillStyle = i % 2 === 0 ? baseA : baseB;
    ctx.fillRect(0, y0, canvas.width, plankH);

    // Subtle horizontal wood grain streaks
    for (let g = 0; g < 18; g++) {
      const gy = y0 + ((g * 7 + i * 13) % (plankH - 2)) + 1;
      ctx.fillStyle = g % 3 === 0 ? 'rgba(255, 224, 185, 0.06)' : 'rgba(18, 10, 5, 0.14)';
      ctx.fillRect(0, gy, canvas.width, g % 4 === 0 ? 2 : 1);
    }

    // Subtle plank seam line
    ctx.fillStyle = seam;
    ctx.fillRect(0, y0, canvas.width, 3);
    ctx.fillStyle = 'rgba(205, 165, 120, 0.08)';
    ctx.fillRect(0, y0 + 3, canvas.width, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tracker.tex(tex);
}

function createWakeTexture(tracker) {
  const canvas = makeCanvas(256, 256);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);

  // Soft translucent white-blue V-wake opening toward +Z (bottom of texture)
  ctx.save();
  for (const sign of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(128 + sign * 12, 16);
    ctx.quadraticCurveTo(128 + sign * 58, 108, 128 + sign * 118, 240);
    ctx.lineTo(128 + sign * 94, 242);
    ctx.quadraticCurveTo(128 + sign * 42, 120, 128 + sign * 6, 18);
    ctx.closePath();

    const grad = ctx.createLinearGradient(128, 18, 128 + sign * 100, 240);
    grad.addColorStop(0.0, 'rgba(225, 245, 255, 0.68)');
    grad.addColorStop(0.45, 'rgba(175, 222, 252, 0.36)');
    grad.addColorStop(1.0, 'rgba(140, 198, 245, 0.0)');
    ctx.fillStyle = grad;
    ctx.fill();

    // Inner bright foam crest line
    ctx.beginPath();
    ctx.moveTo(128 + sign * 10, 18);
    ctx.quadraticCurveTo(128 + sign * 50, 108, 128 + sign * 104, 232);
    ctx.strokeStyle = 'rgba(235, 248, 255, 0.45)';
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  // Soft concentric stern ripple arcs near top center
  for (let i = 0; i < 3; i++) {
    const r = 24 + i * 24;
    const alpha = 0.34 - i * 0.09;
    ctx.beginPath();
    ctx.arc(128, 22 + i * 16, r, 0.18 * Math.PI, 0.82 * Math.PI);
    ctx.strokeStyle = `rgba(210, 238, 255, ${alpha})`;
    ctx.lineWidth = 3.5;
    ctx.stroke();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tracker.tex(tex);
}

function createCrackedMaskTexture(tracker) {
  const canvas = makeCanvas(256, 256);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#F0EDE4';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle warm-ivory weathering patches
  ctx.fillStyle = 'rgba(195, 188, 174, 0.16)';
  ctx.beginPath();
  ctx.ellipse(90, 62, 46, 26, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(174, 182, 54, 28, -0.25, 0, Math.PI * 2);
  ctx.fill();

  // Delicate dark hairline cracks across ivory shell
  ctx.strokeStyle = 'rgba(65, 62, 72, 0.42)';
  ctx.lineWidth = 2.0;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(118, 42);
  ctx.lineTo(124, 62);
  ctx.lineTo(117, 80);
  ctx.lineTo(129, 98);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(124, 62);
  ctx.lineTo(138, 70);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(156, 174);
  ctx.lineTo(148, 190);
  ctx.lineTo(154, 204);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tracker.tex(tex);
}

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

/**
 * Shared warm brass lantern hanging from local origin (0, 0, 0).
 * Used for both the rowboat bow hook and Pompompurin's paw lantern.
 */
function buildBrassLantern(tracker, toonMap, {
  lanternColor = 0xffbe55,
  lanternIntensity = 2.8,
  distance = 14,
  scale = 1.0,
} = {}) {
  const anchor = new THREE.Group();
  anchor.name = 'lanternAnchor';

  const tip = new THREE.Object3D();
  tip.name = 'lanternHookTip';
  anchor.add(tip);

  const bodyGroup = new THREE.Group();
  bodyGroup.scale.setScalar(scale);
  anchor.add(bodyGroup);

  const brassMat = makeToonMaterial(tracker, toonMap, '#C8923C', {
    emissive: '#4d3008',
    emissiveIntensity: 0.22,
  });
  const ironMat = makeToonMaterial(tracker, toonMap, '#2b2d36');
  const coreColor = new THREE.Color(lanternColor).lerp(new THREE.Color('#fff5cc'), 0.48);
  const coreMat = tracker.mat(
    new THREE.MeshBasicMaterial({
      color: coreColor,
    })
  );

  // Small iron link + bail loop at pivot
  const linkGeo = tracker.geo(new THREE.TorusGeometry(0.03, 0.009, 6, 12));
  const link = createMesh(linkGeo, ironMat, { castShadow: false, receiveShadow: false });
  link.position.y = -0.025;
  bodyGroup.add(link);

  const bailGeo = tracker.geo(new THREE.TorusGeometry(0.068, 0.01, 6, 14, Math.PI));
  const bail = createMesh(bailGeo, brassMat, { castShadow: false, receiveShadow: false });
  bail.position.y = -0.10;
  bodyGroup.add(bail);

  // Stepped brass roof cap & chimney
  const chimneyGeo = tracker.geo(new THREE.CylinderGeometry(0.04, 0.056, 0.055, 6));
  const chimney = createMesh(chimneyGeo, brassMat, { castShadow: false, receiveShadow: false });
  chimney.position.y = -0.09;
  bodyGroup.add(chimney);

  const capGeo = tracker.geo(new THREE.ConeGeometry(0.165, 0.088, 6));
  const cap = createMesh(capGeo, brassMat, { castShadow: false, receiveShadow: false });
  cap.position.y = -0.145;
  bodyGroup.add(cap);

  // Glowing warm glass core
  const coreGeo = tracker.geo(new THREE.CylinderGeometry(0.096, 0.078, 0.21, 6));
  const coreMesh = createMesh(coreGeo, coreMat, { castShadow: false, receiveShadow: false });
  coreMesh.position.y = -0.28;
  bodyGroup.add(coreMesh);

  // 4 slender brass corner struts framing the glass core
  const strutGeo = tracker.geo(new THREE.CylinderGeometry(0.011, 0.01, 0.23, 6));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const strut = createMesh(strutGeo, brassMat, { castShadow: false, receiveShadow: false });
    strut.position.set(Math.cos(a) * 0.106, -0.28, Math.sin(a) * 0.106);
    strut.rotation.z = Math.cos(a) * 0.08;
    strut.rotation.x = -Math.sin(a) * 0.08;
    bodyGroup.add(strut);
  }

  // Bottom brass tray + finial bead
  const baseGeo = tracker.geo(new THREE.CylinderGeometry(0.115, 0.088, 0.052, 6));
  const base = createMesh(baseGeo, brassMat, { castShadow: false, receiveShadow: false });
  base.position.y = -0.405;
  bodyGroup.add(base);

  const finialGeo = tracker.geo(new THREE.SphereGeometry(0.025, 8, 6));
  const finial = createMesh(finialGeo, brassMat, { castShadow: false, receiveShadow: false });
  finial.position.y = -0.44;
  bodyGroup.add(finial);

  // Soft radial glow sprite
  const glowTex = createRadialGlowTexture(tracker);
  const glowMat = tracker.mat(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: lanternColor,
      transparent: true,
      opacity: 0.82,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const glowSprite = new THREE.Sprite(glowMat);
  glowSprite.position.y = -0.28;
  const baseGlowScale = 1.15;
  glowSprite.scale.setScalar(baseGlowScale);
  bodyGroup.add(glowSprite);

  // Warm local PointLight illuminating passengers & nearby boat planks
  const light = new THREE.PointLight(lanternColor, lanternIntensity, distance, 1.5);
  light.position.y = -0.28;
  bodyGroup.add(light);

  anchor.userData.lantern = {
    coreMesh,
    coreMat,
    coreBaseColor: coreColor.clone(),
    glowSprite,
    glowMat,
    baseGlowScale,
    baseGlowOpacity: 0.82,
    light,
    baseIntensity: lanternIntensity,
  };

  return { anchor, tip, light, glowSprite, coreMesh };
}

// ---------------------------------------------------------------------------
// 1. Rowboat factory & animation
// ---------------------------------------------------------------------------

function boatHalfWidthAt(u) {
  // u = 0 -> bow (-Z), u = 1 -> stern (+Z)
  if (u <= 0.52) {
    const t = u / 0.52;
    return 0.03 + 0.71 * Math.pow(Math.sin(t * Math.PI * 0.5), 0.78);
  }
  const t = (u - 0.52) / 0.48;
  return 0.74 - 0.36 * Math.pow(t, 1.45);
}

function boatSheerYAt(u) {
  // Gentle classic sheer rise at bow and slightly at stern
  const bowRise = Math.pow(Math.max(0, 1 - u * 1.9), 2.0) * 0.16;
  const sternRise = Math.pow(Math.max(0, (u - 0.58) / 0.42), 1.8) * 0.065;
  return 0.43 + bowRise + sternRise;
}

function boatKeelYAt(u) {
  const bowLift = Math.pow(Math.max(0, 1 - u * 2.1), 2.2) * 0.24;
  const sternLift = Math.pow(Math.max(0, (u - 0.65) / 0.35), 2.0) * 0.09;
  return -0.14 + bowLift + sternLift;
}

function buildRowboatHullGeometry(tracker, lengthSegs = 22, crossSegs = 12) {
  const halfLen = 1.9;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= lengthSegs; i++) {
    const u = i / lengthSegs;
    const z = -halfLen + u * (halfLen * 2); // bow -1.9 -> stern +1.9
    const hw = boatHalfWidthAt(u);
    const sheerY = boatSheerYAt(u);
    const keelY = boatKeelYAt(u);

    for (let j = 0; j <= crossSegs; j++) {
      const v = j / crossSegs; // 0 = left gunwale, 0.5 = keel, 1 = right gunwale
      const s = (v - 0.5) * 2; // -1..+1
      const absS = Math.abs(s);

      // Gentle rounded bilge with slight top flare
      const x = Math.sign(s) * hw * Math.pow(absS, 0.72);
      const y = keelY + (sheerY - keelY) * Math.pow(absS, 2.05);

      positions.push(x, y, z);
      uvs.push(u * 2.2, absS * 1.4);
    }
  }

  const stride = crossSegs + 1;
  for (let i = 0; i < lengthSegs; i++) {
    for (let j = 0; j < crossSegs; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return tracker.geo(geo);
}

function buildSternTransomGeometry(tracker) {
  const z = 1.9;
  const hw = boatHalfWidthAt(1);
  const sheerY = boatSheerYAt(1);
  const keelY = boatKeelYAt(1);

  const shape = new THREE.Shape();
  const segs = 12;
  for (let j = 0; j <= segs; j++) {
    const s = (j / segs - 0.5) * 2;
    const absS = Math.abs(s);
    const x = Math.sign(s) * hw * Math.pow(absS, 0.72);
    const y = keelY + (sheerY - keelY) * Math.pow(absS, 2.05);
    if (j === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = tracker.geo(
    new THREE.ExtrudeGeometry(shape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.012,
      bevelSegments: 1,
    })
  );
  geo.translate(0, 0, z - 0.04);
  return geo;
}

function buildOar(tracker, woodMat, darkWoodMat, brassMat, outlineMat, sideSign) {
  // Pivot sits right at the gunwale oarlock; sideSign = -1 (leftOar) or +1 (rightOar)
  const oar = new THREE.Group();
  oar.name = sideSign < 0 ? 'leftOar' : 'rightOar';

  const shaftGroup = new THREE.Group();
  oar.add(shaftGroup);

  // Wooden shaft extending from inboard grip (-0.56*sideSign) through oarlock (0) to blade (1.58*sideSign)
  const shaftGeo = tracker.geo(new THREE.CylinderGeometry(0.026, 0.032, 2.08, 8));
  shaftGeo.rotateZ(Math.PI / 2);
  const shaft = createMesh(shaftGeo, woodMat);
  shaft.position.set(sideSign * 0.48, 0, 0);
  addOutline(shaft, outlineMat, 1.08);
  shaftGroup.add(shaft);

  // Handle grip wrap on inboard end
  const gripGeo = tracker.geo(new THREE.CylinderGeometry(0.036, 0.034, 0.24, 8));
  gripGeo.rotateZ(Math.PI / 2);
  const grip = createMesh(gripGeo, darkWoodMat, { castShadow: false, receiveShadow: false });
  grip.position.set(sideSign * -0.48, 0, 0);
  shaftGroup.add(grip);

  // Leather/brass sleeve collar resting inside the oarlock
  const collarGeo = tracker.geo(new THREE.CylinderGeometry(0.043, 0.043, 0.16, 10));
  collarGeo.rotateZ(Math.PI / 2);
  const collar = createMesh(collarGeo, brassMat, { castShadow: false, receiveShadow: false });
  collar.position.set(0, 0, 0);
  shaftGroup.add(collar);

  // Sculpted paddle blade at outboard tip
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0, -0.028);
  bladeShape.quadraticCurveTo(0.28, -0.095, 0.62, -0.088);
  bladeShape.quadraticCurveTo(0.72, 0, 0.62, 0.088);
  bladeShape.quadraticCurveTo(0.28, 0.095, 0, 0.028);
  bladeShape.closePath();

  const bladeGeo = tracker.geo(
    new THREE.ExtrudeGeometry(bladeShape, {
      depth: 0.02,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.006,
      bevelSegments: 1,
      curveSegments: 8,
    })
  );
  bladeGeo.translate(0, 0, -0.01);
  // Orient blade vertically along shaft outward axis so it slices water cleanly
  if (sideSign < 0) {
    bladeGeo.rotateY(Math.PI);
  }
  const blade = createMesh(bladeGeo, darkWoodMat);
  blade.position.set(sideSign * 1.18, 0, 0);
  addOutline(blade, outlineMat, 1.07);
  shaftGroup.add(blade);

  // Rest attitude: angled slightly downward toward the water & slightly aft (+Z)
  oar.rotation.set(0.0, sideSign * -0.18, sideSign * -0.25);
  oar.userData.sideSign = sideSign;
  oar.userData.shaftGroup = shaftGroup;
  saveRest(oar);
  saveRest(shaftGroup);

  return oar;
}

/**
 * Creates a weathered wooden Hogwarts crossing rowboat with animated oars,
 * optional swinging brass bow lantern, and shimmering stern wake.
 *
 * @param {THREE.Texture|null} toonMap - Optional gradient map for MeshToonMaterial.
 * @param {Object} [options]
 * @param {boolean} [options.hasBowLantern=true]
 * @param {number} [options.lanternIntensity=2.8]
 * @param {number} [options.lanternColor=0xffbe55]
 * @returns {{ group, leftOar, rightOar, lanternAnchor, lanternLight, wakeMesh, dispose }}
 */
export function createRowboat(toonMap = null, options = {}) {
  const {
    hasBowLantern = true,
    lanternIntensity = 2.8,
    lanternColor = 0xffbe55,
  } = options;

  const tracker = createTracker();
  const group = new THREE.Group();
  group.name = 'hogwartsRowboat';

  const plankTex = createWoodPlankTexture(tracker, '#5c3f2b', '#442e1f', '#21140c', 6);
  const hullMat = makeToonMaterial(tracker, toonMap, '#9c785c', {
    map: plankTex,
    side: THREE.DoubleSide,
    emissive: '#221711',
    emissiveIntensity: 0.22,
  });
  const benchMat = makeToonMaterial(tracker, toonMap, '#6f4b32', {
    emissive: '#1e140e',
    emissiveIntensity: 0.16,
  });
  const railMat = makeToonMaterial(tracker, toonMap, '#553824', {
    emissive: '#18100a',
    emissiveIntensity: 0.18,
  });
  const oarWoodMat = makeToonMaterial(tracker, toonMap, '#8c6240', {
    emissive: '#23170d',
    emissiveIntensity: 0.14,
  });
  const oarBladeMat = makeToonMaterial(tracker, toonMap, '#654229');
  const ironMat = makeToonMaterial(tracker, toonMap, '#303440', {
    emissive: '#12151e',
    emissiveIntensity: 0.2,
  });
  const brassMat = makeToonMaterial(tracker, toonMap, '#C8923C', {
    emissive: '#4a2e08',
    emissiveIntensity: 0.22,
  });
  const outlineMat = makeOutlineMaterial(tracker, '#17100c');

  // Curved planked hull shell
  const hullGeo = buildRowboatHullGeometry(tracker, 24, 14);
  const hullMesh = createMesh(hullGeo, hullMat);
  group.add(hullMesh);

  // Solid stern transom board
  const transomGeo = buildSternTransomGeometry(tracker);
  const transom = createMesh(transomGeo, benchMat);
  addOutline(transom, outlineMat, 1.025);
  group.add(transom);

  // Thick rounded gunwale sheer rails wrapping port & starboard
  for (const sign of [-1, 1]) {
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const z = -1.9 + u * 3.8;
      pts.push(new THREE.Vector3(sign * boatHalfWidthAt(u), boatSheerYAt(u) + 0.015, z));
    }
    const railCurve = new THREE.CatmullRomCurve3(pts);
    const railGeo = tracker.geo(new THREE.TubeGeometry(railCurve, 26, 0.045, 8, false));
    const rail = createMesh(railGeo, railMat);
    addOutline(rail, outlineMat, 1.08);
    group.add(rail);
  }

  // Keel strip along hull bottom
  const keelPts = [];
  for (let i = 0; i <= 10; i++) {
    const u = i / 10;
    keelPts.push(new THREE.Vector3(0, boatKeelYAt(u) - 0.025, -1.9 + u * 3.8));
  }
  const keelGeo = tracker.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(keelPts), 20, 0.036, 6, false));
  group.add(createMesh(keelGeo, railMat));

  // Inner curved wooden ribs
  for (const u of [0.22, 0.36, 0.50, 0.64, 0.78]) {
    const z = -1.9 + u * 3.8;
    const hw = boatHalfWidthAt(u) * 0.94;
    const sheerY = boatSheerYAt(u) - 0.03;
    const keelY = boatKeelYAt(u) + 0.035;
    const ribPts = [];
    for (let j = 0; j <= 10; j++) {
      const s = (j / 10 - 0.5) * 2;
      const absS = Math.abs(s);
      ribPts.push(new THREE.Vector3(
        Math.sign(s) * hw * Math.pow(absS, 0.72),
        keelY + (sheerY - keelY) * Math.pow(absS, 2.05),
        z
      ));
    }
    const ribGeo = tracker.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ribPts), 14, 0.022, 6, false));
    group.add(createMesh(ribGeo, railMat, { castShadow: false, receiveShadow: true }));
  }

  // Inner longitudinal floor slats (duckboards)
  const slatConfigs = [
    { x: 0, len: 2.75, w: 0.14 },
    { x: -0.17, len: 2.45, w: 0.13 },
    { x: 0.17, len: 2.45, w: 0.13 },
    { x: -0.33, len: 1.92, w: 0.12 },
    { x: 0.33, len: 1.92, w: 0.12 },
  ];
  for (const sc of slatConfigs) {
    const slatGeo = tracker.geo(new THREE.BoxGeometry(sc.w, 0.028, sc.len));
    const slat = createMesh(slatGeo, benchMat, { castShadow: false, receiveShadow: true });
    slat.position.set(sc.x, -0.02, 0.14);
    group.add(slat);
  }

  // Small triangular bow deck cap trimmed inside curved bow hull
  const bowCapShape = new THREE.Shape();
  bowCapShape.moveTo(0, -1.84);
  bowCapShape.lineTo(-0.37, -1.32);
  bowCapShape.lineTo(0.37, -1.32);
  bowCapShape.closePath();
  const bowCapGeo = tracker.geo(
    new THREE.ExtrudeGeometry(bowCapShape, { depth: 0.045, bevelEnabled: false })
  );
  bowCapGeo.rotateX(Math.PI / 2);
  const bowCap = createMesh(bowCapGeo, benchMat);
  bowCap.position.y = 0.48;
  group.add(bowCap);

  // 3 transverse wooden benches (bow, mid, stern) sized flush inside bilge curve
  const benchSpecs = [
    { z: -0.96, y: 0.25, w: 0.92, d: 0.30 },
    { z: 0.08, y: 0.24, w: 1.24, d: 0.34 },
    { z: 1.12, y: 0.26, w: 0.98, d: 0.32 },
  ];
  for (const bs of benchSpecs) {
    const bGeo = tracker.geo(new THREE.BoxGeometry(bs.w, 0.055, bs.d));
    const bench = createMesh(bGeo, benchMat);
    bench.position.set(0, bs.y, bs.z);
    addOutline(bench, outlineMat, 1.028);
    group.add(bench);
  }

  // Oarlocks mounted on gunwales
  const oarlockZ = 0.10;
  const oarlockY = 0.48;
  const oarlockX = 0.73;
  const lockPinGeo = tracker.geo(new THREE.CylinderGeometry(0.018, 0.022, 0.085, 8));
  const lockUGeo = tracker.geo(new THREE.TorusGeometry(0.048, 0.013, 6, 12, Math.PI));
  for (const sign of [-1, 1]) {
    const pin = createMesh(lockPinGeo, ironMat, { castShadow: false, receiveShadow: false });
    pin.position.set(sign * oarlockX, oarlockY - 0.02, oarlockZ);
    group.add(pin);

    const cradle = createMesh(lockUGeo, brassMat, { castShadow: false, receiveShadow: false });
    cradle.position.set(sign * oarlockX, oarlockY + 0.03, oarlockZ);
    cradle.rotation.y = Math.PI / 2;
    cradle.rotation.z = Math.PI;
    group.add(cradle);
  }

  // Animated wooden oars
  const leftOar = buildOar(tracker, oarWoodMat, oarBladeMat, brassMat, outlineMat, -1);
  leftOar.position.set(-oarlockX, oarlockY + 0.035, oarlockZ);
  group.add(leftOar);

  const rightOar = buildOar(tracker, oarWoodMat, oarBladeMat, brassMat, outlineMat, 1);
  rightOar.position.set(oarlockX, oarlockY + 0.035, oarlockZ);
  group.add(rightOar);

  // Curved iron bow hook terminating at (0, 0.85, -1.78)
  const hookCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.46, -1.72),
    new THREE.Vector3(0, 0.68, -1.86),
    new THREE.Vector3(0, 0.90, -1.90),
    new THREE.Vector3(0, 0.92, -1.82),
    new THREE.Vector3(0, 0.85, -1.78),
  ]);
  const hookGeo = tracker.geo(new THREE.TubeGeometry(hookCurve, 18, 0.022, 8, false));
  const hookMesh = createMesh(hookGeo, ironMat);
  addOutline(hookMesh, outlineMat, 1.12);
  group.add(hookMesh);

  let lanternAnchor = null;
  let lanternLight = null;
  if (hasBowLantern) {
    const built = buildBrassLantern(tracker, toonMap, {
      lanternColor,
      lanternIntensity,
      distance: 14,
      scale: 1.0,
    });
    lanternAnchor = built.anchor;
    lanternLight = built.light;
    lanternAnchor.position.set(0, 0.85, -1.78);
    saveRest(lanternAnchor);
    group.add(lanternAnchor);
  }

  // Translucent white-blue V-wake plane behind stern
  const wakeTex = createWakeTexture(tracker);
  const wakeMat = tracker.mat(
    new THREE.MeshBasicMaterial({
      map: wakeTex,
      transparent: true,
      opacity: 0.44,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const wakeGeo = tracker.geo(new THREE.PlaneGeometry(2.65, 3.35));
  wakeGeo.rotateX(-Math.PI / 2);
  const wakeMesh = new THREE.Mesh(wakeGeo, wakeMat);
  wakeMesh.name = 'boatWake';
  wakeMesh.position.set(0, 0.032, 3.25);
  wakeMesh.castShadow = false;
  wakeMesh.receiveShadow = false;
  saveRest(wakeMesh);
  group.add(wakeMesh);

  return {
    group,
    leftOar,
    rightOar,
    lanternAnchor,
    lanternLight,
    wakeMesh,
    dispose() {
      tracker.dispose();
    },
  };
}

/**
 * Smoothly animates a rowboat's oars, swinging bow lantern, flicker, and stern wake.
 *
 * @param {Object} boat - Rowboat returned by createRowboat().
 * @param {number} t - Elapsed time in seconds.
 * @param {number} [phaseOffset=0] - Optional per-boat phase offset in radians.
 */
export function animateRowboat(boat, t = 0, phaseOffset = 0) {
  if (!boat) return;
  const phase = t * 2.1 + phaseOffset;
  const sweep = Math.sin(phase);
  const dip = Math.cos(phase);

  // Realistic elliptical rowing stroke with blade feathering
  for (const oar of [boat.leftOar, boat.rightOar]) {
    if (!oar) continue;
    resetToRest(oar);
    const side = oar.userData.sideSign || 1;
    oar.rotation.y += side * sweep * 0.36;
    oar.rotation.z += side * (dip * 0.14 - 0.04);

    const shaftGroup = oar.userData.shaftGroup;
    if (shaftGroup) {
      resetToRest(shaftGroup);
      shaftGroup.rotation.x += dip * 0.22;
    }
  }

  // Swinging bow lantern + gentle warm flame flicker
  if (boat.lanternAnchor) {
    resetToRest(boat.lanternAnchor);
    boat.lanternAnchor.rotation.z += Math.sin(t * 1.85 + phaseOffset) * 0.085;
    boat.lanternAnchor.rotation.x += Math.cos(t * 1.45 + phaseOffset * 0.7) * 0.065;

    const ld = boat.lanternAnchor.userData.lantern;
    if (ld) {
      const flicker =
        1.0 +
        Math.sin(t * 7.3 + phaseOffset * 1.7) * 0.065 +
        Math.sin(t * 13.1 + phaseOffset) * 0.035;
      if (ld.light) ld.light.intensity = ld.baseIntensity * flicker;
      if (ld.glowSprite) {
        ld.glowSprite.scale.setScalar(ld.baseGlowScale * (0.96 + flicker * 0.06));
        ld.glowMat.opacity = Math.min(1, ld.baseGlowOpacity * flicker);
      }
    }
  }

  // Gently rippling translucent V-wake behind stern
  if (boat.wakeMesh) {
    resetToRest(boat.wakeMesh);
    const ripple = Math.sin(t * 2.8 + phaseOffset);
    const surge = Math.sin(phase - 0.6);
    boat.wakeMesh.scale.x *= 1.0 + ripple * 0.055;
    boat.wakeMesh.scale.z *= 1.0 + surge * 0.045;
    boat.wakeMesh.position.z += ripple * 0.05;
    if (boat.wakeMesh.material && 'opacity' in boat.wakeMesh.material) {
      boat.wakeMesh.material.opacity = 0.36 + Math.sin(t * 2.1 + phaseOffset + 0.5) * 0.1;
    }
  }
}

// ---------------------------------------------------------------------------
// 2. Hogwarts Cast Character Builders
// ---------------------------------------------------------------------------

// --- Pompompurin (holding warm brass magic lantern + Hogwarts scarf) ---
function buildPompompurin(toonMap) {
  const tracker = createTracker();
  const group = new THREE.Group();
  group.name = 'pompompurin';
  const root = new THREE.Group();
  group.add(root);

  const yellowMat = makeToonMaterial(tracker, toonMap, '#F4D378', {
    emissive: '#593b12',
    emissiveIntensity: 0.18,
  });
  const beretMat = makeToonMaterial(tracker, toonMap, '#6E3F24', {
    emissive: '#26140a',
    emissiveIntensity: 0.14,
  });
  const darkMat = makeToonMaterial(tracker, toonMap, '#382015');
  const blushMat = makeToonMaterial(tracker, toonMap, '#F497A9');
  const scarfTex = createStripeTexture(tracker, '#7F1D1D', '#E5B84B', 8);
  const scarfMat = makeToonMaterial(tracker, toonMap, '#FFFFFF', {
    map: scarfTex,
    emissive: '#35160e',
    emissiveIntensity: 0.18,
  });
  const outlineMat = makeOutlineMaterial(tracker, '#3a2216');

  // Plump pear-shaped body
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

  // Subtle dark Hogwarts wizard scarf wrapped at neck + fluttering scarf tails
  const scarfGroup = new THREE.Group();
  scarfGroup.position.set(0, 0.635, 0.01);
  root.add(scarfGroup);

  const scarfRingGeo = tracker.geo(new THREE.TorusGeometry(0.27, 0.062, 10, 22));
  scarfRingGeo.rotateX(Math.PI / 2);
  scarfRingGeo.scale(1.08, 1.0, 1.02);
  const scarfRing = createMesh(scarfRingGeo, scarfMat);
  addOutline(scarfRing, outlineMat, 1.07);
  scarfGroup.add(scarfRing);

  const scarfTailGeo = tracker.geo(new THREE.BoxGeometry(0.11, 0.26, 0.036));
  scarfTailGeo.translate(0, -0.12, 0);
  const scarfTail = new THREE.Group();
  scarfTail.position.set(0.17, -0.02, 0.23);
  scarfTail.rotation.set(-0.22, 0.28, 0.22);
  const sTailMesh = createMesh(scarfTailGeo, scarfMat);
  addOutline(sTailMesh, outlineMat, 1.08);
  scarfTail.add(sTailMesh);
  scarfGroup.add(scarfTail);

  // Head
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

  // Iconic flat brown beret + stem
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

  // Floppy golden ears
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

  // Face details on +Z ellipsoid
  const eyeGeo = tracker.geo(new THREE.SphereGeometry(0.036, 12, 10));
  eyeGeo.scale(0.9, 1.05, 0.55);
  const glintMat = tracker.mat(new THREE.MeshBasicMaterial({ color: '#FFFFFF' }));
  const glintGeo = tracker.geo(new THREE.SphereGeometry(0.011, 8, 6));
  const eyeY = 0.035;
  const eyeX = 0.145;
  for (const sign of [-1, 1]) {
    const ex = sign * eyeX;
    const ez = ellipsoidZ(ex, eyeY, headRx, headRy, headRz, 0.008);
    const eye = createMesh(eyeGeo, darkMat, { castShadow: false, receiveShadow: false });
    eye.position.set(ex, headCenterY + eyeY, ez);
    head.add(eye);

    const glint = createMesh(glintGeo, glintMat, { castShadow: false, receiveShadow: false });
    glint.position.set(ex - sign * 0.01, headCenterY + eyeY + 0.012, ez + 0.018);
    head.add(glint);
  }

  const noseGeo = tracker.geo(new THREE.SphereGeometry(0.038, 12, 10));
  noseGeo.scale(1.22, 0.82, 0.55);
  const nose = createMesh(noseGeo, darkMat, { castShadow: false, receiveShadow: false });
  nose.position.set(0, headCenterY - 0.015, ellipsoidZ(0, -0.015, headRx, headRy, headRz, 0.012));
  head.add(nose);

  const mZ0 = ellipsoidZ(0, -0.055, headRx, headRy, headRz, 0.01);
  const mZ1 = ellipsoidZ(0.04, -0.088, headRx, headRy, headRz, 0.012);
  const mZ2 = ellipsoidZ(0.078, -0.056, headRx, headRy, headRz, 0.012);
  head.add(buildMouthArc(tracker, [
    new THREE.Vector3(0, headCenterY - 0.042, mZ0),
    new THREE.Vector3(0.036, headCenterY - 0.095, mZ1),
    new THREE.Vector3(0.078, headCenterY - 0.056, mZ2),
  ], 0.012, darkMat));
  head.add(buildMouthArc(tracker, [
    new THREE.Vector3(0, headCenterY - 0.042, mZ0),
    new THREE.Vector3(-0.036, headCenterY - 0.095, mZ1),
    new THREE.Vector3(-0.078, headCenterY - 0.056, mZ2),
  ], 0.012, darkMat));

  const blushGeo = tracker.geo(new THREE.SphereGeometry(0.052, 12, 8));
  blushGeo.scale(1.3, 0.72, 0.35);
  for (const sign of [-1, 1]) {
    const bx = sign * 0.22;
    const blush = createMesh(blushGeo, blushMat, { castShadow: false, receiveShadow: false });
    blush.position.set(bx, headCenterY - 0.025, ellipsoidZ(bx, -0.025, headRx, headRy, headRz, 0.004));
    blush.rotation.y = sign * 0.56;
    head.add(blush);
  }

  // Stubby arms; rightArm holds the swinging brass magic lantern!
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
  // Held slightly forward & up ready to illuminate the dark crossing
  rightArm.rotation.set(-0.88, 0.10, -0.18);
  const rightArmMesh = createMesh(armGeo, yellowMat);
  addOutline(rightArmMesh, outlineMat, 1.07);
  rightArm.add(rightArmMesh);
  root.add(rightArm);

  const builtLantern = buildBrassLantern(tracker, toonMap, {
    lanternColor: 0xffbe55,
    lanternIntensity: 3.2,
    distance: 12,
    scale: 0.78,
  });
  const lanternAnchor = builtLantern.anchor;
  lanternAnchor.position.set(-0.02, -0.22, 0.05);
  // Counter-rotate at rest so lantern hangs straight down
  lanternAnchor.rotation.set(0.88, -0.10, 0.18);
  rightArm.add(lanternAnchor);

  // Stubby legs resting at local y = 0
  const legGeo = tracker.geo(new THREE.CapsuleGeometry(0.105, 0.08, 6, 12));
  legGeo.translate(0, -0.045, 0.02);

  const leftLeg = new THREE.Group();
  leftLeg.position.set(0.18, 0.19, 0.01);
  const leftLegMesh = createMesh(legGeo, yellowMat);
  addOutline(leftLegMesh, outlineMat, 1.07);
  leftLeg.add(leftLegMesh);
  root.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(-0.18, 0.19, 0.01);
  const rightLegMesh = createMesh(legGeo, yellowMat);
  addOutline(rightLegMesh, outlineMat, 1.07);
  rightLeg.add(rightLegMesh);
  root.add(rightLeg);

  // Wagging puff tail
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
    lanternAnchor,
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
      scarfTail,
    },
    meta: { sitDropY: 0.11 },
    dispose() {
      tracker.dispose();
    },
  });
}

// --- Piplup (crown crest & tiny blue bow) ---
function buildPiplup(toonMap) {
  const tracker = createTracker();
  const group = new THREE.Group();
  group.name = 'piplup';
  const root = new THREE.Group();
  group.add(root);

  const skyBlueMat = makeToonMaterial(tracker, toonMap, '#4C98DA', {
    emissive: '#18304d',
    emissiveIntensity: 0.18,
  });
  const navyMat = makeToonMaterial(tracker, toonMap, '#1F4E96', {
    emissive: '#10213d',
    emissiveIntensity: 0.18,
  });
  const bellyBlueMat = makeToonMaterial(tracker, toonMap, '#C8ECFF', {
    emissive: '#1f364d',
    emissiveIntensity: 0.14,
  });
  const bowMat = makeToonMaterial(tracker, toonMap, '#2F82E8', {
    emissive: '#163566',
    emissiveIntensity: 0.2,
  });
  const whiteMat = makeToonMaterial(tracker, toonMap, '#FFFFFF', {
    emissive: '#b8d0ec',
    emissiveIntensity: 0.14,
  });
  const beakMat = makeToonMaterial(tracker, toonMap, '#F8B832', {
    emissive: '#4d3206',
    emissiveIntensity: 0.16,
  });
  const eyeMat = makeToonMaterial(tracker, toonMap, '#121C30');
  const glintMat = tracker.mat(new THREE.MeshBasicMaterial({ color: '#FFFFFF' }));
  const outlineMat = makeOutlineMaterial(tracker, '#13284a');

  // Plump belly torso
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
    const btn = createMesh(buttonGeo, whiteMat, { castShadow: false, receiveShadow: false });
    btn.position.set(sign * 0.088, 0.41, 0.225);
    btn.rotation.y = sign * 0.22;
    root.add(btn);
  }

  // Deep navy mantle & fluffy collar
  const cloak = new THREE.Group();
  cloak.position.set(0, 0.56, -0.02);
  root.add(cloak);

  const mantleMat = makeToonMaterial(tracker, toonMap, '#1F4E96', {
    side: THREE.DoubleSide,
    emissive: '#10213d',
    emissiveIntensity: 0.16,
  });
  const mantleGeo = tracker.geo(
    new THREE.CylinderGeometry(0.215, 0.33, 0.32, 16, 1, true, Math.PI * 0.52, Math.PI * 0.96)
  );
  const mantle = createMesh(mantleGeo, mantleMat);
  mantle.position.set(0, -0.14, 0.0);
  mantle.scale.set(1.0, 1.0, 0.95);
  addOutline(mantle, outlineMat, 1.06);
  cloak.add(mantle);

  const collarGeo = tracker.geo(new THREE.TorusGeometry(0.22, 0.068, 8, 16));
  collarGeo.rotateX(Math.PI / 2);
  const collar = createMesh(collarGeo, bellyBlueMat);
  addOutline(collar, outlineMat, 1.08);
  cloak.add(collar);

  // Tiny blue bow accent at front collar
  const bowGroup = new THREE.Group();
  bowGroup.position.set(0, -0.035, 0.245);
  cloak.add(bowGroup);
  const bowWingGeo = tracker.geo(new THREE.ConeGeometry(0.055, 0.095, 6));
  bowWingGeo.scale(0.85, 1.0, 0.52);
  for (const sign of [-1, 1]) {
    const wing = createMesh(bowWingGeo, bowMat, { castShadow: false, receiveShadow: false });
    wing.position.set(sign * 0.062, 0, 0);
    wing.rotation.z = sign * (Math.PI / 2);
    bowGroup.add(wing);
  }
  const bowKnot = createMesh(tracker.geo(new THREE.SphereGeometry(0.028, 8, 6)), bowMat, {
    castShadow: false,
    receiveShadow: false,
  });
  bowGroup.add(bowKnot);

  // Head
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

  // Deep navy crown cap & side feather cheeks
  const capGeo = tracker.geo(
    new THREE.SphereGeometry(headR * 1.022, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.56)
  );
  const cap = createMesh(capGeo, navyMat);
  cap.position.set(0, headCenterY + 0.012, -0.012);
  cap.rotation.x = -0.34;
  head.add(cap);

  const maskSideGeo = tracker.geo(new THREE.SphereGeometry(headR * 0.66, 14, 12));
  maskSideGeo.scale(0.62, 1.0, 0.96);
  for (const sign of [-1, 1]) {
    const sideMask = createMesh(maskSideGeo, navyMat);
    sideMask.position.set(sign * 0.22, headCenterY - 0.025, 0.01);
    sideMask.rotation.z = sign * 0.14;
    head.add(sideMask);
  }

  // Crown crest (chevron brow + iconic little crest tuft on crown!)
  const chevronShape = new THREE.Shape();
  chevronShape.moveTo(-0.105, 0.145);
  chevronShape.quadraticCurveTo(0, 0.09, 0.105, 0.145);
  chevronShape.lineTo(0, -0.032);
  chevronShape.closePath();
  const chevronGeo = tracker.geo(
    new THREE.ExtrudeGeometry(chevronShape, { depth: 0.055, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 1 })
  );
  chevronGeo.center();
  const chevron = createMesh(chevronGeo, navyMat, { castShadow: false, receiveShadow: false });
  chevron.position.set(0, headCenterY + 0.115, headR - 0.045);
  chevron.rotation.x = -0.38;
  head.add(chevron);

  // Cute tiny crown crest peak on top of forehead
  const crestGeo = tracker.geo(new THREE.ConeGeometry(0.055, 0.125, 5));
  const crest = createMesh(crestGeo, navyMat);
  crest.position.set(0, headCenterY + headR + 0.02, 0.06);
  crest.rotation.x = 0.26;
  addOutline(crest, outlineMat, 1.09);
  head.add(crest);

  // Bright expressive eyes
  const eyePatchGeo = tracker.geo(new THREE.SphereGeometry(0.108, 14, 12));
  eyePatchGeo.scale(1.02, 1.12, 0.36);
  const eyeGeo = tracker.geo(new THREE.SphereGeometry(0.056, 12, 10));
  eyeGeo.scale(0.86, 1.24, 0.42);
  const glintGeo = tracker.geo(new THREE.SphereGeometry(0.022, 8, 8));

  for (const sign of [-1, 1]) {
    const ex = sign * 0.145;
    const ez = ellipsoidZ(ex, 0, headR, headR, headR, 0.002);

    const patch = createMesh(eyePatchGeo, whiteMat, { castShadow: false, receiveShadow: false });
    patch.position.set(ex * 0.94, headCenterY - 0.005, ez - 0.016);
    patch.rotation.y = sign * 0.38;
    head.add(patch);

    const eye = createMesh(eyeGeo, eyeMat, { castShadow: false, receiveShadow: false });
    eye.position.set(ex, headCenterY + 0.005, ez + 0.01);
    eye.rotation.y = sign * 0.4;
    head.add(eye);

    const glint = createMesh(glintGeo, glintMat, { castShadow: false, receiveShadow: false });
    glint.position.set(ex - sign * 0.015, headCenterY + 0.032, ez + 0.032);
    head.add(glint);
  }

  // Golden beak
  const beakGeo = tracker.geo(new THREE.ConeGeometry(0.068, 0.135, 8));
  beakGeo.rotateX(Math.PI / 2);
  beakGeo.scale(1.15, 0.85, 1.0);
  const beak = createMesh(beakGeo, beakMat);
  beak.position.set(0, headCenterY - 0.072, headR + 0.022);
  addOutline(beak, outlineMat, 1.09);
  head.add(beak);

  // Flippers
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

  // Webbed feet resting at local y = 0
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
    parts: { root, body, head, leftArm, rightArm, leftLeg, rightLeg, cloak, tail },
    meta: { sitDropY: 0.08 },
    dispose() {
      tracker.dispose();
    },
  });
}

// --- Keroppi (bright green frog, striped shirt, big white eyes) ---
function buildKeroppi(toonMap) {
  const tracker = createTracker();
  const group = new THREE.Group();
  group.name = 'keroppi';
  const root = new THREE.Group();
  group.add(root);

  const greenMat = makeToonMaterial(tracker, toonMap, '#68C346', {
    emissive: '#1e3c14',
    emissiveIntensity: 0.18,
  });
  const whiteMat = makeToonMaterial(tracker, toonMap, '#FFFFFF', {
    emissive: '#c8d8ee',
    emissiveIntensity: 0.16,
  });
  const darkMat = makeToonMaterial(tracker, toonMap, '#1B1F1B');
  const blushMat = makeToonMaterial(tracker, toonMap, '#F5889E');
  const glintMat = tracker.mat(new THREE.MeshBasicMaterial({ color: '#FFFFFF' }));
  const stripeTex = createStripeTexture(tracker, '#E05252', '#FFFFFF', 6);
  const shirtMat = makeToonMaterial(tracker, toonMap, '#FFFFFF', {
    map: stripeTex,
    emissive: '#382224',
    emissiveIntensity: 0.14,
  });
  const outlineMat = makeOutlineMaterial(tracker, '#214518');

  const bodyGeo = tracker.geo(new THREE.CylinderGeometry(0.20, 0.27, 0.36, 18));
  const body = createMesh(bodyGeo, shirtMat);
  body.position.set(0, 0.45, 0);
  addOutline(body, outlineMat, 1.055);
  root.add(body);

  const hipGeo = tracker.geo(new THREE.SphereGeometry(0.215, 16, 10));
  hipGeo.scale(1.02, 0.56, 0.94);
  const hip = createMesh(hipGeo, greenMat);
  hip.position.set(0, 0.28, 0);
  addOutline(hip, outlineMat, 1.055);
  root.add(hip);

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

  // Two large round white eyes perched high on top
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

  const blushGeo = tracker.geo(new THREE.SphereGeometry(0.064, 12, 8));
  blushGeo.scale(1.12, 0.85, 0.35);
  for (const sign of [-1, 1]) {
    const bx = sign * 0.265;
    const blush = createMesh(blushGeo, blushMat, { castShadow: false, receiveShadow: false });
    blush.position.set(bx, headCenterY - 0.02, ellipsoidZ(bx, -0.02, headRx, headRy, headRz, 0.005));
    blush.rotation.y = sign * 0.6;
    head.add(blush);
  }

  // Wide cheerful V-smile
  const smZLeft = ellipsoidZ(-0.18, 0.0, headRx, headRy, headRz, 0.014);
  const smZMid = ellipsoidZ(0, -0.10, headRx, headRy, headRz, 0.018);
  const smZRight = ellipsoidZ(0.18, 0.0, headRx, headRy, headRz, 0.014);
  head.add(buildMouthArc(tracker, [
    new THREE.Vector3(-0.18, headCenterY, smZLeft),
    new THREE.Vector3(-0.08, headCenterY - 0.058, (smZLeft + smZMid) * 0.5 + 0.03),
    new THREE.Vector3(0, headCenterY - 0.105, smZMid),
  ], 0.013, darkMat));
  head.add(buildMouthArc(tracker, [
    new THREE.Vector3(0, headCenterY - 0.105, smZMid),
    new THREE.Vector3(0.08, headCenterY - 0.058, (smZRight + smZMid) * 0.5 + 0.03),
    new THREE.Vector3(0.18, headCenterY, smZRight),
  ], 0.013, darkMat));

  // Slender green arms & mittens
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

  // Legs + webbed feet resting at y = 0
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
    parts: { root, body, head, leftArm, rightArm, leftLeg, rightLeg, tail },
    meta: { sitDropY: 0.16 },
    dispose() {
      tracker.dispose();
    },
  });
}

// --- Badtz-Maru (black penguin with spiky hair tuft & serious brows) ---
function buildBadtzMaru(toonMap) {
  const tracker = createTracker();
  const group = new THREE.Group();
  group.name = 'badtzMaru';
  const root = new THREE.Group();
  group.add(root);

  // Subtle moonlight rim bounce so black silhouette reads crisply at night
  const blackMat = makeToonMaterial(tracker, toonMap, '#23262E', {
    emissive: '#141a28',
    emissiveIntensity: 0.26,
  });
  const whiteMat = makeToonMaterial(tracker, toonMap, '#F7F8FB', {
    emissive: '#c8d6eb',
    emissiveIntensity: 0.16,
  });
  const yellowMat = makeToonMaterial(tracker, toonMap, '#F7C948', {
    emissive: '#4d3606',
    emissiveIntensity: 0.16,
  });
  const pupilMat = makeToonMaterial(tracker, toonMap, '#12131A');
  const outlineMat = makeOutlineMaterial(tracker, '#0b0d14');

  const bodyGeo = tracker.geo(new THREE.SphereGeometry(1, 20, 14));
  bodyGeo.scale(0.285, 0.285, 0.26);
  const body = createMesh(bodyGeo, blackMat);
  body.position.set(0, 0.36, 0);
  addOutline(body, outlineMat, 1.048);
  root.add(body);

  const bellyGeo = tracker.geo(new THREE.SphereGeometry(1, 16, 12));
  bellyGeo.scale(0.215, 0.22, 0.14);
  const belly = createMesh(bellyGeo, whiteMat, { castShadow: false, receiveShadow: true });
  belly.position.set(0, 0.34, 0.145);
  root.add(belly);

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

  // 4 iconic spiky hair tufts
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

  // Signature serious half-lidded eyes & angled eyebrows
  const scleraGeo = tracker.geo(new THREE.SphereGeometry(0.082, 14, 10));
  scleraGeo.scale(1.08, 0.92, 0.42);
  const pupilGeo = tracker.geo(new THREE.SphereGeometry(0.033, 10, 8));
  pupilGeo.scale(0.95, 1.0, 0.45);
  const lidGeo = tracker.geo(new THREE.BoxGeometry(0.205, 0.095, 0.062));

  for (const sign of [-1, 1]) {
    const ex = sign * 0.125;
    const ez = ellipsoidZ(ex, 0.025, headRx, headRy, headRz, 0.005);

    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(ex, headCenterY + 0.025, ez);
    eyeGroup.rotation.y = sign * 0.26;
    head.add(eyeGroup);

    eyeGroup.add(createMesh(scleraGeo, whiteMat, { castShadow: false, receiveShadow: false }));

    const pupil = createMesh(pupilGeo, pupilMat, { castShadow: false, receiveShadow: false });
    pupil.position.set(-sign * 0.014, -0.008, 0.032);
    eyeGroup.add(pupil);

    const lid = createMesh(lidGeo, blackMat, { castShadow: false, receiveShadow: false });
    lid.position.set(0, 0.048, 0.025);
    lid.rotation.z = sign * 0.20; // bold angled frown brow
    eyeGroup.add(lid);
  }

  const beakGeo = tracker.geo(new THREE.ConeGeometry(0.072, 0.145, 4));
  beakGeo.rotateX(Math.PI / 2);
  beakGeo.rotateZ(Math.PI / 4);
  beakGeo.scale(1.22, 0.68, 1.0);
  const beak = createMesh(beakGeo, yellowMat);
  beak.position.set(0, headCenterY - 0.072, headRz + 0.02);
  addOutline(beak, outlineMat, 1.09);
  head.add(beak);

  // Flipper arms angled with attitude
  const flipperGeo = tracker.geo(new THREE.SphereGeometry(1, 12, 10));
  flipperGeo.scale(0.068, 0.175, 0.095);
  flipperGeo.translate(0, -0.11, 0);

  const leftArm = new THREE.Group();
  leftArm.position.set(0.255, 0.50, 0.01);
  leftArm.rotation.set(0.14, 0, 0.52);
  const lArmMesh = createMesh(flipperGeo, blackMat);
  addOutline(lArmMesh, outlineMat, 1.09);
  leftArm.add(lArmMesh);
  root.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(-0.255, 0.50, 0.01);
  rightArm.rotation.set(0.14, 0, -0.52);
  const rArmMesh = createMesh(flipperGeo, blackMat);
  addOutline(rArmMesh, outlineMat, 1.09);
  rightArm.add(rArmMesh);
  root.add(rightArm);

  const leftStubGeo = tracker.geo(new THREE.CylinderGeometry(0.052, 0.048, 0.09, 10));
  const leftLeg = new THREE.Group();
  leftLeg.position.set(0.115, 0.125, 0.01);
  const lStub = createMesh(leftStubGeo, blackMat);
  lStub.position.y = -0.045;
  leftLeg.add(lStub);
  const lFoot = buildWebbedFoot(tracker, yellowMat, outlineMat, 0.052, 0.145, 0.22);
  lFoot.position.y = -0.125;
  lFoot.rotation.y = 0.14;
  leftLeg.add(lFoot);
  root.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(-0.115, 0.125, 0.01);
  const rStub = createMesh(leftStubGeo, blackMat);
  rStub.position.y = -0.045;
  rightLeg.add(rStub);
  const rFoot = buildWebbedFoot(tracker, yellowMat, outlineMat, 0.052, 0.145, 0.22);
  rFoot.position.y = -0.125;
  rFoot.rotation.y = -0.14;
  rightLeg.add(rFoot);
  root.add(rightLeg);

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
    parts: { root, body, head, leftArm, rightArm, leftLeg, rightLeg, spikes: spikesGroup, tail },
    meta: { sitDropY: 0.08 },
    dispose() {
      tracker.dispose();
    },
  });
}

// --- Hollow Knight (pale cracked-ivory shell mask, sweeping horns, tattered indigo cloak) ---
function buildHollowKnight(toonMap) {
  const tracker = createTracker();
  const group = new THREE.Group();
  group.name = 'hollowKnight';
  const root = new THREE.Group();
  group.add(root);

  const maskTex = createCrackedMaskTexture(tracker);
  const maskMat = makeToonMaterial(tracker, toonMap, '#F0EDE4', {
    map: maskTex,
    emissive: '#c8d4ec',
    emissiveIntensity: 0.22,
  });
  const hornMat = makeToonMaterial(tracker, toonMap, '#F0EDE4', {
    emissive: '#c8d4ec',
    emissiveIntensity: 0.18,
  });
  const voidMat = makeToonMaterial(tracker, toonMap, '#0D0D14');
  const cloakDarkMat = makeToonMaterial(tracker, toonMap, '#25293A', {
    side: THREE.DoubleSide,
    emissive: '#171d2f',
    emissiveIntensity: 0.28,
  });
  const cloakUpperMat = makeToonMaterial(tracker, toonMap, '#363C54', {
    side: THREE.DoubleSide,
    emissive: '#1f2840',
    emissiveIntensity: 0.28,
  });
  const nailMat = makeToonMaterial(tracker, toonMap, '#CFD6DE', {
    emissive: '#424b5c',
    emissiveIntensity: 0.22,
  });
  const hiltMat = makeToonMaterial(tracker, toonMap, '#282C3A');
  const outlineMat = makeOutlineMaterial(tracker, '#090910');

  // Slender void body inside cloak
  const bodyGeo = tracker.geo(new THREE.CylinderGeometry(0.115, 0.145, 0.42, 12));
  const body = createMesh(bodyGeo, voidMat);
  body.position.set(0, 0.44, 0);
  root.add(body);

  // Tattered dark indigo-charcoal cloak with scalloped hem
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

  const cloakFlaps = [];
  const flapGeo = tracker.geo(new THREE.ConeGeometry(0.09, 0.19, 3));
  flapGeo.rotateX(Math.PI);
  flapGeo.scale(1.18, 1.0, 0.28);
  flapGeo.translate(0, -0.085, 0);

  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const flapPivot = new THREE.Group();
    flapPivot.position.set(Math.sin(a) * 0.28, -0.34, Math.cos(a) * 0.28);
    flapPivot.rotation.y = a;
    flapPivot.rotation.x = -0.26;
    const flap = createMesh(flapGeo, i % 3 === 0 ? cloakUpperMat : cloakDarkMat);
    flap.scale.set(1.0, i % 2 === 0 ? 1.16 : 0.78, 1.0);
    flapPivot.add(flap);
    cloak.add(flapPivot);
    cloakFlaps.push(flapPivot);
  }

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2;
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

  // Tiny pale nail blade & hilt peeking on back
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

  // Pale cracked-ivory shell mask head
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

  // Deep void-black hollow oval eye sockets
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

  // Curved sweeping white hollow horns
  const makeHornPoints = (sign) => [
    new THREE.Vector3(sign * 0.155, headCenterY + 0.165, -0.01),
    new THREE.Vector3(sign * 0.245, headCenterY + 0.31, -0.015),
    new THREE.Vector3(sign * 0.235, headCenterY + 0.455, 0.0),
    new THREE.Vector3(sign * 0.145, headCenterY + 0.56, 0.02),
  ];
  const hornRadii = [0.072, 0.056, 0.042, 0.018];

  const leftEar = new THREE.Group();
  const leftHorn = createMesh(buildTaperedHornGeometry(tracker, makeHornPoints(1), hornRadii, 18, 10), hornMat);
  addOutline(leftHorn, outlineMat, 1.07);
  leftEar.add(leftHorn);
  head.add(leftEar);

  const rightEar = new THREE.Group();
  const rightHorn = createMesh(buildTaperedHornGeometry(tracker, makeHornPoints(-1), hornRadii, 18, 10), hornMat);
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

  // Void arms & legs resting at y = 0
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
    meta: { sitDropY: 0.16 },
    dispose() {
      tracker.dispose();
    },
  });
}

// --- Cinnamoroll (extra-long owl-wing ears + pale-cyan/silver sparkle halo) ---
function buildCinnamoroll(toonMap) {
  const tracker = createTracker();
  const group = new THREE.Group();
  group.name = 'cinnamoroll';
  const root = new THREE.Group();
  group.add(root);

  // Subtle snowy moonlit bounce so Cinnamoroll glows softly across the night sky
  const whiteMat = makeToonMaterial(tracker, toonMap, '#FFFFFF', {
    emissive: '#cce5ff',
    emissiveIntensity: 0.26,
  });
  const bodyWhiteMat = makeToonMaterial(tracker, toonMap, '#F4F9FF', {
    emissive: '#c4e0ff',
    emissiveIntensity: 0.24,
  });
  const eyeBlueMat = makeToonMaterial(tracker, toonMap, '#60B5F5', {
    emissive: '#225994',
    emissiveIntensity: 0.22,
  });
  const glintMat = tracker.mat(new THREE.MeshBasicMaterial({ color: '#FFFFFF' }));
  const blushMat = makeToonMaterial(tracker, toonMap, '#F8A9BD');
  const smileMat = makeToonMaterial(tracker, toonMap, '#6C5462');
  const outlineMat = makeOutlineMaterial(tracker, '#6d94c4');

  const bodyGeo = tracker.geo(new THREE.SphereGeometry(1, 20, 14));
  bodyGeo.scale(0.24, 0.21, 0.22);
  const body = createMesh(bodyGeo, bodyWhiteMat);
  body.position.set(0, 0.31, 0);
  addOutline(body, outlineMat, 1.055);
  root.add(body);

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

  // Extra-long plush wing-like floppy ears for owl-like flight!
  const earShape = buildPaddleEarShape(0.86, 0.115, 0.215);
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
  earGeo.translate(0.41, 0, 0);

  const leftEar = new THREE.Group();
  leftEar.position.set(0.30, headCenterY + 0.15, -0.02);
  leftEar.rotation.set(0.18, -0.10, -0.18);
  const leftEarMesh = createMesh(earGeo, whiteMat);
  addOutline(leftEarMesh, outlineMat, 1.055);
  leftEar.add(leftEarMesh);
  head.add(leftEar);

  const rightEarGeo = tracker.geo(earGeo.clone());
  rightEarGeo.rotateY(Math.PI);
  const rightEar = new THREE.Group();
  rightEar.position.set(-0.30, headCenterY + 0.15, -0.02);
  rightEar.rotation.set(0.18, 0.10, 0.18);
  const rightEarMesh = createMesh(rightEarGeo, whiteMat);
  addOutline(rightEarMesh, outlineMat, 1.055);
  rightEar.add(rightEarMesh);
  head.add(rightEar);

  // Sky-blue oval eyes + sparkles
  const eyeGeo = tracker.geo(new THREE.SphereGeometry(0.056, 14, 10));
  eyeGeo.scale(1.1, 0.92, 0.42);
  const glintGeo = tracker.geo(new THREE.SphereGeometry(0.018, 8, 8));
  for (const sign of [-1, 1]) {
    const ex = sign * 0.21;
    const ez = ellipsoidZ(ex, -0.005, headRx, headRy, headRz, 0.006);
    const eye = createMesh(eyeGeo, eyeBlueMat, { castShadow: false, receiveShadow: false });
    eye.position.set(ex, headCenterY - 0.005, ez);
    eye.rotation.y = sign * 0.34;
    head.add(eye);

    const glint = createMesh(glintGeo, glintMat, { castShadow: false, receiveShadow: false });
    glint.position.set(ex - sign * 0.016, headCenterY + 0.013, ez + 0.022);
    head.add(glint);
  }

  // Rosy pink blush ovals
  const blushGeo = tracker.geo(new THREE.SphereGeometry(0.058, 12, 8));
  blushGeo.scale(1.28, 0.70, 0.3);
  for (const sign of [-1, 1]) {
    const bx = sign * 0.275;
    const blush = createMesh(blushGeo, blushMat, { castShadow: false, receiveShadow: false });
    blush.position.set(bx, headCenterY - 0.09, ellipsoidZ(bx, -0.09, headRx, headRy, headRz, 0.004));
    blush.rotation.y = sign * 0.56;
    head.add(blush);
  }

  // Tiny puppy smile
  const smZ0 = ellipsoidZ(0, -0.06, headRx, headRy, headRz, 0.012);
  const smZ1 = ellipsoidZ(0.03, -0.095, headRx, headRy, headRz, 0.014);
  const smZ2 = ellipsoidZ(0.062, -0.068, headRx, headRy, headRz, 0.012);
  head.add(buildMouthArc(tracker, [
    new THREE.Vector3(0, headCenterY - 0.055, smZ0),
    new THREE.Vector3(0.03, headCenterY - 0.095, smZ1),
    new THREE.Vector3(0.062, headCenterY - 0.068, smZ2),
  ], 0.01, smileMat));
  head.add(buildMouthArc(tracker, [
    new THREE.Vector3(0, headCenterY - 0.055, smZ0),
    new THREE.Vector3(-0.03, headCenterY - 0.095, smZ1),
    new THREE.Vector3(-0.062, headCenterY - 0.068, smZ2),
  ], 0.01, smileMat));

  // Stubby cute arms & legs resting at y = 0
  const armGeo = tracker.geo(new THREE.CapsuleGeometry(0.07, 0.10, 6, 10));
  armGeo.translate(0, -0.06, 0);

  const leftArm = new THREE.Group();
  leftArm.position.set(0.20, 0.41, 0.05);
  leftArm.rotation.set(0.15, 0, 0.72);
  const lArmMesh = createMesh(armGeo, bodyWhiteMat);
  addOutline(lArmMesh, outlineMat, 1.09);
  leftArm.add(lArmMesh);
  root.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(-0.20, 0.41, 0.05);
  rightArm.rotation.set(0.15, 0, -0.72);
  const rArmMesh = createMesh(armGeo, bodyWhiteMat);
  addOutline(rArmMesh, outlineMat, 1.09);
  rightArm.add(rArmMesh);
  root.add(rightArm);

  const legGeo = tracker.geo(new THREE.CapsuleGeometry(0.076, 0.06, 6, 10));
  legGeo.translate(0, -0.039, 0.02);

  const leftLeg = new THREE.Group();
  leftLeg.position.set(0.115, 0.145, 0.01);
  const lLegMesh = createMesh(legGeo, bodyWhiteMat);
  addOutline(lLegMesh, outlineMat, 1.09);
  leftLeg.add(lLegMesh);
  root.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(-0.115, 0.145, 0.01);
  const rLegMesh = createMesh(legGeo, bodyWhiteMat);
  addOutline(rLegMesh, outlineMat, 1.09);
  rightLeg.add(rLegMesh);
  root.add(rightLeg);

  // Curled spiral cinnamon-roll tail
  const tail = new THREE.Group();
  tail.position.set(0, 0.27, -0.205);
  const spiralPts = [];
  for (let i = 0; i <= 26; i++) {
    const f = i / 26;
    const angle = f * Math.PI * 3.15;
    const rad = 0.018 + f * 0.105;
    spiralPts.push(new THREE.Vector3(Math.cos(angle) * rad, Math.sin(angle) * rad + 0.05, -0.075 - f * 0.025));
  }
  const tailGeo = tracker.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spiralPts), 28, 0.044, 8, false));
  const tailMesh = createMesh(tailGeo, whiteMat);
  addOutline(tailMesh, outlineMat, 1.12);
  tail.add(tailMesh);
  root.add(tail);

  // Subtle soft pale-cyan/silver owl-flight sparkle halo behind Cinnamoroll
  const haloGroup = new THREE.Group();
  haloGroup.name = 'owlFlightHalo';
  haloGroup.position.set(0, 0.56, -0.22);
  root.add(haloGroup);

  const haloTex = createHaloGlowTexture(tracker);
  const haloSpriteMat = tracker.mat(
    new THREE.SpriteMaterial({
      map: haloTex,
      color: '#d8f1ff',
      transparent: true,
      opacity: 0.52,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const haloSprite = new THREE.Sprite(haloSpriteMat);
  haloSprite.scale.set(1.75, 1.35, 1);
  haloGroup.add(haloSprite);

  const sparkleRingMat = tracker.mat(
    new THREE.MeshBasicMaterial({
      color: '#c9ecff',
      transparent: true,
      opacity: 0.32,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const sparkleRingGeo = tracker.geo(new THREE.TorusGeometry(0.68, 0.014, 6, 32));
  const sparkleRing = createMesh(sparkleRingGeo, sparkleRingMat, { castShadow: false, receiveShadow: false });
  sparkleRing.scale.set(1.22, 0.88, 1);
  haloGroup.add(sparkleRing);

  const sparkleGeo = tracker.geo(new THREE.OctahedronGeometry(0.048, 0));
  const sparkles = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const sMat = tracker.mat(
      new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? '#eefaff' : '#a8dcff',
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const star = createMesh(sparkleGeo, sMat, { castShadow: false, receiveShadow: false });
    const rx = 0.78 + (i % 2) * 0.16;
    const ry = 0.54 + ((i + 1) % 2) * 0.12;
    star.position.set(Math.cos(a) * rx, Math.sin(a) * ry, -0.05 - (i % 3) * 0.08);
    haloGroup.add(star);
    sparkles.push(star);
  }

  haloGroup.userData.halo = {
    sprite: haloSprite,
    spriteMat: haloSpriteMat,
    ring: sparkleRing,
    ringMat: sparkleRingMat,
    sparkles,
  };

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
      halo: haloGroup,
    },
    meta: { sitDropY: 0.08 },
    dispose() {
      tracker.dispose();
    },
  });
}

// ---------------------------------------------------------------------------
// Public API: createHogwartsCast(toonMap)
// ---------------------------------------------------------------------------

/**
 * Creates the full SMORS CAFE Black Lake crossing cast.
 *
 * @param {THREE.Texture|null} toonMap - Optional gradient map for MeshToonMaterial.
 * @returns {{ pompompurin, piplup, keroppi, badtzMaru, hollowKnight, cinnamoroll, dispose }}
 */
export function createHogwartsCast(toonMap = null) {
  const pompompurin = buildPompompurin(toonMap);
  const piplup = buildPiplup(toonMap);
  const keroppi = buildKeroppi(toonMap);
  const badtzMaru = buildBadtzMaru(toonMap);
  const hollowKnight = buildHollowKnight(toonMap);
  const cinnamoroll = buildCinnamoroll(toonMap);

  const all = [pompompurin, piplup, keroppi, badtzMaru, hollowKnight, cinnamoroll];

  return {
    pompompurin,
    piplup,
    keroppi,
    badtzMaru,
    hollowKnight,
    cinnamoroll,
    dispose() {
      for (const rig of all) rig.dispose();
    },
  };
}

// ---------------------------------------------------------------------------
// Public API: animateHogwartsCharacter(rig, mode, t)
// ---------------------------------------------------------------------------

function applyLanternFlickerAndPendulum(rig, t) {
  const anchor = rig.lanternAnchor;
  if (!anchor) return;
  resetToRest(anchor);

  const rightArm = rig.parts && rig.parts.rightArm;
  const root = rig.parts && rig.parts.root;
  const armDeltaX =
    rightArm && rightArm.userData.restRot
      ? rightArm.rotation.x - rightArm.userData.restRot.x
      : 0;
  const armDeltaZ =
    rightArm && rightArm.userData.restRot
      ? rightArm.rotation.z - rightArm.userData.restRot.z
      : 0;
  const rootDeltaX =
    root && root.userData.restRot ? root.rotation.x - root.userData.restRot.x : 0;
  const rootDeltaZ =
    root && root.userData.restRot ? root.rotation.z - root.userData.restRot.z : 0;

  // Counter-rotate cleanly so held lantern always hangs naturally under gravity
  anchor.rotation.x += -(armDeltaX + rootDeltaX) + Math.sin(t * 2.1 - 0.5) * 0.085;
  anchor.rotation.z += -(armDeltaZ + rootDeltaZ) + Math.cos(t * 1.75) * 0.075;

  const ld = anchor.userData.lantern;
  if (ld) {
    const flicker = 1.0 + Math.sin(t * 7.8) * 0.07 + Math.sin(t * 13.7) * 0.035;
    if (ld.light) ld.light.intensity = ld.baseIntensity * flicker;
    if (ld.glowSprite) {
      ld.glowSprite.scale.setScalar(ld.baseGlowScale * (0.95 + flicker * 0.07));
      ld.glowMat.opacity = Math.min(1, ld.baseGlowOpacity * flicker);
    }
  }
}

function pulseSparkleHalo(halo, t, activeFly = false) {
  if (!halo || !halo.userData.halo) return;
  const { sprite, spriteMat, ring, ringMat, sparkles } = halo.userData.halo;
  const pulse = Math.sin(t * 3.2);
  const baseOpacity = activeFly ? 0.62 : 0.34;
  spriteMat.opacity = baseOpacity + pulse * 0.12;
  sprite.scale.set(1.75 + pulse * 0.14, 1.35 + pulse * 0.1, 1);

  ringMat.opacity = (activeFly ? 0.38 : 0.18) + pulse * 0.08;
  ring.rotation.z = t * (activeFly ? 0.55 : 0.22);

  for (let i = 0; i < sparkles.length; i++) {
    const star = sparkles[i];
    const twinkle = 0.5 + 0.5 * Math.sin(t * 5.2 + i * 1.15);
    star.material.opacity = (activeFly ? 0.45 : 0.22) + twinkle * (activeFly ? 0.5 : 0.3);
    star.scale.setScalar(0.65 + twinkle * 0.72);
    star.rotation.z = t * 1.4 + i;
    star.rotation.y = t * 1.1 - i;
  }
}

/**
 * Animates a Hogwarts cast character rig created by createHogwartsCast().
 *
 * @param {Object} rig - Character rig `{ name, group, parts, lanternAnchor?, meta }`.
 * @param {'idle'|'row'|'fly'|'lantern'} [mode='idle'] - Animation mode (unknown falls back to 'idle').
 * @param {number} [t=0] - Elapsed time in seconds.
 */
export function animateHogwartsCharacter(rig, mode = 'idle', t = 0) {
  if (!rig || !rig.parts) return;
  const { name, parts, meta = {} } = rig;
  const {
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
    cloak,
    cloakFlaps,
    nail,
    scarfTail,
    halo,
  } = parts;

  // Reset all transforms cleanly so switching modes never drifts
  resetToRest(root);
  resetToRest(body);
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
  resetToRest(scarfTail);
  resetToRest(halo);
  if (cloakFlaps) {
    for (let i = 0; i < cloakFlaps.length; i++) resetToRest(cloakFlaps[i]);
  }
  if (rig.lanternAnchor) resetToRest(rig.lanternAnchor);

  const safeMode =
    mode === 'lantern' || mode === 'row' || mode === 'fly' || mode === 'idle'
      ? mode
      : 'idle';

  if (safeMode === 'lantern') {
    const breath = Math.sin(t * 2.0);
    if (root) {
      root.scale.y += breath * 0.022;
      root.scale.x -= breath * 0.011;
      root.scale.z -= breath * 0.011;
    }
    // Slight wondrous gaze toward the distant castle ahead
    if (head) {
      head.rotation.y += Math.sin(t * 0.72) * 0.12;
      head.rotation.x -= 0.055 + Math.sin(t * 1.15) * 0.025;
      head.rotation.z += Math.sin(t * 0.9) * 0.032;
    }

    const armSwingX = Math.sin(t * 1.8) * 0.05;
    const armSwingZ = Math.cos(t * 1.4) * 0.035;
    if (rightArm) {
      rightArm.rotation.x += armSwingX;
      rightArm.rotation.z += armSwingZ;
    }
    if (leftArm) {
      leftArm.rotation.z += Math.sin(t * 1.7) * 0.04;
    }
    if (leftEar) leftEar.rotation.z += Math.sin(t * 2.0 - 0.3) * 0.07;
    if (rightEar) rightEar.rotation.z -= Math.sin(t * 2.0 - 0.3) * 0.07;
    if (tail) tail.rotation.y += Math.sin(t * 2.8) * 0.24;
    if (scarfTail) scarfTail.rotation.x += Math.sin(t * 2.9) * 0.14 - 0.08;

    applyLanternFlickerAndPendulum(rig, t);
    pulseSparkleHalo(halo, t, false);
  } else if (safeMode === 'row') {
    // Rhythmic stroke synced directly with animateRowboat() (Math.sin(t * 2.1))
    const phase = t * 2.1;
    const s = Math.sin(phase);
    const c = Math.cos(phase);
    const sitDrop = meta.sitDropY || 0.1;

    if (root) {
      root.position.y -= sitDrop;
      root.rotation.x += -0.16 + s * 0.22;
      root.scale.y += Math.max(0, -s) * 0.018;
    }

    // Seated legs angled forward comfortably on the boat bench
    if (leftLeg) {
      leftLeg.rotation.x = -1.28;
      leftLeg.rotation.z = 0.09;
    }
    if (rightLeg) {
      rightLeg.rotation.x = -1.28;
      rightLeg.rotation.z = -0.09;
    }

    // Arms/flippers reach forward & pull smoothly in sync with oars
    const reachX = -0.92 + s * 0.48;
    if (leftArm) {
      leftArm.rotation.x = reachX;
      leftArm.rotation.z = 0.32 + c * 0.08;
    }
    if (rightArm) {
      rightArm.rotation.x = reachX;
      rightArm.rotation.z = -0.32 - c * 0.08;
    }

    if (head) {
      head.rotation.x -= -0.08 + s * 0.12;
      head.rotation.y += Math.sin(phase * 0.5) * 0.05;
    }

    if (leftEar) leftEar.rotation.z += Math.sin(phase - 0.5) * 0.12;
    if (rightEar) rightEar.rotation.z -= Math.sin(phase - 0.5) * 0.12;
    if (tail) tail.rotation.y += s * 0.18;
    if (scarfTail) scarfTail.rotation.x += -0.14 - s * 0.16;
    if (cloak) cloak.rotation.x += 0.1 + s * 0.06;
    if (cloakFlaps) {
      for (let i = 0; i < cloakFlaps.length; i++) {
        cloakFlaps[i].rotation.x -= 0.18 + Math.sin(phase + i * 0.7) * 0.1;
      }
    }

    applyLanternFlickerAndPendulum(rig, t);
    pulseSparkleHalo(halo, t, false);
  } else if (safeMode === 'fly') {
    // Owl-like soaring! Smooth wing-ear flap at sin(t * 4.4)
    const flap = Math.sin(t * 4.4);
    const lag = Math.sin(t * 4.4 - 0.6);
    const bob = Math.sin(t * 2.2);
    const bank = Math.sin(t * 1.35);

    if (root) {
      root.position.y += 0.14 + bob * 0.11;
      root.rotation.x += 0.20 + Math.cos(t * 2.2) * 0.055;
      root.rotation.z += bank * 0.095;
    }

    const flapAmp = name === 'cinnamoroll' ? 0.62 : 0.22;
    if (leftEar) {
      leftEar.rotation.z += flap * flapAmp;
      leftEar.rotation.x += lag * 0.16;
    }
    if (rightEar) {
      rightEar.rotation.z -= flap * flapAmp;
      rightEar.rotation.x += lag * 0.16;
    }

    if (head) {
      head.rotation.x -= 0.12 + bob * 0.03;
      head.rotation.y += bank * 0.08;
    }

    if (leftArm) leftArm.rotation.z += 0.22 + flap * 0.14;
    if (rightArm) rightArm.rotation.z -= 0.22 + flap * 0.14;
    if (leftLeg) leftLeg.rotation.x += 0.28 + Math.sin(t * 3.1) * 0.09;
    if (rightLeg) rightLeg.rotation.x += 0.28 - Math.sin(t * 3.1) * 0.09;
    if (tail) {
      tail.rotation.z += Math.sin(t * 4.4) * 0.22;
      tail.rotation.y += Math.sin(t * 3.0) * 0.16;
    }
    if (scarfTail) scarfTail.rotation.x -= 0.32 + Math.sin(t * 5.6) * 0.18;
    if (cloakFlaps) {
      for (let i = 0; i < cloakFlaps.length; i++) {
        cloakFlaps[i].rotation.x -= 0.24 + Math.sin(t * 4.2 + i * 0.7) * 0.15;
      }
    }

    applyLanternFlickerAndPendulum(rig, t);
    pulseSparkleHalo(halo, t, true);
  } else {
    // 'idle' mode (graceful fallback for unknown modes too)
    if (name === 'hollowKnight') {
      const breath = Math.sin(t * 1.65);
      if (root) root.scale.y += breath * 0.015;
      if (head) head.rotation.z += Math.sin(t * 0.8) * 0.024;
      if (cloak) cloak.rotation.z += Math.sin(t * 1.3) * 0.02;
      if (cloakFlaps) {
        for (let i = 0; i < cloakFlaps.length; i++) {
          const breeze = Math.sin(t * 2.5 + i * 0.65) * 0.13 + Math.sin(t * 1.1 + i * 1.1) * 0.05;
          cloakFlaps[i].rotation.x -= 0.06 + breeze;
        }
      }
    } else if (name === 'badtzMaru') {
      const breath = Math.sin(t * 1.45);
      if (root) root.scale.y += breath * 0.014;
      if (head) {
        head.rotation.y += Math.sin(t * 0.7) * 0.08;
        head.rotation.x -= 0.028;
      }
      if (tail) tail.rotation.y += Math.sin(t * 1.4) * 0.06;
    } else {
      const breath = Math.sin(t * 2.1);
      if (root) {
        root.scale.y += breath * 0.022;
        root.scale.x -= breath * 0.011;
        root.scale.z -= breath * 0.011;
      }
      if (head) {
        head.rotation.z += Math.sin(t * 1.1) * 0.036;
        head.rotation.y += Math.sin(t * 0.68) * 0.06;
        head.rotation.x += Math.sin(t * 1.6) * 0.02;
      }
      if (leftEar) leftEar.rotation.z += Math.sin(t * 2.1 - 0.3) * 0.065;
      if (rightEar) rightEar.rotation.z -= Math.sin(t * 2.1 - 0.3) * 0.065;
      if (tail) tail.rotation.y += Math.sin(t * 2.8) * 0.22;
      if (scarfTail) scarfTail.rotation.x += Math.sin(t * 2.4) * 0.10 - 0.04;
      if (cloak) cloak.rotation.x += Math.sin(t * 1.9) * 0.03;
    }

    applyLanternFlickerAndPendulum(rig, t);
    pulseSparkleHalo(halo, t, false);
  }
}

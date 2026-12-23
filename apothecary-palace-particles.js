import * as THREE from 'three';

// ============================================================================
// SMORS CAFE — Inner Palace Sunset Stroll (Los Diarios de la Boticaria)
// Palace Architecture, Courtyard Lotus Pond & Falling Blossom Particles
// ES Module for Three.js 0.160.0
//
// Shared World Coordinates:
//   y = 0                   : Courtyard stone terrace
//   x ∈ [-18, +18], z ∈ [-5.6, -2.0] : Covered crimson colonnade corridor
//                             dark lacquered timber floor at y = 0.14
//                             curved jade-emerald tiled roof y = 4.6..6.8
//   Columns (14)            : z = -2.1, -5.5; x = [-13.5,-9,-4.5,0,4.5,9,13.5]
//                             radius = 0.28, height = 4.6
//   Front eave lanterns (6) : z = -1.95, y = 3.85; x = [-11.25,-6.75,-2.25,2.25,6.75,11.25]
//   Hollow Knight alcove    : (-7.6, 0.14, -4.55) under moody lantern (-7.6, 2.75, -4.4)
//   Planters                : z = -2.4 and z = -5.0 (walking lane z ∈ [-3.9, -2.9] clear)
//   Lotus pond              : x ∈ [-10, +11], z ∈ [-1.2, +9.5], water y = -0.18
//   Dry viewing pad         : Keroppi (4.15, 0.08, 1.55) & Piplup (5.35, 0.08, 1.95)
//   Arched vermilion bridge : centered at (9.2, 0, 3.5)
//   Layered palace rooftops : z = -14..-46, x ∈ [-36, +36], heights y = 9..29
//   Glowing sunset disc     : (12, 18, -110)
// ============================================================================

const SUNSET_POS = new THREE.Vector3(12, 18, -110);
const SUNSET_DIR = SUNSET_POS.clone().normalize();
const ALCOVE_LANTERN_POS = new THREE.Vector3(-7.6, 2.75, -4.4);
const COLUMN_XS = [-13.5, -9.0, -4.5, 0.0, 4.5, 9.0, 13.5];
const FRONT_LANTERN_XS = [-11.25, -6.75, -2.25, 2.25, 6.75, 11.25];

const POND_MIN_X = -10.0;
const POND_MAX_X = 11.0;
const POND_MIN_Z = -1.2;
const POND_MAX_Z = 9.5;
const POND_WATER_Y = -0.18;
const POND_BED_Y = -0.88;
const CORRIDOR_FLOOR_Y = 0.14;

const PETAL_COUNT = 420;
const KOI_COUNT = 6;
const LILY_PAD_COUNT = 18;

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

function createRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ============================================================================
// Export 1: Crisp 4-band anime cel-shading gradient map
// ============================================================================
export function createToonGradientMap() {
  const bands = [76, 138, 200, 255];
  const data = new Uint8Array(bands.length * 4);
  for (let i = 0; i < bands.length; i++) {
    const v = bands[i];
    data[i * 4 + 0] = v;
    data[i * 4 + 1] = v;
    data[i * 4 + 2] = v;
    data[i * 4 + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, bands.length, 1, THREE.RGBAFormat);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// Canvas Texture Helpers
// ============================================================================
function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d') };
}

function finalizeTexture(
  canvas,
  { srgb = true, wrap = THREE.ClampToEdgeWrapping, repeatX = 1, repeatY = 1 } = {}
) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = wrap;
  tex.wrapT = wrap;
  if (repeatX !== 1 || repeatY !== 1) tex.repeat.set(repeatX, repeatY);
  if (srgb && 'SRGBColorSpace' in THREE) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

function createRadialGlowTexture(stops, size = 256) {
  const { canvas, ctx } = makeCanvas(size, size);
  const c = size * 0.5;
  const g = ctx.createRadialGradient(c, c, 0, c, c, c);
  for (let i = 0; i < stops.length; i++) {
    g.addColorStop(stops[i][0], stops[i][1]);
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return finalizeTexture(canvas, { srgb: true });
}

function createLacqueredWoodTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#331618';
  ctx.fillRect(0, 0, 512, 512);

  const rng = createRng(1041);
  const plankCount = 12;
  const plankH = 512 / plankCount;
  for (let i = 0; i < plankCount; i++) {
    const y = i * plankH;
    const tone = 0.85 + rng() * 0.3;
    const r = Math.min(255, Math.round(62 * tone));
    const g = Math.min(255, Math.round(25 * tone));
    const b = Math.min(255, Math.round(24 * tone));
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(0, y + 1, 512, plankH - 2);

    // Subtle lacquer grain streaks
    ctx.fillStyle = 'rgba(135, 62, 42, 0.14)';
    for (let s = 0; s < 14; s++) {
      const sy = y + 3 + rng() * (plankH - 6);
      const sw = 40 + rng() * 190;
      const sx = rng() * 512;
      ctx.fillRect(sx, sy, sw, 1.5);
    }

    // Warm specular sheen line
    ctx.fillStyle = 'rgba(218, 128, 86, 0.08)';
    ctx.fillRect(0, y + 3, 512, 2);

    // Plank seam
    ctx.fillStyle = '#190a0c';
    ctx.fillRect(0, y, 512, 2);

    // Staggered cross join
    const joinX = Math.floor(((i * 173 + 90) % 440) + 36);
    ctx.fillRect(joinX, y, 2, plankH);
    // Tiny brass peg hints
    ctx.fillStyle = 'rgba(196, 146, 78, 0.35)';
    ctx.fillRect(joinX - 6, y + 9, 2, 2);
    ctx.fillRect(joinX - 6, y + plankH - 11, 2, 2);
    ctx.fillRect(joinX + 6, y + 9, 2, 2);
    ctx.fillRect(joinX + 6, y + plankH - 11, 2, 2);
  }
  return finalizeTexture(canvas, { wrap: THREE.RepeatWrapping, repeatX: 6, repeatY: 1.5 });
}

function createStoneTerraceTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#6c5a5c';
  ctx.fillRect(0, 0, 512, 512);

  const rng = createRng(2027);
  const rows = 8;
  const cols = 4;
  const rh = 512 / rows;
  const cw = 512 / cols;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * cw + offset;
      const y = r * rh;
      const shade = 0.88 + rng() * 0.24;
      const cr = Math.min(255, Math.round(136 * shade));
      const cg = Math.min(255, Math.round(115 * shade));
      const cb = Math.min(255, Math.round(116 * shade));
      ctx.fillStyle = `rgb(${cr},${cg},${cb})`;
      ctx.fillRect(x + 2, y + 2, cw - 4, rh - 4);

      // Warm beveled top highlight
      ctx.fillStyle = 'rgba(255, 206, 174, 0.14)';
      ctx.fillRect(x + 3, y + 3, cw - 6, 3);
      ctx.fillRect(x + 3, y + 3, 3, rh - 6);

      // Soft bottom shadow
      ctx.fillStyle = 'rgba(42, 26, 36, 0.20)';
      ctx.fillRect(x + 3, y + rh - 5, cw - 6, 3);

      // Occasional stone fleck / subtle moss near corner
      for (let f = 0; f < 5; f++) {
        ctx.fillStyle = rng() > 0.35 ? 'rgba(65, 48, 54, 0.15)' : 'rgba(232, 185, 160, 0.10)';
        ctx.fillRect(x + 6 + rng() * (cw - 14), y + 6 + rng() * (rh - 14), 4 + rng() * 8, 2 + rng() * 4);
      }
    }
  }
  return finalizeTexture(canvas, { wrap: THREE.RepeatWrapping, repeatX: 7, repeatY: 5 });
}

function createJadeTileTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  const bg = ctx.createLinearGradient(0, 0, 0, 512);
  bg.addColorStop(0, '#1c4440');
  bg.addColorStop(0.5, '#255852');
  bg.addColorStop(1, '#2f6b62');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);

  const cols = 16;
  const rows = 10;
  const cw = 512 / cols;
  const rh = 512 / rows;

  // Vertical bamboo-style glazed barrel tile ribs
  for (let c = 0; c < cols; c++) {
    const x = c * cw;
    const g = ctx.createLinearGradient(x, 0, x + cw, 0);
    g.addColorStop(0, 'rgba(12, 28, 28, 0.55)');
    g.addColorStop(0.22, 'rgba(66, 134, 122, 0.38)');
    g.addColorStop(0.5, 'rgba(116, 178, 158, 0.35)');
    g.addColorStop(0.78, 'rgba(42, 98, 90, 0.25)');
    g.addColorStop(1, 'rgba(10, 22, 24, 0.62)');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, cw, 512);
  }

  // Horizontal overlapping tile lips
  for (let r = 0; r < rows; r++) {
    const y = r * rh;
    ctx.fillStyle = 'rgba(10, 26, 26, 0.52)';
    ctx.fillRect(0, y, 512, 4);
    ctx.fillStyle = 'rgba(168, 212, 186, 0.16)';
    ctx.fillRect(0, y + 4, 512, 2);

    // Subtle semicircular scalloped shadow on each barrel end
    for (let c = 0; c < cols; c++) {
      const cx = (c + 0.5) * cw;
      ctx.beginPath();
      ctx.arc(cx, y + rh - 2, cw * 0.42, 0, Math.PI, false);
      ctx.fillStyle = 'rgba(10, 24, 24, 0.32)';
      ctx.fill();
    }
  }

  return finalizeTexture(canvas, { wrap: THREE.RepeatWrapping, repeatX: 7, repeatY: 1.5 });
}

function createShojiLatticeTexture(dim = false) {
  const { canvas, ctx } = makeCanvas(512, 512);

  // Warm backlit paper base
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  if (dim) {
    g.addColorStop(0, '#5a3228');
    g.addColorStop(0.55, '#8c4b2e');
    g.addColorStop(1, '#582c24');
  } else {
    g.addColorStop(0, '#d88246');
    g.addColorStop(0.45, '#f6b86e');
    g.addColorStop(0.85, '#ffe09b');
    g.addColorStop(1, '#c9723c');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  // Soft candle-paper bloom spots
  const bloom = ctx.createRadialGradient(256, 300, 12, 256, 300, 240);
  bloom.addColorStop(0, dim ? 'rgba(255, 160, 80, 0.25)' : 'rgba(255, 242, 198, 0.55)');
  bloom.addColorStop(1, 'rgba(255, 150, 70, 0)');
  ctx.fillStyle = bloom;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle washi fiber mottling
  const rng = createRng(dim ? 771 : 332);
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255, 244, 214, 0.08)' : 'rgba(130, 56, 30, 0.06)';
    ctx.fillRect(rng() * 512, rng() * 512, 16 + rng() * 44, 2 + rng() * 3);
  }

  // Lower solid carved wainscot panel
  ctx.fillStyle = dim ? '#351415' : '#5e1d1c';
  ctx.fillRect(0, 392, 512, 120);
  ctx.strokeStyle = '#d4a04a';
  ctx.lineWidth = 4;
  ctx.strokeRect(22, 412, 216, 80);
  ctx.strokeRect(274, 412, 216, 80);

  // Outer frame
  ctx.strokeStyle = '#3b1514';
  ctx.lineWidth = 22;
  ctx.strokeRect(0, 0, 512, 512);

  // Vertical mullions & delicate diamond kumiko fretwork
  ctx.strokeStyle = dim ? '#3e1a18' : '#541e1b';
  ctx.lineWidth = 8;
  const vDivs = 4;
  for (let i = 1; i < vDivs; i++) {
    const x = (512 / vDivs) * i;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 396);
    ctx.stroke();
  }
  const hDivs = 6;
  ctx.lineWidth = 6;
  for (let i = 1; i < hDivs; i++) {
    const y = (392 / hDivs) * i;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Ornate central diamond lattice band
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = dim ? '#4d201c' : '#6a2620';
  for (let i = 0; i < 4; i++) {
    const cx = i * 128 + 64;
    const cy = 196;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 108);
    ctx.lineTo(cx + 58, cy);
    ctx.lineTo(cx, cy + 108);
    ctx.lineTo(cx - 58, cy);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Golden corner accents
  ctx.fillStyle = dim ? '#9e7436' : '#e0af50';
  ctx.fillRect(10, 386, 492, 6);
  ctx.fillRect(10, 10, 492, 5);

  return finalizeTexture(canvas, { srgb: true });
}

function createLanternSilkTexture(moody = false) {
  const { canvas, ctx } = makeCanvas(256, 256);
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  if (moody) {
    g.addColorStop(0, '#a8221e');
    g.addColorStop(0.25, '#e86624');
    g.addColorStop(0.55, '#ffd068');
    g.addColorStop(0.82, '#e25620');
    g.addColorStop(1, '#981c1a');
  } else {
    g.addColorStop(0, '#b81f22');
    g.addColorStop(0.22, '#e24426');
    g.addColorStop(0.52, '#ffbc5a');
    g.addColorStop(0.82, '#df3e24');
    g.addColorStop(1, '#9e1b1d');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);

  // Horizontal silk ribs
  ctx.strokeStyle = 'rgba(92, 18, 16, 0.35)';
  ctx.lineWidth = 3;
  for (let y = 24; y < 256; y += 26) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  // Vertical bamboo frame shadows
  ctx.strokeStyle = 'rgba(110, 22, 18, 0.28)';
  ctx.lineWidth = 4;
  for (let x = 0; x < 256; x += 42.66) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }

  // Delicate painted gold blossom motifs
  ctx.fillStyle = 'rgba(255, 226, 138, 0.62)';
  for (let i = 0; i < 6; i++) {
    const cx = i * 42.66 + 21;
    const cy = 128 + (i % 2 === 0 ? -10 : 12);
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * 8, cy + Math.sin(a) * 8, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(166, 36, 24, 0.65)';
    ctx.beginPath();
    ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 226, 138, 0.62)';
  }

  return finalizeTexture(canvas, { wrap: THREE.RepeatWrapping });
}

function createCeladonTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#9fc2b2');
  g.addColorStop(0.35, '#7ea898');
  g.addColorStop(0.85, '#5d8476');
  g.addColorStop(1, '#446359');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle crackle glaze lines
  const rng = createRng(991);
  ctx.strokeStyle = 'rgba(230, 246, 236, 0.18)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 28; i++) {
    ctx.beginPath();
    let x = rng() * 256;
    let y = rng() * 256;
    ctx.moveTo(x, y);
    for (let s = 0; s < 4; s++) {
      x += (rng() - 0.5) * 65;
      y += (rng() - 0.5) * 65;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Painted dark-jade floral band
  ctx.strokeStyle = 'rgba(42, 74, 68, 0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 56);
  ctx.lineTo(256, 56);
  ctx.moveTo(0, 88);
  ctx.lineTo(256, 88);
  ctx.stroke();

  return finalizeTexture(canvas, { wrap: THREE.RepeatWrapping });
}

function createLilyPadTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#3b744c';
  ctx.fillRect(0, 0, 256, 256);

  const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 128);
  g.addColorStop(0, '#6aa664');
  g.addColorStop(0.55, '#3e7b4f');
  g.addColorStop(0.9, '#2b583d');
  g.addColorStop(1, '#583d46');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(170, 214, 148, 0.32)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(128, 128);
    ctx.lineTo(128 + Math.cos(a) * 124, 128 + Math.sin(a) * 124);
    ctx.stroke();
  }
  return finalizeTexture(canvas, { srgb: true });
}

// ============================================================================
// Parametric Curved Imperial Roof Geometry Builder
// Builds a graceful concave hip-gable tile roof with upturned wing eaves
// ============================================================================
function createCurvedRoofGeometry(width, depth, ridgeHeight, { flare = 0.42, hipFactor = 0.0, segX = 20, segZ = 12 } = {}) {
  const positions = [];
  const uvs = [];
  const indices = [];

  const halfW = width * 0.5;
  const halfD = depth * 0.5;

  function evalRoof(u, v) {
    // u in [-1, 1] along X, v in [-1, 1] along Z (0 is ridge)
    const av = Math.abs(v);
    const au = Math.abs(u);
    const x = u * halfW;
    const z = v * halfD;

    // Classic concave Tang/Song roof profile: steep near ridge, sweeping flat toward eaves
    const slope = Math.pow(Math.max(0, 1 - av), 1.62);
    // Optional hip drop toward ends
    const hipDrop = hipFactor > 0 ? Math.pow(Math.max(0, au - (1 - hipFactor)) / Math.max(0.001, hipFactor), 1.55) * 0.45 * (1 - av * 0.7) : 0;
    // Graceful upturned corner wings at outer X & outer Z
    const cornerLift = Math.pow(au, 2.35) * Math.pow(av, 1.55) * flare;
    const gableLift = Math.pow(au, 3.0) * (1 - av) * flare * 0.42;

    const y = ridgeHeight * (slope - hipDrop) + cornerLift + gableLift;
    return [x, y, z];
  }

  // Top surface
  for (let iz = 0; iz <= segZ; iz++) {
    const v = (iz / segZ) * 2 - 1;
    for (let ix = 0; ix <= segX; ix++) {
      const u = (ix / segX) * 2 - 1;
      const [x, y, z] = evalRoof(u, v);
      positions.push(x, y, z);
      uvs.push(ix / segX, Math.abs(v));
    }
  }
  const stride = segX + 1;
  for (let iz = 0; iz < segZ; iz++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iz * stride + ix;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  // Underside soffit surface (slightly offset downward for solid roof thickness)
  const thickness = 0.22;
  const baseIdx = positions.length / 3;
  for (let iz = 0; iz <= segZ; iz++) {
    const v = (iz / segZ) * 2 - 1;
    for (let ix = 0; ix <= segX; ix++) {
      const u = (ix / segX) * 2 - 1;
      const [x, y, z] = evalRoof(u, v);
      positions.push(x, y - thickness, z);
      uvs.push(ix / segX, Math.abs(v));
    }
  }
  for (let iz = 0; iz < segZ; iz++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = baseIdx + iz * stride + ix;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }

  // Stitch front & back fascia lips
  const stitchEdge = (iz, flip) => {
    for (let ix = 0; ix < segX; ix++) {
      const t0 = iz * stride + ix;
      const t1 = t0 + 1;
      const b0 = baseIdx + t0;
      const b1 = baseIdx + t1;
      if (flip) {
        indices.push(t0, t1, b0, b0, t1, b1);
      } else {
        indices.push(t0, b0, t1, b0, b1, t1);
      }
    }
  };
  stitchEdge(0, true);
  stitchEdge(segZ, false);

  // Stitch left & right gable fascia lips
  const stitchSide = (ix, flip) => {
    for (let iz = 0; iz < segZ; iz++) {
      const t0 = iz * stride + ix;
      const t1 = (iz + 1) * stride + ix;
      const b0 = baseIdx + t0;
      const b1 = baseIdx + t1;
      if (flip) {
        indices.push(t0, b0, t1, b0, b1, t1);
      } else {
        indices.push(t0, t1, b0, b0, t1, b1);
      }
    }
  };
  stitchSide(0, true);
  stitchSide(segX, false);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// ============================================================================
// Curved Blossom Petal Geometry (for 420-instance falling petals)
// ============================================================================
function createPetalGeometry() {
  const geo = new THREE.BufferGeometry();
  // Gently cupped teardrop petal (facing +Y with curved tip & soft notch)
  const verts = new Float32Array([
    0.0,   0.0,    -0.08,   // 0: base stem
   -0.055, 0.016,  -0.015,  // 1: left lower
    0.055, 0.016,  -0.015,  // 2: right lower
   -0.068, 0.028,   0.055,  // 3: left upper
    0.0,   0.008,   0.032,  // 4: center cup
    0.068, 0.028,   0.055,  // 5: right upper
   -0.028, 0.022,   0.105,  // 6: left tip lobe
    0.028, 0.022,   0.105,  // 7: right tip lobe
    0.0,   0.012,   0.086,  // 8: soft tip notch
  ]);
  const indices = [
    0, 4, 1,
    0, 2, 4,
    1, 4, 3,
    4, 2, 5,
    3, 4, 6,
    4, 5, 7,
    4, 8, 6,
    4, 7, 8,
  ];
  geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// ============================================================================
// Notched Lotus Lily Pad Geometry
// ============================================================================
function createLilyPadGeometry(radius = 0.55) {
  const shape = new THREE.Shape();
  const notchHalf = 0.22;
  shape.moveTo(0, 0);
  shape.absarc(0, 0, radius, notchHalf, Math.PI * 2 - notchHalf, false);
  shape.lineTo(0, 0);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.026,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.014,
    bevelSegments: 1,
    curveSegments: 20,
  });
  geo.rotateX(-Math.PI / 2);
  // Normalize UVs onto [0,1] centered on the pad
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const pz = pos.getZ(i);
    uv.setXY(i, px / (radius * 2) + 0.5, pz / (radius * 2) + 0.5);
  }
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

// ============================================================================
// Main Export 2: Inner Palace Sunset Environment
// ============================================================================
export function createApothecaryPalaceEnvironment(toonMap) {
  const ownsToonMap = !toonMap;
  const gradMap = toonMap || createToonGradientMap();

  const disposables = {
    geometries: new Set(),
    materials: new Set(),
    textures: new Set(),
  };
  if (ownsToonMap) disposables.textures.add(gradMap);

  const trackGeo = (g) => {
    disposables.geometries.add(g);
    return g;
  };
  const trackMat = (m) => {
    disposables.materials.add(m);
    return m;
  };
  const trackTex = (t) => {
    disposables.textures.add(t);
    return t;
  };

  const toonMat = (params) =>
    trackMat(
      new THREE.MeshToonMaterial({
        gradientMap: gradMap,
        ...params,
      })
    );

  const root = new THREE.Group();
  root.name = 'ApothecaryPalaceEnvironment';

  // Shared procedural textures
  const lacquerTex = trackTex(createLacqueredWoodTexture());
  const stoneTex = trackTex(createStoneTerraceTexture());
  const jadeTileTex = trackTex(createJadeTileTexture());
  const shojiBrightTex = trackTex(createShojiLatticeTexture(false));
  const shojiDimTex = trackTex(createShojiLatticeTexture(true));
  const lanternSilkTex = trackTex(createLanternSilkTexture(false));
  const alcoveSilkTex = trackTex(createLanternSilkTexture(true));
  const celadonTex = trackTex(createCeladonTexture());
  const lilyPadTex = trackTex(createLilyPadTexture());
  const lanternGlowTex = trackTex(
    createRadialGlowTexture([
      [0.0, 'rgba(255, 240, 186, 0.95)'],
      [0.24, 'rgba(255, 178, 84, 0.62)'],
      [0.58, 'rgba(235, 96, 48, 0.20)'],
      [1.0, 'rgba(200, 60, 40, 0.0)'],
    ])
  );
  const floorPoolTex = trackTex(
    createRadialGlowTexture([
      [0.0, 'rgba(255, 198, 108, 0.56)'],
      [0.36, 'rgba(244, 134, 62, 0.28)'],
      [0.72, 'rgba(182, 74, 48, 0.08)'],
      [1.0, 'rgba(120, 40, 40, 0.0)'],
    ])
  );

  // Shared cel-shaded materials
  const matVermilion = toonMat({ color: 0xa82824 });
  const matVermilionDark = toonMat({ color: 0x7a1a1c });
  const matCrimsonTrim = toonMat({ color: 0x5c1719 });
  const matGold = toonMat({
    color: 0xe8b854,
    emissive: 0x3b2406,
    emissiveIntensity: 0.35,
  });
  const matBronze = toonMat({ color: 0x5c422c });
  const matDarkWood = toonMat({ color: 0x2d1617 });
  const matLacquerFloor = toonMat({
    map: lacquerTex,
    color: 0xd4b6aa,
  });
  const matStone = toonMat({
    map: stoneTex,
    color: 0xd8c3c2,
  });
  const matStoneCurb = toonMat({ color: 0x9b868a });
  const matStoneLight = toonMat({ color: 0xb7a0a2 });
  const matPondBed = toonMat({ color: 0x1e2230 });
  const matJadeRoof = toonMat({
    map: jadeTileTex,
    color: 0xffffff,
  });
  const matJadeRoofDark = toonMat({ color: 0x204744 });
  const matSlateRoof = toonMat({ color: 0x352e46 });
  const matDistantWall = toonMat({ color: 0x7d252a });
  const matDistantWallShade = toonMat({ color: 0x521d28 });
  const matCeladon = toonMat({
    map: celadonTex,
    color: 0xdcece2,
  });
  const matSoil = toonMat({ color: 0x36221c });
  const matHerbLeaf = toonMat({ color: 0x457d50 });
  const matHerbLight = toonMat({ color: 0x6ca464 });
  const matPeonyPink = toonMat({ color: 0xe87b94 });
  const matPeonyBlush = toonMat({ color: 0xf7b6c0 });
  const matPeonyCrimson = toonMat({ color: 0xbf2c4a });
  const matPeonyCore = toonMat({ color: 0xf2c85b, emissive: 0x5c3e08, emissiveIntensity: 0.25 });
  const matLilyPad = toonMat({ map: lilyPadTex, color: 0xcbe4c0 });
  const matLotusPink = toonMat({ color: 0xf29cb4 });
  const matLotusIvory = toonMat({ color: 0xfff0e4 });
  const matShojiGlow = trackMat(
    new THREE.MeshBasicMaterial({
      map: shojiBrightTex,
    })
  );
  const matShojiDim = trackMat(
    new THREE.MeshBasicMaterial({
      map: shojiDimTex,
    })
  );
  const matWindowGlow = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xffc670,
    })
  );
  const matLanternSilk = trackMat(
    new THREE.MeshBasicMaterial({
      map: lanternSilkTex,
    })
  );
  const matAlcoveSilk = trackMat(
    new THREE.MeshBasicMaterial({
      map: alcoveSilkTex,
    })
  );
  const matHaloSprite = trackMat(
    new THREE.SpriteMaterial({
      map: lanternGlowTex,
      transparent: true,
      opacity: 0.68,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const matAlcoveHalo = trackMat(
    new THREE.SpriteMaterial({
      map: lanternGlowTex,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const matFloorPool = trackMat(
    new THREE.MeshBasicMaterial({
      map: floorPoolTex,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );

  // ==========================================================================
  // 1. Sunset Sky Dome + Glowing Sunset Disc + Wispy Clouds
  // ==========================================================================
  const skyUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: SUNSET_DIR.clone() },
    uSunsetBoost: { value: 1.0 },
    uSunsetDepth: { value: 0.0 },
  };

  const skyMat = trackMat(
    new THREE.ShaderMaterial({
      uniforms: skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: /* glsl */ `
        varying vec3 vWorldDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldDir = position;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uSunDir;
        uniform float uSunsetBoost;
        uniform float uSunsetDepth;
        varying vec3 vWorldDir;

        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }

        float noise2(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float a = hash21(i);
          float b = hash21(i + vec2(1.0, 0.0));
          float c = hash21(i + vec2(0.0, 1.0));
          float d = hash21(i + vec2(1.0, 1.0));
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }

        float fbm(vec2 p) {
          float v = 0.0;
          float amp = 0.5;
          for (int i = 0; i < 4; i++) {
            v += amp * noise2(p);
            p = p * 2.04 + vec2(11.3, 7.1);
            amp *= 0.5;
          }
          return v;
        }

        void main() {
          vec3 dir = normalize(vWorldDir);
          float h = clamp(dir.y, -0.35, 1.0);
          float up = clamp(dir.y, 0.0, 1.0);
          float d = clamp(uSunsetDepth, 0.0, 1.0);

          // Apothecary Diaries twilight plum -> dusty rose -> glowing vermilion-amber
          // Smoothly deepens toward rich twilight plum / crimson-vermilion / molten gold
          vec3 colZenith = mix(vec3(0.168, 0.118, 0.282), vec3(0.082, 0.052, 0.185), d);
          vec3 colUpper  = mix(vec3(0.376, 0.184, 0.345), vec3(0.310, 0.095, 0.265), d);
          vec3 colRose   = mix(vec3(0.722, 0.290, 0.384), vec3(0.780, 0.175, 0.235), d);
          vec3 colAmber  = mix(vec3(0.969, 0.604, 0.322), vec3(0.985, 0.420, 0.175), d);
          vec3 colGold   = mix(vec3(1.000, 0.812, 0.478), vec3(1.000, 0.675, 0.280), d);
          vec3 colGround = mix(vec3(0.210, 0.115, 0.185), vec3(0.135, 0.062, 0.125), d);

          vec3 sky = mix(colGold, colAmber, smoothstep(0.0, 0.14, up));
          sky = mix(sky, colRose, smoothstep(0.10, 0.32, up));
          sky = mix(sky, colUpper, smoothstep(0.28, 0.56, up));
          sky = mix(sky, colZenith, smoothstep(0.48, 0.90, up));

          // Subtle cel-sunset atmospheric glow near sun azimuth
          float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
          float wideGlow = pow(max(sunDot, 0.0001), 4.0) * 0.42 * uSunsetBoost * (1.0 + 0.32 * d);
          float midGlow = pow(max(sunDot, 0.0001), 18.0) * 0.62 * uSunsetBoost * (1.0 + 0.28 * d);
          vec3 wideTint = mix(vec3(1.0, 0.62, 0.32), vec3(1.0, 0.38, 0.18), d);
          vec3 midTint = mix(vec3(1.0, 0.80, 0.48), vec3(1.0, 0.64, 0.26), d);
          sky += wideTint * wideGlow * smoothstep(-0.08, 0.22, dir.y);
          sky += midTint * midGlow;

          // Wispy anime sunset cloud ribbons
          if (dir.y > 0.015) {
            vec2 cUv = dir.xz / max(dir.y + 0.18, 0.18);
            cUv *= vec2(0.55, 1.45);
            cUv.x += uTime * 0.008;
            float n1 = fbm(cUv * 1.4 + vec2(2.4, -1.1));
            float n2 = fbm(cUv * 2.8 - vec2(uTime * 0.004, 3.7));
            float ribbon = smoothstep(0.47, 0.72, n1 * 0.72 + n2 * 0.28);
            float altMask = smoothstep(0.02, 0.10, dir.y) * (1.0 - smoothstep(0.48, 0.86, dir.y));
            float cloudAlpha = ribbon * altMask * (0.62 + 0.10 * d);

            vec3 cloudShadowBase = mix(vec3(0.42, 0.18, 0.30), vec3(0.74, 0.32, 0.36), smoothstep(0.06, 0.32, sunDot));
            vec3 cloudShadowDeep = mix(vec3(0.28, 0.08, 0.20), vec3(0.68, 0.16, 0.20), smoothstep(0.06, 0.32, sunDot));
            vec3 cloudShadow = mix(cloudShadowBase, cloudShadowDeep, d);

            vec3 cloudRimBase = mix(vec3(1.00, 0.66, 0.40), vec3(1.00, 0.88, 0.58), pow(max(sunDot, 0.0001), 3.0));
            vec3 cloudRimDeep = mix(vec3(1.00, 0.46, 0.22), vec3(1.00, 0.78, 0.34), pow(max(sunDot, 0.0001), 3.0));
            vec3 cloudRim = mix(cloudRimBase, cloudRimDeep, d);

            float rimMask = smoothstep(0.45, 0.75, n2 + sunDot * 0.25);
            vec3 cloudCol = mix(cloudShadow, cloudRim, rimMask);
            sky = mix(sky, cloudCol, cloudAlpha);
          }

          // Glowing sunset disc at (12, 18, -110)
          float disc = smoothstep(0.9966, 0.9980, sunDot);
          float innerDisc = smoothstep(0.9980, 0.9990, sunDot);
          vec3 discOuter = mix(vec3(1.0, 0.72, 0.36), vec3(1.0, 0.48, 0.20), d);
          vec3 discInner = mix(vec3(1.0, 0.94, 0.74), vec3(1.0, 0.86, 0.48), d);
          vec3 discCol = mix(discOuter, discInner, innerDisc);
          sky = mix(sky, discCol * 1.18, disc);

          // Delicate dusk stars near zenith (brighten softly as twilight deepens)
          float starField = hash21(floor(dir.xz / max(dir.y, 0.15) * 95.0));
          float starTwinkle = 0.65 + 0.35 * sin(uTime * 1.9 + starField * 40.0);
          float starMask = smoothstep(0.9945, 0.9992, starField) * smoothstep(mix(0.36, 0.22, d), 0.76, up);
          sky += vec3(1.0, 0.90, 0.78) * starMask * starTwinkle * (0.7 + 0.55 * d);

          // Fade below horizon smoothly
          sky = mix(colGround, sky, smoothstep(-0.18, 0.02, h));

          gl_FragColor = vec4(sky, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    })
  );

  const skyDome = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(220, 32, 24)), skyMat);
  skyDome.name = 'SunsetSkyDome';
  skyDome.renderOrder = -10;
  root.add(skyDome);

  // Subtle soft glow billboard sprite reinforcing the sunset disc behind distant roofs
  const sunHalo = new THREE.Sprite(
    trackMat(
      new THREE.SpriteMaterial({
        map: lanternGlowTex,
        color: 0xffc878,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      })
    )
  );
  sunHalo.position.copy(SUNSET_POS);
  sunHalo.scale.set(42, 42, 1);
  root.add(sunHalo);

  // ==========================================================================
  // 2. Courtyard Stone Terrace (y = 0) & Carved Pond Basin
  // ==========================================================================
  const terraceGroup = new THREE.Group();
  terraceGroup.name = 'CourtyardTerrace';
  root.add(terraceGroup);

  const addTerraceSlab = (w, d, cx, cz, topY = 0, mat = matStone) => {
    const h = 1.0;
    const mesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d)), mat);
    mesh.position.set(cx, topY - h * 0.5, cz);
    mesh.receiveShadow = true;
    terraceGroup.add(mesh);
    return mesh;
  };

  // North stone slab (under corridor & apron from z = -18 to -1.2)
  addTerraceSlab(66, 16.8, 0, -9.6, 0);
  // South stone slab (in front of pond from z = +9.5 to +22)
  addTerraceSlab(66, 12.5, 0, 15.75, 0);
  // West stone slab (left of pond x = -33 to -10)
  addTerraceSlab(23, 10.7, -21.5, 4.15, 0);
  // East stone slab (right of pond x = +11 to +33)
  addTerraceSlab(22, 10.7, 22.0, 4.15, 0);

  // Dark mossy stone pond basin floor (y = -0.88)
  const pondBed = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(POND_MAX_X - POND_MIN_X + 0.6, POND_MAX_Z - POND_MIN_Z + 0.6)),
    matPondBed
  );
  pondBed.rotation.x = -Math.PI / 2;
  pondBed.position.set(
    (POND_MIN_X + POND_MAX_X) * 0.5,
    POND_BED_Y,
    (POND_MIN_Z + POND_MAX_Z) * 0.5
  );
  pondBed.renderOrder = -2;
  terraceGroup.add(pondBed);

  // Carved stone pond curbing walls around the 4 outer edges
  const curbH = 0.24;
  const curbY = 0.02;
  const curbThick = 0.42;
  const addCurb = (len, x, z, alongX) => {
    const g = alongX
      ? new THREE.BoxGeometry(len, curbH, curbThick)
      : new THREE.BoxGeometry(curbThick, curbH, len);
    const m = new THREE.Mesh(trackGeo(g), matStoneCurb);
    m.position.set(x, curbY, z);
    m.receiveShadow = true;
    m.castShadow = true;
    terraceGroup.add(m);
    // Subtle carved top lip
    const capG = alongX
      ? new THREE.BoxGeometry(len + 0.06, 0.055, curbThick + 0.12)
      : new THREE.BoxGeometry(curbThick + 0.12, 0.055, len + 0.06);
    const cap = new THREE.Mesh(trackGeo(capG), matStoneLight);
    cap.position.set(x, curbY + curbH * 0.5 + 0.022, z);
    cap.receiveShadow = true;
    terraceGroup.add(cap);
  };
  const pondW = POND_MAX_X - POND_MIN_X;
  const pondD = POND_MAX_Z - POND_MIN_Z;
  const pondCX = (POND_MIN_X + POND_MAX_X) * 0.5;
  const pondCZ = (POND_MIN_Z + POND_MAX_Z) * 0.5;
  addCurb(pondW + curbThick * 2, pondCX, POND_MIN_Z - curbThick * 0.5, true);
  addCurb(pondW + curbThick * 2, pondCX, POND_MAX_Z + curbThick * 0.5, true);
  addCurb(pondD + curbThick, POND_MIN_X - curbThick * 0.5, pondCZ, false);
  addCurb(pondD + curbThick, POND_MAX_X + curbThick * 0.5, pondCZ, false);

  // Subtle decorative stone bridge-end bollards / carved corner stone lanterns (tōrō)
  const stoneLanternEntries = [];
  const buildStoneLantern = (x, z, y = 0, phase = 0) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    const base = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.30, 0.22, 6)), matStoneCurb);
    base.position.y = 0.11;
    const shaft = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.14, 0.62, 6)), matStoneLight);
    shaft.position.y = 0.52;
    const firebox = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.24, 0.28)), matStoneCurb);
    firebox.position.y = 0.94;
    const flameMat = trackMat(matWindowGlow.clone());
    const flame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.14, 0.16)), flameMat);
    flame.position.y = 0.94;
    const roof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.42, 0.22, 6)), matStoneCurb);
    roof.position.y = 1.18;
    const finial = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.06, 8, 8)), matStoneLight);
    finial.position.y = 1.32;
    const glowMat = trackMat(matHaloSprite.clone());
    const glow = new THREE.Sprite(glowMat);
    glow.position.y = 0.94;
    glow.scale.set(0.95, 0.95, 1);
    g.add(base, shaft, firebox, flame, roof, finial, glow);
    terraceGroup.add(g);

    stoneLanternEntries.push({
      flameMat,
      glowMat,
      glow,
      baseScale: 0.95,
      order: clamp01((x + 12.0) / 24.5),
      phase,
    });
  };
  buildStoneLantern(-10.6, -0.6, 0.0, 0.7);
  buildStoneLantern(-10.6, 8.8, 0.0, 2.1);
  buildStoneLantern(11.6, 1.3, 0.0, 3.8);
  buildStoneLantern(11.6, 5.7, 0.0, 5.2);

  // ==========================================================================
  // 3. Dry Stone Viewing Terrace Peninsula (Keroppi & Piplup!)
  // Keroppi at (4.15, 0.08, 1.55), Piplup at (5.35, 0.08, 1.95)
  // ==========================================================================
  const viewingPadGroup = new THREE.Group();
  viewingPadGroup.name = 'DryStoneViewingPad';
  terraceGroup.add(viewingPadGroup);

  const padShape = new THREE.Shape();
  // Build in (x, -z) space so rotateX(-PI/2) aligns +y -> -z
  // Covers x ∈ [3.15, 6.55], z ∈ [-1.25, 2.95] with chamfered lake-facing front
  padShape.moveTo(3.55, 1.25);   // north-west connect to terrace (z = -1.25)
  padShape.lineTo(6.15, 1.25);   // north-east connect to terrace
  padShape.lineTo(6.15, -0.45);  // step out to main viewing platform (z = +0.45)
  padShape.lineTo(6.55, -0.85);
  padShape.lineTo(6.55, -2.55);  // east edge (z = +2.55)
  padShape.lineTo(6.12, -2.95);  // chamfered SE corner near bridge abutment
  padShape.lineTo(3.55, -2.95);  // south edge (z = +2.95)
  padShape.lineTo(3.15, -2.52);  // chamfered SW corner
  padShape.lineTo(3.15, -0.82);  // west edge (z = +0.82)
  padShape.lineTo(3.55, -0.45);
  padShape.closePath();

  const padGeo = trackGeo(
    new THREE.ExtrudeGeometry(padShape, {
      depth: 0.96, // top sits at y = 0.08, bottom at y = -0.88
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.04,
      bevelSegments: 2,
    })
  );
  padGeo.rotateX(-Math.PI / 2);
  // Tile UVs crisply in world scale
  const padPos = padGeo.attributes.position;
  const padUv = padGeo.attributes.uv;
  for (let i = 0; i < padPos.count; i++) {
    padUv.setXY(i, padPos.getX(i) * 0.22, padPos.getZ(i) * 0.22);
  }
  padUv.needsUpdate = true;
  padGeo.computeVertexNormals();

  const viewingPad = new THREE.Mesh(padGeo, matStone);
  viewingPad.position.y = -0.905; // top bevel surface lands right at y = +0.08!
  viewingPad.receiveShadow = true;
  viewingPad.castShadow = true;
  viewingPadGroup.add(viewingPad);

  // Subtle pale carved border strip outlining the dry pad above water
  const trimStripY = 0.095;
  const addPadTrim = (x1, z1, x2, z2) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const m = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(len, 0.045, 0.14)),
      matStoneLight
    );
    m.position.set((x1 + x2) * 0.5, trimStripY, (z1 + z2) * 0.5);
    m.rotation.y = -Math.atan2(dz, dx);
    m.receiveShadow = true;
    viewingPadGroup.add(m);
  };
  addPadTrim(3.15, 0.85, 3.15, 2.52);
  addPadTrim(3.15, 2.52, 3.55, 2.95);
  addPadTrim(3.55, 2.95, 6.12, 2.95);
  addPadTrim(6.12, 2.95, 6.55, 2.55);
  addPadTrim(6.55, 0.85, 6.55, 2.55);

  // Small stone abutment pier connecting the viewing pad to the west foot of the bridge
  const westPier = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.55, 0.94, 2.0)), matStoneCurb);
  westPier.position.set(6.95, -0.41, 3.5);
  westPier.receiveShadow = true;
  viewingPadGroup.add(westPier);
  const westPierCap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.66, 0.08, 2.12)), matStoneLight);
  westPierCap.position.set(6.95, 0.07, 3.5);
  westPierCap.receiveShadow = true;
  viewingPadGroup.add(westPierCap);

  // ==========================================================================
  // 4. Crimson-Lacquered Palace Corridor (x ∈ [-18, +18], z ∈ [-5.6, -2.0])
  // ==========================================================================
  const corridorGroup = new THREE.Group();
  corridorGroup.name = 'CrimsonColonnadeCorridor';
  root.add(corridorGroup);

  // Dark lacquered timber deck (top surface exactly at y = 0.14)
  const deckGeo = trackGeo(new THREE.BoxGeometry(36.4, CORRIDOR_FLOOR_Y, 3.8));
  const deckMesh = new THREE.Mesh(deckGeo, matLacquerFloor);
  deckMesh.position.set(0, CORRIDOR_FLOOR_Y * 0.5, -3.8);
  deckMesh.receiveShadow = true;
  corridorGroup.add(deckMesh);

  // Front carved stone step apron along z = -1.88
  const stepApron = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(36.6, 0.075, 0.34)), matStoneLight);
  stepApron.position.set(0, 0.0375, -1.78);
  stepApron.receiveShadow = true;
  corridorGroup.add(stepApron);

  // Front vermilion edge sill beam
  const frontSill = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(36.4, 0.05, 0.16)), matCrimsonTrim);
  frontSill.position.set(0, 0.145, -1.96);
  corridorGroup.add(frontSill);

  // Reusable column geometries
  const plinthGeo = trackGeo(new THREE.CylinderGeometry(0.36, 0.41, 0.24, 14));
  const baseCollarGeo = trackGeo(new THREE.CylinderGeometry(0.31, 0.33, 0.09, 14));
  const colShaftGeo = trackGeo(new THREE.CylinderGeometry(0.28, 0.28, 4.38, 16));
  const neckCollarGeo = trackGeo(new THREE.CylinderGeometry(0.315, 0.315, 0.10, 14));
  const bracketBaseGeo = trackGeo(new THREE.BoxGeometry(0.76, 0.18, 0.76));
  const bracketArmXGeo = trackGeo(new THREE.BoxGeometry(1.18, 0.15, 0.26));
  const bracketArmZGeo = trackGeo(new THREE.BoxGeometry(0.26, 0.15, 1.02));
  const bracketTopGeo = trackGeo(new THREE.BoxGeometry(1.48, 0.12, 0.42));

  // Build the 14 vermilion columns at z = -2.1 and z = -5.5
  const columnZs = [-2.1, -5.5];
  for (let zi = 0; zi < columnZs.length; zi++) {
    const cz = columnZs[zi];
    for (let xi = 0; xi < COLUMN_XS.length; xi++) {
      const cx = COLUMN_XS[xi];
      const cg = new THREE.Group();
      cg.position.set(cx, 0, cz);

      const plinth = new THREE.Mesh(plinthGeo, matStoneLight);
      plinth.position.y = CORRIDOR_FLOOR_Y + 0.12;
      plinth.castShadow = true;
      plinth.receiveShadow = true;

      const baseCollar = new THREE.Mesh(baseCollarGeo, matGold);
      baseCollar.position.y = CORRIDOR_FLOOR_Y + 0.26;

      const shaft = new THREE.Mesh(colShaftGeo, matVermilion);
      shaft.position.y = CORRIDOR_FLOOR_Y + 2.30; // spans ~0.25..4.63 (height 4.6)
      shaft.castShadow = true;
      shaft.receiveShadow = true;

      const neckCollar = new THREE.Mesh(neckCollarGeo, matGold);
      neckCollar.position.y = 4.24;

      // Stylized ornate dougong bracket cluster
      const b1 = new THREE.Mesh(bracketBaseGeo, matVermilionDark);
      b1.position.y = 4.48;
      const b2 = new THREE.Mesh(bracketArmXGeo, matGold);
      b2.position.y = 4.60;
      const b3 = new THREE.Mesh(bracketArmZGeo, matVermilion);
      b3.position.y = 4.60;
      const b4 = new THREE.Mesh(bracketTopGeo, matCrimsonTrim);
      b4.position.y = 4.71;

      cg.add(plinth, baseCollar, shaft, neckCollar, b1, b2, b3, b4);
      corridorGroup.add(cg);
    }
  }

  // Overhead horizontal architraves / tie beams
  for (const bz of columnZs) {
    const mainBeam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(36.8, 0.34, 0.42)), matVermilionDark);
    mainBeam.position.set(0, 4.44, bz);
    mainBeam.castShadow = true;
    corridorGroup.add(mainBeam);

    const goldFrieze = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(36.6, 0.10, 0.46)), matGold);
    goldFrieze.position.set(0, 4.24, bz);
    corridorGroup.add(goldFrieze);

    // Decorative jade/dark soffit beam above
    const eaveFascia = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(37.2, 0.22, 0.26)), matCrimsonTrim);
    eaveFascia.position.set(0, 4.66, bz + (bz > -3.5 ? 0.56 : -0.56));
    corridorGroup.add(eaveFascia);
  }

  // Cross-tie beams spanning Z at each column station + warm wood ceiling deck
  const crossBeamGeo = trackGeo(new THREE.BoxGeometry(0.32, 0.30, 3.85));
  for (const cx of COLUMN_XS) {
    const cb = new THREE.Mesh(crossBeamGeo, matVermilionDark);
    cb.position.set(cx, 4.46, -3.8);
    corridorGroup.add(cb);
  }
  const ceilingPlanks = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(36.6, 0.12, 4.1)), matDarkWood);
  ceilingPlanks.position.set(0, 4.68, -3.8);
  corridorGroup.add(ceilingPlanks);

  // Subtle decorative eave rafter tails sticking out front & back
  const rafterGeo = trackGeo(new THREE.BoxGeometry(0.11, 0.11, 1.35));
  for (let x = -17.4; x <= 17.4; x += 0.9) {
    const rfFront = new THREE.Mesh(rafterGeo, matCrimsonTrim);
    rfFront.position.set(x, 4.64, -1.52);
    rfFront.rotation.x = 0.08;
    corridorGroup.add(rfFront);
  }

  // Back wall wooden lattice screens with warm backlit shoji glow (z = -5.6)
  // Note: the bay x ∈ [-9.0, -4.5] encloses Hollow Knight's alcove (-7.6, 0.14, -4.55) —
  // split it with a moodier, dimmer recessed screen right behind (-7.6) for atmospheric contrast!
  const bayRanges = [
    { x0: -18.0, x1: -13.5, dim: false },
    { x0: -13.5, x1: -9.0, dim: false },
    { x0: -9.0, x1: -4.5, dim: true }, // Hollow Knight's shadowed alcove bay
    { x0: -4.5, x1: 0.0, dim: false },
    { x0: 0.0, x1: 4.5, dim: false },
    { x0: 4.5, x1: 9.0, dim: false },
    { x0: 9.0, x1: 13.5, dim: false },
    { x0: 13.5, x1: 18.0, dim: false },
  ];
  for (const bay of bayRanges) {
    const w = bay.x1 - bay.x0;
    const cx = (bay.x0 + bay.x1) * 0.5;
    const panel = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(w - 0.18, 4.18)),
      bay.dim ? matShojiDim : matShojiGlow
    );
    panel.position.set(cx, 2.26, -5.62);
    corridorGroup.add(panel);

    // Recessed solid backing so no light leaks from behind
    const backBox = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 4.45, 0.18)), matDarkWood);
    backBox.position.set(cx, 2.34, -5.75);
    corridorGroup.add(backBox);
  }

  // Ornate dark-vermilion framing pilasters around Hollow Knight's shadowed alcove (-7.6)
  const alcoveFrameGroup = new THREE.Group();
  alcoveFrameGroup.position.set(-7.6, 0, -5.42);
  const afLeft = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 3.8, 0.24)), matCrimsonTrim);
  afLeft.position.set(-0.98, 2.04, 0);
  const afRight = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 3.8, 0.24)), matCrimsonTrim);
  afRight.position.set(0.98, 2.04, 0);
  const afTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.26, 0.20, 0.28)), matCrimsonTrim);
  afTop.position.set(0, 3.92, 0);
  const afTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.08, 0.06, 0.30)), matGold);
  afTrim.position.set(0, 3.80, 0.02);
  alcoveFrameGroup.add(afLeft, afRight, afTop, afTrim);
  corridorGroup.add(alcoveFrameGroup);

  // Corridor outer gable end pillars at x = ±17.85
  for (const sx of [-17.85, 17.85]) {
    for (const sz of columnZs) {
      const endCol = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.26, 4.48, 12)), matVermilionDark);
      endCol.position.set(sx, 2.38, sz);
      corridorGroup.add(endCol);
    }
    const endWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 4.35, 3.65)), matCrimsonTrim);
    endWall.position.set(sx + Math.sign(sx) * 0.14, 2.30, -3.8);
    corridorGroup.add(endWall);
  }

  // Low carved crimson railings ONLY on the outer bays (leaving central viewing corridor clean!)
  const outerRailBays = [
    [-17.65, -13.95],
    [-13.05, -9.45],
    [9.45, 13.05],
    [13.95, 17.65],
  ];
  for (const [rx0, rx1] of outerRailBays) {
    const rw = rx1 - rx0;
    const rx = (rx0 + rx1) * 0.5;
    const topRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(rw, 0.09, 0.14)), matVermilion);
    topRail.position.set(rx, 0.88, -2.06);
    const midRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(rw, 0.06, 0.10)), matVermilionDark);
    midRail.position.set(rx, 0.56, -2.06);
    const botRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(rw, 0.08, 0.12)), matCrimsonTrim);
    botRail.position.set(rx, 0.24, -2.06);
    corridorGroup.add(topRail, midRail, botRail);

    const balusterCount = 5;
    for (let b = 0; b <= balusterCount; b++) {
      const bx = rx0 + (b / balusterCount) * rw;
      const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.68, 0.08)), matVermilion);
      post.position.set(bx, 0.54, -2.06);
      corridorGroup.add(post);
    }
  }

  // Curved jade-emerald tiled imperial roof (y = 4.6..6.8)
  const mainRoofGeo = trackGeo(
    createCurvedRoofGeometry(39.4, 5.75, 2.02, { flare: 0.62, hipFactor: 0.0, segX: 28, segZ: 14 })
  );
  const mainRoof = new THREE.Mesh(mainRoofGeo, matJadeRoof);
  mainRoof.position.set(0, 4.66, -3.8);
  mainRoof.castShadow = true;
  mainRoof.receiveShadow = true;
  corridorGroup.add(mainRoof);

  // Ornamental main ridge beam + curled golden chiwen finials
  const ridgeBeam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(39.2, 0.28, 0.36)), matJadeRoofDark);
  ridgeBeam.position.set(0, 6.74, -3.8);
  corridorGroup.add(ridgeBeam);
  const ridgeGoldTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(39.3, 0.08, 0.40)), matGold);
  ridgeGoldTrim.position.set(0, 6.89, -3.8);
  corridorGroup.add(ridgeGoldTrim);

  // Golden imperial chiwen finials at both ends of ridge
  for (const dir of [-1, 1]) {
    const fg = new THREE.Group();
    fg.position.set(dir * 19.65, 6.88, -3.8);
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.72, 0.34)), matGold);
    body.position.set(dir * 0.14, 0.28, 0);
    body.rotation.z = dir * -0.28;
    const curl = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.20, 0.07, 8, 14, Math.PI * 1.45)), matGold);
    curl.position.set(dir * 0.32, 0.66, 0);
    curl.rotation.z = dir > 0 ? 0.3 : Math.PI - 0.3;
    fg.add(body, curl);
    corridorGroup.add(fg);
  }

  // Front & back curved corner gold accents
  for (const dirX of [-1, 1]) {
    for (const dirZ of [-1, 1]) {
      const tip = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.11, 0.42, 6)), matGold);
      tip.position.set(dirX * 19.68, 5.42, -3.8 + dirZ * 2.86);
      tip.rotation.z = dirX * -0.82;
      tip.rotation.x = dirZ * 0.42;
      corridorGroup.add(tip);
    }
  }

  // ==========================================================================
  // 5. Warm Glowing Palace Silk Lanterns + Low Moody Alcove Lantern
  // ==========================================================================
  const lanternsGroup = new THREE.Group();
  lanternsGroup.name = 'PalaceSilkLanterns';
  root.add(lanternsGroup);

  const lanternSwayTargets = [];
  const lanternHaloSprites = [];
  const silkLanternEntries = [];
  const floorPoolEntries = [];

  const lanternBodyGeo = trackGeo(new THREE.SphereGeometry(0.26, 16, 12));
  lanternBodyGeo.scale(1.0, 1.24, 1.0);
  const lanternCapGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.17, 0.08, 12));
  const tasselTopGeo = trackGeo(new THREE.SphereGeometry(0.05, 8, 8));
  const tasselTailGeo = trackGeo(new THREE.ConeGeometry(0.055, 0.34, 8));

  function buildSilkLantern({ x, y, z, scale = 1.0, cordLen = 0.68, moody = false, phase = 0, frontIndex = -1 }) {
    const pivot = new THREE.Group();
    pivot.position.set(x, y + 0.34 * scale + cordLen, z);

    const cord = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.016, 0.016, cordLen, 6)),
      matBronze
    );
    cord.position.y = -cordLen * 0.5;
    pivot.add(cord);

    const lantern = new THREE.Group();
    lantern.position.y = -cordLen - 0.34 * scale;
    lantern.scale.setScalar(scale);

    const silkTex = moody ? alcoveSilkTex : lanternSilkTex;
    const silkMat = toonMat({
      map: silkTex,
      color: 0xffffff,
      emissive: moody ? 0xff4b26 : 0xffb24c,
      emissiveMap: silkTex,
      emissiveIntensity: moody ? 1.15 : 1.05,
    });
    const body = new THREE.Mesh(lanternBodyGeo, silkMat);
    const topCap = new THREE.Mesh(lanternCapGeo, matGold);
    topCap.position.y = 0.30;
    const botCap = new THREE.Mesh(lanternCapGeo, matGold);
    botCap.position.y = -0.30;
    const botRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.14, 0.025, 6, 14)), matGold);
    botRim.rotation.x = Math.PI / 2;
    botRim.position.y = -0.33;

    const tasselPivot = new THREE.Group();
    tasselPivot.position.y = -0.34;
    const tBead = new THREE.Mesh(tasselTopGeo, matGold);
    tBead.position.y = -0.05;
    const tTail = new THREE.Mesh(tasselTailGeo, moody ? matGold : matVermilion);
    tTail.position.y = -0.25;
    tTail.rotation.x = Math.PI;
    tasselPivot.add(tBead, tTail);

    const haloMat = trackMat((moody ? matAlcoveHalo : matHaloSprite).clone());
    const baseHaloScale = moody ? 2.8 : 2.1;
    const halo = new THREE.Sprite(haloMat);
    halo.scale.set(baseHaloScale, baseHaloScale, 1);
    lanternHaloSprites.push(halo);

    lantern.add(body, topCap, botCap, botRim, tasselPivot, halo);
    pivot.add(lantern);
    lanternsGroup.add(pivot);

    const order = clamp01((x + 12.0) / 24.5);

    lanternSwayTargets.push({
      pivot,
      tasselPivot,
      phase,
      amp: moody ? 0.024 : 0.036,
    });

    const entry = {
      silkMat,
      haloMat,
      halo,
      baseHaloScale,
      moody,
      order,
      phase,
      frontIndex,
      localPower: 1.0,
    };
    silkLanternEntries.push(entry);
    return entry;
  }

  // 6 front eave hanging silk lanterns at z = -1.95, y = 3.85
  const frontLanternEntries = [];
  for (let i = 0; i < FRONT_LANTERN_XS.length; i++) {
    frontLanternEntries.push(
      buildSilkLantern({
        x: FRONT_LANTERN_XS[i],
        y: 3.85,
        z: -1.95,
        scale: 1.0,
        cordLen: 0.44,
        moody: false,
        phase: i * 1.13 + 0.4,
        frontIndex: i,
      })
    );
  }

  // Low moody alcove lantern directly above Hollow Knight (-7.6, 2.75, -4.4)
  const alcoveLanternEntry = buildSilkLantern({
    x: ALCOVE_LANTERN_POS.x,
    y: ALCOVE_LANTERN_POS.y,
    z: ALCOVE_LANTERN_POS.z,
    scale: 1.12,
    cordLen: 1.54,
    moody: true,
    phase: 2.3,
    frontIndex: -1,
  });

  // Soft golden light pool on the dark lacquered deck directly under the alcove lantern
  const alcovePoolMat = trackMat(matFloorPool.clone());
  const alcoveFloorPool = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.8, 3.0)), alcovePoolMat);
  alcoveFloorPool.rotation.x = -Math.PI / 2;
  alcoveFloorPool.position.set(-7.6, CORRIDOR_FLOOR_Y + 0.008, -4.48);
  lanternsGroup.add(alcoveFloorPool);
  floorPoolEntries.push({
    mat: alcovePoolMat,
    baseOpacity: 0.68,
    entry: alcoveLanternEntry,
  });

  // Subtle warm sheen pools beneath front eaves
  for (let i = 0; i < FRONT_LANTERN_XS.length; i++) {
    const lx = FRONT_LANTERN_XS[i];
    const poolMat = trackMat(matFloorPool.clone());
    const p = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.6, 2.1)), poolMat);
    p.rotation.x = -Math.PI / 2;
    p.position.set(lx, CORRIDOR_FLOOR_Y + 0.006, -2.25);
    lanternsGroup.add(p);
    floorPoolEntries.push({
      mat: poolMat,
      baseOpacity: 0.56,
      entry: frontLanternEntries[i],
    });
  }

  // ==========================================================================
  // 6. Medicinal Herb & Peony Planters (z = -2.4 and z = -5.0)
  // Walking lane z ∈ [-3.9, -2.9] & column bases & HK alcove stay 100% clear!
  // ==========================================================================
  const plantersGroup = new THREE.Group();
  plantersGroup.name = 'MedicinalHerbPeonyPlanters';
  root.add(plantersGroup);

  const celadonPotGeo = trackGeo(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.18, 0.0),
        new THREE.Vector2(0.21, 0.06),
        new THREE.Vector2(0.30, 0.24),
        new THREE.Vector2(0.31, 0.40),
        new THREE.Vector2(0.26, 0.47),
        new THREE.Vector2(0.30, 0.51),
        new THREE.Vector2(0.25, 0.51),
        new THREE.Vector2(0.23, 0.44),
      ],
      14
    )
  );
  const leafClusterGeo = trackGeo(new THREE.DodecahedronGeometry(0.16, 0));
  const stemGeo = trackGeo(new THREE.CylinderGeometry(0.014, 0.018, 0.34, 6));
  const peonyPetalGeo = trackGeo(new THREE.SphereGeometry(0.068, 7, 6));
  peonyPetalGeo.scale(1.15, 0.62, 0.9);
  const peonyCoreGeo = trackGeo(new THREE.SphereGeometry(0.036, 7, 6));

  function buildPeonyBloom(matPetal, scale = 1.0) {
    const bg = new THREE.Group();
    bg.scale.setScalar(scale);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const p = new THREE.Mesh(peonyPetalGeo, matPetal);
      p.position.set(Math.cos(a) * 0.062, 0.01, Math.sin(a) * 0.062);
      p.rotation.y = -a;
      p.rotation.z = 0.28;
      bg.add(p);
    }
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.3;
      const p = new THREE.Mesh(peonyPetalGeo, matPetal);
      p.scale.setScalar(0.76);
      p.position.set(Math.cos(a) * 0.038, 0.04, Math.sin(a) * 0.038);
      p.rotation.y = -a;
      p.rotation.z = 0.55;
      bg.add(p);
    }
    const core = new THREE.Mesh(peonyCoreGeo, matPeonyCore);
    core.position.y = 0.052;
    bg.add(core);
    return bg;
  }

  function buildPlanter(x, z, style, rng) {
    const g = new THREE.Group();
    g.position.set(x, CORRIDOR_FLOOR_Y, z);

    if (style === 'celadon') {
      const pot = new THREE.Mesh(celadonPotGeo, matCeladon);
      pot.castShadow = true;
      pot.receiveShadow = true;
      const soil = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.23, 0.05, 12)), matSoil);
      soil.position.y = 0.44;
      g.add(pot, soil);
    } else {
      // Dark lacquered rectangular wooden herbal planter with gold corners
      const box = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.58, 0.44, 0.42)), matCrimsonTrim);
      box.position.y = 0.22;
      box.castShadow = true;
      box.receiveShadow = true;
      const rim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.64, 0.06, 0.48)), matGold);
      rim.position.y = 0.44;
      const soil = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.52, 0.05, 0.36)), matSoil);
      soil.position.y = 0.45;
      g.add(box, rim, soil);
    }

    // Lush layered medicinal herb foliage
    const herbCount = 5 + Math.floor(rng() * 3);
    for (let i = 0; i < herbCount; i++) {
      const a = (i / herbCount) * Math.PI * 2 + rng() * 0.45;
      const r = 0.06 + rng() * 0.13;
      const leaf = new THREE.Mesh(leafClusterGeo, i % 2 === 0 ? matHerbLeaf : matHerbLight);
      leaf.position.set(Math.cos(a) * r, 0.56 + rng() * 0.14, Math.sin(a) * r * 0.85);
      leaf.scale.set(0.85 + rng() * 0.45, 0.55 + rng() * 0.35, 0.85 + rng() * 0.45);
      leaf.rotation.set(rng() * 0.5, rng() * Math.PI, rng() * 0.5);
      g.add(leaf);
    }

    // Blooming pink/blush/crimson tree peonies
    const bloomCount = 2 + Math.floor(rng() * 2);
    const petalMats = [matPeonyPink, matPeonyCrimson, matPeonyBlush];
    for (let b = 0; b < bloomCount; b++) {
      const a = (b / bloomCount) * Math.PI * 2 + rng() * 0.8;
      const r = 0.05 + rng() * 0.13;
      const h = 0.68 + rng() * 0.24;
      const bx = Math.cos(a) * r;
      const bz = Math.sin(a) * r * 0.85;

      const stem = new THREE.Mesh(stemGeo, matHerbLeaf);
      stem.position.set(bx * 0.75, 0.46 + (h - 0.46) * 0.5, bz * 0.75);
      stem.rotation.z = -bx * 1.4;
      stem.rotation.x = bz * 1.4;
      g.add(stem);

      const bloom = buildPeonyBloom(petalMats[Math.floor(rng() * petalMats.length)], 0.88 + rng() * 0.34);
      bloom.position.set(bx, h, bz);
      bloom.rotation.set(0.25 + (rng() - 0.5) * 0.45, rng() * Math.PI * 2, (rng() - 0.5) * 0.45);
      g.add(bloom);
    }

    plantersGroup.add(g);
  }

  const planterRng = createRng(5502);
  // Front edge z = -2.4 (safe from walking lane z ∈ [-3.9, -2.9] and columns!)
  const frontPlanterXs = [-15.2, -11.9, -10.5, -7.2, -5.8, -3.1, -1.4, 1.4, 3.1, 5.8, 7.2, 10.6, 12.0, 15.2];
  for (let i = 0; i < frontPlanterXs.length; i++) {
    buildPlanter(frontPlanterXs[i], -2.4, i % 3 === 0 ? 'lacquer' : 'celadon', planterRng);
  }
  // Back edge z = -5.0 (keeps Hollow Knight's alcove x ∈ [-8.5, -6.7] wide open!)
  const backPlanterXs = [-15.2, -12.0, -10.4, -6.1, -3.1, -1.5, 1.5, 3.1, 6.0, 7.5, 10.6, 12.0, 15.2];
  for (let i = 0; i < backPlanterXs.length; i++) {
    buildPlanter(backPlanterXs[i], -5.0, i % 2 === 0 ? 'celadon' : 'lacquer', planterRng);
  }

  // ==========================================================================
  // 7. Lotus Pond Water Shader (y = -0.18)
  // ==========================================================================
  const waterUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: SUNSET_DIR.clone() },
    uLanternXs: { value: [...FRONT_LANTERN_XS] },
    uLanternPowers: { value: [1, 1, 1, 1, 1, 1] },
    uLanternGlow: { value: 1.0 },
    uSunsetDepth: { value: 0.0 },
  };

  const waterMat = trackMat(
    new THREE.ShaderMaterial({
      uniforms: waterUniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `
        uniform float uTime;
        varying vec3 vWorldPos;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          wp.y += sin(wp.x * 1.15 + uTime * 1.1) * 0.012
                + cos(wp.z * 1.35 - uTime * 0.9) * 0.010;
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uSunDir;
        uniform float uLanternXs[6];
        uniform float uLanternPowers[6];
        uniform float uLanternGlow;
        uniform float uSunsetDepth;
        varying vec3 vWorldPos;
        varying vec2 vUv;

        void main() {
          vec3 p = vWorldPos;
          vec3 viewDir = normalize(cameraPosition - p);
          float d = clamp(uSunsetDepth, 0.0, 1.0);

          // Layered gentle water ripples -> perturbed normal
          float w1 = sin(p.x * 2.1 + uTime * 1.35 + sin(p.z * 1.5 - uTime * 0.6));
          float w2 = cos(p.z * 2.8 - uTime * 1.05 + cos(p.x * 1.8 + uTime * 0.8));
          float w3 = sin((p.x + p.z) * 3.4 - uTime * 1.65);
          vec3 n = normalize(vec3(w1 * 0.045 + w3 * 0.025, 1.0, w2 * 0.048 - w3 * 0.022));

          vec3 refl = reflect(-viewDir, n);
          float rY = clamp(refl.y, 0.0, 1.0);

          // Reflect the deepening plum-vermilion-gold sunset sky
          vec3 skyZen = mix(vec3(0.16, 0.11, 0.27), vec3(0.08, 0.05, 0.18), d);
          vec3 skyRose = mix(vec3(0.68, 0.27, 0.36), vec3(0.76, 0.16, 0.22), d);
          vec3 skyAmber = mix(vec3(0.95, 0.56, 0.30), vec3(0.98, 0.40, 0.16), d);
          vec3 skyCol = mix(skyAmber, skyRose, smoothstep(0.02, 0.28, rY));
          skyCol = mix(skyCol, skyZen, smoothstep(0.22, 0.68, rY));

          // Deep cel-jade indigo pond base
          vec3 deepCol = mix(vec3(0.08, 0.14, 0.20), vec3(0.06, 0.09, 0.16), d);
          float ndotv = max(dot(n, viewDir), 0.0);
          float fresnel = 0.22 + 0.78 * pow(max(1.0 - ndotv, 0.0001), 2.8);
          vec3 col = mix(deepCol, skyCol, clamp(fresnel * 0.92, 0.0, 0.95));

          // Shimmering sunset disc specular trail
          float sunSpec = max(dot(refl, normalize(uSunDir)), 0.0);
          float sunTrail = pow(max(sunSpec, 0.0001), 28.0) * 1.15
                         + pow(max(sunSpec, 0.0001), 6.0) * 0.22;
          vec3 trailCol = mix(vec3(1.0, 0.78, 0.44), vec3(1.0, 0.56, 0.22), d);
          col += trailCol * sunTrail * (1.0 + 0.24 * d);

          // Warm golden lantern glints reflected across the pond from the front eaves
          float glintSum = 0.0;
          for (int i = 0; i < 6; i++) {
            float dx = p.x - uLanternXs[i];
            float dz = p.z - (-1.45);
            float streak = exp(-(dx * dx) * 1.25) * exp(-abs(dz) * 0.34);
            float rippleMod = 0.62 + 0.38 * sin(p.z * 7.2 - uTime * 2.4 + float(i) * 1.7 + w1 * 1.4);
            glintSum += streak * rippleMod * uLanternPowers[i];
          }
          // Extra warm shimmer under the arched bridge at (9.2, 3.5)
          float bdx = p.x - 9.2;
          float bdz = p.z - 3.5;
          float bridgeShade = exp(-(bdx * bdx) * 0.35 - (bdz * bdz) * 0.55);
          col *= (1.0 - bridgeShade * 0.28);
          col += vec3(1.0, 0.66, 0.28) * glintSum * 0.48 * uLanternGlow;

          // Soft stylized shoreline darkening near pond edge
          float edgeX = min(vUv.x, 1.0 - vUv.x);
          float edgeY = min(vUv.y, 1.0 - vUv.y);
          float edgeDist = min(edgeX, edgeY);
          float shore = smoothstep(0.0, 0.08, edgeDist);
          col = mix(col * 0.68, col, shore);

          // Crisp anime foam rim whisper right at curb
          float rimWhisper = (1.0 - smoothstep(0.0, 0.018, edgeDist)) * (0.55 + 0.45 * sin(p.x * 5.0 + p.z * 4.0 + uTime));
          col += vec3(1.0, 0.84, 0.74) * rimWhisper * 0.16;

          float alpha = mix(0.76, 0.90, clamp(fresnel * 0.65, 0.0, 1.0));
          gl_FragColor = vec4(col, alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    })
  );

  const waterGeo = trackGeo(new THREE.PlaneGeometry(pondW + 0.12, pondD + 0.12, 36, 22));
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.position.set(pondCX, POND_WATER_Y, pondCZ);
  waterMesh.renderOrder = 0;
  waterMesh.name = 'LotusPondWater';
  root.add(waterMesh);

  // ==========================================================================
  // 8. Arched Vermilion Wooden Bridge at (x = +9.2, z = +3.5)
  // ==========================================================================
  const bridgeGroup = new THREE.Group();
  bridgeGroup.name = 'ArchedVermilionBridge';
  bridgeGroup.position.set(9.2, 0, 3.5);
  root.add(bridgeGroup);

  const bSpan = 4.15; // spans local x ∈ [-2.075, +2.075] -> world x ∈ [7.12, 11.27]
  const bWidth = 1.88; // world z ∈ [2.56, 4.44]
  const archHeight = 1.18;
  const bridgeSteps = 18;
  const plankGeo = trackGeo(new THREE.BoxGeometry(0.26, 0.08, bWidth));
  const railSegGeo = trackGeo(new THREE.BoxGeometry(0.28, 0.08, 0.11));

  for (let i = 0; i <= bridgeSteps; i++) {
    const u = i / bridgeSteps;
    const lx = (u - 0.5) * bSpan;
    const ly = 0.08 + Math.sin(u * Math.PI) * archHeight;
    const slope = Math.cos(u * Math.PI) * (archHeight * Math.PI / bSpan);
    const angle = Math.atan(slope);

    const plank = new THREE.Mesh(plankGeo, i % 2 === 0 ? matDarkWood : matLacquerFloor);
    plank.position.set(lx, ly, 0);
    plank.rotation.z = angle;
    plank.castShadow = true;
    plank.receiveShadow = true;
    bridgeGroup.add(plank);

    // Side structural crimson arch stringers
    for (const sz of [-bWidth * 0.48, bWidth * 0.48]) {
      const stringer = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.29, 0.16, 0.13)), matVermilionDark);
      stringer.position.set(lx, ly - 0.07, sz);
      stringer.rotation.z = angle;
      bridgeGroup.add(stringer);

      // Curved handrails
      const topRail = new THREE.Mesh(railSegGeo, matVermilion);
      topRail.position.set(lx, ly + 0.78, sz);
      topRail.rotation.z = angle;
      bridgeGroup.add(topRail);

      const midRail = new THREE.Mesh(railSegGeo, matVermilionDark);
      midRail.position.set(lx, ly + 0.44, sz);
      midRail.rotation.z = angle;
      bridgeGroup.add(midRail);
    }

    // Bridge balusters & golden giboshi finial posts
    if (i % 3 === 0) {
      const isKeyPost = i === 0 || i === bridgeSteps || i === bridgeSteps / 2;
      for (const sz of [-bWidth * 0.48, bWidth * 0.48]) {
        const postH = isKeyPost ? 1.0 : 0.80;
        const post = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(isKeyPost ? 0.13 : 0.09, postH, isKeyPost ? 0.13 : 0.09)),
          matVermilion
        );
        post.position.set(lx, ly + postH * 0.5, sz);
        post.castShadow = true;
        bridgeGroup.add(post);

        if (isKeyPost) {
          const cap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.085, 0.095, 0.06, 10)), matGold);
          cap.position.set(lx, ly + postH + 0.03, sz);
          const bud = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.085, 10, 10)), matGold);
          bud.scale.set(1.0, 1.32, 1.0);
          bud.position.set(lx, ly + postH + 0.14, sz);
          const tip = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.04, 0.09, 8)), matGold);
          tip.position.set(lx, ly + postH + 0.25, sz);
          bridgeGroup.add(cap, bud, tip);
        }
      }
    }
  }

  // Twin curved support piles anchoring the arch gently into the pond bed
  for (const px of [-1.05, 1.05]) {
    for (const pz of [-bWidth * 0.44, bWidth * 0.44]) {
      const pile = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.09, 0.10, 1.55, 10)), matDarkWood);
      pile.position.set(px, -0.15, pz);
      bridgeGroup.add(pile);
    }
  }

  // ==========================================================================
  // 9. 18 Cel-Shaded Lotus Lily Pads (nenúfares) & Lotus Blossoms
  // ==========================================================================
  const lotusGroup = new THREE.Group();
  lotusGroup.name = 'LotusPadsAndBlossoms';
  root.add(lotusGroup);

  const lilyPadGeo = trackGeo(createLilyPadGeometry(0.55));
  const lotusPetalGeo = trackGeo(new THREE.SphereGeometry(0.075, 7, 6));
  lotusPetalGeo.scale(0.68, 1.35, 0.42);
  const lotusPodGeo = trackGeo(new THREE.CylinderGeometry(0.055, 0.038, 0.06, 8));

  function buildLotusBlossom(ivory = false, closed = false) {
    const g = new THREE.Group();
    const pMat = ivory ? matLotusIvory : matLotusPink;
    const outerCount = 8;
    for (let i = 0; i < outerCount; i++) {
      const a = (i / outerCount) * Math.PI * 2;
      const p = new THREE.Mesh(lotusPetalGeo, pMat);
      const tilt = closed ? 0.35 : 0.92;
      p.position.set(Math.cos(a) * (closed ? 0.045 : 0.10), 0.07, Math.sin(a) * (closed ? 0.045 : 0.10));
      p.rotation.y = -a + Math.PI * 0.5;
      p.rotation.x = tilt;
      g.add(p);
    }
    const innerCount = 6;
    for (let i = 0; i < innerCount; i++) {
      const a = (i / innerCount) * Math.PI * 2 + 0.25;
      const p = new THREE.Mesh(lotusPetalGeo, matLotusIvory);
      p.scale.setScalar(0.76);
      p.position.set(Math.cos(a) * (closed ? 0.025 : 0.058), 0.10, Math.sin(a) * (closed ? 0.025 : 0.058));
      p.rotation.y = -a + Math.PI * 0.5;
      p.rotation.x = closed ? 0.18 : 0.48;
      g.add(p);
    }
    const pod = new THREE.Mesh(lotusPodGeo, matPeonyCore);
    pod.position.y = 0.08;
    g.add(pod);
    return g;
  }

  // 18 carefully placed pads — strictly clear of the dry viewing pad & bridge piers
  const padSpecs = [
    [-8.4, 0.3, 0.95, 1],
    [-7.1, 1.4, 1.12, 0],
    [-6.2, 0.2, 0.82, 2],
    [-5.0, 2.7, 1.05, 1],
    [-8.1, 4.1, 1.18, 0],
    [-6.5, 5.2, 0.88, 2],
    [-4.3, 6.8, 1.16, 1],
    [-2.5, 0.8, 0.92, 0],
    [-1.4, 2.1, 1.08, 2],
    [-2.8, 4.6, 1.02, 1],
    [-0.9, 6.2, 0.85, 0],
    [0.8, 1.2, 0.96, 1],
    [1.6, 4.1, 1.14, 0],
    [2.9, 6.7, 1.06, 2],
    [5.1, 5.8, 0.94, 1],
    [6.9, 7.2, 1.08, 0],
    [8.4, 0.6, 0.86, 3],
    [9.4, 6.8, 0.98, 2],
  ];

  const floatingPads = [];
  for (let i = 0; i < LILY_PAD_COUNT; i++) {
    const [px, pz, sc, flowerMode] = padSpecs[i];
    const holder = new THREE.Group();
    holder.position.set(px, POND_WATER_Y + 0.02, pz);
    holder.rotation.y = i * 1.9 + 0.4;

    const padMesh = new THREE.Mesh(lilyPadGeo, matLilyPad);
    padMesh.scale.setScalar(sc);
    padMesh.receiveShadow = true;
    padMesh.renderOrder = 1;
    holder.add(padMesh);

    if (flowerMode === 1 || flowerMode === 2 || flowerMode === 3) {
      const blossom = buildLotusBlossom(flowerMode === 2, flowerMode === 3);
      blossom.position.set(0.06, 0.04, 0.02);
      blossom.scale.setScalar(0.85 + (i % 3) * 0.14);
      blossom.renderOrder = 2;
      holder.add(blossom);
    }

    lotusGroup.add(holder);
    floatingPads.push({
      holder,
      baseY: POND_WATER_Y + 0.02,
      baseRotY: holder.rotation.y,
      phase: i * 0.87,
    });
  }

  // ==========================================================================
  // 10. 6 Orange-Gold Koi Swimming Below Surface (y = -0.26)
  // ==========================================================================
  const koiGroup = new THREE.Group();
  koiGroup.name = 'SwimmingKoi';
  root.add(koiGroup);

  const koiBodyGeo = trackGeo(new THREE.SphereGeometry(0.14, 10, 8));
  koiBodyGeo.scale(0.68, 0.56, 2.35);
  const koiHeadGeo = trackGeo(new THREE.SphereGeometry(0.095, 8, 8));
  koiHeadGeo.scale(0.95, 0.72, 1.1);
  const koiTailGeo = trackGeo(new THREE.ConeGeometry(0.14, 0.34, 4));
  koiTailGeo.scale(0.18, 1.0, 1.0);
  koiTailGeo.rotateX(Math.PI / 2);
  const koiFinGeo = trackGeo(new THREE.ConeGeometry(0.08, 0.22, 4));
  koiFinGeo.scale(1.0, 0.16, 0.8);

  const koiPalettes = [
    { body: 0xf47a24, spot: 0xffd15c },
    { body: 0xffe4b8, spot: 0xe64a24 },
    { body: 0xffad28, spot: 0xf55820 },
    { body: 0xe85a20, spot: 0xfff0d4 },
    { body: 0xff922a, spot: 0xffde6a },
    { body: 0xf8722c, spot: 0xffe8c2 },
  ];

  const koiConfigs = [
    { cx: -4.2, cz: 3.1, rx: 3.6, rz: 2.3, speed: 0.28, phase: 0.0, dir: 1, scale: 1.05 },
    { cx: -5.4, cz: 5.7, rx: 2.9, rz: 1.8, speed: 0.33, phase: 1.8, dir: -1, scale: 0.92 },
    { cx: -1.1, cz: 3.6, rx: 2.5, rz: 2.9, speed: 0.26, phase: 3.2, dir: 1, scale: 1.10 },
    { cx: 1.1, cz: 6.0, rx: 3.4, rz: 1.9, speed: 0.31, phase: 4.5, dir: -1, scale: 0.96 },
    { cx: 4.9, cz: 6.1, rx: 2.6, rz: 1.8, speed: 0.29, phase: 2.3, dir: 1, scale: 0.88 },
    { cx: 8.6, cz: 6.9, rx: 1.6, rz: 1.5, speed: 0.36, phase: 0.9, dir: -1, scale: 0.94 },
  ];

  const koiList = [];
  for (let i = 0; i < KOI_COUNT; i++) {
    const pal = koiPalettes[i % koiPalettes.length];
    const bodyMat = toonMat({ color: pal.body, emissive: 0x3b1804, emissiveIntensity: 0.25 });
    const spotMat = toonMat({ color: pal.spot, emissive: 0x3b2204, emissiveIntensity: 0.20 });

    const fish = new THREE.Group();
    const cfg = koiConfigs[i];
    fish.scale.setScalar(cfg.scale);

    const body = new THREE.Mesh(koiBodyGeo, bodyMat);
    body.renderOrder = -1;
    const head = new THREE.Mesh(koiHeadGeo, spotMat);
    head.position.set(0, 0.01, 0.22);
    head.renderOrder = -1;
    const spot = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.085, 7, 6)), spotMat);
    spot.scale.set(0.85, 0.45, 1.35);
    spot.position.set(0, 0.055, -0.02);
    spot.renderOrder = -1;

    const finL = new THREE.Mesh(koiFinGeo, spotMat);
    finL.position.set(-0.11, -0.01, 0.09);
    finL.rotation.z = -0.25;
    finL.rotation.y = 0.7;
    finL.renderOrder = -1;

    const finR = new THREE.Mesh(koiFinGeo, spotMat);
    finR.position.set(0.11, -0.01, 0.09);
    finR.rotation.z = 0.25;
    finR.rotation.y = -0.7;
    finR.renderOrder = -1;

    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0, -0.28);
    const tail = new THREE.Mesh(koiTailGeo, spotMat);
    tail.position.z = -0.14;
    tail.renderOrder = -1;
    tailPivot.add(tail);

    fish.add(body, head, spot, finL, finR, tailPivot);
    fish.position.set(cfg.cx + cfg.rx, -0.26, cfg.cz);
    koiGroup.add(fish);

    koiList.push({
      fish,
      tailPivot,
      finL,
      finR,
      ...cfg,
    });
  }

  // ==========================================================================
  // 11. Layered Sunset Palace Rooftops & Pagodas (z = -14..-46, y = 9..29)
  // Framing the glowing sunset disc at (12, 18, -110) for Act 4 wide reveal!
  // ==========================================================================
  const skylineGroup = new THREE.Group();
  skylineGroup.name = 'LayeredPalaceSkyline';
  root.add(skylineGroup);

  function buildImperialHall({ x, z, w, d, wallH, tiers = 1, roofMat = matJadeRoof, wallMat = matDistantWall, litWindows = 3 }) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);

    // Tall stone terrace podium behind the corridor
    const podiumH = 4.2;
    const podium = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 2.4, podiumH, d + 2.0)), matDistantWallShade);
    podium.position.y = podiumH * 0.5;
    g.add(podium);

    let currY = podiumH;
    let cw = w;
    let cd = d;
    for (let t = 0; t < tiers; t++) {
      const th = wallH * (t === 0 ? 1.0 : 0.72);
      const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(cw, th, cd)), wallMat);
      body.position.y = currY + th * 0.5;
      g.add(body);

      // Warm backlit palace lattice windows along the south facade
      if (litWindows > 0) {
        const winCount = Math.max(1, litWindows - t);
        const winW = Math.min(2.1, (cw * 0.62) / winCount);
        const winH = th * 0.48;
        const winGeo = trackGeo(new THREE.PlaneGeometry(winW, winH));
        for (let wi = 0; wi < winCount; wi++) {
          const frac = winCount === 1 ? 0.5 : wi / (winCount - 1);
          const wx = (frac - 0.5) * (cw * 0.68);
          const wm = new THREE.Mesh(winGeo, matWindowGlow);
          wm.position.set(wx, currY + th * 0.48, cd * 0.5 + 0.06);
          g.add(wm);
        }
      }

      currY += th;

      const roofH = 2.1 + (tiers - t) * 0.42;
      const rGeo = trackGeo(
        createCurvedRoofGeometry(cw + 4.4, cd + 3.8, roofH, {
          flare: 0.95,
          hipFactor: 0.35,
          segX: 14,
          segZ: 8,
        })
      );
      const roof = new THREE.Mesh(rGeo, roofMat);
      roof.position.y = currY - 0.12;
      g.add(roof);

      // Ridge bar & corner finial accents
      const rBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(cw * 0.78, 0.34, 0.42)), matGold);
      rBar.position.y = currY + roofH - 0.08;
      g.add(rBar);

      currY += roofH * 0.62;
      cw *= 0.74;
      cd *= 0.74;
    }

    // Golden rooftop spire finial on top tier
    if (tiers >= 2) {
      const spireBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.42, 0.9, 8)), matGold);
      spireBase.position.y = currY + 1.45;
      const spireNeedle = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.14, 1.8, 8)), matGold);
      spireNeedle.position.y = currY + 2.65;
      g.add(spireBase, spireNeedle);
    }

    skylineGroup.add(g);
  }

  function buildPagoda({ x, z, baseW = 7.4, tierCount = 5, totalH = 28.5 }) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);

    const podium = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(baseW + 3.2, 4.0, baseW + 3.2)), matDistantWallShade);
    podium.position.y = 2.0;
    g.add(podium);

    let currY = 4.0;
    const stepH = (totalH - 7.8) / tierCount;
    for (let t = 0; t < tierCount; t++) {
      const frac = t / Math.max(1, tierCount - 1);
      const tw = baseW * (1 - frac * 0.44);
      const wall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(tw, stepH * 0.66, tw)), matDistantWall);
      wall.position.y = currY + stepH * 0.33;
      g.add(wall);

      // Glowing balcony window dot
      const win = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(tw * 0.28, stepH * 0.34)), matWindowGlow);
      win.position.set(0, currY + stepH * 0.32, tw * 0.5 + 0.05);
      g.add(win);

      currY += stepH * 0.64;

      const rH = 1.65 - frac * 0.35;
      const rGeo = trackGeo(
        createCurvedRoofGeometry(tw + 4.0, tw + 4.0, rH, {
          flare: 1.05,
          hipFactor: 0.45,
          segX: 12,
          segZ: 10,
        })
      );
      const roof = new THREE.Mesh(rGeo, t % 2 === 0 ? matJadeRoof : matSlateRoof);
      roof.position.y = currY - 0.14;
      g.add(roof);

      currY += rH * 0.44;
    }

    // Tall golden pagoda sōrin spire
    const spire = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.26, 4.2, 8)), matGold);
    spire.position.y = currY + 2.4;
    g.add(spire);
    for (let r = 0; r < 5; r++) {
      const ring = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.32 - r * 0.035, 0.05, 6, 10)), matGold);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = currY + 1.05 + r * 0.44;
      g.add(ring);
    }

    skylineGroup.add(g);
  }

  // Mid-ground gallery roofs right behind the corridor (z = -15..-22)
  buildImperialHall({ x: -19, z: -17, w: 14, d: 6.5, wallH: 4.5, tiers: 1, roofMat: matJadeRoof, litWindows: 3 });
  buildImperialHall({ x: 0, z: -19, w: 16, d: 6.0, wallH: 3.6, tiers: 1, roofMat: matSlateRoof, litWindows: 4 });
  buildImperialHall({ x: 18, z: -16, w: 13, d: 6.5, wallH: 4.6, tiers: 1, roofMat: matJadeRoof, litWindows: 3 });

  // Grand silhouetted multi-tier halls & pagodas (z = -28..-46, x ∈ [-36, +36])
  // Leaves an open golden sunset corridor framing SUNSET_POS (12, 18, -110)!
  buildImperialHall({ x: -13.5, z: -34, w: 15.5, d: 8.5, wallH: 5.4, tiers: 2, roofMat: matJadeRoof, litWindows: 4 });
  buildImperialHall({ x: -30.0, z: -29, w: 11.5, d: 7.5, wallH: 5.2, tiers: 2, roofMat: matSlateRoof, litWindows: 2 });
  buildImperialHall({ x: 30.5, z: -30, w: 12.0, d: 7.5, wallH: 4.8, tiers: 2, roofMat: matJadeRoof, litWindows: 3 });
  buildPagoda({ x: 21.5, z: -42, baseW: 7.6, tierCount: 5, totalH: 29.0 });
  buildPagoda({ x: -26.5, z: -44, baseW: 6.8, tierCount: 4, totalH: 23.0 });

  // Distant palace enclosure wall connecting skyline bases
  const wallBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(82, 5.2, 1.4)), matDistantWallShade);
  wallBack.position.set(0, 2.6, -14.2);
  skylineGroup.add(wallBack);
  const wallCap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(82.4, 0.46, 1.9)), matJadeRoofDark);
  wallCap.position.set(0, 5.35, -14.2);
  skylineGroup.add(wallCap);

  // Subtle silhouetted garden pine/blossom crowns behind the distant wall
  const treeMat = toonMat({ color: 0x2c2032 });
  const blossomTreeMat = toonMat({ color: 0x8e4256 });
  const crownGeo = trackGeo(new THREE.DodecahedronGeometry(2.4, 1));
  const treeSpecs = [
    [-25, -15.5, 6.2, 1.15, false],
    [-11, -14.8, 6.8, 1.25, true],
    [10.2, -14.8, 6.0, 1.05, true],
    [25.5, -15.5, 7.2, 1.32, false],
  ];
  for (const [tx, tz, ty, ts, pink] of treeSpecs) {
    const tMesh = new THREE.Mesh(crownGeo, pink ? blossomTreeMat : treeMat);
    tMesh.position.set(tx, ty, tz);
    tMesh.scale.set(ts * 1.2, ts * 0.72, ts);
    skylineGroup.add(tMesh);
  }

  // ==========================================================================
  // 12. Continuous Instanced Falling Blossom Petals (420 petals)
  // ==========================================================================
  const petalGeo = trackGeo(createPetalGeometry());
  const petalMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
    })
  );
  const petalMesh = new THREE.InstancedMesh(petalGeo, petalMat, PETAL_COUNT);
  petalMesh.name = 'FallingBlossomPetals';
  petalMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  petalMesh.frustumCulled = false;

  const petalPalette = [
    new THREE.Color(0xffb8cc), // soft sakura pink
    new THREE.Color(0xffd8e4), // pale blush pink
    new THREE.Color(0xffffff), // pure white blossom
    new THREE.Color(0xffe6dc), // warm cream-blush white
  ];
  const pRng = createRng(8842);
  const petalState = new Array(PETAL_COUNT);

  const P_MIN_X = -22;
  const P_SPAN_X = 44;
  const P_MIN_Y = -0.1;
  const P_SPAN_Y = 12.2;
  const P_MIN_Z = -13;
  const P_SPAN_Z = 24;

  for (let i = 0; i < PETAL_COUNT; i++) {
    petalState[i] = {
      x: P_MIN_X + pRng() * P_SPAN_X,
      y: P_MIN_Y + pRng() * P_SPAN_Y,
      z: P_MIN_Z + pRng() * P_SPAN_Z,
      fallSpeed: 0.42 + pRng() * 0.56,
      driftX: -0.55 - pRng() * 0.65,
      driftZ: 0.14 + (pRng() - 0.5) * 0.45,
      rx: pRng() * Math.PI * 2,
      ry: pRng() * Math.PI * 2,
      rz: pRng() * Math.PI * 2,
      vrx: (pRng() - 0.5) * 2.4,
      vry: (pRng() - 0.5) * 2.2,
      vrz: (pRng() - 0.5) * 2.8,
      scale: 0.72 + pRng() * 0.92,
      phase: pRng() * Math.PI * 2,
      swayAmp: 0.35 + pRng() * 0.55,
    };
    petalMesh.setColorAt(i, petalPalette[i % petalPalette.length]);
  }
  if (petalMesh.instanceColor) petalMesh.instanceColor.needsUpdate = true;
  root.add(petalMesh);

  // ==========================================================================
  // 12b. Warm Golden Chorus Sparkle Glints (140 upward-drifting glints)
  // ==========================================================================
  const SPARKLE_COUNT = 140;
  const sparklePositions = new Float32Array(SPARKLE_COUNT * 3);
  const sparkleColors = new Float32Array(SPARKLE_COUNT * 3);
  const sparklePhases = new Float32Array(SPARKLE_COUNT);
  const sparkleSpeeds = new Float32Array(SPARKLE_COUNT);
  const sparkleSizes = new Float32Array(SPARKLE_COUNT);
  const sparkleHeights = new Float32Array(SPARKLE_COUNT);

  const sparklePalette = [
    new THREE.Color(0xffe49e), // warm gold
    new THREE.Color(0xffcf6e), // rich lantern gold
    new THREE.Color(0xfff0e6), // blush-white glint
    new THREE.Color(0xffd2de), // soft sakura-gold shimmer
  ];
  const sRng = createRng(9102);

  for (let i = 0; i < SPARKLE_COUNT; i++) {
    const zone = i % 3;
    let sx, sy, sz, spanY;
    if (zone === 0) {
      // Across lotus pond
      sx = -10.5 + sRng() * 22.0;
      sy = 0.05 + sRng() * 6.5;
      sz = -1.2 + sRng() * 10.4;
      spanY = 6.8;
    } else if (zone === 1) {
      // Along crimson corridor eaves
      sx = -16.5 + sRng() * 33.0;
      sy = 1.6 + sRng() * 6.2;
      sz = -5.2 + sRng() * 4.4;
      spanY = 6.5;
    } else {
      // Floating above curved jade rooftops
      sx = -22.0 + sRng() * 44.0;
      sy = 4.2 + sRng() * 9.5;
      sz = -18.5 + sRng() * 12.5;
      spanY = 9.5;
    }
    sparklePositions[i * 3 + 0] = sx;
    sparklePositions[i * 3 + 1] = sy;
    sparklePositions[i * 3 + 2] = sz;

    const col = sparklePalette[i % sparklePalette.length];
    sparkleColors[i * 3 + 0] = col.r;
    sparkleColors[i * 3 + 1] = col.g;
    sparkleColors[i * 3 + 2] = col.b;

    sparklePhases[i] = sRng() * Math.PI * 2;
    sparkleSpeeds[i] = 0.36 + sRng() * 0.58;
    sparkleSizes[i] = 16.0 + sRng() * 24.0;
    sparkleHeights[i] = spanY;
  }

  const sparkleGeo = trackGeo(new THREE.BufferGeometry());
  sparkleGeo.setAttribute('position', new THREE.BufferAttribute(sparklePositions, 3));
  sparkleGeo.setAttribute('aColor', new THREE.BufferAttribute(sparkleColors, 3));
  sparkleGeo.setAttribute('aPhase', new THREE.BufferAttribute(sparklePhases, 1));
  sparkleGeo.setAttribute('aSpeed', new THREE.BufferAttribute(sparkleSpeeds, 1));
  sparkleGeo.setAttribute('aSize', new THREE.BufferAttribute(sparkleSizes, 1));
  sparkleGeo.setAttribute('aSpanY', new THREE.BufferAttribute(sparkleHeights, 1));

  const sparkleUniforms = {
    uTime: { value: 0 },
    uIntensity: { value: 0 },
  };

  const sparkleMat = trackMat(
    new THREE.ShaderMaterial({
      uniforms: sparkleUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        uniform float uTime;
        attribute vec3 aColor;
        attribute float aPhase;
        attribute float aSpeed;
        attribute float aSize;
        attribute float aSpanY;
        varying vec3 vColor;
        varying float vTwinkle;

        void main() {
          vec3 p = position;
          float drift = mod(uTime * aSpeed + aPhase * 1.4, aSpanY);
          float life = drift / aSpanY;
          p.y += drift - aSpanY * 0.32;
          p.x += sin(uTime * 0.85 + aPhase * 1.7 + p.y * 0.45) * 0.45;
          p.z += cos(uTime * 0.68 + aPhase * 1.3 + p.x * 0.25) * 0.35;

          float lifeFade = sin(life * 3.14159265);
          float pulse = 0.52 + 0.48 * sin(uTime * 3.4 + aPhase * 4.7);
          vTwinkle = lifeFade * pulse;
          vColor = aColor;

          vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = aSize * (0.65 + 0.55 * pulse) * (18.0 / max(-mvPosition.z, 3.0));
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uIntensity;
        varying vec3 vColor;
        varying float vTwinkle;

        void main() {
          vec2 uv = gl_PointCoord * 2.0 - 1.0;
          float dist = length(uv);
          if (dist > 1.0) discard;

          // Soft radial glow + crisp anime 4-point star glint
          float core = exp(-dist * dist * 8.5);
          float halo = pow(max(1.0 - dist, 0.0), 2.4) * 0.55;
          float rayX = exp(-abs(uv.y) * 14.0) * max(1.0 - abs(uv.x), 0.0);
          float rayY = exp(-abs(uv.x) * 14.0) * max(1.0 - abs(uv.y), 0.0);
          float star = (rayX + rayY) * 0.72;

          float alpha = clamp((core + halo + star) * vTwinkle * uIntensity, 0.0, 1.0);
          vec3 col = vColor * (0.95 + core * 0.65);

          gl_FragColor = vec4(col, alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    })
  );

  const sparklePoints = new THREE.Points(sparkleGeo, sparkleMat);
  sparklePoints.name = 'ChorusSparkleGlints';
  sparklePoints.frustumCulled = false;
  sparklePoints.visible = false;
  root.add(sparklePoints);

  // ==========================================================================
  // 13. Lighting (inside root)
  // ==========================================================================
  const sunLight = new THREE.DirectionalLight(0xffb878, 1.75);
  sunLight.position.set(18, 22, -26);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 75;
  sunLight.shadow.camera.left = -22;
  sunLight.shadow.camera.right = 22;
  sunLight.shadow.camera.top = 18;
  sunLight.shadow.camera.bottom = -14;
  sunLight.shadow.bias = -0.0005;
  root.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(0xf2a08a, 0x3b2434, 0.95);
  root.add(hemiLight);

  // Moody warm alcove point light right above Hollow Knight
  const alcoveLight = new THREE.PointLight(0xff9c42, 2.6, 10);
  alcoveLight.position.set(-7.6, 2.65, -4.35);
  root.add(alcoveLight);

  // Gentle corridor warm bounce light
  const corridorBounceLight = new THREE.PointLight(0xffb266, 1.4, 24);
  corridorBounceLight.position.set(0, 3.0, -2.2);
  root.add(corridorBounceLight);

  // ==========================================================================
  // Allocation-Free Scratch Objects for update(t, dt, meta)
  // ==========================================================================
  const scratchObj = new THREE.Object3D();
  const SUN_COLOR_BASE = new THREE.Color(0xffb878);
  const SUN_COLOR_DEEP = new THREE.Color(0xff7238);
  const HEMI_SKY_BASE = new THREE.Color(0xf2a08a);
  const HEMI_SKY_DEEP = new THREE.Color(0xd66876);
  const HEMI_GND_BASE = new THREE.Color(0x3b2434);
  const HEMI_GND_DEEP = new THREE.Color(0x281426);
  const BOUNCE_COLOR_BASE = new THREE.Color(0xffb266);
  const BOUNCE_COLOR_DEEP = new THREE.Color(0xff803a);
  const SUN_HALO_BASE = new THREE.Color(0xffc878);
  const SUN_HALO_DEEP = new THREE.Color(0xff7e3a);
  const STONE_FLAME_DIM = new THREE.Color(0x4b2f24);
  const STONE_FLAME_LIT = new THREE.Color(0xffd27d);
  const SILK_COL_DIM = new THREE.Color(0x633b34);
  const SILK_COL_LIT = new THREE.Color(0xffffff);
  const SILK_ALCOVE_DIM = new THREE.Color(0x582624);
  const SILK_ALCOVE_LIT = new THREE.Color(0xffeae4);
  let lastT = null;

  // Populate initial petal instance matrices immediately
  for (let i = 0; i < PETAL_COUNT; i++) {
    const ps = petalState[i];
    scratchObj.position.set(ps.x, ps.y, ps.z);
    scratchObj.rotation.set(ps.rx, ps.ry, ps.rz);
    scratchObj.scale.setScalar(ps.scale);
    scratchObj.updateMatrix();
    petalMesh.setMatrixAt(i, scratchObj.matrix);
  }
  petalMesh.instanceMatrix.needsUpdate = true;

  function update(t, dt, meta) {
    const time = typeof t === 'number' && Number.isFinite(t) ? t : 0;
    let delta;
    if (typeof dt === 'number' && Number.isFinite(dt) && dt >= 0) {
      delta = Math.min(dt, 0.1);
    } else if (lastT !== null) {
      delta = Math.max(0, Math.min(time - lastT, 0.1));
    } else {
      delta = 0.016;
    }
    lastT = time;

    const petalIntensity =
      meta && typeof meta.petalIntensity === 'number' && Number.isFinite(meta.petalIntensity)
        ? Math.max(0, meta.petalIntensity)
        : 1.0;
    const lanternGlow =
      meta && typeof meta.lanternGlow === 'number' && Number.isFinite(meta.lanternGlow)
        ? Math.max(0.2, meta.lanternGlow)
        : 1.0;
    const lanternPower =
      meta && typeof meta.lanternPower === 'number' && Number.isFinite(meta.lanternPower)
        ? Math.max(0, meta.lanternPower)
        : 1.0;
    const sunsetBoost =
      meta && typeof meta.sunsetBoost === 'number' && Number.isFinite(meta.sunsetBoost)
        ? Math.max(0.4, meta.sunsetBoost)
        : 1.0;
    const sunsetDepth =
      meta && typeof meta.sunsetDepth === 'number' && Number.isFinite(meta.sunsetDepth)
        ? clamp01(meta.sunsetDepth)
        : 0.0;
    const windStrength =
      meta && typeof meta.windStrength === 'number' && Number.isFinite(meta.windStrength)
        ? Math.max(0.05, meta.windStrength)
        : 1.0;
    const chorusSparkle =
      meta && typeof meta.chorusSparkle === 'number' && Number.isFinite(meta.chorusSparkle)
        ? clamp01(meta.chorusSparkle)
        : 0.0;

    // Update sky & water sunset progression
    skyUniforms.uTime.value = time;
    skyUniforms.uSunsetBoost.value = sunsetBoost;
    skyUniforms.uSunsetDepth.value = sunsetDepth;
    waterUniforms.uTime.value = time;
    waterUniforms.uLanternGlow.value = lanternGlow;
    waterUniforms.uSunsetDepth.value = sunsetDepth;

    // Deepen directional sunset light, hemisphere fill, sun halo, and corridor bounce
    sunLight.color.copy(SUN_COLOR_BASE).lerp(SUN_COLOR_DEEP, sunsetDepth);
    sunLight.intensity = (1.75 + 0.30 * sunsetDepth) * (0.85 + 0.15 * clamp01(sunsetBoost * 0.85));
    hemiLight.color.copy(HEMI_SKY_BASE).lerp(HEMI_SKY_DEEP, sunsetDepth);
    hemiLight.groundColor.copy(HEMI_GND_BASE).lerp(HEMI_GND_DEEP, sunsetDepth);
    corridorBounceLight.color.copy(BOUNCE_COLOR_BASE).lerp(BOUNCE_COLOR_DEEP, sunsetDepth);
    sunHalo.material.color.copy(SUN_HALO_BASE).lerp(SUN_HALO_DEEP, sunsetDepth);
    sunHalo.material.opacity = 0.42 + 0.18 * sunsetDepth;

    // Staggered lantern ignition along corridor length (0.15 -> 1.0 over 0-15s)
    const ign = clamp01((lanternPower - 0.15) / 0.85);
    const baseFloor = lanternPower < 0.15 ? lanternPower : 0.15;
    const boostMult = lanternPower > 1.0 ? lanternPower : 1.0;

    const breeze = Math.min(2.3, 0.45 + 0.62 * windStrength);
    for (let i = 0; i < lanternSwayTargets.length; i++) {
      const lt = lanternSwayTargets[i];
      lt.pivot.rotation.z = Math.sin(time * 0.95 + lt.phase) * lt.amp * breeze;
      lt.pivot.rotation.x = Math.cos(time * 0.72 + lt.phase * 1.3) * lt.amp * 0.55 * breeze;
      lt.tasselPivot.rotation.z = Math.sin(time * 1.55 + lt.phase + 0.8) * lt.amp * 2.2 * breeze;
    }

    const lanternPowerArr = waterUniforms.uLanternPowers.value;
    let corridorPowerSum = 0.0;
    let corridorCount = 0;

    for (let i = 0; i < silkLanternEntries.length; i++) {
      const le = silkLanternEntries[i];
      const start = le.order * 0.70;
      const rawP = clamp01((ign - start) / 0.30);
      const smoothP = rawP * rawP * (3.0 - 2.0 * rawP);
      const igniteSpark = Math.sin(smoothP * Math.PI) * 0.10 * Math.sin(time * 16.0 + le.phase);
      const localLit = Math.max(0, (baseFloor + (1.0 - baseFloor) * smoothP) * boostMult + igniteSpark);
      const breath = 0.95 + 0.05 * Math.sin(time * 4.1 + le.phase) + 0.025 * Math.sin(time * 9.3 + le.phase * 1.7);
      const litWithGlow = localLit * lanternGlow * breath;
      le.localPower = localLit;

      const visT = clamp01((localLit - 0.12) / 0.88);
      if (le.moody) {
        le.silkMat.color.copy(SILK_ALCOVE_DIM).lerp(SILK_ALCOVE_LIT, visT);
        le.silkMat.emissiveIntensity = 0.08 + 1.18 * litWithGlow;
        le.haloMat.opacity = Math.min(1.0, 0.84 * litWithGlow);
      } else {
        le.silkMat.color.copy(SILK_COL_DIM).lerp(SILK_COL_LIT, visT);
        le.silkMat.emissiveIntensity = 0.06 + 1.04 * litWithGlow;
        le.haloMat.opacity = Math.min(1.0, 0.64 * litWithGlow);
      }
      const haloScale = le.baseHaloScale * (0.36 + 0.64 * clamp01(localLit)) * (0.97 + 0.03 * breath);
      le.halo.scale.set(haloScale, haloScale, 1);

      if (le.frontIndex >= 0) {
        lanternPowerArr[le.frontIndex] = localLit;
        corridorPowerSum += localLit;
        corridorCount++;
      }
    }

    // Floor light pools follow their paired lantern sequentially
    for (let i = 0; i < floorPoolEntries.length; i++) {
      const fp = floorPoolEntries[i];
      const f = 0.96 + 0.04 * Math.sin(time * 3.8 + fp.entry.phase);
      fp.mat.opacity = Math.min(1.0, fp.baseOpacity * fp.entry.localPower * lanternGlow * f);
    }

    // Pond stone tōrō lanterns ignite along the same spatial corridor sweep
    for (let i = 0; i < stoneLanternEntries.length; i++) {
      const st = stoneLanternEntries[i];
      const start = st.order * 0.70;
      const rawP = clamp01((ign - start) / 0.30);
      const smoothP = rawP * rawP * (3.0 - 2.0 * rawP);
      const localLit = Math.max(0, (baseFloor + (1.0 - baseFloor) * smoothP) * boostMult);
      const breath = 0.94 + 0.06 * Math.sin(time * 4.7 + st.phase);
      const visT = clamp01((localLit - 0.12) / 0.88);
      st.flameMat.color.copy(STONE_FLAME_DIM).lerp(STONE_FLAME_LIT, visT);
      st.glowMat.opacity = Math.min(1.0, 0.62 * localLit * lanternGlow * breath);
      const gs = st.baseScale * (0.32 + 0.68 * clamp01(localLit));
      st.glow.scale.set(gs, gs, 1);
    }

    const flicker = 0.95 + 0.05 * Math.sin(time * 4.3) + 0.025 * Math.sin(time * 9.7);
    const avgCorridorLit = corridorCount > 0 ? corridorPowerSum / corridorCount : lanternPower;
    alcoveLight.intensity = 2.6 * alcoveLanternEntry.localPower * lanternGlow * flicker;
    corridorBounceLight.intensity =
      1.4 * avgCorridorLit * lanternGlow * (1.0 + 0.18 * sunsetDepth) * (0.97 + 0.03 * Math.sin(time * 2.1));

    // Warm golden chorus sparkle glints (50-72s estribillo)
    sparkleUniforms.uTime.value = time;
    sparkleUniforms.uIntensity.value = chorusSparkle;
    sparklePoints.visible = chorusSparkle > 0.001;

    // Gently bobbing lotus pads & blossoms
    for (let i = 0; i < floatingPads.length; i++) {
      const fp = floatingPads[i];
      fp.holder.position.y = fp.baseY + Math.sin(time * 1.15 + fp.phase) * 0.015;
      fp.holder.rotation.x = Math.sin(time * 0.85 + fp.phase) * 0.032;
      fp.holder.rotation.z = Math.cos(time * 0.78 + fp.phase * 1.1) * 0.032;
    }

    // Swimming orange-gold koi beneath the surface (allocation-free)
    for (let i = 0; i < koiList.length; i++) {
      const k = koiList[i];
      const ang = time * k.speed * k.dir + k.phase;
      const x = k.cx + Math.cos(ang) * k.rx;
      const z = k.cz + Math.sin(ang) * k.rz;
      const dx = -Math.sin(ang) * k.rx * k.dir;
      const dz = Math.cos(ang) * k.rz * k.dir;
      k.fish.position.set(x, -0.26 + Math.sin(time * 1.6 + k.phase) * 0.01, z);
      k.fish.rotation.y = Math.atan2(dx, dz);

      const swimWag = Math.sin(time * 5.2 + k.phase * 2.0);
      k.tailPivot.rotation.y = swimWag * 0.36;
      k.finL.rotation.y = 0.65 + swimWag * 0.18;
      k.finR.rotation.y = -0.65 - swimWag * 0.18;
    }

    // Update 420 instanced falling pink & white blossom petals (allocation-free)
    const speedScale = 0.42 + petalIntensity * 0.58;
    const windCurl = 0.45 + windStrength * 0.85;
    const spinScale = 0.55 + windStrength * 0.75;
    const gustLift = windStrength > 1.2 ? (windStrength - 1.2) * 0.24 : 0.0;
    const visScale = petalIntensity <= 0.01 ? 0.0 : clamp01(0.55 + petalIntensity * 0.45);
    const activeCount = Math.min(PETAL_COUNT, Math.max(0, Math.round(PETAL_COUNT * clamp01(petalIntensity * 0.92))));

    for (let i = 0; i < PETAL_COUNT; i++) {
      const ps = petalState[i];
      const curlA = Math.sin(time * (1.1 + 0.35 * windStrength) + ps.phase + ps.y * 0.42);
      const curlB = Math.cos(time * (0.85 + 0.28 * windStrength) + ps.phase * 1.3 + ps.x * 0.21);
      const gustWave = Math.sin(time * 1.9 + ps.z * 0.28 + ps.phase);

      ps.y -= (ps.fallSpeed * speedScale - gustLift * (0.35 + 0.65 * gustWave)) * delta;
      ps.x += (ps.driftX * windStrength + curlA * ps.swayAmp * windCurl) * delta;
      ps.z += (ps.driftZ * (0.7 + 0.5 * windStrength) + curlB * ps.swayAmp * 0.52 * windCurl) * delta;
      ps.rx += ps.vrx * spinScale * delta;
      ps.ry += ps.vry * spinScale * delta;
      ps.rz += ps.vrz * spinScale * delta;

      // Seamless loop wrapping across corridor, pond, and rooftop horizon
      if (ps.y < P_MIN_Y) ps.y += P_SPAN_Y;
      else if (ps.y > P_MIN_Y + P_SPAN_Y) ps.y -= P_SPAN_Y;
      if (ps.x < P_MIN_X) ps.x += P_SPAN_X;
      else if (ps.x > P_MIN_X + P_SPAN_X) ps.x -= P_SPAN_X;
      if (ps.z < P_MIN_Z) ps.z += P_SPAN_Z;
      else if (ps.z > P_MIN_Z + P_SPAN_Z) ps.z -= P_SPAN_Z;

      scratchObj.position.set(ps.x, ps.y, ps.z);
      scratchObj.rotation.set(ps.rx, ps.ry, ps.rz);
      const s = i < activeCount ? ps.scale * visScale : 0.0;
      scratchObj.scale.setScalar(s);
      scratchObj.updateMatrix();
      petalMesh.setMatrixAt(i, scratchObj.matrix);
    }
    petalMesh.instanceMatrix.needsUpdate = true;
  }

  function dispose() {
    for (const g of disposables.geometries) g.dispose();
    for (const m of disposables.materials) m.dispose();
    for (const tex of disposables.textures) tex.dispose();
    disposables.geometries.clear();
    disposables.materials.clear();
    disposables.textures.clear();
  }

  return { root, update, dispose };
}

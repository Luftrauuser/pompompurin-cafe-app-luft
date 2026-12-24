import * as THREE from 'three';

// ============================================================================
// SMORS CAFE — Haikyuu!! Epic Volleyball Spike: Gym Environment & Lighting
// ES Module for Three.js 0.160.0
//
// Shared World Coordinates:
//   y = 0                    : Polished honey-amber hardwood parquet floor
//   x ∈ [-9.0, +9.0]         : Court length bounds (z ∈ [-4.6, +4.6] width)
//   x = ±3.0                 : Attack lines
//   x = 0, z ∈ [-5.2, +5.2]  : Net (top tape y = 2.45, bottom tape y = 1.42)
//   (0, 0..2.65, ±5.2)       : Padded steel tension posts
//   z = -11.4, y = 6.2..9.8  : High sunlit clerestory windows (beams -> +Z)
//   (-2.8, 0, +6.6)          : Wooden team bench (seat top y = 0.42)
//   z = +8.2..+11.0          : Stepped wooden bleachers
//   (0.0, 0, -5.65)          : Referee stand (Cinnamoroll above at (0,3.15,-5.1))
//   (-0.85, 3.35, +0.55)     : Spike impact point (t = 64.0s)
// ============================================================================

const SPIKE_IMPACT_POS = new THREE.Vector3(-0.85, 3.35, 0.55);
const SPIKE_IMPACT_TIME = 64.0;
const SPIKE_GLOW_START = 63.6;
const APPROACH_START = 44.0;
const APPROACH_END = 48.0;
const BALL_FLOOR_IMPACT_TIME = 70.5;
const GYM_WIDTH = 29;   // x: -14.5 .. +14.5
const GYM_DEPTH = 23;   // z: -11.5 .. +11.5
const GYM_WALL_H = 11.5;

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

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
// Canvas & Texture Helpers
// ============================================================================
function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d') };
}

function createCanvasTex(canvas, {
  srgb = true,
  wrapS = THREE.ClampToEdgeWrapping,
  wrapT = THREE.ClampToEdgeWrapping,
  repeatX = 1,
  repeatY = 1,
  anisotropy = 4,
} = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = wrapS;
  tex.wrapT = wrapT;
  if (repeatX !== 1 || repeatY !== 1) tex.repeat.set(repeatX, repeatY);
  if (srgb && 'SRGBColorSpace' in THREE) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createContactShadowTexture() {
  const size = 128;
  const { canvas, ctx } = makeCanvas(size, size);
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0.0, 'rgba(42, 22, 8, 0.44)');
  g.addColorStop(0.45, 'rgba(42, 22, 8, 0.24)');
  g.addColorStop(0.78, 'rgba(42, 22, 8, 0.08)');
  g.addColorStop(1.0, 'rgba(42, 22, 8, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return createCanvasTex(canvas, { srgb: true, anisotropy: 1 });
}

// High-detail polished honey-amber hardwood parquet + crisp volleyball lines
function createParquetTextures() {
  const W = 2048;
  const H = 1624; // Matches 29 : 23 aspect closely
  const { canvas: colCanvas, ctx: cctx } = makeCanvas(W, H);
  const { canvas: roughCanvas, ctx: rctx } = makeCanvas(1024, 812);
  const rng = createRng(19042026);

  const worldToU = (x) => ((x + GYM_WIDTH * 0.5) / GYM_WIDTH) * W;
  const worldToV = (z) => ((z + GYM_DEPTH * 0.5) / GYM_DEPTH) * H;

  // Base apron fill (slightly deeper warm maple-amber)
  cctx.fillStyle = '#bd7b39';
  cctx.fillRect(0, 0, W, H);

  rctx.fillStyle = '#4c4c4c'; // ~0.30 roughness
  rctx.fillRect(0, 0, roughCanvas.width, roughCanvas.height);

  // Parquet wood strips running along X (classic Japanese high school gym)
  const rows = 58;
  const rowH = H / rows;
  const apronPalette = ['#b87433', '#c47e39', '#aa6a2d', '#c98541', '#b26f30'];
  const courtPalette = ['#dfa052', '#e6ab61', '#d69447', '#ecba70', '#d18e42', '#e2a357'];

  const courtX0 = worldToU(-9.0);
  const courtX1 = worldToU(9.0);
  const courtZ0 = worldToV(-4.6);
  const courtZ1 = worldToV(4.6);

  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    let x = -((rng() * 140) | 0);
    while (x < W) {
      const plankW = 90 + rng() * 140;
      const cx = x + plankW * 0.5;
      const cy = y + rowH * 0.5;
      const inCourt = cx >= courtX0 && cx <= courtX1 && cy >= courtZ0 && cy <= courtZ1;

      const palette = inCourt ? courtPalette : apronPalette;
      const baseHex = palette[(rng() * palette.length) | 0];
      cctx.fillStyle = baseHex;
      cctx.fillRect(x, y, plankW + 0.6, rowH + 0.6);

      // Subtle warm/cool plank tint shift
      const shift = (rng() - 0.5) * 0.08;
      cctx.fillStyle = shift > 0
        ? `rgba(255, 240, 200, ${shift.toFixed(3)})`
        : `rgba(70, 36, 10, ${(-shift).toFixed(3)})`;
      cctx.fillRect(x, y, plankW + 0.6, rowH + 0.6);

      // Fine wood grain streaks
      cctx.fillStyle = 'rgba(110, 58, 18, 0.09)';
      const grainCount = 3 + ((rng() * 3) | 0);
      for (let g = 0; g < grainCount; g++) {
        const gy = y + rng() * (rowH - 2);
        const gh = 0.8 + rng() * 1.4;
        cctx.fillRect(x, gy, plankW, gh);
      }
      cctx.fillStyle = 'rgba(255, 224, 165, 0.07)';
      cctx.fillRect(x, y + rowH * 0.25, plankW, 1.3);

      // Roughness variation per plank so sunlight glints across individual strips
      const rv = Math.round(56 + rng() * 34); // 0.22..0.35 roughness
      rctx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rctx.fillRect(
        (x / W) * roughCanvas.width,
        (y / H) * roughCanvas.height,
        ((plankW + 0.5) / W) * roughCanvas.width,
        ((rowH + 0.5) / H) * roughCanvas.height
      );

      // Plank vertical end seam
      cctx.fillStyle = 'rgba(72, 36, 12, 0.34)';
      cctx.fillRect(x, y, 1.2, rowH);

      x += plankW;
    }

    // Horizontal strip seam
    cctx.fillStyle = 'rgba(78, 40, 12, 0.28)';
    cctx.fillRect(0, y, W, 1.1);
  }

  // Distinct warm court inner sheen (slightly brighter, newly waxed playing rectangle)
  const courtGrad = cctx.createLinearGradient(0, courtZ0, 0, courtZ1);
  courtGrad.addColorStop(0.0, 'rgba(255, 232, 178, 0.14)');
  courtGrad.addColorStop(0.5, 'rgba(255, 244, 210, 0.19)');
  courtGrad.addColorStop(1.0, 'rgba(255, 224, 165, 0.10)');
  cctx.fillStyle = courtGrad;
  cctx.fillRect(courtX0, courtZ0, courtX1 - courtX0, courtZ1 - courtZ0);

  // Subtle sunlit reflection bands sweeping diagonally from the -Z clerestory windows
  cctx.save();
  for (let i = 0; i < 6; i++) {
    const bx = worldToU(-8.5 + i * 3.4);
    const bw = (2.1 / GYM_WIDTH) * W;
    const rg = cctx.createLinearGradient(bx, worldToV(-7.0), bx + 90, worldToV(5.6));
    rg.addColorStop(0.0, 'rgba(255, 236, 185, 0.0)');
    rg.addColorStop(0.35, 'rgba(255, 238, 188, 0.13)');
    rg.addColorStop(0.75, 'rgba(255, 228, 160, 0.08)');
    rg.addColorStop(1.0, 'rgba(255, 215, 130, 0.0)');
    cctx.fillStyle = rg;
    cctx.beginPath();
    cctx.moveTo(bx - bw * 0.5, worldToV(-7.2));
    cctx.lineTo(bx + bw * 0.5, worldToV(-7.2));
    cctx.lineTo(bx + bw * 0.65 + 70, worldToV(5.8));
    cctx.lineTo(bx - bw * 0.35 + 70, worldToV(5.8));
    cctx.closePath();
    cctx.fill();
  }
  cctx.restore();

  // Crisp subtle apron vignette near outer walls
  const edgeTop = cctx.createLinearGradient(0, 0, 0, worldToV(-7.8));
  edgeTop.addColorStop(0, 'rgba(56, 30, 10, 0.35)');
  edgeTop.addColorStop(1, 'rgba(56, 30, 10, 0)');
  cctx.fillStyle = edgeTop;
  cctx.fillRect(0, 0, W, worldToV(-7.8));

  const edgeBot = cctx.createLinearGradient(0, worldToV(7.8), 0, H);
  edgeBot.addColorStop(0, 'rgba(56, 30, 10, 0)');
  edgeBot.addColorStop(1, 'rgba(56, 30, 10, 0.38)');
  cctx.fillStyle = edgeBot;
  cctx.fillRect(0, worldToV(7.8), W, H - worldToV(7.8));

  // Outer warm vermilion-orange subtle border framing the court
  const orangeLineW = (0.14 / GYM_WIDTH) * W;
  cctx.strokeStyle = '#d96a21';
  cctx.lineWidth = orangeLineW;
  cctx.strokeRect(
    courtX0 - orangeLineW * 0.55,
    courtZ0 - orangeLineW * 0.55,
    courtX1 - courtX0 + orangeLineW * 1.1,
    courtZ1 - courtZ0 + orangeLineW * 1.1
  );

  // Subtle basketball/school gym cross-lines in faint muted slate-amber? Keep it clean volleyball-focused!
  // Crisp white volleyball court lines
  const lineW = Math.max(4, (0.085 / GYM_WIDTH) * W);
  const drawWorldLine = (x0, z0, x1, z1, width = lineW, color = '#fcfaf2', dash = []) => {
    cctx.save();
    cctx.strokeStyle = color;
    cctx.lineWidth = width;
    cctx.lineCap = 'square';
    if (dash.length) cctx.setLineDash(dash);
    cctx.beginPath();
    cctx.moveTo(worldToU(x0), worldToV(z0));
    cctx.lineTo(worldToU(x1), worldToV(z1));
    cctx.stroke();
    cctx.restore();
  };

  // Glossy paint roughness on painted white lines
  rctx.strokeStyle = '#333333';
  rctx.lineWidth = 5;
  rctx.strokeRect(
    (courtX0 / W) * roughCanvas.width,
    (courtZ0 / H) * roughCanvas.height,
    ((courtX1 - courtX0) / W) * roughCanvas.width,
    ((courtZ1 - courtZ0) / H) * roughCanvas.height
  );

  // Outer boundary rectangle: x ∈ [-9.0, +9.0], z ∈ [-4.6, +4.6]
  drawWorldLine(-9.0, -4.6, 9.0, -4.6);
  drawWorldLine(-9.0, 4.6, 9.0, 4.6);
  drawWorldLine(-9.0, -4.6, -9.0, 4.6);
  drawWorldLine(9.0, -4.6, 9.0, 4.6);

  // Centerline at x = 0
  drawWorldLine(0, -4.6, 0, 4.6, lineW * 1.05, '#fffdf6');

  // Attack lines at x = ±3.0
  drawWorldLine(-3.0, -4.6, -3.0, 4.6);
  drawWorldLine(3.0, -4.6, 3.0, 4.6);

  // Attack line dashed extensions outside court
  const dashPattern = [(0.15 / GYM_DEPTH) * H, (0.20 / GYM_DEPTH) * H];
  drawWorldLine(-3.0, -4.6, -3.0, -6.25, lineW * 0.9, '#fcfaf2', dashPattern);
  drawWorldLine(-3.0, 4.6, -3.0, 6.25, lineW * 0.9, '#fcfaf2', dashPattern);
  drawWorldLine(3.0, -4.6, 3.0, -6.25, lineW * 0.9, '#fcfaf2', dashPattern);
  drawWorldLine(3.0, 4.6, 3.0, 6.25, lineW * 0.9, '#fcfaf2', dashPattern);

  // Subtle service zone hash marks behind baselines x = ±9.0
  drawWorldLine(-9.2, -4.6, -9.45, -4.6, lineW * 0.85);
  drawWorldLine(-9.2, 4.6, -9.45, 4.6, lineW * 0.85);
  drawWorldLine(9.2, -4.6, 9.45, -4.6, lineW * 0.85);
  drawWorldLine(9.2, 4.6, 9.45, 4.6, lineW * 0.85);

  return {
    map: createCanvasTex(colCanvas, { srgb: true, anisotropy: 8 }),
    roughnessMap: createCanvasTex(roughCanvas, { srgb: false, anisotropy: 4 }),
  };
}

// Woven volleyball net alpha texture
function createNetTexture() {
  const W = 1024;
  const H = 192;
  const { canvas, ctx } = makeCanvas(W, H);
  ctx.clearRect(0, 0, W, H);

  const cols = 64;
  const rows = 12;
  const stepX = W / cols;
  const stepY = H / rows;

  // Dark braided nylon cords with subtle bright top edge
  ctx.lineWidth = 3.2;
  for (let i = 0; i <= cols; i++) {
    const x = i * stepX;
    ctx.strokeStyle = 'rgba(26, 28, 34, 0.96)';
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(220, 215, 200, 0.25)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(x + 1.4, 0);
    ctx.lineTo(x + 1.4, H);
    ctx.stroke();
    ctx.lineWidth = 3.2;
  }

  for (let j = 0; j <= rows; j++) {
    const y = j * stepY;
    ctx.strokeStyle = 'rgba(26, 28, 34, 0.96)';
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(240, 232, 215, 0.28)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(0, y - 1.2);
    ctx.lineTo(W, y - 1.2);
    ctx.stroke();
    ctx.lineWidth = 3.2;
  }

  // Tiny intersection knots
  ctx.fillStyle = 'rgba(18, 20, 24, 0.98)';
  for (let i = 0; i <= cols; i++) {
    for (let j = 0; j <= rows; j++) {
      ctx.fillRect(i * stepX - 2.2, j * stepY - 2.2, 4.4, 4.4);
    }
  }

  return createCanvasTex(canvas, { srgb: true, anisotropy: 4 });
}

// Warm wood panel wall/wainscoting texture
function createWoodWainscotTexture() {
  const W = 512;
  const H = 256;
  const { canvas, ctx } = makeCanvas(W, H);
  const rng = createRng(9931);
  ctx.fillStyle = '#9c5f2c';
  ctx.fillRect(0, 0, W, H);

  const slats = 24;
  const sw = W / slats;
  const palette = ['#a46530', '#965928', '#b07038', '#8d5123', '#a86934'];
  for (let i = 0; i < slats; i++) {
    const x = i * sw;
    ctx.fillStyle = palette[(rng() * palette.length) | 0];
    ctx.fillRect(x, 0, sw + 0.5, H);
    ctx.fillStyle = 'rgba(255, 220, 170, 0.08)';
    ctx.fillRect(x + 2, 0, 2, H);
    ctx.fillStyle = 'rgba(55, 28, 10, 0.14)';
    for (let g = 0; g < 3; g++) {
      ctx.fillRect(x + rng() * (sw - 2), 0, 1.2, H);
    }
    ctx.fillStyle = 'rgba(42, 20, 8, 0.38)';
    ctx.fillRect(x, 0, 1.5, H);
  }
  return createCanvasTex(canvas, {
    srgb: true,
    wrapS: THREE.RepeatWrapping,
    wrapT: THREE.ClampToEdgeWrapping,
    repeatX: 6,
  });
}

// Cream gym upper wall paneling texture
function createCreamWallTexture() {
  const W = 512;
  const H = 512;
  const { canvas, ctx } = makeCanvas(W, H);
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0.0, '#fbf3e1');
  grad.addColorStop(0.55, '#f2e4c8');
  grad.addColorStop(1.0, '#e3cea9');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Subtle architectural panel grid
  ctx.strokeStyle = 'rgba(130, 104, 72, 0.14)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= W; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y <= H; y += 128) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  return createCanvasTex(canvas, {
    srgb: true,
    wrapS: THREE.RepeatWrapping,
    wrapT: THREE.ClampToEdgeWrapping,
    repeatX: 4,
  });
}

// Glowing LED Scoreboard Texture: "SMORS 24 - 23"
function createScoreboardTexture() {
  const W = 1024;
  const H = 400;
  const { canvas, ctx } = makeCanvas(W, H);

  // Deep matte slate-navy panel
  ctx.fillStyle = '#0d1422';
  ctx.fillRect(0, 0, W, H);

  // Subtle inner metallic inset border
  ctx.strokeStyle = '#2d3b54';
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, W - 28, H - 28);

  // Top header glow bar
  ctx.fillStyle = '#182438';
  ctx.fillRect(28, 28, W - 56, 66);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 34px "Arial Black", "Impact", sans-serif';
  ctx.fillStyle = '#ffbe4f';
  ctx.shadowColor = 'rgba(255, 165, 45, 0.75)';
  ctx.shadowBlur = 14;
  ctx.fillText('SET 3  •  MATCH POINT', W * 0.5, 62);
  ctx.shadowBlur = 0;

  // Team names
  ctx.font = 'bold 58px "Arial Black", sans-serif';
  ctx.fillStyle = '#ff8c2e';
  ctx.shadowColor = 'rgba(255, 120, 20, 0.7)';
  ctx.shadowBlur = 16;
  ctx.fillText('SMORS', W * 0.25, 148);

  ctx.fillStyle = '#8cc7ff';
  ctx.shadowColor = 'rgba(80, 175, 255, 0.6)';
  ctx.fillText('RIVALS', W * 0.75, 148);
  ctx.shadowBlur = 0;

  // Digit recessed boxes
  ctx.fillStyle = '#070b14';
  ctx.fillRect(102, 188, 290, 166);
  ctx.fillRect(632, 188, 290, 166);
  ctx.strokeStyle = '#283650';
  ctx.lineWidth = 4;
  ctx.strokeRect(102, 188, 290, 166);
  ctx.strokeRect(632, 188, 290, 166);

  // Glowing score digits: SMORS 24 - 23
  ctx.font = 'bold 142px "Courier New", monospace';
  ctx.fillStyle = '#ffd15c';
  ctx.shadowColor = 'rgba(255, 186, 50, 0.9)';
  ctx.shadowBlur = 24;
  ctx.fillText('24', 247, 276);

  ctx.fillStyle = '#f8f3e6';
  ctx.shadowColor = 'rgba(255, 240, 200, 0.75)';
  ctx.shadowBlur = 16;
  ctx.fillText('-', W * 0.5, 266);

  ctx.fillStyle = '#ff7259';
  ctx.shadowColor = 'rgba(255, 86, 58, 0.85)';
  ctx.shadowBlur = 22;
  ctx.fillText('23', 777, 276);
  ctx.shadowBlur = 0;

  // Set indicator dots
  const drawDot = (cx, cy, lit, col) => {
    ctx.beginPath();
    ctx.arc(cx, cy, 11, 0, Math.PI * 2);
    ctx.fillStyle = lit ? col : '#263247';
    if (lit) {
      ctx.shadowColor = col;
      ctx.shadowBlur = 12;
    }
    ctx.fill();
    ctx.shadowBlur = 0;
  };
  drawDot(456, 326, true, '#ffbf47');
  drawDot(486, 326, true, '#ffbf47');
  drawDot(538, 326, true, '#ff7259');
  drawDot(568, 326, false, '#ff7259');

  return createCanvasTex(canvas, { srgb: true, anisotropy: 4 });
}

// Hanging Team Banner Texture: "VUELA • SMORS"
function createBannerTexture() {
  const W = 1024;
  const H = 400;
  const { canvas, ctx } = makeCanvas(W, H);

  // Deep navy-espresso fabric gradient
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0.0, '#10182b');
  bg.addColorStop(0.5, '#192338');
  bg.addColorStop(1.0, '#0f1422');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle woven fabric sheen lines
  ctx.fillStyle = 'rgba(255, 224, 150, 0.03)';
  for (let y = 0; y < H; y += 6) {
    ctx.fillRect(0, y, W, 2);
  }

  // Ornate gold double border
  ctx.strokeStyle = '#f2b844';
  ctx.lineWidth = 10;
  ctx.strokeRect(20, 20, W - 40, H - 40);
  ctx.strokeStyle = 'rgba(255, 244, 210, 0.65)';
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, W - 72, H - 72);

  // Stylized soaring wing motifs on left & right
  const drawWings = (cx, cy, dir) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(dir, 1);
    ctx.fillStyle = '#f5a631';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(0, i * 16);
      ctx.lineTo(70 - i * 16, -24 + i * 18);
      ctx.lineTo(54 - i * 14, 10 + i * 16);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  };
  drawWings(148, 86, 1);
  drawWings(W - 148, 86, -1);

  // Bold "VUELA • SMORS" lettering
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 104px "Georgia", "Times New Roman", serif';
  ctx.fillStyle = '#ffd05b';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.75)';
  ctx.shadowBlur = 10;
  ctx.fillText('VUELA • SMORS', W * 0.5, 198);

  // Crisp white subtitle line
  ctx.font = 'bold 34px "Arial", sans-serif';
  ctx.fillStyle = '#faf5ea';
  ctx.shadowBlur = 6;
  ctx.fillText('HIGH  FLIGHT  •  VOLLEYBALL  CLUB', W * 0.5, 304);
  ctx.shadowBlur = 0;

  return createCanvasTex(canvas, { srgb: true, anisotropy: 4 });
}

// Analog gym wall clock face
function createClockTexture() {
  const size = 256;
  const { canvas, ctx } = makeCanvas(size, size);
  const c = size * 0.5;
  ctx.fillStyle = '#fff9eb';
  ctx.beginPath();
  ctx.arc(c, c, c - 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#202634';
  ctx.lineWidth = 10;
  ctx.stroke();

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const r0 = i % 3 === 0 ? c - 34 : c - 26;
    const r1 = c - 14;
    ctx.lineWidth = i % 3 === 0 ? 7 : 4;
    ctx.beginPath();
    ctx.moveTo(c + Math.cos(a) * r0, c + Math.sin(a) * r0);
    ctx.lineTo(c + Math.cos(a) * r1, c + Math.sin(a) * r1);
    ctx.stroke();
  }

  // Clock hands (~4:18 golden afternoon)
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#1d2230';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(c, c);
  ctx.lineTo(c + Math.cos(0.7) * 58, c + Math.sin(0.7) * 58);
  ctx.stroke();

  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(c, c);
  ctx.lineTo(c + Math.cos(0.32) * 84, c + Math.sin(0.32) * 84);
  ctx.stroke();

  ctx.fillStyle = '#e86825';
  ctx.beginPath();
  ctx.arc(c, c, 9, 0, Math.PI * 2);
  ctx.fill();

  return createCanvasTex(canvas, { srgb: true });
}

// Iconic yellow-blue-white paneled volleyball texture (equirectangular wrap)
function createVolleyballTexture() {
  const W = 512;
  const H = 256;
  const { canvas, ctx } = makeCanvas(W, H);

  // Crisp bright white base
  ctx.fillStyle = '#f8f6f0';
  ctx.fillRect(0, 0, W, H);

  // Swirled dynamic Mikasa-style golden yellow and royal cobalt blue panels
  const drawSwirlBand = (offsetX, color, y0, y1, amp) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i <= 64; i++) {
      const t = i / 64;
      const x = t * W;
      const wave = Math.sin((t * 2.0 + offsetX) * Math.PI * 2) * amp;
      const y = y0 + wave;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    for (let i = 64; i >= 0; i--) {
      const t = i / 64;
      const x = t * W;
      const wave = Math.sin((t * 2.0 + offsetX) * Math.PI * 2) * amp;
      ctx.lineTo(x, y1 + wave);
    }
    ctx.closePath();
    ctx.fill();
  };

  drawSwirlBand(0.0, '#1e5fd6', 0, 74, 24);
  drawSwirlBand(0.25, '#ffc928', 68, 128, 28);
  drawSwirlBand(0.5, '#1e5fd6', 124, 184, 26);
  drawSwirlBand(0.75, '#ffc928', 180, 256, 22);

  // Bold white curved highlight panels crossing diagonally
  ctx.strokeStyle = '#faf8f2';
  ctx.lineWidth = 18;
  for (let k = -1; k <= 3; k++) {
    ctx.beginPath();
    ctx.moveTo(k * 170, 0);
    ctx.bezierCurveTo(k * 170 + 70, H * 0.35, k * 170 - 30, H * 0.65, k * 170 + 95, H);
    ctx.stroke();
  }

  // Crisp dark panel seam lines
  ctx.strokeStyle = 'rgba(20, 28, 48, 0.58)';
  ctx.lineWidth = 3.2;
  for (let k = -1; k <= 3; k++) {
    ctx.beginPath();
    ctx.moveTo(k * 170 - 9, 0);
    ctx.bezierCurveTo(k * 170 + 61, H * 0.35, k * 170 - 39, H * 0.65, k * 170 + 86, H);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(k * 170 + 9, 0);
    ctx.bezierCurveTo(k * 170 + 79, H * 0.35, k * 170 - 21, H * 0.65, k * 170 + 104, H);
    ctx.stroke();
  }

  const drawSeam = (offsetX, y, amp) => {
    ctx.beginPath();
    for (let i = 0; i <= 64; i++) {
      const t = i / 64;
      const x = t * W;
      const yy = y + Math.sin((t * 2.0 + offsetX) * Math.PI * 2) * amp;
      if (i === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  };
  drawSeam(0.0, 72, 24);
  drawSeam(0.25, 128, 28);
  drawSeam(0.5, 184, 26);

  // Subtle leather dimple texture
  ctx.fillStyle = 'rgba(18, 20, 30, 0.08)';
  for (let y = 4; y < H; y += 8) {
    for (let x = ((y % 16) === 0 ? 4 : 0); x < W; x += 8) {
      ctx.fillRect(x, y, 2, 2);
    }
  }

  return createCanvasTex(canvas, { srgb: true, wrapS: THREE.RepeatWrapping, anisotropy: 4 });
}

// Striped red-and-white volleyball antenna texture
function createAntennaTexture() {
  const W = 32;
  const H = 256;
  const { canvas, ctx } = makeCanvas(W, H);
  const stripes = 10;
  const sh = H / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#e33226' : '#f8f5ec';
    ctx.fillRect(0, i * sh, W, sh + 1);
  }
  return createCanvasTex(canvas, { srgb: true });
}

// Soft golden light pool on the hardwood floor
function createSunPoolTexture() {
  const W = 256;
  const H = 256;
  const { canvas, ctx } = makeCanvas(W, H);
  const g = ctx.createRadialGradient(W * 0.5, H * 0.5, 10, W * 0.5, H * 0.5, W * 0.48);
  g.addColorStop(0.0, 'rgba(255, 232, 168, 0.72)');
  g.addColorStop(0.45, 'rgba(255, 212, 128, 0.36)');
  g.addColorStop(0.8, 'rgba(255, 195, 100, 0.10)');
  g.addColorStop(1.0, 'rgba(255, 185, 80, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  return createCanvasTex(canvas, { srgb: true });
}

// ============================================================================
// Export 2: Main Environment Builder
// ============================================================================
export function createHaikyuuGymEnvironment(toonMap) {
  const ownedGeos = [];
  const ownedMats = [];
  const ownedTexs = [];

  const trackGeo = (g) => { ownedGeos.push(g); return g; };
  const trackMat = (m) => { ownedMats.push(m); return m; };
  const trackTex = (t) => { ownedTexs.push(t); return t; };

  const root = new THREE.Group();
  root.name = 'HaikyuuGymRoot';

  const gymGroup = new THREE.Group();
  gymGroup.name = 'HaikyuuGymGroup';
  root.add(gymGroup);

  const skyRevealGroup = new THREE.Group();
  skyRevealGroup.name = 'HaikyuuSkyRevealGroup';
  skyRevealGroup.visible = false;
  root.add(skyRevealGroup);

  const contactShadowTex = trackTex(createContactShadowTexture());

  function addContactShadow(parent, x, z, w, d, opacity = 0.75) {
    const mat = trackMat(new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      opacity,
      depthWrite: false,
    }));
    const mesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(w, d)), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, 0.014, z);
    parent.add(mesh);
    return mesh;
  }

  // Shared materials
  const steelDarkMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x262d38,
    roughness: 0.48,
    metalness: 0.72,
  }));
  const steelChromeMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0xc8d0da,
    roughness: 0.25,
    metalness: 0.85,
  }));
  const woodBenchMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0xc47e3c,
    roughness: 0.46,
    metalness: 0.04,
  }));
  const woodDarkMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x5c371c,
    roughness: 0.65,
    metalness: 0.02,
  }));
  const woodWarmMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0xa66935,
    roughness: 0.56,
    metalness: 0.03,
  }));
  const padNavyMat = trackMat(new THREE.MeshToonMaterial({
    color: 0x16223d,
    gradientMap: toonMap,
  }));
  const padOrangeMat = trackMat(new THREE.MeshToonMaterial({
    color: 0xf07a22,
    gradientMap: toonMap,
  }));

  // ==========================================================================
  // 1. POLISHED HARDWOOD PARQUET FLOOR (y = 0)
  // ==========================================================================
  const parquet = createParquetTextures();
  trackTex(parquet.map);
  trackTex(parquet.roughnessMap);

  const floorMat = trackMat(new THREE.MeshStandardMaterial({
    map: parquet.map,
    roughnessMap: parquet.roughnessMap,
    roughness: 0.28,
    metalness: 0.08,
  }));
  const floorMesh = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(GYM_WIDTH, GYM_DEPTH)),
    floorMat
  );
  floorMesh.name = 'ParquetCourtFloor';
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.y = 0;
  floorMesh.receiveShadow = true;
  gymGroup.add(floorMesh);

  // Soft sunlit window reflection pools on floor
  const sunPoolTex = trackTex(createSunPoolTexture());
  const floorPoolMats = [];
  for (let i = 0; i < 6; i++) {
    const px = -8.5 + i * 3.4;
    const pMat = trackMat(new THREE.MeshBasicMaterial({
      map: sunPoolTex,
      color: 0xffe49e,
      transparent: true,
      opacity: 0.26,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }));
    floorPoolMats.push(pMat);
    const pool = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.4, 8.8)), pMat);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(px + 0.45, 0.012, 0.65);
    gymGroup.add(pool);
  }

  // ==========================================================================
  // 2. VOLLEYBALL NET, TAPES, ANTENNAS & PADDED POSTS
  // ==========================================================================
  const netGroup = new THREE.Group();
  netGroup.name = 'VolleyballNetGroup';
  gymGroup.add(netGroup);

  const netTex = trackTex(createNetTexture());
  const netMeshMat = trackMat(new THREE.MeshStandardMaterial({
    map: netTex,
    transparent: true,
    alphaTest: 0.22,
    side: THREE.DoubleSide,
    roughness: 0.85,
    metalness: 0.05,
  }));
  const netGeo = trackGeo(new THREE.PlaneGeometry(9.2, 1.03, 24, 6));
  const netRestPos = new Float32Array(netGeo.attributes.position.array);
  const netPlane = new THREE.Mesh(
    netGeo,
    netMeshMat
  );
  netPlane.rotation.y = Math.PI / 2; // Align along Z-axis at x = 0 (local +Z -> world +X)
  netPlane.position.set(0, 1.935, 0); // Spans y = 1.42..2.45
  netPlane.castShadow = true;
  netGroup.add(netPlane);

  const whiteTapeMat = trackMat(new THREE.MeshToonMaterial({
    color: 0xfbf8f0,
    gradientMap: toonMap,
  }));

  // Crisp top tape (center y = 2.45) & bottom tape (center y = 1.42)
  const topTape = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.036, 0.082, 9.28)), whiteTapeMat);
  topTape.position.set(0, 2.45, 0);
  topTape.castShadow = true;
  netGroup.add(topTape);

  const botTape = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.032, 0.062, 9.28)), whiteTapeMat);
  botTape.position.set(0, 1.42, 0);
  netGroup.add(botTape);

  // Subtle orange accent pinstripe along very top tape
  const topPinStripe = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.04, 0.012, 9.28)),
    padOrangeMat
  );
  topPinStripe.position.set(0, 2.478, 0);
  netGroup.add(topPinStripe);

  // Side white canvas sleeve tapes at z = ±4.6
  for (const side of [-1, 1]) {
    const sideTape = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.032, 1.08, 0.065)), whiteTapeMat);
    sideTape.position.set(0, 1.935, side * 4.6);
    netGroup.add(sideTape);
  }

  // Steel tension cables connecting tapes to posts at z = ±5.2
  for (const yCable of [2.45, 1.42]) {
    const cable = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.008, 0.008, 10.4, 6)),
      steelChromeMat
    );
    cable.rotation.x = Math.PI / 2;
    cable.position.set(0, yCable, 0);
    netGroup.add(cable);
  }

  // Red-and-white striped fiberglass antennas at z = ±4.6
  const antennaTex = trackTex(createAntennaTexture());
  const antennaMat = trackMat(new THREE.MeshStandardMaterial({
    map: antennaTex,
    roughness: 0.4,
    metalness: 0.08,
  }));
  for (const side of [-1, 1]) {
    const ant = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 1.83, 8)),
      antennaMat
    );
    ant.position.set(0, 1.42 + 0.915, side * 4.6);
    netGroup.add(ant);
  }

  // Padded steel posts at (0, 0..2.65, ±5.2)
  for (const side of [-1, 1]) {
    const pz = side * 5.2;
    const postGroup = new THREE.Group();
    postGroup.position.set(0, 0, pz);

    // Floor anchor plate
    const plate = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.26, 0.04, 16)), steelDarkMat);
    plate.position.y = 0.02;
    postGroup.add(plate);

    // Main steel pole
    const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.06, 2.65, 14)), steelDarkMat);
    pole.position.y = 1.325;
    pole.castShadow = true;
    postGroup.add(pole);

    // Safety pad wrap (navy with crisp orange bands)
    const padBody = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.115, 0.115, 1.98, 16)), padNavyMat);
    padBody.position.y = 1.03;
    padBody.castShadow = true;
    padBody.receiveShadow = true;
    postGroup.add(padBody);

    for (const bandY of [0.36, 1.04, 1.72]) {
      const band = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.121, 0.121, 0.14, 16)), padOrangeMat);
      band.position.y = bandY;
      postGroup.add(band);
    }

    // Top pulley cap & tension crank handle
    const cap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.075, 0.07, 0.07, 12)), steelChromeMat);
    cap.position.y = 2.65;
    postGroup.add(cap);

    const crankHub = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.12, 0.09)), steelChromeMat);
    crankHub.position.set(0.0, 1.32, side * 0.14);
    postGroup.add(crankHub);

    addContactShadow(netGroup, 0, pz, 0.85, 0.85, 0.8);
    netGroup.add(postGroup);
  }

  // ==========================================================================
  // 3. GYMNASIUM ARCHITECTURE (walls, clerestory windows, stage, trusses)
  // ==========================================================================
  const archGroup = new THREE.Group();
  archGroup.name = 'GymArchitectureGroup';
  gymGroup.add(archGroup);

  const wainscotTex = trackTex(createWoodWainscotTexture());
  const creamWallTex = trackTex(createCreamWallTexture());

  const wainscotMat = trackMat(new THREE.MeshStandardMaterial({
    map: wainscotTex,
    roughness: 0.55,
    metalness: 0.02,
  }));
  const creamWallMat = trackMat(new THREE.MeshStandardMaterial({
    map: creamWallTex,
    roughness: 0.86,
    metalness: 0.0,
  }));
  const beamSteelMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x2b323d,
    roughness: 0.58,
    metalness: 0.58,
  }));

  // --- Back Wall at z = -11.4 (with bright sunlit clerestory windows y = 6.2..9.8) ---
  // Lower stage wainscoting wall (y = 0..6.2)
  const backLower = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(GYM_WIDTH, 6.2, 0.25)), creamWallMat);
  backLower.position.set(0, 3.1, -11.52);
  backLower.receiveShadow = true;
  archGroup.add(backLower);

  const backWainscot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(GYM_WIDTH, 2.55, 0.08)), wainscotMat);
  backWainscot.position.set(0, 1.275, -11.36);
  archGroup.add(backWainscot);

  // Dark stage base edge + cap molding rail
  const backRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(GYM_WIDTH, 0.14, 0.16)), woodDarkMat);
  backRail.position.set(0, 2.58, -11.34);
  archGroup.add(backRail);

  const backBaseboard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(GYM_WIDTH, 0.20, 0.18)), woodDarkMat);
  backBaseboard.position.set(0, 0.10, -11.33);
  archGroup.add(backBaseboard);

  // Subtle dark wooden stage trim platform along z = -10.85..-11.4
  const stageDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16.0, 0.42, 0.65)), woodDarkMat);
  stageDeck.position.set(0, 0.21, -11.08);
  stageDeck.receiveShadow = true;
  archGroup.add(stageDeck);

  // Heavy deep navy-brown stage curtains framing far edges of rear wall
  const curtainMat = trackMat(new THREE.MeshToonMaterial({
    color: 0x3b2a22,
    gradientMap: toonMap,
  }));
  for (const side of [-1, 1]) {
    const curtain = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.1, 6.1, 0.22)), curtainMat);
    curtain.position.set(side * 12.9, 3.05, -11.18);
    archGroup.add(curtain);
    for (let f = -2; f <= 2; f++) {
      const fold = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.16, 6.1, 8)), curtainMat);
      fold.position.set(side * 12.9 + f * 0.36, 3.05, -11.08);
      archGroup.add(fold);
    }
  }

  // Upper wall header strip above clerestory windows (y = 9.8..14.0)
  const backHeader = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(GYM_WIDTH, 4.4, 0.28)), creamWallMat);
  backHeader.position.set(0, 12.0, -11.52);
  archGroup.add(backHeader);

  // Window ledge sill & top lintel
  const winSill = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(GYM_WIDTH, 0.22, 0.42)), woodDarkMat);
  winSill.position.set(0, 6.18, -11.35);
  archGroup.add(winSill);

  const winLintel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(GYM_WIDTH, 0.24, 0.42)), woodDarkMat);
  winLintel.position.set(0, 9.84, -11.35);
  archGroup.add(winLintel);

  // Glowing sunlit clerestory window panes (ShaderMaterial with golden sky gradient)
  const windowGlowMat = trackMat(new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 1.0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uIntensity;
      varying vec2 vUv;
      void main() {
        vec3 colBot = vec3(1.0, 0.90, 0.62);
        vec3 colMid = vec3(1.0, 0.97, 0.84);
        vec3 colTop = vec3(0.76, 0.90, 1.0);
        vec3 c = mix(colBot, colMid, smoothstep(0.0, 0.48, vUv.y));
        c = mix(c, colTop, smoothstep(0.55, 1.0, vUv.y));
        float pulse = 1.0 + 0.04 * sin(uTime * 0.7 + vUv.x * 6.0);
        // Subtle sunlit glass bloom core
        float centerGlow = smoothstep(0.95, 0.15, abs(vUv.y - 0.35));
        c += vec3(0.28, 0.22, 0.08) * centerGlow;
        gl_FragColor = vec4(c * 1.18 * pulse * uIntensity, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  }));

  const clerestoryGlass = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(GYM_WIDTH - 0.8, 3.6)),
    windowGlowMat
  );
  clerestoryGlass.position.set(0, 8.0, -11.42);
  archGroup.add(clerestoryGlass);

  // Dark steel mullions & transoms across clerestory window bank (8 wide bays)
  for (let i = 0; i <= 8; i++) {
    const mx = -13.6 + i * 3.4;
    const isMajor = i % 2 === 0;
    const mullion = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(isMajor ? 0.22 : 0.10, 3.68, 0.22)),
      beamSteelMat
    );
    mullion.position.set(mx, 8.0, -11.34);
    archGroup.add(mullion);
  }
  for (const ty of [7.15, 8.0, 8.9]) {
    const transom = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(GYM_WIDTH, 0.075, 0.16)),
      beamSteelMat
    );
    transom.position.set(0, ty, -11.34);
    archGroup.add(transom);
  }

  // Soft outer rim light mullions between windows for warm sunlit edges
  const windowGlowBarMats = [];
  for (let i = 0; i < 6; i++) {
    const wx = -8.5 + i * 3.4;
    const barMat = trackMat(new THREE.MeshBasicMaterial({
      color: 0xffe4a0,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }));
    windowGlowBarMats.push(barMat);
    const glowBar = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(2.7, 3.4)),
      barMat
    );
    glowBar.position.set(wx, 8.0, -11.24);
    archGroup.add(glowBar);
  }

  // --- Front/Bleacher Wall at z = +11.5 ---
  const frontWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(GYM_WIDTH, GYM_WALL_H + 2.5, 0.25)), creamWallMat);
  frontWall.position.set(0, (GYM_WALL_H + 2.5) * 0.5, 11.52);
  archGroup.add(frontWall);

  const frontWainscot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(GYM_WIDTH, 2.8, 0.08)), wainscotMat);
  frontWainscot.position.set(0, 1.4, 11.36);
  archGroup.add(frontWainscot);

  // Upper gallery railing band along back bleacher wall
  const galleryLedge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(GYM_WIDTH, 0.22, 0.7)), woodDarkMat);
  galleryLedge.position.set(0, 5.8, 11.15);
  archGroup.add(galleryLedge);

  // --- Left & Right Side Walls at x = ±14.5 ---
  for (const side of [-1, 1]) {
    const wx = side * 14.5;
    const sWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, GYM_WALL_H + 0.5, GYM_DEPTH)), creamWallMat);
    sWall.position.set(wx + side * 0.14, (GYM_WALL_H + 0.5) * 0.5, 0);
    sWall.receiveShadow = true;
    archGroup.add(sWall);

    const sWainscot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 2.55, GYM_DEPTH)), wainscotMat);
    sWainscot.position.set(wx - side * 0.04, 1.275, 0);
    archGroup.add(sWainscot);

    const sRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.14, GYM_DEPTH)), woodDarkMat);
    sRail.position.set(wx - side * 0.06, 2.58, 0);
    archGroup.add(sRail);

    // Structural vertical steel pilasters along side walls
    for (const pz of [-11.0, -5.5, 0, 5.5, 11.0]) {
      const pilaster = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.36, GYM_WALL_H, 0.36)), beamSteelMat);
      pilaster.position.set(wx - side * 0.16, GYM_WALL_H * 0.5, pz);
      archGroup.add(pilaster);
    }

    // High sunlit side vent windows for ambient wrap
    for (const vz of [-7.5, -2.5, 2.5, 7.5]) {
      const sPane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.2, 1.9)), windowGlowMat);
      sPane.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
      sPane.position.set(wx - side * 0.05, 8.2, vz);
      archGroup.add(sPane);

      const sFrameBot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.14, 3.35)), beamSteelMat);
      sFrameBot.position.set(wx - side * 0.08, 7.22, vz);
      archGroup.add(sFrameBot);
      const sFrameTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.14, 3.35)), beamSteelMat);
      sFrameTop.position.set(wx - side * 0.08, 9.18, vz);
      archGroup.add(sFrameTop);
    }
  }

  // --- Vaulted Wood-Plank Ceiling & Arched Dark Steel Roof Trusses ---
  const ceilingWoodMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x7c502b,
    roughness: 0.78,
    metalness: 0.02,
    side: THREE.DoubleSide,
  }));

  // Vaulted barrel ceiling spanning Z from -11.6..+11.6, rising to y = 13.9 at z = 0
  const archSegs = 14;
  const vaultRadius = 29.0;
  const vaultRise = 2.45;
  const vaultGeo = trackGeo(new THREE.BufferGeometry());
  const vPositions = [];
  const vUvs = [];
  const vIndices = [];
  for (let i = 0; i <= archSegs; i++) {
    const f = i / archSegs;
    const z = -11.6 + f * 23.2;
    const nz = z / 11.6;
    const y = GYM_WALL_H + vaultRise * (1.0 - nz * nz);
    vPositions.push(-14.6, y, z, 14.6, y, z);
    vUvs.push(0, f, 1, f);
    if (i < archSegs) {
      const a = i * 2;
      vIndices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  vaultGeo.setAttribute('position', new THREE.Float32BufferAttribute(vPositions, 3));
  vaultGeo.setAttribute('uv', new THREE.Float32BufferAttribute(vUvs, 2));
  vaultGeo.setIndex(vIndices);
  vaultGeo.computeVertexNormals();
  const ceilingMesh = new THREE.Mesh(vaultGeo, ceilingWoodMat);
  archGroup.add(ceilingMesh);

  // Longitudinal steel purlins running along X
  for (const frac of [0.15, 0.35, 0.5, 0.65, 0.85]) {
    const z = -11.6 + frac * 23.2;
    const nz = z / 11.6;
    const y = GYM_WALL_H + vaultRise * (1.0 - nz * nz) - 0.14;
    const purlin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(vaultRadius, 0.16, 0.16)), beamSteelMat);
    purlin.position.set(0, y, z);
    archGroup.add(purlin);
  }

  // Arched dark steel roof trusses at x = -12, -8, -4, 0, +4, +8, +12
  const lampShadeMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x3b424d,
    roughness: 0.45,
    metalness: 0.65,
  }));
  const lampCordGeo = trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 6));
  const lampShadeGeo = trackGeo(new THREE.ConeGeometry(0.36, 0.28, 12, 1, true));
  const lampBulbGeo = trackGeo(new THREE.SphereGeometry(0.16, 10, 8));
  const lampGlowGeo = trackGeo(new THREE.SphereGeometry(0.46, 10, 8));
  const lampOnSchedule = {
    '-8,-5.2': 0.9,
    '8,-5.2': 2.3,
    '0,-5.2': 3.8,
    '-8,0.8': 5.3,
    '8,0.8': 6.8,
    '0,0.8': 8.3,
    '-8,6.2': 9.8,
    '8,6.2': 11.2,
    '0,6.2': 12.6,
  };
  const gymLamps = [];

  for (const tx of [-12, -8, -4, 0, 4, 8, 12]) {
    const trussGroup = new THREE.Group();
    trussGroup.position.x = tx;

    // Horizontal lower tie chord
    const tie = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.18, 22.9)), beamSteelMat);
    tie.position.set(0, GYM_WALL_H - 0.25, 0);
    trussGroup.add(tie);

    // Arched upper chord segments & vertical web struts
    const segs = 10;
    for (let i = 0; i < segs; i++) {
      const f0 = i / segs;
      const f1 = (i + 1) / segs;
      const z0 = -11.4 + f0 * 22.8;
      const z1 = -11.4 + f1 * 22.8;
      const nz0 = z0 / 11.6;
      const nz1 = z1 / 11.6;
      const y0 = GYM_WALL_H - 0.1 + vaultRise * (1.0 - nz0 * nz0);
      const y1 = GYM_WALL_H - 0.1 + vaultRise * (1.0 - nz1 * nz1);

      const dz = z1 - z0;
      const dy = y1 - y0;
      const len = Math.hypot(dz, dy);
      const ang = Math.atan2(dy, dz);

      const chord = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.2, 0.2, len + 0.08)), beamSteelMat);
      chord.position.set(0, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
      chord.rotation.x = -ang;
      trussGroup.add(chord);

      // Vertical strut at mid-points
      if (i > 0) {
        const strutH = y0 - (GYM_WALL_H - 0.25);
        if (strutH > 0.25) {
          const strut = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.10, strutH, 0.10)), beamSteelMat);
          strut.position.set(0, GYM_WALL_H - 0.25 + strutH * 0.5, z0);
          trussGroup.add(strut);
        }
      }
    }

    // Hanging industrial gym lamps on alternating trusses (progressive click-on)
    if (tx === -8 || tx === 0 || tx === 8) {
      for (const lz of [-5.2, 0.8, 6.2]) {
        const cord = new THREE.Mesh(lampCordGeo, steelDarkMat);
        cord.position.set(0, GYM_WALL_H - 0.72, lz);
        trussGroup.add(cord);

        const shade = new THREE.Mesh(lampShadeGeo, lampShadeMat);
        shade.position.set(0, GYM_WALL_H - 1.18, lz);
        trussGroup.add(shade);

        const bulbMat = trackMat(new THREE.MeshBasicMaterial({
          color: 0x525866,
        }));
        const bulb = new THREE.Mesh(lampBulbGeo, bulbMat);
        bulb.position.set(0, GYM_WALL_H - 1.24, lz);
        trussGroup.add(bulb);

        const glowMat = trackMat(new THREE.MeshBasicMaterial({
          color: 0xffe49e,
          transparent: true,
          opacity: 0.02,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }));
        const glow = new THREE.Mesh(lampGlowGeo, glowMat);
        glow.position.set(0, GYM_WALL_H - 1.30, lz);
        trussGroup.add(glow);

        const key = `${tx},${lz}`;
        const onTime = lampOnSchedule[key] !== undefined ? lampOnSchedule[key] : 4.0;
        gymLamps.push({ bulbMat, glowMat, onTime });
      }
    }

    archGroup.add(trussGroup);
  }

  // ==========================================================================
  // 4. SCOREBOARD ("SMORS 24 - 23"), BANNER ("VUELA • SMORS"), WALL CLOCK
  // ==========================================================================
  // Scoreboard at (4.85, 4.6, -11.2)
  const sbGroup = new THREE.Group();
  sbGroup.position.set(4.85, 4.55, -11.22);
  const sbHousing = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.35, 2.18, 0.24)), steelDarkMat);
  sbGroup.add(sbHousing);

  const sbTex = trackTex(createScoreboardTexture());
  const sbFaceMat = trackMat(new THREE.MeshBasicMaterial({ map: sbTex }));
  const sbFace = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(5.05, 1.96)), sbFaceMat);
  sbFace.position.z = 0.13;
  sbGroup.add(sbFace);
  archGroup.add(sbGroup);

  // Hanging Team Banner "VUELA • SMORS" at (-4.85, 4.55, -11.06)
  const bannerGroup = new THREE.Group();
  bannerGroup.position.set(-4.85, 4.55, -11.06);
  const bannerTex = trackTex(createBannerTexture());
  const bannerMat = trackMat(new THREE.MeshStandardMaterial({
    map: bannerTex,
    roughness: 0.78,
    metalness: 0.05,
    side: THREE.DoubleSide,
  }));
  const bannerCloth = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(5.1, 1.98)), bannerMat);
  bannerGroup.add(bannerCloth);

  // Wooden mounting rods & gold finials
  for (const ry of [1.02, -1.02]) {
    const rod = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.045, 5.45, 10)), woodDarkMat);
    rod.rotation.z = Math.PI / 2;
    rod.position.y = ry;
    bannerGroup.add(rod);
    for (const fx of [-2.76, 2.76]) {
      const finial = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.075, 10, 8)),
        trackMat(new THREE.MeshStandardMaterial({ color: 0xf0b840, roughness: 0.35, metalness: 0.75 }))
      );
      finial.position.set(fx, ry, 0);
      bannerGroup.add(finial);
    }
  }
  // Support suspension cords up toward window sill
  for (const cx of [-2.1, 2.1]) {
    const cord = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.75, 6)), steelDarkMat);
    cord.position.set(cx, 1.38, -0.02);
    bannerGroup.add(cord);
  }
  archGroup.add(bannerGroup);

  // Analog Wall Clock centered between banner & scoreboard at (0, 4.95, -11.24)
  const clockTex = trackTex(createClockTexture());
  const clockRim = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.62, 0.62, 0.14, 24)), steelDarkMat);
  clockRim.rotation.x = Math.PI / 2;
  clockRim.position.set(0, 4.95, -11.30);
  archGroup.add(clockRim);

  const clockFace = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(0.55, 24)),
    trackMat(new THREE.MeshBasicMaterial({ map: clockTex }))
  );
  clockFace.position.set(0, 4.95, -11.22);
  archGroup.add(clockFace);

  // ==========================================================================
  // 5. WOODEN TEAM BENCH (-2.8, 0, +6.6), SEAT y = 0.42
  // ==========================================================================
  const benchGroup = new THREE.Group();
  benchGroup.name = 'TeamBenchGroup';
  benchGroup.position.set(-2.8, 0, 6.6);
  gymGroup.add(benchGroup);

  // 3 sturdy honey-oak seat slats -> top surface strictly at y = 0.42
  const slatOffsetsZ = [-0.17, 0.0, 0.17];
  for (const sz of slatOffsetsZ) {
    const slat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.6, 0.055, 0.145)), woodBenchMat);
    slat.position.set(0, 0.42 - 0.0275, sz);
    slat.castShadow = true;
    slat.receiveShadow = true;
    benchGroup.add(slat);
  }
  // Support legs under slats (y = 0..0.365)
  for (const lx of [-1.45, 0.0, 1.45]) {
    const legA = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.085, 0.37, 0.085)), woodDarkMat);
    legA.position.set(lx, 0.185, -0.18);
    legA.castShadow = true;
    benchGroup.add(legA);

    const legB = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.085, 0.37, 0.085)), woodDarkMat);
    legB.position.set(lx, 0.185, 0.18);
    legB.castShadow = true;
    benchGroup.add(legB);

    const cross = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.075, 0.44)), woodDarkMat);
    cross.position.set(lx, 0.33, 0);
    benchGroup.add(cross);

    const footBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.09, 0.05, 0.42)), woodDarkMat);
    footBar.position.set(lx, 0.12, 0);
    benchGroup.add(footBar);
  }
  // Longitudinal stretcher beam
  const stretcher = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.0, 0.06, 0.07)), woodDarkMat);
  stretcher.position.set(0, 0.12, 0);
  benchGroup.add(stretcher);

  // Small sideline towel & bottle at far -X end of bench (well clear of Hollow Knight at x=0 local)
  const towel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.38, 0.045, 0.24)), padNavyMat);
  towel.position.set(-1.38, 0.442, 0.02);
  towel.rotation.y = 0.22;
  benchGroup.add(towel);

  const bottle = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.045, 0.045, 0.22, 10)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xf48c32, roughness: 0.35, metalness: 0.1 }))
  );
  bottle.position.set(-1.12, 0.53, 0.10);
  benchGroup.add(bottle);

  addContactShadow(benchGroup, 0, 0, 4.1, 1.05, 0.72);

  // ==========================================================================
  // 6. STEPPED WOODEN BLEACHERS (z = +8.2..+11.0)
  // ==========================================================================
  const bleacherGroup = new THREE.Group();
  bleacherGroup.name = 'BleachersGroup';
  gymGroup.add(bleacherGroup);

  const tierCount = 5;
  const bleacherW = 24.4;
  for (let i = 0; i < tierCount; i++) {
    const ty = 0.42 + i * 0.46;
    const tz = 8.48 + i * 0.58;
    // Wooden bench top plank
    const seat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(bleacherW, 0.08, 0.52)), woodWarmMat);
    seat.position.set(0, ty, tz);
    seat.castShadow = true;
    seat.receiveShadow = true;
    bleacherGroup.add(seat);

    // Subtle recessed riser panel
    const riser = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(bleacherW, ty - 0.04, 0.06)), woodDarkMat);
    riser.position.set(0, (ty - 0.04) * 0.5, tz - 0.24);
    riser.receiveShadow = true;
    bleacherGroup.add(riser);

    // Crisp yellow-gold front edge nosing
    const nose = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(bleacherW, 0.025, 0.04)),
      trackMat(new THREE.MeshBasicMaterial({ color: 0xe6af4c }))
    );
    nose.position.set(0, ty + 0.028, tz - 0.25);
    bleacherGroup.add(nose);
  }

  // Steel aisle side railings on bleachers
  for (const rx of [-12.15, 12.15]) {
    const railPostTop = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.035, 0.035, 1.0, 8)), steelDarkMat);
    railPostTop.position.set(rx, 2.75, 10.8);
    bleacherGroup.add(railPostTop);

    const railPostBot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.035, 0.035, 1.0, 8)), steelDarkMat);
    railPostBot.position.set(rx, 0.92, 8.32);
    bleacherGroup.add(railPostBot);

    const railBar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 3.08, 8)), steelDarkMat);
    railBar.position.set(rx, 2.335, 9.56);
    railBar.rotation.x = Math.atan2(2.48, 1.83);
    bleacherGroup.add(railBar);
  }

  // ==========================================================================
  // 7. REFEREE STAND at (0.0, 0, -5.65)
  // ==========================================================================
  const refGroup = new THREE.Group();
  refGroup.name = 'RefereeStandGroup';
  refGroup.position.set(0, 0, -5.65);
  gymGroup.add(refGroup);

  // Standing deck platform at y = 1.48 (clear of Cinnamoroll at (0, 3.15, -5.1))
  const refDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.76, 0.06, 0.56)), steelDarkMat);
  refDeck.position.set(0, 1.48, -0.08);
  refDeck.castShadow = true;
  refGroup.add(refDeck);

  // Front vertical legs (near net post z = -5.2) & rear slanted legs
  for (const lx of [-0.34, 0.34]) {
    const frontLeg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.028, 0.032, 2.38, 10)), steelChromeMat);
    frontLeg.position.set(lx, 1.19, 0.14);
    frontLeg.castShadow = true;
    refGroup.add(frontLeg);

    const backLeg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.028, 0.032, 2.46, 10)), steelChromeMat);
    backLeg.position.set(lx, 1.18, -0.45);
    backLeg.rotation.x = -0.18;
    backLeg.castShadow = true;
    refGroup.add(backLeg);

    // Side safety rails
    const sideRail = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 0.58, 8)), steelChromeMat);
    sideRail.rotation.x = Math.PI / 2;
    sideRail.position.set(lx, 2.38, -0.12);
    refGroup.add(sideRail);

    // Padded corner guards matching net posts
    const pad = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.05, 0.84, 10)), padNavyMat);
    pad.position.set(lx, 1.92, 0.14);
    refGroup.add(pad);
  }

  // Front guardrail bar with orange sleeve
  const refBar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.038, 0.038, 0.72, 10)), padOrangeMat);
  refBar.rotation.z = Math.PI / 2;
  refBar.position.set(0, 2.38, 0.14);
  refGroup.add(refBar);

  // Ladder rungs on the rear slanted legs
  for (let r = 0; r < 5; r++) {
    const ry = 0.28 + r * 0.28;
    const rz = -0.64 + r * 0.052;
    const rung = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.03, 0.09)), steelDarkMat);
    rung.position.set(0, ry, rz);
    refGroup.add(rung);
  }
  addContactShadow(refGroup, 0, -0.15, 1.35, 1.35, 0.75);

  // ==========================================================================
  // 8. HERO VOLLEYBALL TEXTURE + WHEELED BALL CART near (-7.2, 0, -5.8)
  // ==========================================================================
  const ballTex = trackTex(createVolleyballTexture());
  const ballGeo = trackGeo(new THREE.SphereGeometry(0.24, 28, 22));
  const ballMat = trackMat(new THREE.MeshStandardMaterial({
    map: ballTex,
    roughness: 0.42,
    metalness: 0.05,
  }));

  // Wheeled ball cart near (-7.2, 0, -5.8)
  const cartGroup = new THREE.Group();
  cartGroup.name = 'BallCartGroup';
  cartGroup.position.set(-7.2, 0, -5.8);
  gymGroup.add(cartGroup);

  const canvasHammockMat = trackMat(new THREE.MeshToonMaterial({
    color: 0x204d78,
    gradientMap: toonMap,
    side: THREE.DoubleSide,
  }));

  // Folding X-frame tubular steel legs
  for (const fx of [-0.42, 0.42]) {
    for (const dir of [-1, 1]) {
      const strut = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 1.18, 8)), steelChromeMat);
      strut.position.set(fx, 0.50, 0);
      strut.rotation.x = dir * 0.72;
      strut.castShadow = true;
      cartGroup.add(strut);
    }
  }
  // Upper rim frame
  for (const rz of [-0.42, 0.42]) {
    const rimX = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 0.88, 8)), steelChromeMat);
    rimX.rotation.z = Math.PI / 2;
    rimX.position.set(0, 0.94, rz);
    cartGroup.add(rimX);
  }
  for (const rx of [-0.42, 0.42]) {
    const rimZ = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 0.88, 8)), steelChromeMat);
    rimZ.rotation.x = Math.PI / 2;
    rimZ.position.set(rx, 0.94, 0);
    cartGroup.add(rimZ);
  }
  // 4 caster wheels resting on y = 0
  const wheelGeo = trackGeo(new THREE.CylinderGeometry(0.05, 0.05, 0.032, 12));
  for (const wx of [-0.42, 0.42]) {
    for (const wz of [-0.38, 0.38]) {
      const wheel = new THREE.Mesh(wheelGeo, steelDarkMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.05, wz);
      cartGroup.add(wheel);
    }
  }
  // Canvas hammock basket
  const basket = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.82, 0.50, 0.82)), canvasHammockMat);
  basket.position.y = 0.68;
  basket.castShadow = true;
  cartGroup.add(basket);

  // Spare volleyballs piled inside cart
  const spareBallOffsets = [
    [-0.18, 0.96, -0.18, 0.3, 0.8],
    [0.19, 0.96, -0.16, 1.2, 0.2],
    [-0.16, 0.96, 0.19, 2.1, 1.4],
    [0.18, 0.96, 0.18, 0.6, 2.3],
    [0.0, 1.16, -0.02, 1.7, 0.9],
    [-0.22, 1.14, 0.02, 0.4, 2.8],
    [0.21, 1.12, 0.06, 2.5, 1.1],
  ];
  const spareBallGeo = trackGeo(new THREE.SphereGeometry(0.185, 16, 12));
  for (const [bx, by, bz, rx, ry] of spareBallOffsets) {
    const sb = new THREE.Mesh(spareBallGeo, ballMat);
    sb.position.set(bx, by, bz);
    sb.rotation.set(rx, ry, 0.3);
    sb.castShadow = true;
    cartGroup.add(sb);
  }
  addContactShadow(cartGroup, 0, 0, 1.35, 1.35, 0.72);

  // Stacked blue gym mats tucked neatly far right corner (visual depth, clear of court)
  const matBlueMat = trackMat(new THREE.MeshToonMaterial({ color: 0x265e8c, gradientMap: toonMap }));
  for (let m = 0; m < 4; m++) {
    const gymMat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.1, 0.12, 1.15)), matBlueMat);
    gymMat.position.set(12.6, 0.06 + m * 0.125, -8.8);
    gymMat.rotation.y = (m % 2 === 0 ? 0.03 : -0.04);
    gymMat.castShadow = true;
    gymMat.receiveShadow = true;
    gymGroup.add(gymMat);
  }

  // ==========================================================================
  // 9. HERO VOLLEYBALL (ballMesh, radius 0.24) + SPIKE SPEED-STREAK HALO
  // ==========================================================================
  const ballMesh = new THREE.Mesh(ballGeo, ballMat);
  ballMesh.name = 'HeroVolleyball';
  ballMesh.position.copy(SPIKE_IMPACT_POS);
  ballMesh.castShadow = true;

  // Crisp subtle anime ink outline shell
  const ballOutline = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.252, 24, 18)),
    trackMat(new THREE.MeshBasicMaterial({
      color: 0x1a1c24,
      side: THREE.BackSide,
    }))
  );
  ballMesh.add(ballOutline);

  // Translucent golden glow halo & speed-streak tail (intensifies at t >= 63.6)
  const haloMat = trackMat(new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uIntensity: { value: 0.08 },
      uColor: { value: new THREE.Color(0xffd268) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormalV;
      varying vec3 vViewPos;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        vNormalV = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uIntensity;
      uniform vec3 uColor;
      varying vec3 vNormalV;
      varying vec3 vViewPos;
      void main() {
        float rim = 1.0 - max(dot(normalize(vNormalV), normalize(vViewPos)), 0.0);
        float glow = pow(rim, 2.2) * uIntensity;
        gl_FragColor = vec4(uColor * (1.2 + uIntensity * 0.5), glow);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  }));
  const ballHalo = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.36, 20, 16)), haloMat);
  ballMesh.add(ballHalo);

  // Velocity-aligned conical speed-streak trail behind ball
  const trailGroup = new THREE.Group();
  trailGroup.name = 'BallSpeedTrail';
  const trailMat = trackMat(new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uIntensity: { value: 0.0 },
      uTime: { value: 0.0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uIntensity;
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        // vUv.y = 1 near ball tip, 0 at trailing end
        float tailFade = smoothstep(0.0, 0.85, vUv.y) * smoothstep(1.0, 0.90, vUv.y);
        float streaks = 0.55 + 0.45 * sin(vUv.x * 37.699 + uTime * 22.0);
        float alpha = tailFade * streaks * uIntensity * 0.72;
        vec3 col = mix(vec3(1.0, 0.62, 0.14), vec3(1.0, 0.97, 0.82), smoothstep(0.2, 0.95, vUv.y));
        gl_FragColor = vec4(col, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  }));
  const trailGeo = trackGeo(new THREE.CylinderGeometry(0.21, 0.02, 2.35, 16, 1, true));
  trailGeo.translate(0, -1.175, 0);
  const trailCone = new THREE.Mesh(trailGeo, trailMat);
  trailGroup.add(trailCone);
  gymGroup.add(trailGroup);

  gymGroup.add(ballMesh);

  // ==========================================================================
  // 10. DIAGONAL VOLUMETRIC GOLDEN SUNBEAMS (6 beams from z = -11.4 -> +Z)
  // ==========================================================================
  const sunbeamUniforms = {
    uTime: { value: 0 },
    uIntensity: { value: 1.0 },
  };
  const sunbeamMat = trackMat(new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: sunbeamUniforms,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uIntensity;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      void main() {
        // Soft bell-curve horizontal falloff (zero harsh edges)
        float edgeX = pow(max(sin(vUv.x * 3.14159265), 0.0), 2.1);
        // Bright near clerestory windows (vUv.y = 1), tapering gently to court floor (vUv.y = 0)
        float edgeY = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.86, vUv.y);
        float verticalFall = mix(0.28, 1.0, vUv.y * vUv.y);
        // Soft internal ray striations drifting gently
        float ray1 = 0.78 + 0.22 * sin(vUv.x * 16.0 + uTime * 0.45);
        float ray2 = 0.85 + 0.15 * sin(vUv.x * 29.0 - uTime * 0.32 + vUv.y * 2.0);
        // Smooth grazing angle fade so crossing planes never look sharp edge-on
        float facing = pow(abs(dot(normalize(vNormalView), vViewDir)), 0.72);
        float alpha = edgeX * edgeY * verticalFall * ray1 * ray2 * facing * 0.14 * uIntensity;
        vec3 col = mix(vec3(1.0, 0.78, 0.38), vec3(1.0, 0.95, 0.76), vUv.y);
        gl_FragColor = vec4(col, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  }));

  const beamGroup = new THREE.Group();
  beamGroup.name = 'GoldenSunbeamsGroup';
  gymGroup.add(beamGroup);

  const beamAnchorTop = new THREE.Vector3();
  const beamAnchorBot = new THREE.Vector3();
  const beamDir = new THREE.Vector3();
  const upAxis = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i < 6; i++) {
    const bx = -8.5 + i * 3.4;
    beamAnchorTop.set(bx, 8.2, -11.15);
    beamAnchorBot.set(bx + 0.65, 0.0, 2.35);
    beamDir.subVectors(beamAnchorTop, beamAnchorBot);
    const len = beamDir.length();
    const mid = beamAnchorBot.clone().addScaledVector(beamDir, 0.5);

    const beamPivot = new THREE.Group();
    beamPivot.position.copy(mid);
    beamPivot.quaternion.setFromUnitVectors(upAxis, beamDir.clone().normalize());

    // Crossed twin tapered sheets give lush volumetric depth from any angle
    const sheetGeo = trackGeo(new THREE.PlaneGeometry(2.65, len));
    const sheetA = new THREE.Mesh(sheetGeo, sunbeamMat);
    const sheetB = new THREE.Mesh(sheetGeo, sunbeamMat);
    sheetB.rotation.y = Math.PI * 0.38;
    const sheetC = new THREE.Mesh(sheetGeo, sunbeamMat);
    sheetC.rotation.y = -Math.PI * 0.38;
    beamPivot.add(sheetA, sheetB, sheetC);
    beamGroup.add(beamPivot);
  }

  // ==========================================================================
  // 11. SUNLIT FLOATING DUST MOTES (~340 glowing particles)
  // ==========================================================================
  const dustCount = 340;
  const dustRng = createRng(774123);
  const dustPos = new Float32Array(dustCount * 3);
  const dustPhase = new Float32Array(dustCount);
  const dustSize = new Float32Array(dustCount);
  const dustCol = new Float32Array(dustCount * 3);

  for (let i = 0; i < dustCount; i++) {
    const x = (dustRng() - 0.5) * 23.0;
    const y = 0.35 + dustRng() * 8.4;
    // Concentrate motes along the slanted sunbeam corridor from z=-10.5 to z=+6.0
    const beamZ = -10.0 + (1.0 - y / 9.2) * 12.0 + (dustRng() - 0.5) * 7.0;
    dustPos[i * 3 + 0] = x;
    dustPos[i * 3 + 1] = y;
    dustPos[i * 3 + 2] = Math.max(-10.5, Math.min(8.0, beamZ));
    dustPhase[i] = dustRng() * Math.PI * 2;
    dustSize[i] = 4.0 + dustRng() * 9.5;
    const warm = dustRng();
    dustCol[i * 3 + 0] = 1.0;
    dustCol[i * 3 + 1] = 0.84 + warm * 0.14;
    dustCol[i * 3 + 2] = 0.45 + warm * 0.38;
  }

  const dustGeo = trackGeo(new THREE.BufferGeometry());
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  dustGeo.setAttribute('aPhase', new THREE.BufferAttribute(dustPhase, 1));
  dustGeo.setAttribute('aSize', new THREE.BufferAttribute(dustSize, 1));
  dustGeo.setAttribute('aColor', new THREE.BufferAttribute(dustCol, 3));

  const dustMat = trackMat(new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 1.0 },
    },
    vertexShader: /* glsl */ `
      attribute float aPhase;
      attribute float aSize;
      attribute vec3 aColor;
      uniform float uTime;
      varying vec3 vColor;
      varying float vTwinkle;
      void main() {
        vec3 p = position;
        p.x += sin(uTime * 0.38 + aPhase) * 0.36;
        p.y += sin(uTime * 0.27 + aPhase * 1.37) * 0.28 + cos(uTime * 0.14 + aPhase) * 0.16;
        p.z += cos(uTime * 0.31 + aPhase * 0.8) * 0.32;
        vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mvPos;
        gl_PointSize = clamp(aSize * (18.0 / max(-mvPos.z, 1.5)), 2.0, 26.0);
        vColor = aColor;
        vTwinkle = 0.48 + 0.52 * sin(uTime * 1.9 + aPhase * 3.1);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uIntensity;
      varying vec3 vColor;
      varying float vTwinkle;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        if (d > 0.5) discard;
        float soft = pow(max(1.0 - d * 2.0, 0.0), 2.0);
        gl_FragColor = vec4(vColor * 1.25, soft * 0.72 * vTwinkle * uIntensity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  }));

  const dustPoints = new THREE.Points(dustGeo, dustMat);
  dustPoints.name = 'SunlitDustMotes';
  gymGroup.add(dustPoints);

  // ==========================================================================
  // 11b. FOOTSTEP CHALK/DUST PUFF PARTICLES (44.0-48.0s run & 70.5s burst)
  // ==========================================================================
  const DUST_APPROACH_COUNT = 48; // 8 strides x 6 soft puffs
  const DUST_BURST_COUNT = 44;    // Floor impact dust burst at (+7.8, 0.24, +0.8)
  const DUST_TOTAL_COUNT = DUST_APPROACH_COUNT + DUST_BURST_COUNT;

  const fdRng = createRng(4480705);
  const fdSpawnTime = new Float32Array(DUST_TOTAL_COUNT);
  const fdBaseX = new Float32Array(DUST_TOTAL_COUNT);
  const fdBaseY = new Float32Array(DUST_TOTAL_COUNT);
  const fdBaseZ = new Float32Array(DUST_TOTAL_COUNT);
  const fdVelX = new Float32Array(DUST_TOTAL_COUNT);
  const fdVelY = new Float32Array(DUST_TOTAL_COUNT);
  const fdVelZ = new Float32Array(DUST_TOTAL_COUNT);
  const fdBaseSize = new Float32Array(DUST_TOTAL_COUNT);

  const fdLivePos = new Float32Array(DUST_TOTAL_COUNT * 3);
  const fdLiveSize = new Float32Array(DUST_TOTAL_COUNT);
  const fdLiveAlpha = new Float32Array(DUST_TOTAL_COUNT);

  // Approach run footsteps: x: -5.6 -> -2.2, z: 1.8 -> 0.9 across 44.0 -> 48.0s
  for (let s = 0; s < 8; s++) {
    const stepT = APPROACH_START + s * 0.5;
    const uStep = clamp01((stepT - APPROACH_START) / (APPROACH_END - APPROACH_START));
    const fx = -5.6 + (-2.2 - -5.6) * uStep;
    const fz = 1.8 + (0.9 - 1.8) * uStep + (s % 2 === 0 ? -0.15 : 0.15);
    for (let k = 0; k < 6; k++) {
      const i = s * 6 + k;
      const ang = fdRng() * Math.PI * 2;
      const spd = 0.22 + fdRng() * 0.52;
      fdSpawnTime[i] = stepT + fdRng() * 0.06;
      fdBaseX[i] = fx + (fdRng() - 0.5) * 0.18;
      fdBaseY[i] = 0.06 + fdRng() * 0.07;
      fdBaseZ[i] = fz + (fdRng() - 0.5) * 0.18;
      // Drift slightly backward away from Pompompurin's forward dash
      fdVelX[i] = Math.cos(ang) * spd - 0.32;
      fdVelY[i] = 0.18 + fdRng() * 0.34;
      fdVelZ[i] = Math.sin(ang) * spd + 0.08;
      fdBaseSize[i] = 16.0 + fdRng() * 16.0;
    }
  }

  // Crisp floor impact dust burst at (+7.8, 0.24, +0.8) around t = 70.5s
  for (let k = 0; k < DUST_BURST_COUNT; k++) {
    const i = DUST_APPROACH_COUNT + k;
    const ang = (k / DUST_BURST_COUNT) * Math.PI * 2 + (fdRng() - 0.5) * 0.25;
    const ring = k < 32;
    const spd = ring ? (0.95 + fdRng() * 1.15) : (0.18 + fdRng() * 0.55);
    fdSpawnTime[i] = fdRng() * 0.06; // relative delay from BALL_FLOOR_IMPACT_TIME
    fdBaseX[i] = 7.8 + Math.cos(ang) * (ring ? 0.18 : 0.08);
    fdBaseY[i] = ring ? (0.10 + fdRng() * 0.12) : (0.20 + fdRng() * 0.08);
    fdBaseZ[i] = 0.8 + Math.sin(ang) * (ring ? 0.18 : 0.08);
    fdVelX[i] = Math.cos(ang) * spd;
    fdVelY[i] = ring ? (0.12 + fdRng() * 0.22) : (0.24 + fdRng() * 0.22);
    fdVelZ[i] = Math.sin(ang) * spd;
    fdBaseSize[i] = ring ? (20.0 + fdRng() * 18.0) : (26.0 + fdRng() * 18.0);
  }

  const footstepDustGeo = trackGeo(new THREE.BufferGeometry());
  footstepDustGeo.setAttribute('position', new THREE.BufferAttribute(fdLivePos, 3));
  footstepDustGeo.setAttribute('aSize', new THREE.BufferAttribute(fdLiveSize, 1));
  footstepDustGeo.setAttribute('aAlpha', new THREE.BufferAttribute(fdLiveAlpha, 1));

  const footstepDustMat = trackMat(new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      attribute float aSize;
      attribute float aAlpha;
      varying float vAlpha;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPos;
        gl_PointSize = clamp(aSize * (16.0 / max(-mvPos.z, 1.5)), 2.0, 64.0);
        vAlpha = aAlpha;
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vAlpha;
      void main() {
        if (vAlpha <= 0.002) discard;
        vec2 p = gl_PointCoord - 0.5;
        float d = length(p);
        if (d > 0.5) discard;
        float puff = smoothstep(0.5, 0.08, d);
        float core = smoothstep(0.32, 0.0, d);
        vec3 col = mix(vec3(0.95, 0.86, 0.68), vec3(1.0, 0.98, 0.92), core);
        gl_FragColor = vec4(col, puff * puff * vAlpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  }));

  const footstepDustPoints = new THREE.Points(footstepDustGeo, footstepDustMat);
  footstepDustPoints.name = 'FootstepAndImpactDustPuffs';
  footstepDustPoints.frustumCulled = false;
  footstepDustPoints.visible = false;
  gymGroup.add(footstepDustPoints);

  // ==========================================================================
  // 12. GOLDEN IMPACT SHOCKWAVE RING (impactRing) at (-0.85, 3.35, +0.55)
  // ==========================================================================
  const impactRing = new THREE.Group();
  impactRing.name = 'SpikeImpactShockwave';
  impactRing.position.copy(SPIKE_IMPACT_POS);
  impactRing.visible = false;
  gymGroup.add(impactRing);

  // Inner bright hitstop flash sphere
  const flashMat = trackMat(new THREE.MeshBasicMaterial({
    color: 0xfff8dc,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  }));
  const flashSphere = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.45, 20, 16)), flashMat);
  impactRing.add(flashSphere);

  // Primary expanding shockwave torus
  const shockRingMat = trackMat(new THREE.MeshBasicMaterial({
    color: 0xffd25c,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  }));
  const shockRingPrimary = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.65, 0.055, 12, 48)), shockRingMat);
  shockRingPrimary.rotation.set(0.28, 0.55, 0.0);
  impactRing.add(shockRingPrimary);

  // Secondary cross-angled crisp white-gold shockwave ring
  const shockRingSubMat = trackMat(new THREE.MeshBasicMaterial({
    color: 0xfff2c8,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  }));
  const shockRingSecondary = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.56, 0.032, 10, 44)), shockRingSubMat);
  shockRingSecondary.rotation.set(Math.PI * 0.44, -0.4, 0.25);
  impactRing.add(shockRingSecondary);

  // Flat radial energy shock disc with anime jagged edge
  const discMat = trackMat(new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uOpacity: { value: 0.0 },
      uProgress: { value: 0.0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      uniform float uProgress;
      varying vec2 vUv;
      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float r = length(p);
        float ang = atan(p.y, p.x);
        float jitter = 0.06 * sin(ang * 14.0 + uProgress * 8.0) + 0.04 * cos(ang * 23.0);
        float ring = smoothstep(0.60, 0.78, r + jitter) * smoothstep(1.0, 0.84, r + jitter);
        float inner = smoothstep(0.52, 0.0, r) * (1.0 - uProgress) * 0.55;
        vec3 col = mix(vec3(1.0, 0.72, 0.18), vec3(1.0, 0.98, 0.86), ring + inner);
        gl_FragColor = vec4(col, (ring * 0.95 + inner) * uOpacity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  }));
  const impactDisc = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.1, 2.1)), discMat);
  impactDisc.rotation.set(0.28, 0.55, 0.0);
  impactRing.add(impactDisc);

  // 18 sharp radial anime speed spikes radiating outward
  const spikeGroup = new THREE.Group();
  const spikeMat = trackMat(new THREE.MeshBasicMaterial({
    color: 0xffe48f,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  }));
  const spikeRng = createRng(32200);
  const spikeGeo = trackGeo(new THREE.ConeGeometry(0.055, 1.35, 4));
  spikeGeo.translate(0, 0.675, 0);
  for (let s = 0; s < 18; s++) {
    const a = (s / 18) * Math.PI * 2 + (spikeRng() - 0.5) * 0.14;
    const tilt = (spikeRng() - 0.5) * 0.9;
    const sp = new THREE.Mesh(spikeGeo, spikeMat);
    sp.scale.set(0.7 + spikeRng() * 0.5, 0.65 + spikeRng() * 0.95, 0.7);
    sp.rotation.set(tilt, 0, a);
    spikeGroup.add(sp);
  }
  spikeGroup.rotation.set(0.28, 0.55, 0.0);
  impactRing.add(spikeGroup);

  // ==========================================================================
  // 13. LIGHTING inside gymGroup
  // ==========================================================================
  const sunDirLight = new THREE.DirectionalLight(0xffdfaa, 1.85);
  sunDirLight.name = 'GymGoldenSunLight';
  sunDirLight.position.set(-4, 14, -14);
  sunDirLight.target.position.set(0, 0, 0);
  sunDirLight.castShadow = true;
  sunDirLight.shadow.mapSize.set(2048, 2048);
  sunDirLight.shadow.camera.near = 2;
  sunDirLight.shadow.camera.far = 42;
  sunDirLight.shadow.camera.left = -14;
  sunDirLight.shadow.camera.right = 14;
  sunDirLight.shadow.camera.top = 12;
  sunDirLight.shadow.camera.bottom = -12;
  sunDirLight.shadow.bias = -0.0005;
  sunDirLight.shadow.normalBias = 0.03;
  gymGroup.add(sunDirLight);
  gymGroup.add(sunDirLight.target);

  const hemiLight = new THREE.HemisphereLight(0xfff1d6, 0xb8844c, 1.05);
  hemiLight.name = 'GymHemisphereLight';
  gymGroup.add(hemiLight);

  const bounceLight = new THREE.PointLight(0xffc978, 1.15, 28, 0.7);
  bounceLight.name = 'GymCourtBounceLight';
  bounceLight.position.set(0, 3.2, 1.0);
  gymGroup.add(bounceLight);

  // ==========================================================================
  // 14. SKY REVEAL GROUP (visible ONLY when meta.showSkyReveal === true)
  // ==========================================================================
  const skyDomeMat = trackMat(new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(-0.18, 0.44, -0.88).normalize() },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSunDir;
      varying vec3 vWorldDir;
      void main() {
        vec3 d = normalize(vWorldDir);
        float h = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
        vec3 horizon = vec3(1.0, 0.949, 0.769); // #fff2c4
        vec3 midSky  = vec3(0.525, 0.824, 1.0); // #86d2ff
        vec3 zenith  = vec3(0.180, 0.553, 0.910); // #2e8de8

        vec3 col = mix(horizon, midSky, smoothstep(0.45, 0.68, h));
        col = mix(col, zenith, smoothstep(0.65, 0.96, h));

        // Radiant anime sun disc & warm atmospheric halo
        float sunDot = max(dot(d, normalize(uSunDir)), 0.0);
        float haloWide = pow(sunDot, 5.0) * 0.45;
        float haloTight = pow(sunDot, 36.0) * 0.85;
        float disc = smoothstep(0.9965, 0.9985, sunDot) * 1.4;
        col += vec3(1.0, 0.92, 0.68) * haloWide;
        col += vec3(1.0, 0.96, 0.82) * haloTight;
        col += vec3(1.0, 1.0, 0.95) * disc;

        // Subtle anime sun flare bands
        float rayGlow = pow(sunDot, 12.0) * (0.5 + 0.5 * sin(atan(d.y - uSunDir.y, d.x - uSunDir.x) * 10.0 + uTime * 0.25));
        col += vec3(1.0, 0.95, 0.80) * rayGlow * 0.08;

        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  }));
  const skyDome = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(200, 32, 24)), skyDomeMat);
  skyDome.name = 'AnimeSkyDome';
  skyRevealGroup.add(skyDome);

  // Soft stylized multi-puff anime clouds drifting serenely
  const cloudMat = trackMat(new THREE.ShaderMaterial({
    uniforms: {
      uSunDir: { value: new THREE.Vector3(-0.18, 0.44, -0.88).normalize() },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormalW;
      void main() {
        vNormalW = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uSunDir;
      varying vec3 vNormalW;
      void main() {
        float sun = dot(normalize(vNormalW), normalize(uSunDir)) * 0.5 + 0.5;
        float top = clamp(vNormalW.y * 0.5 + 0.5, 0.0, 1.0);
        vec3 shadowCol = vec3(0.70, 0.82, 0.97);
        vec3 creamCol  = vec3(1.0, 0.985, 0.935);
        vec3 goldRim   = vec3(1.0, 0.95, 0.80);
        vec3 col = mix(shadowCol, creamCol, smoothstep(0.22, 0.72, sun * 0.65 + top * 0.45));
        col = mix(col, goldRim, smoothstep(0.78, 1.0, sun) * 0.45);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  }));

  const cloudPuffGeo = trackGeo(new THREE.SphereGeometry(1.0, 16, 12));
  const cloudRng = createRng(55219);
  const clouds = [];
  const cloudSpecs = [
    { x: -38, y: 12, z: -88, s: 7.5, speed: 0.7 },
    { x: -12, y: 26, z: -102, s: 9.0, speed: 0.5 },
    { x: 24, y: 16, z: -92, s: 8.2, speed: 0.62 },
    { x: 52, y: 28, z: -110, s: 7.0, speed: 0.45 },
    { x: -56, y: 30, z: -106, s: 6.8, speed: 0.55 },
    { x: 6, y: -4, z: -78, s: 6.5, speed: 0.82 },
    { x: 38, y: -2, z: -84, s: 7.2, speed: 0.68 },
    { x: -26, y: -3, z: -80, s: 6.0, speed: 0.75 },
  ];

  for (const spec of cloudSpecs) {
    const cg = new THREE.Group();
    const puffs = 5 + ((cloudRng() * 4) | 0);
    for (let p = 0; p < puffs; p++) {
      const m = new THREE.Mesh(cloudPuffGeo, cloudMat);
      const px = (p - (puffs - 1) * 0.5) * 1.15 + (cloudRng() - 0.5) * 0.6;
      const py = Math.sin((p / Math.max(puffs - 1, 1)) * Math.PI) * 0.7 + (cloudRng() - 0.5) * 0.35;
      const pz = (cloudRng() - 0.5) * 0.8;
      const r = 0.75 + Math.sin((p / Math.max(puffs - 1, 1)) * Math.PI) * 0.75 + cloudRng() * 0.35;
      m.position.set(px, py, pz);
      m.scale.set(r * 1.25, r * 0.82, r * 0.85);
      cg.add(m);
    }
    cg.position.set(spec.x, spec.y, spec.z);
    cg.scale.setScalar(spec.s);
    skyRevealGroup.add(cg);
    clouds.push({ group: cg, baseX: spec.x, speed: spec.speed });
  }

  // Shimmering golden sparks/feathers floating upward (~160 additive particles)
  const featherCount = 160;
  const fRng = createRng(88421);
  const fPos = new Float32Array(featherCount * 3);
  const fPhase = new Float32Array(featherCount);
  const fSpeed = new Float32Array(featherCount);
  const fSize = new Float32Array(featherCount);
  for (let i = 0; i < featherCount; i++) {
    fPos[i * 3 + 0] = (fRng() - 0.5) * 58.0;
    fPos[i * 3 + 1] = (fRng() - 0.5) * 38.0;
    fPos[i * 3 + 2] = -12.0 - fRng() * 68.0;
    fPhase[i] = fRng() * Math.PI * 2;
    fSpeed[i] = 0.5 + fRng() * 1.2;
    fSize[i] = 6.0 + fRng() * 14.0;
  }
  const fGeo = trackGeo(new THREE.BufferGeometry());
  fGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3));
  fGeo.setAttribute('aPhase', new THREE.BufferAttribute(fPhase, 1));
  fGeo.setAttribute('aSpeed', new THREE.BufferAttribute(fSpeed, 1));
  fGeo.setAttribute('aSize', new THREE.BufferAttribute(fSize, 1));

  const fMat = trackMat(new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 } },
    vertexShader: /* glsl */ `
      attribute float aPhase;
      attribute float aSpeed;
      attribute float aSize;
      uniform float uTime;
      varying float vPhase;
      varying float vAlpha;
      void main() {
        vec3 p = position;
        float cycle = mod(p.y + 19.0 + uTime * aSpeed * 2.2, 38.0) - 19.0;
        p.y = cycle;
        p.x += sin(uTime * 0.9 + aPhase) * 1.6;
        p.z += cos(uTime * 0.7 + aPhase * 1.3) * 1.1;
        vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mvPos;
        gl_PointSize = clamp(aSize * (42.0 / max(-mvPos.z, 2.0)), 2.5, 28.0);
        vPhase = aPhase + uTime * 1.6;
        vAlpha = smoothstep(-19.0, -11.0, cycle) * smoothstep(19.0, 12.0, cycle);
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vPhase;
      varying float vAlpha;
      void main() {
        vec2 p = gl_PointCoord - 0.5;
        float cs = cos(vPhase * 0.5);
        float sn = sin(vPhase * 0.5);
        vec2 r = vec2(p.x * cs - p.y * sn, p.x * sn + p.y * cs);
        // Tapered luminous feather/spark silhouette
        float shape = 1.0 - smoothstep(0.0, 0.44, length(vec2(r.x * 1.8, r.y * 0.92)));
        float core = 1.0 - smoothstep(0.0, 0.22, length(r));
        vec3 col = mix(vec3(1.0, 0.86, 0.42), vec3(1.0, 0.98, 0.88), core);
        gl_FragColor = vec4(col, (shape * 0.65 + core * 0.5) * vAlpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  }));

  const featherPoints = new THREE.Points(fGeo, fMat);
  featherPoints.name = 'SkyRevealGoldenFeathers';
  skyRevealGroup.add(featherPoints);

  // Warm ambient light inside sky reveal so any character silhouette glows cleanly
  const skyHemi = new THREE.HemisphereLight(0xcfe8ff, 0xffe4a0, 1.15);
  skyRevealGroup.add(skyHemi);

  // Stylized bright illuminated clerestory gym window frame silhouette along bottom edge
  // Positioned at z = -38 with sill top around y = 3.55 so center stays wide open for SMORS CAFE logo
  const clerestoryFrameGroup = new THREE.Group();
  clerestoryFrameGroup.name = 'SkyRevealClerestoryFrame';
  clerestoryFrameGroup.position.set(0, 0, -38.0);

  const frameSilMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x222e46 }));
  const frameRimMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xffe9ad }));
  const frameInnerMullMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x2c3a56 }));

  // Lower interior spandrel apron extending below frustum so no floating gap appears
  const apron = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(132.0, 14.8, 0.9)), frameSilMat);
  apron.position.set(0, -4.6, 0);
  clerestoryFrameGroup.add(apron);

  // Prominent backlit sill beam + crisp golden sunlit bevel lip along top edge
  const sillBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(132.0, 0.72, 1.35)), frameSilMat);
  sillBar.position.set(0, 3.16, 0.15);
  clerestoryFrameGroup.add(sillBar);

  const sillSunLip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(132.0, 0.18, 1.45)), frameRimMat);
  sillSunLip.position.set(0, 3.56, 0.18);
  clerestoryFrameGroup.add(sillSunLip);

  // Low horizontal steel transom bar just above sill (keeps middle 100% open)
  const lowTransom = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(132.0, 0.28, 0.55)), frameInnerMullMat);
  lowTransom.position.set(0, 4.72, 0.08);
  clerestoryFrameGroup.add(lowTransom);

  const transomRim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(132.0, 0.09, 0.6)), frameRimMat);
  transomRim.position.set(0, 4.89, 0.12);
  clerestoryFrameGroup.add(transomRim);

  // Evenly spaced low vertical mullions framing the bottom window bank
  const mullionGeoLow = trackGeo(new THREE.BoxGeometry(0.42, 1.55, 0.55));
  for (let mx = -56; mx <= 56; mx += 8) {
    const m = new THREE.Mesh(mullionGeoLow, frameInnerMullMat);
    m.position.set(mx, 4.02, 0.08);
    clerestoryFrameGroup.add(m);
  }

  // Far-outer framing side pillars only (clear center [-32, +32] completely open)
  const jambGeo = trackGeo(new THREE.BoxGeometry(1.15, 42.0, 1.2));
  const jambRimGeo = trackGeo(new THREE.BoxGeometry(0.2, 42.0, 1.25));
  for (const side of [-1, 1]) {
    const px = side * 36.0;
    const jamb = new THREE.Mesh(jambGeo, frameSilMat);
    jamb.position.set(px, 24.0, 0.05);
    clerestoryFrameGroup.add(jamb);

    const innerRim = new THREE.Mesh(jambRimGeo, frameRimMat);
    innerRim.position.set(px - side * 0.62, 24.0, 0.08);
    clerestoryFrameGroup.add(innerRim);
  }

  // Soft golden-azure sunlit rim glow washing upward off the clerestory sill edge
  const skySillGlowMat = trackMat(new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        float fadeUp = pow(max(1.0 - vUv.y, 0.0), 2.4);
        float shimmer = 0.90 + 0.10 * sin(vUv.x * 18.0 + uTime * 0.55);
        vec3 col = mix(vec3(0.58, 0.85, 1.0), vec3(1.0, 0.93, 0.70), max(1.0 - vUv.y * 1.4, 0.0));
        gl_FragColor = vec4(col, fadeUp * shimmer * 0.36);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  }));
  const sillGlowBand = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(132.0, 5.2)), skySillGlowMat);
  sillGlowBand.position.set(0, 6.1, -0.35);
  clerestoryFrameGroup.add(sillGlowBand);

  skyRevealGroup.add(clerestoryFrameGroup);

  // ==========================================================================
  // Pre-allocated scratch variables for allocation-free update()
  // ==========================================================================
  const _velDir = new THREE.Vector3();
  const _defaultSpikeDir = new THREE.Vector3(0.88, -0.44, 0.14).normalize();
  const _tmpQuat = new THREE.Quaternion();
  const _upY = new THREE.Vector3(0, 1, 0);
  const _lampOffCol = new THREE.Color(0x525866);
  const _lampOnCol = new THREE.Color(0xfff0c2);
  const _lampHotCol = new THREE.Color(0xfff8dc);
  const _sunTwilCol = new THREE.Color(0x9fb8db);
  const _sunWarmCol = new THREE.Color(0xffdfaa);
  const _sunPeakCol = new THREE.Color(0xffebc2);
  const _hemiSkyTwilCol = new THREE.Color(0x52678f);
  const _hemiSkyWarmCol = new THREE.Color(0xfff1d6);
  const _hemiGndTwilCol = new THREE.Color(0x3a2f28);
  const _hemiGndWarmCol = new THREE.Color(0xb8844c);
  let _netWasDeformed = false;

  function update(t = 0, dt = 0.016, meta = null, ballState = null) {
    const safeT = Number.isFinite(t) ? t : 0;
    const safeDt = Number.isFinite(dt) ? Math.min(Math.max(dt, 0), 0.1) : 0.016;
    const showSky = Boolean(meta && meta.showSkyReveal === true);

    gymGroup.visible = !showSky;
    skyRevealGroup.visible = showSky;

    if (showSky) {
      skyDomeMat.uniforms.uTime.value = safeT;
      fMat.uniforms.uTime.value = safeT;
      if (skySillGlowMat) {
        skySillGlowMat.uniforms.uTime.value = safeT;
      }
      for (let i = 0; i < clouds.length; i++) {
        const c = clouds[i];
        c.group.position.x = c.baseX + Math.sin(safeT * 0.06 * c.speed + i * 1.1) * 8.0;
      }
      return;
    }

    // --- Dynamic penumbra-to-sunlit ramp (meta.gymLightLevel: 0.15 -> 1.25) ---
    let lightLevel;
    if (meta && Number.isFinite(meta.gymLightLevel)) {
      lightLevel = Math.max(0.05, Math.min(1.35, meta.gymLightLevel));
    } else if (safeT < 14.0) {
      lightLevel = 0.15 + 0.85 * smoothstep(0.0, 14.0, safeT);
    } else if (safeT >= 74.5 && safeT <= 82.0) {
      const finEnv = smoothstep(74.5, 76.0, safeT) * (1.0 - smoothstep(80.6, 82.0, safeT));
      lightLevel = 1.0 + finEnv * (0.18 + 0.07 * Math.sin(safeT * 3.8));
    } else {
      lightLevel = 1.0;
    }
    const day01 = clamp01((lightLevel - 0.15) / 0.85);
    const over01 = clamp01((lightLevel - 1.0) / 0.25);

    // --- Overhead gym lamps click on progressively from 0.0s to 14.0s ---
    for (let i = 0; i < gymLamps.length; i++) {
      const lamp = gymLamps[i];
      const elapsed = safeT - lamp.onTime;
      let onAmt;
      if (elapsed <= 0.0) {
        onAmt = 0.06;
      } else if (elapsed < 0.26) {
        // Crisp quick ramp with brief ballast ignition click flicker
        const r = clamp01(elapsed / 0.08);
        const flicker = elapsed > 0.08 && elapsed < 0.16 ? 0.58 : 1.0;
        onAmt = 0.06 + (0.94 * r * flicker);
      } else {
        onAmt = 1.0;
      }
      if (over01 > 0.001) {
        lamp.bulbMat.color.lerpColors(_lampOnCol, _lampHotCol, over01);
      } else {
        lamp.bulbMat.color.lerpColors(_lampOffCol, _lampOnCol, onAmt);
      }
      lamp.glowMat.opacity = onAmt * (0.34 + over01 * 0.22);
    }

    // --- Gym environment ambient shader time & light scaling ---
    windowGlowMat.uniforms.uTime.value = safeT;
    windowGlowMat.uniforms.uIntensity.value = 0.28 + 0.72 * day01 + over01 * 0.34;
    for (let i = 0; i < windowGlowBarMats.length; i++) {
      windowGlowBarMats[i].opacity = 0.16 * lightLevel;
    }

    sunbeamUniforms.uTime.value = safeT;
    const beamPulse = 0.90 + 0.12 * Math.sin(safeT * 0.65);
    sunbeamUniforms.uIntensity.value = beamPulse * lightLevel;

    dustMat.uniforms.uTime.value = safeT;
    dustMat.uniforms.uIntensity.value = 0.24 + 0.76 * lightLevel;

    trailMat.uniforms.uTime.value = safeT;

    sunDirLight.intensity = 1.85 * lightLevel;
    if (over01 > 0.001) {
      sunDirLight.color.lerpColors(_sunWarmCol, _sunPeakCol, over01);
    } else {
      sunDirLight.color.lerpColors(_sunTwilCol, _sunWarmCol, day01);
    }

    hemiLight.intensity = Math.max(0.14, 1.05 * lightLevel);
    hemiLight.color.lerpColors(_hemiSkyTwilCol, _hemiSkyWarmCol, day01);
    hemiLight.groundColor.lerpColors(_hemiGndTwilCol, _hemiGndWarmCol, day01);

    for (let i = 0; i < floorPoolMats.length; i++) {
      floorPoolMats[i].opacity = (0.22 + 0.06 * Math.sin(safeT * 0.55 + i * 0.7)) * lightLevel;
    }

    // --- Animated volleyball net deformation (meta.netImpact, 0..1) ---
    const netImpact = meta && Number.isFinite(meta.netImpact) ? clamp01(meta.netImpact) : 0.0;
    if (netImpact > 0.001) {
      const waveTime = safeT >= SPIKE_IMPACT_TIME ? (safeT - SPIKE_IMPACT_TIME) : safeT;
      const posAttr = netPlane.geometry.attributes.position;
      const posArr = posAttr.array;
      const vCount = posAttr.count;
      for (let i = 0; i < vCount; i++) {
        const idx = i * 3;
        const rx = netRestPos[idx];
        const ry = netRestPos[idx + 1];
        const rz = netRestPos[idx + 2];
        // Note: netPlane.rotation.y = +PI/2 maps local (x, y, z) -> world (z, y, -x)
        const wz = -rx;
        const wy = 1.935 + ry;
        const dz = wz - 0.55;
        const dy = wy - 2.25;
        const dist = Math.hypot(dz, dy * 1.4);
        const edgePin = smoothstep(0.0, 0.55, 4.6 - Math.abs(rx));
        const botPin = smoothstep(0.0, 0.24, wy - 1.42);
        const env = Math.exp(-dist * 0.52) * edgePin * botPin;
        const wave = Math.sin(dist * 4.4 - waveTime * 20.0) * 0.72 +
          Math.cos(waveTime * 28.0 - dist * 2.1) * 0.28;
        const bulge = Math.exp(-dist * dist * 0.85) * 0.42;
        posArr[idx + 2] = rz + netImpact * env * (bulge + wave * 0.24);
      }
      posAttr.needsUpdate = true;
      netPlane.geometry.computeVertexNormals();
      const tapeShake = netImpact * 0.045 * Math.sin(waveTime * 22.0);
      topTape.position.x = tapeShake;
      topPinStripe.position.x = tapeShake;
      _netWasDeformed = true;
    } else if (_netWasDeformed) {
      const posAttr = netPlane.geometry.attributes.position;
      posAttr.array.set(netRestPos);
      posAttr.needsUpdate = true;
      netPlane.geometry.computeVertexNormals();
      topTape.position.x = 0;
      topPinStripe.position.x = 0;
      _netWasDeformed = false;
    }

    // --- Footstep chalk/dust puffs (44.0-48.0s approach & 70.5s impact burst) ---
    const approachCtrl = meta && Number.isFinite(meta.footstepDust)
      ? clamp01(meta.footstepDust)
      : smoothstep(APPROACH_START - 0.1, APPROACH_START + 0.15, safeT) *
        (1.0 - smoothstep(APPROACH_END, APPROACH_END + 1.0, safeT));
    const approachWindow = safeT >= APPROACH_START - 0.05 && safeT <= APPROACH_END + 1.25 && approachCtrl > 0.005;
    const burstAge = safeT - BALL_FLOOR_IMPACT_TIME;
    const burstWindow = burstAge >= 0.0 && burstAge <= 1.7;

    if (approachWindow || burstWindow) {
      footstepDustPoints.visible = true;
      const fdPos = footstepDustGeo.attributes.position.array;
      const fdSize = footstepDustGeo.attributes.aSize.array;
      const fdAlpha = footstepDustGeo.attributes.aAlpha.array;
      const dustLightGain = 0.55 + 0.45 * clamp01(lightLevel);

      // Part A: Approach run footsteps (indices 0 .. DUST_APPROACH_COUNT - 1)
      for (let i = 0; i < DUST_APPROACH_COUNT; i++) {
        const idx = i * 3;
        if (!approachWindow) {
          fdAlpha[i] = 0.0;
          continue;
        }
        const st = fdSpawnTime[i];
        const age = safeT - st;
        if (age < 0.0 || age > 1.15) {
          fdAlpha[i] = 0.0;
          continue;
        }
        const life = age / 1.15;
        const spread = 1.0 - Math.exp(-age * 4.2);
        fdPos[idx] = fdBaseX[i] + fdVelX[i] * spread;
        const py = fdBaseY[i] + fdVelY[i] * spread;
        fdPos[idx + 1] = py < 0.05 ? 0.05 : (py > 0.58 ? 0.58 : py);
        fdPos[idx + 2] = fdBaseZ[i] + fdVelZ[i] * spread;
        fdSize[i] = fdBaseSize[i] * (0.65 + life * 1.45);
        const fadeIn = smoothstep(0.0, 0.08, life);
        const fadeOut = 1.0 - smoothstep(0.28, 1.0, life);
        fdAlpha[i] = fadeIn * fadeOut * approachCtrl * 0.62 * dustLightGain;
      }

      // Part B: Back-court ball impact burst at (+7.8, 0.24, +0.8) around t = 70.5s
      const burstStart = DUST_APPROACH_COUNT;
      const burstEnd = DUST_TOTAL_COUNT;
      for (let i = burstStart; i < burstEnd; i++) {
        const idx = i * 3;
        if (!burstWindow) {
          fdAlpha[i] = 0.0;
          continue;
        }
        const delayedAge = burstAge - fdSpawnTime[i];
        if (delayedAge < 0.0 || delayedAge > 1.55) {
          fdAlpha[i] = 0.0;
          continue;
        }
        const life = delayedAge / 1.55;
        const spread = 1.0 - Math.exp(-delayedAge * 3.6);
        fdPos[idx] = fdBaseX[i] + fdVelX[i] * spread;
        const py = fdBaseY[i] + fdVelY[i] * spread;
        fdPos[idx + 1] = py < 0.06 ? 0.06 : (py > 0.58 ? 0.58 : py);
        fdPos[idx + 2] = fdBaseZ[i] + fdVelZ[i] * spread;
        fdSize[i] = fdBaseSize[i] * (0.75 + life * 1.85);
        const fadeIn = smoothstep(0.0, 0.05, life);
        const fadeOut = 1.0 - smoothstep(0.22, 1.0, life);
        fdAlpha[i] = fadeIn * fadeOut * 0.78 * dustLightGain;
      }

      footstepDustGeo.attributes.position.needsUpdate = true;
      footstepDustGeo.attributes.aSize.needsUpdate = true;
      footstepDustGeo.attributes.aAlpha.needsUpdate = true;
    } else {
      footstepDustPoints.visible = false;
    }

    // --- Hero volleyball state ---
    const prevBallX = ballMesh.position.x;
    const prevBallY = ballMesh.position.y;
    const prevBallZ = ballMesh.position.z;
    if (ballState) {
      const p = ballState.position || ballState.pos;
      if (p && Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z)) {
        ballMesh.position.set(p.x, p.y, p.z);
      } else if (Number.isFinite(ballState.x) && Number.isFinite(ballState.y) && Number.isFinite(ballState.z)) {
        ballMesh.position.set(ballState.x, ballState.y, ballState.z);
      }
      if (typeof ballState.spin === 'number' && Number.isFinite(ballState.spin)) {
        ballMesh.rotation.set(ballState.spin * 0.45, ballState.spin, ballState.spin * 0.25);
      } else if (ballState.spin && typeof ballState.spin === 'object') {
        const sx = Number.isFinite(ballState.spin.x) ? ballState.spin.x : 0.0;
        const sy = Number.isFinite(ballState.spin.y) ? ballState.spin.y : 0.0;
        const sz = Number.isFinite(ballState.spin.z) ? ballState.spin.z : 0.0;
        ballMesh.rotation.x += sx * safeDt;
        ballMesh.rotation.y += sy * safeDt;
        ballMesh.rotation.z += sz * safeDt;
      } else if (ballState.rotation && Number.isFinite(ballState.rotation.x) && Number.isFinite(ballState.rotation.y) && Number.isFinite(ballState.rotation.z)) {
        ballMesh.rotation.set(ballState.rotation.x, ballState.rotation.y, ballState.rotation.z);
      }
      if (ballState.visible !== undefined) {
        ballMesh.visible = Boolean(ballState.visible);
      }
    }

    // --- Golden impact shockwave ring at (-0.85, 3.35, +0.55) ---
    const ip = meta && Number.isFinite(meta.impactProgress) ? clamp01(meta.impactProgress) : 0.0;

    // --- Spike glow halo & velocity speed-streak trail (t >= 63.6s) ---
    const isSpikeWindow = safeT >= SPIKE_GLOW_START;
    const spikeRamp = isSpikeWindow
      ? smoothstep(SPIKE_GLOW_START, SPIKE_IMPACT_TIME + 0.08, safeT) *
        (1.0 - smoothstep(70.2, 72.4, safeT))
      : 0.0;
    const stateStreak = ballState && Number.isFinite(ballState.speedStreak)
      ? ballState.speedStreak
      : 0.0;
    const extraIntensity = ballState && Number.isFinite(ballState.spikeIntensity)
      ? ballState.spikeIntensity
      : (meta && Number.isFinite(meta.spikeIntensity) ? meta.spikeIntensity : 0.0);
    const trailStrength = clamp01(Math.max(spikeRamp, stateStreak, extraIntensity));

    const haloImpactBoost = ip > 0.001 && ip < 0.999 ? (1.0 - ip) * 0.6 : 0.0;
    haloMat.uniforms.uIntensity.value = (0.08 + trailStrength * 1.15 + haloImpactBoost) * (0.35 + 0.65 * day01);
    trailMat.uniforms.uIntensity.value = trailStrength;
    trailGroup.visible = ballMesh.visible && trailStrength > 0.02;

    if (trailGroup.visible) {
      trailGroup.position.copy(ballMesh.position);
      const v = ballState && (ballState.velocity || ballState.vel);
      if (v && (v.x * v.x + v.y * v.y + v.z * v.z) > 1e-4) {
        _velDir.set(v.x, v.y, v.z).normalize();
      } else {
        const dvx = ballMesh.position.x - prevBallX;
        const dvy = ballMesh.position.y - prevBallY;
        const dvz = ballMesh.position.z - prevBallZ;
        const distSq = dvx * dvx + dvy * dvy + dvz * dvz;
        if (distSq > 1e-6) {
          _velDir.set(dvx, dvy, dvz).normalize();
        } else {
          _velDir.copy(_defaultSpikeDir);
        }
      }
      _tmpQuat.setFromUnitVectors(_upY, _velDir);
      trailGroup.quaternion.copy(_tmpQuat);
      const sLen = 0.75 + trailStrength * 1.45;
      trailGroup.scale.set(0.85 + trailStrength * 0.45, sLen, 0.85 + trailStrength * 0.45);
    }

    const baseBounce = 1.15 * lightLevel;
    if (ip > 0.001 && ip < 0.999) {
      impactRing.visible = true;
      const easeOut = 1.0 - Math.pow(1.0 - ip, 3.0);
      const fadeOut = 1.0 - smoothstep(0.28, 1.0, ip);

      // Flash sphere pops right at t = 64.0s hitstop
      const flashPop = Math.max(0.0, 1.0 - ip * 4.8);
      flashMat.opacity = flashPop * 0.92;
      const fs = 0.55 + (1.0 - flashPop) * 1.85;
      flashSphere.scale.setScalar(fs);

      // Primary expanding ring
      const s1 = 0.45 + easeOut * 4.6;
      shockRingPrimary.scale.setScalar(s1);
      shockRingMat.opacity = fadeOut * 0.95;

      // Secondary delayed cross-ring
      const ip2 = clamp01((ip - 0.08) / 0.92);
      const ease2 = 1.0 - Math.pow(1.0 - ip2, 2.4);
      shockRingSecondary.scale.setScalar(0.35 + ease2 * 3.8);
      shockRingSubMat.opacity = (1.0 - smoothstep(0.25, 1.0, ip2)) * (ip > 0.08 ? 0.82 : 0.0);

      // Flat radial energy disc
      const sd = 0.65 + easeOut * 4.9;
      impactDisc.scale.setScalar(sd);
      discMat.uniforms.uProgress.value = ip;
      discMat.uniforms.uOpacity.value = fadeOut * 0.88;

      // Radial speed spikes
      const ss = 0.55 + easeOut * 3.65;
      spikeGroup.scale.setScalar(ss);
      spikeGroup.rotation.z = ip * 0.35;
      spikeMat.opacity = fadeOut * 0.92;

      // Surge bounce light briefly on spike impact
      bounceLight.intensity = baseBounce + flashPop * 1.45 + fadeOut * 0.35;
    } else {
      impactRing.visible = false;
      bounceLight.intensity = baseBounce;
    }
  }

  function dispose() {
    for (let i = 0; i < ownedGeos.length; i++) ownedGeos[i].dispose();
    for (let i = 0; i < ownedMats.length; i++) ownedMats[i].dispose();
    for (let i = 0; i < ownedTexs.length; i++) ownedTexs[i].dispose();
    ownedGeos.length = 0;
    ownedMats.length = 0;
    ownedTexs.length = 0;
  }

  return {
    root,
    gymGroup,
    skyRevealGroup,
    ballMesh,
    impactRing,
    update,
    dispose,
  };
}

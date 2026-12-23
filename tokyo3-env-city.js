import * as THREE from 'three';

// ============================================================================
// Pastel-Anime Tokyo-3 Sunrise City & SMORS CAFE Act 4 Interior
// ES Module for Three.js 0.160.0
// ============================================================================

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (e0, e1, x) => {
  const t = clamp01((x - e0) / Math.max(1e-5, e1 - e0));
  return t * t * (3 - 2 * t);
};
const cubicOut = (u) => {
  const c = clamp01(u);
  return 1 - Math.pow(1 - c, 3);
};

// Deterministic PRNG (mulberry32) for reproducible skyline & props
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
  const bands = [85, 145, 205, 255];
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
// Procedural Canvas Texture Helpers
// ============================================================================
function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d') };
}

function finalizeTexture(canvas, { srgb = true, repeatX = 1, repeatY = 1, wrap = THREE.RepeatWrapping } = {}) {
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

function createSunHaloTexture(innerColor, midColor, outerRgba) {
  const { canvas, ctx } = makeCanvas(256, 256);
  const g = ctx.createRadialGradient(128, 128, 6, 128, 128, 128);
  g.addColorStop(0.0, innerColor);
  g.addColorStop(0.22, midColor);
  g.addColorStop(0.55, outerRgba);
  g.addColorStop(1.0, 'rgba(255, 220, 170, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return finalizeTexture(canvas, { wrap: THREE.ClampToEdgeWrapping });
}

function createSteamPuffTexture() {
  const { canvas, ctx } = makeCanvas(128, 128);
  ctx.clearRect(0, 0, 128, 128);
  const blobs = [
    [64, 66, 44, 0.55],
    [44, 72, 32, 0.45],
    [84, 70, 34, 0.48],
    [56, 48, 30, 0.42],
    [76, 52, 26, 0.36],
  ];
  for (const [cx, cy, r, a] of blobs) {
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
    g.addColorStop(0, `rgba(255, 250, 245, ${a})`);
    g.addColorStop(0.6, `rgba(255, 246, 240, ${a * 0.45})`);
    g.addColorStop(1, 'rgba(255, 246, 240, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeTexture(canvas, { wrap: THREE.ClampToEdgeWrapping });
}

function createHazardStripeTexture() {
  const { canvas, ctx } = makeCanvas(128, 128);
  ctx.fillStyle = '#F6C945';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#2B303A';
  for (let i = -128; i < 256; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 16, 0);
    ctx.lineTo(i - 112, 128);
    ctx.lineTo(i - 128, 128);
    ctx.closePath();
    ctx.fill();
  }
  return finalizeTexture(canvas, { repeatX: 1, repeatY: 1 });
}

function createBuildingFacadeTexture(variant, rng) {
  const { canvas, ctx } = makeCanvas(256, 512);
  const palettes = [
    { base: '#E9DDD6', panel: '#D7C9C3', rib: '#B9ABB2', glow: '#FFF0C2', glow2: '#FFE2A8', dark: '#56617A' },
    { base: '#DCE4EE', panel: '#C8D3E2', rib: '#9DAEC4', glow: '#D6F5FF', glow2: '#FFF3D0', dark: '#4A5B74' },
    { base: '#EAE1D4', panel: '#D6C9B8', rib: '#B5A593', glow: '#FFE8B6', glow2: '#FFD4B0', dark: '#5B5969' },
    { base: '#E0DAE9', panel: '#CCC4DA', rib: '#A399B8', glow: '#FFF5DA', glow2: '#CFF3EA', dark: '#524F70' },
    { base: '#DCE8E4', panel: '#C6D9D3', rib: '#94B0A8', glow: '#FFF2C6', glow2: '#D4F5FF', dark: '#476168' },
  ];
  const p = palettes[variant % palettes.length];

  // Subtle vertical gradient for anime architectural grounding
  const bg = ctx.createLinearGradient(0, 0, 0, 512);
  bg.addColorStop(0, p.base);
  bg.addColorStop(0.75, p.panel);
  bg.addColorStop(1, p.rib);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 512);

  // Armored structural panel seams
  ctx.strokeStyle = 'rgba(52, 58, 78, 0.24)';
  ctx.lineWidth = 2;
  for (let y = 0; y <= 512; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  for (let x = 0; x <= 256; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }

  // Vertical armored louver columns
  if (variant % 2 === 0) {
    ctx.fillStyle = 'rgba(65, 72, 92, 0.16)';
    ctx.fillRect(14, 24, 20, 464);
    ctx.fillRect(222, 24, 20, 464);
    ctx.fillStyle = 'rgba(65, 72, 92, 0.28)';
    for (let y = 28; y < 484; y += 10) {
      ctx.fillRect(16, y, 16, 4);
      ctx.fillRect(224, y, 16, 4);
    }
  }

  // Horizontal glowing window strips + dark steel bands
  const cols = variant % 3 === 0 ? 4 : 6;
  const padX = variant % 2 === 0 ? 42 : 18;
  const usableW = 256 - padX * 2;
  const cellW = usableW / cols;

  for (let row = 0; row < 26; row++) {
    const y = 18 + row * 18;
    // Armored spandrel divider every 6 floors
    if (row > 0 && row % 6 === 0) {
      ctx.fillStyle = p.rib;
      ctx.fillRect(0, y - 3, 256, 12);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(0, y - 3, 256, 2);
      continue;
    }

    // Continuous dark window recess strip
    ctx.fillStyle = p.dark;
    ctx.fillRect(padX, y, usableW, 8);

    // Glowing anime sunrise window segments
    for (let c = 0; c < cols; c++) {
      const r = rng();
      if (r < 0.42) {
        ctx.fillStyle = r < 0.28 ? p.glow : p.glow2;
        ctx.fillRect(padX + c * cellW + 2, y + 1, cellW - 4, 6);
      } else if (r < 0.65) {
        // Sky reflection tint
        ctx.fillStyle = 'rgba(180, 218, 248, 0.55)';
        ctx.fillRect(padX + c * cellW + 2, y + 1, cellW - 4, 6);
      }
    }
  }

  // Subtle corner bolts & Evangelion stencil accent stripe
  ctx.fillStyle = 'rgba(244, 152, 118, 0.72)';
  ctx.fillRect(0, 62, 256, 6);
  ctx.fillStyle = 'rgba(48, 56, 74, 0.35)';
  ctx.fillRect(0, 492, 256, 20);

  return finalizeTexture(canvas, { repeatX: 1, repeatY: 1, wrap: THREE.ClampToEdgeWrapping });
}

function createHelipadTexture() {
  const { canvas, ctx } = makeCanvas(128, 128);
  ctx.fillStyle = '#5B6476';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#FFF0B8';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(64, 64, 44, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#FFF6D8';
  ctx.fillRect(42, 34, 10, 60);
  ctx.fillRect(76, 34, 10, 60);
  ctx.fillRect(42, 59, 44, 10);
  return finalizeTexture(canvas, { wrap: THREE.ClampToEdgeWrapping });
}

function createAsphaltTexture() {
  const { canvas, ctx } = makeCanvas(256, 512);
  ctx.fillStyle = '#5E667A';
  ctx.fillRect(0, 0, 256, 512);

  // Subtle anime surface grain
  const rng = createRng(90125);
  for (let i = 0; i < 600; i++) {
    const x = rng() * 256;
    const y = rng() * 512;
    const v = rng() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(25,30,45,0.06)';
    ctx.fillStyle = v;
    ctx.fillRect(x, y, 3, 4);
  }

  // Soft shoulder darkening near curbs
  const gL = ctx.createLinearGradient(0, 0, 32, 0);
  gL.addColorStop(0, 'rgba(35,40,56,0.28)');
  gL.addColorStop(1, 'rgba(35,40,56,0)');
  ctx.fillStyle = gL;
  ctx.fillRect(0, 0, 32, 512);

  const gR = ctx.createLinearGradient(224, 0, 256, 0);
  gR.addColorStop(0, 'rgba(35,40,56,0)');
  gR.addColorStop(1, 'rgba(35,40,56,0.28)');
  ctx.fillStyle = gR;
  ctx.fillRect(224, 0, 32, 512);

  // Crisp edge lines
  ctx.fillStyle = '#F7F1E3';
  ctx.fillRect(10, 0, 6, 512);
  ctx.fillRect(240, 0, 6, 512);

  // Dashed center stripes
  ctx.fillStyle = '#FFF3CC';
  for (let y = 16; y < 512; y += 64) {
    ctx.fillRect(124, y, 8, 34);
  }

  return finalizeTexture(canvas, { repeatX: 1, repeatY: 6 });
}

function createSidewalkTexture() {
  const { canvas, ctx } = makeCanvas(128, 256);
  ctx.fillStyle = '#EFE6DC';
  ctx.fillRect(0, 0, 128, 256);

  ctx.strokeStyle = '#CFC1B5';
  ctx.lineWidth = 2;
  for (let y = 0; y <= 256; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(128, y);
    ctx.stroke();
  }
  for (let x = 0; x <= 128; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }

  // Subtle pastel checkerboard tone variation
  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 4; c++) {
      if ((r + c) % 2 === 0) {
        ctx.fillRect(c * 32 + 1, r * 32 + 1, 30, 30);
      }
    }
  }
  return finalizeTexture(canvas, { repeatX: 1, repeatY: 16 });
}

function createPlazaTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#DCD5CF';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(130, 122, 134, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 256; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1;
  for (let i = 32; i < 256; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }
  return finalizeTexture(canvas, { repeatX: 28, repeatY: 28 });
}

function createStationSignTexture() {
  const { canvas, ctx } = makeCanvas(512, 128);
  ctx.fillStyle = '#2B354B';
  ctx.fillRect(0, 0, 512, 128);
  // Pastel coral & mint accent bars
  ctx.fillStyle = '#F7A98E';
  ctx.fillRect(0, 0, 512, 16);
  ctx.fillStyle = '#89E0C5';
  ctx.fillRect(0, 112, 512, 16);
  // Inner crisp border
  ctx.strokeStyle = 'rgba(255,248,232,0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(10, 24, 492, 80);

  ctx.fillStyle = '#FFF9EE';
  ctx.font = 'bold 58px "Segoe UI", "Trebuchet MS", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('TOKYO-III', 256, 66);
  return finalizeTexture(canvas, { wrap: THREE.ClampToEdgeWrapping });
}

function createWoodFloorTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#E0AC73';
  ctx.fillRect(0, 0, 512, 512);

  const plankH = 32;
  const tones = ['#DFA86C', '#E8B67D', '#D79E61', '#E5B075', '#DC9F64'];
  for (let row = 0; row < 512 / plankH; row++) {
    const y = row * plankH;
    const offset = (row % 2) * 128;
    for (let col = -1; col < 3; col++) {
      const x = col * 256 + offset;
      ctx.fillStyle = tones[(row * 3 + col + 8) % tones.length];
      ctx.fillRect(x, y, 256, plankH);

      // Subtle wood grain lines
      ctx.fillStyle = 'rgba(130, 74, 32, 0.10)';
      ctx.fillRect(x + 6, y + 8, 244, 2);
      ctx.fillRect(x + 22, y + 20, 210, 2);

      // Plank seams
      ctx.strokeStyle = 'rgba(122, 68, 28, 0.34)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, 256, plankH);
    }
  }
  return finalizeTexture(canvas, { repeatX: 3, repeatY: 2.5 });
}

function createChalkboardTexture() {
  const { canvas, ctx } = makeCanvas(512, 256);
  // Deep cozy sage-slate chalkboard
  ctx.fillStyle = '#2F4640';
  ctx.fillRect(0, 0, 512, 256);

  // Subtle chalk dust smudge
  const g = ctx.createRadialGradient(256, 128, 20, 256, 128, 260);
  g.addColorStop(0, 'rgba(255,255,255,0.06)');
  g.addColorStop(1, 'rgba(0,0,0,0.12)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);

  // Inner dashed chalk border
  ctx.strokeStyle = 'rgba(255, 244, 214, 0.72)';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 6]);
  ctx.strokeRect(14, 14, 484, 228);
  ctx.setLineDash([]);

  // Title
  ctx.fillStyle = '#FFF5D6';
  ctx.font = 'bold 34px "Segoe UI", "Trebuchet MS", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SMORS CAFE • ABIERTO', 256, 60);

  // Divider line with little star
  ctx.strokeStyle = '#FFD08A';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(64, 78);
  ctx.lineTo(234, 78);
  ctx.moveTo(278, 78);
  ctx.lineTo(448, 78);
  ctx.stroke();
  ctx.fillStyle = '#FFD08A';
  ctx.font = '22px Arial, sans-serif';
  ctx.fillText('★', 256, 85);

  // Menu items
  ctx.textAlign = 'left';
  ctx.font = '22px "Trebuchet MS", Arial, sans-serif';
  ctx.fillStyle = '#FFF9EA';
  ctx.fillText('• Pudin Purin Caramelo', 46, 122);
  ctx.fillText('• Latte de Canela', 46, 158);
  ctx.fillText('• Té Matcha Pastel', 46, 194);
  ctx.fillText('• Galleta de Mantequilla', 46, 224);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#FFE2A0';
  ctx.fillText('¥450', 330, 122);
  ctx.fillText('¥380', 330, 158);
  ctx.fillText('¥420', 330, 194);
  ctx.fillText('¥260', 330, 224);

  // Tiny pudding drawings on the right side
  const drawPudding = (cx, cy, s) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    // Plate
    ctx.fillStyle = '#FFF7E8';
    ctx.beginPath();
    ctx.ellipse(0, 24, 34, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    // Custard body
    ctx.fillStyle = '#FFD86E';
    ctx.beginPath();
    ctx.moveTo(-22, 20);
    ctx.lineTo(-16, -12);
    ctx.lineTo(16, -12);
    ctx.lineTo(22, 20);
    ctx.closePath();
    ctx.fill();
    // Caramel cap
    ctx.fillStyle = '#A85C2A';
    ctx.beginPath();
    ctx.moveTo(-17, -6);
    ctx.quadraticCurveTo(-8, 2, -2, -6);
    ctx.quadraticCurveTo(6, 3, 17, -6);
    ctx.lineTo(15, -14);
    ctx.quadraticCurveTo(0, -22, -15, -14);
    ctx.closePath();
    ctx.fill();
    // Cute eyes
    ctx.fillStyle = '#3D2618';
    ctx.beginPath();
    ctx.arc(-6, 6, 2.3, 0, Math.PI * 2);
    ctx.arc(6, 6, 2.3, 0, Math.PI * 2);
    ctx.fill();
    // Smile
    ctx.strokeStyle = '#3D2618';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 8, 3.5, 0.2, Math.PI - 0.2);
    ctx.stroke();
    // Cherry on top
    ctx.fillStyle = '#FF7E8A';
    ctx.beginPath();
    ctx.arc(0, -20, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawPudding(418, 134, 1.05);
  drawPudding(418, 202, 0.72);

  return finalizeTexture(canvas, { wrap: THREE.ClampToEdgeWrapping });
}

function createPlaqueTexture() {
  const { canvas, ctx } = makeCanvas(512, 112);
  // Rich warm caramel-oak sign background
  const g = ctx.createLinearGradient(0, 0, 0, 112);
  g.addColorStop(0, '#8C5229');
  g.addColorStop(0.5, '#6E3E1E');
  g.addColorStop(1, '#583016');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 112);

  // Cream-gold scalloped border
  ctx.strokeStyle = '#FFE4A0';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 96);
  ctx.strokeStyle = '#FFF5D8';
  ctx.lineWidth = 2;
  ctx.strokeRect(16, 16, 480, 80);

  // Soft warm text glow
  ctx.shadowColor = 'rgba(255, 224, 130, 0.8)';
  ctx.shadowBlur = 10;
  ctx.fillStyle = '#FFF9E8';
  ctx.font = 'bold 34px "Segoe UI", "Trebuchet MS", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🍮 SMORS CAFE • ¡ABIERTO!', 256, 57);
  ctx.shadowBlur = 0;

  return finalizeTexture(canvas, { wrap: THREE.ClampToEdgeWrapping });
}

function createAwningTexture() {
  const { canvas, ctx } = makeCanvas(256, 128);
  const stripeW = 32;
  for (let x = 0; x < 256; x += stripeW) {
    ctx.fillStyle = (x / stripeW) % 2 === 0 ? '#F48B7B' : '#FFF4E4';
    ctx.fillRect(x, 0, stripeW, 128);
  }
  // Subtle underside shadow gradient
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, 'rgba(255,255,255,0.16)');
  g.addColorStop(1, 'rgba(120,40,35,0.14)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 128);
  return finalizeTexture(canvas, { repeatX: 5, repeatY: 1 });
}

function createGodRayTexture() {
  const { canvas, ctx } = makeCanvas(128, 256);
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.0, 'rgba(255, 240, 195, 0.34)');
  g.addColorStop(0.45, 'rgba(255, 232, 175, 0.16)');
  g.addColorStop(1.0, 'rgba(255, 224, 160, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 256);

  // Soft horizontal feathering
  ctx.globalCompositeOperation = 'destination-in';
  const gx = ctx.createLinearGradient(0, 0, 128, 0);
  gx.addColorStop(0.0, 'rgba(0,0,0,0)');
  gx.addColorStop(0.28, 'rgba(0,0,0,1)');
  gx.addColorStop(0.72, 'rgba(0,0,0,1)');
  gx.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = gx;
  ctx.fillRect(0, 0, 128, 256);
  ctx.globalCompositeOperation = 'source-over';
  return finalizeTexture(canvas, { wrap: THREE.ClampToEdgeWrapping });
}

// ============================================================================
// Export 2: Complete Tokyo-3 Environment + Act 4 SMORS CAFE Interior
// ============================================================================
export function createTokyo3Environment(toonMap) {
  const ownedTextures = new Set();
  const ownedGeometries = new Set();
  const ownedMaterials = new Set();

  const trackTex = (t) => {
    if (t) ownedTextures.add(t);
    return t;
  };
  const trackGeo = (g) => {
    if (g) ownedGeometries.add(g);
    return g;
  };
  const trackMat = (m) => {
    if (m) ownedMaterials.add(m);
    return m;
  };

  const gradMap = toonMap || trackTex(createToonGradientMap());

  const toonMat = (color, opts = {}) =>
    trackMat(
      new THREE.MeshToonMaterial({
        color,
        gradientMap: gradMap,
        ...opts,
      })
    );

  const basicMat = (color, opts = {}) =>
    trackMat(
      new THREE.MeshBasicMaterial({
        color,
        ...opts,
      })
    );

  const root = new THREE.Group();
  root.name = 'tokyo3EnvironmentRoot';

  const skyGroup = new THREE.Group();
  skyGroup.name = 'skyGroup';
  root.add(skyGroup);

  const exteriorGroup = new THREE.Group();
  exteriorGroup.name = 'exteriorGroup';
  root.add(exteriorGroup);

  const cafeInteriorGroup = new THREE.Group();
  cafeInteriorGroup.name = 'cafeInteriorGroup';
  cafeInteriorGroup.visible = false;
  root.add(cafeInteriorGroup);

  // ==========================================================================
  // 1. SKY DOME, SUN DISC, DRIFTING CLOUDS & HAKONE MOUNTAINS
  // ==========================================================================
  const skyUniforms = {
    uSunProgress: { value: 0.0 },
    uSkyBlue: { value: 0.0 },
    uSunDir: { value: new THREE.Vector3(0, 0.15, -1).normalize() },
    uTime: { value: 0.0 },
  };

  const skyGeo = trackGeo(new THREE.SphereGeometry(180, 32, 24));
  const skyMat = trackMat(
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: skyUniforms,
      vertexShader: /* glsl */ `
        varying vec3 vWorldDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldDir = normalize(position);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uSunProgress;
        uniform float uSkyBlue;
        uniform vec3 uSunDir;
        varying vec3 vWorldDir;

        void main() {
          vec3 dir = normalize(vWorldDir);
          float h = clamp(dir.y, -0.15, 1.0);
          float tMid = smoothstep(-0.02, 0.34, h);
          float tTop = smoothstep(0.24, 0.92, h);

          // Dawn palette
          vec3 dawnH = vec3(1.000, 0.784, 0.596);   // #FFC898
          vec3 dawnM = vec3(0.937, 0.643, 0.722);   // #EFA4B8
          vec3 dawnZ = vec3(0.337, 0.388, 0.612);   // #56639C

          // Morning palette
          vec3 mornH = vec3(1.000, 0.941, 0.788);   // #FFF0C9
          vec3 mornM = vec3(0.616, 0.831, 0.961);   // #9DD4F5
          vec3 mornZ = vec3(0.365, 0.663, 0.914);   // #5DA9E9

          // Act 4 clear anime blue sky palette
          vec3 act4H = vec3(1.000, 0.976, 0.910);   // #FFF9E8
          vec3 act4M = vec3(0.424, 0.769, 0.980);   // #6CC4FA
          vec3 act4Z = vec3(0.184, 0.553, 0.910);   // #2F8DE8

          vec3 colH = mix(mix(dawnH, mornH, uSunProgress), act4H, uSkyBlue);
          vec3 colM = mix(mix(dawnM, mornM, uSunProgress), act4M, uSkyBlue);
          vec3 colZ = mix(mix(dawnZ, mornZ, uSunProgress), act4Z, uSkyBlue);

          vec3 sky = mix(colH, colM, tMid);
          sky = mix(sky, colZ, tTop);

          // Soft painterly sun forward glow
          float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
          float broadGlow = pow(sunDot, 6.0) * mix(0.38, 0.20, uSkyBlue);
          float tightGlow = pow(sunDot, 42.0) * 0.45;
          vec3 glowCol = mix(vec3(1.0, 0.82, 0.60), vec3(1.0, 0.96, 0.84), max(uSunProgress, uSkyBlue));
          sky += glowCol * (broadGlow + tightGlow);

          // Soft pastel haze just below horizon
          float below = smoothstep(0.02, -0.14, h);
          sky = mix(sky, colH * 0.96, below * 0.65);

          gl_FragColor = vec4(sky, 1.0);
        }
      `,
    })
  );
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  skyDome.renderOrder = -10;
  skyGroup.add(skyDome);

  // Glowing sun disc + soft additive halo sprites at z = -125
  const sunRig = new THREE.Group();
  sunRig.position.set(0, 12, -125);
  skyGroup.add(sunRig);

  const sunDiscGeo = trackGeo(new THREE.CircleGeometry(7.2, 32));
  const sunDiscMat = basicMat(0xfff9e0, { fog: false, depthWrite: false });
  const sunDisc = new THREE.Mesh(sunDiscGeo, sunDiscMat);
  sunRig.add(sunDisc);

  const haloInnerTex = trackTex(
    createSunHaloTexture('rgba(255,252,225,0.95)', 'rgba(255,222,148,0.55)', 'rgba(255,188,124,0.16)')
  );
  const haloOuterTex = trackTex(
    createSunHaloTexture('rgba(255,235,190,0.42)', 'rgba(255,194,150,0.18)', 'rgba(255,168,145,0.04)')
  );

  const haloInnerMat = trackMat(
    new THREE.SpriteMaterial({
      map: haloInnerTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    })
  );
  const haloInner = new THREE.Sprite(haloInnerMat);
  haloInner.scale.set(34, 34, 1);
  sunRig.add(haloInner);

  const haloOuterMat = trackMat(
    new THREE.SpriteMaterial({
      map: haloOuterTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    })
  );
  const haloOuter = new THREE.Sprite(haloOuterMat);
  haloOuter.scale.set(68, 68, 1);
  sunRig.add(haloOuter);

  // Stylized drifting pastel anime cloud clusters
  const cloudRng = createRng(30313);
  const cloudMainMat = toonMat(0xfff6ee, { fog: false });
  const cloudShadeMat = toonMat(0xf4d7de, { fog: false });
  const puffSphereGeo = trackGeo(new THREE.SphereGeometry(1, 12, 10));

  const clouds = [];
  for (let i = 0; i < 20; i++) {
    const cluster = new THREE.Group();
    const angle = (i / 20) * Math.PI * 2 + (cloudRng() - 0.5) * 0.25;
    const dist = 52 + cloudRng() * 72;
    const baseX = Math.cos(angle) * dist;
    const baseY = 30 + cloudRng() * 34;
    const baseZ = Math.sin(angle) * dist - 14;
    cluster.position.set(baseX, baseY, baseZ);

    const puffCount = 5 + Math.floor(cloudRng() * 4);
    for (let p = 0; p < puffCount; p++) {
      const rx = 3.2 + cloudRng() * 4.5;
      const ry = 1.6 + cloudRng() * 2.1;
      const rz = 2.6 + cloudRng() * 3.0;
      const px = (p - (puffCount - 1) * 0.5) * (3.1 + cloudRng() * 1.4);
      const py = (cloudRng() - 0.35) * 1.8 + (p === Math.floor(puffCount / 2) ? 1.3 : 0);
      const pz = (cloudRng() - 0.5) * 2.2;
      const puff = new THREE.Mesh(puffSphereGeo, py < 0.0 ? cloudShadeMat : cloudMainMat);
      puff.position.set(px, py, pz);
      puff.scale.set(rx, ry, rz);
      cluster.add(puff);
    }

    const scale = 0.85 + cloudRng() * 0.75;
    cluster.scale.setScalar(scale);
    skyGroup.add(cluster);
    clouds.push({
      group: cluster,
      baseX,
      baseY,
      baseZ,
      speed: 0.45 + cloudRng() * 0.75,
      range: 140,
      phase: cloudRng() * Math.PI * 2,
    });
  }

  // Distant Hakone mountain silhouette ring (radius ~ 115–145)
  const mountainFarMat = toonMat(0x9a9fc4, { fog: false });
  const mountainNearMat = toonMat(0xb6a8c6, { fog: false });
  const mtRng = createRng(77411);

  const buildMountainRing = (radius, baseHeight, amp, count, mat, yOffset) => {
    const group = new THREE.Group();
    const coneGeo = trackGeo(new THREE.ConeGeometry(1, 1, 7));
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + (mtRng() - 0.5) * 0.08;
      // Leave a slightly lower valley right along -Z so sunrise peeks cleanly
      const valleyFactor = Math.abs(Math.sin(a * 0.5)) < 0.16 && Math.cos(a) < 0 ? 0.55 : 1.0;
      const r = radius + (mtRng() - 0.5) * 10;
      const h = (baseHeight + mtRng() * amp) * valleyFactor;
      const w = 18 + mtRng() * 14;
      const m = new THREE.Mesh(coneGeo, mat);
      m.position.set(Math.sin(a) * r, yOffset + h * 0.5 - 2, Math.cos(a) * r);
      m.scale.set(w, h, w * (0.72 + mtRng() * 0.35));
      m.rotation.y = a + mtRng() * 0.6;
      group.add(m);
    }
    return group;
  };

  skyGroup.add(buildMountainRing(138, 22, 26, 36, mountainFarMat, -2));
  skyGroup.add(buildMountainRing(119, 12, 16, 34, mountainNearMat, -2));

  // ==========================================================================
  // 2. LIGHTING RIG
  // ==========================================================================
  const sunLight = new THREE.DirectionalLight(0xffd2a0, 2.2);
  sunLight.position.set(-18, 16, -68);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.left = -45;
  sunLight.shadow.camera.right = 45;
  sunLight.shadow.camera.top = 45;
  sunLight.shadow.camera.bottom = -45;
  sunLight.shadow.camera.near = 5;
  sunLight.shadow.camera.far = 220;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.04;
  sunLight.target.position.set(0, 0, -10);
  root.add(sunLight);
  root.add(sunLight.target);

  const hemiLight = new THREE.HemisphereLight(0xf6bfd0, 0xc9a3a8, 1.05);
  root.add(hemiLight);

  const rimLight = new THREE.DirectionalLight(0xc2dfff, 0.55);
  rimLight.position.set(28, 22, 42);
  root.add(rimLight);

  const interiorLights = [];
  const createInteriorPoint = (color, intensity, distance, x, y, z) => {
    const pl = new THREE.PointLight(color, intensity, distance, 1.5);
    pl.position.set(x, y, z);
    pl.visible = false;
    cafeInteriorGroup.add(pl);
    interiorLights.push(pl);
    return pl;
  };
  const intCounterLight = createInteriorPoint(0xffddb0, 2.2, 16, 0, 4.5, -4.0);
  const intLeftLight = createInteriorPoint(0xffe6c2, 1.7, 14, -3.1, 4.3, 0.8);
  const intRightLight = createInteriorPoint(0xffe6c2, 1.7, 14, 3.0, 4.3, 0.6);

  const lights = { sunLight, hemiLight, rimLight, interiorLights };

  // ==========================================================================
  // 3. EXTERIOR TOKYO-3 CITY
  // ==========================================================================
  const plazaTex = trackTex(createPlazaTexture());
  const groundMat = toonMat(0xe6dfd9, { map: plazaTex });
  const groundGeo = trackGeo(new THREE.PlaneGeometry(340, 340));
  const groundMesh = new THREE.Mesh(groundGeo, groundMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.y = -0.02;
  groundMesh.receiveShadow = true;
  exteriorGroup.add(groundMesh);

  // Subtle paved collar apron around central avenue
  const apronMat = toonMat(0xd4ced6);
  const apronGeo = trackGeo(new THREE.PlaneGeometry(110, 118));
  const apron = new THREE.Mesh(apronGeo, apronMat);
  apron.rotation.x = -Math.PI / 2;
  apron.position.set(0, 0.0, -15);
  apron.receiveShadow = true;
  exteriorGroup.add(apron);

  // Main boulevard along Z-axis: x ∈ [-5.5, 5.5], z ∈ [-65, +35]
  const asphaltTex = trackTex(createAsphaltTexture());
  const roadMat = toonMat(0xffffff, { map: asphaltTex });
  const roadGeo = trackGeo(new THREE.BoxGeometry(11.0, 0.04, 100.0));
  const roadMesh = new THREE.Mesh(roadGeo, roadMat);
  roadMesh.position.set(0, 0.02, -15);
  roadMesh.receiveShadow = true;
  exteriorGroup.add(roadMesh);

  // Crosswalk zebra stripes near z = -3.5 (matching Keroppi at (6.8, 0.12, -3.5))
  const stripeMat = toonMat(0xfffaf0);
  const stripeGeo = trackGeo(new THREE.BoxGeometry(0.62, 0.015, 2.8));
  const addCrosswalk = (zPos) => {
    for (let x = -4.2; x <= 4.21; x += 1.2) {
      const s = new THREE.Mesh(stripeGeo, stripeMat);
      s.position.set(x, 0.046, zPos);
      s.receiveShadow = true;
      exteriorGroup.add(s);
    }
    // Crisp stop bars
    const barGeo = trackGeo(new THREE.BoxGeometry(4.4, 0.014, 0.35));
    const barR = new THREE.Mesh(barGeo, stripeMat);
    barR.position.set(2.5, 0.046, zPos + 2.3);
    exteriorGroup.add(barR);
    const barL = new THREE.Mesh(barGeo, stripeMat);
    barL.position.set(-2.5, 0.046, zPos - 2.3);
    exteriorGroup.add(barL);
  };
  addCrosswalk(-3.5);
  addCrosswalk(-32.0);

  // Sidewalks on both sides: x ∈ [-8.5, -5.5] and [5.5, 8.5], top at y = 0.12, z ∈ [-65, +35]
  const sidewalkTex = trackTex(createSidewalkTexture());
  const sidewalkMat = toonMat(0xffffff, { map: sidewalkTex });
  const curbMat = toonMat(0xcac2c6);
  const tactileMat = toonMat(0xf4cf64);

  const swGeo = trackGeo(new THREE.BoxGeometry(3.0, 0.12, 100.0));
  const curbGeo = trackGeo(new THREE.BoxGeometry(0.18, 0.13, 100.0));
  const tactileGeo = trackGeo(new THREE.BoxGeometry(0.28, 0.012, 100.0));

  for (const side of [-1, 1]) {
    const sw = new THREE.Mesh(swGeo, sidewalkMat);
    sw.position.set(side * 7.0, 0.06, -15);
    sw.receiveShadow = true;
    exteriorGroup.add(sw);

    const curb = new THREE.Mesh(curbGeo, curbMat);
    curb.position.set(side * 5.56, 0.065, -15);
    curb.receiveShadow = true;
    exteriorGroup.add(curb);

    const tactile = new THREE.Mesh(tactileGeo, tactileMat);
    tactile.position.set(side * 6.02, 0.124, -15);
    tactile.receiveShadow = true;
    exteriorGroup.add(tactile);
  }

  // --------------------------------------------------------------------------
  // 48 Armored Tokyo-3 Skyscrapers with Hydraulic Emergence, Hatches & Steam
  // --------------------------------------------------------------------------
  const towerRng = createRng(20150622);
  const hazardTex = trackTex(createHazardStripeTexture());
  const hazardMat = toonMat(0xffffff, { map: hazardTex });
  const helipadTex = trackTex(createHelipadTexture());
  const helipadMat = toonMat(0xffffff, { map: helipadTex });
  const steamTex = trackTex(createSteamPuffTexture());

  const facadeTextures = [];
  for (let i = 0; i < 5; i++) {
    facadeTextures.push(trackTex(createBuildingFacadeTexture(i, towerRng)));
  }

  const hatchFrameMat = toonMat(0x3a404f);
  const hatchDoorMat = toonMat(0x525b70);
  const louverMat = toonMat(0x6d7488);
  const antennaMat = toonMat(0x8890a4);
  const beaconGeo = trackGeo(new THREE.SphereGeometry(0.22, 8, 8));
  const beaconMat = basicMat(0xff5a5a);
  const accentColors = [0xf29f85, 0x89d6c0, 0xa8b8e6, 0xf2c879, 0xe8a8be];
  const capPalette = [0xede6e1, 0xdce3ec, 0xe8dfd5, 0xdfd9e8, 0xdbe6e2];

  // Exactly 48 carefully verified coordinates:
  // - Boulevard + sidewalk clearance: |x| > 10.5 for z >= -42
  // - Viaduct clearance: avoid z ∈ [-21.5, -14.5]
  // - Station platform clearance: avoid x ∈ [5, 27.5], z ∈ [-22.5, -13.5]
  const towerCoords = [
    // West inner avenue (7)
    [-15.4, 24.0], [-15.8, 16.0], [-15.2, 8.0], [-15.6, 0.0], [-15.4, -8.0],
    [-15.8, -28.0], [-15.4, -36.5],
    // West outer avenue (6)
    [-25.4, 24.5], [-26.2, 14.0], [-25.6, 4.0], [-26.0, -6.5],
    [-25.8, -28.0], [-26.4, -37.0],
    // West far skyline (5)
    [-36.5, 19.0], [-37.2, 7.0], [-36.8, -5.0], [-37.0, -29.0], [-37.5, -39.0],

    // East inner avenue (7)
    [15.4, 24.0], [15.8, 16.0], [15.2, 8.0], [15.6, 0.0], [15.4, -8.0],
    [15.8, -28.0], [15.4, -36.5],
    // East outer avenue (6)
    [25.4, 24.5], [26.2, 14.0], [25.6, 4.0], [26.0, -6.5],
    [25.8, -28.0], [26.4, -37.0],
    // East far skyline (5)
    [36.5, 19.0], [37.2, 7.0], [36.8, -5.0], [37.0, -29.0], [37.5, -39.0],

    // Background skyline behind z < -42 (12) — framed V-gap for sunrise disc
    [-36.0, -47.0], [-24.0, -47.0], [-12.8, -47.0], [12.8, -47.0], [24.0, -47.0], [36.0, -47.0],
    [-31.5, -59.0], [-19.0, -59.0], [-8.0, -59.0], [8.0, -59.0], [19.0, -59.0], [31.5, -59.0],
  ]; // Total = 7+6+5 + 7+6+5 + 12 = 48

  const sharedBoxGeo = trackGeo(new THREE.BoxGeometry(1, 1, 1));
  const sharedCylGeo = trackGeo(new THREE.CylinderGeometry(0.5, 0.5, 1, 10));
  const sharedPadGeo = trackGeo(new THREE.PlaneGeometry(1, 1));

  const towers = [];
  const beacons = [];

  towerCoords.forEach(([tx, tz], idx) => {
    const distFromCenter = Math.hypot(tx, tz + 10);
    const w = 5.4 + towerRng() * 2.1;
    const d = 5.2 + towerRng() * 2.0;
    const baseH = tz < -42 ? 22 + towerRng() * 24 : distFromCenter > 30 ? 20 + towerRng() * 22 : 14 + towerRng() * 20;
    const height = Number(baseH.toFixed(2));
    const archetype = idx % 4;
    const fIdx = idx % facadeTextures.length;
    const facadeMat = toonMat(0xffffff, { map: facadeTextures[fIdx] });
    const trimMat = toonMat(capPalette[fIdx]);
    const accentMat = toonMat(accentColors[idx % accentColors.length]);

    // Staggered emergence: startT ∈ [0, 14], dur ∈ [6, 11], ending by t = 25s
    const startT = towerRng() * 14.0;
    const maxDur = Math.max(6.0, Math.min(11.0, 25.0 - startT));
    const dur = 6.0 + towerRng() * (maxDur - 6.0);

    // Static ground hatch collar at (tx, 0, tz)
    const hatchGroup = new THREE.Group();
    hatchGroup.position.set(tx, 0, tz);
    exteriorGroup.add(hatchGroup);

    const rimThick = 0.55;
    const outerW = w + rimThick * 2 + 0.5;
    const outerD = d + rimThick * 2 + 0.5;
    const rimH = 0.14;

    // 4 collar rim bars
    const rimN = new THREE.Mesh(sharedBoxGeo, hatchFrameMat);
    rimN.scale.set(outerW, rimH, rimThick);
    rimN.position.set(0, rimH * 0.5, -(d * 0.5 + 0.25 + rimThick * 0.5));
    rimN.receiveShadow = true;
    hatchGroup.add(rimN);

    const rimS = new THREE.Mesh(sharedBoxGeo, hatchFrameMat);
    rimS.scale.set(outerW, rimH, rimThick);
    rimS.position.set(0, rimH * 0.5, d * 0.5 + 0.25 + rimThick * 0.5);
    rimS.receiveShadow = true;
    hatchGroup.add(rimS);

    const rimW = new THREE.Mesh(sharedBoxGeo, hatchFrameMat);
    rimW.scale.set(rimThick, rimH, d + 0.5);
    rimW.position.set(-(w * 0.5 + 0.25 + rimThick * 0.5), rimH * 0.5, 0);
    rimW.receiveShadow = true;
    hatchGroup.add(rimW);

    const rimE = new THREE.Mesh(sharedBoxGeo, hatchFrameMat);
    rimE.scale.set(rimThick, rimH, d + 0.5);
    rimE.position.set(w * 0.5 + 0.25 + rimThick * 0.5, rimH * 0.5, 0);
    rimE.receiveShadow = true;
    hatchGroup.add(rimE);

    // Dark shaft base liner inside collar
    const shaft = new THREE.Mesh(sharedPadGeo, hatchFrameMat);
    shaft.rotation.x = -Math.PI / 2;
    shaft.scale.set(w + 0.5, d + 0.5, 1);
    shaft.position.y = 0.015;
    hatchGroup.add(shaft);

    // 4 hazard yellow-black corner tabs
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const tab = new THREE.Mesh(sharedBoxGeo, hazardMat);
        tab.scale.set(0.95, 0.18, 0.95);
        tab.position.set(sx * (outerW * 0.5 - 0.35), 0.09, sz * (outerD * 0.5 - 0.35));
        hatchGroup.add(tab);
      }
    }

    // 2 sliding/hinged blast hatch doors
    const doorHalfW = (w + 0.45) * 0.5;
    const doorL = new THREE.Mesh(sharedBoxGeo, hatchDoorMat);
    doorL.scale.set(doorHalfW, 0.12, d + 0.45);
    doorL.position.set(-doorHalfW * 0.5, 0.1, 0);
    doorL.receiveShadow = true;
    hatchGroup.add(doorL);

    const doorR = new THREE.Mesh(sharedBoxGeo, hatchDoorMat);
    doorR.scale.set(doorHalfW, 0.12, d + 0.45);
    doorR.position.set(doorHalfW * 0.5, 0.1, 0);
    doorR.receiveShadow = true;
    hatchGroup.add(doorR);

    // Rising tower body
    const towerGroup = new THREE.Group();
    towerGroup.position.set(tx, -height - 1.5, tz);
    exteriorGroup.add(towerGroup);

    if (archetype === 0) {
      // Stepped brutalist spire
      const baseHPart = height * 0.58;
      const body = new THREE.Mesh(sharedBoxGeo, facadeMat);
      body.scale.set(w, baseHPart, d);
      body.position.y = baseHPart * 0.5;
      body.castShadow = true;
      body.receiveShadow = true;
      towerGroup.add(body);

      const midH = height * 0.28;
      const mid = new THREE.Mesh(sharedBoxGeo, facadeMat);
      mid.scale.set(w * 0.78, midH, d * 0.78);
      mid.position.y = baseHPart + midH * 0.5;
      mid.castShadow = true;
      mid.receiveShadow = true;
      towerGroup.add(mid);

      const topH = height * 0.14;
      const top = new THREE.Mesh(sharedBoxGeo, trimMat);
      top.scale.set(w * 0.56, topH, d * 0.56);
      top.position.y = baseHPart + midH + topH * 0.5;
      top.castShadow = true;
      towerGroup.add(top);

      // Accent belt
      const belt = new THREE.Mesh(sharedBoxGeo, accentMat);
      belt.scale.set(w * 1.03, 0.45, d * 1.03);
      belt.position.y = baseHPart;
      towerGroup.add(belt);

      // Twin antennas + aviation beacon
      for (const s of [-1, 1]) {
        const ant = new THREE.Mesh(sharedCylGeo, antennaMat);
        ant.scale.set(0.14, 3.2 + (s > 0 ? 1.2 : 0), 0.14);
        ant.position.set(s * w * 0.16, height + 1.6 + (s > 0 ? 0.6 : 0), 0);
        towerGroup.add(ant);
      }
      const b = new THREE.Mesh(beaconGeo, beaconMat);
      b.position.set(w * 0.16, height + 4.4, 0);
      towerGroup.add(b);
      beacons.push({ mesh: b, phase: towerRng() * Math.PI * 2 });
    } else if (archetype === 1) {
      // Chamfered monolith with armor fins + rooftop helipad
      const body = new THREE.Mesh(sharedBoxGeo, facadeMat);
      body.scale.set(w * 0.92, height, d * 0.92);
      body.position.y = height * 0.5;
      body.castShadow = true;
      body.receiveShadow = true;
      towerGroup.add(body);

      // Diagonal armor shoulder fins
      for (const sx of [-1, 1]) {
        const fin = new THREE.Mesh(sharedBoxGeo, louverMat);
        fin.scale.set(0.65, height * 0.88, d * 0.42);
        fin.position.set(sx * (w * 0.48), height * 0.44, 0);
        fin.castShadow = true;
        towerGroup.add(fin);
      }

      const cap = new THREE.Mesh(sharedBoxGeo, trimMat);
      cap.scale.set(w * 0.96, 0.85, d * 0.96);
      cap.position.y = height - 0.3;
      towerGroup.add(cap);

      const pad = new THREE.Mesh(sharedPadGeo, helipadMat);
      pad.rotation.x = -Math.PI / 2;
      pad.scale.set(Math.min(w, d) * 0.68, Math.min(w, d) * 0.68, 1);
      pad.position.y = height + 0.14;
      towerGroup.add(pad);

      const b = new THREE.Mesh(beaconGeo, beaconMat);
      b.position.set(w * 0.38, height + 0.38, d * 0.38);
      towerGroup.add(b);
      beacons.push({ mesh: b, phase: towerRng() * Math.PI * 2 });
    } else if (archetype === 2) {
      // Twin-core cooling tower bridged by skywalk conduits
      for (const sx of [-1, 1]) {
        const sub = new THREE.Mesh(sharedBoxGeo, facadeMat);
        sub.scale.set(w * 0.42, height * (sx < 0 ? 1.0 : 0.9), d * 0.88);
        sub.position.set(sx * w * 0.25, (height * (sx < 0 ? 1.0 : 0.9)) * 0.5, 0);
        sub.castShadow = true;
        sub.receiveShadow = true;
        towerGroup.add(sub);
      }
      // Bridges
      for (const frac of [0.35, 0.68]) {
        const br = new THREE.Mesh(sharedBoxGeo, accentMat);
        br.scale.set(w * 0.32, 0.95, d * 0.55);
        br.position.y = height * frac;
        towerGroup.add(br);
      }
      // Exhaust stack
      const stk = new THREE.Mesh(sharedCylGeo, trimMat);
      stk.scale.set(1.1, 2.2, 1.1);
      stk.position.set(-w * 0.25, height + 1.1, 0);
      towerGroup.add(stk);

      const b = new THREE.Mesh(beaconGeo, beaconMat);
      b.position.set(-w * 0.25, height + 2.35, 0);
      towerGroup.add(b);
      beacons.push({ mesh: b, phase: towerRng() * Math.PI * 2 });
    } else {
      // Terraced fortress block with armored corner buttresses
      const body = new THREE.Mesh(sharedBoxGeo, facadeMat);
      body.scale.set(w, height * 0.78, d);
      body.position.y = height * 0.39;
      body.castShadow = true;
      body.receiveShadow = true;
      towerGroup.add(body);

      const top = new THREE.Mesh(sharedBoxGeo, facadeMat);
      top.scale.set(w * 0.76, height * 0.22, d * 0.72);
      top.position.y = height * 0.89;
      top.castShadow = true;
      towerGroup.add(top);

      // Corner armored buttresses
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const bt = new THREE.Mesh(sharedBoxGeo, louverMat);
          bt.scale.set(0.65, height * 0.72, 0.65);
          bt.position.set(sx * (w * 0.48), height * 0.36, sz * (d * 0.48));
          towerGroup.add(bt);
        }
      }

      const hvac = new THREE.Mesh(sharedBoxGeo, accentMat);
      hvac.scale.set(w * 0.36, 1.1, d * 0.34);
      hvac.position.set(0, height + 0.55, 0);
      towerGroup.add(hvac);

      const ant = new THREE.Mesh(sharedCylGeo, antennaMat);
      ant.scale.set(0.16, 2.8, 0.16);
      ant.position.set(w * 0.2, height + 1.4, -d * 0.16);
      towerGroup.add(ant);

      const b = new THREE.Mesh(beaconGeo, beaconMat);
      b.position.set(w * 0.2, height + 2.9, -d * 0.16);
      towerGroup.add(b);
      beacons.push({ mesh: b, phase: towerRng() * Math.PI * 2 });
    }

    // Subtle rising white steam puffs near base collar
    const steamPuffs = [];
    for (let s = 0; s < 3; s++) {
      const sMat = trackMat(
        new THREE.SpriteMaterial({
          map: steamTex,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        })
      );
      const sp = new THREE.Sprite(sMat);
      const ang = (s / 3) * Math.PI * 2 + towerRng() * 0.8;
      const ox = Math.cos(ang) * (w * 0.55 + 0.35);
      const oz = Math.sin(ang) * (d * 0.55 + 0.35);
      sp.position.set(tx + ox, 0.8, tz + oz);
      sp.scale.set(2.4, 2.4, 1);
      sp.visible = false;
      exteriorGroup.add(sp);
      steamPuffs.push({ sprite: sp, mat: sMat, ox, oz, phase: towerRng() * Math.PI * 2, speed: 0.7 + towerRng() * 0.4 });
    }

    towers.push({
      towerGroup,
      doorL,
      doorR,
      doorHalfW,
      height,
      startT,
      dur,
      steamPuffs,
      tx,
      tz,
    });
  });

  // --------------------------------------------------------------------------
  // Elevated Train Viaduct (z = -18, y = 8.5) & Station Platform
  // --------------------------------------------------------------------------
  const viaductGroup = new THREE.Group();
  exteriorGroup.add(viaductGroup);

  const concreteMat = toonMat(0xe5dfd7);
  const concreteDarkMat = toonMat(0xb9b4bf);
  const railMat = toonMat(0x6b7280);
  const guardrailMat = toonMat(0x9ca5b8);

  // Main elevated concrete viaduct deck along X-axis
  const deck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(190, 0.82, 4.4)), concreteMat);
  deck.position.set(0, 8.09, -18); // top face at y = 8.50
  deck.castShadow = true;
  deck.receiveShadow = true;
  viaductGroup.add(deck);

  // Concrete under-girder bevel
  const girder = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(190, 0.55, 2.9)), concreteDarkMat);
  girder.position.set(0, 7.42, -18);
  viaductGroup.add(girder);

  // Ballast bed + twin rails
  const ballast = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(190, 0.1, 2.2)), concreteDarkMat);
  ballast.position.set(0, 8.55, -18);
  viaductGroup.add(ballast);

  const railGeo = trackGeo(new THREE.BoxGeometry(190, 0.1, 0.12));
  for (const rz of [-18.72, -17.28]) {
    const rail = new THREE.Mesh(railGeo, railMat);
    rail.position.set(0, 8.63, rz);
    viaductGroup.add(rail);
  }

  // Side guardrails
  const grBarGeo = trackGeo(new THREE.BoxGeometry(190, 0.12, 0.14));
  for (const gz of [-20.08, -15.92]) {
    const barTop = new THREE.Mesh(grBarGeo, guardrailMat);
    barTop.position.set(0, 9.25, gz);
    viaductGroup.add(barTop);
    const barMid = new THREE.Mesh(grBarGeo, guardrailMat);
    barMid.position.set(0, 8.9, gz);
    viaductGroup.add(barMid);
  }

  // Twin support pillars placed cleanly outside road [-5.5, 5.5]
  const pillarXs = [-58, -42, -26, -12, 10, 28, 44, 60];
  const pillarGeo = trackGeo(new THREE.BoxGeometry(1.15, 7.8, 1.05));
  const capBeamGeo = trackGeo(new THREE.BoxGeometry(1.5, 0.6, 4.0));
  for (const px of pillarXs) {
    for (const pz of [-19.25, -16.75]) {
      const p = new THREE.Mesh(pillarGeo, concreteMat);
      p.position.set(px, 3.9, pz);
      p.castShadow = true;
      p.receiveShadow = true;
      viaductGroup.add(p);
    }
    const cb = new THREE.Mesh(capBeamGeo, concreteDarkMat);
    cb.position.set(px, 7.5, -18);
    viaductGroup.add(cb);
  }

  // Graceful catenary arches along viaduct (skipping inside station canopy x ∈ [6, 26])
  const catPostGeo = trackGeo(new THREE.BoxGeometry(0.18, 3.4, 0.18));
  const catCrossGeo = trackGeo(new THREE.BoxGeometry(0.18, 0.18, 4.4));
  for (let cx = -64; cx <= 64; cx += 16) {
    if (cx >= 5 && cx <= 27) continue;
    for (const cz of [-20.05, -15.95]) {
      const cp = new THREE.Mesh(catPostGeo, guardrailMat);
      cp.position.set(cx, 10.2, cz);
      viaductGroup.add(cp);
    }
    const cc = new THREE.Mesh(catCrossGeo, guardrailMat);
    cc.position.set(cx, 11.88, -18);
    viaductGroup.add(cc);
  }

  // Elevated station platform at x ∈ [6, 26], z ∈ [-21, -15], y = 8.7
  // Split smoothly on north/south sides of track z = -18 so train glides cleanly without clipping
  const stationGroup = new THREE.Group();
  exteriorGroup.add(stationGroup);

  const platMat = toonMat(0xf4eee6);
  const platTrimMat = toonMat(0x88d4c3);
  const glassCanopyMat = toonMat(0xdcf2ff, { transparent: true, opacity: 0.62 });
  const canopyFrameMat = toonMat(0xf2a794);
  const signTex = trackTex(createStationSignTexture());
  const signMat = basicMat(0xffffff, { map: signTex });

  for (const side of [-1, 1]) {
    // North edge: z ∈ [-21, -19.25], South edge: z ∈ [-16.75, -15]
    const platCenterZ = -18 + side * 2.125;
    const plat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(20, 0.55, 1.75)), platMat);
    plat.position.set(16, 8.425, platCenterZ); // top surface EXACTLY at y = 8.70
    plat.castShadow = true;
    plat.receiveShadow = true;
    stationGroup.add(plat);

    // Safety yellow line along track edge
    const safeLine = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(19.6, 0.02, 0.16)), tactileMat);
    safeLine.position.set(16, 8.71, -18 + side * 1.44);
    stationGroup.add(safeLine);

    // Outer glass balustrade
    const rail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(20, 0.95, 0.12)), glassCanopyMat);
    rail.position.set(16, 9.18, -18 + side * 2.94);
    stationGroup.add(rail);

    const railTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(20, 0.12, 0.2)), platTrimMat);
    railTop.position.set(16, 9.68, -18 + side * 2.94);
    stationGroup.add(railTop);

    // Canopy support columns
    for (const sx of [7.5, 13.0, 19.0, 24.5]) {
      const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.16, 3.2, 8)), concreteDarkMat);
      col.position.set(sx, 10.3, -18 + side * 2.68);
      stationGroup.add(col);
    }
  }

  // Station benches on north/south platforms
  const benchWoodMat = toonMat(0xc99666);
  for (const bx of [11.5, 20.5]) {
    const bSeat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.1, 0.12, 0.45)), benchWoodMat);
    bSeat.position.set(bx, 9.08, -20.55);
    stationGroup.add(bSeat);
    const bLeg1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.36, 0.4)), concreteDarkMat);
    bLeg1.position.set(bx - 0.78, 8.88, -20.55);
    const bLeg2 = bLeg1.clone();
    bLeg2.position.x = bx + 0.78;
    stationGroup.add(bLeg1, bLeg2);
  }

  // Pastel glass/steel canopy roof spanning platform
  const canopyRoof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(20.6, 0.18, 6.4)), glassCanopyMat);
  canopyRoof.position.set(16, 11.9, -18);
  canopyRoof.castShadow = true;
  stationGroup.add(canopyRoof);

  const canopyFasciaS = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(20.7, 0.34, 0.2)), canopyFrameMat);
  canopyFasciaS.position.set(16, 11.88, -14.82);
  stationGroup.add(canopyFasciaS);
  const canopyFasciaN = canopyFasciaS.clone();
  canopyFasciaN.position.z = -21.18;
  stationGroup.add(canopyFasciaN);

  // Curved steel ribs along canopy
  for (const rx of [6.2, 11.1, 16.0, 20.9, 25.8]) {
    const rib = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.26, 6.5)), canopyFrameMat);
    rib.position.set(rx, 11.96, -18);
    stationGroup.add(rib);
  }

  // TOKYO-III glowing signage
  const signBoard = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(5.6, 1.4)), signMat);
  signBoard.position.set(16, 12.68, -14.78);
  stationGroup.add(signBoard);
  const signFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.85, 1.62, 0.18)), hatchFrameMat);
  signFrame.position.set(16, 12.68, -14.89);
  stationGroup.add(signFrame);
  const signBack = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(5.6, 1.4)), signMat);
  signBack.rotation.y = Math.PI;
  signBack.position.set(16, 12.68, -21.22);
  stationGroup.add(signBack);

  // --------------------------------------------------------------------------
  // Animated Pastel Anime Commuter Train (4 sleek cars)
  // --------------------------------------------------------------------------
  const trainGroup = new THREE.Group();
  trainGroup.position.set(-98, 9.0, -18);
  trainGroup.visible = false;
  exteriorGroup.add(trainGroup);

  const carBodyMat = toonMat(0xfff8ec);
  const carPeachMat = toonMat(0xf7b299);
  const carMintMat = toonMat(0x8ce0c6);
  const carWinMat = basicMat(0xfff2cc);
  const carRoofMat = toonMat(0xdce2ec);
  const headlightMat = basicMat(0xfff8cc);
  const tailLightMat = basicMat(0xff6b7a);

  const carLen = 7.8;
  const carGap = 0.55;
  const carGeo = trackGeo(new THREE.BoxGeometry(carLen, 1.85, 1.95));
  const skirtGeo = trackGeo(new THREE.BoxGeometry(carLen + 0.04, 0.42, 1.99));
  const stripeGeoTrain = trackGeo(new THREE.BoxGeometry(carLen + 0.06, 0.2, 2.02));
  const roofGeoTrain = trackGeo(new THREE.BoxGeometry(carLen, 0.26, 1.75));
  const winGeoTrain = trackGeo(new THREE.BoxGeometry(1.12, 0.62, 2.01));
  const noseGeo = trackGeo(new THREE.CylinderGeometry(0.82, 0.94, 0.95, 12));

  for (let c = 0; c < 4; c++) {
    const cx = (1.5 - c) * (carLen + carGap);
    const car = new THREE.Group();
    car.position.x = cx;

    const body = new THREE.Mesh(carGeo, carBodyMat);
    body.position.y = 0.72;
    body.castShadow = true;
    car.add(body);

    const skirt = new THREE.Mesh(skirtGeo, carPeachMat);
    skirt.position.y = -0.02;
    car.add(skirt);

    const stripe = new THREE.Mesh(stripeGeoTrain, carMintMat);
    stripe.position.y = 0.34;
    car.add(stripe);

    const roof = new THREE.Mesh(roofGeoTrain, carRoofMat);
    roof.position.y = 1.72;
    car.add(roof);

    // AC pod on roof
    const ac = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.2, 0.2, 1.15)), concreteMat);
    ac.position.y = 1.92;
    car.add(ac);

    // Glowing passenger windows
    for (let w = -2; w <= 2; w++) {
      const win = new THREE.Mesh(winGeoTrain, carWinMat);
      win.position.set(w * 1.42, 0.96, 0);
      car.add(win);
    }

    // Lead car nose & headlights (+X direction)
    if (c === 0) {
      const nose = new THREE.Mesh(noseGeo, carPeachMat);
      nose.rotation.z = -Math.PI / 2;
      nose.scale.set(0.96, 1, 1.0);
      nose.position.set(carLen * 0.5 + 0.42, 0.56, 0);
      car.add(nose);

      for (const hz of [-0.52, 0.52]) {
        const hl = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 8, 8)), headlightMat);
        hl.position.set(carLen * 0.5 + 0.9, 0.42, hz);
        car.add(hl);
      }
    }
    // Tail car red lights (-X direction)
    if (c === 3) {
      const tail = new THREE.Mesh(noseGeo, carPeachMat);
      tail.rotation.z = Math.PI / 2;
      tail.scale.set(0.96, 1, 1.0);
      tail.position.set(-(carLen * 0.5 + 0.42), 0.56, 0);
      car.add(tail);

      for (const tz of [-0.52, 0.52]) {
        const tl = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.12, 8, 8)), tailLightMat);
        tl.position.set(-(carLen * 0.5 + 0.9), 0.42, tz);
        car.add(tl);
      }
    }

    // Rubber connector between cars
    if (c < 3) {
      const conn = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(carGap + 0.1, 1.4, 1.45)), hatchFrameMat);
      conn.position.set(-(carLen * 0.5 + carGap * 0.5), 0.65, 0);
      car.add(conn);
    }

    trainGroup.add(car);
  }

  // --------------------------------------------------------------------------
  // Street Props (matching exact cameo coordinates!)
  // --------------------------------------------------------------------------
  const railDarkMat = toonMat(0x4b5568);
  const railWarmMat = toonMat(0xc79263);

  // 1. Left overlook railing along x = -5.7 near z = 4.0 (Badtz-Maru at (-6.8, 0.12, 4.0))
  const railingGroup = new THREE.Group();
  railingGroup.position.set(-5.7, 0.12, 4.0);
  exteriorGroup.add(railingGroup);

  const railTopBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 0.08, 6.2)), railWarmMat);
  railTopBar.position.y = 0.96;
  railTopBar.castShadow = true;
  railingGroup.add(railTopBar);
  const railMidBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.05, 6.2)), railDarkMat);
  railMidBar.position.y = 0.5;
  railingGroup.add(railMidBar);
  for (let rz = -3.0; rz <= 3.01; rz += 1.5) {
    const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.96, 0.08)), railDarkMat);
    post.position.set(0, 0.48, rz);
    post.castShadow = true;
    railingGroup.add(post);
  }

  // 2. Right flower planter box near (7.6, 0.12, -3.5) (Keroppi at (6.8, 0.12, -3.5))
  const planterGroup = new THREE.Group();
  planterGroup.position.set(7.6, 0.12, -3.5);
  exteriorGroup.add(planterGroup);

  const planterMat = toonMat(0xe8a88d);
  const soilMat = toonMat(0x6e4f3a);
  const leafMat = toonMat(0x7cc47f);
  const flowerColors = [0xffa3be, 0xffe07d, 0xcaa8f5, 0xfff5e8];

  const boxBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.05, 0.48, 2.2)), planterMat);
  boxBase.position.y = 0.24;
  boxBase.castShadow = true;
  boxBase.receiveShadow = true;
  planterGroup.add(boxBase);

  const boxRim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.18, 0.1, 2.34)), toonMat(0xfff1e6));
  boxRim.position.y = 0.5;
  planterGroup.add(boxRim);

  const soil = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.92, 0.08, 2.05)), soilMat);
  soil.position.y = 0.46;
  planterGroup.add(soil);

  const bloomGeo = trackGeo(new THREE.DodecahedronGeometry(0.14, 0));
  const flRng = createRng(4411);
  for (let i = 0; i < 14; i++) {
    const fz = -0.82 + (i / 13) * 1.64;
    const fx = (flRng() - 0.5) * 0.55;
    const bush = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.22 + flRng() * 0.08, 8, 8)), leafMat);
    bush.position.set(fx, 0.56, fz);
    planterGroup.add(bush);

    const bloom = new THREE.Mesh(bloomGeo, toonMat(flowerColors[i % flowerColors.length]));
    bloom.position.set(fx + (flRng() - 0.5) * 0.16, 0.78 + flRng() * 0.12, fz + (flRng() - 0.5) * 0.14);
    planterGroup.add(bloom);
  }

  // 3. Left wooden park bench near (-7.4, 0.12, -10.5) & vintage glowing streetlamp at (-6.1, 0.12, -11.4)
  // (Framing Hollow Knight at (-6.9, 0.12, -10.5))
  const benchGroup = new THREE.Group();
  benchGroup.position.set(-7.62, 0.12, -10.5);
  exteriorGroup.add(benchGroup);

  const seat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.55, 0.08, 1.9)), benchWoodMat);
  seat.position.set(0, 0.42, 0);
  seat.castShadow = true;
  benchGroup.add(seat);
  const backRest = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.52, 1.9)), benchWoodMat);
  backRest.position.set(-0.26, 0.78, 0);
  backRest.rotation.z = 0.14;
  backRest.castShadow = true;
  benchGroup.add(backRest);
  for (const lz of [-0.75, 0.75]) {
    const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.5, 0.42, 0.1)), railDarkMat);
    leg.position.set(0, 0.21, lz);
    leg.castShadow = true;
    benchGroup.add(leg);
  }

  // Vintage glowing streetlamp at (-6.1, 0.12, -11.4)
  const vLamp = new THREE.Group();
  vLamp.position.set(-6.1, 0.12, -11.4);
  exteriorGroup.add(vLamp);
  const vBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.22, 0.55, 8)), railDarkMat);
  vBase.position.y = 0.275;
  vLamp.add(vBase);
  const vPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.09, 3.3, 8)), railDarkMat);
  vPole.position.y = 2.0;
  vPole.castShadow = true;
  vLamp.add(vPole);
  const vGlowMat = basicMat(0xffe9ad);
  const vLantern = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.26, 1)), vGlowMat);
  vLantern.position.y = 3.85;
  vLamp.add(vLantern);
  const vCap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.32, 0.24, 6)), railDarkMat);
  vCap.position.y = 4.15;
  vLamp.add(vCap);
  const vHalo = new THREE.Sprite(
    trackMat(
      new THREE.SpriteMaterial({
        map: haloInnerTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        opacity: 0.55,
        depthWrite: false,
      })
    )
  );
  vHalo.position.y = 3.85;
  vHalo.scale.set(2.4, 2.4, 1);
  vLamp.add(vHalo);

  // Additional modern streetlamps lining both sidewalks (avoiding cameo spots)
  const modernLampPostGeo = trackGeo(new THREE.CylinderGeometry(0.055, 0.075, 4.4, 8));
  const modernLampArmGeo = trackGeo(new THREE.BoxGeometry(0.95, 0.08, 0.1));
  const modernLampBulbGeo = trackGeo(new THREE.BoxGeometry(0.45, 0.08, 0.16));
  const modernBulbMat = basicMat(0xfff5d4);

  const lampZs = [20, 9, -15, -27, -40];
  for (const side of [-1, 1]) {
    for (const lz of lampZs) {
      if (side === -1 && Math.abs(lz - -11.4) < 3.0) continue;
      const g = new THREE.Group();
      g.position.set(side * 5.85, 0.12, lz);
      const p = new THREE.Mesh(modernLampPostGeo, guardrailMat);
      p.position.y = 2.2;
      p.castShadow = true;
      g.add(p);
      const arm = new THREE.Mesh(modernLampArmGeo, guardrailMat);
      arm.position.set(-side * 0.42, 4.38, 0);
      g.add(arm);
      const bulb = new THREE.Mesh(modernLampBulbGeo, modernBulbMat);
      bulb.position.set(-side * 0.65, 4.32, 0);
      g.add(bulb);
      exteriorGroup.add(g);
    }
  }

  // Stylized pastel sakura trees along sidewalks
  const barkMat = toonMat(0x7c5b4d);
  const sakuraMats = [toonMat(0xffb7cc), toonMat(0xffd2df), toonMat(0xf79bb8)];
  const sakuraTrunkGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.24, 2.3, 7));
  const sakuraCrownGeo = trackGeo(new THREE.DodecahedronGeometry(1.0, 1));
  const treeRng = createRng(88221);

  const treeSpots = [
    [-8.9, 13.5], [-8.9, -1.5], [-8.9, -23.0], [-8.9, -35.5], [-8.9, 25.5],
    [8.9, 18.0], [8.9, 6.0], [8.9, -9.8], [8.9, -25.0], [8.9, -37.0],
  ];
  for (const [tx, tz] of treeSpots) {
    const tree = new THREE.Group();
    tree.position.set(tx, 0.0, tz);
    const s = 0.88 + treeRng() * 0.28;
    tree.scale.setScalar(s);

    const trunk = new THREE.Mesh(sakuraTrunkGeo, barkMat);
    trunk.position.y = 1.15;
    trunk.rotation.z = (treeRng() - 0.5) * 0.14;
    trunk.castShadow = true;
    tree.add(trunk);

    const puffs = [
      [0, 3.05, 0, 1.38],
      [-0.85, 2.7, 0.35, 0.95],
      [0.82, 2.75, -0.3, 0.98],
      [0.15, 3.55, 0.45, 0.85],
      [-0.28, 3.45, -0.5, 0.88],
    ];
    puffs.forEach(([px, py, pz, pr], pi) => {
      const m = new THREE.Mesh(sakuraCrownGeo, sakuraMats[(pi + Math.floor(treeRng() * 3)) % sakuraMats.length]);
      m.position.set(px, py, pz);
      m.scale.set(pr * 1.12, pr * 0.82, pr * 1.04);
      m.castShadow = true;
      tree.add(m);
    });
    exteriorGroup.add(tree);
  }

  // Drifting sakura petals (InstancedMesh tumbling across the sunlit boulevard)
  const petalCount = 220;
  const petalGeo = trackGeo(new THREE.PlaneGeometry(0.18, 0.12));
  const petalMat = basicMat(0xffc9dc, { side: THREE.DoubleSide, transparent: true, opacity: 0.92 });
  const petalMesh = new THREE.InstancedMesh(petalGeo, petalMat, petalCount);
  petalMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  exteriorGroup.add(petalMesh);

  const petalRng = createRng(55992);
  const petalsData = [];
  const dummy = new THREE.Object3D();
  for (let i = 0; i < petalCount; i++) {
    petalsData.push({
      x: (petalRng() - 0.5) * 24,
      y: 0.5 + petalRng() * 11,
      z: -42 + petalRng() * 68,
      fallSpeed: 0.55 + petalRng() * 0.75,
      driftX: 0.7 + petalRng() * 0.9,
      driftZ: (petalRng() - 0.5) * 0.6,
      phase: petalRng() * Math.PI * 2,
      rotSpeed: 1.4 + petalRng() * 2.2,
      scale: 0.65 + petalRng() * 0.7,
    });
  }

  // ==========================================================================
  // 4. ACT 4 SMORS CAFE GRAND OPENING INTERIOR (16 × 7 × 12)
  // x ∈ [-8, 8], y ∈ [0, 7], z ∈ [-6, 6]
  // ==========================================================================
  const woodFloorTex = trackTex(createWoodFloorTexture());
  const floorMat = toonMat(0xffffff, { map: woodFloorTex });
  const wallCreamMat = toonMat(0xfff6e8);
  const wainscotMat = toonMat(0xc58a55);
  const darkWoodMat = toonMat(0x7c4e29);
  const ceilingMat = toonMat(0xfff9f0);
  const plasterTrimMat = toonMat(0xf4e4cb);
  const brassMat = toonMat(0xebb85d);
  const mintMat = toonMat(0x9ce0cc);
  const peachMat = toonMat(0xf9bca6);
  const puddingGoldMat = toonMat(0xffd76a);
  const caramelMat = toonMat(0x9c5222);

  // Honey-oak floor
  const floorMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16, 0.14, 12)), floorMat);
  floorMesh.position.set(0, -0.07, 0);
  floorMesh.receiveShadow = true;
  cafeInteriorGroup.add(floorMesh);

  // Ceiling with exposed wooden beams
  const ceilMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16.4, 0.2, 12.4)), ceilingMat);
  ceilMesh.position.set(0, 7.1, 0);
  cafeInteriorGroup.add(ceilMesh);

  for (const bz of [-3.6, -0.8, 2.0, 4.6]) {
    const beam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16, 0.34, 0.36)), wainscotMat);
    beam.position.set(0, 6.83, bz);
    cafeInteriorGroup.add(beam);
  }

  // Back wall (z = -6) + wainscot
  const backWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16, 7, 0.28)), wallCreamMat);
  backWall.position.set(0, 3.5, -6.14);
  backWall.receiveShadow = true;
  cafeInteriorGroup.add(backWall);

  const backWainscot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16, 1.2, 0.08)), wainscotMat);
  backWainscot.position.set(0, 0.6, -5.96);
  cafeInteriorGroup.add(backWainscot);

  // Side walls (x = -8, x = +8) + wainscot
  for (const side of [-1, 1]) {
    const sw = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 7, 12)), wallCreamMat);
    sw.position.set(side * 8.14, 3.5, 0);
    sw.receiveShadow = true;
    cafeInteriorGroup.add(sw);

    const wSc = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 1.2, 12)), wainscotMat);
    wSc.position.set(side * 7.96, 0.6, 0);
    cafeInteriorGroup.add(wSc);

    const wRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.1, 12)), darkWoodMat);
    wRail.position.set(side * 7.94, 1.22, 0);
    cafeInteriorGroup.add(wRail);

    // Cute framed pastel pudding prints on side walls
    for (const pz of [-2.2, 1.6]) {
      const fr = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 1.5, 1.9)), darkWoodMat);
      fr.position.set(side * 7.95, 3.4, pz);
      cafeInteriorGroup.add(fr);
      const canvasArt = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.09, 1.26, 1.66)),
        toonMat(pz < 0 ? 0xffd5c8 : 0xcbeeff)
      );
      canvasArt.position.set(side * 7.93, 3.4, pz);
      cafeInteriorGroup.add(canvasArt);
    }
  }

  // Front wall (z = +6): GIANT open central window (x ∈ [-5.5, 5.5], y ∈ [0, 5.2])
  // So the camera pulls straight out into the bright blue sky without clipping!
  for (const side of [-1, 1]) {
    // Side framing piers: x ∈ [5.5, 8] and [-8, -5.5]
    const pier = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.5, 7.0, 0.28)), wallCreamMat);
    pier.position.set(side * 6.75, 3.5, 6.0);
    pier.receiveShadow = true;
    cafeInteriorGroup.add(pier);

    // Warm timber inner trim framing the wide opening
    const mullionV = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 5.26, 0.36)), darkWoodMat);
    mullionV.position.set(side * 5.5, 2.63, 6.0);
    cafeInteriorGroup.add(mullionV);

    // Side decorative tall window panes on pier faces (facing inward/outward)
    const sideGlass = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.5, 4.2, 0.32)),
      toonMat(0xcdeeff, { transparent: true, opacity: 0.45 })
    );
    sideGlass.position.set(side * 6.78, 3.05, 6.0);
    cafeInteriorGroup.add(sideGlass);
    const sideFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.66, 0.14, 0.38)), darkWoodMat);
    sideFrame.position.set(side * 6.78, 5.15, 6.0);
    const sideFrameB = sideFrame.clone();
    sideFrameB.position.y = 0.96;
    cafeInteriorGroup.add(sideFrame, sideFrameB);
  }

  // Upper transom header wall above y = 5.2 (leaving [0, 5.2] 100% open!)
  const headerWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11.0, 1.8, 0.28)), wallCreamMat);
  headerWall.position.set(0, 6.1, 6.0);
  cafeInteriorGroup.add(headerWall);

  const headerTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11.24, 0.24, 0.38)), darkWoodMat);
  headerTrim.position.set(0, 5.2, 6.0);
  cafeInteriorGroup.add(headerTrim);

  // Subtle exterior coral-cream scalloped striped awning above opening (bottom > 5.75 so clear of plaque & camera!)
  const awningTex = trackTex(createAwningTexture());
  const awningMat = toonMat(0xffffff, { map: awningTex, side: THREE.DoubleSide });
  const awningGroup = new THREE.Group();
  awningGroup.position.set(0, 6.32, 6.78);
  cafeInteriorGroup.add(awningGroup);

  const awningSlope = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(12.2, 0.08, 1.65)), awningMat);
  awningSlope.rotation.x = 0.36;
  awningSlope.castShadow = true;
  awningGroup.add(awningSlope);

  // Scalloped front valance along awning front edge
  const scallopGeo = trackGeo(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 12));
  for (let sx = -5.7; sx <= 5.71; sx += 0.63) {
    const sc = new THREE.Mesh(scallopGeo, Math.round((sx + 5.7) / 0.63) % 2 === 0 ? toonMat(0xf48b7b) : toonMat(0xfff4e4));
    sc.rotation.x = Math.PI / 2;
    sc.position.set(sx, -0.32, 0.78);
    awningGroup.add(sc);
  }

  // Glowing wooden plaque: `🍮 SMORS CAFE • ¡ABIERTO!` mounted at z = +6.35, y = 5.55
  const plaqueTex = trackTex(createPlaqueTexture());
  const plaqueBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.8, 0.72, 0.16)), darkWoodMat);
  plaqueBody.position.set(0, 5.55, 6.27);
  cafeInteriorGroup.add(plaqueBody);

  const plaqueFace = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(4.56, 0.66)),
    basicMat(0xffffff, { map: plaqueTex })
  );
  plaqueFace.position.set(0, 5.55, 6.36);
  cafeInteriorGroup.add(plaqueFace);

  // Subtle brass chain accents holding plaque under awning
  for (const px of [-1.9, 1.9]) {
    const chain = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.03, 0.03, 0.32, 6)), brassMat);
    chain.position.set(px, 6.02, 6.28);
    cafeInteriorGroup.add(chain);
  }

  // Potted entrance topiaries flanking the wide open doorway outside
  for (const side of [-1, 1]) {
    const pot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.24, 0.56, 10)), planterMat);
    pot.position.set(side * 6.05, 0.28, 6.55);
    cafeInteriorGroup.add(pot);
    const bush = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.45, 1)), leafMat);
    bush.position.set(side * 6.05, 0.85, 6.55);
    cafeInteriorGroup.add(bush);
    const fl = new THREE.Mesh(bloomGeo, toonMat(0xffb7cc));
    fl.position.set(side * 6.05 + 0.18, 1.15, 6.68);
    cafeInteriorGroup.add(fl);
  }

  // 3 warm pastel pendant lamps hanging over counter and tables
  const pendantData = [
    { x: 0.0, z: -4.2, color: 0xffe49e, len: 1.85 },
    { x: -3.1, z: 0.8, color: 0x9ce0cc, len: 2.15 },
    { x: 3.0, z: 0.6, color: 0xf9bca6, len: 2.15 },
  ];
  const pendantShadeGeo = trackGeo(new THREE.ConeGeometry(0.48, 0.34, 16, 1, true));
  const pendantBulbGeo = trackGeo(new THREE.SphereGeometry(0.14, 12, 10));
  const pendantBulbMat = basicMat(0xfff6cf);
  for (const p of pendantData) {
    const cord = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.025, p.len, 6)), darkWoodMat);
    cord.position.set(p.x, 7.0 - p.len * 0.5, p.z);
    cafeInteriorGroup.add(cord);

    const shade = new THREE.Mesh(pendantShadeGeo, toonMat(p.color, { side: THREE.DoubleSide }));
    shade.position.set(p.x, 7.0 - p.len - 0.1, p.z);
    cafeInteriorGroup.add(shade);

    const bulb = new THREE.Mesh(pendantBulbGeo, pendantBulbMat);
    bulb.position.set(p.x, 7.0 - p.len - 0.24, p.z);
    cafeInteriorGroup.add(bulb);
  }

  // Café Counter at z = -4.2 (width ~ 8.5)
  const counterGroup = new THREE.Group();
  counterGroup.position.set(0, 0, -4.2);
  cafeInteriorGroup.add(counterGroup);

  const counterBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.5, 1.02, 1.1)), wainscotMat);
  counterBody.position.y = 0.51;
  counterBody.castShadow = true;
  counterBody.receiveShadow = true;
  counterGroup.add(counterBody);

  // Decorative cream slats along front of counter
  for (let cx = -3.85; cx <= 3.86; cx += 0.55) {
    const slat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.82, 0.06)), plasterTrimMat);
    slat.position.set(cx, 0.52, 0.56);
    counterGroup.add(slat);
  }

  const counterTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.8, 0.12, 1.28)), plasterTrimMat);
  counterTop.position.y = 1.08;
  counterTop.receiveShadow = true;
  counterGroup.add(counterTop);

  // Espresso machine on counter (left)
  const espBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 0.72, 0.58)), mintMat);
  espBody.position.set(-2.35, 1.5, -0.05);
  espBody.castShadow = true;
  counterGroup.add(espBody);
  const espTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.98, 0.12, 0.62)), brassMat);
  espTrim.position.set(-2.35, 1.88, -0.05);
  counterGroup.add(espTrim);
  const espSpout = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.16, 0.22)), darkWoodMat);
  espSpout.position.set(-2.35, 1.44, 0.28);
  counterGroup.add(espSpout);

  // Pastry display dome on counter (center-right) with golden puddings
  const domePed = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.68, 0.72, 0.1, 18)), plasterTrimMat);
  domePed.position.set(1.4, 1.19, 0.08);
  counterGroup.add(domePed);
  for (const [px, pz] of [[-0.24, -0.1], [0.24, -0.08], [0, 0.24]]) {
    const pud = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.15, 0.18, 12)), puddingGoldMat);
    pud.position.set(1.4 + px, 1.33, 0.08 + pz);
    counterGroup.add(pud);
    const car = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.115, 0.05, 12)), caramelMat);
    car.position.set(1.4 + px, 1.43, 0.08 + pz);
    counterGroup.add(car);
  }
  const glassDome = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.64, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5)),
    toonMat(0xeef9ff, { transparent: true, opacity: 0.42 })
  );
  glassDome.position.set(1.4, 1.24, 0.08);
  counterGroup.add(glassDome);
  const domeKnob = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.08, 10, 8)), brassMat);
  domeKnob.position.set(1.4, 1.9, 0.08);
  counterGroup.add(domeKnob);

  // Stacked pastel mugs on counter
  for (let i = 0; i < 3; i++) {
    const mug = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.1, 0.09, 0.18, 10)), i === 1 ? peachMat : wallCreamMat);
    mug.position.set(-1.35 + i * 0.26, 1.23, 0.15);
    counterGroup.add(mug);
  }

  // Cozy chalkboard menu on back wall z = -5.88
  const chalkTex = trackTex(createChalkboardTexture());
  const chalkFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.5, 2.35, 0.12)), darkWoodMat);
  chalkFrame.position.set(0, 3.65, -5.92);
  cafeInteriorGroup.add(chalkFrame);
  const chalkFace = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(4.2, 2.1)),
    basicMat(0xffffff, { map: chalkTex })
  );
  chalkFace.position.set(0, 3.65, -5.85);
  cafeInteriorGroup.add(chalkFace);

  // Wall shelves & potted plants flanking chalkboard
  for (const side of [-1, 1]) {
    for (const sy of [2.9, 4.1]) {
      const shelf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 0.12, 0.55)), wainscotMat);
      shelf.position.set(side * 4.4, sy, -5.72);
      cafeInteriorGroup.add(shelf);

      // Jars & tiny potted plant on shelf
      const pot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.12, 0.28, 8)), planterMat);
      pot.position.set(side * 4.9, sy + 0.2, -5.72);
      cafeInteriorGroup.add(pot);
      const plant = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.24, 0)), leafMat);
      plant.position.set(side * 4.9, sy + 0.44, -5.72);
      cafeInteriorGroup.add(plant);

      for (const jx of [-0.45, 0.05]) {
        const jar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.12, 0.12, 0.3, 10)), jx < 0 ? mintMat : peachMat);
        jar.position.set(side * 4.1 + jx, sy + 0.21, -5.72);
        cafeInteriorGroup.add(jar);
      }
    }
  }

  // Cozy Café Tables + Chairs matching exact character seating positions
  const buildChair = (cx, cz, faceX, faceZ, cushionColor) => {
    const ch = new THREE.Group();
    ch.position.set(cx, 0, cz);
    ch.rotation.y = Math.atan2(faceX - cx, faceZ - cz);

    const cSeat = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.3, 0.08, 12)), wainscotMat);
    cSeat.position.y = 0.42;
    cSeat.castShadow = true;
    ch.add(cSeat);

    const cushion = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.29, 0.06, 12)), toonMat(cushionColor));
    cushion.position.y = 0.47;
    ch.add(cushion);

    // 4 cute splayed legs
    for (const sx of [-0.18, 0.18]) {
      for (const sz of [-0.18, 0.18]) {
        const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.025, 0.42, 6)), darkWoodMat);
        leg.position.set(sx, 0.21, sz);
        leg.castShadow = true;
        ch.add(leg);
      }
    }

    // Backrest behind seated character (at local -Z)
    const back = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.5, 0.42, 0.07)), wainscotMat);
    back.position.set(0, 0.78, -0.27);
    back.castShadow = true;
    ch.add(back);
    for (const sx of [-0.18, 0.18]) {
      const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 6)), darkWoodMat);
      post.position.set(sx, 0.62, -0.26);
      ch.add(post);
    }

    cafeInteriorGroup.add(ch);
  };

  const buildTable = (tx, tz, radius, hasPudding = true) => {
    const tb = new THREE.Group();
    tb.position.set(tx, 0, tz);

    const top = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(radius, radius * 0.96, 0.08, 20)), plasterTrimMat);
    top.position.y = 0.72;
    top.castShadow = true;
    top.receiveShadow = true;
    tb.add(top);

    const ped = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.07, 0.09, 0.68, 10)), darkWoodMat);
    ped.position.y = 0.34;
    ped.castShadow = true;
    tb.add(ped);

    const foot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.34, 0.05, 16)), darkWoodMat);
    foot.position.y = 0.025;
    tb.add(foot);

    if (hasPudding) {
      const plate = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.14, 0.03, 12)), wallCreamMat);
      plate.position.set(0, 0.775, 0);
      tb.add(plate);
      const pud = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.09, 0.12, 0.14, 12)), puddingGoldMat);
      pud.position.set(0, 0.855, 0);
      tb.add(pud);
      const cap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.09, 0.095, 0.04, 12)), caramelMat);
      cap.position.set(0, 0.935, 0);
      tb.add(cap);
    }
    cafeInteriorGroup.add(tb);
  };

  // Table 1: (-3.1, 0, 0.8) — Cinnamoroll (-3.8, 0.62, 0.5) & Keroppi (-2.4, 0.62, 1.1)
  buildTable(-3.1, 0.8, 0.5, true);
  buildChair(-3.8, 0.5, -3.1, 0.8, 0xc9ebff);
  buildChair(-2.4, 1.1, -3.1, 0.8, 0xa8e6b8);

  // Table 2: (+3.0, 0, 0.6) — Badtz-Maru (2.3, 0.62, 0.9) & Piplup (3.7, 0.62, 0.3)
  buildTable(3.0, 0.6, 0.5, true);
  buildChair(2.3, 0.9, 3.0, 0.6, 0xd8c8f2);
  buildChair(3.7, 0.3, 3.0, 0.6, 0xb8dcff);

  // Table 3: (-0.3, 0, 2.5) — Hollow Knight (-0.9, 0.62, 2.2)
  buildTable(-0.3, 2.5, 0.45, true);
  buildChair(-0.9, 2.2, -0.3, 2.5, 0xf9d8a6);
  buildChair(0.32, 2.8, -0.3, 2.5, 0xf7c2c8);

  // Soft additive golden sunlight beams pouring diagonally from the giant front windows
  const godRayTex = trackTex(createGodRayTexture());
  const godRays = [];
  const raySpecs = [
    { x: -2.8, z: 2.2, w: 3.4, len: 8.6, rotZ: -0.14 },
    { x: 0.2, z: 2.0, w: 4.2, len: 9.2, rotZ: -0.12 },
    { x: 3.0, z: 2.2, w: 3.2, len: 8.6, rotZ: -0.10 },
  ];
  for (const rs of raySpecs) {
    const rMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: godRayTex,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const beam = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(rs.w, rs.len)), rMat);
    beam.position.set(rs.x, 2.55, rs.z);
    beam.rotation.x = -0.88;
    beam.rotation.z = rs.rotZ;
    cafeInteriorGroup.add(beam);
    godRays.push({ mesh: beam, mat: rMat });
  }

  // Reusable color temporaries for zero-GC update()
  const cTmpA = new THREE.Color();
  const cTmpB = new THREE.Color();
  const cDawnSun = new THREE.Color(0xffb57b);
  const cMornSun = new THREE.Color(0xfff1cf);
  const cAct4Sun = new THREE.Color(0xfff9e6);
  const cDawnHemiSky = new THREE.Color(0xf4a8c0);
  const cMornHemiSky = new THREE.Color(0xa6d8fa);
  const cAct4HemiSky = new THREE.Color(0x7acbff);
  const cDawnHemiGnd = new THREE.Color(0xd29c98);
  const cMornHemiGnd = new THREE.Color(0xe6dcc8);
  const cCloudDawnMain = new THREE.Color(0xffede2);
  const cCloudMornMain = new THREE.Color(0xfffcf8);
  const cCloudDawnShade = new THREE.Color(0xefc5d2);
  const cCloudMornShade = new THREE.Color(0xcde2f5);
  const cMtDawnFar = new THREE.Color(0x8d88b5);
  const cMtMornFar = new THREE.Color(0x7ca6d1);
  const cMtDawnNear = new THREE.Color(0xb29ab8);
  const cMtMornNear = new THREE.Color(0x91b4cc);

  // ==========================================================================
  // update(t, dt, meta)
  // ==========================================================================
  function update(t = 0, _dt = 0.016, meta = {}) {
    const m = meta || {};
    const showInterior = Boolean(m.showInterior);

    const sunProgress = typeof m.sunProgress === 'number' ? clamp01(m.sunProgress) : clamp01(t / 25.0);
    const skyBlue = typeof m.skyBlueFactor === 'number' ? clamp01(m.skyBlueFactor) : smoothstep(48, 56, t);

    // Toggle exterior vs interior
    exteriorGroup.visible = !showInterior;
    cafeInteriorGroup.visible = showInterior;
    for (let i = 0; i < interiorLights.length; i++) {
      interiorLights[i].visible = showInterior;
    }

    // Sun position sweeps smoothly from low dawn horizon to high clear morning sky
    const sunX = lerp(-12, 16, sunProgress) + lerp(0, 6, skyBlue);
    const sunY = lerp(8.5, 56, sunProgress) + lerp(0, 12, skyBlue);
    const sunZ = -125;
    sunRig.position.set(sunX, sunY, sunZ);
    skyUniforms.uSunProgress.value = sunProgress;
    skyUniforms.uSkyBlue.value = skyBlue;
    skyUniforms.uTime.value = t;
    skyUniforms.uSunDir.value.set(sunX, sunY, sunZ).normalize();

    // Update halo scale subtly for anime sunrise flare bloom
    const haloScale = lerp(1.18, 0.92, skyBlue) + Math.sin(t * 1.1) * 0.03;
    haloInner.scale.set(34 * haloScale, 34 * haloScale, 1);
    haloOuter.scale.set(68 * haloScale, 68 * haloScale, 1);

    // Directional sunLight sweeps upward across 0–25s so shadows shorten & sweep across avenues
    const lightSweep = clamp01(t / 25.0);
    const elevDeg = lerp(11, 48, lightSweep) + lerp(0, 10, skyBlue);
    const elev = (elevDeg * Math.PI) / 180;
    const azimDeg = lerp(-24, 18, lightSweep);
    const azim = (azimDeg * Math.PI) / 180;
    const lDist = 82;
    sunLight.position.set(
      Math.sin(azim) * Math.cos(elev) * lDist,
      Math.sin(elev) * lDist,
      -Math.cos(azim) * Math.cos(elev) * lDist
    );
    cTmpA.copy(cDawnSun).lerp(cMornSun, sunProgress).lerp(cAct4Sun, skyBlue);
    sunLight.color.copy(cTmpA);
    sunLight.intensity = lerp(1.75, 2.45, Math.max(sunProgress, skyBlue));

    // Hemisphere & cloud/mountain color progression
    cTmpA.copy(cDawnHemiSky).lerp(cMornHemiSky, sunProgress).lerp(cAct4HemiSky, skyBlue);
    cTmpB.copy(cDawnHemiGnd).lerp(cMornHemiGnd, sunProgress);
    hemiLight.color.copy(cTmpA);
    hemiLight.groundColor.copy(cTmpB);
    hemiLight.intensity = lerp(0.88, 1.15, Math.max(sunProgress, skyBlue));

    cloudMainMat.color.copy(cCloudDawnMain).lerp(cCloudMornMain, Math.max(sunProgress, skyBlue));
    cloudShadeMat.color.copy(cCloudDawnShade).lerp(cCloudMornShade, Math.max(sunProgress, skyBlue));
    mountainFarMat.color.copy(cMtDawnFar).lerp(cMtMornFar, Math.max(sunProgress, skyBlue));
    mountainNearMat.color.copy(cMtDawnNear).lerp(cMtMornNear, Math.max(sunProgress, skyBlue));

    // Drift pastel clouds smoothly across the sky
    for (let i = 0; i < clouds.length; i++) {
      const c = clouds[i];
      const dx = ((t * c.speed + c.baseX + c.range) % (c.range * 2)) - c.range;
      c.group.position.x = dx;
      c.group.position.y = c.baseY + Math.sin(t * 0.25 + c.phase) * 0.6;
    }

    // Update exterior animations when visible
    if (!showInterior) {
      // 48 Armored skyscrapers hydraulic emergence (cubic-out) + hatch doors + steam
      for (let i = 0; i < towers.length; i++) {
        const tw = towers[i];
        const u = clamp01((t - tw.startT) / tw.dur);
        const eased = cubicOut(u);
        tw.towerGroup.position.y = lerp(-tw.height - 1.5, 0, eased);
        tw.towerGroup.visible = u > 0.001;

        // Blast hatch doors slide smoothly open during u ∈ [0, 0.24]
        const open = cubicOut(clamp01(u / 0.24));
        const slideDist = tw.doorHalfW * 1.12 * open;
        tw.doorL.position.x = -tw.doorHalfW * 0.5 - slideDist;
        tw.doorR.position.x = tw.doorHalfW * 0.5 + slideDist;
        tw.doorL.rotation.z = open * 0.22;
        tw.doorR.rotation.z = -open * 0.22;

        // Rising white steam puffs while 0.02 < u < 0.96
        const steamActive = u > 0.02 && u < 0.96;
        const steamEnv = steamActive ? Math.sin(clamp01((u - 0.02) / 0.94) * Math.PI) : 0;
        for (let s = 0; s < tw.steamPuffs.length; s++) {
          const sp = tw.steamPuffs[s];
          if (!steamActive) {
            sp.sprite.visible = false;
            continue;
          }
          sp.sprite.visible = true;
          const cycle = (t * sp.speed + sp.phase) % 1.0;
          sp.sprite.position.set(
            tw.tx + sp.ox * (1 + cycle * 0.35),
            0.35 + cycle * 4.2,
            tw.tz + sp.oz * (1 + cycle * 0.35)
          );
          const sc = 1.6 + cycle * 2.8;
          sp.sprite.scale.set(sc, sc, 1);
          sp.mat.opacity = steamEnv * (1 - cycle) * 0.62;
        }
      }

      // Gentle aviation beacon pulse on emerged rooftops
      for (let i = 0; i < beacons.length; i++) {
        const b = beacons[i];
        const pulse = 0.65 + Math.sin(t * 3.8 + b.phase) * 0.35;
        b.mesh.scale.setScalar(0.85 + pulse * 0.35);
      }

      // Animated pastel commuter train along z = -18, y = 9.0
      if (t < 25) {
        trainGroup.visible = false;
        trainGroup.position.x = -98;
      } else if (t <= 50) {
        trainGroup.visible = true;
        const uTrain = (t - 25) / 25;
        trainGroup.position.x = lerp(-62, 108, uTrain);
      } else {
        // Continues gently looping across the background during 50–70s+
        const loopT = (t - 50) % 28;
        if (loopT < 3.0) {
          trainGroup.visible = loopT < 1.2;
          trainGroup.position.x = 85 + loopT * 6.8;
        } else {
          trainGroup.visible = true;
          const uBg = (loopT - 3.0) / 25.0;
          trainGroup.position.x = lerp(-92, 92, uBg);
        }
      }

      // Subtle warm flicker on vintage streetlamp halo
      vHalo.material.opacity = 0.48 + Math.sin(t * 2.6) * 0.06;

      // Drifting sakura petals
      for (let i = 0; i < petalCount; i++) {
        const p = petalsData[i];
        const py = (((p.y - t * p.fallSpeed) % 11.5) + 11.5) % 11.5 + 0.35;
        const px = p.x + Math.sin(t * p.driftX + p.phase) * 1.15;
        const pz = p.z + Math.cos(t * 0.6 + p.phase) * 0.8 + p.driftZ * Math.sin(t * 0.3);
        dummy.position.set(px, py, pz);
        dummy.rotation.set(t * p.rotSpeed + p.phase, t * p.rotSpeed * 0.7, p.phase);
        dummy.scale.setScalar(p.scale);
        dummy.updateMatrix();
        petalMesh.setMatrixAt(i, dummy.matrix);
      }
      petalMesh.instanceMatrix.needsUpdate = true;
    } else {
      // Cozy gentle warmth shimmer inside SMORS CAFE
      const shimmer = Math.sin(t * 1.4) * 0.06;
      intCounterLight.intensity = 2.2 + shimmer;
      intLeftLight.intensity = 1.7 + shimmer * 0.7;
      intRightLight.intensity = 1.7 - shimmer * 0.7;
      for (let i = 0; i < godRays.length; i++) {
        godRays[i].mat.opacity = 0.38 + Math.sin(t * 0.9 + i * 1.1) * 0.06;
      }
    }
  }

  // ==========================================================================
  // dispose()
  // ==========================================================================
  function dispose() {
    ownedGeometries.forEach((g) => {
      if (g && typeof g.dispose === 'function') g.dispose();
    });
    ownedMaterials.forEach((m) => {
      if (m && typeof m.dispose === 'function') m.dispose();
    });
    ownedTextures.forEach((tex) => {
      if (tex && typeof tex.dispose === 'function') tex.dispose();
    });
    ownedGeometries.clear();
    ownedMaterials.clear();
    ownedTextures.clear();

    // Defensive sweep for any nested geometry/material created inside root
    root.traverse((obj) => {
      if (obj.geometry && typeof obj.geometry.dispose === 'function' && !ownedGeometries.has(obj.geometry)) {
        obj.geometry.dispose();
      }
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          if (m && typeof m.dispose === 'function' && !ownedMaterials.has(m)) {
            m.dispose();
          }
        }
      }
    });
  }

  // Initialize state at t = 0
  update(0, 0, { showInterior: false, sunProgress: 0, skyBlueFactor: 0 });

  return {
    root,
    skyGroup,
    exteriorGroup,
    cafeInteriorGroup,
    lights,
    update,
    dispose,
  };
}

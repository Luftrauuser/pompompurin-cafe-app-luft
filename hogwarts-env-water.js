import * as THREE from 'three';

// ============================================================================
// SMORS CAFE — Black Lake & Hogwarts-Inspired Gothic Castle Environment
// ES Module for Three.js 0.160.0
//
// Shared World Coordinates:
//   y = 0                : Black Lake water surface
//   x ≈ 0, z: 26 → -24   : Boat 1 crossing lane (t ∈ [0, 58])
//   x ≈ -3.6, z: 33→-17  : Boat 2 crossing lane (t ∈ [0, 58])
//   (0, 0..4.5, -56)     : Boathouse torch-lit cave archway facing +Z
//   z = -78, y = -2..20  : Sculpted rocky cliff
//   (0, 20..58, -78)     : Gothic castle centered atop the cliff
// ============================================================================

const MOON_POS = new THREE.Vector3(-28, 66, -155);
const CASTLE_CENTER = new THREE.Vector3(0, 20, -78);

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
// Procedural Canvas Texture Helpers
// ============================================================================
function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d') };
}

function finalizeTexture(canvas, { srgb = true, wrap = THREE.ClampToEdgeWrapping, repeatX = 1, repeatY = 1 } = {}) {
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
  for (const [offset, color] of stops) {
    g.addColorStop(offset, color);
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return finalizeTexture(canvas, { wrap: THREE.ClampToEdgeWrapping });
}

function createMoonSurfaceTexture() {
  const size = 256;
  const { canvas, ctx } = makeCanvas(size, size);
  const c = size * 0.5;
  const r = size * 0.46;
  const rng = createRng(19910731);

  ctx.clearRect(0, 0, size, size);

  // Soft outer fringe
  const edge = ctx.createRadialGradient(c, c, r * 0.85, c, c, size * 0.5);
  edge.addColorStop(0, 'rgba(248, 240, 210, 0.95)');
  edge.addColorStop(1, 'rgba(190, 210, 255, 0)');
  ctx.fillStyle = edge;
  ctx.beginPath();
  ctx.arc(c, c, size * 0.5, 0, Math.PI * 2);
  ctx.fill();

  // Luminous harvest-silver disc
  ctx.save();
  ctx.beginPath();
  ctx.arc(c, c, r, 0, Math.PI * 2);
  ctx.clip();

  const body = ctx.createRadialGradient(c - r * 0.22, c - r * 0.24, r * 0.08, c, c, r * 1.05);
  body.addColorStop(0.0, '#fffdf4');
  body.addColorStop(0.55, '#f4ebd2');
  body.addColorStop(0.88, '#d9d8e2');
  body.addColorStop(1.0, '#b5c2dc');
  ctx.fillStyle = body;
  ctx.fillRect(0, 0, size, size);

  // Subtle maria (lunar seas)
  const maria = [
    [0.36, 0.40, 0.20, 0.10],
    [0.52, 0.34, 0.16, 0.09],
    [0.64, 0.48, 0.18, 0.08],
    [0.44, 0.62, 0.15, 0.07],
    [0.60, 0.66, 0.12, 0.06],
    [0.32, 0.56, 0.11, 0.07],
  ];
  for (const [mx, my, mr, alpha] of maria) {
    const g = ctx.createRadialGradient(mx * size, my * size, 2, mx * size, my * size, mr * size);
    g.addColorStop(0, `rgba(130, 142, 170, ${alpha})`);
    g.addColorStop(1, 'rgba(130, 142, 170, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(mx * size, my * size, mr * size, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tiny soft craters
  for (let i = 0; i < 24; i++) {
    const cx = (0.18 + rng() * 0.64) * size;
    const cy = (0.18 + rng() * 0.64) * size;
    const cr = (0.015 + rng() * 0.032) * size;
    ctx.fillStyle = `rgba(138, 148, 172, ${0.05 + rng() * 0.06})`;
    ctx.beginPath();
    ctx.arc(cx, cy, cr, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
  return finalizeTexture(canvas, { wrap: THREE.ClampToEdgeWrapping });
}

function createCastleStoneTexture() {
  const w = 256;
  const h = 256;
  const { canvas, ctx } = makeCanvas(w, h);
  const rng = createRng(40492);

  ctx.fillStyle = '#263044';
  ctx.fillRect(0, 0, w, h);

  // Subtle vertical weathering streaks
  for (let i = 0; i < 42; i++) {
    const x = rng() * w;
    const bw = 3 + rng() * 14;
    ctx.fillStyle = rng() > 0.5 ? 'rgba(12, 18, 30, 0.22)' : 'rgba(66, 82, 114, 0.14)';
    ctx.fillRect(x, 0, bw, h);
  }

  // Ashlar stone blocks
  const rowH = 16;
  for (let y = 0, row = 0; y < h; y += rowH, row++) {
    const offset = (row % 2) * 18;
    let x = -offset;
    while (x < w) {
      const bw = 24 + Math.floor(rng() * 20);
      const shade = Math.floor(32 + rng() * 22);
      const blue = Math.floor(shade * 1.38 + rng() * 8);
      const green = Math.floor(shade * 1.12 + rng() * 6);
      ctx.fillStyle = `rgb(${shade}, ${green}, ${blue})`;
      ctx.fillRect(x + 1, y + 1, bw - 2, rowH - 2);

      // Subtle moonlit top bevel
      ctx.fillStyle = 'rgba(130, 156, 200, 0.08)';
      ctx.fillRect(x + 1, y + 1, bw - 2, 2);
      x += bw;
    }
    ctx.fillStyle = 'rgba(10, 14, 24, 0.55)';
    ctx.fillRect(0, y, w, 1.5);
  }

  return finalizeTexture(canvas, { wrap: THREE.RepeatWrapping, repeatX: 2, repeatY: 2 });
}

function createSlateRoofTexture() {
  const w = 128;
  const h = 128;
  const { canvas, ctx } = makeCanvas(w, h);
  const rng = createRng(88121);

  ctx.fillStyle = '#182136';
  ctx.fillRect(0, 0, w, h);

  const rowH = 10;
  for (let y = 0, row = 0; y < h; y += rowH, row++) {
    const offset = (row % 2) * 8;
    for (let x = -offset; x < w; x += 16) {
      const b = 46 + Math.floor(rng() * 20);
      const g = Math.floor(b * 0.65);
      const r = Math.floor(b * 0.48);
      ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
      ctx.fillRect(x + 1, y + 1, 14, rowH - 2);
    }
    ctx.fillStyle = 'rgba(8, 12, 24, 0.65)';
    ctx.fillRect(0, y, w, 1.5);
  }

  return finalizeTexture(canvas, { wrap: THREE.RepeatWrapping, repeatX: 3, repeatY: 3 });
}

function createGothicWindowTexture({ warm = true } = {}) {
  const w = 128;
  const h = 256;
  const { canvas, ctx } = makeCanvas(w, h);

  ctx.fillStyle = '#141a29';
  ctx.fillRect(0, 0, w, h);

  // Pointed gothic lancet arch clip
  const drawLancet = (pad) => {
    const left = pad;
    const right = w - pad;
    const springY = h * 0.34;
    const bot = h - pad * 0.6;
    ctx.beginPath();
    ctx.moveTo(left, bot);
    ctx.lineTo(left, springY);
    ctx.quadraticCurveTo(left, h * 0.08, w * 0.5, pad * 0.7);
    ctx.quadraticCurveTo(right, h * 0.08, right, springY);
    ctx.lineTo(right, bot);
    ctx.closePath();
  };

  // Warm recessed stone border glow
  drawLancet(6);
  ctx.fillStyle = warm ? '#7c4e24' : '#58412b';
  ctx.fill();

  ctx.save();
  drawLancet(12);
  ctx.clip();

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  if (warm) {
    grad.addColorStop(0.0, '#fff4bf');
    grad.addColorStop(0.32, '#ffd876');
    grad.addColorStop(0.72, '#ffb644');
    grad.addColorStop(1.0, '#e07a24');
  } else {
    grad.addColorStop(0.0, '#ffeaad');
    grad.addColorStop(0.45, '#ffbe55');
    grad.addColorStop(1.0, '#c86c22');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle candlelit inner hotspot
  const hot = ctx.createRadialGradient(w * 0.5, h * 0.58, 4, w * 0.5, h * 0.58, w * 0.65);
  hot.addColorStop(0, 'rgba(255, 252, 224, 0.78)');
  hot.addColorStop(1, 'rgba(255, 160, 40, 0)');
  ctx.fillStyle = hot;
  ctx.fillRect(0, 0, w, h);

  // Dark lead mullions
  ctx.strokeStyle = '#1b1d28';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(w * 0.5, 0);
  ctx.lineTo(w * 0.5, h);
  for (let y = h * 0.34; y < h; y += 34) {
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
  }
  ctx.stroke();

  // Diagonal diamond leaded glass lines
  ctx.strokeStyle = 'rgba(27, 29, 40, 0.42)';
  ctx.lineWidth = 2;
  for (let i = -h; i < h * 2; i += 24) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(w, i + w);
    ctx.moveTo(w, i);
    ctx.lineTo(0, i + w);
    ctx.stroke();
  }

  // Upper tracery oculus ring
  ctx.strokeStyle = '#1b1d28';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.23, 14, 0, Math.PI * 2);
  ctx.stroke();

  // Secondary vertical slim mullions
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(w * 0.3, h * 0.34);
  ctx.lineTo(w * 0.3, h);
  ctx.moveTo(w * 0.7, h * 0.34);
  ctx.lineTo(w * 0.7, h);
  ctx.stroke();

  ctx.restore();
  return finalizeTexture(canvas, { wrap: THREE.ClampToEdgeWrapping });
}

function createRoseWindowTexture() {
  const size = 256;
  const { canvas, ctx } = makeCanvas(size, size);
  const c = size * 0.5;
  const r = size * 0.44;

  ctx.clearRect(0, 0, size, size);

  const rim = ctx.createRadialGradient(c, c, r * 0.78, c, c, size * 0.5);
  rim.addColorStop(0, '#ffd478');
  rim.addColorStop(0.65, '#ff9d36');
  rim.addColorStop(1, 'rgba(255, 130, 30, 0)');
  ctx.fillStyle = rim;
  ctx.beginPath();
  ctx.arc(c, c, size * 0.5, 0, Math.PI * 2);
  ctx.fill();

  const inner = ctx.createRadialGradient(c, c, 4, c, c, r);
  inner.addColorStop(0.0, '#fff7cf');
  inner.addColorStop(0.45, '#ffd06a');
  inner.addColorStop(0.85, '#ff9938');
  inner.addColorStop(1.0, '#80411a');
  ctx.fillStyle = inner;
  ctx.beginPath();
  ctx.arc(c, c, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#1a1d2a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(c, c, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(c, c, r * 0.62, 0, Math.PI * 2);
  ctx.arc(c, c, r * 0.25, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(c + Math.cos(a) * r * 0.25, c + Math.sin(a) * r * 0.25);
    ctx.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r);
    ctx.stroke();

    const aMid = a + Math.PI / 12;
    ctx.beginPath();
    ctx.arc(
      c + Math.cos(aMid) * r * 0.80,
      c + Math.sin(aMid) * r * 0.80,
      r * 0.11,
      0,
      Math.PI * 2
    );
    ctx.stroke();
  }

  return finalizeTexture(canvas, { wrap: THREE.ClampToEdgeWrapping });
}

// ============================================================================
// Export 2: Main Hogwarts Black Lake Environment Builder
// ============================================================================
export function createHogwartsLakeEnvironment(toonMap) {
  const ownedGeometries = new Set();
  const ownedMaterials = new Set();
  const ownedTextures = new Set();

  const trackGeo = (g) => {
    if (g) ownedGeometries.add(g);
    return g;
  };
  const trackMat = (m) => {
    if (m) ownedMaterials.add(m);
    return m;
  };
  const trackTex = (tex) => {
    if (tex) ownedTextures.add(tex);
    return tex;
  };

  let activeToonMap = toonMap || null;
  let ownsToonMap = false;
  if (!activeToonMap) {
    activeToonMap = trackTex(createToonGradientMap());
    ownsToonMap = true;
  }

  const root = new THREE.Group();
  root.name = 'HogwartsBlackLakeEnvironment';

  const skyGroup = new THREE.Group();
  skyGroup.name = 'SkyAndMoonGroup';
  const waterGroup = new THREE.Group();
  waterGroup.name = 'BlackLakeWaterGroup';
  const shorelineGroup = new THREE.Group();
  shorelineGroup.name = 'HighlandsShorelineGroup';
  const cliffBoathouseGroup = new THREE.Group();
  cliffBoathouseGroup.name = 'CliffAndBoathouseGroup';
  const castleGroup = new THREE.Group();
  castleGroup.name = 'GothicCastleGroup';
  const atmosphereGroup = new THREE.Group();
  atmosphereGroup.name = 'FirefliesAndMistGroup';
  const lightsGroup = new THREE.Group();
  lightsGroup.name = 'NightLightsGroup';

  root.add(
    skyGroup,
    waterGroup,
    shorelineGroup,
    cliffBoathouseGroup,
    castleGroup,
    atmosphereGroup,
    lightsGroup
  );

  // Shared procedural textures
  const moonTex = trackTex(createMoonSurfaceTexture());
  const moonHaloInnerTex = trackTex(
    createRadialGlowTexture([
      [0.0, 'rgba(255, 250, 232, 0.90)'],
      [0.24, 'rgba(218, 232, 255, 0.48)'],
      [0.56, 'rgba(128, 166, 235, 0.14)'],
      [1.0, 'rgba(70, 108, 190, 0.0)'],
    ])
  );
  const moonHaloOuterTex = trackTex(
    createRadialGlowTexture([
      [0.0, 'rgba(182, 210, 255, 0.34)'],
      [0.35, 'rgba(98, 136, 212, 0.15)'],
      [0.72, 'rgba(42, 68, 132, 0.05)'],
      [1.0, 'rgba(16, 28, 60, 0.0)'],
    ])
  );
  const warmAuraTex = trackTex(
    createRadialGlowTexture([
      [0.0, 'rgba(255, 214, 128, 0.62)'],
      [0.30, 'rgba(255, 168, 72, 0.30)'],
      [0.65, 'rgba(130, 82, 58, 0.09)'],
      [1.0, 'rgba(20, 28, 56, 0.0)'],
    ])
  );
  const torchGlowTex = trackTex(
    createRadialGlowTexture([
      [0.0, 'rgba(255, 244, 188, 0.95)'],
      [0.24, 'rgba(255, 158, 54, 0.68)'],
      [0.58, 'rgba(220, 88, 20, 0.22)'],
      [1.0, 'rgba(120, 34, 6, 0.0)'],
    ], 128)
  );
  const mistTex = trackTex(
    createRadialGlowTexture([
      [0.0, 'rgba(116, 148, 200, 0.26)'],
      [0.38, 'rgba(72, 102, 154, 0.16)'],
      [0.72, 'rgba(32, 52, 92, 0.06)'],
      [1.0, 'rgba(10, 20, 44, 0.0)'],
    ], 192)
  );
  const stoneTex = trackTex(createCastleStoneTexture());
  const slateTex = trackTex(createSlateRoofTexture());
  const windowWarmTex = trackTex(createGothicWindowTexture({ warm: true }));
  const windowAmberTex = trackTex(createGothicWindowTexture({ warm: false }));
  const roseWindowTex = trackTex(createRoseWindowTexture());

  const moonDir = MOON_POS.clone().normalize();

  // ==========================================================================
  // 1. Starry Night Sky Dome with Subtle Emerald-Violet Aurora & Moon Glow
  // ==========================================================================
  const skyUniforms = {
    uTime: { value: 0 },
    uMoonDir: { value: moonDir.clone() },
    uZenithColor: { value: new THREE.Color('#030612') },
    uMidColor: { value: new THREE.Color('#0b1734') },
    uHorizonColor: { value: new THREE.Color('#172848') },
    uCastleDir: { value: new THREE.Vector3(0, 34, -78).normalize() },
    uCastleGlow: { value: 1.0 },
  };

  const skyGeo = trackGeo(new THREE.SphereGeometry(220, 32, 24));
  const skyMat = trackMat(
    new THREE.ShaderMaterial({
      name: 'HogwartsNightSkyShader',
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: skyUniforms,
      vertexShader: /* glsl */ `
        varying vec3 vWorldDir;
        void main() {
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldDir = normalize(worldPos.xyz);
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uMoonDir;
        uniform vec3 uZenithColor;
        uniform vec3 uMidColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uCastleDir;
        uniform float uCastleGlow;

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
            p *= 2.02;
            amp *= 0.5;
          }
          return v;
        }

        void main() {
          vec3 d = normalize(vWorldDir);
          float h = clamp(d.y, 0.0, 1.0);

          // Midnight sky gradient: misty horizon -> twilight indigo -> deep zenith
          vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.30, h));
          col = mix(col, uZenithColor, smoothstep(0.24, 0.85, h));

          // Subtle shimmering emerald-violet aurora ribbons high in the northern sky
          float auroraBand = smoothstep(0.14, 0.38, d.y) * (1.0 - smoothstep(0.58, 0.90, d.y));
          float northFocus = smoothstep(-0.3, -0.92, d.z);
          if (auroraBand > 0.001 && northFocus > 0.001) {
            vec2 uv = vec2(atan(d.x, -d.z) * 2.4, d.y * 5.0);
            float wave1 = sin(uv.x * 2.2 + uTime * 0.14 + fbm(uv * 1.4 + uTime * 0.03) * 2.8);
            float wave2 = sin(uv.x * 3.7 - uTime * 0.11 + fbm(uv * 2.1 - uTime * 0.025) * 2.2);
            float curtain = pow(clamp(wave1 * 0.5 + 0.5, 0.0, 1.0), 3.0) * 0.72
                          + pow(clamp(wave2 * 0.5 + 0.5, 0.0, 1.0), 4.0) * 0.45;
            float verticalStreaks = smoothstep(0.15, 0.85, noise2(vec2(uv.x * 9.0 + uTime * 0.06, uv.y * 1.1)));
            float mask = auroraBand * northFocus * curtain * (0.45 + 0.55 * verticalStreaks);

            vec3 emerald = vec3(0.09, 0.62, 0.42);
            vec3 violet = vec3(0.32, 0.16, 0.58);
            vec3 teal = vec3(0.08, 0.38, 0.54);
            float hueMix = smoothstep(0.22, 0.62, d.y);
            vec3 aCol = mix(emerald, teal, smoothstep(-0.5, 0.5, sin(uv.x * 1.8 + uTime * 0.08)));
            aCol = mix(aCol, violet, hueMix * 0.78);
            col += aCol * mask * 0.38;
          }

          // Moon atmospheric scatter
          float mDot = max(dot(d, normalize(uMoonDir)), 0.0);
          col += vec3(0.18, 0.24, 0.38) * pow(mDot, 12.0) * 0.55;
          col += vec3(0.45, 0.49, 0.56) * pow(mDot, 85.0) * 0.52;

          // Faint warm atmospheric backlight behind the castle silhouette
          float cDot = max(dot(d, normalize(uCastleDir)), 0.0);
          float castleH = smoothstep(0.04, 0.24, d.y) * (1.0 - smoothstep(0.28, 0.58, d.y));
          col += vec3(0.24, 0.14, 0.06) * pow(cDot, 14.0) * castleH * 0.35 * uCastleGlow;

          // Horizon mist veil below y=0.04
          col = mix(vec3(0.032, 0.055, 0.12), col, smoothstep(-0.08, 0.05, d.y));

          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    })
  );
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  skyDome.name = 'NightSkyDome';
  skyDome.renderOrder = -20;
  skyGroup.add(skyDome);

  // Glowing Harvest / Full Moon + Halos at (-28, 66, -155)
  const moonDiscGeo = trackGeo(new THREE.PlaneGeometry(18.5, 18.5));
  const moonDiscMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: moonTex,
      transparent: true,
      depthWrite: false,
      fog: false,
      color: new THREE.Color('#fff9ea'),
    })
  );
  const moonDisc = new THREE.Mesh(moonDiscGeo, moonDiscMat);
  moonDisc.name = 'HarvestMoon';
  moonDisc.position.copy(MOON_POS);
  moonDisc.lookAt(0, 12, 20);
  moonDisc.renderOrder = -10;
  skyGroup.add(moonDisc);

  const moonInnerHaloMat = trackMat(
    new THREE.SpriteMaterial({
      map: moonHaloInnerTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
      opacity: 0.72,
    })
  );
  const moonInnerHalo = new THREE.Sprite(moonInnerHaloMat);
  moonInnerHalo.position.copy(MOON_POS);
  moonInnerHalo.scale.set(42, 42, 1);
  moonInnerHalo.renderOrder = -11;
  skyGroup.add(moonInnerHalo);

  const moonOuterHaloMat = trackMat(
    new THREE.SpriteMaterial({
      map: moonHaloOuterTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
      opacity: 0.65,
    })
  );
  const moonOuterHalo = new THREE.Sprite(moonOuterHaloMat);
  moonOuterHalo.position.copy(MOON_POS);
  moonOuterHalo.scale.set(96, 96, 1);
  moonOuterHalo.renderOrder = -12;
  skyGroup.add(moonOuterHalo);

  // ==========================================================================
  // 2. Twinkling Starfield (~920 stars)
  // ==========================================================================
  const STAR_COUNT = 920;
  const starRng = createRng(77123);
  const starPos = new Float32Array(STAR_COUNT * 3);
  const starColor = new Float32Array(STAR_COUNT * 3);
  const starSize = new Float32Array(STAR_COUNT);
  const starPhase = new Float32Array(STAR_COUNT);
  const starSpeed = new Float32Array(STAR_COUNT);

  const starPalette = [
    new THREE.Color('#fff4d8'), // warm-white
    new THREE.Color('#f2f6ff'), // crisp white
    new THREE.Color('#bfd8ff'), // pale-blue
    new THREE.Color('#ffe0a8'), // faint gold
    new THREE.Color('#d2e4ff'), // icy silver-blue
  ];

  for (let i = 0; i < STAR_COUNT; i++) {
    const theta = starRng() * Math.PI * 2;
    // Uniform distribution on upper hemisphere, biased softly above horizon
    const u = 0.08 + Math.pow(starRng(), 0.78) * 0.90;
    const phi = Math.acos(clamp01(u));
    const r = 178 + starRng() * 26;

    const x = r * Math.sin(phi) * Math.cos(theta);
    const y = r * Math.cos(phi);
    const z = r * Math.sin(phi) * Math.sin(theta);

    starPos[i * 3 + 0] = x;
    starPos[i * 3 + 1] = y;
    starPos[i * 3 + 2] = z;

    const c = starPalette[Math.floor(starRng() * starPalette.length)];
    const brightness = 0.68 + starRng() * 0.32;
    starColor[i * 3 + 0] = c.r * brightness;
    starColor[i * 3 + 1] = c.g * brightness;
    starColor[i * 3 + 2] = c.b * brightness;

    const hero = starRng() > 0.92;
    starSize[i] = hero ? 3.8 + starRng() * 2.8 : 1.4 + starRng() * 2.1;
    starPhase[i] = starRng() * Math.PI * 2;
    starSpeed[i] = 0.8 + starRng() * 2.1;
  }

  const starGeo = trackGeo(new THREE.BufferGeometry());
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('aColor', new THREE.BufferAttribute(starColor, 3));
  starGeo.setAttribute('aSize', new THREE.BufferAttribute(starSize, 1));
  starGeo.setAttribute('aPhase', new THREE.BufferAttribute(starPhase, 1));
  starGeo.setAttribute('aSpeed', new THREE.BufferAttribute(starSpeed, 1));

  const starUniforms = {
    uTime: { value: 0 },
  };
  const starMat = trackMat(
    new THREE.ShaderMaterial({
      name: 'TwinklingStarsShader',
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
      uniforms: starUniforms,
      vertexShader: /* glsl */ `
        attribute vec3 aColor;
        attribute float aSize;
        attribute float aPhase;
        attribute float aSpeed;

        uniform float uTime;

        varying vec3 vColor;
        varying float vTwinkle;

        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          float tw = 0.62 + 0.38 * sin(uTime * aSpeed + aPhase);
          tw *= 0.85 + 0.15 * sin(uTime * aSpeed * 2.3 + aPhase * 1.7);
          vTwinkle = tw;
          vColor = aColor;
          gl_PointSize = aSize * (0.85 + 0.35 * tw) * (320.0 / max(120.0, -mvPos.z));
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec3 vColor;
        varying float vTwinkle;

        void main() {
          vec2 p = gl_PointCoord - vec2(0.5);
          float d = length(p);
          if (d > 0.5) discard;
          float core = exp(-d * d * 26.0);
          float halo = smoothstep(0.5, 0.0, d) * 0.45;
          float crossGlow = max(exp(-abs(p.x) * 28.0) * exp(-abs(p.y) * 9.0),
                                exp(-abs(p.y) * 28.0) * exp(-abs(p.x) * 9.0)) * 0.25;
          float alpha = (core + halo + crossGlow) * vTwinkle;
          gl_FragColor = vec4(vColor * (1.0 + core * 0.5), clamp(alpha, 0.0, 1.0));
        }
      `,
    })
  );
  const stars = new THREE.Points(starGeo, starMat);
  stars.name = 'StarfieldPoints';
  stars.renderOrder = -15;
  skyGroup.add(stars);

  // ==========================================================================
  // 3. Animated Black Lake Water Plane (y = 0)
  // ==========================================================================
  const waterUniforms = {
    uTime: { value: 0 },
    uLantern1Pos: { value: new THREE.Vector3(0, 1.5, 22) },
    uLantern2Pos: { value: new THREE.Vector3(-3.6, 1.5, 29) },
    uCastleGlow: { value: 1.0 },
    uMoonPos: { value: MOON_POS.clone() },
    uFogColor: { value: new THREE.Color('#080f22') },
    uCastlePos: { value: new THREE.Vector3(0, 32, -78) },
  };

  const waterGeo = trackGeo(new THREE.PlaneGeometry(360, 360, 96, 96));
  waterGeo.rotateX(-Math.PI / 2);

  const waterMat = trackMat(
    new THREE.ShaderMaterial({
      name: 'BlackLakeWaterShader',
      uniforms: waterUniforms,
      fog: false,
      vertexShader: /* glsl */ `
        uniform float uTime;
        varying vec3 vWorldPos;
        varying float vWaveH;

        void main() {
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vec2 p = worldPos.xz;

          // Subtle calm swells so boats ride smoothly at y = 0
          float w = 0.0;
          w += sin(dot(p, vec2(0.18, 0.24)) + uTime * 1.15) * 0.048;
          w += sin(dot(p, vec2(-0.26, 0.16)) + uTime * 0.92) * 0.036;
          w += sin(dot(p, vec2(0.11, -0.34)) + uTime * 1.38) * 0.026;
          w += sin(dot(p, vec2(0.42, 0.31)) - uTime * 1.65) * 0.014;

          worldPos.y += w;
          vWorldPos = worldPos.xyz;
          vWaveH = w;
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uLantern1Pos;
        uniform vec3 uLantern2Pos;
        uniform float uCastleGlow;
        uniform vec3 uMoonPos;
        uniform vec3 uFogColor;
        uniform vec3 uCastlePos;

        varying vec3 vWorldPos;
        varying float vWaveH;

        // Analytic layered ripple normal for smooth silky reflections
        vec3 computeWaveNormal(vec2 p, float t, float distFade) {
          float dx = 0.0;
          float dz = 0.0;

          // 6 multi-directional wave trains
          vec2 d1 = vec2(0.18, 0.24);
          float a1 = 0.048 * cos(dot(p, d1) + t * 1.15);
          dx += a1 * d1.x; dz += a1 * d1.y;

          vec2 d2 = vec2(-0.26, 0.16);
          float a2 = 0.036 * cos(dot(p, d2) + t * 0.92);
          dx += a2 * d2.x; dz += a2 * d2.y;

          vec2 d3 = vec2(0.11, -0.34);
          float a3 = 0.026 * cos(dot(p, d3) + t * 1.38);
          dx += a3 * d3.x; dz += a3 * d3.y;

          vec2 d4 = vec2(0.55, 0.37);
          float a4 = 0.018 * cos(dot(p, d4) - t * 1.75) * distFade;
          dx += a4 * d4.x; dz += a4 * d4.y;

          vec2 d5 = vec2(-0.72, 0.54);
          float a5 = 0.014 * cos(dot(p, d5) + t * 2.15) * distFade;
          dx += a5 * d5.x; dz += a5 * d5.y;

          vec2 d6 = vec2(0.95, -1.18);
          float a6 = 0.011 * cos(dot(p, d6) - t * 2.65) * distFade;
          dx += a6 * d6.x; dz += a6 * d6.y;

          // Gentle shimmer cross-ripples
          float sx = cos(p.x * 1.9 + sin(p.y * 0.8 + t * 0.9) * 1.6 + t * 1.8) * 0.012 * distFade;
          float sz = cos(p.y * 2.3 + sin(p.x * 0.7 - t * 0.7) * 1.4 - t * 1.5) * 0.012 * distFade;

          return normalize(vec3(-(dx + sx) * 2.6, 1.0, -(dz + sz) * 2.6));
        }

        vec3 computeLanternReflection(vec2 p, vec3 wp, vec3 N, vec3 V, vec3 lPos) {
          float h = max(0.35, lPos.y);
          vec2 delta = p - lPos.xz;
          float distXZ = length(delta);

          // Soft pool directly under the lantern rippling outward
          float pool = exp(-(distXZ * distXZ) / (2.8 + h * 1.9));
          float ring = 0.82 + 0.18 * sin(distXZ * 3.8 - uTime * 3.4);

          // View-dependent warm golden specular streak across ripples
          vec3 L = normalize(lPos - wp);
          vec3 H = normalize(L + V);
          float specTight = pow(max(dot(N, H), 0.0), 72.0);
          float specBroad = pow(max(dot(N, H), 0.0), 14.0);
          float streakAtten = exp(-distXZ * 0.14);

          float energy = (pool * ring * 0.78 + specBroad * streakAtten * 0.65 + specTight * streakAtten * 1.45);
          vec3 goldCore = vec3(1.0, 0.82, 0.42);
          vec3 amberOuter = vec3(0.86, 0.42, 0.10);
          return mix(amberOuter, goldCore, clamp(pool + specTight, 0.0, 1.0)) * energy;
        }

        void main() {
          vec3 wp = vWorldPos;
          vec2 p = wp.xz;
          vec3 toCam = cameraPosition - wp;
          float camDist = length(toCam);
          vec3 V = toCam / max(camDist, 1e-4);

          float detailFade = 1.0 - smoothstep(28.0, 115.0, camDist);
          vec3 N = computeWaveNormal(p, uTime, detailFade);

          // Deep midnight water base (#040917 -> #09162e)
          vec3 deepCol = vec3(0.016, 0.035, 0.090);
          vec3 midCol = vec3(0.035, 0.086, 0.180);
          float crest = smoothstep(-0.08, 0.09, vWaveH);
          vec3 waterBase = mix(deepCol, midCol, crest * 0.65);

          // Subtle Fresnel sky reflection
          float fresnel = pow(clamp(1.0 - max(dot(N, V), 0.0), 0.0, 1.0), 3.6);
          vec3 skyRefl = mix(vec3(0.045, 0.082, 0.175), vec3(0.115, 0.175, 0.31), smoothstep(-0.2, 0.9, reflect(-V, N).z * -1.0));
          // Whisper of aurora reflection over the northern water
          float auroraRefl = smoothstep(0.0, -65.0, p.y) * (0.5 + 0.5 * sin(p.x * 0.09 + uTime * 0.25)) * fresnel;
          skyRefl += vec3(0.04, 0.18, 0.14) * auroraRefl * 0.35;

          vec3 col = mix(waterBase, skyRefl, fresnel * 0.72 + 0.10);

          // Silver moonlight specular reflection path toward (-28, 66, -155)
          vec3 moonL = normalize(uMoonPos - wp);
          vec3 moonH = normalize(moonL + V);
          float moonSpec = pow(max(dot(N, moonH), 0.0), 180.0);
          float moonBroad = pow(max(dot(N, moonH), 0.0), 22.0);
          // Elongated silver glitter corridor along the moon's azimuth
          vec2 moonAz = normalize(uMoonPos.xz);
          float pathCoord = dot(p - cameraPosition.xz, vec2(-moonAz.y, moonAz.x));
          float moonCorridor = exp(-(pathCoord * pathCoord) / 260.0) * smoothstep(20.0, -110.0, p.y);
          float glint = pow(clamp(0.5 + 0.5 * sin(p.y * 1.4 + uTime * 2.1 + N.x * 16.0), 0.0, 1.0), 6.0);
          col += vec3(0.76, 0.86, 1.0) * (moonSpec * 1.8 + moonBroad * 0.48 + moonCorridor * glint * 0.22);

          // Dynamic warm golden lantern reflections beneath Boat 1 & Boat 2 lanterns
          col += computeLanternReflection(p, wp, N, V, uLantern1Pos) * 0.95;
          col += computeLanternReflection(p, wp, N, V, uLantern2Pos) * 0.88;

          // Subtle flickering boathouse torch reflections near (0, 0, -55)
          float torchFlicker1 = 0.86 + 0.14 * sin(uTime * 7.3) * sin(uTime * 3.1 + 1.2);
          float torchFlicker2 = 0.86 + 0.14 * sin(uTime * 6.4 + 2.1) * sin(uTime * 2.7);
          col += computeLanternReflection(p, wp, N, V, vec3(-3.9, 2.5, -54.8)) * 0.62 * torchFlicker1;
          col += computeLanternReflection(p, wp, N, V, vec3(3.9, 2.5, -54.8)) * 0.62 * torchFlicker2;

          // Shimmering golden reflection column below the gothic castle (0, 20..50, -78)
          float castleWidth = exp(-(p.x * p.x) / 145.0);
          float ghDx = p.x + 6.8;
          float greatHallPool = exp(-(ghDx * ghDx) / 85.0);
          // p = worldPos.xz, so p.y corresponds to world Z
          float zSpan = smoothstep(-58.0, -34.0, p.y) * (1.0 - smoothstep(10.0, 48.0, p.y));
          float bars = 0.45 + 0.55 * sin(p.y * 1.85 + N.z * 26.0 + uTime * 1.6);
          float fineBars = 0.5 + 0.5 * cos(p.y * 4.4 - N.x * 22.0 - uTime * 2.3);
          float castleShimmer = (castleWidth * 0.65 + greatHallPool * 0.72) * zSpan * bars * (0.65 + 0.35 * fineBars);
          // Slight soft falloff close to shore so reflection begins smoothly below cliff
          float nearShore = smoothstep(-60.0, -48.0, p.y);
          float castleColumn = castleShimmer * nearShore * uCastleGlow;
          vec3 castleReflCol = mix(vec3(0.76, 0.42, 0.12), vec3(1.0, 0.82, 0.44), fineBars * 0.7);
          col += castleReflCol * castleColumn * 0.46;

          // Distance ambient horizon fog blend into #080f22
          float distOrigin = length(p);
          float fogFactor = smoothstep(58.0, 162.0, distOrigin);
          col = mix(col, uFogColor, fogFactor);

          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    })
  );
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.name = 'BlackLakeSurface';
  waterMesh.position.y = 0;
  waterMesh.receiveShadow = true;
  waterGroup.add(waterMesh);

  // ==========================================================================
  // 4. Dark Scottish Highlands Shoreline (left x < -28, right x > 28)
  // ==========================================================================
  const ridgeMat = trackMat(
    new THREE.MeshToonMaterial({
      color: new THREE.Color('#111d30'),
      gradientMap: activeToonMap,
      vertexColors: true,
    })
  );
  const farRidgeMat = trackMat(
    new THREE.MeshToonMaterial({
      color: new THREE.Color('#0c1626'),
      gradientMap: activeToonMap,
      side: THREE.DoubleSide,
    })
  );

  function buildShoreBank(sideSign, seed) {
    const rng = createRng(seed);
    const segZ = 34;
    const segX = 9;
    const geo = new THREE.BufferGeometry();
    const positions = [];
    const colors = [];
    const indices = [];

    const colWaterEdge = new THREE.Color('#0c1828');
    const colSlope = new THREE.Color('#112032');
    const colPeak = new THREE.Color('#1d2e46');
    const cTmp = new THREE.Color();

    for (let iz = 0; iz <= segZ; iz++) {
      const uz = iz / segZ;
      const z = 78 - uz * 195; // 78 down to -117
      // Curve gently inward near the back cliff so banks embrace the castle lake
      const covePinch = z < -55 ? Math.min(1, (-55 - z) / 55) * 9 : 0;
      const baseEdgeX = 29.5 - covePinch + Math.sin(z * 0.055 + sideSign) * 3.8 + (rng() - 0.5) * 1.4;

      for (let ix = 0; ix <= segX; ix++) {
        const ux = ix / segX;
        const distOut = ux * 92;
        const x = sideSign * (baseEdgeX + distOut);

        let y = -1.6;
        if (ix > 0) {
          const rise = Math.pow(ux, 0.85) * (20 + Math.sin(z * 0.075 + sideSign * 2.1) * 7.5);
          const jagged =
            (Math.sin(z * 0.16 + ix * 1.3 + seed) * 3.2 +
              Math.cos(z * 0.31 - ix * 0.9) * 1.9 +
              (rng() - 0.5) * 1.8) *
            Math.min(1, ux * 1.7);
          const backLift = z < -45 ? Math.min(12, (-45 - z) * 0.18) * ux : 0;
          y = Math.max(-0.4, rise + jagged + backLift);
        }

        positions.push(x, y, z);

        if (y < 1.8) {
          cTmp.copy(colWaterEdge);
        } else if (y < 14) {
          cTmp.copy(colSlope).lerp(colPeak, (y - 1.8) / 12.2 * 0.45);
        } else {
          cTmp.copy(colSlope).lerp(colPeak, 0.55 + Math.min(0.45, (y - 14) / 18));
        }
        // Subtle moonlit tint on west-facing slopes
        if (sideSign > 0 && ux < 0.7 && y > 3) {
          cTmp.offsetHSL(0, 0, 0.03);
        }
        colors.push(cTmp.r, cTmp.g, cTmp.b);
      }
    }

    const rowLen = segX + 1;
    for (let iz = 0; iz < segZ; iz++) {
      for (let ix = 0; ix < segX; ix++) {
        const a = iz * rowLen + ix;
        const b = a + 1;
        const c = (iz + 1) * rowLen + ix;
        const d = c + 1;
        if (sideSign > 0) {
          indices.push(a, b, d, a, d, c);
        } else {
          indices.push(a, d, b, a, c, d);
        }
      }
    }

    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return trackGeo(geo);
  }

  const leftBank = new THREE.Mesh(buildShoreBank(-1, 1201), ridgeMat);
  leftBank.name = 'HighlandsLeftBank';
  const rightBank = new THREE.Mesh(buildShoreBank(1, 2202), ridgeMat);
  rightBank.name = 'HighlandsRightBank';
  shorelineGroup.add(leftBank, rightBank);

  // Far misty highland horizon peaks flanking behind the castle (never obstructing sky/moon)
  const farPeakConfigs = [
    [-82, -132, 46, 34],
    [-48, -126, 34, 24],
    [48, -128, 36, 26],
    [88, -135, 52, 38],
    [-112, -108, 42, 30],
    [114, -105, 44, 32],
  ];
  const peakConeBaseGeo = trackGeo(new THREE.ConeGeometry(1, 1, 7, 1));
  for (let i = 0; i < farPeakConfigs.length; i++) {
    const [px, pz, pr, ph] = farPeakConfigs[i];
    const m = new THREE.Mesh(peakConeBaseGeo, farRidgeMat);
    m.position.set(px, ph * 0.42 - 2, pz);
    m.scale.set(pr, ph, pr * 0.72);
    m.rotation.y = i * 1.1;
    shorelineGroup.add(m);
  }

  // Low-poly dark Scottish pine tree silhouettes via InstancedMesh
  const pineRng = createRng(9931);
  const pineLocations = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 82; i++) {
      const z = 62 - pineRng() * 148;
      const covePinch = z < -55 ? Math.min(1, (-55 - z) / 55) * 9 : 0;
      const edgeX = 29.8 - covePinch + Math.sin(z * 0.055 + side) * 3.8;
      const offset = 1.2 + Math.pow(pineRng(), 1.25) * 28;
      const x = side * (edgeX + offset);
      if (Math.abs(x) < 25.5) continue;
      // Approximate hillside height
      const ux = Math.min(1, offset / 92);
      const groundY =
        Math.pow(ux, 0.85) * (20 + Math.sin(z * 0.075 + side * 2.1) * 7.5) +
        (z < -45 ? Math.min(12, (-45 - z) * 0.18) * ux : 0) -
        0.3;
      const scale = 0.75 + pineRng() * 1.15;
      pineLocations.push({ x, y: Math.max(0.2, groundY), z, scale, rot: pineRng() * Math.PI * 2 });
    }
  }

  const pineCount = pineLocations.length;
  const pineMatDark = trackMat(
    new THREE.MeshToonMaterial({ color: new THREE.Color('#0a1520'), gradientMap: activeToonMap })
  );
  const pineMatMid = trackMat(
    new THREE.MeshToonMaterial({ color: new THREE.Color('#0e1f2c'), gradientMap: activeToonMap })
  );
  const pineTier1Geo = trackGeo(new THREE.ConeGeometry(1.75, 4.4, 6));
  const pineTier2Geo = trackGeo(new THREE.ConeGeometry(1.25, 3.6, 6));
  const pineTier3Geo = trackGeo(new THREE.ConeGeometry(0.75, 2.7, 6));

  const pineTier1 = new THREE.InstancedMesh(pineTier1Geo, pineMatDark, pineCount);
  const pineTier2 = new THREE.InstancedMesh(pineTier2Geo, pineMatMid, pineCount);
  const pineTier3 = new THREE.InstancedMesh(pineTier3Geo, pineMatMid, pineCount);
  pineTier1.name = 'HighlandPinesTier1';
  pineTier2.name = 'HighlandPinesTier2';
  pineTier3.name = 'HighlandPinesTier3';

  const dummy = new THREE.Object3D();
  for (let i = 0; i < pineCount; i++) {
    const p = pineLocations[i];
    dummy.position.set(p.x, p.y + 2.1 * p.scale, p.z);
    dummy.rotation.set(0, p.rot, 0);
    dummy.scale.setScalar(p.scale);
    dummy.updateMatrix();
    pineTier1.setMatrixAt(i, dummy.matrix);

    dummy.position.set(p.x, p.y + 4.0 * p.scale, p.z);
    dummy.rotation.set(0, p.rot + 0.5, 0);
    dummy.scale.setScalar(p.scale);
    dummy.updateMatrix();
    pineTier2.setMatrixAt(i, dummy.matrix);

    dummy.position.set(p.x, p.y + 5.7 * p.scale, p.z);
    dummy.rotation.set(0, p.rot + 1.0, 0);
    dummy.scale.setScalar(p.scale);
    dummy.updateMatrix();
    pineTier3.setMatrixAt(i, dummy.matrix);
  }
  pineTier1.instanceMatrix.needsUpdate = true;
  pineTier2.instanceMatrix.needsUpdate = true;
  pineTier3.instanceMatrix.needsUpdate = true;
  shorelineGroup.add(pineTier1, pineTier2, pineTier3);

  // Subtle shoreline boulders along water edge
  const boulderGeo = trackGeo(new THREE.DodecahedronGeometry(1.0, 0));
  const boulderMat = trackMat(
    new THREE.MeshToonMaterial({ color: new THREE.Color('#162030'), gradientMap: activeToonMap })
  );
  const boulderMesh = new THREE.InstancedMesh(boulderGeo, boulderMat, 28);
  const bRng = createRng(5117);
  for (let i = 0; i < 28; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const z = 48 - bRng() * 105;
    const x = side * (26.5 + bRng() * 6.5);
    const sx = 1.2 + bRng() * 2.2;
    const sy = 0.6 + bRng() * 1.3;
    const sz = 1.2 + bRng() * 2.0;
    dummy.position.set(x, sy * 0.25 - 0.15, z);
    dummy.rotation.set(bRng() * 0.5, bRng() * Math.PI, bRng() * 0.4);
    dummy.scale.set(sx, sy, sz);
    dummy.updateMatrix();
    boulderMesh.setMatrixAt(i, dummy.matrix);
  }
  boulderMesh.instanceMatrix.needsUpdate = true;
  shorelineGroup.add(boulderMesh);

  // ==========================================================================
  // 5. Rocky Cliff & Torch-Lit Lakeside Boathouse (z = -56 .. -86)
  // ==========================================================================
  const cliffMat = trackMat(
    new THREE.MeshToonMaterial({
      color: new THREE.Color('#202b3f'),
      gradientMap: activeToonMap,
      vertexColors: true,
      flatShading: true,
    })
  );

  function buildSculptedCliff() {
    // Displaced low-poly cylinder forming a flat-topped dramatic crag at (0, -2..20, -78)
    const geo = new THREE.CylinderGeometry(23.5, 34.5, 22.4, 28, 7, false);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const rng = createRng(31415);
    const cLow = new THREE.Color('#101724');
    const cMid = new THREE.Color('#1d273b');
    const cTop = new THREE.Color('#2b3852');
    const cTmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i); // -11.2 .. +11.2 -> shifted +9.0 => -2.2 .. +20.2
      let z = pos.getZ(i);

      const hNorm = clamp01((y + 11.2) / 22.4);
      const r = Math.hypot(x, z);

      // Keep top plateau flat enough for the castle walls to sit firmly
      if (r > 1.0 && hNorm < 0.995) {
        const ang = Math.atan2(z, x);
        const strata = Math.sin(hNorm * 14.0) * 1.4;
        const crag =
          Math.sin(ang * 5.0 + 0.4) * 3.1 +
          Math.cos(ang * 9.0 - hNorm * 3.5) * 2.2 +
          Math.sin(ang * 3.0 + 1.2) * 2.6;
        // Extend slightly wider in X for the Great Hall + flanking turrets
        const stretchX = 1.24;
        const stretchZ = 0.78;
        const scale = 1.0 + ((strata + crag) / Math.max(12, r)) * (1.0 - hNorm * 0.45);
        x *= stretchX * scale;
        z *= stretchZ * scale;

        // Slight jutting crag forward around front center toward the boathouse
        if (z > 0 && Math.abs(x) < 16) {
          z += (1.0 - Math.abs(x) / 16) * (1.0 - hNorm * 0.35) * 6.5;
        }
        // Subtle vertical ridge crags
        y += (rng() - 0.5) * 0.55 * (1.0 - hNorm);
      } else if (hNorm >= 0.995) {
        x *= 1.24;
        z *= 0.78;
        y = 11.0; // flat top at world y = 20.0
      }

      pos.setXYZ(i, x, y, z);

      cTmp.copy(cLow).lerp(cMid, hNorm);
      if (hNorm > 0.65) {
        cTmp.lerp(cTop, (hNorm - 0.65) / 0.35);
      }
      // Moonlight highlight bias on west/front (-X/+Z) rock facets
      if (x < 0 && z > -10) {
        cTmp.offsetHSL(0, 0, 0.045 * hNorm);
      }
      colors[i * 3 + 0] = cTmp.r;
      colors[i * 3 + 1] = cTmp.g;
      colors[i * 3 + 2] = cTmp.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return trackGeo(geo);
  }

  const mainCliff = new THREE.Mesh(buildSculptedCliff(), cliffMat);
  mainCliff.name = 'CastleMainCliff';
  mainCliff.position.set(0, 9.0, -78);
  cliffBoathouseGroup.add(mainCliff);

  // Flanking crag buttress rocks framing the boathouse cove (z = -56..-70)
  const spurMat = trackMat(
    new THREE.MeshToonMaterial({
      color: new THREE.Color('#192336'),
      gradientMap: activeToonMap,
      flatShading: true,
    })
  );
  const spurGeo = trackGeo(new THREE.DodecahedronGeometry(1, 0));
  const spurConfigs = [
    [-11.5, 4.2, -62.5, 7.5, 8.8, 7.8],
    [11.8, 4.6, -63.0, 8.2, 9.6, 8.2],
    [-19.0, 6.2, -68.0, 9.5, 11.5, 8.5],
    [19.5, 6.8, -68.5, 9.8, 12.2, 8.8],
    [-7.8, 1.5, -57.2, 4.2, 3.8, 4.2],
    [8.1, 1.8, -57.4, 4.5, 4.2, 4.2],
    [-25.5, 2.5, -60.5, 6.2, 5.4, 6.5],
    [25.2, 2.8, -61.0, 6.4, 5.6, 6.2],
  ];
  for (const [sx, sy, sz, rx, ry, rz] of spurConfigs) {
    const spur = new THREE.Mesh(spurGeo, spurMat);
    spur.position.set(sx, sy, sz);
    spur.scale.set(rx, ry, rz);
    spur.rotation.set(0.18, sx * 0.21, -0.08);
    cliffBoathouseGroup.add(spur);
  }

  // Boathouse stone material
  const castleStoneMat = trackMat(
    new THREE.MeshToonMaterial({
      color: new THREE.Color('#8e9cb8'),
      map: stoneTex,
      gradientMap: activeToonMap,
    })
  );
  const darkStoneTrimMat = trackMat(
    new THREE.MeshToonMaterial({
      color: new THREE.Color('#273248'),
      gradientMap: activeToonMap,
    })
  );
  const slateRoofMat = trackMat(
    new THREE.MeshToonMaterial({
      color: new THREE.Color('#6a7ca8'),
      map: slateTex,
      gradientMap: activeToonMap,
    })
  );
  const woodMat = trackMat(
    new THREE.MeshToonMaterial({
      color: new THREE.Color('#3b281c'),
      gradientMap: activeToonMap,
    })
  );
  const ironMat = trackMat(
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#161b24') })
  );

  // Hollow gothic-arched boathouse mouth at (0, 0..4.5, -56) facing +Z
  const archShape = new THREE.Shape();
  archShape.moveTo(-6.8, -0.8);
  archShape.lineTo(-6.8, 5.6);
  archShape.lineTo(-4.4, 7.2);
  archShape.lineTo(0, 8.8);
  archShape.lineTo(4.4, 7.2);
  archShape.lineTo(6.8, 5.6);
  archShape.lineTo(6.8, -0.8);
  archShape.lineTo(3.25, -0.8);
  // Pointed gothic cavern opening spanning x: -3.25..3.25, y: 0..4.65
  archShape.lineTo(3.25, 2.05);
  archShape.quadraticCurveTo(3.0, 4.15, 0, 4.7);
  archShape.quadraticCurveTo(-3.0, 4.15, -3.25, 2.05);
  archShape.lineTo(-3.25, -0.8);
  archShape.closePath();

  const archExtrudeGeo = trackGeo(
    new THREE.ExtrudeGeometry(archShape, {
      depth: 8.5,
      bevelEnabled: true,
      bevelThickness: 0.25,
      bevelSize: 0.18,
      bevelSegments: 2,
    })
  );
  const boathouseArch = new THREE.Mesh(archExtrudeGeo, castleStoneMat);
  boathouseArch.name = 'BoathouseCaveArchway';
  // Extrude runs from z=0..8.5; place so front face sits cleanly at z = -56
  boathouseArch.position.set(0, 0, -64.5);
  cliffBoathouseGroup.add(boathouseArch);

  // Dark stone voussoir framing trim around arch mouth
  const trimShape = new THREE.Shape();
  trimShape.moveTo(-3.75, 0);
  trimShape.lineTo(-3.75, 2.15);
  trimShape.quadraticCurveTo(-3.45, 4.65, 0, 5.25);
  trimShape.quadraticCurveTo(3.45, 4.65, 3.75, 2.15);
  trimShape.lineTo(3.75, 0);
  trimShape.lineTo(3.18, 0);
  trimShape.lineTo(3.18, 2.05);
  trimShape.quadraticCurveTo(2.92, 4.05, 0, 4.62);
  trimShape.quadraticCurveTo(-2.92, 4.05, -3.18, 2.05);
  trimShape.lineTo(-3.18, 0);
  trimShape.closePath();

  const archTrimGeo = trackGeo(
    new THREE.ExtrudeGeometry(trimShape, { depth: 0.55, bevelEnabled: false })
  );
  const archTrim = new THREE.Mesh(archTrimGeo, darkStoneTrimMat);
  archTrim.position.set(0, 0, -56.15);
  cliffBoathouseGroup.add(archTrim);

  // Deep warm-lit interior cave backdrop inside the archway
  const caveBackGeo = trackGeo(new THREE.PlaneGeometry(6.8, 5.2));
  const caveBackMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: new THREE.Color('#2a180d'),
    })
  );
  const caveBack = new THREE.Mesh(caveBackGeo, caveBackMat);
  caveBack.position.set(0, 2.2, -63.4);
  cliffBoathouseGroup.add(caveBack);

  const caveWarmGlow = new THREE.Sprite(
    trackMat(
      new THREE.SpriteMaterial({
        map: warmAuraTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.45,
      })
    )
  );
  caveWarmGlow.position.set(0, 2.2, -61.8);
  caveWarmGlow.scale.set(7.5, 6.2, 1);
  cliffBoathouseGroup.add(caveWarmGlow);

  // Pitched slate boathouse roof & cute upper gable turret
  const bhRoofGeo = trackGeo(new THREE.ConeGeometry(8.2, 4.6, 4));
  const bhRoof = new THREE.Mesh(bhRoofGeo, slateRoofMat);
  bhRoof.position.set(0, 10.1, -60.2);
  bhRoof.rotation.y = Math.PI * 0.25;
  bhRoof.scale.set(1.22, 1.0, 0.92);
  cliffBoathouseGroup.add(bhRoof);

  // Two small warm glowing upper windows flanking the boathouse gable
  const winGlowMat = trackMat(
    new THREE.MeshBasicMaterial({ map: windowWarmTex, color: new THREE.Color('#ffd074') })
  );
  const bhWinGeo = trackGeo(new THREE.PlaneGeometry(1.1, 1.9));
  for (const wx of [-4.6, 4.6]) {
    const wMesh = new THREE.Mesh(bhWinGeo, winGlowMat);
    wMesh.position.set(wx, 4.2, -55.66);
    cliffBoathouseGroup.add(wMesh);
  }

  // Soft curved rock harbor steps rising gently beside the boathouse up toward the castle
  const stepGeo = trackGeo(new THREE.BoxGeometry(2.8, 0.45, 1.4));
  for (let i = 0; i < 6; i++) {
    const sl = new THREE.Mesh(stepGeo, darkStoneTrimMat);
    sl.position.set(-5.0 - i * 0.6, 0.35 + i * 0.72, -54.8 - i * 0.8);
    cliffBoathouseGroup.add(sl);

    const sr = new THREE.Mesh(stepGeo, darkStoneTrimMat);
    sr.position.set(5.0 + i * 0.6, 0.35 + i * 0.72, -54.8 - i * 0.8);
    cliffBoathouseGroup.add(sr);
  }

  // Winding stone stair path up the front cliff face connecting boathouse to castle terrace
  const cliffPathGeo = trackGeo(new THREE.BoxGeometry(2.1, 0.5, 2.2));
  for (let i = 0; i < 10; i++) {
    const u = i / 9;
    const px = Math.sin(u * Math.PI * 1.1) * 5.8 + 1.2;
    const py = 7.4 + u * 12.6;
    const pz = -59.5 - u * 8.0;
    const st = new THREE.Mesh(cliffPathGeo, darkStoneTrimMat);
    st.position.set(px, py, pz);
    st.rotation.y = 0.25 * Math.cos(u * Math.PI);
    cliffBoathouseGroup.add(st);
  }

  // Wooden mooring posts flanking the boathouse approach
  const postGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.22, 2.3, 7));
  const mooringCoords = [
    [-4.2, 0.6, -51.4],
    [4.2, 0.6, -51.4],
    [-4.6, 0.5, -53.8],
    [4.6, 0.5, -53.8],
  ];
  for (const [mx, my, mz] of mooringCoords) {
    const post = new THREE.Mesh(postGeo, woodMat);
    post.position.set(mx, my, mz);
    cliffBoathouseGroup.add(post);
  }

  // Flickering warm orange torches flanking the cave archway
  const torchSprites = [];
  const torchFlameGeo = trackGeo(new THREE.ConeGeometry(0.24, 0.68, 6));
  const torchBracketGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.11, 0.9, 6));
  const torchFlameMat = trackMat(
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffbe4a') })
  );

  for (const [tx, ty, tz, phase] of [
    [-3.95, 2.55, -54.85, 0.0],
    [3.95, 2.55, -54.85, 2.1],
  ]) {
    const bracket = new THREE.Mesh(torchBracketGeo, ironMat);
    bracket.position.set(tx, ty - 0.42, tz);
    cliffBoathouseGroup.add(bracket);

    const flame = new THREE.Mesh(torchFlameGeo, torchFlameMat);
    flame.position.set(tx, ty + 0.18, tz);
    cliffBoathouseGroup.add(flame);

    const glowMat = trackMat(
      new THREE.SpriteMaterial({
        map: torchGlowTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.92,
      })
    );
    const glow = new THREE.Sprite(glowMat);
    glow.position.set(tx, ty + 0.25, tz + 0.15);
    glow.scale.set(4.6, 4.6, 1);
    cliffBoathouseGroup.add(glow);
    torchSprites.push({ flame, glow, mat: glowMat, phase });
  }

  // ==========================================================================
  // 6. Towering Hogwarts-Inspired Gothic Castle (y = 20..58, center (0,20,-78))
  // ==========================================================================
  const castleRoot = new THREE.Group();
  castleRoot.name = 'CastleMainMass';
  castleRoot.position.copy(CASTLE_CENTER); // local y = 0 corresponds to world y = 20
  castleGroup.add(castleRoot);

  const winAmberMat = trackMat(
    new THREE.MeshBasicMaterial({ map: windowAmberTex, color: new THREE.Color('#ffab40') })
  );
  const roseMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: roseWindowTex,
      transparent: true,
      depthWrite: false,
    })
  );
  const finialMat = trackMat(
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#c8a86a') })
  );

  // Shared unit geometries for castle composition
  const unitBoxGeo = trackGeo(new THREE.BoxGeometry(1, 1, 1));
  const unitCylGeo = trackGeo(new THREE.CylinderGeometry(1, 1.04, 1, 12));
  const unitOctGeo = trackGeo(new THREE.CylinderGeometry(1, 1.03, 1, 8));
  const unitConeGeo = trackGeo(new THREE.ConeGeometry(1, 1, 12));
  const unitWinPlaneGeo = trackGeo(new THREE.PlaneGeometry(1, 1));
  const finialSpikeGeo = trackGeo(new THREE.ConeGeometry(0.11, 2.2, 6));
  const merlonGeo = trackGeo(new THREE.BoxGeometry(0.62, 0.72, 0.56));

  function addBattlements(parent, x, y, z, width, count, axis = 'x') {
    for (let i = 0; i < count; i++) {
      const u = count === 1 ? 0 : i / (count - 1) - 0.5;
      const m = new THREE.Mesh(merlonGeo, darkStoneTrimMat);
      if (axis === 'x') {
        m.position.set(x + u * width, y + 0.36, z);
      } else {
        m.position.set(x, y + 0.36, z + u * width);
      }
      parent.add(m);
    }
  }

  function addTower({
    x,
    z,
    radius,
    height,
    roofHeight,
    octagonal = false,
    hasDormers = false,
    finial = true,
    windowRows = 3,
    windowCols = 4,
    phase = 0,
  }) {
    const group = new THREE.Group();
    group.position.set(x, -1.2, z); // sink firmly into cliff top at local y = 0

    const bodyH = height + 1.2;
    const body = new THREE.Mesh(octagonal ? unitOctGeo : unitCylGeo, castleStoneMat);
    body.scale.set(radius, bodyH, radius);
    body.position.y = bodyH * 0.5;
    group.add(body);

    // Corbelled stone upper ring & battlement parapet
    const corbel = new THREE.Mesh(unitCylGeo, darkStoneTrimMat);
    corbel.scale.set(radius * 1.15, 0.95, radius * 1.15);
    corbel.position.y = bodyH - 0.35;
    group.add(corbel);

    // Lower plinth ring
    const plinth = new THREE.Mesh(unitCylGeo, darkStoneTrimMat);
    plinth.scale.set(radius * 1.12, 2.2, radius * 1.12);
    plinth.position.y = 1.1;
    group.add(plinth);

    // Glowing gothic windows around visible front hemisphere (+Z side toward lake)
    for (let r = 0; r < windowRows; r++) {
      const wy = bodyH * (0.28 + (r / Math.max(1, windowRows)) * 0.58);
      for (let c = 0; c < windowCols; c++) {
        const ang = -Math.PI * 0.44 + (c / Math.max(1, windowCols - 1)) * Math.PI * 0.88 + phase * 0.05;
        const win = new THREE.Mesh(unitWinPlaneGeo, (r + c) % 2 === 0 ? winGlowMat : winAmberMat);
        const ww = Math.max(0.45, radius * 0.32);
        const wh = Math.max(1.1, radius * 0.72);
        win.scale.set(ww, wh, 1);
        win.position.set(
          Math.sin(ang) * (radius * 1.03),
          wy,
          Math.cos(ang) * (radius * 1.03)
        );
        win.rotation.y = ang;
        group.add(win);
      }
    }

    // Steep conical slate roof
    const roof = new THREE.Mesh(unitConeGeo, slateRoofMat);
    roof.scale.set(radius * 1.24, roofHeight, radius * 1.24);
    roof.position.y = bodyH + roofHeight * 0.5 - 0.1;
    group.add(roof);

    // Tiny glowing dormer windows on larger roofs
    if (hasDormers) {
      for (let d = 0; d < 3; d++) {
        const dAng = -0.68 + d * 0.68;
        const dormer = new THREE.Group();
        dormer.position.set(
          Math.sin(dAng) * (radius * 0.76),
          bodyH + roofHeight * 0.24,
          Math.cos(dAng) * (radius * 0.76)
        );
        dormer.rotation.y = dAng;
        const dBox = new THREE.Mesh(unitBoxGeo, darkStoneTrimMat);
        dBox.scale.set(0.65, 1.0, 0.8);
        dormer.add(dBox);
        const dWin = new THREE.Mesh(unitWinPlaneGeo, winGlowMat);
        dWin.scale.set(0.38, 0.64, 1);
        dWin.position.z = 0.42;
        dormer.add(dWin);
        const dCap = new THREE.Mesh(unitConeGeo, slateRoofMat);
        dCap.scale.set(0.55, 0.9, 0.55);
        dCap.position.y = 0.85;
        dormer.add(dCap);
        group.add(dormer);
      }
    }

    // Slender gold spire finial
    if (finial) {
      const tip = new THREE.Mesh(finialSpikeGeo, finialMat);
      tip.scale.set(0.85, Math.min(1.5, roofHeight * 0.14), 0.85);
      tip.position.y = bodyH + roofHeight + tip.scale.y * 0.6;
      group.add(tip);
    }

    castleRoot.add(group);
  }

  // Curtain walls & base fortress terrace anchored cleanly into cliff (y = -1.5..6.8)
  const terraceKeep = new THREE.Mesh(unitBoxGeo, castleStoneMat);
  terraceKeep.scale.set(34, 8.2, 16);
  terraceKeep.position.set(0, 2.6, -2.5);
  castleRoot.add(terraceKeep);

  addBattlements(castleRoot, 0, 6.7, 5.3, 32, 18, 'x');
  addBattlements(castleRoot, -16.8, 6.7, -2.5, 14, 8, 'z');
  addBattlements(castleRoot, 16.8, 6.7, -2.5, 14, 8, 'z');

  // Subtle glowing amber curtain-wall slit windows
  for (let wx = -14; wx <= 14; wx += 4.0) {
    if (wx > -13 && wx < -1) continue; // Great Hall sits right here
    const slit = new THREE.Mesh(unitWinPlaneGeo, winAmberMat);
    slit.scale.set(0.62, 1.5, 1);
    slit.position.set(wx, 4.4, 5.56);
    castleRoot.add(slit);
  }

  // Warm glowing inner courtyard floor tucked behind the battlements
  const courtyardGlow = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(18, 9)),
    trackMat(
      new THREE.MeshBasicMaterial({
        color: new THREE.Color('#ffae42'),
        transparent: true,
        opacity: 0.35,
      })
    )
  );
  courtyardGlow.rotation.x = -Math.PI * 0.5;
  courtyardGlow.position.set(4.5, 6.82, 1.5);
  castleRoot.add(courtyardGlow);

  // ---- Iconic Great Hall facing the Black Lake ----
  const greatHallGroup = new THREE.Group();
  greatHallGroup.name = 'GreatHall';
  greatHallGroup.position.set(-7.6, -1.0, 7.2); // world (-7.6, 19, -70.8)

  const ghBody = new THREE.Mesh(unitBoxGeo, castleStoneMat);
  ghBody.scale.set(15.2, 8.6, 7.2);
  ghBody.position.y = 4.3;
  greatHallGroup.add(ghBody);

  // Pitched gabled slate roof for the Great Hall
  const ghRoofShape = new THREE.Shape();
  ghRoofShape.moveTo(-4.15, 0);
  ghRoofShape.lineTo(0, 5.4);
  ghRoofShape.lineTo(4.15, 0);
  ghRoofShape.closePath();
  const ghRoofGeo = trackGeo(new THREE.ExtrudeGeometry(ghRoofShape, { depth: 16.0, bevelEnabled: false }));
  const ghRoof = new THREE.Mesh(ghRoofGeo, slateRoofMat);
  ghRoof.rotation.y = Math.PI * 0.5;
  ghRoof.position.set(-8.0, 8.45, 0);
  greatHallGroup.add(ghRoof);

  // Ornate ridge turret fleche atop the Great Hall roof
  const flecheBase = new THREE.Mesh(unitCylGeo, darkStoneTrimMat);
  flecheBase.scale.set(0.65, 2.8, 0.65);
  flecheBase.position.set(0, 14.3, 0);
  greatHallGroup.add(flecheBase);
  const flecheSpire = new THREE.Mesh(unitConeGeo, slateRoofMat);
  flecheSpire.scale.set(0.82, 4.4, 0.82);
  flecheSpire.position.set(0, 17.6, 0);
  greatHallGroup.add(flecheSpire);

  // 6 tall glowing pointed lancet windows + gothic stone buttresses facing +Z across the lake
  for (let i = 0; i < 6; i++) {
    const wx = -6.0 + i * 2.4;
    const win = new THREE.Mesh(unitWinPlaneGeo, i % 2 === 0 ? winGlowMat : winAmberMat);
    win.scale.set(1.52, 5.2, 1);
    win.position.set(wx, 4.7, 3.66);
    greatHallGroup.add(win);

    // Tall stone buttresses between bays
    const buttress = new THREE.Mesh(unitBoxGeo, darkStoneTrimMat);
    buttress.scale.set(0.58, 9.0, 1.05);
    buttress.position.set(wx - 1.2, 4.5, 3.72);
    greatHallGroup.add(buttress);
  }
  const lastButtress = new THREE.Mesh(unitBoxGeo, darkStoneTrimMat);
  lastButtress.scale.set(0.58, 9.0, 1.05);
  lastButtress.position.set(6.0 + 1.2, 4.5, 3.72);
  greatHallGroup.add(lastButtress);

  // Glowing circular rose window on the Great Hall's end gable
  const roseLeft = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.4, 3.4)), roseMat);
  roseLeft.position.set(-7.68, 6.4, 0);
  roseLeft.rotation.y = -Math.PI * 0.5;
  greatHallGroup.add(roseLeft);

  const roseRight = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.4, 3.4)), roseMat);
  roseRight.position.set(7.68, 6.4, 0);
  roseRight.rotation.y = Math.PI * 0.5;
  greatHallGroup.add(roseRight);

  castleRoot.add(greatHallGroup);

  // ---- Stone Viaduct / Bridge Arches connecting East Courtyard & Keep ----
  const viaductShape = new THREE.Shape();
  viaductShape.moveTo(0, -4.5);
  viaductShape.lineTo(0, 5.6);
  viaductShape.lineTo(13.2, 5.6);
  viaductShape.lineTo(13.2, -4.5);
  viaductShape.lineTo(11.6, -4.5);
  for (let a = 2; a >= 0; a--) {
    const cx = 2.4 + a * 4.2;
    viaductShape.lineTo(cx + 1.35, -4.5);
    viaductShape.lineTo(cx + 1.35, 1.4);
    viaductShape.quadraticCurveTo(cx, 3.7, cx - 1.35, 1.4);
    viaductShape.lineTo(cx - 1.35, -4.5);
  }
  viaductShape.closePath();

  const viaductGeo = trackGeo(new THREE.ExtrudeGeometry(viaductShape, { depth: 2.4, bevelEnabled: false }));
  const viaduct = new THREE.Mesh(viaductGeo, castleStoneMat);
  viaduct.name = 'CastleStoneViaduct';
  viaduct.position.set(3.2, 0.2, 6.4);
  castleRoot.add(viaduct);
  addBattlements(castleRoot, 9.8, 5.8, 8.6, 12.2, 7, 'x');

  // Tiny warm bridge torches along the viaduct
  const viaductLanternGeo = trackGeo(new THREE.SphereGeometry(0.18, 6, 6));
  const viaductLanternMat = trackMat(new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd074') }));
  for (const lx of [5.4, 9.8, 14.2]) {
    const vl = new THREE.Mesh(viaductLanternGeo, viaductLanternMat);
    vl.position.set(lx, 6.3, 8.95);
    castleRoot.add(vl);
  }

  // ---- Grand Central Spire Tower (reaches world y ≈ 58) ----
  const centralKeepBase = new THREE.Mesh(unitBoxGeo, castleStoneMat);
  centralKeepBase.scale.set(9.2, 16.5, 9.2);
  centralKeepBase.position.set(0, 7.2, 0);
  castleRoot.add(centralKeepBase);

  addTower({
    x: 0,
    z: 0,
    radius: 3.35,
    height: 29.2, // top of masonry at local 29.2 (world 49.2)
    roofHeight: 8.1, // roof tip at local 37.3 (world 57.3)
    octagonal: false,
    hasDormers: true,
    finial: true, // gold finial tip at world ≈ 58.6
    windowRows: 5,
    windowCols: 5,
    phase: 0.4,
  });

  // ---- 11 Flanking Gothic Turrets & Spires at varied heights/depths ----
  const turretSpecs = [
    // East tall astronomy spire
    { x: 7.4, z: 1.5, radius: 2.35, height: 24.8, roofHeight: 7.2, hasDormers: true, windowRows: 4, windowCols: 4 },
    // West tall bell/clock spire
    { x: -11.8, z: 1.8, radius: 2.4, height: 21.8, roofHeight: 6.5, hasDormers: true, windowRows: 4, windowCols: 4 },
    // Far West cliff watch turret
    { x: -19.2, z: -1.5, radius: 1.85, height: 15.2, roofHeight: 5.4, octagonal: true, windowRows: 3, windowCols: 3 },
    // East grand turret
    { x: 14.0, z: -1.0, radius: 2.1, height: 18.8, roofHeight: 6.2, hasDormers: true, windowRows: 4, windowCols: 3 },
    // Far East lookout turret
    { x: 19.6, z: -3.2, radius: 1.7, height: 13.4, roofHeight: 5.1, octagonal: true, windowRows: 2, windowCols: 3 },
    // North-West high background spire
    { x: -6.2, z: -5.2, radius: 2.25, height: 24.2, roofHeight: 6.8, hasDormers: false, windowRows: 4, windowCols: 3 },
    // North-East soaring background spire
    { x: 5.2, z: -6.0, radius: 2.2, height: 26.0, roofHeight: 7.0, hasDormers: false, windowRows: 4, windowCols: 3 },
    // Front-Left Great Hall corner mini-turret
    { x: -15.6, z: 9.8, radius: 1.35, height: 13.2, roofHeight: 4.8, windowRows: 2, windowCols: 3 },
    // Front-Right terrace bastion turret
    { x: 3.4, z: 7.8, radius: 1.5, height: 12.8, roofHeight: 4.9, windowRows: 2, windowCols: 3 },
    // East viaduct gate turret
    { x: 16.0, z: 7.2, radius: 1.75, height: 15.6, roofHeight: 5.4, octagonal: true, windowRows: 3, windowCols: 3 },
    // Rear shadow spire
    { x: -1.8, z: -7.5, radius: 1.9, height: 21.0, roofHeight: 6.2, windowRows: 3, windowCols: 3 },
  ];

  for (let i = 0; i < turretSpecs.length; i++) {
    addTower({ ...turretSpecs[i], phase: i * 0.7 });
  }

  // Soft golden atmospheric aura sprites floating behind the castle spires
  const auraConfigs = [
    [0, 34, -88, 66, 52, 0.34],
    [-11, 29, -86, 46, 38, 0.28],
    [10, 31, -86, 44, 36, 0.25],
    [-7.5, 24, -67, 26, 18, 0.16], // subtle soft glow hugging the Great Hall windows
  ];
  const castleAuraSprites = [];
  for (const [ax, ay, az, sx, sy, op] of auraConfigs) {
    const aMat = trackMat(
      new THREE.SpriteMaterial({
        map: warmAuraTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: op,
      })
    );
    const sp = new THREE.Sprite(aMat);
    sp.position.set(ax, ay, az);
    sp.scale.set(sx, sy, 1);
    castleGroup.add(sp);
    castleAuraSprites.push({ mat: aMat, baseOpacity: op });
  }

  // ==========================================================================
  // 7. Magical Floating Fireflies (~260 warm gold & soft pale cyan particles)
  // ==========================================================================
  const FIREFLY_COUNT = 260;
  const ffRng = createRng(20261223);
  const ffPos = new Float32Array(FIREFLY_COUNT * 3);
  const ffColor = new Float32Array(FIREFLY_COUNT * 3);
  const ffSize = new Float32Array(FIREFLY_COUNT);
  const ffPhase = new Float32Array(FIREFLY_COUNT);
  const ffDrift = new Float32Array(FIREFLY_COUNT * 3);

  const goldColors = [
    new THREE.Color('#ffd86e'),
    new THREE.Color('#ffe799'),
    new THREE.Color('#ffbd55'),
  ];
  const cyanColors = [
    new THREE.Color('#8ee8ff'),
    new THREE.Color('#b8f4ff'),
  ];

  for (let i = 0; i < FIREFLY_COUNT; i++) {
    let x;
    let y;
    let z;
    if (i < 185) {
      // Drifting over the lake & around the crossing boats (z ∈ [-35, 38])
      x = (ffRng() - 0.5) * 48;
      y = 0.7 + Math.pow(ffRng(), 1.35) * 7.8;
      z = -35 + ffRng() * 73;
    } else {
      // Rising softly along the cliff and around the boathouse mouth
      x = (ffRng() - 0.5) * 42;
      y = 1.6 + Math.pow(ffRng(), 0.9) * 24.0;
      z = -67 + ffRng() * 26;
    }

    ffPos[i * 3 + 0] = x;
    ffPos[i * 3 + 1] = y;
    ffPos[i * 3 + 2] = z;

    const useCyan = ffRng() > 0.66;
    const col = useCyan
      ? cyanColors[Math.floor(ffRng() * cyanColors.length)]
      : goldColors[Math.floor(ffRng() * goldColors.length)];
    ffColor[i * 3 + 0] = col.r;
    ffColor[i * 3 + 1] = col.g;
    ffColor[i * 3 + 2] = col.b;

    ffSize[i] = 2.6 + ffRng() * 3.8;
    ffPhase[i] = ffRng() * Math.PI * 2;
    ffDrift[i * 3 + 0] = 0.45 + ffRng() * 1.4; // amp X
    ffDrift[i * 3 + 1] = 0.35 + ffRng() * 0.95; // amp Y
    ffDrift[i * 3 + 2] = 0.4 + ffRng() * 1.3; // amp Z
  }

  const ffGeo = trackGeo(new THREE.BufferGeometry());
  ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
  ffGeo.setAttribute('aColor', new THREE.BufferAttribute(ffColor, 3));
  ffGeo.setAttribute('aSize', new THREE.BufferAttribute(ffSize, 1));
  ffGeo.setAttribute('aPhase', new THREE.BufferAttribute(ffPhase, 1));
  ffGeo.setAttribute('aDrift', new THREE.BufferAttribute(ffDrift, 3));

  const ffUniforms = {
    uTime: { value: 0 },
  };
  const ffMat = trackMat(
    new THREE.ShaderMaterial({
      name: 'MagicalFirefliesShader',
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: ffUniforms,
      vertexShader: /* glsl */ `
        attribute vec3 aColor;
        attribute float aSize;
        attribute float aPhase;
        attribute vec3 aDrift;

        uniform float uTime;

        varying vec3 vColor;
        varying float vPulse;

        void main() {
          vec3 p = position;
          float t = uTime * 0.45 + aPhase;
          p.x += sin(t * 0.83) * aDrift.x;
          p.y += sin(t * 1.12 + 1.3) * aDrift.y + mod(uTime * 0.14 + aPhase, 3.2) * 0.25;
          p.z += cos(t * 0.71 + 0.6) * aDrift.z;

          vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
          float pulse = 0.35 + 0.65 * pow(clamp(0.5 + 0.5 * sin(uTime * 1.9 + aPhase * 3.1), 0.0, 1.0), 1.8);
          vPulse = pulse;
          vColor = aColor;
          gl_PointSize = aSize * (0.75 + 0.55 * pulse) * (150.0 / max(12.0, -mvPos.z));
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec3 vColor;
        varying float vPulse;

        void main() {
          vec2 uv = gl_PointCoord - vec2(0.5);
          float d = length(uv);
          if (d > 0.5) discard;
          float core = exp(-d * d * 28.0);
          float glow = smoothstep(0.5, 0.0, d) * 0.52;
          gl_FragColor = vec4(vColor * (1.0 + core * 0.6), (core + glow) * vPulse);
        }
      `,
    })
  );
  const fireflies = new THREE.Points(ffGeo, ffMat);
  fireflies.name = 'LakeFireflies';
  atmosphereGroup.add(fireflies);

  // ==========================================================================
  // 8. Low-Lying Lake Mist Wisps (y = 0.6 .. 2.5)
  // ==========================================================================
  const mistRng = createRng(6249);
  const mistWisps = [];
  for (let i = 0; i < 28; i++) {
    const baseOpacity = 0.20 + mistRng() * 0.20;
    const mat = trackMat(
      new THREE.SpriteMaterial({
        map: mistTex,
        transparent: true,
        depthWrite: false,
        opacity: baseOpacity,
      })
    );
    const sp = new THREE.Sprite(mat);
    // Keep mist richer along the banks and near the distant cliff so boats stay crisp
    let mx;
    const mz = -56 + mistRng() * 98;
    if (i < 10) {
      mx = (i % 2 === 0 ? -1 : 1) * (12 + mistRng() * 20);
    } else if (i < 20) {
      mx = (mistRng() - 0.5) * 46;
    } else {
      mx = (mistRng() - 0.5) * 32;
    }
    const my = 0.75 + mistRng() * 1.65;
    const sx = 18 + mistRng() * 20;
    const sy = 3.2 + mistRng() * 3.0;
    sp.position.set(mx, my, mz);
    sp.scale.set(sx, sy, 1);
    atmosphereGroup.add(sp);
    mistWisps.push({
      sprite: sp,
      mat,
      baseX: mx,
      baseY: my,
      baseOpacity,
      speed: 0.14 + mistRng() * 0.22,
      phase: mistRng() * Math.PI * 2,
      ampX: 2.2 + mistRng() * 3.8,
    });
  }

  // ==========================================================================
  // 9. Night Lighting (attached inside root)
  // ==========================================================================
  const moonLight = new THREE.DirectionalLight(0xaac4ff, 1.35);
  moonLight.name = 'MoonRimLight';
  moonLight.position.set(-25, 45, -40);
  moonLight.target.position.set(0, 10, -25);
  lightsGroup.add(moonLight, moonLight.target);

  const hemiLight = new THREE.HemisphereLight(0x3a528a, 0x0a1020, 0.95);
  hemiLight.name = 'MidnightHemiLight';
  lightsGroup.add(hemiLight);

  const castlePointLight = new THREE.PointLight(0xffb454, 2.2, 65, 0.6);
  castlePointLight.name = 'CastleCliffAmberLight';
  castlePointLight.position.set(0, 28, -58);
  lightsGroup.add(castlePointLight);

  const boathousePointLight = new THREE.PointLight(0xff9238, 1.85, 24, 0.9);
  boathousePointLight.name = 'BoathouseTorchLight';
  boathousePointLight.position.set(0, 3.0, -53.8);
  lightsGroup.add(boathousePointLight);

  // Scratch scalars / helper (zero allocations in update())
  function copyLanternVec(target, input) {
    if (!input) return;
    const x = input.x;
    const y = input.y;
    const z = input.z;
    if (typeof x === 'number' && typeof y === 'number' && typeof z === 'number') {
      target.set(x, y, z);
    }
  }

  // ==========================================================================
  // update(t, dt, meta, lantern1Pos, lantern2Pos) — allocation-free
  // ==========================================================================
  function update(t = 0, _dt = 0, meta = null, lantern1Pos = null, lantern2Pos = null) {
    const time = typeof t === 'number' && Number.isFinite(t) ? t : 0;

    skyUniforms.uTime.value = time;
    starUniforms.uTime.value = time;
    waterUniforms.uTime.value = time;
    ffUniforms.uTime.value = time;

    copyLanternVec(waterUniforms.uLantern1Pos.value, lantern1Pos);
    copyLanternVec(waterUniforms.uLantern2Pos.value, lantern2Pos);

    const requestedGlow = meta && typeof meta.castleGlow === 'number' ? meta.castleGlow : 1.0;
    const castleBreath = 0.96 + 0.04 * Math.sin(time * 0.9) + 0.02 * Math.sin(time * 2.1);
    const glowVal = requestedGlow * castleBreath;

    waterUniforms.uCastleGlow.value = glowVal;
    skyUniforms.uCastleGlow.value = glowVal;
    castlePointLight.intensity = 2.2 * glowVal;

    for (let i = 0; i < castleAuraSprites.length; i++) {
      const a = castleAuraSprites[i];
      a.mat.opacity = a.baseOpacity * (0.94 + 0.06 * Math.sin(time * 0.75 + i * 1.4)) * requestedGlow;
    }

    // Flicker boathouse archway torches
    let flickerAvg = 0;
    for (let i = 0; i < torchSprites.length; i++) {
      const tr = torchSprites[i];
      const f =
        0.84 +
        0.10 * Math.sin(time * 7.8 + tr.phase) +
        0.06 * Math.sin(time * 13.7 + tr.phase * 1.9);
      tr.flame.scale.set(0.92 + f * 0.14, 0.85 + f * 0.30, 0.92 + f * 0.14);
      tr.glow.scale.set(4.1 + f * 1.0, 4.1 + f * 1.0, 1);
      tr.mat.opacity = 0.78 + f * 0.18;
      flickerAvg += f;
    }
    flickerAvg *= 0.5;
    boathousePointLight.intensity = 1.85 * flickerAvg;

    // Gentle drift & breathing opacity on low-lying mist wisps
    for (let i = 0; i < mistWisps.length; i++) {
      const m = mistWisps[i];
      m.sprite.position.x = m.baseX + Math.sin(time * m.speed + m.phase) * m.ampX;
      m.sprite.position.y = m.baseY + Math.cos(time * m.speed * 0.7 + m.phase) * 0.28;
      m.mat.opacity = m.baseOpacity * (0.82 + 0.18 * Math.sin(time * 0.45 + m.phase));
    }
  }

  // ==========================================================================
  // dispose() — release every owned geometry, material, and texture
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

    // Defensive sweep for any nested GPU resources inside root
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

    ownedGeometries.clear();
    ownedMaterials.clear();
    ownedTextures.clear();
    if (ownsToonMap) activeToonMap = null;
  }

  // Initialize state at t = 0
  update(0, 0, { castleGlow: 1.0 }, waterUniforms.uLantern1Pos.value, waterUniforms.uLantern2Pos.value);

  return {
    root,
    waterUniforms,
    update,
    dispose,
  };
}

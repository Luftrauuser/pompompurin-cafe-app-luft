// =========================================================================
// SMORS CAFE — Inner Palace Sunset Stroll Camera & Timeline (91.0 s / 1:31)
// ("Los Diarios de la Boticaria" — OP1 "Hana ni Natte")
// =========================================================================
// Deterministic six-act cinematic controller driven strictly by playback
// time `t` (`audio.currentTime`). Matches the shared world & choreography
// contract across the Inner Palace environment and cast rigs.
//
// World contract:
//   - Corridor: x in [-18, +18], z in [-5.6, -2.0], deck y = 0.14
//   - Vermilion columns: z = -2.1 and z = -5.5 at
//     x = [-13.5, -9.0, -4.5, 0.0, +4.5, +9.0, +13.5] (radius = 0.28)
//   - Corridor roof: x in [-19.7, +19.7], z in [-6.7, -0.9], y in [4.6, 6.8]
//   - Hollow Knight alcove: (-7.6, 0.14, -4.55) under lantern (-7.6, 2.75, -4.4)
//   - Lotus pond: x in [-10, +11], z in [-1.2, +9.5], water y = -0.18
//   - Keroppi (4.15, 0.08, 1.55) & Piplup (5.35, 0.08, 1.95)
//   - Stone lanterns: (-10.6, -0.6), (-10.6, 8.8), (11.6, 1.3), (11.6, 5.7)
//   - Arched bridge: centered at (9.2, 0, 3.5), x in [7.12, 11.27], z in [2.56, 4.44]
//   - Layered palace rooftops & pagodas: z = -14..-46, heights y = 9..29
//
// Exports:
//   - CINEMATIC_DURATION = 91.0
//   - getPalaceCharacterStates(rawT) -> {
//       pompompurin, badtzMaru, keroppi, piplup, cinnamoroll, hollowKnight
//     }
//   - createApothecaryTimeline() -> { evaluate(rawT), applyToCamera(rawT, camera) }

import * as THREE from 'three';

export const CINEMATIC_DURATION = 91.0;

// 6-Act OP1 timeline boundaries (seconds)
const ACT1_END = 15.0;       // Intro elegante (fixed symmetrical corridor)
const ACT2_WALK_END = 27.0;  // End of lateral Pompompurin/Badtz-Maru stroll
const ACT2_END = 35.0;       // Verso / paseo (ends after lotus pond reveal)
const ACT3_ALCOVE_END = 43.0;// End of Hollow Knight moody alcove reveal
const ACT3_END = 50.0;       // Pre-coro / misterio y subida (Cinnamoroll soar)
const ACT4_END = 72.0;       // Estribillo / clímax visual (rooftop orbit)
const ACT5_END = 83.0;       // Transición (panoramic crane sweep)

// Pompompurin choreography sub-segments
const PURIN_WAIT_END = 15.0;
const PURIN_WALK1_END = 19.5;
const PURIN_INSPECT_END = 24.5;
const PURIN_WALK2_END = 27.0;
const PURIN_FINAL_END = 47.0;

// 0.22 s total blink duration across genuine hard cuts (0.11 s each side)
const BLINK_HALF_WIDTH = 0.11;

const SUBTITLE_CUES = [
  [0.8, 7.6, 'Al caer la tarde, el largo corredor bermellón despierta bajo los faroles.'],
  [7.8, 14.6, 'Uno a uno se encienden los destellos cálidos mientras los pétalos cruzan el silencio.'],
  [15.2, 20.0, 'Pompompurin recorre la galería con paso tranquilo y mirada curiosa.'],
  [20.0, 24.6, 'Se detiene un instante ante las peonías, guardando su aroma de atardecer.'],
  [24.8, 28.8, 'Tras él, Badtz-Maru lo escolta en silencio con gesto serio e imperturbable.'],
  [29.0, 34.6, 'Junto al estanque de nenúfares, Keroppi y Piplup contemplan la luz dorada.'],
  [35.4, 42.6, 'Bajo el farol carmesí, el Caballerito vela en la penumbra un antiguo misterio.'],
  [43.2, 49.6, 'La brisa se eleva y Cinnamoroll remonta el vuelo hacia el cielo encendido.'],
  [50.2, 57.5, 'Los pétalos danzan en el aire como una promesa sobre el jardín iluminado.'],
  [57.7, 64.8, 'Entre tejados curvos y pagodas, cada rincón del palacio brilla en oro y carmesí.'],
  [65.0, 71.6, 'Como una flor que se abre al viento, la tarde se convierte en melodía.'],
  [72.4, 82.5, 'Sobre el Palacio Interior, el crepúsculo abraza la historia que está por comenzar.'],
];

// Static character anchors
const KEROPPI_STATE = { x: 4.15, y: 0.08, z: 1.55, rotY: -0.35, mode: 'idle' };
const PIPLUP_STATE = { x: 5.35, y: 0.08, z: 1.95, rotY: -0.75, mode: 'idle' };
const HOLLOW_KNIGHT_STATE = { x: -7.6, y: 0.14, z: -4.55, rotY: 0.12, mode: 'idle' };

// Precomputed Cinnamoroll anchor at t = 43.0 s (seamless transition into soar)
const CINNA_43_X = -1.2 + Math.sin(43.0 * 0.55) * 1.4;
const CINNA_43_Y = 3.2 + Math.sin(43.0 * 1.4) * 0.35;
const CINNA_43_Z = -0.6 + Math.cos(43.0 * 0.55) * 1.1;

function clamp(value, min, max) {
  return value < min ? min : value > max ? max : value;
}

function clamp01(value) {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(edge0, edge1, x) {
  const span = edge1 - edge0;
  const u = clamp01(span > 0 ? (x - edge0) / span : x >= edge1 ? 1 : 0);
  return u * u * (3 - 2 * u);
}

function easeInOutSine(t) {
  return -(Math.cos(Math.PI * clamp01(t)) - 1) * 0.5;
}

function easeInOutCubic(t) {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function sanitizeTime(rawT) {
  if (typeof rawT !== 'number' || !Number.isFinite(rawT)) return 0;
  return clamp(rawT, 0, CINEMATIC_DURATION);
}

function blinkEnvelope(t, cutTime, halfWidth = BLINK_HALF_WIDTH, peak = 0.86) {
  const dist = Math.abs(t - cutTime);
  if (dist >= halfWidth) return 0;
  const norm = 1 - dist / halfWidth;
  return peak * smoothstep(0, 1, norm);
}

function getSubtitle(t) {
  if (t >= ACT5_END) return '';
  for (let i = 0; i < SUBTITLE_CUES.length; i++) {
    const cue = SUBTITLE_CUES[i];
    if (t >= cue[0] && t < cue[1]) return cue[2];
  }
  return '';
}

// =========================================================================
// Shared World & Choreography Contract
// =========================================================================

// Pompompurin Z value at the exact end of the first walk segment (t = 19.5)
const PURIN_WALK1_END_Z = -3.2 + Math.sin(PURIN_WALK1_END * 0.5) * 0.14;

function evalPompompurin(t) {
  if (t < PURIN_WAIT_END) {
    return { x: -9.5, y: 0.14, z: -3.2, rotY: Math.PI * 0.5, mode: 'idle' };
  }
  if (t < PURIN_WALK1_END) {
    const u = (t - PURIN_WAIT_END) / (PURIN_WALK1_END - PURIN_WAIT_END);
    const swayBlend = smoothstep(PURIN_WAIT_END, PURIN_WAIT_END + 0.6, t);
    return {
      x: lerp(-9.5, -5.2, u),
      y: 0.14,
      z: -3.2 + Math.sin(t * 0.5) * 0.14 * swayBlend,
      rotY: Math.PI * 0.5,
      mode: 'walk',
    };
  }
  if (t < PURIN_INSPECT_END) {
    const turnIn = smoothstep(PURIN_WALK1_END, PURIN_WALK1_END + 0.7, t);
    return {
      x: -5.2,
      y: 0.14,
      z: lerp(PURIN_WALK1_END_Z, -2.75, turnIn),
      rotY: lerp(Math.PI * 0.5, Math.PI * 0.18, turnIn),
      mode: 'inspect',
    };
  }
  if (t < PURIN_WALK2_END) {
    const u = (t - PURIN_INSPECT_END) / (PURIN_WALK2_END - PURIN_INSPECT_END);
    const turnOut = smoothstep(PURIN_INSPECT_END, PURIN_INSPECT_END + 0.7, t);
    return {
      x: lerp(-5.2, -3.0, u),
      y: 0.14,
      z: lerp(-2.75, -3.2, u),
      rotY: lerp(Math.PI * 0.18, Math.PI * 0.5, turnOut),
      mode: 'walk',
    };
  }
  return {
    x: lerp(-3.0, 2.8, clamp01((t - PURIN_WALK2_END) / (PURIN_FINAL_END - PURIN_WALK2_END))),
    y: 0.14,
    z: -3.2,
    rotY: Math.PI * 0.5,
    mode: t < PURIN_FINAL_END ? 'walk' : 'idle',
  };
}

function cinnamorollX(t) {
  if (t < ACT3_ALCOVE_END) {
    return -1.2 + Math.sin(t * 0.55) * 1.4;
  }
  if (t < ACT3_END) {
    const u = (t - ACT3_ALCOVE_END) / (ACT3_END - ACT3_ALCOVE_END);
    return lerp(CINNA_43_X, 1.5, u);
  }
  return 1.5 + Math.sin((t - ACT3_END) * 0.4) * 3.5;
}

function cinnamorollY(t) {
  if (t < ACT3_ALCOVE_END) {
    return 3.2 + Math.sin(t * 1.4) * 0.35;
  }
  if (t < ACT3_END) {
    const u = (t - ACT3_ALCOVE_END) / (ACT3_END - ACT3_ALCOVE_END);
    return lerp(CINNA_43_Y, 9.5, easeInOutCubic(u));
  }
  return 9.5 + Math.sin((t - ACT3_END) * 0.8) * 1.0;
}

function cinnamorollZ(t) {
  if (t < ACT3_ALCOVE_END) {
    return -0.6 + Math.cos(t * 0.55) * 1.1;
  }
  if (t < ACT3_END) {
    const u = (t - ACT3_ALCOVE_END) / (ACT3_END - ACT3_ALCOVE_END);
    return lerp(CINNA_43_Z, 4.5, u);
  }
  return 4.5 - smoothstep(ACT3_END, ACT4_END, t) * 12.0;
}

export function getPalaceCharacterStates(rawT) {
  const t = sanitizeTime(rawT);
  const pompompurin = evalPompompurin(t);

  const cx = cinnamorollX(t);
  const cy = cinnamorollY(t);
  const cz = cinnamorollZ(t);
  const nt = t + 0.05;
  const cnx = cinnamorollX(nt);
  const cnz = cinnamorollZ(nt);
  const dx = cnx - cx;
  const dz = cnz - cz;
  const cinnaRotY = dx * dx + dz * dz > 1e-8 ? Math.atan2(dx, dz) : 0;

  return {
    pompompurin,
    badtzMaru: {
      x: pompompurin.x - 2.35,
      y: 0.14,
      z: -3.65,
      rotY: Math.PI * 0.5,
      mode: pompompurin.mode === 'walk' ? 'walk' : 'idle',
    },
    keroppi: {
      x: KEROPPI_STATE.x,
      y: KEROPPI_STATE.y,
      z: KEROPPI_STATE.z,
      rotY: KEROPPI_STATE.rotY,
      mode: KEROPPI_STATE.mode,
    },
    piplup: {
      x: PIPLUP_STATE.x,
      y: PIPLUP_STATE.y,
      z: PIPLUP_STATE.z,
      rotY: PIPLUP_STATE.rotY,
      mode: PIPLUP_STATE.mode,
    },
    cinnamoroll: {
      x: cx,
      y: cy,
      z: cz,
      rotY: cinnaRotY,
      mode: 'float',
    },
    hollowKnight: {
      x: HOLLOW_KNIGHT_STATE.x,
      y: HOLLOW_KNIGHT_STATE.y,
      z: HOLLOW_KNIGHT_STATE.z,
      rotY: HOLLOW_KNIGHT_STATE.rotY,
      mode: HOLLOW_KNIGHT_STATE.mode,
    },
  };
}

// =========================================================================
// Cinematic Timeline Controller
// =========================================================================

export function createApothecaryTimeline() {
  // Reusable scratch vectors (zero per-frame Vector3 allocations).
  const outPos = new THREE.Vector3();
  const outTarget = new THREE.Vector3();

  // Act 2b (27.0 – 35.0s): Smooth courtyard sweep across the lotus pond
  // from the end of Pompompurin's stroll to reveal Keroppi & Piplup.
  // Starts seamlessly at (-4.05, 1.85, 9.85) matching Act 2a at t = 27.0 and
  // arrives smoothly to hold both friends centered for 31.5–35.0s.
  const pondSweepPosCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-4.05, 1.85, 9.85),
      new THREE.Vector3(0.4, 2.02, 10.6),
      new THREE.Vector3(2.85, 1.78, 10.1),
      new THREE.Vector3(3.45, 1.62, 9.55),
    ],
    false,
    'centripetal',
  );
  const pondSweepTargetCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-4.15, 0.94, -3.35),
      new THREE.Vector3(2.8, 0.72, 0.95),
      new THREE.Vector3(4.65, 0.76, 1.72),
      new THREE.Vector3(4.75, 0.78, 1.75),
    ],
    false,
    'centripetal',
  );

  // Act 4 (50.0 – 72.0s): Grand chorus flyover gliding out over the glowing
  // lotus garden and circling smoothly around the curved palace rooftops and
  // pagodas. Stays strictly clear of the corridor roof (y <= 6.8), mid-ground
  // halls (z <= -14, y <= 13), and distant pagodas (z <= -30, y <= 29).
  const chorusPosCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(4.8, 10.6, 12.6),
      new THREE.Vector3(16.8, 13.8, 10.5),
      new THREE.Vector3(23.5, 20.5, -6.5),
      new THREE.Vector3(11.5, 24.5, 16.5),
      new THREE.Vector3(-10.5, 22.0, 17.5),
      new THREE.Vector3(-20.0, 18.8, 16.5),
    ],
    false,
    'centripetal',
  );
  const chorusTargetCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(1.5, 9.5, 4.5),
      new THREE.Vector3(2.0, 8.2, -9.0),
      new THREE.Vector3(-2.0, 9.8, -22.0),
      new THREE.Vector3(0.0, 9.5, -16.0),
      new THREE.Vector3(0.0, 10.2, -17.5),
      new THREE.Vector3(-2.0, 10.8, -19.0),
    ],
    false,
    'centripetal',
  );

  // Act 5 (72.0 – 83.0s): Serene panoramic crane pan across the entire Inner
  // Palace complex under the crimson-gold sunset sky.
  const transitionPosCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-20.0, 18.8, 16.5),
      new THREE.Vector3(-8.5, 18.0, 22.5),
      new THREE.Vector3(4.0, 17.2, 24.8),
      new THREE.Vector3(0.0, 16.6, 25.4),
    ],
    false,
    'centripetal',
  );
  const transitionTargetCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-2.0, 10.8, -19.0),
      new THREE.Vector3(-1.0, 12.2, -22.5),
      new THREE.Vector3(1.5, 14.0, -24.5),
      new THREE.Vector3(0.0, 16.0, -26.5),
    ],
    false,
    'centripetal',
  );

  // Precomputed Cinnamoroll soar camera start (t = 43.0) & end (t = 50.0)
  // matches chorusPosCurve[0] and chorusTargetCurve[0] seamlessly.
  const soarStartPosX = CINNA_43_X + 2.8;
  const soarStartPosY = CINNA_43_Y - 1.1;
  const soarStartPosZ = CINNA_43_Z + 8.6;

  function sampleCamera(t, pos, target) {
    // -----------------------------------------------------------------------
    // Act 1 (0.0 – 15.0s): Intro elegante — fixed symmetrical 1-pt corridor
    // -----------------------------------------------------------------------
    if (t < ACT1_END) {
      const u = clamp01(t / ACT1_END);
      const breathX = Math.sin(t * 0.42) * 0.025;
      const breathY = Math.sin(t * 0.58) * 0.03;
      const breathZ = Math.cos(t * 0.36) * 0.02;
      pos.set(-15.2 + breathX, 1.85 + breathY, -3.55 + breathZ);
      target.set(6.0, 1.75 + Math.sin(t * 0.35) * 0.02, -3.55 + breathZ * 0.5);
      return lerp(44.0, 42.0, easeInOutSine(u));
    }

    // -----------------------------------------------------------------------
    // Act 2 (15.0 – 35.0s): Verso / paseo
    // -----------------------------------------------------------------------
    if (t < ACT2_END) {
      // 15.0 – 27.0s: Lateral courtyard travelling following Pompompurin &
      // Badtz-Maru (z_cam = 9.85, well clear of z = -2.1 columns and above
      // the stone lantern at (-10.6, 8.8)). Keeps BOTH unclipped on 9:19.5.
      if (t < ACT2_WALK_END) {
        const purin = evalPompompurin(t);
        const inspectBlend =
          smoothstep(PURIN_WALK1_END - 0.5, PURIN_WALK1_END + 0.6, t) *
          (1.0 - smoothstep(PURIN_INSPECT_END - 0.6, PURIN_INSPECT_END + 0.5, t));
        const camX = purin.x - 1.05;
        const camY = lerp(1.85, 1.72, inspectBlend);
        const camZ = lerp(9.85, 9.15, inspectBlend);
        pos.set(camX, camY, camZ);
        target.set(purin.x - 1.15, lerp(0.94, 0.88, inspectBlend), lerp(-3.35, -3.18, inspectBlend));
        return lerp(44.0, 42.0, inspectBlend);
      }

      // 27.0 – 35.0s: Smooth CatmullRomCurve3 sweep to lotus pond, Keroppi & Piplup.
      // Arrives cleanly on (4.75, 0.78, 1.75) by ~31.4s and drifts gently so both
      // friends stay unclipped on 9:19.5 portrait for the second half of the shot.
      const uLin = clamp01((t - ACT2_WALK_END) / (ACT2_END - ACT2_WALK_END));
      const uPos = easeInOutSine(smoothstep(0.0, 0.82, uLin));
      const uTgt = easeInOutSine(smoothstep(0.0, 0.62, uLin));
      pondSweepPosCurve.getPointAt(uPos, pos);
      pos.x += Math.sin(uLin * Math.PI) * 0.12;
      pondSweepTargetCurve.getPointAt(uTgt, target);
      return lerp(44.0, 42.0, uPos);
    }

    // -----------------------------------------------------------------------
    // Act 3 (35.0 – 50.0s): Pre-coro / misterio y subida
    // -----------------------------------------------------------------------
    if (t < ACT3_END) {
      // 35.0 – 43.0s: Shadowed travelling revealing Hollow Knight under red lantern.
      // Sightline passes squarely through the x ∈ (-9.0, -4.5) column bay.
      if (t < ACT3_ALCOVE_END) {
        const uLin = clamp01((t - ACT2_END) / (ACT3_ALCOVE_END - ACT2_END));
        const u = 0.22 * uLin + 0.78 * easeInOutSine(uLin);
        pos.set(
          lerp(-6.15, -6.95, u),
          lerp(1.48, 1.32, u),
          lerp(0.65, -0.45, u),
        );
        target.set(HOLLOW_KNIGHT_STATE.x, lerp(1.32, 1.28, u), HOLLOW_KNIGHT_STATE.z);
        return lerp(41.0, 39.0, u);
      }

      // 43.0 – 50.0s: Swirling petal gust as camera rises tracking Cinnamoroll
      // soaring out between the columns upward into the open sunset sky.
      const u = clamp01((t - ACT3_ALCOVE_END) / (ACT3_END - ACT3_ALCOVE_END));
      const ease = easeInOutCubic(u);
      const cx = cinnamorollX(t);
      const cy = cinnamorollY(t);
      const cz = cinnamorollZ(t);
      // Smooth offset from initial courtyard pullback to chorus handoff (4.8, 10.6, 12.6)
      pos.set(
        lerp(soarStartPosX, 4.8, ease) + Math.sin(u * Math.PI) * 1.15,
        lerp(soarStartPosY, 10.6, ease) - Math.sin(u * Math.PI) * 0.65,
        lerp(soarStartPosZ, 12.6, ease),
      );
      target.set(cx, cy + lerp(0.15, 0.0, u), cz);
      return lerp(42.0, 44.0, easeInOutSine(u));
    }

    // -----------------------------------------------------------------------
    // Act 4 (50.0 – 72.0s): Estribillo / clímax visual — rooftop orbit
    // -----------------------------------------------------------------------
    if (t < ACT4_END) {
      const uLin = clamp01((t - ACT3_END) / (ACT4_END - ACT3_END));
      const u = 0.25 * uLin + 0.75 * easeInOutSine(uLin);
      chorusPosCurve.getPointAt(u, pos);
      chorusTargetCurve.getPointAt(u, target);
      return lerp(44.0, 46.5, Math.sin(u * Math.PI));
    }

    // -----------------------------------------------------------------------
    // Act 5 (72.0 – 83.0s): Transición — wide panoramic crane pan
    // -----------------------------------------------------------------------
    if (t < ACT5_END) {
      const uLin = clamp01((t - ACT4_END) / (ACT5_END - ACT4_END));
      const u = 0.22 * uLin + 0.78 * easeInOutSine(uLin);
      transitionPosCurve.getPointAt(u, pos);
      transitionTargetCurve.getPointAt(u, target);
      return lerp(44.0, 46.0, u);
    }

    // -----------------------------------------------------------------------
    // Act 6 (83.0 – 91.0s): Outro / título — steady sunset sky above roofs
    // -----------------------------------------------------------------------
    const u = easeInOutSine(clamp01((t - ACT5_END) / (CINEMATIC_DURATION - ACT5_END)));
    pos.set(0.0, lerp(16.6, 17.4, u), lerp(25.4, 27.0, u));
    target.set(0.0, lerp(16.0, 21.8, u), lerp(-26.5, -36.0, u));
    return lerp(46.0, 48.0, u);
  }

  function evaluate(rawT) {
    const t = sanitizeTime(rawT);
    const act =
      t < ACT1_END ? 1 :
      t < ACT2_END ? 2 :
      t < ACT3_END ? 3 :
      t < ACT4_END ? 4 :
      t < ACT5_END ? 5 : 6;

    const openFade = 1.0 - smoothstep(0.0, 1.2, t);
    const endFade = smoothstep(89.4, CINEMATIC_DURATION, t);
    const cutFade = Math.max(
      blinkEnvelope(t, ACT1_END, BLINK_HALF_WIDTH, 0.86),
      blinkEnvelope(t, ACT2_END, BLINK_HALF_WIDTH, 0.86),
      blinkEnvelope(t, ACT3_ALCOVE_END, BLINK_HALF_WIDTH, 0.86),
    );
    const fadeBlack = clamp01(Math.max(openFade, endFade, cutFade));

    const titleOpacity = smoothstep(84.2, 85.6, t) * (1.0 - smoothstep(88.8, 89.8, t));
    const audioVolume = 1.0 - smoothstep(87.5, CINEMATIC_DURATION, t);

    // Act 1 sequential lantern ignition: 0.15 -> 1.0
    const lanternPower = lerp(0.15, 1.0, smoothstep(0.6, 14.2, t));

    // Act 3 sunset deepens: 0.0 -> 1.0
    const sunsetDepth = smoothstep(ACT2_END, ACT3_END, t);

    // Swirling wind gust climbing into the Cinnamoroll soar & chorus climax
    const windRise = smoothstep(ACT3_ALCOVE_END - 1.0, ACT3_END, t);
    const windSettle = smoothstep(ACT4_END, ACT5_END, t);
    const windStrength = lerp(0.62, 2.2, windRise) - windSettle * 1.48;

    // Petal rain intensity swells smoothly up to 1.6 across the chorus climax
    const petalChorus = smoothstep(ACT3_ALCOVE_END, ACT3_END + 3.0, t);
    const petalSettle = smoothstep(ACT4_END, ACT5_END + 3.0, t);
    const petalBase = lerp(0.72, 0.92, smoothstep(0.0, ACT2_END, t));
    const petalIntensity = lerp(petalBase, 1.6, petalChorus) - petalSettle * 0.72;

    // Golden sparkles during the soaring rooftop chorus (50–72s)
    const chorusSparkle =
      smoothstep(ACT3_END - 2.0, ACT3_END + 2.5, t) *
      (1.0 - smoothstep(ACT4_END - 2.0, ACT4_END + 5.0, t));

    return {
      act,
      fadeBlack,
      titleOpacity,
      audioVolume,
      lanternPower,
      sunsetDepth,
      windStrength,
      petalIntensity,
      chorusSparkle,
      chapterLabel: '',
      subtitle: getSubtitle(t),
      progress01: clamp01(t / CINEMATIC_DURATION),
    };
  }

  function applyToCamera(rawT, camera) {
    if (!camera) return;
    const t = sanitizeTime(rawT);
    const fov = sampleCamera(t, outPos, outTarget);

    if (Math.abs(camera.fov - fov) > 0.02) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    camera.position.copy(outPos);
    camera.lookAt(outTarget);
  }

  return { evaluate, applyToCamera };
}

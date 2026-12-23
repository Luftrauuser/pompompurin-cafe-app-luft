// =========================================================================
// SMORS CAFE — Inner Palace Sunset Stroll Camera & Timeline (52.0 s)
// ("Los Diarios de la Boticaria")
// =========================================================================
// Deterministic four-act cinematic controller driven strictly by playback
// time `t` (`audio.currentTime`). Matches the shared world & choreography
// contract across Swarms 1, 2, 3, and 4.
//
// World contract:
//   - Corridor: x in [-18, +18], z in [-5.6, -2.0], deck y = 0.14
//   - Vermilion columns: z = -2.1 and z = -5.5 at
//     x = [-13.5, -9.0, -4.5, 0.0, +4.5, +9.0, +13.5] (radius = 0.28)
//
// Exports:
//   - CINEMATIC_DURATION = 52.0
//   - getPalaceCharacterStates(rawT) -> {
//       pompompurin, badtzMaru, keroppi, piplup, cinnamoroll, hollowKnight
//     }
//   - createApothecaryTimeline() -> { evaluate(rawT), applyToCamera(rawT, camera) }

import * as THREE from 'three';

export const CINEMATIC_DURATION = 52.0;

// Act & vignette cut boundaries (seconds)
const ACT1_END = 14.0;
const ACT2_END = 26.0;
const VIGNETTE_B_START = 30.5;
const VIGNETTE_C_START = 35.0;
const ACT3_END = 39.0;

// 0.22 s total blink duration across scene cuts (0.11 s each side)
const BLINK_HALF_WIDTH = 0.11;

const SUBTITLE_CUES = [
  [0.6, 7.0, 'Al caer la tarde, el Palacio Interior se tiñe de laca roja y aroma a flores.'],
  [7.0, 13.8, 'Una lluvia de pétalos recorre las columnas mientras se encienden los faroles.'],
  [14.2, 20.0, 'Pompompurin camina con curiosidad entre hierbas y peonías en flor.'],
  [20.0, 25.8, 'Tras sus pasos, Badtz-Maru vigila el paseo con gesto serio e imperturbable.'],
  [26.2, 30.3, 'Junto al estanque de nenúfares, Keroppi y Piplup contemplan el reflejo dorado.'],
  [30.7, 34.8, 'En lo alto, Cinnamoroll danza flotando entre una brisa de pétalos rosados.'],
  [35.2, 38.8, 'Bajo la penumbra de un farol, el Caballerito guarda un silencio antiguo.'],
  [39.2, 44.8, 'Sobre los tejados curvos, el atardecer abre paso a una nueva historia.'],
];

// Static character anchors
const KEROPPI_STATE = { x: 4.15, y: 0.08, z: 1.55, rotY: -0.35, mode: 'idle' };
const PIPLUP_STATE = { x: 5.35, y: 0.08, z: 1.95, rotY: -0.75, mode: 'idle' };
const HOLLOW_KNIGHT_STATE = { x: -7.6, y: 0.14, z: -4.55, rotY: 0.12, mode: 'idle' };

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
  if (t >= 44.8) return '';
  for (let i = 0; i < SUBTITLE_CUES.length; i++) {
    const cue = SUBTITLE_CUES[i];
    if (t >= cue[0] && t < cue[1]) return cue[2];
  }
  return '';
}

// =========================================================================
// Shared World & Choreography Contract
// =========================================================================

function pompompurinX(t) {
  return lerp(-9.5, 2.8, clamp01(t / ACT2_END));
}

function pompompurinZ(t) {
  return -3.2 + Math.sin(t * 0.45) * 0.18;
}

function cinnamorollX(t) {
  return -1.2 + Math.sin(t * 0.55) * 1.4;
}

function cinnamorollY(t) {
  return 3.55 + Math.sin(t * 1.4) * 0.42;
}

function cinnamorollZ(t) {
  return -0.6 + Math.cos(t * 0.55) * 1.1;
}

export function getPalaceCharacterStates(rawT) {
  const t = sanitizeTime(rawT);
  const walkMode = t < ACT2_END ? 'walk' : 'idle';

  const px = pompompurinX(t);
  const pz = pompompurinZ(t);
  const purinRotY = Math.PI * 0.5 + Math.sin(t * 0.9) * 0.14;

  // Unclamped look-ahead at t + 0.05 keeps Cinnamoroll's heading smooth near t = 52.0
  const cx = cinnamorollX(t);
  const cy = cinnamorollY(t);
  const cz = cinnamorollZ(t);
  const nt = t + 0.05;
  const cnx = cinnamorollX(nt);
  const cnz = cinnamorollZ(nt);
  const cinnaRotY = Math.atan2(cnx - cx, cnz - cz);

  return {
    pompompurin: {
      x: px,
      y: 0.14,
      z: pz,
      rotY: purinRotY,
      mode: walkMode,
    },
    badtzMaru: {
      x: px - 2.35,
      y: 0.14,
      z: -3.65,
      rotY: Math.PI * 0.5,
      mode: walkMode,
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

  // Act 1 (0.0 – 14.0s): Smooth lateral glide along the front courtyard side
  // of the vermilion colonnade. All z values stay strictly in [0.55, 1.85],
  // clear of the z = -2.1 front columns.
  const act1PosCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-11.5, 1.9, 1.15),
      new THREE.Vector3(-8.2, 1.84, 1.65),
      new THREE.Vector3(-4.8, 1.76, 1.35),
      new THREE.Vector3(-1.8, 1.7, 0.95),
    ],
    false,
    'centripetal',
  );

  // Act 4 (39.0 – 52.0s): Grand sunset crane lift gliding outward & upward
  // over the lotus pond across the layered curved palace rooftops.
  const act4PosCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(1.0, 2.8, 5.0),
      new THREE.Vector3(2.5, 9.5, 16.5),
      new THREE.Vector3(0.0, 16.8, 26.0),
    ],
    false,
    'centripetal',
  );

  function sampleCamera(t, pos, target) {
    // -----------------------------------------------------------------------
    // Act 1 (0.0 – 14.0s): Lateral travelling along vermilion columns
    // -----------------------------------------------------------------------
    if (t < ACT1_END) {
      const uLin = clamp01(t / ACT1_END);
      const u = 0.25 * uLin + 0.75 * easeInOutSine(uLin);
      act1PosCurve.getPointAt(u, pos);

      const lookBlend = easeInOutSine(uLin);
      const px = pompompurinX(t);
      target.set(
        lerp(-8.5, px, lookBlend),
        lerp(1.5, 1.35, lookBlend),
        lerp(-3.5, -3.3, lookBlend),
      );
      return lerp(44.0, 42.0, lookBlend);
    }

    // -----------------------------------------------------------------------
    // Act 2 (14.0 – 26.0s): Pompompurin & Badtz-Maru stroll tracking shot
    // -----------------------------------------------------------------------
    // Pulled back into the front courtyard (z_cam ≈ 5.8–6.2, well clear of
    // z = -2.1 columns) with a +2.4m leading offset so BOTH Pompompurin and
    // Badtz-Maru stay unclipped on 9:19.5 portrait mobile and balanced on 16:9.
    if (t < ACT2_END) {
      const px = pompompurinX(t);
      const pz = pompompurinZ(t);
      pos.set(px + 2.4, 1.56, pz + 9.2);
      target.set(px - 1.1, 1.0, pz - 0.18);
      return 42.0;
    }

    // -----------------------------------------------------------------------
    // Act 3 (26.0 – 39.0s): Three centered palace vignettes
    // -----------------------------------------------------------------------
    if (t < ACT3_END) {
      // 26.0 – 30.5s: Keroppi & Piplup by the lotus pond.
      // Slight angled pullback keeps both characters comfortably inside
      // portrait 9:19.5 margins while preserving courtyard depth.
      if (t < VIGNETTE_B_START) {
        const uLin = clamp01((t - ACT2_END) / (VIGNETTE_B_START - ACT2_END));
        const u = 0.28 * uLin + 0.72 * easeInOutSine(uLin);
        pos.set(
          lerp(-0.2, 0.6, u),
          lerp(1.65, 1.45, u),
          lerp(6.4, 5.9, u),
        );
        target.set(4.75, 0.78, 1.75);
        return 42.0;
      }

      // 30.5 – 35.0s: Cinnamoroll floating among petals.
      // 1.18x horizontal pullback keeps full ear-span unclipped on 9:19.5 mobile.
      if (t < VIGNETTE_C_START) {
        const uLin = clamp01((t - VIGNETTE_B_START) / (VIGNETTE_C_START - VIGNETTE_B_START));
        const u = 0.28 * uLin + 0.72 * easeInOutSine(uLin);
        const cx = cinnamorollX(t);
        const cy = cinnamorollY(t);
        const cz = cinnamorollZ(t);
        pos.set(
          cx + lerp(3.4, 2.2, u) * 1.18,
          cy + lerp(0.4, 0.7, u),
          cz + lerp(4.6, 4.9, u) * 1.18,
        );
        target.set(cx, cy, cz);
        return 40.0;
      }

      // 35.0 – 39.0s: Hollow Knight in penumbra beneath the lantern.
      // Sightline passes squarely through the x ∈ (-9.0, -4.5) column bay.
      const uLin = clamp01((t - VIGNETTE_C_START) / (ACT3_END - VIGNETTE_C_START));
      const u = 0.25 * uLin + 0.75 * easeInOutSine(uLin);
      pos.set(
        lerp(-6.4, -6.8, u),
        lerp(1.38, 1.28, u),
        lerp(-0.6, -1.1, u),
      );
      target.set(HOLLOW_KNIGHT_STATE.x, 1.15, HOLLOW_KNIGHT_STATE.z);
      return 38.0;
    }

    // -----------------------------------------------------------------------
    // Act 4 (39.0 – 52.0s): Grand open sunset rooftops panorama
    // -----------------------------------------------------------------------
    const uLin = clamp01((t - ACT3_END) / (CINEMATIC_DURATION - ACT3_END));
    const u = 0.28 * uLin + 0.72 * easeInOutSine(uLin);
    act4PosCurve.getPointAt(u, pos);
    target.set(0.0, 15.5, -26.0);
    return lerp(44.0, 48.0, easeInOutSine(uLin));
  }

  function evaluate(rawT) {
    const t = sanitizeTime(rawT);
    const act = t < ACT1_END ? 1 : t < ACT2_END ? 2 : t < ACT3_END ? 3 : 4;

    const openFade = 1.0 - smoothstep(0.0, 1.2, t);
    const endFade = smoothstep(50.6, CINEMATIC_DURATION, t);
    const cutFade = Math.max(
      blinkEnvelope(t, ACT1_END, BLINK_HALF_WIDTH, 0.86),
      blinkEnvelope(t, ACT2_END, BLINK_HALF_WIDTH, 0.86),
      blinkEnvelope(t, VIGNETTE_B_START, BLINK_HALF_WIDTH, 0.86),
      blinkEnvelope(t, VIGNETTE_C_START, BLINK_HALF_WIDTH, 0.86),
      blinkEnvelope(t, ACT3_END, BLINK_HALF_WIDTH, 0.86),
    );
    const fadeBlack = clamp01(Math.max(openFade, endFade, cutFade));

    const titleOpacity = smoothstep(45.2, 46.8, t) * (1.0 - smoothstep(50.2, 51.4, t));
    const audioVolume = 1.0 - smoothstep(49.0, CINEMATIC_DURATION, t);
    const petalIntensity = lerp(0.85, 1.35, smoothstep(26.0, 42.0, t));

    return {
      act,
      fadeBlack,
      titleOpacity,
      audioVolume,
      petalIntensity,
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

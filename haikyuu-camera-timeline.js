// =========================================================================
// SMORS CAFE — Haikyuu!! Epic Volleyball Spike Camera & Timeline (42.0 s)
// =========================================================================
// Deterministic cinematic controller driven strictly by playback time `t`
// (`audio.currentTime`). Matches the shared world & choreography contract
// across Swarms 1, 2, 3, and 4.
//
// Exports:
//   - CINEMATIC_DURATION = 42.0
//   - SPIKE_IMPACT_TIME = 32.2
//   - getPompompurinState(rawT) -> { x, y, z, rotY, mode, phase }
//   - getDefenderStates(rawT) -> { piplup, keroppi }
//   - getBallState(rawT) -> { x, y, z, spin, visible, speedStreak }
//   - createHaikyuuTimeline() -> { evaluate(rawT), applyToCamera(rawT, camera) }

import * as THREE from 'three';

export const CINEMATIC_DURATION = 42.0;
export const SPIKE_IMPACT_TIME = 32.2;

// Timeline boundaries (seconds)
const ACT1_END = 7.5;
const SHOT2A_END = 9.5;
const SHOT2B_END = 11.5;
const SHOT2C_END = 17.5;
const SHOT2D_END = 22.5;
const RUN_END = 25.5;
const ACT4_END = 33.4;
const SKY_REVEAL_TIME = 33.5;

const BLINK_HALF_WIDTH = 0.09; // 0.18 s total blink cut duration

// Fixed world anchors
const BADTZ_POS = { x: -1.65, y: 0.0, z: -0.55, rotY: 0.65 };
const HOLLOW_KNIGHT_POS = { x: -2.8, y: 0.42, z: 6.6, rotY: Math.PI };
const CINNAMOROLL_BASE = { x: 0.0, y: 3.15, z: -5.1, rotY: 0 };

const SUBTITLE_CUES = [
  [0.5, 4.2, 'El sol de la mañana enciende el parqué antes del primer saque.'],
  [4.2, 7.4, 'Hoy, en el gimnasio de SMORS CAFE, cada punto se juega con el corazón.'],
  [7.6, 9.4, 'Desde el banquillo, el Caballerito observa en silencio.'],
  [9.6, 11.4, 'Sobre la red, Cinnamoroll flota atento como árbitro.'],
  [11.6, 17.3, 'Con mirada firme, Badtz-Maru prepara una colocación perfecta.'],
  [17.6, 22.3, 'Al otro lado, Piplup y Keroppi levantan un muro infranqueable.'],
  [22.6, 27.0, '¡Ahora, Pompompurin! Toma impulso y cruza la cancha…'],
  [27.0, 32.0, 'Por un instante, el tiempo se detiene justo sobre la red.'],
  [32.1, 33.4, '¡VUELA ALTO!'],
];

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

function easeOutCubic(t) {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}

function sanitizeTime(rawT) {
  if (typeof rawT !== 'number' || !Number.isFinite(rawT)) return 0;
  return clamp(rawT, 0, CINEMATIC_DURATION);
}

function blinkEnvelope(t, cutTime, halfWidth = BLINK_HALF_WIDTH, peak = 0.88) {
  const dist = Math.abs(t - cutTime);
  if (dist >= halfWidth) return 0;
  const norm = 1 - dist / halfWidth;
  return peak * smoothstep(0, 1, norm);
}

function getSubtitle(t) {
  if (t >= ACT4_END) return '';
  for (let i = 0; i < SUBTITLE_CUES.length; i++) {
    const cue = SUBTITLE_CUES[i];
    if (t >= cue[0] && t < cue[1]) return cue[2];
  }
  return '';
}

function computeShakeAmount(t) {
  if (t < 29.5 || t >= 33.45) return 0;
  if (t < SPIKE_IMPACT_TIME) {
    return smoothstep(29.5, 32.1, t) * 0.045;
  }
  const decay = 0.28 * Math.exp(-(t - SPIKE_IMPACT_TIME) * 3.8);
  const settle = 1.0 - smoothstep(33.25, 33.45, t);
  return decay * settle;
}

// =========================================================================
// Shared World & Choreography Contract
// =========================================================================

export function getPompompurinState(rawT) {
  const t = sanitizeTime(rawT);

  if (t < SHOT2D_END) {
    return {
      x: -5.6,
      y: 0.0,
      z: 1.8,
      rotY: Math.PI * 0.48,
      mode: 'idle',
      phase: 0,
    };
  }

  if (t < RUN_END) {
    const u = (t - SHOT2D_END) / 3.0;
    return {
      x: lerp(-5.6, -2.2, u),
      y: Math.abs(Math.sin(u * Math.PI * 5)) * 0.16,
      z: lerp(1.8, 0.9, u),
      rotY: Math.PI * 0.45,
      mode: 'run',
      phase: u,
    };
  }

  if (t < SPIKE_IMPACT_TIME) {
    const u = (t - RUN_END) / 6.7;
    return {
      x: lerp(-2.2, -1.18, easeOutCubic(u)),
      y: 2.58 * (1 - Math.pow(1 - u, 2.2)),
      z: lerp(0.9, 0.62, u),
      rotY: Math.PI * 0.45,
      mode: 'spike',
      phase: lerp(0.0, 0.85, u),
    };
  }

  if (t < 33.6) {
    const u = (t - SPIKE_IMPACT_TIME) / 1.4;
    return {
      x: lerp(-1.18, -0.78, u),
      y: lerp(2.58, 0.35, u * u),
      z: lerp(0.62, 0.5, u),
      rotY: Math.PI * 0.45,
      mode: 'spike',
      phase: lerp(0.85, 1.0, clamp01(u * 2.2)),
    };
  }

  return {
    x: -0.78,
    y: 0.0,
    z: 0.5,
    rotY: Math.PI * 0.45,
    mode: 'idle',
    phase: 0,
  };
}

export function getDefenderStates(rawT) {
  const t = sanitizeTime(rawT);
  const rotY = -Math.PI / 2;

  if (t < SHOT2C_END) {
    return {
      piplup: { x: 1.15, y: 0.0, z: -0.45, rotY, mode: 'idle', phase: 0 },
      keroppi: { x: 1.15, y: 0.0, z: 1.35, rotY, mode: 'idle', phase: 0 },
    };
  }

  if (t < 27.5) {
    const prepPhase = lerp(0.0, 0.22, (t - SHOT2C_END) / 10.0);
    return {
      piplup: { x: 1.15, y: 0.0, z: -0.45, rotY, mode: 'block', phase: prepPhase },
      keroppi: { x: 1.15, y: 0.0, z: 1.35, rotY, mode: 'block', phase: prepPhase },
    };
  }

  if (t < 33.6) {
    const u = clamp01((t - 27.5) / (33.6 - 27.5));
    const conv = easeOutCubic(clamp01((t - 27.5) / 3.8));
    const x = lerp(1.15, 0.85, conv);
    const pipZ = lerp(-0.45, -0.05, conv);
    const kerZ = lerp(1.35, 1.05, conv);

    let y;
    if (t < SPIKE_IMPACT_TIME) {
      const up = clamp01((t - 27.5) / 4.5); // peaks at y=1.15 around t=31.8–32.2
      y = 1.15 * (1 - Math.pow(1 - up, 2.2));
    } else {
      const down = clamp01((t - SPIKE_IMPACT_TIME) / 1.4);
      y = lerp(1.15, 0.0, down * down);
    }

    const phase = lerp(0.25, 1.0, u);
    return {
      piplup: { x, y, z: pipZ, rotY, mode: 'block', phase },
      keroppi: { x, y, z: kerZ, rotY, mode: 'block', phase },
    };
  }

  return {
    piplup: { x: 0.85, y: 0.0, z: -0.05, rotY, mode: 'idle', phase: 0 },
    keroppi: { x: 0.85, y: 0.0, z: 1.05, rotY, mode: 'idle', phase: 0 },
  };
}

export function getBallState(rawT) {
  const t = sanitizeTime(rawT);

  if (t >= ACT4_END) {
    return {
      x: 6.5,
      y: 0.28,
      z: 1.2,
      spin: 0,
      visible: false,
      speedStreak: 0,
    };
  }

  // 0.0 – 13.2s: Incoming pass arc arriving at Badtz-Maru's hands
  if (t < 13.2) {
    const u = clamp01(t / 13.2);
    const x = lerp(-7.2, -1.55, u);
    const z = lerp(1.6, -0.45, u);
    const y = lerp(1.1, 1.85, u) + 4.0 * u * (1 - u) * 1.725; // peak ~3.20 at u=0.5
    return {
      x,
      y,
      z,
      spin: t * 4.5,
      visible: true,
      speedStreak: 0,
    };
  }

  // 13.2 – 32.2s: Precision high set slowing into slow-mo apex above Pompompurin's paw
  if (t < SPIKE_IMPACT_TIME) {
    const uLin = clamp01((t - 13.2) / (SPIKE_IMPACT_TIME - 13.2));
    const u = 1.0 - Math.pow(1.0 - uLin, 2.0);
    const x = lerp(-1.55, -0.85, u);
    const z = lerp(-0.45, 0.55, u);
    const y = lerp(1.85, 3.35, u) + 4.0 * u * (1 - u) * 1.35; // lofty arc hovering down to 3.35
    return {
      x,
      y,
      z,
      spin: 13.2 * 4.5 + u * 36.0,
      visible: true,
      speedStreak: 0,
    };
  }

  // 32.2 – 33.4s (visible slice of 32.2 – 33.8s rocket spike)
  const u = clamp01((t - SPIKE_IMPACT_TIME) / 1.6);
  const x = lerp(-0.85, 6.5, u);
  const y = lerp(3.35, 0.28, u);
  const z = lerp(0.55, 1.2, u);
  const speedStreak = clamp01(1.0 - smoothstep(0.18, 1.0, u));
  return {
    x,
    y,
    z,
    spin: 13.2 * 4.5 + 36.0 + (t - SPIKE_IMPACT_TIME) * 34.0,
    visible: true,
    speedStreak,
  };
}

// =========================================================================
// Cinematic Timeline Controller
// =========================================================================

export function createHaikyuuTimeline() {
  // Reusable scratch vectors (zero per-frame Vector3 allocations).
  const outPos = new THREE.Vector3();
  const outTarget = new THREE.Vector3();
  const tempForward = new THREE.Vector3();
  const tempRight = new THREE.Vector3();
  const tempUp = new THREE.Vector3();
  const worldUp = new THREE.Vector3(0, 1, 0);

  // Act 1 (0.0 – 7.5s): Sunlit gym establishing sweep across net & sunbeams
  const act1PosCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(7.2, 3.4, 7.6),
      new THREE.Vector3(2.5, 2.5, 6.2),
      new THREE.Vector3(-5.2, 2.2, 5.2),
    ],
    false,
    'centripetal',
  );

  // Act 4B (25.5 – 33.4s): Dramatic climbing orbit around the net-side spike zone
  // Starts seamlessly from the end of the run tracking shot (-0.4, 1.45, 5.3).
  // Apex framing keeps Pompompurin & hovering ball dead-center on BOTH 16:9
  // and 9:19.5 while capturing the twin blockers reaching up on desktop 16:9.
  const spikePosCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-0.4, 1.45, 5.3),
      new THREE.Vector3(0.9, 1.98, 5.55),
      new THREE.Vector3(1.5, 2.42, 5.35),
      new THREE.Vector3(1.35, 2.75, 5.75),
      new THREE.Vector3(1.9, 2.3, 6.25),
    ],
    false,
    'centripetal',
  );

  function sampleCamera(t, pos, target) {
    // -----------------------------------------------------------------------
    // Act 1 (0.0 – 7.5s): Sunlit gym sweep
    // -----------------------------------------------------------------------
    if (t < ACT1_END) {
      const uLin = clamp01(t / ACT1_END);
      const u = 0.3 * uLin + 0.7 * easeInOutSine(uLin);
      act1PosCurve.getPointAt(u, pos);
      target.set(0.0, 2.3, -1.5);
      return lerp(48.0, 44.0, easeInOutSine(uLin));
    }

    // -----------------------------------------------------------------------
    // Shot 2A (7.5 – 9.5s): Hollow Knight observing from the bench
    // -----------------------------------------------------------------------
    if (t < SHOT2A_END) {
      const u = easeInOutSine(clamp01((t - ACT1_END) / (SHOT2A_END - ACT1_END)));
      pos.set(
        lerp(-1.85, -2.1, u),
        lerp(1.25, 1.18, u),
        lerp(3.65, 3.95, u),
      );
      target.set(HOLLOW_KNIGHT_POS.x, 0.92, HOLLOW_KNIGHT_POS.z);
      return 38.0;
    }

    // -----------------------------------------------------------------------
    // Shot 2B (9.5 – 11.5s): Cinnamoroll floating referee
    // -----------------------------------------------------------------------
    if (t < SHOT2B_END) {
      const u = easeInOutSine(clamp01((t - SHOT2A_END) / (SHOT2B_END - SHOT2A_END)));
      const bob = Math.sin(t * 2.2) * 0.16;
      pos.set(
        lerp(1.25, 0.85, u),
        lerp(3.4, 3.32, u),
        lerp(-1.35, -1.65, u),
      );
      target.set(CINNAMOROLL_BASE.x, CINNAMOROLL_BASE.y + bob, CINNAMOROLL_BASE.z);
      return 40.0;
    }

    // -----------------------------------------------------------------------
    // Shot 2C (11.5 – 17.5s): Badtz-Maru serious set
    // -----------------------------------------------------------------------
    if (t < SHOT2C_END) {
      const u = clamp01((t - SHOT2B_END) / (SHOT2C_END - SHOT2B_END));
      const uEase = easeInOutSine(u);
      const lift = smoothstep(13.2, 16.8, t);
      pos.set(
        lerp(0.45, 0.25, uEase),
        lerp(1.18, 1.55, uEase),
        lerp(2.65, 2.95, uEase),
      );
      target.set(
        lerp(BADTZ_POS.x, -1.3, lift),
        lerp(1.15, 2.1, lift),
        lerp(BADTZ_POS.z, -0.15, lift),
      );
      return 38.0;
    }

    // -----------------------------------------------------------------------
    // Shot 2D (17.5 – 22.5s): Piplup & Keroppi twin defenders
    // Pulled gently back along the sightline so BOTH fit unclipped on 9:19.5.
    // -----------------------------------------------------------------------
    if (t < SHOT2D_END) {
      const u = easeInOutSine(clamp01((t - SHOT2C_END) / (SHOT2D_END - SHOT2C_END)));
      pos.set(
        lerp(-2.68, -2.22, u),
        lerp(1.46, 1.52, u),
        lerp(4.71, 3.85, u),
      );
      target.set(1.15, 1.1, 0.45);
      return 42.0;
    }

    // -----------------------------------------------------------------------
    // Act 4 (22.5 – 33.4s): Pompompurin sprint, slow-mo leap & EPIC SPIKE
    // -----------------------------------------------------------------------
    if (t < ACT4_END) {
      const p = getPompompurinState(t);

      // 22.5 – 25.5s: Sprint approach tracking shot
      if (t < RUN_END) {
        pos.set(p.x + 1.8, 1.45, p.z + 4.4);
        target.set(p.x, p.y + 0.92, p.z);
        return 42.0;
      }

      // 25.5 – 33.4s: Slow-mo leap & spike climbing orbit
      // Map t=25.5..32.2 onto curve u=0..0.78 and t=32.2..33.4 onto u=0.78..1.0
      let curveU;
      let fov;
      if (t < SPIKE_IMPACT_TIME) {
        const uLeap = clamp01((t - RUN_END) / (SPIKE_IMPACT_TIME - RUN_END));
        curveU = lerp(0.0, 0.78, 0.35 * uLeap + 0.65 * easeInOutSine(uLeap));
        fov = lerp(42.0, 35.0, smoothstep(0.0, 0.92, uLeap));
      } else {
        const uStrike = clamp01((t - SPIKE_IMPACT_TIME) / (ACT4_END - SPIKE_IMPACT_TIME));
        curveU = lerp(0.78, 1.0, easeOutCubic(uStrike));
        fov = lerp(35.0, 43.0, smoothstep(0.0, 0.38, uStrike));
      }

      spikePosCurve.getPointAt(curveU, pos);

      const apexBlend = smoothstep(28.0, 32.15, t) * (1.0 - smoothstep(32.5, 33.4, t));
      target.set(
        lerp(p.x, -0.95, apexBlend),
        lerp(p.y + 1.0, 3.0, apexBlend),
        lerp(p.z, 0.58, apexBlend),
      );
      return fov;
    }

    // -----------------------------------------------------------------------
    // Act 5 (33.4 – 42.0s): Radiant anime sky reveal
    // -----------------------------------------------------------------------
    const uLin = clamp01((t - ACT4_END) / (CINEMATIC_DURATION - ACT4_END));
    const u = 0.28 * uLin + 0.72 * easeInOutSine(uLin);
    pos.set(0.0, lerp(2.0, 5.5, u), lerp(12.0, 4.0, u));
    target.set(0.0, 28.0, -60.0);
    return lerp(48.0, 50.0, u);
  }

  function evaluate(rawT) {
    const t = sanitizeTime(rawT);
    const act =
      t < ACT1_END
        ? 1
        : t < SHOT2B_END
          ? 2
          : t < SHOT2D_END
            ? 3
            : t < ACT4_END
              ? 4
              : 5;

    const showSkyReveal = t >= SKY_REVEAL_TIME;

    const slowIn = smoothstep(27.0, 28.4, t);
    const slowOut = t >= SPIKE_IMPACT_TIME ? 1.0 : smoothstep(32.1, SPIKE_IMPACT_TIME, t);
    const slowMoFactor = lerp(1.0, 0.22, slowIn * (1.0 - slowOut));

    const shakeAmount = computeShakeAmount(t);

    const flashWhite = Math.max(
      smoothstep(33.15, 33.5, t) * (1.0 - smoothstep(33.6, 34.35, t)),
      smoothstep(32.16, 32.22, t) * (1.0 - smoothstep(32.24, 32.45, t)) * 0.48,
    );

    const openFade = 1.0 - smoothstep(0.0, 1.0, t);
    const endFade = smoothstep(40.6, CINEMATIC_DURATION, t);
    const cutFade = Math.max(
      blinkEnvelope(t, ACT1_END, BLINK_HALF_WIDTH, 0.88),
      blinkEnvelope(t, SHOT2A_END, BLINK_HALF_WIDTH, 0.88),
      blinkEnvelope(t, SHOT2B_END, BLINK_HALF_WIDTH, 0.88),
      blinkEnvelope(t, SHOT2C_END, BLINK_HALF_WIDTH, 0.88),
      blinkEnvelope(t, SHOT2D_END, BLINK_HALF_WIDTH, 0.88),
    );
    const fadeBlack = clamp01(Math.max(openFade, endFade, cutFade));

    const titleOpacity = smoothstep(35.0, 36.4, t) * (1.0 - smoothstep(40.2, 41.4, t));
    const audioVolume = 1.0 - smoothstep(39.0, CINEMATIC_DURATION, t);
    const impactProgress = t < SPIKE_IMPACT_TIME ? 0 : clamp01((t - SPIKE_IMPACT_TIME) / 1.1);

    return {
      act,
      showSkyReveal,
      slowMoFactor,
      shakeAmount,
      flashWhite,
      fadeBlack,
      titleOpacity,
      audioVolume,
      impactProgress,
      chapterLabel: '',
      subtitle: getSubtitle(t),
      progress01: clamp01(t / CINEMATIC_DURATION),
    };
  }

  function applyToCamera(rawT, camera) {
    if (!camera) return;
    const t = sanitizeTime(rawT);
    const fov = sampleCamera(t, outPos, outTarget);

    const shake = computeShakeAmount(t);
    if (shake > 0) {
      tempForward.subVectors(outTarget, outPos).normalize();
      tempRight.crossVectors(tempForward, worldUp).normalize();
      tempUp.crossVectors(tempRight, tempForward).normalize();

      const sx =
        (Math.sin(t * 53.1) * 0.55 + Math.sin(t * 89.7 + 1.1) * 0.3 + Math.sin(t * 137.3 + 2.4) * 0.15) *
        shake;
      const sy =
        (Math.sin(t * 61.9 + 0.7) * 0.55 + Math.sin(t * 97.3 + 2.2) * 0.3 + Math.cos(t * 149.9) * 0.15) *
        shake;

      outPos.addScaledVector(tempRight, sx);
      outPos.addScaledVector(tempUp, sy);
      outTarget.addScaledVector(tempRight, sx * 0.35);
      outTarget.addScaledVector(tempUp, sy * 0.35);
    }

    if (Math.abs(camera.fov - fov) > 0.02) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    camera.position.copy(outPos);
    camera.lookAt(outTarget);
  }

  return { evaluate, applyToCamera };
}

// =========================================================================
// SMORS CAFE — Black Lake / Hogwarts Crossing Camera & Timeline (58.0 s)
// =========================================================================
// Deterministic four-act cinematic controller driven strictly by playback
// time `t` (`audio.currentTime`). Matches the shared world & motion contract
// across Swarms 1, 2, 3, and 4.
//
// Exports:
//   - CINEMATIC_DURATION = 58.0
//   - getBoat1State(t) -> { x, y, z, yaw, roll, pitch }
//   - getBoat2State(t) -> { x, y, z, yaw, roll, pitch }
//   - getCinnamorollState(t) -> { x, y, z, yaw, bank, pitch }
//   - createHogwartsTimeline() -> { evaluate(rawT), applyToCamera(rawT, camera) }

import * as THREE from 'three';

export const CINEMATIC_DURATION = 58.0;

const ACT1_END = 14.0;
const ACT2_SPLIT = 22.0;
const ACT2_END = 30.0;
const ACT3_END = 41.0;

const BLINK_HALF_WIDTH = 0.125; // 0.25 s total blink duration

const SUBTITLE_CUES = [
  [0.6, 7.0, 'Bajo la luna llena, el Lago Negro despierta entre luciérnagas y reflejos de oro.'],
  [7.0, 13.8, 'Dos pequeñas barcas se deslizan en silencio hacia lo desconocido.'],
  [14.2, 21.8, 'Pompompurin sostiene el farol mientras Piplup y Keroppi miran las estrellas.'],
  [22.2, 29.8, 'Detrás, Badtz-Maru rema con calma junto al silencioso Caballerito.'],
  [30.2, 35.8, 'En lo alto, Cinnamoroll planea sobre el agua como una lechuza blanca.'],
  [35.8, 40.8, 'Cada destello guía a la tripulación a través de la bruma nocturna.'],
  [41.2, 46.8, 'Más allá del embarcadero, un castillo iluminado se alza sobre el acantilado.'],
  [46.8, 51.6, 'Su calor nos espera… bienvenidos de vuelta a una nueva noche mágica.'],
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

function sanitizeTime(rawT) {
  if (typeof rawT !== 'number' || !Number.isFinite(rawT)) return 0;
  return clamp(rawT, 0, CINEMATIC_DURATION);
}

function blinkEnvelope(t, cutTime, halfWidth = BLINK_HALF_WIDTH, peak = 0.85) {
  const dist = Math.abs(t - cutTime);
  if (dist >= halfWidth) return 0;
  const norm = 1 - dist / halfWidth;
  return peak * smoothstep(0, 1, norm);
}

function getSubtitle(t) {
  for (let i = 0; i < SUBTITLE_CUES.length; i++) {
    const cue = SUBTITLE_CUES[i];
    if (t >= cue[0] && t < cue[1]) return cue[2];
  }
  return '';
}

// =========================================================================
// Shared World & Motion Contract
// =========================================================================
// Water surface sits at y = 0.
// Boats point their local bow toward -Z, so rotation.y = Math.atan2(-dx, -dz)
// aligns the bow tangent to velocity (dx, dz).

export function getBoat1State(rawT) {
  const t = sanitizeTime(rawT);
  const x = Math.sin(t * 0.22) * 0.65;
  const y = 0.08 + Math.sin(t * 1.6) * 0.045;
  const z = lerp(26.0, -24.0, clamp01(t / CINEMATIC_DURATION));
  const dx = Math.cos(t * 0.22) * 0.65 * 0.22;
  const dz = -50.0 / CINEMATIC_DURATION;
  const yaw = Math.atan2(-dx, -dz);
  const roll = Math.sin(t * 1.35) * 0.032;
  const pitch = Math.cos(t * 1.6) * 0.018;
  return { x, y, z, yaw, roll, pitch };
}

export function getBoat2State(rawT) {
  const t = sanitizeTime(rawT);
  const x = -3.6 + Math.sin(t * 0.22 + 1.3) * 0.55;
  const y = 0.08 + Math.sin(t * 1.6 + 1.1) * 0.045;
  const z = lerp(26.0, -24.0, clamp01(t / CINEMATIC_DURATION)) + 7.2;
  const dx = Math.cos(t * 0.22 + 1.3) * 0.55 * 0.22;
  const dz = -50.0 / CINEMATIC_DURATION;
  const yaw = Math.atan2(-dx, -dz);
  const roll = Math.sin(t * 1.35 + 1.2) * 0.034;
  const pitch = Math.cos(t * 1.6 + 1.1) * 0.018;
  return { x, y, z, yaw, roll, pitch };
}

// Cinnamoroll local front is +Z. Use an unclamped look-ahead sample at t + 0.05
// so the tangent remains smooth near the end of the timeline.
export function getCinnamorollState(rawT) {
  const t = sanitizeTime(rawT);
  const b1 = getBoat1State(t);
  const x = b1.x + Math.sin(t * 0.48) * 4.2;
  const y = 3.8 + Math.sin(t * 1.15) * 0.85 + smoothstep(32.0, 46.0, t) * 4.5;
  const z = b1.z + 1.8 - smoothstep(18.0, 48.0, t) * 14.0 + Math.cos(t * 0.48) * 2.2;

  const nt = t + 0.05;
  const nb1x = Math.sin(nt * 0.22) * 0.65;
  const nb1z = lerp(26.0, -24.0, clamp01(nt / CINEMATIC_DURATION));
  const nx = nb1x + Math.sin(nt * 0.48) * 4.2;
  const ny = 3.8 + Math.sin(nt * 1.15) * 0.85 + smoothstep(32.0, 46.0, nt) * 4.5;
  const nz = nb1z + 1.8 - smoothstep(18.0, 48.0, nt) * 14.0 + Math.cos(nt * 0.48) * 2.2;

  const yaw = Math.atan2(nx - x, nz - z);
  const bank = -clamp((nx - x) * 1.2, -0.35, 0.35);
  const pitch = clamp((y - ny) * 0.8, -0.18, 0.18);
  return { x, y, z, yaw, bank, pitch };
}

// =========================================================================
// Cinematic Timeline Controller
// =========================================================================

export function createHogwartsTimeline() {
  // Reusable scratch vectors (zero per-frame Vector3 allocations).
  const outPos = new THREE.Vector3();
  const outTarget = new THREE.Vector3();

  // Act 1 (0.0 – 14.0s): Low water-skimming glide sweeping softly across
  // golden lantern reflections toward the misty cliff and distant lit spires.
  const act1PosCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(5.6, 1.4, 21.5),
      new THREE.Vector3(2.8, 1.65, 11.5),
      new THREE.Vector3(-2.6, 2.1, 1.5),
      new THREE.Vector3(-1.4, 2.6, -7.5),
    ],
    false,
    'centripetal',
  );

  // Act 4 (41.0 – 58.0s): Grand ascending reveal behind both lantern-lit boats
  // tilting cleanly toward the gothic castle cliff (0, 32, -78).
  const act4PosCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0.8, 3.8, -6.5),
      new THREE.Vector3(0.0, 9.5, -18.0),
      new THREE.Vector3(0.0, 14.5, -24.0),
    ],
    false,
    'centripetal',
  );

  function sampleCamera(t, pos, target) {
    // -----------------------------------------------------------------------
    // Act 1 (0.0 – 14.0s): Water-skimming glide
    // -----------------------------------------------------------------------
    if (t < ACT1_END) {
      const uLin = clamp01(t / ACT1_END);
      const u = 0.28 * uLin + 0.72 * easeInOutSine(uLin);
      act1PosCurve.getPointAt(u, pos);
      const lift = easeInOutSine(uLin);
      target.set(
        lerp(0.4, 0.0, lift),
        lerp(14.0, 22.0, lift),
        lerp(-74.0, -78.0, lift),
      );
      return lerp(48.0, 46.0, lift);
    }

    // -----------------------------------------------------------------------
    // Act 2 (14.0 – 30.0s): Centered close-ups on Boat 1 & Boat 2
    // -----------------------------------------------------------------------
    if (t < ACT2_END) {
      if (t < ACT2_SPLIT) {
        // 14.0 – 22.0s: Boat 1 (Pompompurin w/ lantern, Piplup, Keroppi).
        const uLin = clamp01((t - ACT1_END) / (ACT2_SPLIT - ACT1_END));
        const u = 0.25 * uLin + 0.75 * easeInOutSine(uLin);
        const b1 = getBoat1State(t);
        pos.set(
          b1.x + lerp(1.5, -0.8, u),
          lerp(1.45, 1.35, u),
          b1.z - lerp(5.4, 4.9, u),
        );
        target.set(b1.x, 0.92, b1.z - 0.15);
        return 40.0;
      }

      // 22.0 – 30.0s: Boat 2 (Badtz-Maru & Hollow Knight).
      const uLin = clamp01((t - ACT2_SPLIT) / (ACT2_END - ACT2_SPLIT));
      const u = 0.25 * uLin + 0.75 * easeInOutSine(uLin);
      const b2 = getBoat2State(t);
      pos.set(
        b2.x + lerp(-1.4, 1.1, u),
        lerp(1.45, 1.32, u),
        b2.z - lerp(5.2, 4.8, u),
      );
      target.set(b2.x, 0.92, b2.z - 0.1);
      return 40.0;
    }

    // -----------------------------------------------------------------------
    // Act 3 (30.0 – 41.0s): Cinnamoroll soaring like a snowy owl
    // -----------------------------------------------------------------------
    if (t < ACT3_END) {
      const uLin = clamp01((t - ACT2_END) / (ACT3_END - ACT2_END));
      const u = 0.3 * uLin + 0.7 * easeInOutSine(uLin);
      const c = getCinnamorollState(t);
      pos.set(
        c.x + lerp(4.2, 2.8, u),
        c.y + lerp(0.5, 0.8, u),
        c.z + lerp(5.6, 6.2, u),
      );
      target.set(c.x, c.y, c.z);
      return 42.0;
    }

    // -----------------------------------------------------------------------
    // Act 4 (41.0 – 58.0s): Grand ascending castle reveal
    // -----------------------------------------------------------------------
    const uLin = clamp01((t - ACT3_END) / (CINEMATIC_DURATION - ACT3_END));
    const u = 0.28 * uLin + 0.72 * easeInOutSine(uLin);
    act4PosCurve.getPointAt(u, pos);
    target.set(
      0.0,
      lerp(27.0, 38.0, easeInOutSine(uLin)),
      -78.0,
    );
    return lerp(46.0, 48.0, easeInOutSine(uLin));
  }

  function evaluate(rawT) {
    const t = sanitizeTime(rawT);
    const act = t < ACT1_END ? 1 : t < ACT2_END ? 2 : t < ACT3_END ? 3 : 4;

    const openFade = 1.0 - smoothstep(0.0, 1.4, t);
    const endFade = smoothstep(56.6, CINEMATIC_DURATION, t);
    const cutFade = Math.max(
      blinkEnvelope(t, ACT1_END, BLINK_HALF_WIDTH, 0.85),
      blinkEnvelope(t, ACT2_SPLIT, BLINK_HALF_WIDTH, 0.85),
      blinkEnvelope(t, ACT2_END, BLINK_HALF_WIDTH, 0.85),
      blinkEnvelope(t, ACT3_END, BLINK_HALF_WIDTH, 0.85),
    );
    const fadeBlack = clamp01(Math.max(openFade, endFade, cutFade));

    const titleOpacity = smoothstep(51.8, 53.3, t) * (1.0 - smoothstep(56.4, 57.6, t));
    const audioVolume = 1.0 - smoothstep(55.0, CINEMATIC_DURATION, t);
    const castleGlow = lerp(0.65, 1.35, smoothstep(32.0, 52.0, t));

    return {
      act,
      fadeBlack,
      titleOpacity,
      audioVolume,
      castleGlow,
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

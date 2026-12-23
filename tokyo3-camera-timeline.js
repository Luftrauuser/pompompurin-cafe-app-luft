// =========================================================================
// SMORS CAFE — Tokyo-III Wakes Up Camera & Narrative Timeline (83.0 s)
// =========================================================================
// Deterministic Evangelion 2.22 inspired cinematic controller driven strictly
// by playback time `t` (`audio.currentTime`).
//
// Exports:
//   - CINEMATIC_DURATION = 83.0
//   - createCameraTimeline() -> { evaluate(t), applyToCamera(t, camera) }

import * as THREE from 'three';

export const CINEMATIC_DURATION = 83.0;

const ACT1_SPLIT = 13.0;
const ACT1_END = 25.0;
const ACT2_TRAIN_CUT = 31.5;
const ACT2_SPLIT = 37.5;
const ACT2_END = 50.0;
const ACT3_CUT1 = 55.0;
const ACT3_CUT2 = 60.0;
const ACT3_CUT3 = 65.0;
const ACT3_END = 70.0;
const ACT4_SPLIT = 74.5;

const BLINK_HALF_WIDTH = 0.125; // 0.25 s total blink duration

const CHAPTER_LABELS = {
  1: 'ACTO I • TOKYO-III DESPIERTA',
  2: 'ACTO II • TRAYECTO MATUTINO',
  3: 'ACTO III • ENCUENTROS EN LA RUTA',
  4: 'ACTO IV • GRAN APERTURA',
};

const SUBTITLE_CUES = [
  [0.0, 6.5, 'Cuando el primer rayo dorado toca la bahía, la ciudad vuelve a respirar.'],
  [6.5, 13.0, 'Las torres acorazadas emergen en silencio bajo el amanecer de Tokyo-III.'],
  [13.0, 19.0, 'Las sombras de la noche se pliegan entre cristal, acero y brisa tibia.'],
  [19.0, 25.0, 'Una nueva mañana despierta a lo largo de la gran avenida.'],
  [25.0, 31.5, 'Pompompurin camina rumbo a su cita matutina con paso tranquilo.'],
  [31.5, 37.5, 'Sobre el viaducto, el primer tren pastel cruza entre destellos dorados.'],
  [37.5, 44.0, 'Por encima de las avenidas, Cinnamoroll surca la brisa del alba.'],
  [44.0, 50.0, 'Desde lo alto, cada esquina de Tokyo-III parece lista para celebrar.'],
  [50.0, 55.0, 'Badtz-Maru aguarda en el mirador, fingiendo no contemplar el horizonte.'],
  [55.0, 60.0, 'Junto a las flores del cruce, Keroppi saluda a la mañana con energía.'],
  [60.0, 65.0, 'En el andén elevado, Piplup avanza orgulloso hacia el encuentro.'],
  [65.0, 70.0, 'Bajo la lámpara encendida, el Caballerito guarda silencio… y también asiste.'],
  [70.0, 74.5, 'Al fin, todos están reunidos bajo la cálida luz de la gran ventana.'],
  [74.5, 77.6, 'Hoy abren las puertas de un lugar hecho para compartir.'],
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

function easeInOutCubic(t) {
  const u = clamp01(t);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) * 0.5;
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

function gentleTrackEase(u) {
  // Blended linear + sine ease keeps 5-second cameo travellings lively throughout.
  return 0.6 * u + 0.4 * easeInOutSine(u);
}

export function createCameraTimeline() {
  // Reusable scratch vectors (zero per-frame Vector3 allocations).
  const outPos = new THREE.Vector3();
  const outTarget = new THREE.Vector3();
  const blendPos = new THREE.Vector3();
  const blendTarget = new THREE.Vector3();

  // Act 1A (0.0 – 13.0s): Wide golden sunrise crane shot across emerging skyline.
  const act1aPosCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-22.0, 22.0, 38.0),
      new THREE.Vector3(-9.0, 20.6, 32.0),
      new THREE.Vector3(6.5, 18.2, 24.5),
      new THREE.Vector3(18.0, 16.0, 18.0),
    ],
    false,
    'centripetal',
  );

  // Act 1B (13.0 – 25.0s): Descending aerial glide between rising towers toward boulevard.
  const act1bPosCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(14.0, 15.0, 16.0),
      new THREE.Vector3(11.4, 11.6, 19.6),
      new THREE.Vector3(7.6, 7.8, 25.4),
      new THREE.Vector3(4.0, 5.5, 30.0),
    ],
    false,
    'centripetal',
  );

  function evalAct1a(t, pos, target) {
    const uLin = clamp01(t / ACT1_SPLIT);
    const u = 0.2 * uLin + 0.8 * easeInOutSine(uLin);
    act1aPosCurve.getPointAt(u, pos);
    target.set(
      lerp(-1.5, 0.0, easeInOutSine(uLin)),
      lerp(9.4, 10.0, uLin),
      -24.0,
    );
    return lerp(44.0, 42.0, easeInOutSine(uLin));
  }

  function evalAct1b(t, pos, target) {
    const uLin = clamp01((t - ACT1_SPLIT) / (ACT1_END - ACT1_SPLIT));
    const u = 0.25 * uLin + 0.75 * easeInOutSine(uLin);
    act1bPosCurve.getPointAt(u, pos);
    const settle = smoothstep(0.0, 0.55, uLin);
    target.set(
      lerp(0.6, 0.0, settle),
      lerp(6.4, 5.5, settle),
      lerp(-16.5, -14.0, settle),
    );
    return lerp(42.0, 40.0, easeInOutSine(uLin));
  }

  function sampleCamera(t, pos, target) {
    // -----------------------------------------------------------------------
    // Act 1 (0.0 – 25.0s): El despertar de la ciudad
    // -----------------------------------------------------------------------
    if (t < ACT1_END) {
      if (t <= 12.4) {
        return evalAct1a(t, pos, target);
      }
      if (t >= 13.6) {
        return evalAct1b(t, pos, target);
      }
      // Seamless aerial bank bridging crane sweep into boulevard descent.
      const blend = easeInOutCubic((t - 12.4) / 1.2);
      const fovA = evalAct1a(t, pos, target);
      const fovB = evalAct1b(t, blendPos, blendTarget);
      pos.lerp(blendPos, blend);
      target.lerp(blendTarget, blend);
      return lerp(fovA, fovB, blend);
    }

    // -----------------------------------------------------------------------
    // Act 2 (25.0 – 50.0s): Trayecto matutino
    // -----------------------------------------------------------------------
    if (t < ACT2_END) {
      const act2Progress = (t - ACT1_END) / (ACT2_END - ACT1_END); // linear 0..1 over 25–50s

      if (t < ACT2_TRAIN_CUT) {
        // 25.0 – 31.5s: Hero front 3/4 tracking shot keeping Pompompurin centered on desktop & mobile.
        const u = clamp01((t - ACT1_END) / (ACT2_TRAIN_CUT - ACT1_END));
        const purinZ = lerp(26.0, -6.0, act2Progress);
        pos.set(lerp(7.35, 7.1, u), lerp(1.38, 1.28, u), purinZ - 3.6);
        target.set(6.6, 0.88, purinZ);
        return 38.0;
      }

      if (t < ACT2_SPLIT) {
        // 31.5 – 37.5s: Dedicated viaduct hero shot as the pastel train crosses the golden boulevard.
        const u = clamp01((t - ACT2_TRAIN_CUT) / (ACT2_SPLIT - ACT2_TRAIN_CUT));
        pos.set(lerp(3.2, -1.2, u), lerp(2.8, 4.4, u), lerp(14.5, 8.0, u));
        target.set(lerp(-4.0, 10.0, u), lerp(8.8, 9.4, u), -18.0);
        return 42.0;
      }

      // 37.5 – 50.0s: Soaring anime aerial track following Cinnamoroll (centered for desktop & mobile).
      const u = clamp01((t - ACT2_SPLIT) / (ACT2_END - ACT2_SPLIT));
      const cX = Math.sin(t * 0.55) * 9.5;
      const cY = 14.5 + Math.sin(t * 1.3) * 2.0;
      const cZ = lerp(24.0, -26.0, act2Progress);
      const curveDown = smoothstep(47.0, 50.0, t);

      pos.set(
        cX + 4.4 - curveDown * 1.0,
        cY + 1.4 - curveDown * 1.6,
        cZ + 7.6 - curveDown * 0.8,
      );
      target.set(
        cX,
        cY + 0.05 - curveDown * 0.4,
        cZ,
      );
      return lerp(40.0, 38.0, easeInOutSine(u));
    }

    // -----------------------------------------------------------------------
    // Act 3 (50.0 – 70.0s): Encuentros en la ruta (4 cameo cuts)
    // -----------------------------------------------------------------------
    if (t < ACT3_END) {
      if (t < ACT3_CUT1) {
        // 50.0 – 55.0s: Badtz-Maru on the sidewalk side (clear of the x=-5.7 railing).
        const u = gentleTrackEase(clamp01((t - ACT2_END) / 5.0));
        pos.set(lerp(-6.1, -6.35, u), lerp(1.52, 1.44, u), lerp(7.7, 6.5, u));
        target.set(-6.8, 1.02, 4.0);
        return 35.0;
      }

      if (t < ACT3_CUT2) {
        // 55.0 – 60.0s: Keroppi beside the flower planter & crosswalk.
        const u = gentleTrackEase(clamp01((t - ACT3_CUT1) / 5.0));
        pos.set(lerp(3.0, 3.9, u), lerp(1.35, 1.25, u), lerp(0.4, -1.0, u));
        target.set(6.8, 0.95, -3.5);
        return 35.0;
      }

      if (t < ACT3_CUT3) {
        // 60.0 – 65.0s: Piplup on the elevated platform (inside/above railing, clean view + TOKYO-III sign).
        const uLin = clamp01((t - ACT3_CUT2) / 5.0);
        const u = gentleTrackEase(uLin);
        const pipX = lerp(10.5, 14.2, uLin);
        pos.set(pipX + lerp(-2.6, 1.0, u), lerp(10.2, 10.05, u), lerp(-15.3, -15.4, u));
        target.set(pipX, 9.6, -16.8);
        return 38.0;
      }

      // 65.0 – 70.0s: Hollow Knight's Little Knight beneath the glowing vintage streetlamp & bench.
      const u = gentleTrackEase(clamp01((t - ACT3_CUT3) / 5.0));
      pos.set(lerp(-2.0, -2.9, u), lerp(1.65, 1.52, u), lerp(-5.6, -7.0, u));
      target.set(-6.9, 1.38, -10.5);
      return 36.0;
    }

    // -----------------------------------------------------------------------
    // Act 4 (70.0 – 83.0s): Apertura de SMORS CAFE (interior + Eva zoom-out)
    // -----------------------------------------------------------------------
    if (t < ACT4_SPLIT) {
      // 70.0 – 74.5s: Warm interior establishing pan toward Pompompurin at the counter.
      const uLin = clamp01((t - ACT3_END) / (ACT4_SPLIT - ACT3_END));
      const u = easeInOutSine(uLin);
      pos.set(lerp(-3.6, 1.8, u), lerp(2.55, 2.35, u), lerp(4.8, 4.6, u));
      target.set(lerp(-0.9, 0.0, u), lerp(1.38, 1.35, u), lerp(-2.1, -2.2, u));
      return lerp(44.0, 42.0, u);
    }

    // 74.5 – 83.0s: Iconic Evangelion slow zoom-out straight through z=+6 window opening.
    const uLin = clamp01((t - ACT4_SPLIT) / (CINEMATIC_DURATION - ACT4_SPLIT));
    const uPull = 0.25 * uLin + 0.75 * easeInOutCubic(uLin);
    // Delayed vertical lift ensures the camera exits cleanly through center of z=+6 window.
    pos.set(0.0, lerp(2.4, 12.5, Math.pow(uPull, 1.35)), lerp(4.8, 29.0, uPull));
    target.set(0.0, lerp(1.8, 18.0, Math.pow(uPull, 1.18)), lerp(-1.0, -10.0, uPull));
    return lerp(42.0, 48.0, uPull);
  }

  function evaluate(rawT) {
    const t = sanitizeTime(rawT);
    const act = t < ACT1_END ? 1 : t < ACT2_END ? 2 : t < ACT3_END ? 3 : 4;
    const showInterior = t >= ACT3_END;

    const sunProgress =
      t < ACT1_END
        ? lerp(0.0, 0.85, t / ACT1_END)
        : t < ACT3_END
          ? lerp(0.85, 1.0, (t - ACT1_END) / (ACT3_END - ACT1_END))
          : 1.0;

    const skyBlueFactor = smoothstep(ACT3_END, 82.0, t);

    const openFade = 1.0 - smoothstep(0.0, 1.2, t);
    const cutFade = Math.max(
      blinkEnvelope(t, ACT1_END, BLINK_HALF_WIDTH, 0.82),
      blinkEnvelope(t, ACT2_TRAIN_CUT, BLINK_HALF_WIDTH, 0.82),
      blinkEnvelope(t, ACT2_END, BLINK_HALF_WIDTH, 0.82),
      blinkEnvelope(t, ACT3_CUT1, BLINK_HALF_WIDTH, 0.82),
      blinkEnvelope(t, ACT3_CUT2, BLINK_HALF_WIDTH, 0.82),
      blinkEnvelope(t, ACT3_CUT3, BLINK_HALF_WIDTH, 0.82),
      blinkEnvelope(t, ACT3_END, BLINK_HALF_WIDTH, 1.0),
    );
    const fadeBlack = clamp01(Math.max(openFade, cutFade));

    const titleOpacity = smoothstep(76.5, 78.0, t) * (1.0 - smoothstep(80.8, 82.2, t));

    return {
      act,
      showInterior,
      sunProgress,
      skyBlueFactor,
      fadeBlack,
      titleOpacity,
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

// =========================================================================
// SMORS CAFE — Haikyuu!! Opening 1 ("Imagination") Camera & Timeline (91.0 s)
// =========================================================================
// Deterministic cinematic controller driven strictly by playback time `t`
// (`audio.currentTime`). Matches the shared world & choreography contract.
//
// Exports:
//   - CINEMATIC_DURATION = 91.0
//   - SPIKE_IMPACT_TIME = 64.0
//   - getPompompurinState(rawT) -> { x, y, z, rotY, mode, phase }
//   - getBadtzMaruState(rawT) -> { x, y, z, rotY, mode, phase }
//   - getCinnamorollState(rawT) -> { x, y, z, rotY, mode, phase }
//   - getDefenderStates(rawT) -> { piplup, keroppi }
//   - getBallState(rawT) -> { x, y, z, spin, visible, speedStreak }
//   - createHaikyuuTimeline() -> { evaluate(rawT), applyToCamera(rawT, camera) }

import * as THREE from 'three';

export const CINEMATIC_DURATION = 91.0;
export const SPIKE_IMPACT_TIME = 64.0;

// Timeline boundaries (seconds) — exact 6-act Opening 1 structure
const SHOT1A_END = 10.5;   // Tense wide gym lights clicking on
const ACT1_END = 14.0;     // Low floor close-up on Pompompurin's sneakers
const SHOT2A_END = 20.0;   // Pompompurin breathing deeply
const SHOT2B_END = 25.5;   // Badtz-Maru spinning the volleyball
const SHOT2C_END = 30.5;   // Cinnamoroll soaring over the net to referee stand
const ACT2_END = 34.0;     // Hollow Knight quiet bench close-up
const SHOT3A_END = 39.5;   // Piplup & Keroppi twin defensive stance
const SHOT3B_END = 44.0;   // Badtz-Maru focused pre-set stance
const ACT3_END = 48.0;     // Pompompurin sprint approach tracking
const SHOT4A_END = 53.5;   // Badtz-Maru high set arcing upward
const ACT4_END = 68.0;     // Slow-mo orbit, apex & explosive spike at 64.0s
const SHOT5A_END = 74.5;   // Dynamic aerial tracking chasing spiked ball
const ACT5_END = 82.0;     // Grand warm-lit full gymnasium tableau
const SKY_REVEAL_TIME = 82.0;

const BLINK_HALF_WIDTH = 0.075; // 0.15 s razor-sharp anime blink cut

// Fixed world anchors
const BADTZ_POS = { x: -1.65, y: 0.0, z: -0.55, rotY: 0.65 };
const HOLLOW_KNIGHT_POS = { x: -2.8, y: 0.42, z: 6.6, rotY: Math.PI };
const CINNAMOROLL_START = { x: 3.6, y: 3.6, z: 2.2, rotY: -0.6 };
const CINNAMOROLL_REF = { x: 0.0, y: 3.15, z: -5.1, rotY: 0.0 };
const SPIKE_APEX_BALL = { x: -0.85, y: 3.35, z: 0.55 };
const BACK_COURT_HIT = { x: 7.8, y: 0.24, z: 0.8 };
const REBOUND_PEAK = { x: 11.2, y: 3.2, z: 0.9 };
const BALL_REST_BACK = { x: 12.6, y: 0.24, z: 1.0 };

const SUBTITLE_CUES = [
  [0.8, 5.4, 'En el silencio del gimnasio, las luces despiertan una a una.'],
  [5.6, 10.2, 'El parqué aguarda… el partido está a punto de comenzar.'],
  [10.6, 13.8, 'Dos pasos firmes. Un solo impulso.'],
  [14.2, 19.6, 'Respira hondo, Pompompurin. Siente el ritmo de tu corazón.'],
  [20.2, 25.2, 'Con mirada serena, Badtz-Maru domina el balón entre sus manos.'],
  [25.7, 30.2, 'Sobre la red, Cinnamoroll vuela atento hacia su puesto de árbitro.'],
  [30.7, 33.7, 'Desde el banquillo, el Caballerito observa en silencio.'],
  [34.2, 39.2, 'Al otro lado, Piplup y Keroppi alzan un muro decidido.'],
  [39.7, 43.7, 'El tiempo se tensa… Badtz-Maru lee cada centímetro de la cancha.'],
  [44.2, 47.8, '¡Ahora! ¡Cruza la pista con toda tu fuerza!'],
  [48.2, 53.2, 'Una colocación perfecta corta el aire hacia lo más alto.'],
  [53.7, 58.6, '¡Salta más allá de la red!'],
  [58.8, 63.7, 'Por un latido eterno, el mundo entero se detiene en el cielo…'],
  [63.9, 67.6, '¡IMAGINACIÓN! ¡Vuela y remata!'],
  [68.2, 74.2, 'El disparo atraviesa el bloqueo y sacude toda la cancha.'],
  [74.7, 81.5, 'Un mismo sueño nos une bajo las luces de SMORS CAFE.'],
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

function lerpAngle(a, b, t) {
  const diff = ((((b - a) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  return a + diff * t;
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

function blinkEnvelope(t, cutTime, halfWidth = BLINK_HALF_WIDTH, peak = 0.78) {
  const dist = Math.abs(t - cutTime);
  if (dist >= halfWidth) return 0;
  const norm = 1 - dist / halfWidth;
  return peak * smoothstep(0, 1, norm);
}

function getSubtitle(t) {
  if (t >= SKY_REVEAL_TIME) return '';
  for (let i = 0; i < SUBTITLE_CUES.length; i++) {
    const cue = SUBTITLE_CUES[i];
    if (t >= cue[0] && t < cue[1]) return cue[2];
  }
  return '';
}

function computeShakeAmount(t) {
  if (t < 59.5 || t >= ACT4_END) return 0;
  if (t < SPIKE_IMPACT_TIME) {
    return smoothstep(59.5, 63.85, t) * 0.04;
  }
  const decay = 0.30 * Math.exp(-(t - SPIKE_IMPACT_TIME) * 3.2);
  const settle = 1.0 - smoothstep(67.2, ACT4_END, t);
  return decay * settle;
}

function computeGymLightLevel(t) {
  // 0.0 – 10.5s: dramatic overhead gym light banks clicking on one by one
  if (t < SHOT1A_END) {
    const s1 = smoothstep(1.8, 2.15, t);
    const s2 = smoothstep(4.2, 4.55, t);
    const s3 = smoothstep(6.6, 6.95, t);
    const s4 = smoothstep(8.7, 9.2, t);
    return 0.15 + s1 * 0.25 + s2 * 0.24 + s3 * 0.19 + s4 * 0.17; // 0.15 -> 1.00
  }
  // Brief celebratory flash swell on spike impact
  if (t >= SPIKE_IMPACT_TIME && t < 66.2) {
    const dt = t - SPIKE_IMPACT_TIME;
    return 1.0 + 0.28 * Math.exp(-dt * 2.8);
  }
  // 74.5 – 82.0s: grand warm-lit full gymnasium tableau
  if (t >= SHOT5A_END) {
    return lerp(1.0, 1.25, smoothstep(SHOT5A_END, SHOT5A_END + 1.4, t));
  }
  return 1.0;
}

function computeFootstepDust(t) {
  // Sprint approach (44.0 – 48.0s): synchronized with 5 footstrikes
  if (t >= SHOT3B_END && t < ACT3_END) {
    const u = (t - SHOT3B_END) / (ACT3_END - SHOT3B_END);
    return 0.38 + 0.62 * Math.abs(Math.sin(u * Math.PI * 5));
  }
  // Plant dust puff as Pompompurin coils into takeoff crouch
  if (t >= ACT3_END && t < 48.75) {
    return smoothstep(ACT3_END, 48.06, t) * (1.0 - smoothstep(48.16, 48.75, t)) * 0.85;
  }
  // Explosive launch burst right at leap initiation (53.5s)
  if (t >= SHOT4A_END && t < 54.45) {
    return smoothstep(SHOT4A_END, 53.56, t) * (1.0 - smoothstep(53.68, 54.45, t));
  }
  // Landing dust puff (66.2s)
  if (t >= 66.15 && t < 67.25) {
    return smoothstep(66.15, 66.22, t) * (1.0 - smoothstep(66.35, 67.25, t)) * 0.85;
  }
  return 0;
}

function computeNetImpact(t) {
  if (t < SPIKE_IMPACT_TIME || t >= ACT4_END) return 0;
  const dt = t - SPIKE_IMPACT_TIME;
  return clamp01(smoothstep(0.0, 0.09, dt) * Math.exp(-dt * 1.95));
}

// =========================================================================
// Shared World & Choreography Contract
// =========================================================================

export function getPompompurinState(rawT) {
  const t = sanitizeTime(rawT);

  // 0.0 – 14.0s: standing ready
  if (t < ACT1_END) {
    return {
      x: -5.6,
      y: 0.0,
      z: 1.8,
      rotY: Math.PI * 0.48,
      mode: 'idle',
      phase: 0,
    };
  }

  // 14.0 – 44.0s: breathing deeply before sprint
  if (t < SHOT3B_END) {
    return {
      x: -5.6,
      y: 0.0,
      z: 1.8,
      rotY: Math.PI * 0.48,
      mode: 'breathe',
      phase: ((t - ACT1_END) % 4.0) / 4.0,
    };
  }

  // 44.0 – 48.0s: explosive sprint approach
  if (t < ACT3_END) {
    const u = (t - SHOT3B_END) / (ACT3_END - SHOT3B_END);
    return {
      x: lerp(-5.6, -2.2, u),
      y: Math.abs(Math.sin(u * Math.PI * 5)) * 0.16,
      z: lerp(1.8, 0.9, u),
      rotY: Math.PI * 0.45,
      mode: 'run',
      phase: u,
    };
  }

  // 48.0 – 53.5s: coiled pre-jump stance facing net as set arcs overhead
  if (t < SHOT4A_END) {
    return {
      x: -2.2,
      y: 0.0,
      z: 0.9,
      rotY: Math.PI * 0.45,
      mode: 'breathe',
      phase: 0,
    };
  }

  // 53.5 – 64.0s: progressive slow-motion leap (0.35x near apex)
  if (t < SPIKE_IMPACT_TIME) {
    const u = (t - SHOT4A_END) / (SPIKE_IMPACT_TIME - SHOT4A_END);
    return {
      x: lerp(-2.2, -1.18, easeOutCubic(u)),
      y: 2.58 * (1 - Math.pow(1 - u, 2.2)),
      z: lerp(0.9, 0.62, u),
      rotY: Math.PI * 0.45,
      mode: 'spike',
      phase: lerp(0.0, 0.85, u),
    };
  }

  // 64.0 – 66.2s: spike strike & descend to court floor
  if (t < 66.2) {
    const u = (t - SPIKE_IMPACT_TIME) / (66.2 - SPIKE_IMPACT_TIME);
    return {
      x: lerp(-1.18, -0.78, u),
      y: lerp(2.58, 0.0, u * u),
      z: lerp(0.62, 0.5, u),
      rotY: Math.PI * 0.45,
      mode: 'spike',
      phase: lerp(0.85, 1.0, clamp01(u * 2.5)),
    };
  }

  // 66.2 – 91.0s: landed heroic match pose
  return {
    x: -0.78,
    y: 0.0,
    z: 0.5,
    rotY: Math.PI * 0.45,
    mode: 'idle',
    phase: 0,
  };
}

export function getBadtzMaruState(rawT) {
  const t = sanitizeTime(rawT);

  if (t >= SHOT2A_END && t < SHOT2B_END) {
    return {
      x: BADTZ_POS.x,
      y: BADTZ_POS.y,
      z: BADTZ_POS.z,
      rotY: BADTZ_POS.rotY,
      mode: 'spinBall',
      phase: clamp01((t - SHOT2A_END) / (SHOT2B_END - SHOT2A_END)),
    };
  }

  if (t >= SHOT3A_END && t < 48.5) {
    return {
      x: BADTZ_POS.x,
      y: BADTZ_POS.y,
      z: BADTZ_POS.z,
      rotY: BADTZ_POS.rotY,
      mode: 'set',
      phase: clamp01((t - 45.0) / 3.5),
    };
  }

  return {
    x: BADTZ_POS.x,
    y: BADTZ_POS.y,
    z: BADTZ_POS.z,
    rotY: BADTZ_POS.rotY,
    mode: 'idle',
    phase: 0,
  };
}

export function getCinnamorollState(rawT) {
  const t = sanitizeTime(rawT);

  // 0.0 – 25.5s: hovering off to the right side of the court
  if (t < SHOT2B_END) {
    return {
      x: CINNAMOROLL_START.x,
      y: CINNAMOROLL_START.y + Math.sin(t * 2.0) * 0.15,
      z: CINNAMOROLL_START.z,
      rotY: CINNAMOROLL_START.rotY,
      mode: 'float',
      phase: (t % 2.0) / 2.0,
    };
  }

  // 25.5 – 30.5s: soaring smoothly over the net (+1.1m arc) to referee stand
  if (t < SHOT2C_END) {
    const uLin = clamp01((t - SHOT2B_END) / (SHOT2C_END - SHOT2B_END));
    const u = easeInOutSine(uLin);
    const x = lerp(CINNAMOROLL_START.x, CINNAMOROLL_REF.x, u);
    const z = lerp(CINNAMOROLL_START.z, CINNAMOROLL_REF.z, u);
    const startBob = (1.0 - smoothstep(0.0, 0.22, uLin)) * Math.sin(SHOT2B_END * 2.0) * 0.15;
    const endBob = smoothstep(0.78, 1.0, uLin) * Math.sin(SHOT2C_END * 2.2) * 0.16;
    const y = lerp(CINNAMOROLL_START.y, CINNAMOROLL_REF.y, u) + Math.sin(u * Math.PI) * 1.1 + startBob + endBob;

    const flightYaw = Math.atan2(
      CINNAMOROLL_REF.x - CINNAMOROLL_START.x,
      CINNAMOROLL_REF.z - CINNAMOROLL_START.z,
    );
    const turnIn = smoothstep(0.0, 0.22, uLin);
    const turnOut = smoothstep(0.78, 1.0, uLin);
    const rotY = turnOut > 0
      ? lerpAngle(flightYaw, CINNAMOROLL_REF.rotY, turnOut)
      : lerpAngle(CINNAMOROLL_START.rotY, flightYaw, turnIn);

    return {
      x,
      y,
      z,
      rotY,
      mode: 'float',
      phase: uLin,
    };
  }

  // 30.5 – 91.0s: hovering referee above stand
  return {
    x: CINNAMOROLL_REF.x,
    y: CINNAMOROLL_REF.y + Math.sin(t * 2.2) * 0.16,
    z: CINNAMOROLL_REF.z,
    rotY: CINNAMOROLL_REF.rotY,
    mode: 'referee',
    phase: 0,
  };
}

export function getDefenderStates(rawT) {
  const t = sanitizeTime(rawT);
  const rotY = -Math.PI / 2;

  if (t < ACT2_END) {
    return {
      piplup: { x: 1.15, y: 0.0, z: -0.45, rotY, mode: 'idle', phase: 0 },
      keroppi: { x: 1.15, y: 0.0, z: 1.35, rotY, mode: 'idle', phase: 0 },
    };
  }

  // 34.0 – 56.0s: locked defensive crouch
  if (t < 56.0) {
    const prepPhase = lerp(0.0, 0.22, clamp01((t - ACT2_END) / 10.0));
    return {
      piplup: { x: 1.15, y: 0.0, z: -0.45, rotY, mode: 'block', phase: prepPhase },
      keroppi: { x: 1.15, y: 0.0, z: 1.35, rotY, mode: 'block', phase: prepPhase },
    };
  }

  // 56.0 – 66.2s: twin jump block peaking y = 1.15 at t = 63.4 – 64.0s
  if (t < 66.2) {
    const u = clamp01((t - 56.0) / (66.2 - 56.0));
    const conv = easeOutCubic(clamp01((t - 56.0) / 6.2));
    const x = lerp(1.15, 0.85, conv);
    const pipZ = lerp(-0.45, -0.05, conv);
    const kerZ = lerp(1.35, 1.05, conv);

    let y;
    if (t < 63.4) {
      const up = clamp01((t - 56.0) / (63.4 - 56.0));
      y = 1.15 * (1 - Math.pow(1 - up, 2.2));
    } else if (t < SPIKE_IMPACT_TIME) {
      y = 1.15;
    } else {
      const down = clamp01((t - SPIKE_IMPACT_TIME) / (66.2 - SPIKE_IMPACT_TIME));
      y = lerp(1.15, 0.0, down * down);
    }

    const phase = lerp(0.25, 1.0, u);
    return {
      piplup: { x, y, z: pipZ, rotY, mode: 'block', phase },
      keroppi: { x, y, z: kerZ, rotY, mode: 'block', phase },
    };
  }

  // 66.2 – 91.0s: landed ready stance
  return {
    piplup: { x: 1.15, y: 0.0, z: -0.45, rotY, mode: 'idle', phase: 0 },
    keroppi: { x: 1.15, y: 0.0, z: 1.35, rotY, mode: 'idle', phase: 0 },
  };
}

export function getBallState(rawT) {
  const t = sanitizeTime(rawT);

  // 82.0 – 91.0s: hidden during sky reveal
  if (t >= SKY_REVEAL_TIME) {
    return {
      x: BALL_REST_BACK.x,
      y: BALL_REST_BACK.y,
      z: BALL_REST_BACK.z,
      spin: 0,
      visible: false,
      speedStreak: 0,
    };
  }

  // 0.0 – 20.0s: resting on floor near Badtz-Maru
  if (t < SHOT2A_END) {
    return {
      x: -1.1,
      y: 0.24,
      z: -0.8,
      spin: 0,
      visible: true,
      speedStreak: 0,
    };
  }

  // 20.0 – 25.5s: spinning smoothly above Badtz-Maru's flipper
  if (t < SHOT2B_END) {
    return {
      x: -1.32,
      y: 1.25 + Math.sin(t * 8.0) * 0.02,
      z: -0.18,
      spin: t * 18.0,
      visible: true,
      speedStreak: 0,
    };
  }

  // 25.5 – 39.5s: quiet beside Badtz-Maru
  if (t < SHOT3A_END) {
    return {
      x: -1.1,
      y: 0.24,
      z: -0.8,
      spin: 0,
      visible: true,
      speedStreak: 0,
    };
  }

  // 39.5 – 48.0s: incoming pass arc arriving at Badtz-Maru's hands
  if (t < ACT3_END) {
    const u = clamp01((t - SHOT3A_END) / (ACT3_END - SHOT3A_END));
    const x = lerp(-7.2, -1.55, u);
    const z = lerp(1.6, -0.45, u);
    const y = lerp(1.1, 1.85, u) + 4.0 * u * (1 - u) * 1.725; // peak ~3.20m
    return {
      x,
      y,
      z,
      spin: (t - SHOT3A_END) * 6.0,
      visible: true,
      speedStreak: 0,
    };
  }

  // 48.0 – 64.0s: high precision set arc peaking ~4.4m, slowing into apex (-0.85, 3.35, 0.55)
  if (t < SPIKE_IMPACT_TIME) {
    const uLin = clamp01((t - ACT3_END) / (SPIKE_IMPACT_TIME - ACT3_END));
    const u = 1.0 - Math.pow(1.0 - uLin, 2.0);
    const x = lerp(-1.55, SPIKE_APEX_BALL.x, u);
    const z = lerp(-0.45, SPIKE_APEX_BALL.z, u);
    const y = lerp(1.85, SPIKE_APEX_BALL.y, u) + 4.0 * u * (1 - u) * 1.8; // peak 4.40m
    return {
      x,
      y,
      z,
      spin: 8.5 * 6.0 + u * 42.0,
      visible: true,
      speedStreak: 0,
    };
  }

  // 64.0 – 70.5s: explosive spike rocketing between blockers to back court
  if (t < 70.5) {
    const u = clamp01((t - SPIKE_IMPACT_TIME) / (70.5 - SPIKE_IMPACT_TIME));
    return {
      x: lerp(SPIKE_APEX_BALL.x, BACK_COURT_HIT.x, u),
      y: lerp(SPIKE_APEX_BALL.y, BACK_COURT_HIT.y, u),
      z: lerp(SPIKE_APEX_BALL.z, BACK_COURT_HIT.z, u),
      spin: 8.5 * 6.0 + 42.0 + (t - SPIKE_IMPACT_TIME) * 34.0,
      visible: true,
      speedStreak: lerp(1.0, 0.5, u),
    };
  }

  // 70.5 – 74.5s: high dramatic rebound arc up to (+11.2, 3.2, +0.9)
  if (t < SHOT5A_END) {
    const u = clamp01((t - 70.5) / (SHOT5A_END - 70.5));
    return {
      x: lerp(BACK_COURT_HIT.x, REBOUND_PEAK.x, u),
      y: lerp(BACK_COURT_HIT.y, REBOUND_PEAK.y, easeOutCubic(u)) + 4.0 * u * (1 - u) * 1.15,
      z: lerp(BACK_COURT_HIT.z, REBOUND_PEAK.z, u),
      spin: 8.5 * 6.0 + 42.0 + 6.5 * 34.0 + (t - 70.5) * 12.0,
      visible: true,
      speedStreak: lerp(0.5, 0.0, smoothstep(0.0, 0.85, u)),
    };
  }

  // 74.5 – 82.0s: gentle drop off-court onto far floor so nothing hangs frozen in tableau
  const settleU = clamp01((t - SHOT5A_END) / 2.6);
  return {
    x: lerp(REBOUND_PEAK.x, BALL_REST_BACK.x, settleU),
    y: lerp(REBOUND_PEAK.y, BALL_REST_BACK.y, settleU * settleU),
    z: lerp(REBOUND_PEAK.z, BALL_REST_BACK.z, settleU),
    spin: (1.0 - settleU) * 12.0,
    visible: true,
    speedStreak: 0,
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

  // Act 4B (53.5 – 68.0s): Dramatic climbing orbit framing Pompompurin,
  // hovering ball, and twin blockers' hands inside BOTH 16:9 and 9:19.5.
  // Starts smoothly near the end of Badtz-Maru's high set shot.
  const spikePosCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-1.35, 1.55, 6.2),
      new THREE.Vector3(-0.65, 2.05, 7.15),
      new THREE.Vector3(-0.18, 2.45, 7.65),
      new THREE.Vector3(0.08, 2.62, 7.75),
      new THREE.Vector3(1.15, 2.38, 7.55),
    ],
    false,
    'centripetal',
  );

  // Act 5A (68.0 – 74.5s): Dynamic aerial travelling chasing the spiked ball
  const chasePosCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(2.8, 3.6, 6.8),
      new THREE.Vector3(5.6, 3.2, 6.9),
      new THREE.Vector3(8.8, 3.7, 7.1),
      new THREE.Vector3(10.6, 4.1, 6.4),
    ],
    false,
    'centripetal',
  );

  function sampleCamera(t, pos, target) {
    // -----------------------------------------------------------------------
    // Act 1 (0.0 – 14.0s): Intro seca
    // -----------------------------------------------------------------------
    // 0.0 – 10.5s: Tense near-static wide gym shot as lights click on
    if (t < SHOT1A_END) {
      const u = easeInOutSine(clamp01(t / SHOT1A_END));
      pos.set(
        lerp(8.5, 7.6, u),
        lerp(3.2, 2.95, u),
        lerp(7.8, 7.45, u),
      );
      target.set(0.0, 2.2, -1.5);
      return lerp(48.0, 46.5, u);
    }

    // 10.5 – 14.0s: Crisp low floor-level close-up on Pompompurin's sneakers
    if (t < ACT1_END) {
      const u = easeInOutSine(clamp01((t - SHOT1A_END) / (ACT1_END - SHOT1A_END)));
      pos.set(
        lerp(-4.45, -4.65, u),
        lerp(0.32, 0.28, u),
        lerp(3.1, 2.88, u),
      );
      target.set(-5.6, 0.22, 1.8);
      return 34.0;
    }

    // -----------------------------------------------------------------------
    // Act 2 (14.0 – 34.0s): Verso / construcción
    // -----------------------------------------------------------------------
    // 14.0 – 20.0s: Low travelling on Pompompurin breathing deeply
    if (t < SHOT2A_END) {
      const u = easeInOutSine(clamp01((t - ACT1_END) / (SHOT2A_END - ACT1_END)));
      pos.set(
        lerp(-3.55, -3.15, u),
        lerp(0.72, 0.92, u),
        lerp(4.45, 3.95, u),
      );
      target.set(-5.6, 0.92, 1.8);
      return lerp(40.0, 38.0, u);
    }

    // 20.0 – 25.5s: Badtz-Maru spinning the volleyball with serious gaze
    if (t < SHOT2B_END) {
      const u = easeInOutSine(clamp01((t - SHOT2A_END) / (SHOT2B_END - SHOT2A_END)));
      pos.set(
        lerp(0.35, -0.05, u),
        lerp(1.22, 1.18, u),
        lerp(2.55, 2.25, u),
      );
      target.set(-1.52, 1.08, -0.40);
      return 38.0;
    }

    // 25.5 – 30.5s: Smooth aerial tracking following Cinnamoroll over the net
    if (t < SHOT2C_END) {
      const c = getCinnamorollState(t);
      const u = easeInOutSine(clamp01((t - SHOT2B_END) / (SHOT2C_END - SHOT2B_END)));
      pos.set(
        lerp(5.2, 2.4, u),
        lerp(4.1, 3.85, u),
        lerp(5.8, -0.4, u),
      );
      target.set(c.x, c.y, c.z);
      return 42.0;
    }

    // 30.5 – 34.0s: Quiet atmospheric close-up of Hollow Knight on the bench
    if (t < ACT2_END) {
      const u = easeInOutSine(clamp01((t - SHOT2C_END) / (ACT2_END - SHOT2C_END)));
      pos.set(
        lerp(-1.85, -2.08, u),
        lerp(1.24, 1.16, u),
        lerp(3.65, 3.92, u),
      );
      target.set(HOLLOW_KNIGHT_POS.x, 0.92, HOLLOW_KNIGHT_POS.z);
      return 38.0;
    }

    // -----------------------------------------------------------------------
    // Act 3 (34.0 – 48.0s): Pre-coro / tensión (faster cuts!)
    // -----------------------------------------------------------------------
    // 34.0 – 39.5s: Piplup & Keroppi twin defensive stance
    // Pulled back cleanly along sightline so neither clips on 9:19.5 mobile.
    if (t < SHOT3A_END) {
      const u = easeInOutSine(clamp01((t - ACT2_END) / (SHOT3A_END - ACT2_END)));
      pos.set(
        lerp(-4.85, -4.35, u),
        lerp(1.48, 1.54, u),
        lerp(5.35, 4.95, u),
      );
      target.set(1.15, 1.08, 0.45);
      return 48.0;
    }

    // 39.5 – 44.0s: Badtz-Maru focused pre-set stance
    if (t < SHOT3B_END) {
      const u = easeInOutSine(clamp01((t - SHOT3A_END) / (SHOT3B_END - SHOT3A_END)));
      pos.set(
        lerp(0.55, 0.32, u),
        lerp(1.25, 1.38, u),
        lerp(2.78, 2.55, u),
      );
      target.set(BADTZ_POS.x, 1.1, BADTZ_POS.z);
      return 39.0;
    }

    // 44.0 – 48.0s: Dynamic low tracking shot following Pompompurin's sprint
    if (t < ACT3_END) {
      const p = getPompompurinState(t);
      const u = clamp01((t - SHOT3B_END) / (ACT3_END - SHOT3B_END));
      pos.set(p.x + lerp(1.5, 1.25, u), lerp(0.88, 1.12, u), p.z + lerp(4.2, 4.65, u));
      target.set(p.x, p.y + 0.9, p.z);
      return 42.0;
    }

    // -----------------------------------------------------------------------
    // Act 4 (48.0 – 68.0s): Estribillo / clímax
    // -----------------------------------------------------------------------
    // 48.0 – 53.5s: Badtz-Maru high set arcing upward
    if (t < SHOT4A_END) {
      const ball = getBallState(t);
      const u = easeInOutSine(clamp01((t - ACT3_END) / (SHOT4A_END - ACT3_END)));
      const lift = smoothstep(48.1, 52.8, t);
      pos.set(
        lerp(0.55, -0.35, u),
        lerp(1.22, 1.75, u),
        lerp(3.25, 5.15, u),
      );
      target.set(
        lerp(BADTZ_POS.x, ball.x, lift),
        lerp(1.35, ball.y, lift),
        lerp(BADTZ_POS.z, ball.z, lift),
      );
      return lerp(40.0, 44.0, lift);
    }

    // 53.5 – 68.0s: Climbing slow-mo orbit aligning Pompompurin + ball + blockers
    if (t < ACT4_END) {
      const p = getPompompurinState(t);
      let curveU;
      let fov;
      if (t < SPIKE_IMPACT_TIME) {
        const uLeap = clamp01((t - SHOT4A_END) / (SPIKE_IMPACT_TIME - SHOT4A_END));
        curveU = lerp(0.0, 0.72, 0.3 * uLeap + 0.7 * easeInOutSine(uLeap));
        fov = lerp(47.0, 52.0, smoothstep(0.0, 0.85, uLeap));
      } else {
        const uStrike = clamp01((t - SPIKE_IMPACT_TIME) / (ACT4_END - SPIKE_IMPACT_TIME));
        curveU = lerp(0.72, 1.0, easeOutCubic(uStrike));
        fov = lerp(52.0, 50.0, smoothstep(0.0, 0.65, uStrike));
      }

      spikePosCurve.getPointAt(curveU, pos);

      // Frame Pompompurin + ball + blockers' outstretched hands together at apex
      const apexBlend = smoothstep(57.2, 62.6, t) * (1.0 - smoothstep(65.6, 67.6, t));
      const postFollow = smoothstep(64.2, 67.6, t);
      target.set(
        lerp(lerp(p.x, -0.18, apexBlend), 0.35, postFollow),
        lerp(lerp(p.y + 1.15, 2.35, apexBlend), 1.65, postFollow),
        lerp(lerp(p.z, 0.50, apexBlend), 0.55, postFollow),
      );
      return fov;
    }

    // -----------------------------------------------------------------------
    // Act 5 (68.0 – 82.0s): Resolución dinámica
    // -----------------------------------------------------------------------
    // 68.0 – 74.5s: Dynamic aerial travelling chasing spiked ball to back court
    if (t < SHOT5A_END) {
      const ball = getBallState(t);
      const uLin = clamp01((t - ACT4_END) / (SHOT5A_END - ACT4_END));
      const u = 0.25 * uLin + 0.75 * easeInOutSine(uLin);
      chasePosCurve.getPointAt(u, pos);
      target.set(ball.x, Math.max(0.65, ball.y), ball.z);
      return lerp(46.0, 44.0, u);
    }

    // 74.5 – 82.0s: Grand warm-lit full gymnasium wide shot (all 6 characters)
    if (t < ACT5_END) {
      const u = easeInOutSine(clamp01((t - SHOT5A_END) / (ACT5_END - SHOT5A_END)));
      pos.set(
        lerp(11.4, 10.6, u),
        lerp(4.45, 4.15, u),
        lerp(7.55, 7.25, u),
      );
      target.set(-0.95, 1.35, 0.55);
      return lerp(54.0, 52.0, u);
    }

    // -----------------------------------------------------------------------
    // Act 6 (82.0 – 91.0s): Outro / título — clerestory sky reveal
    // -----------------------------------------------------------------------
    const uLin = clamp01((t - SKY_REVEAL_TIME) / (CINEMATIC_DURATION - SKY_REVEAL_TIME));
    const u = 0.28 * uLin + 0.72 * easeInOutSine(uLin);
    pos.set(0.0, lerp(2.0, 5.2, u), lerp(12.0, 5.0, u));
    target.set(0.0, 28.0, -60.0);
    return lerp(48.0, 50.0, u);
  }

  function evaluate(rawT) {
    const t = sanitizeTime(rawT);
    const act =
      t < ACT1_END
        ? 1
        : t < ACT2_END
          ? 2
          : t < ACT3_END
            ? 3
            : t < ACT4_END
              ? 4
              : t < ACT5_END
                ? 5
                : 6;

    const showSkyReveal = t >= SKY_REVEAL_TIME;
    const gymLightLevel = computeGymLightLevel(t);

    // Progressive slow-mo dipping cleanly to 0.35x near apex (58.0 – 63.9s)
    const slowIn = smoothstep(54.5, 58.0, t);
    const slowOut = t >= SPIKE_IMPACT_TIME ? 1.0 : smoothstep(63.88, SPIKE_IMPACT_TIME, t);
    const slowMoFactor = lerp(1.0, 0.35, slowIn * (1.0 - slowOut));

    const shakeAmount = computeShakeAmount(t);

    const flashWhite = Math.max(
      smoothstep(63.94, 64.01, t) * (1.0 - smoothstep(64.04, 64.42, t)) * 0.72,
      smoothstep(81.65, SKY_REVEAL_TIME, t) * (1.0 - smoothstep(82.08, 82.85, t)) * 0.85,
    );

    const openFade = 1.0 - smoothstep(0.0, 1.1, t);
    const endFade = smoothstep(89.4, CINEMATIC_DURATION, t);
    const cutFade = Math.max(
      blinkEnvelope(t, SHOT1A_END),
      blinkEnvelope(t, ACT1_END),
      blinkEnvelope(t, SHOT2A_END),
      blinkEnvelope(t, SHOT2B_END),
      blinkEnvelope(t, SHOT2C_END),
      blinkEnvelope(t, ACT2_END),
      blinkEnvelope(t, SHOT3A_END),
      blinkEnvelope(t, SHOT3B_END),
      blinkEnvelope(t, ACT3_END),
      blinkEnvelope(t, SHOT4A_END),
      blinkEnvelope(t, ACT4_END),
      blinkEnvelope(t, SHOT5A_END),
    );
    const fadeBlack = clamp01(Math.max(openFade, endFade, cutFade));

    const titleOpacity = smoothstep(83.4, 84.8, t) * (1.0 - smoothstep(88.6, 89.8, t));
    const audioVolume = 1.0 - smoothstep(87.5, CINEMATIC_DURATION, t);
    const impactProgress = t < SPIKE_IMPACT_TIME ? 0 : clamp01((t - SPIKE_IMPACT_TIME) / 1.4);
    const netImpact = computeNetImpact(t);
    const footstepDust = computeFootstepDust(t);

    return {
      act,
      showSkyReveal,
      gymLightLevel,
      slowMoFactor,
      shakeAmount,
      flashWhite,
      fadeBlack,
      titleOpacity,
      audioVolume,
      impactProgress,
      netImpact,
      footstepDust,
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

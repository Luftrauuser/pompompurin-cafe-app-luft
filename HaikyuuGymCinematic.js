// =========================================================================
// SMORS CAFE — HaikyuuGymCinematic.js (91.0 s)
// =========================================================================
// Cinemática modular ES6 en Three.js: épico remate de voleibol en un
// gimnasio bañado por el sol al estilo anime deportivo, protagonizada por
// Pompompurin, Badtz-Maru, Piplup, Keroppi, Cinnamoroll árbitro y
// El Caballerito de Hollow Knight en la banca.
//
// API pública:
//   const cine = new HaikyuuGymCinematic({ onComplete });
//   cine.init(scene, camera, renderer);
//   cine.play(DEFAULT_AUDIO_URL, { tapAnywhereToSkip, silentAutoplayFallback });
//   cine.update(deltaTime);
//   cine.skip();
//   cine.stop(skipped);

import * as THREE from 'three';
import { createToonGradientMap, createHaikyuuGymEnvironment } from './haikyuu-court-lighting.js';
import { createHaikyuuCast, animateHaikyuuCharacter } from './haikyuu-characters.js';
import {
  CINEMATIC_DURATION,
  SPIKE_IMPACT_TIME,
  getPompompurinState,
  getBadtzMaruState,
  getCinnamorollState,
  getBallState,
  getDefenderStates,
  createHaikyuuTimeline,
} from './haikyuu-camera-timeline.js';
import { DEFAULT_AUDIO_URL, createHaikyuuAudioUI } from './haikyuu-audio-ui.js';

function clamp01(value) {
  if (!Number.isFinite(value)) return 0;
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

function applyEntityTransform(obj, state) {
  if (!obj || !state) return;

  if (state.visible !== undefined) {
    obj.visible = Boolean(state.visible);
  }

  if (Array.isArray(state.pos)) {
    obj.position.set(state.pos[0] || 0, state.pos[1] || 0, state.pos[2] || 0);
  } else if (state.pos && typeof state.pos === 'object') {
    obj.position.set(state.pos.x || 0, state.pos.y || 0, state.pos.z || 0);
  } else if (state.position && typeof state.position === 'object') {
    obj.position.set(state.position.x || 0, state.position.y || 0, state.position.z || 0);
  } else {
    if (Number.isFinite(state.x)) obj.position.x = state.x;
    if (Number.isFinite(state.y)) obj.position.y = state.y;
    if (Number.isFinite(state.z)) obj.position.z = state.z;
  }

  if (state.rotation && typeof state.rotation === 'object') {
    if (Number.isFinite(state.rotation.x)) obj.rotation.x = state.rotation.x;
    if (Number.isFinite(state.rotation.y)) obj.rotation.y = state.rotation.y;
    if (Number.isFinite(state.rotation.z)) obj.rotation.z = state.rotation.z;
    return;
  }

  const rx = Number.isFinite(state.pitch) ? state.pitch
    : Number.isFinite(state.rotX) ? state.rotX : null;
  const ry = Number.isFinite(state.yaw) ? state.yaw
    : Number.isFinite(state.heading) ? state.heading
    : Number.isFinite(state.rotY) ? state.rotY
    : Number.isFinite(state.rotationY) ? state.rotationY : null;
  const rz = Number.isFinite(state.roll) ? state.roll
    : Number.isFinite(state.bank) ? state.bank
    : Number.isFinite(state.rotZ) ? state.rotZ : null;

  if (rx !== null) obj.rotation.x = rx;
  if (ry !== null) obj.rotation.y = ry;
  if (rz !== null) obj.rotation.z = rz;
}

function disposeObjectTree(root, disposedSet) {
  if (!root || typeof root.traverse !== 'function') return;
  root.traverse((node) => {
    if (node.geometry && typeof node.geometry.dispose === 'function' && !disposedSet.has(node.geometry)) {
      disposedSet.add(node.geometry);
      try { node.geometry.dispose(); } catch {}
    }
    const mats = Array.isArray(node.material) ? node.material : node.material ? [node.material] : [];
    for (const mat of mats) {
      if (!mat || disposedSet.has(mat)) continue;
      disposedSet.add(mat);
      for (const value of Object.values(mat)) {
        if (value && value.isTexture && typeof value.dispose === 'function' && !disposedSet.has(value)) {
          disposedSet.add(value);
          try { value.dispose(); } catch {}
        }
      }
      if (typeof mat.dispose === 'function') {
        try { mat.dispose(); } catch {}
      }
    }
  });
}

export class HaikyuuGymCinematic {
  constructor(options = {}) {
    this.onComplete = typeof options.onComplete === 'function' ? options.onComplete : () => {};
    this.onBeforeStart = typeof options.onBeforeStart === 'function' ? options.onBeforeStart : null;
    this.onAfterEnd = typeof options.onAfterEnd === 'function' ? options.onAfterEnd : null;
    this.defaultAudioUrl = options.defaultAudioUrl || DEFAULT_AUDIO_URL;

    this.scene = null;
    this.camera = null;
    this.renderer = null;

    this._active = false;
    this._finishing = false;
    this._toonMap = null;
    this._env = null;
    this._cast = null;
    this._timeline = null;
    this._audioUI = null;

    // Respaldo del estado previo de escena y cámara (sin mutar renderer)
    this._savedBackground = null;
    this._savedFog = null;
    this._savedVisibility = [];
    this._savedCamPos = new THREE.Vector3();
    this._savedCamQuat = new THREE.Quaternion();
    this._savedCamFov = 39;

    // Atmósferas: gimnasio tenso en penumbra -> gimnasio soleado -> cielo anime luminoso
    this._dimGymBgColor = new THREE.Color('#241c1a');
    this._dimGymFogColor = new THREE.Color('#1f1816');
    this._dimGymFogDensity = 0.018;
    this._sunGymBgColor = new THREE.Color('#f0cfa8');
    this._sunGymFogColor = new THREE.Color('#e8c396');
    this._sunGymFogDensity = 0.014;
    this._gymBgColor = new THREE.Color('#241c1a');
    this._gymFog = new THREE.FogExp2('#1f1816', 0.018);
    this._skyBgColor = new THREE.Color('#64bdf8');
    this._skyFog = new THREE.FogExp2('#a8dcff', 0.004);
    this._isSkyMode = null;
    this._lastGymLightLevel = null;

    this._lastTime = 0;
  }

  init(scene, camera, renderer) {
    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;
    return this;
  }

  play(audioUrl = this.defaultAudioUrl, playOptions = {}) {
    if (!this.scene || !this.camera) {
      throw new Error('HaikyuuGymCinematic.init(scene, camera, renderer) debe llamarse antes de play().');
    }
    if (this._active) {
      this.stop(true);
    }

    const {
      tapAnywhereToSkip = false,
      silentAutoplayFallback = false,
    } = playOptions || {};

    this._active = true;
    this._finishing = false;
    this._isSkyMode = null;
    this._lastGymLightLevel = null;
    this._lastTime = 0;

    if (this.onBeforeStart) {
      try { this.onBeforeStart(); } catch {}
    }

    // 1. Guardar estado previo de escena y cámara (NO modificamos el renderer)
    this._savedBackground = this.scene.background;
    this._savedFog = this.scene.fog;
    this._savedVisibility = [];
    for (const child of this.scene.children) {
      this._savedVisibility.push({ obj: child, visible: child.visible });
      child.visible = false;
    }

    this._savedCamPos.copy(this.camera.position);
    this._savedCamQuat.copy(this.camera.quaternion);
    this._savedCamFov = this.camera.fov;

    // 2. Construir entorno del gimnasio, elenco y timeline
    this._toonMap = createToonGradientMap();
    this._env = createHaikyuuGymEnvironment(this._toonMap);
    this._cast = createHaikyuuCast(this._toonMap);
    this._timeline = createHaikyuuTimeline();

    // Montar los 6 personajes dentro de env.gymGroup para que desaparezcan en el sky reveal
    const castParent = this._env.gymGroup || this._env.root;
    if (castParent && this._cast) {
      const { badtzMaru, pompompurin, piplup, keroppi, cinnamoroll, hollowKnight } = this._cast;

      if (badtzMaru?.group) {
        castParent.add(badtzMaru.group);
      }
      if (pompompurin?.group) {
        castParent.add(pompompurin.group);
      }
      if (piplup?.group) {
        castParent.add(piplup.group);
      }
      if (keroppi?.group) {
        castParent.add(keroppi.group);
      }
      if (cinnamoroll?.group) {
        castParent.add(cinnamoroll.group);
      }
      if (hollowKnight?.group) {
        hollowKnight.group.position.set(-2.8, 0.42, 6.6);
        hollowKnight.group.rotation.set(0, Math.PI, 0);
        castParent.add(hollowKnight.group);
      }
    }

    this._applyAtmosphere(false, 0.15);
    this.scene.add(this._env.root);

    // 3. Arrancar audio y overlay cinematográfico
    this._audioUI = createHaikyuuAudioUI({
      duration: CINEMATIC_DURATION,
      tapAnywhereToSkip,
      silentAutoplayFallback,
      onSkip: () => this.skip(),
      onEnded: () => this.stop(false),
    });

    this._audioUI.play(audioUrl || this.defaultAudioUrl);

    // Aplicar estado inicial (t = 0) DESPUÉS de audioUI.play() para que
    // resetVisualState() nunca borre el primer frame del overlay.
    const initialMeta = this._timeline.evaluate(0);
    this._updateWorldState(0, 0, initialMeta);
    this._timeline.applyToCamera(0, this.camera);
    this._audioUI.setOverlayState(initialMeta);
  }

  _applyAtmosphere(showSkyReveal, gymLightLevel = 1.0) {
    const skyMode = Boolean(showSkyReveal);
    const rawLevel = Number.isFinite(gymLightLevel) ? gymLightLevel : 1.0;
    const mix = clamp01((rawLevel - 0.15) / 0.85);

    if (!skyMode) {
      if (this._lastGymLightLevel === null || Math.abs(mix - this._lastGymLightLevel) > 1e-4) {
        this._lastGymLightLevel = mix;
        this._gymBgColor.copy(this._dimGymBgColor).lerp(this._sunGymBgColor, mix);
        this._gymFog.color.copy(this._dimGymFogColor).lerp(this._sunGymFogColor, mix);
        this._gymFog.density = this._dimGymFogDensity + (this._sunGymFogDensity - this._dimGymFogDensity) * mix;
      }
    }

    if (this._isSkyMode !== skyMode) {
      this._isSkyMode = skyMode;
      if (this.scene) {
        this.scene.background = skyMode ? this._skyBgColor : this._gymBgColor;
        this.scene.fog = skyMode ? this._skyFog : this._gymFog;
      }
      if (this._env?.gymGroup) {
        this._env.gymGroup.visible = !skyMode;
      }
    }
  }

  _updateWorldState(t, dt, meta) {
    this._applyAtmosphere(meta?.showSkyReveal, meta?.gymLightLevel);

    if (this._cast) {
      const { badtzMaru, pompompurin, piplup, keroppi, cinnamoroll, hollowKnight } = this._cast;

      if (badtzMaru) {
        const badtzState = getBadtzMaruState(t);
        if (badtzMaru.group && badtzState) {
          applyEntityTransform(badtzMaru.group, badtzState);
        }
        animateHaikyuuCharacter(
          badtzMaru,
          badtzState?.mode || 'idle',
          t,
          Number.isFinite(badtzState?.phase) ? badtzState.phase : 0,
        );
      }

      if (pompompurin) {
        const purinState = getPompompurinState(t);
        if (pompompurin.group && purinState) {
          applyEntityTransform(pompompurin.group, purinState);
        }
        const mode = purinState?.mode || 'idle';
        const phase = Number.isFinite(purinState?.phase) ? purinState.phase : 0;
        animateHaikyuuCharacter(pompompurin, mode, t, phase);
      }

      const defenders = getDefenderStates(t) || {};
      if (piplup) {
        const piplupState = defenders.piplup;
        if (piplup.group && piplupState) {
          applyEntityTransform(piplup.group, piplupState);
        }
        animateHaikyuuCharacter(
          piplup,
          piplupState?.mode || 'idle',
          t,
          Number.isFinite(piplupState?.phase) ? piplupState.phase : 0,
        );
      }

      if (keroppi) {
        const keroppiState = defenders.keroppi;
        if (keroppi.group && keroppiState) {
          applyEntityTransform(keroppi.group, keroppiState);
        }
        animateHaikyuuCharacter(
          keroppi,
          keroppiState?.mode || 'idle',
          t,
          Number.isFinite(keroppiState?.phase) ? keroppiState.phase : 0,
        );
      }

      if (cinnamoroll) {
        const cinnState = getCinnamorollState(t);
        if (cinnamoroll.group && cinnState) {
          applyEntityTransform(cinnamoroll.group, cinnState);
        }
        animateHaikyuuCharacter(
          cinnamoroll,
          cinnState?.mode || 'referee',
          t,
          Number.isFinite(cinnState?.phase) ? cinnState.phase : 0,
        );
      }

      if (hollowKnight) {
        if (hollowKnight.group) {
          hollowKnight.group.position.set(-2.8, 0.42, 6.6);
          hollowKnight.group.rotation.set(0, Math.PI, 0);
        }
        animateHaikyuuCharacter(hollowKnight, 'bench', t, 0);
      }
    }

    const ballState = getBallState(t);
    if (this._env && typeof this._env.update === 'function') {
      this._env.update(t, dt, meta, ballState, SPIKE_IMPACT_TIME);
    }
  }

  update(deltaTime = 0.016) {
    if (!this._active || !this._audioUI || !this._timeline || !this._env) return;

    const dt = Math.min(0.1, Math.max(0, Number(deltaTime) || 0.016));
    const t = Math.max(0, Math.min(CINEMATIC_DURATION, this._audioUI.getTime(dt)));
    // getTime() puede invocar onEnded() -> stop(false) de forma reentrante al llegar a CINEMATIC_DURATION
    if (!this._active || !this._audioUI || !this._timeline || !this._env) return;
    this._lastTime = t;

    const meta = this._timeline.evaluate(t);
    this._updateWorldState(t, dt, meta);
    this._timeline.applyToCamera(t, this.camera);
    this._audioUI.setOverlayState(meta);

    if (t >= CINEMATIC_DURATION) {
      this.stop(false);
    }
  }

  skip() {
    this.stop(true);
  }

  stop(skipped = false) {
    if (!this._active || this._finishing) return;
    this._finishing = true;
    this._active = false;

    // 1. Detener audio y remover overlay
    if (this._audioUI) {
      try { this._audioUI.stop(); } catch {}
      try { this._audioUI.dispose(); } catch {}
      this._audioUI = null;
    }

    // 2. Desmontar jerarquía y liberar recursos GPU sin doble dispose
    const disposedSet = new Set();

    const detachCharGroup = (charObj) => {
      if (charObj?.group?.parent) charObj.group.parent.remove(charObj.group);
    };
    if (this._cast) {
      detachCharGroup(this._cast.badtzMaru);
      detachCharGroup(this._cast.pompompurin);
      detachCharGroup(this._cast.piplup);
      detachCharGroup(this._cast.keroppi);
      detachCharGroup(this._cast.cinnamoroll);
      detachCharGroup(this._cast.hollowKnight);
      if (typeof this._cast.dispose === 'function') {
        try { this._cast.dispose(); } catch {}
      } else {
        for (const entry of Object.values(this._cast)) {
          if (entry?.group) disposeObjectTree(entry.group, disposedSet);
        }
      }
      this._cast = null;
    }

    if (this._env) {
      if (this.scene && this._env.root?.parent === this.scene) {
        this.scene.remove(this._env.root);
      }
      if (typeof this._env.dispose === 'function') {
        try { this._env.dispose(); } catch {}
      } else if (this._env.root) {
        disposeObjectTree(this._env.root, disposedSet);
      }
      this._env = null;
    }

    if (this._toonMap) {
      if (!disposedSet.has(this._toonMap)) {
        disposedSet.add(this._toonMap);
        try { this._toonMap.dispose(); } catch {}
      }
      this._toonMap = null;
    }

    this._isSkyMode = null;
    this._lastGymLightLevel = null;
    this._timeline = null;

    // 3. Restaurar estado exacto previo de escena y cámara
    if (this.scene) {
      this.scene.background = this._savedBackground;
      this.scene.fog = this._savedFog;
      for (const entry of this._savedVisibility) {
        if (entry.obj) entry.obj.visible = entry.visible;
      }
      this._savedVisibility = [];
    }

    if (this.camera) {
      this.camera.position.copy(this._savedCamPos);
      this.camera.quaternion.copy(this._savedCamQuat);
      if (Math.abs(this.camera.fov - this._savedCamFov) > 0.01) {
        this.camera.fov = this._savedCamFov;
        this.camera.updateProjectionMatrix();
      }
    }

    this._finishing = false;

    if (this.onAfterEnd) {
      try { this.onAfterEnd({ skipped }); } catch {}
    }
    if (this.onComplete) {
      try { this.onComplete({ skipped }); } catch {}
    }
  }

  isActive() {
    return this._active;
  }

  getCurrentTime() {
    return this._lastTime;
  }
}

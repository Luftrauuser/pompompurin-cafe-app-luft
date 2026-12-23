// =========================================================================
// SMORS CAFE — ApothecaryPalaceCinematic.js (91.0 s)
// =========================================================================
// Cinemática modular ES6 en Three.js: paseo al atardecer por el Jardín del
// Palacio Interior (inspirado en Los Diarios de la Boticaria), con faroles
// bermellón, pétalos flotantes y el elenco completo de SMORS CAFE.
//
// API pública:
//   const cine = new ApothecaryPalaceCinematic({ onComplete });
//   cine.init(scene, camera, renderer);
//   cine.play(DEFAULT_AUDIO_URL, { tapAnywhereToSkip, silentAutoplayFallback });
//   cine.update(deltaTime);
//   cine.skip();
//   cine.stop(skipped);

import * as THREE from 'three';
import { createToonGradientMap, createApothecaryPalaceEnvironment } from './apothecary-palace-particles.js';
import { createApothecaryCast, animateApothecaryCharacter } from './apothecary-characters.js';
import { CINEMATIC_DURATION, getPalaceCharacterStates, createApothecaryTimeline } from './apothecary-camera-timeline.js';
import { DEFAULT_AUDIO_URL, createApothecaryAudioUI } from './apothecary-audio-ui.js';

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

  if (state.scale !== undefined) {
    if (typeof state.scale === 'number' && Number.isFinite(state.scale)) {
      obj.scale.setScalar(state.scale);
    } else if (Array.isArray(state.scale)) {
      obj.scale.set(
        Number.isFinite(state.scale[0]) ? state.scale[0] : 1,
        Number.isFinite(state.scale[1]) ? state.scale[1] : 1,
        Number.isFinite(state.scale[2]) ? state.scale[2] : 1,
      );
    } else if (state.scale && typeof state.scale === 'object') {
      obj.scale.set(
        Number.isFinite(state.scale.x) ? state.scale.x : 1,
        Number.isFinite(state.scale.y) ? state.scale.y : 1,
        Number.isFinite(state.scale.z) ? state.scale.z : 1,
      );
    }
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

export class ApothecaryPalaceCinematic {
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

    // Atmósfera cálida de atardecer en el Palacio Interior (colores pre-asignados, cero allocs por frame)
    this._cineFog = null;
    this._sunsetBgStart = new THREE.Color('#8c4856');
    this._sunsetBgEnd = new THREE.Color('#5b2538');
    this._sunsetFogStart = new THREE.Color('#c97a66');
    this._sunsetFogEnd = new THREE.Color('#b55240');
    this._cineBgColor = new THREE.Color('#8c4856');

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
      throw new Error('ApothecaryPalaceCinematic.init(scene, camera, renderer) debe llamarse antes de play().');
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

    // 2. Construir entorno del Palacio Interior, elenco y timeline
    this._toonMap = createToonGradientMap();
    this._env = createApothecaryPalaceEnvironment(this._toonMap);
    this._cast = createApothecaryCast(this._toonMap);
    this._timeline = createApothecaryTimeline();

    // Montar los 6 personajes dentro de env.root
    if (this._env?.root && this._cast) {
      for (const rig of Object.values(this._cast)) {
        if (rig && rig.group) {
          this._env.root.add(rig.group);
        }
      }
    }

    this._cineBgColor.copy(this._sunsetBgStart);
    this._cineFog = new THREE.FogExp2('#c97a66', 0.0085);
    this.scene.fog = this._cineFog;
    this.scene.background = this._cineBgColor;
    this.scene.add(this._env.root);

    // 3. Arrancar audio y overlay cinematográfico
    this._audioUI = createApothecaryAudioUI({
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

  _updateWorldState(t, dt, meta) {
    const rawSunset = meta && Number.isFinite(meta.sunsetDepth) ? meta.sunsetDepth : 0;
    const sunset = Math.max(0, Math.min(1, rawSunset));
    this._cineBgColor.copy(this._sunsetBgStart).lerp(this._sunsetBgEnd, sunset);
    if (this._cineFog) {
      this._cineFog.color.copy(this._sunsetFogStart).lerp(this._sunsetFogEnd, sunset);
      this._cineFog.density = 0.0085 + (0.0072 - 0.0085) * sunset;
    }

    if (this._cast) {
      const states = getPalaceCharacterStates(t) || {};
      for (const [key, rig] of Object.entries(this._cast)) {
        if (!rig || typeof rig !== 'object' || !rig.group) continue;
        const state = states[key];
        if (state) {
          applyEntityTransform(rig.group, state);
          animateApothecaryCharacter(rig, state.mode || 'idle', t);
        } else {
          animateApothecaryCharacter(rig, 'idle', t);
        }
      }
    }

    if (this._env && typeof this._env.update === 'function') {
      this._env.update(t, dt, meta);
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

    if (this._cast) {
      for (const rig of Object.values(this._cast)) {
        if (rig?.group?.parent) {
          rig.group.parent.remove(rig.group);
        }
      }
      if (typeof this._cast.dispose === 'function') {
        try { this._cast.dispose(); } catch {}
      } else {
        for (const rig of Object.values(this._cast)) {
          if (rig?.group) disposeObjectTree(rig.group, disposedSet);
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

    this._cineFog = null;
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

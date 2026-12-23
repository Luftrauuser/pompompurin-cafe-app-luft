// =========================================================================
// SMORS CAFE — HogwartsLakeCinematic.js (58.0 s)
// =========================================================================
// Cinemática modular ES6 en Three.js: travesía nocturna en barcas por el
// Lago Negro hacia un castillo gótico iluminado, protagonizada por
// Pompompurin, Piplup, Keroppi, Badtz-Maru, El Caballerito de Hollow Knight
// y Cinnamoroll sobrevolando las estrellas.
//
// API pública:
//   const cine = new HogwartsLakeCinematic({ onComplete });
//   cine.init(scene, camera, renderer);
//   cine.play('./musica/Hedwigs_Theme.mp3', { tapAnywhereToSkip, silentAutoplayFallback });
//   cine.update(deltaTime);
//   cine.skip();
//   cine.stop(skipped);

import * as THREE from 'three';
import { createToonGradientMap, createHogwartsLakeEnvironment } from './hogwarts-env-water.js';
import { createRowboat, animateRowboat, createHogwartsCast, animateHogwartsCharacter } from './hogwarts-characters.js';
import { CINEMATIC_DURATION, getBoat1State, getBoat2State, getCinnamorollState, createHogwartsTimeline } from './hogwarts-camera-timeline.js';
import { DEFAULT_AUDIO_URL, createHogwartsAudioUI } from './hogwarts-audio-ui.js';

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

function getBoatRoot(boat) {
  if (!boat) return null;
  return boat.group || boat.root || boat;
}

function updateBowLanternWorldPos(boat, outVec) {
  const root = getBoatRoot(boat);
  if (!root) {
    outVec.set(0, -100, 0);
    return;
  }
  root.updateWorldMatrix(true, true);

  const lanternObj =
    boat.lanternLight ||
    boat.bowLantern ||
    boat.lantern ||
    boat.lanternAnchor ||
    (boat.userData && boat.userData.bowLantern) ||
    (root.userData && root.userData.bowLantern) ||
    null;

  if (lanternObj && typeof lanternObj.getWorldPosition === 'function') {
    lanternObj.updateWorldMatrix(true, false);
    lanternObj.getWorldPosition(outVec);
    return;
  }

  outVec.set(0, 0.95, -1.65);
  root.localToWorld(outVec);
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

export class HogwartsLakeCinematic {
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
    this._boat1 = null;
    this._boat2 = null;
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

    // Atmósfera nocturna del Lago Negro
    this._cineFog = null;
    this._cineBgColor = new THREE.Color('#050a18');

    // Scratch vectors reutilizables para los faroles de proa
    this._lantern1World = new THREE.Vector3();
    this._lantern2World = new THREE.Vector3();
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
      throw new Error('HogwartsLakeCinematic.init(scene, camera, renderer) debe llamarse antes de play().');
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

    // 2. Construir entorno del Lago Negro, barcas, elenco y timeline
    this._toonMap = createToonGradientMap();
    this._env = createHogwartsLakeEnvironment(this._toonMap);
    this._boat1 = createRowboat(this._toonMap, { hasBowLantern: true, lanternIntensity: 3.0 });
    this._boat2 = createRowboat(this._toonMap, { hasBowLantern: true, lanternIntensity: 2.5 });
    this._cast = createHogwartsCast(this._toonMap);
    this._timeline = createHogwartsTimeline();

    const boat1Root = getBoatRoot(this._boat1);
    const boat2Root = getBoatRoot(this._boat2);

    // Montar pasajeros en Barca 1 (proa apunta a -Z)
    if (boat1Root && this._cast) {
      const { pompompurin, piplup, keroppi } = this._cast;
      if (pompompurin?.group) {
        pompompurin.group.position.set(0.0, 0.34, -0.78);
        pompompurin.group.rotation.set(0, Math.PI, 0);
        boat1Root.add(pompompurin.group);
      }
      if (piplup?.group) {
        piplup.group.position.set(-0.34, 0.34, 0.08);
        piplup.group.rotation.set(0, Math.PI + 0.12, 0);
        boat1Root.add(piplup.group);
      }
      if (keroppi?.group) {
        keroppi.group.position.set(0.34, 0.34, 0.55);
        keroppi.group.rotation.set(0, Math.PI - 0.10, 0);
        boat1Root.add(keroppi.group);
      }
      this._env.root.add(boat1Root);
    }

    // Montar pasajeros en Barca 2 (proa apunta a -Z)
    if (boat2Root && this._cast) {
      const { badtzMaru, hollowKnight } = this._cast;
      if (badtzMaru?.group) {
        badtzMaru.group.position.set(0.26, 0.34, 0.25);
        badtzMaru.group.rotation.set(0, Math.PI, 0);
        boat2Root.add(badtzMaru.group);
      }
      if (hollowKnight?.group) {
        hollowKnight.group.position.set(-0.18, 0.34, -0.68);
        hollowKnight.group.rotation.set(0, Math.PI - 0.08, 0);
        boat2Root.add(hollowKnight.group);
      }
      this._env.root.add(boat2Root);
    }

    // Montar a Cinnamoroll directamente en env.root para vuelo libre
    if (this._cast?.cinnamoroll?.group) {
      this._env.root.add(this._cast.cinnamoroll.group);
    }

    this._cineFog = new THREE.FogExp2('#080f22', 0.0115);
    this.scene.fog = this._cineFog;
    this.scene.background = this._cineBgColor;
    this.scene.add(this._env.root);

    // 3. Arrancar audio y overlay cinematográfico
    this._audioUI = createHogwartsAudioUI({
      duration: CINEMATIC_DURATION,
      tapAnywhereToSkip,
      silentAutoplayFallback,
      onSkip: () => this.skip(),
      onEnded: () => this.stop(false),
    });

    // Posicionar frame inicial (t = 0) antes del primer render
    const initialMeta = this._timeline.evaluate(0);
    this._updateWorldState(0, 0, initialMeta);
    this._timeline.applyToCamera(0, this.camera);
    this._audioUI.play(audioUrl || this.defaultAudioUrl);
    this._audioUI.setOverlayState(initialMeta);
  }

  _updateWorldState(t, dt, meta) {
    const boat1Root = getBoatRoot(this._boat1);
    const boat2Root = getBoatRoot(this._boat2);

    if (boat1Root) {
      applyEntityTransform(boat1Root, getBoat1State(t));
      animateRowboat(this._boat1, t);
    }

    if (boat2Root) {
      applyEntityTransform(boat2Root, getBoat2State(t));
      animateRowboat(this._boat2, t);
    }

    if (this._cast) {
      const { pompompurin, piplup, keroppi, badtzMaru, hollowKnight, cinnamoroll } = this._cast;
      if (pompompurin) animateHogwartsCharacter(pompompurin, 'lantern', t);
      if (piplup) animateHogwartsCharacter(piplup, 'idle', t);
      if (keroppi) animateHogwartsCharacter(keroppi, 'row', t);
      if (badtzMaru) animateHogwartsCharacter(badtzMaru, 'row', t);
      if (hollowKnight) animateHogwartsCharacter(hollowKnight, 'idle', t);
      if (cinnamoroll?.group) {
        applyEntityTransform(cinnamoroll.group, getCinnamorollState(t));
        animateHogwartsCharacter(cinnamoroll, 'fly', t);
      }
    }

    updateBowLanternWorldPos(this._boat1, this._lantern1World);
    updateBowLanternWorldPos(this._boat2, this._lantern2World);

    if (this._env && typeof this._env.update === 'function') {
      this._env.update(t, dt, meta, this._lantern1World, this._lantern2World);
    }
  }

  update(deltaTime = 0.016) {
    if (!this._active || !this._audioUI || !this._timeline || !this._env) return;

    const dt = Math.min(0.1, Math.max(0, Number(deltaTime) || 0.016));
    const t = Math.max(0, Math.min(CINEMATIC_DURATION, this._audioUI.getTime(dt)));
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
      detachCharGroup(this._cast.pompompurin);
      detachCharGroup(this._cast.piplup);
      detachCharGroup(this._cast.keroppi);
      detachCharGroup(this._cast.badtzMaru);
      detachCharGroup(this._cast.hollowKnight);
      detachCharGroup(this._cast.cinnamoroll);
      if (typeof this._cast.dispose === 'function') {
        try { this._cast.dispose(); } catch {}
      } else {
        for (const entry of Object.values(this._cast)) {
          if (entry?.group) disposeObjectTree(entry.group, disposedSet);
        }
      }
      this._cast = null;
    }

    const boat1Root = getBoatRoot(this._boat1);
    if (boat1Root?.parent) boat1Root.parent.remove(boat1Root);
    if (this._boat1) {
      if (typeof this._boat1.dispose === 'function') {
        try { this._boat1.dispose(); } catch {}
      } else if (boat1Root) {
        disposeObjectTree(boat1Root, disposedSet);
      }
      this._boat1 = null;
    }

    const boat2Root = getBoatRoot(this._boat2);
    if (boat2Root?.parent) boat2Root.parent.remove(boat2Root);
    if (this._boat2) {
      if (typeof this._boat2.dispose === 'function') {
        try { this._boat2.dispose(); } catch {}
      } else if (boat2Root) {
        disposeObjectTree(boat2Root, disposedSet);
      }
      this._boat2 = null;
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

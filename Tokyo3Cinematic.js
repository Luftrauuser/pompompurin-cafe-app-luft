// =========================================================================
// SMORS CAFE — Tokyo3Cinematic.js (83.0 s)
// =========================================================================
// Cinemática modular ES6 en Three.js inspirada 1:1 en "Tokyo-III Wakes up"
// (Evangelion 2.22), protagonizada por Pompompurin, Cinnamoroll, Badtz-Maru,
// Keroppi, Piplup y El Caballerito de Hollow Knight, adaptando el acto final
// (01:10–01:23) a la Gran Apertura de SMORS CAFE.
//
// API pública:
//   const cine = new Tokyo3Cinematic({ onComplete });
//   cine.init(scene, camera, renderer);
//   cine.play('./musica/Evangelion_2_22_-_TOKYO-III_Wakes_up_1080p.mp3');
//   cine.update(deltaTime);
//   cine.skip();
//   cine.stop();

import * as THREE from 'three';
import { createToonGradientMap, createTokyo3Environment } from './tokyo3-env-city.js';
import { createAllCharacters, animateCharacter, createCafePuddingProp } from './tokyo3-characters.js';
import { CINEMATIC_DURATION, createCameraTimeline } from './tokyo3-camera-timeline.js';
import { DEFAULT_AUDIO_URL, createAudioUIController } from './tokyo3-audio-ui.js';

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function yawToward(fromX, fromZ, toX, toZ) {
  return Math.atan2(toX - fromX, toZ - fromZ);
}

export class Tokyo3Cinematic {
  constructor(options = {}) {
    this.onComplete = typeof options.onComplete === 'function' ? options.onComplete : () => {};
    this.onOpenCafe = typeof options.onOpenCafe === 'function' ? options.onOpenCafe : null;
    this.onBeforeStart = typeof options.onBeforeStart === 'function' ? options.onBeforeStart : null;
    this.onAfterEnd = typeof options.onAfterEnd === 'function' ? options.onAfterEnd : null;
    this.defaultAudioUrl = options.defaultAudioUrl || DEFAULT_AUDIO_URL;

    this.scene = null;
    this.camera = null;
    this.renderer = null;

    this._active = false;
    this._finishing = false;
    this._phase = 'playing'; // 'playing' | 'awaitingOpen' | 'celebrating'
    this._finaleTime = 0;
    this._celebrateTime = 0;
    this._toonMap = null;
    this._env = null;
    this._chars = null;
    this._charRoot = null;
    this._extraPuddings = [];
    this._timeline = null;
    this._audioUI = null;

    // Respaldo del estado previo de escena y cámara (sin tocar renderer)
    this._savedBackground = null;
    this._savedFog = null;
    this._savedVisibility = [];
    this._savedCamPos = new THREE.Vector3();
    this._savedCamQuat = new THREE.Quaternion();
    this._savedCamFov = 39;

    // Vectores de cámara para el final interactivo
    this._finaleStartPos = new THREE.Vector3();
    this._finaleStartLook = new THREE.Vector3();
    this._finaleStartFov = 48;
    this._finaleGoalPos = new THREE.Vector3(0.0, 3.1, 14.2);
    this._finaleGoalLook = new THREE.Vector3(0.0, 1.4, 0.0);
    this._celebrateGoalPos = new THREE.Vector3(0.0, 2.7, 9.8);
    this._celebrateGoalLook = new THREE.Vector3(0.0, 1.6, -1.0);
    this._tmpPos = new THREE.Vector3();
    this._tmpLook = new THREE.Vector3();

    // Niebla atmosférica propia de la cinemática
    this._cineFog = null;
    this._fogDawn = new THREE.Color('#F7C8A8');
    this._fogMorning = new THREE.Color('#CBE5F8');
    this._fogClear = new THREE.Color('#A8DAFA');
    this._bgDawn = new THREE.Color('#E8B2B8');
    this._bgMorning = new THREE.Color('#9ED2F4');
    this._bgClear = new THREE.Color('#66BDF7');
    this._cineBgColor = new THREE.Color('#E8B2B8');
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
      throw new Error('Tokyo3Cinematic.init(scene, camera, renderer) debe llamarse antes de play().');
    }
    if (this._active) {
      this.stop(true);
    }

    const {
      tapAnywhereToSkip = false,
      silentAutoplayFallback = false
    } = playOptions || {};

    this._active = true;
    this._finishing = false;
    this._phase = 'playing';
    this._finaleTime = 0;
    this._celebrateTime = 0;
    this._lastTime = 0;

    if (this.onBeforeStart) {
      try { this.onBeforeStart(); } catch {}
    }

    // 1. Guardar estado previo de la escena y cámara (NO modificamos el renderer)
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

    // 2. Construir mundo Tokyo-3, personajes, puddings extra y timeline
    this._toonMap = createToonGradientMap();
    this._env = createTokyo3Environment(this._toonMap);
    this._chars = createAllCharacters(this._toonMap);
    this._timeline = createCameraTimeline();

    this._charRoot = new THREE.Group();
    this._charRoot.name = 'tokyo3-characters-root';
    this._charRoot.add(
      this._chars.pompompurin.group,
      this._chars.cinnamoroll.group,
      this._chars.badtzMaru.group,
      this._chars.keroppi.group,
      this._chars.piplup.group,
      this._chars.hollowKnight.group
    );
    this._env.root.add(this._charRoot);

    // 2 pudines brillantes extra sobre el mostrador del café (solo en Acto 4)
    this._extraPuddings = [];
    if (this._env.cafeInteriorGroup) {
      const spots = [
        [-1.4, 1.06, -4.05],
        [1.4, 1.06, -4.05]
      ];
      for (const [x, y, z] of spots) {
        const p = createCafePuddingProp(this._toonMap);
        p.position.set(x, y, z);
        p.scale.setScalar(1.1);
        this._env.cafeInteriorGroup.add(p);
        this._extraPuddings.push(p);
      }
    }

    this._cineFog = new THREE.FogExp2('#F7C8A8', 0.0085);
    this.scene.fog = this._cineFog;
    this.scene.background = this._cineBgColor;

    this.scene.add(this._env.root);

    // 3. Arrancar audio + UI sincronizada
    this._audioUI = createAudioUIController({
      duration: CINEMATIC_DURATION,
      tapAnywhereToSkip,
      silentAutoplayFallback,
      onSkip: () => this.skip(),
      onEnded: () => this._enterAwaitingOpen()
    });

    // Posicionar frame inicial (t = 0) antes del primer render
    const initialMeta = this._timeline.evaluate(0);
    this._positionCharacters(0, initialMeta);
    this._env.update(0, 0, initialMeta);
    this._timeline.applyToCamera(0, this.camera);
    this._audioUI.setOverlayState(initialMeta);
    this._audioUI.play(audioUrl || this.defaultAudioUrl);
  }

  _positionCharacters(t, meta) {
    if (!this._chars) return;
    const { pompompurin, cinnamoroll, badtzMaru, keroppi, piplup, hollowKnight } = this._chars;

    if (!meta.showInterior) {
      // === EXTERIOR: ACTOS I, II Y III ===
      // Pompompurin: camina alegremente por la acera derecha hacia la estación elevada
      if (t < 25.0) {
        pompompurin.group.visible = false;
        cinnamoroll.group.visible = false;
      } else {
        const p2 = clamp01((t - 25.0) / 25.0);
        const purinZ = lerp(26.0, -6.0, p2);
        pompompurin.group.visible = true;
        pompompurin.group.position.set(6.6, 0.12, t < 50.0 ? purinZ : -6.0);
        pompompurin.group.rotation.set(0, Math.PI, 0);
        animateCharacter(pompompurin, t < 50.0 ? 'walk' : 'idle', t);

        // Cinnamoroll: vuelo senoidal entre los edificios de la avenida
        const cX = Math.sin(t * 0.55) * 9.5;
        const cY = 14.5 + Math.sin(t * 1.3) * 2.0;
        const cZ = lerp(24.0, -26.0, p2);
        cinnamoroll.group.visible = t < 50.0;
        cinnamoroll.group.position.set(cX, cY, cZ);
        const dx = Math.cos(t * 0.55) * 9.5 * 0.55;
        cinnamoroll.group.rotation.set(0, Math.atan2(dx, -2.0), -dx * 0.04);
        animateCharacter(cinnamoroll, 'float', t);
      }

      // Badtz-Maru: actitud seria junto a la barandilla del mirador izquierdo
      badtzMaru.group.visible = t >= 48.0;
      badtzMaru.group.position.set(-6.8, 0.12, 4.0);
      badtzMaru.group.rotation.set(0, Math.PI * 0.42, 0);
      animateCharacter(badtzMaru, 'idle', t);

      // Keroppi: alegre junto a la jardinera y el paso de peatones
      keroppi.group.visible = t >= 53.0;
      keroppi.group.position.set(6.8, 0.12, -3.5);
      keroppi.group.rotation.set(0, -Math.PI * 0.4, 0);
      animateCharacter(keroppi, t >= 55.0 && t < 60.0 ? 'wave' : 'idle', t);

      // Piplup: caminando erguido y orgulloso por el andén elevado
      const pipU = clamp01((t - 60.0) / 5.0);
      const pipX = lerp(10.5, 14.2, pipU);
      piplup.group.visible = t >= 58.0;
      piplup.group.position.set(pipX, 8.72, -16.8);
      piplup.group.rotation.set(0, Math.PI * 0.5, 0);
      animateCharacter(piplup, t >= 60.0 && t < 65.0 ? 'walk' : 'idle', t);

      // El Caballerito de Hollow Knight: silencioso junto al banco y la farola
      hollowKnight.group.visible = t >= 63.0;
      hollowKnight.group.position.set(-6.9, 0.12, -10.5);
      hollowKnight.group.rotation.set(0, Math.PI * 0.35, 0);
      animateCharacter(hollowKnight, 'idle', t);
    } else {
      // === INTERIOR: ACTO IV — GRAN APERTURA DE SMORS CAFE ===
      // Pompompurin dando la bienvenida tras el mostrador
      pompompurin.group.visible = true;
      pompompurin.group.position.set(0.0, 0.0, -2.8);
      pompompurin.group.rotation.set(0, 0, 0);
      animateCharacter(pompompurin, 'wave', t);

      // Mesa 1 (-3.1, 0, 0.8): Cinnamoroll & Keroppi
      cinnamoroll.group.visible = true;
      cinnamoroll.group.position.set(-3.8, 0.62, 0.5);
      cinnamoroll.group.rotation.set(0, yawToward(-3.8, 0.5, -3.1, 0.8), 0);
      animateCharacter(cinnamoroll, 'sit', t);

      keroppi.group.visible = true;
      keroppi.group.position.set(-2.4, 0.62, 1.1);
      keroppi.group.rotation.set(0, yawToward(-2.4, 1.1, -3.1, 0.8), 0);
      animateCharacter(keroppi, 'sit', t + 0.7);

      // Mesa 2 (+3.0, 0, 0.6): Badtz-Maru & Piplup
      badtzMaru.group.visible = true;
      badtzMaru.group.position.set(2.3, 0.62, 0.9);
      badtzMaru.group.rotation.set(0, yawToward(2.3, 0.9, 3.0, 0.6), 0);
      animateCharacter(badtzMaru, 'sit', t + 1.1);

      piplup.group.visible = true;
      piplup.group.position.set(3.7, 0.62, 0.3);
      piplup.group.rotation.set(0, yawToward(3.7, 0.3, 3.0, 0.6), 0);
      animateCharacter(piplup, 'sit', t + 1.6);

      // Mesa 3 (-0.3, 0, 2.5): El Caballerito de Hollow Knight
      hollowKnight.group.visible = true;
      hollowKnight.group.position.set(-0.9, 0.62, 2.2);
      hollowKnight.group.rotation.set(0, yawToward(-0.9, 2.2, -0.3, 2.5), 0);
      animateCharacter(hollowKnight, 'sit', t + 2.1);
    }
  }

  _updateAtmosphere(meta) {
    if (!this._cineFog || !this.scene) return;
    const sp = clamp01(meta.sunProgress || 0);
    const sb = clamp01(meta.skyBlueFactor || 0);

    // Transición suave de neblina: amanecer durazno -> mañana pastel -> cielo despejado azul
    this._cineFog.color.lerpColors(this._fogDawn, this._fogMorning, sp);
    if (sb > 0) this._cineFog.color.lerp(this._fogClear, sb);
    this._cineFog.density = meta.showInterior
      ? lerp(0.0045, 0.0032, sb)
      : lerp(0.0115, 0.0058, sp);

    this._cineBgColor.lerpColors(this._bgDawn, this._bgMorning, sp);
    if (sb > 0) this._cineBgColor.lerp(this._bgClear, sb);
    this.scene.background = this._cineBgColor;
    this.scene.fog = this._cineFog;
  }

  _enterAwaitingOpen() {
    if (!this._active || this._phase !== 'playing') return;
    this._phase = 'awaitingOpen';
    this._finaleTime = 0;

    if (this.camera) {
      this._finaleStartPos.copy(this.camera.position);
      this._finaleStartFov = this.camera.fov;
      // Approximate the current look target at the sky crest so the glide is seamless
      this._finaleStartLook.set(0.0, 18.0, -10.0);
    }

    if (this._audioUI) {
      this._audioUI.showOpenCafePrompt(() => this._handleUserOpenCafe());
    }
  }

  _handleUserOpenCafe() {
    if (!this._active || this._phase !== 'awaitingOpen') return;
    this._phase = 'celebrating';
    this._celebrateTime = 0;

    if (this.camera) {
      this._finaleStartPos.copy(this.camera.position);
      this._finaleStartFov = this.camera.fov;
      this._finaleStartLook.copy(this._finaleGoalLook);
    }

    if (this._audioUI) {
      this._audioUI.triggerOpenCelebration();
    }
    if (this.onOpenCafe) {
      try { this.onOpenCafe(); } catch {}
    }
  }

  update(deltaTime = 0.016) {
    if (!this._active || !this._audioUI || !this._timeline || !this._env) return;

    const dt = Math.min(0.1, Math.max(0, Number(deltaTime) || 0.016));

    if (this._phase === 'playing') {
      const t = Math.max(0, Math.min(CINEMATIC_DURATION, this._audioUI.getTime(dt)));
      this._lastTime = t;

      const meta = this._timeline.evaluate(t);
      this._updateAtmosphere(meta);
      this._positionCharacters(t, meta);
      this._env.update(t, dt, meta);
      this._timeline.applyToCamera(t, this.camera);
      this._audioUI.setOverlayState(meta);

      if (t >= CINEMATIC_DURATION - 0.05) {
        this._enterAwaitingOpen();
      }
      return;
    }

    const finaleMeta = {
      act: 4,
      showInterior: true,
      sunProgress: 1.0,
      skyBlueFactor: 1.0,
      fadeBlack: 0,
      titleOpacity: 0,
      chapterLabel: '',
      subtitle: '',
      progress01: 1.0,
    };

    if (this._phase === 'awaitingOpen') {
      this._finaleTime += dt;
      const animT = CINEMATIC_DURATION + this._finaleTime;
      this._updateAtmosphere(finaleMeta);
      this._positionCharacters(animT, finaleMeta);
      this._env.update(animT, dt, finaleMeta);

      // Smooth 1.8s glide from the sky zoom-out to a bright hero view of the storefront
      const u = clamp01(this._finaleTime / 1.8);
      const ease = 1 - Math.pow(1 - u, 3);
      const swayX = Math.sin(this._finaleTime * 0.7) * 0.35 * ease;
      const swayY = Math.cos(this._finaleTime * 0.55) * 0.14 * ease;

      this._tmpPos.lerpVectors(this._finaleStartPos, this._finaleGoalPos, ease);
      this._tmpPos.x += swayX;
      this._tmpPos.y += swayY;
      this._tmpLook.lerpVectors(this._finaleStartLook, this._finaleGoalLook, ease);

      const fov = lerp(this._finaleStartFov, 44, ease);
      if (Math.abs(this.camera.fov - fov) > 0.02) {
        this.camera.fov = fov;
        this.camera.updateProjectionMatrix();
      }
      this.camera.position.copy(this._tmpPos);
      this.camera.lookAt(this._tmpLook);
      return;
    }

    if (this._phase === 'celebrating') {
      this._celebrateTime += dt;
      const animT = CINEMATIC_DURATION + this._finaleTime + this._celebrateTime;
      this._updateAtmosphere(finaleMeta);
      this._positionCharacters(animT, finaleMeta);
      this._env.update(animT, dt, finaleMeta);

      const u = clamp01(this._celebrateTime / 2.15);
      const ease = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;

      this._tmpPos.lerpVectors(this._finaleStartPos, this._celebrateGoalPos, ease);
      this._tmpLook.lerpVectors(this._finaleStartLook, this._celebrateGoalLook, ease);
      const fov = lerp(this._finaleStartFov, 41, ease);
      if (Math.abs(this.camera.fov - fov) > 0.02) {
        this.camera.fov = fov;
        this.camera.updateProjectionMatrix();
      }
      this.camera.position.copy(this._tmpPos);
      this.camera.lookAt(this._tmpLook);

      if (this._celebrateTime >= 1.65) {
        const fade = clamp01((this._celebrateTime - 1.65) / 0.5);
        this._audioUI.setEndFade(fade);
      }

      if (this._celebrateTime >= 2.15) {
        this.stop(false);
      }
    }
  }

  skip() {
    this.stop(true);
  }

  stop(skipped = false) {
    if (!this._active || this._finishing) return;
    this._finishing = true;
    this._active = false;

    // 1. Detener audio y quitar overlay
    if (this._audioUI) {
      try { this._audioUI.stop(); } catch {}
      try { this._audioUI.dispose(); } catch {}
      this._audioUI = null;
    }

    // 2. Remover de escena y liberar toda la GPU
    if (this._extraPuddings.length) {
      for (const p of this._extraPuddings) {
        if (p.parent) p.parent.remove(p);
        try { p.userData?.dispose?.(); } catch {}
      }
      this._extraPuddings = [];
    }

    if (this._chars) {
      try { this._chars.dispose(); } catch {}
      this._chars = null;
    }

    if (this._env) {
      if (this.scene && this._env.root.parent === this.scene) {
        this.scene.remove(this._env.root);
      }
      try { this._env.dispose(); } catch {}
      this._env = null;
    }

    if (this._toonMap) {
      try { this._toonMap.dispose(); } catch {}
      this._toonMap = null;
    }

    this._charRoot = null;
    this._cineFog = null;
    this._timeline = null;

    // 3. Restaurar exactamente el estado previo de escena y cámara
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

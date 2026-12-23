// SMORS CAFE — Haikyuu!! Epic Volleyball Spike (42 s) Audio & Cinema Overlay Controller
// Zero-dependency ES module for audio-locked playback and 2.35:1 sunlit gym-amber cinema UI.

export const DEFAULT_AUDIO_URL = './musica/Haikyuu%20(Season%201)%20Opening%201%20-Imagination-%20-%20Shin%20Chan%20TV%20Anime.mp3';

const STYLE_ID = 'haikyuu-cinematic-styles';
const OVERLAY_ID = 'haikyuu-cinematic-overlay';
const DEFAULT_DURATION = 42.0;
const MAX_FALLBACK_DT = 0.5;
const VOLUME_SMOOTH_FACTOR = 0.25;

function clamp01(value) {
  if (!Number.isFinite(value)) return 0;
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

function injectStyles() {
  if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;

  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    #${OVERLAY_ID} {
      --hq-bar-h: clamp(0px, calc((100vh - (100vw / 2.35)) / 2), 14vh);
      --hq-amber-deep: #140d09;
      --hq-amber-mid: #21150e;
      --hq-orange: #f4a640;
      --hq-orange-deep: #df6418;
      --hq-gold-bright: #ffe1a0;
      --hq-orange-line: rgba(244, 166, 64, 0.78);
      --hq-cream: #fff6e8;
      --hq-sans: 'Nunito', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      --hq-display: 'Nunito', 'Montserrat', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;

      position: fixed;
      inset: 0;
      z-index: 60;
      pointer-events: none;
      overflow: hidden;
      opacity: 0;
      visibility: hidden;
      transition: opacity 0.35s ease, visibility 0.35s ease;
      font-family: var(--hq-sans);
      color: var(--hq-cream);
      user-select: none;
      -webkit-user-select: none;
    }

    @supports (height: 100dvh) {
      #${OVERLAY_ID} {
        --hq-bar-h: clamp(0px, calc((100dvh - (100vw / 2.35)) / 2), 14dvh);
      }
    }

    #${OVERLAY_ID}.is-visible {
      opacity: 1;
      visibility: visible;
    }

    /* Widescreen 2.35:1 warm sunlit gym-amber letterbox bars with Karasuno orange hairline */
    #${OVERLAY_ID} .hq-letterbox {
      position: fixed;
      left: 0;
      right: 0;
      height: var(--hq-bar-h);
      z-index: 62;
      pointer-events: none;
      box-sizing: border-box;
    }

    #${OVERLAY_ID} .hq-letterbox-top {
      top: 0;
      background: linear-gradient(180deg, var(--hq-amber-deep) 0%, var(--hq-amber-mid) 100%);
      border-bottom: 1px solid var(--hq-orange-line);
      box-shadow: 0 1px 14px rgba(244, 166, 64, 0.22);
    }

    #${OVERLAY_ID} .hq-letterbox-bottom {
      bottom: 0;
      background: linear-gradient(0deg, var(--hq-amber-deep) 0%, var(--hq-amber-mid) 100%);
      border-top: 1px solid var(--hq-orange-line);
      box-shadow: 0 -1px 14px rgba(244, 166, 64, 0.22);
    }

    /* Crisp 2.5px Karasuno orange-gold progress bar along the top edge of the bottom bar */
    #${OVERLAY_ID} .hq-progress-track {
      position: absolute;
      top: -1.5px;
      left: 0;
      right: 0;
      height: 2.5px;
      background: rgba(244, 166, 64, 0.18);
      overflow: hidden;
      pointer-events: none;
    }

    #${OVERLAY_ID} .hq-progress-fill {
      width: 100%;
      height: 100%;
      transform-origin: left center;
      transform: scaleX(0);
      background: linear-gradient(90deg, #d95d14 0%, #f4a640 54%, #fff0c8 100%);
      box-shadow: 0 0 10px rgba(255, 200, 108, 0.78);
      will-change: transform;
    }

    /* Luminous anime sky title crest centered at 44% viewport height */
    #hq-title-crest {
      position: fixed;
      left: 50%;
      top: 44%;
      transform: translate(-50%, -50%) scale(0.96);
      z-index: 62;
      pointer-events: none;
      text-align: center;
      opacity: 0;
      width: min(92vw, 780px);
      padding: 24px 20px;
      will-change: opacity, transform;
    }

    #hq-title-crest::before {
      content: '';
      position: absolute;
      inset: -44% -22%;
      border-radius: 50%;
      background: radial-gradient(
        ellipse closest-side at center,
        rgba(244, 166, 64, 0.26) 0%,
        rgba(255, 240, 200, 0.14) 48%,
        rgba(20, 13, 9, 0) 100%
      );
      pointer-events: none;
      z-index: -1;
    }

    #hq-title-crest .hq-title-eyebrow {
      font-family: var(--hq-sans);
      font-size: clamp(0.72rem, 1.45vw, 0.92rem);
      font-weight: 800;
      letter-spacing: 0.3em;
      text-transform: uppercase;
      color: #fff3d2;
      text-shadow:
        0 2px 10px rgba(20, 13, 9, 0.85),
        0 0 18px rgba(244, 166, 64, 0.6);
      margin-bottom: 10px;
    }

    #hq-title-crest .hq-title-main {
      font-family: var(--hq-display);
      font-weight: 900;
      font-style: italic;
      font-size: clamp(2.15rem, 6.4vw, 4.7rem);
      line-height: 1.04;
      letter-spacing: 0.05em;
      margin: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.22em;
      filter:
        drop-shadow(0 4px 16px rgba(20, 13, 9, 0.72))
        drop-shadow(0 0 22px rgba(244, 166, 64, 0.4));
    }

    #hq-title-crest .hq-title-emoji {
      font-style: normal;
      font-size: 0.88em;
      transform: translateY(-0.04em);
      filter: drop-shadow(0 0 12px rgba(255, 224, 146, 0.68));
    }

    #hq-title-crest .hq-title-wordmark {
      background: linear-gradient(
        112deg,
        #e06214 0%,
        #f4a640 28%,
        #fff7db 48%,
        #f8b146 70%,
        #cc4f10 100%
      );
      background-size: 220% 100%;
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
      animation: hq-orange-shimmer 4.2s linear infinite;
    }

    #hq-title-crest .hq-title-rule {
      width: min(280px, 58vw);
      height: 2px;
      margin: 13px auto 11px;
      background: linear-gradient(
        90deg,
        rgba(244, 166, 64, 0) 0%,
        rgba(255, 232, 168, 0.96) 50%,
        rgba(244, 166, 64, 0) 100%
      );
      box-shadow: 0 0 12px rgba(244, 166, 64, 0.55);
    }

    #hq-title-crest .hq-title-tagline {
      font-family: var(--hq-sans);
      font-style: italic;
      font-weight: 800;
      font-size: clamp(1.02rem, 2.2vw, 1.44rem);
      letter-spacing: 0.04em;
      color: #fffaf0;
      text-shadow:
        0 2px 12px rgba(20, 13, 9, 0.9),
        0 0 20px rgba(244, 166, 64, 0.42);
      margin: 0;
    }

    @keyframes hq-orange-shimmer {
      0% { background-position: 180% 50%; }
      100% { background-position: -40% 50%; }
    }

    /* Bottom-center bold-italic anime sports subtitles with feathered dark warm scrim */
    #${OVERLAY_ID} .hq-subtitle-wrap {
      position: fixed;
      left: 50%;
      bottom: calc(var(--hq-bar-h) + max(14px, env(safe-area-inset-bottom, 0px)));
      transform: translate(-50%, 6px);
      z-index: 63;
      pointer-events: none;
      width: min(92vw, 820px);
      padding: 16px 34px;
      box-sizing: border-box;
      text-align: center;
      opacity: 0;
      transition: opacity 0.35s ease, transform 0.35s ease, bottom 0.25s ease;
      background: radial-gradient(
        ellipse at center,
        rgba(20, 13, 9, 0.80) 0%,
        rgba(33, 21, 14, 0.48) 56%,
        rgba(20, 13, 9, 0) 82%
      );
      will-change: opacity, transform;
    }

    #${OVERLAY_ID} .hq-subtitle-wrap.has-text {
      opacity: 1;
      transform: translate(-50%, 0);
    }

    #${OVERLAY_ID} .hq-subtitle-text {
      font-family: var(--hq-sans);
      font-style: italic;
      font-weight: 800;
      font-size: clamp(1.02rem, 2.2vw, 1.44rem);
      line-height: 1.38;
      letter-spacing: 0.02em;
      color: var(--hq-cream);
      text-shadow:
        0 2px 10px rgba(14, 8, 5, 0.96),
        0 0 18px rgba(244, 166, 64, 0.22),
        0 1px 2px rgba(14, 8, 5, 0.98);
      margin: 0;
    }

    /* White-gold spike flash veil */
    #hq-flash-veil {
      position: fixed;
      inset: 0;
      z-index: 64;
      pointer-events: none;
      background: radial-gradient(circle, #ffffff 0%, #fff4d2 62%, #ffd07a 100%);
      opacity: 0;
      will-change: opacity;
    }

    /* Fullscreen warm-dark fade veil */
    #hq-fade-veil {
      position: fixed;
      inset: 0;
      z-index: 64;
      background: #100906;
      opacity: 0;
      pointer-events: none;
      will-change: opacity;
    }

    /* Centered autoplay prompt (shown only when silentAutoplayFallback is false) */
    #hq-start-prompt {
      position: fixed;
      inset: 0;
      z-index: 65;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      background: radial-gradient(
        circle at center,
        rgba(33, 21, 14, 0.56) 0%,
        rgba(20, 13, 9, 0.84) 100%
      );
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transition: opacity 0.35s ease, visibility 0.35s ease;
      cursor: pointer;
    }

    #hq-start-prompt.is-open {
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
    }

    #hq-start-prompt .hq-prompt-card {
      position: relative;
      max-width: 430px;
      width: 100%;
      text-align: center;
      padding: 32px 28px 28px;
      border-radius: 18px;
      background: linear-gradient(165deg, rgba(44, 26, 15, 0.90) 0%, rgba(20, 13, 9, 0.95) 100%);
      border: 1px solid rgba(244, 166, 64, 0.62);
      box-shadow:
        0 20px 60px rgba(0, 0, 0, 0.64),
        0 0 0 1px rgba(255, 226, 160, 0.1) inset,
        0 0 42px rgba(244, 166, 64, 0.18);
      transform: translateY(8px) scale(0.98);
      transition: transform 0.35s ease;
    }

    #hq-start-prompt.is-open .hq-prompt-card {
      transform: translateY(0) scale(1);
    }

    #hq-start-prompt .hq-prompt-title {
      margin: 0 0 8px;
      font-family: var(--hq-display);
      font-style: italic;
      font-size: clamp(1.36rem, 3.6vw, 1.72rem);
      font-weight: 900;
      letter-spacing: 0.02em;
      color: #fff2d6;
      text-shadow: 0 2px 14px rgba(244, 166, 64, 0.32);
    }

    #hq-start-prompt .hq-prompt-subtitle {
      margin: 0 0 22px;
      font-family: var(--hq-sans);
      font-size: 0.9rem;
      font-weight: 700;
      letter-spacing: 0.04em;
      color: rgba(255, 223, 174, 0.88);
    }

    #hq-start-prompt .hq-prompt-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 12px 26px;
      border-radius: 999px;
      border: 1px solid rgba(255, 236, 186, 0.84);
      background: linear-gradient(135deg, #df6418 0%, #f4a640 54%, #e2781e 100%);
      color: #1a0f08;
      font-family: var(--hq-sans);
      font-size: 0.95rem;
      font-weight: 900;
      letter-spacing: 0.04em;
      box-shadow:
        0 6px 22px rgba(244, 166, 64, 0.38),
        0 1px 0 rgba(255, 255, 255, 0.45) inset;
      cursor: pointer;
      transition: transform 0.18s ease, box-shadow 0.18s ease, filter 0.18s ease;
    }

    #hq-start-prompt:hover .hq-prompt-btn,
    #hq-start-prompt .hq-prompt-btn:focus-visible {
      transform: translateY(-1px) scale(1.02);
      box-shadow:
        0 8px 28px rgba(244, 166, 64, 0.52),
        0 1px 0 rgba(255, 255, 255, 0.6) inset;
      filter: brightness(1.06);
      outline: none;
    }

    #hq-start-prompt:active .hq-prompt-btn {
      transform: translateY(0) scale(0.99);
    }

    /* Top-right controls */
    #${OVERLAY_ID} .hq-controls {
      position: fixed;
      top: max(10px, env(safe-area-inset-top, 0px));
      right: max(12px, env(safe-area-inset-right, 0px));
      z-index: 66;
      display: flex;
      align-items: center;
      gap: 8px;
      pointer-events: none;
    }

    #${OVERLAY_ID} .hq-ctrl-btn {
      pointer-events: auto;
      appearance: none;
      -webkit-appearance: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      height: 34px;
      padding: 0 13px;
      border-radius: 999px;
      border: 1px solid rgba(244, 166, 64, 0.48);
      background: rgba(24, 15, 10, 0.72);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      color: #ffefd0;
      font-family: var(--hq-sans);
      font-size: 0.78rem;
      font-weight: 800;
      letter-spacing: 0.04em;
      cursor: pointer;
      transition: background 0.2s ease, border-color 0.2s ease, transform 0.16s ease, color 0.2s ease;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.34);
    }

    #${OVERLAY_ID} .hq-ctrl-btn:hover {
      background: rgba(54, 30, 16, 0.9);
      border-color: rgba(255, 225, 160, 0.85);
      color: #fff9ec;
      transform: translateY(-1px);
    }

    #${OVERLAY_ID} .hq-ctrl-btn:focus-visible {
      outline: 2px solid var(--hq-gold-bright);
      outline-offset: 2px;
    }

    #${OVERLAY_ID} .hq-ctrl-btn:active {
      transform: translateY(0) scale(0.97);
    }

    #${OVERLAY_ID} .hq-mute-btn {
      width: 34px;
      padding: 0;
      font-size: 0.95rem;
    }

    /* Tap-anywhere-to-skip layout: shift subtitles cleanly above hint with zero overlap */
    #${OVERLAY_ID}.hq-tap-skip-active {
      pointer-events: auto;
      cursor: pointer;
    }

    #${OVERLAY_ID}.hq-tap-skip-active .hq-subtitle-wrap {
      bottom: calc(var(--hq-bar-h) + max(52px, calc(env(safe-area-inset-bottom, 0px) + 46px)));
    }

    #hq-tap-skip-hint {
      position: fixed;
      left: 50%;
      bottom: calc(var(--hq-bar-h) + max(10px, env(safe-area-inset-bottom, 0px)));
      transform: translateX(-50%);
      z-index: 63;
      pointer-events: none;
      display: none;
      padding: 6px 16px;
      border-radius: 999px;
      background: rgba(24, 15, 10, 0.68);
      border: 1px solid rgba(244, 166, 64, 0.48);
      color: rgba(255, 246, 232, 0.94);
      font-family: var(--hq-sans);
      font-size: clamp(0.72rem, 1.45vw, 0.84rem);
      font-weight: 800;
      letter-spacing: 0.08em;
      white-space: nowrap;
      text-shadow: 0 1px 6px rgba(0, 0, 0, 0.72);
      animation: hq-hint-pulse 2.2s ease-in-out infinite;
    }

    #hq-tap-skip-hint.is-visible {
      display: block;
    }

    @keyframes hq-hint-pulse {
      0%, 100% { opacity: 0.58; }
      50% { opacity: 0.98; }
    }

    @media (max-width: 520px) {
      #${OVERLAY_ID} .hq-ctrl-btn {
        height: 32px;
        font-size: 0.72rem;
        padding: 0 11px;
      }

      #${OVERLAY_ID} .hq-mute-btn {
        width: 32px;
        padding: 0;
      }

      #${OVERLAY_ID} .hq-subtitle-wrap {
        padding: 12px 18px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      #hq-title-crest .hq-title-wordmark,
      #hq-tap-skip-hint {
        animation: none;
        background-position: 50% 50%;
      }
      #${OVERLAY_ID},
      #${OVERLAY_ID} .hq-subtitle-wrap,
      #hq-start-prompt,
      #hq-start-prompt .hq-prompt-card,
      #${OVERLAY_ID} .hq-ctrl-btn {
        transition-duration: 0.01ms !important;
      }
    }
  `;

  document.head.appendChild(style);
}

export function createHaikyuuAudioUI(options = {}) {
  const onSkip = typeof options.onSkip === 'function' ? options.onSkip : () => {};
  const onEnded = typeof options.onEnded === 'function' ? options.onEnded : () => {};
  const tapAnywhereToSkip = Boolean(options.tapAnywhereToSkip);
  const silentAutoplayFallback = Boolean(options.silentAutoplayFallback);
  const duration = Number.isFinite(options.duration) && options.duration > 0
    ? options.duration
    : DEFAULT_DURATION;

  let disposed = false;
  let active = false;
  let awaitingGesture = false;
  let fallbackActive = false;
  let endedFired = false;
  let muted = false;
  let currentUrl = null;
  let lastTime = 0;
  let fallbackTime = 0;
  let playSessionId = 0;
  let mutedRetryAttempted = false;
  let currentVolume = 1.0;
  let appliedVolume = -1;

  // Cached DOM state to avoid redundant 60fps writes
  const stateCache = {
    progress01: -1,
    subtitle: '',
    fadeBlack: -1,
    flashWhite: -1,
    titleOpacity: -1,
    audioVolumeSet: false,
  };

  // HTMLAudioElement setup (intentionally NO crossOrigin = 'anonymous')
  const audio = typeof Audio !== 'undefined' ? new Audio() : null;
  if (audio) {
    audio.preload = 'auto';
    audio.playsInline = true;
    audio.setAttribute?.('playsinline', '');
    audio.muted = muted;
  }

  // DOM references
  let overlay = null;
  let progressFill = null;
  let subtitleWrap = null;
  let subtitleText = null;
  let flashVeil = null;
  let fadeVeil = null;
  let titleCrest = null;
  let startPrompt = null;
  let muteBtn = null;
  let skipBtn = null;
  let tapSkipHint = null;
  let audioListenersAttached = false;
  let keyListenerAttached = false;

  function setTapSkipActive(enabled) {
    const on = Boolean(enabled && tapAnywhereToSkip);
    if (overlay) overlay.classList.toggle('hq-tap-skip-active', on);
    if (tapSkipHint) tapSkipHint.classList.toggle('is-visible', on);
  }

  function applyAudioVolume(vol) {
    if (!audio) return;
    const clamped = clamp01(vol);
    if (Math.abs(clamped - appliedVolume) <= 0.002) return;
    appliedVolume = clamped;
    try {
      audio.volume = clamped;
    } catch {
      // Ignore volume assignment errors on platforms with hardware-locked volume.
    }
  }

  function fireEndedOnce() {
    if (disposed || !active || endedFired) return;
    endedFired = true;
    onEnded();
  }

  function updateMuteButtonUI() {
    if (!muteBtn) return;
    muteBtn.textContent = muted ? '🔇' : '🔊';
    muteBtn.setAttribute('aria-pressed', muted ? 'true' : 'false');
    muteBtn.setAttribute('aria-label', muted ? 'Activar sonido' : 'Silenciar sonido');
    muteBtn.setAttribute('title', muted ? 'Activar sonido' : 'Silenciar sonido');
  }

  function setPromptVisible(visible) {
    awaitingGesture = Boolean(visible);
    if (!startPrompt) return;
    if (awaitingGesture) {
      startPrompt.classList.add('is-open');
      startPrompt.setAttribute('aria-hidden', 'false');
    } else {
      startPrompt.classList.remove('is-open');
      startPrompt.setAttribute('aria-hidden', 'true');
    }
  }

  function resetVisualState() {
    stateCache.progress01 = -1;
    stateCache.subtitle = '';
    stateCache.fadeBlack = -1;
    stateCache.flashWhite = -1;
    stateCache.titleOpacity = -1;
    stateCache.audioVolumeSet = false;
    currentVolume = 1.0;
    appliedVolume = -1;
    applyAudioVolume(1.0);

    if (progressFill) progressFill.style.transform = 'scaleX(0)';
    if (subtitleWrap && subtitleText) {
      subtitleText.textContent = '';
      subtitleWrap.classList.remove('has-text');
    }
    if (flashVeil) flashVeil.style.opacity = '0';
    if (fadeVeil) fadeVeil.style.opacity = '0';
    if (titleCrest) {
      titleCrest.style.opacity = '0';
      titleCrest.style.transform = 'translate(-50%, -50%) scale(0.96)';
    }
  }

  function resetAudioTimeToZero() {
    if (!audio) return;
    try {
      audio.currentTime = 0;
    } catch {
      // Setting currentTime before metadata loads can throw in some browsers.
    }
  }

  function activateFallbackClock() {
    if (disposed || !active || endedFired) return;
    setPromptVisible(false);
    fallbackActive = true;
    fallbackTime = Math.min(duration, Math.max(0, lastTime));
  }

  function attemptAudioPlay(sessionId, { fromGesture = false } = {}) {
    if (!audio) {
      activateFallbackClock();
      return;
    }

    if (fromGesture) {
      setPromptVisible(false);
      lastTime = 0;
      fallbackTime = 0;
      resetAudioTimeToZero();
    }

    let playResult;
    try {
      playResult = audio.play();
    } catch (err) {
      handlePlayRejection(sessionId, err);
      return;
    }

    if (playResult && typeof playResult.then === 'function') {
      playResult
        .then(() => {
          if (disposed || !active || sessionId !== playSessionId) return;
          if (!fallbackActive) {
            setPromptVisible(false);
          }
        })
        .catch((err) => {
          handlePlayRejection(sessionId, err);
        });
    }
  }

  function handlePlayRejection(sessionId, err) {
    if (disposed || !active || sessionId !== playSessionId || fallbackActive) return;

    const errName = err && typeof err.name === 'string' ? err.name : '';
    const hasMediaError = Boolean(audio && audio.error);

    if (hasMediaError || errName === 'NotSupportedError') {
      activateFallbackClock();
      return;
    }

    if (silentAutoplayFallback) {
      if (!mutedRetryAttempted && audio) {
        mutedRetryAttempted = true;
        muted = true;
        audio.muted = true;
        updateMuteButtonUI();
        attemptAudioPlay(sessionId, { fromGesture: false });
        return;
      }
      activateFallbackClock();
      return;
    }

    // Autoplay blocked on non-silent replay: freeze at 0.00s and show start prompt.
    lastTime = 0;
    fallbackTime = 0;
    resetAudioTimeToZero();
    setPromptVisible(true);
  }

  function handleAudioEnded() {
    if (disposed || !active) return;
    const endedTime = audio && Number.isFinite(audio.duration) && audio.duration > 0
      ? Math.min(duration, audio.duration)
      : duration;
    lastTime = Math.max(lastTime, endedTime);
    fireEndedOnce();
  }

  function handleAudioError() {
    if (disposed || !active || !currentUrl) return;
    activateFallbackClock();
  }

  function handleUserStart(event) {
    if (disposed || !active || !awaitingGesture) return;
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    attemptAudioPlay(playSessionId, { fromGesture: true });
  }

  function handleOverlayTapSkip(event) {
    if (!tapAnywhereToSkip || disposed || !active || awaitingGesture) return;
    const target = event && event.target;
    if (target && typeof target.closest === 'function' && target.closest('.hq-controls')) return;
    if (event) event.stopPropagation();
    onSkip();
  }

  function handleKeyDown(event) {
    if (disposed || !active) return;
    if (event.key !== 'Enter' && event.key !== ' ' && event.code !== 'Space') return;

    const target = event.target;
    if (target && (target === skipBtn || target === muteBtn)) return;

    if (awaitingGesture) {
      handleUserStart(event);
    }
  }

  function handleMuteClick(event) {
    event.stopPropagation();
    toggleMute();
  }

  function handleSkipClick(event) {
    event.stopPropagation();
    if (disposed) return;
    onSkip();
  }

  function attachGlobalListeners() {
    if (audio && !audioListenersAttached) {
      audio.addEventListener('ended', handleAudioEnded);
      audio.addEventListener('error', handleAudioError);
      audioListenersAttached = true;
    }
    if (typeof window !== 'undefined' && !keyListenerAttached) {
      window.addEventListener('keydown', handleKeyDown);
      keyListenerAttached = true;
    }
  }

  function detachGlobalListeners() {
    if (audio && audioListenersAttached) {
      audio.removeEventListener('ended', handleAudioEnded);
      audio.removeEventListener('error', handleAudioError);
      audioListenersAttached = false;
    }
    if (typeof window !== 'undefined' && keyListenerAttached) {
      window.removeEventListener('keydown', handleKeyDown);
      keyListenerAttached = false;
    }
  }

  function teardownOverlay() {
    if (startPrompt) startPrompt.removeEventListener('click', handleUserStart);
    if (muteBtn) muteBtn.removeEventListener('click', handleMuteClick);
    if (skipBtn) skipBtn.removeEventListener('click', handleSkipClick);
    if (overlay) overlay.removeEventListener('click', handleOverlayTapSkip);

    if (overlay && overlay.parentNode) {
      overlay.parentNode.removeChild(overlay);
    }

    overlay = null;
    progressFill = null;
    subtitleWrap = null;
    subtitleText = null;
    flashVeil = null;
    fadeVeil = null;
    titleCrest = null;
    startPrompt = null;
    muteBtn = null;
    skipBtn = null;
    tapSkipHint = null;
  }

  function ensureOverlayMounted() {
    if (typeof document === 'undefined' || overlay) return;
    injectStyles();

    const existing = document.getElementById(OVERLAY_ID);
    if (existing && existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }

    overlay = document.createElement('div');
    overlay.id = OVERLAY_ID;
    overlay.setAttribute('role', 'region');
    overlay.setAttribute('aria-label', 'Cinemática Haikyuu SMORS CAFE');

    overlay.innerHTML = `
      <div class="hq-letterbox hq-letterbox-top" aria-hidden="true"></div>
      <div class="hq-letterbox hq-letterbox-bottom" aria-hidden="true">
        <div class="hq-progress-track">
          <div class="hq-progress-fill"></div>
        </div>
      </div>

      <div id="hq-title-crest" aria-hidden="true">
        <div class="hq-title-eyebrow">✦ ¡VUELA ALTO! ✦</div>
        <h1 class="hq-title-main">
          <span class="hq-title-emoji">🍮</span>
          <span class="hq-title-wordmark">SMORS CAFE</span>
        </h1>
        <div class="hq-title-rule"></div>
        <p class="hq-title-tagline">Cada día es punto de partido</p>
      </div>

      <div class="hq-subtitle-wrap" aria-live="polite">
        <p class="hq-subtitle-text"></p>
      </div>

      <div id="hq-tap-skip-hint" aria-hidden="true">Toca en cualquier lugar para jugar</div>

      <div id="hq-flash-veil" aria-hidden="true"></div>
      <div id="hq-fade-veil" aria-hidden="true"></div>

      <div id="hq-start-prompt" role="dialog" aria-modal="true" aria-hidden="true" aria-label="Iniciar cinemática de voleibol">
        <div class="hq-prompt-card">
          <p class="hq-prompt-title">🏐 Toca para saltar a la cancha</p>
          <p class="hq-prompt-subtitle">Con Imagination (Haikyuu!! OP) • 0:42</p>
          <button type="button" class="hq-prompt-btn">▶ Iniciar cinemática</button>
        </div>
      </div>

      <div class="hq-controls">
        <button type="button" class="hq-ctrl-btn hq-mute-btn" aria-label="Silenciar sonido" aria-pressed="false" title="Silenciar sonido">🔊</button>
        <button type="button" class="hq-ctrl-btn hq-skip-btn">Saltar cinemática ⏭️</button>
      </div>
    `;

    progressFill = overlay.querySelector('.hq-progress-fill');
    subtitleWrap = overlay.querySelector('.hq-subtitle-wrap');
    subtitleText = overlay.querySelector('.hq-subtitle-text');
    flashVeil = overlay.querySelector('#hq-flash-veil');
    fadeVeil = overlay.querySelector('#hq-fade-veil');
    titleCrest = overlay.querySelector('#hq-title-crest');
    startPrompt = overlay.querySelector('#hq-start-prompt');
    muteBtn = overlay.querySelector('.hq-mute-btn');
    skipBtn = overlay.querySelector('.hq-skip-btn');
    tapSkipHint = overlay.querySelector('#hq-tap-skip-hint');

    updateMuteButtonUI();

    startPrompt.addEventListener('click', handleUserStart);
    muteBtn.addEventListener('click', handleMuteClick);
    skipBtn.addEventListener('click', handleSkipClick);
    overlay.addEventListener('click', handleOverlayTapSkip);

    document.body.appendChild(overlay);
  }

  function resetAudioSource() {
    currentUrl = null;
    if (!audio) return;
    try {
      audio.pause();
    } catch {
      // Ignore pause errors on torn-down media elements.
    }
    try {
      audio.removeAttribute('src');
      audio.load();
    } catch {
      // Ignore cleanup errors.
    }
  }

  function play(audioUrl = DEFAULT_AUDIO_URL) {
    if (disposed) return;

    playSessionId += 1;
    const sessionId = playSessionId;

    active = true;
    fallbackActive = false;
    mutedRetryAttempted = false;
    endedFired = false;
    lastTime = 0;
    fallbackTime = 0;

    attachGlobalListeners();
    ensureOverlayMounted();
    resetVisualState();
    setPromptVisible(false);
    setTapSkipActive(true);

    if (overlay) {
      overlay.classList.add('is-visible');
    }

    const targetUrl = typeof audioUrl === 'string' && audioUrl.trim().length > 0
      ? audioUrl.trim()
      : DEFAULT_AUDIO_URL;

    if (!audio) {
      activateFallbackClock();
      return;
    }

    audio.muted = muted;
    if (currentUrl !== targetUrl || audio.error) {
      currentUrl = targetUrl;
      audio.src = targetUrl;
      try {
        audio.load();
      } catch {
        // Ignore load() errors; onerror/play rejection will handle fallback.
      }
    } else {
      resetAudioTimeToZero();
    }

    attemptAudioPlay(sessionId, { fromGesture: false });
  }

  function getTime(deltaTime = 0) {
    if (disposed || !active) return 0;

    // Keep timeline strictly frozen at 0.00s while waiting for user gesture.
    if (awaitingGesture) return 0;

    // Lock timeline to audio.currentTime while audio is actively playing.
    if (
      !fallbackActive &&
      audio &&
      !audio.paused &&
      !audio.ended &&
      Number.isFinite(audio.currentTime)
    ) {
      const clampedTime = Math.min(duration, Math.max(0, audio.currentTime));
      lastTime = clampedTime;
      if (audio.currentTime >= duration && !endedFired) {
        fireEndedOnce();
      }
      return clampedTime;
    }

    // Monotonic fallback clock on audio error, NotSupportedError, or exhausted silent retry.
    if (fallbackActive) {
      const dt = Number.isFinite(deltaTime) && deltaTime > 0
        ? Math.min(deltaTime, MAX_FALLBACK_DT)
        : 0;
      fallbackTime = Math.min(duration, fallbackTime + dt);
      lastTime = fallbackTime;
      if (fallbackTime >= duration && !endedFired) {
        fireEndedOnce();
      }
      return fallbackTime;
    }

    return lastTime;
  }

  function setOverlayState(meta = {}) {
    if (disposed || !meta || typeof meta !== 'object') return;

    if (meta.audioVolume !== undefined) {
      const targetVol = clamp01(meta.audioVolume);
      if (!stateCache.audioVolumeSet) {
        stateCache.audioVolumeSet = true;
        currentVolume = targetVol;
      } else {
        const diff = targetVol - currentVolume;
        currentVolume = Math.abs(diff) < 0.003
          ? targetVol
          : currentVolume + diff * VOLUME_SMOOTH_FACTOR;
      }
      applyAudioVolume(currentVolume);
    }

    if (!overlay) return;

    if (meta.progress01 !== undefined) {
      const p = clamp01(meta.progress01);
      if (p !== stateCache.progress01) {
        stateCache.progress01 = p;
        if (progressFill) {
          progressFill.style.transform = `scaleX(${p.toFixed(5)})`;
        }
      }
    }

    if (meta.subtitle !== undefined) {
      const sub = typeof meta.subtitle === 'string' ? meta.subtitle.trim() : '';
      if (sub !== stateCache.subtitle) {
        stateCache.subtitle = sub;
        if (subtitleWrap && subtitleText) {
          subtitleText.textContent = sub;
          subtitleWrap.classList.toggle('has-text', sub.length > 0);
        }
      }
    }

    if (meta.flashWhite !== undefined) {
      const flash = clamp01(meta.flashWhite);
      if (flash !== stateCache.flashWhite) {
        stateCache.flashWhite = flash;
        if (flashVeil) {
          flashVeil.style.opacity = flash.toFixed(4);
        }
      }
    }

    if (meta.fadeBlack !== undefined) {
      const fade = clamp01(meta.fadeBlack);
      if (fade !== stateCache.fadeBlack) {
        stateCache.fadeBlack = fade;
        if (fadeVeil) {
          fadeVeil.style.opacity = fade.toFixed(4);
        }
      }
    }

    if (meta.titleOpacity !== undefined) {
      const op = clamp01(meta.titleOpacity);
      if (op !== stateCache.titleOpacity) {
        stateCache.titleOpacity = op;
        if (titleCrest) {
          titleCrest.style.opacity = op.toFixed(4);
          const scale = 0.96 + 0.04 * op;
          titleCrest.style.transform = `translate(-50%, -50%) scale(${scale.toFixed(4)})`;
        }
      }
    }
  }

  function toggleMute() {
    muted = !muted;
    if (audio) {
      audio.muted = muted;
      if (!muted && active && !disposed && (audio.paused || fallbackActive)) {
        try {
          if (Number.isFinite(lastTime) && lastTime >= 0) {
            audio.currentTime = lastTime;
          }
        } catch {
          // Ignore seek errors before metadata is ready.
        }
        const pr = (() => {
          try { return audio.play(); } catch { return null; }
        })();
        if (pr && typeof pr.then === 'function') {
          pr.then(() => { fallbackActive = false; }).catch(() => {});
        }
      }
    }
    updateMuteButtonUI();
    return muted;
  }

  function isMuted() {
    return muted;
  }

  function stop() {
    playSessionId += 1;
    active = false;
    fallbackActive = false;
    mutedRetryAttempted = false;
    endedFired = false;
    lastTime = 0;
    fallbackTime = 0;

    setPromptVisible(false);
    setTapSkipActive(false);

    detachGlobalListeners();
    resetAudioTimeToZero();
    resetAudioSource();

    if (overlay) {
      overlay.classList.remove('is-visible');
    }
    resetVisualState();
    teardownOverlay();
  }

  function dispose() {
    if (disposed) return;
    stop();
    disposed = true;

    if (typeof document !== 'undefined' && !document.getElementById(OVERLAY_ID)) {
      const styleEl = document.getElementById(STYLE_ID);
      if (styleEl && styleEl.parentNode) {
        styleEl.parentNode.removeChild(styleEl);
      }
    }
  }

  return {
    play,
    getTime,
    setOverlayState,
    toggleMute,
    isMuted,
    stop,
    dispose,
  };
}

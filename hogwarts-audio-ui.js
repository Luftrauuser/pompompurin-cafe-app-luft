// SMORS CAFE — Black Lake / Hogwarts Crossing (58 s) Audio & Cinema Overlay Controller
// Zero-dependency ES module for audio-locked playback and 2.35:1 midnight-indigo cinema UI.

export const DEFAULT_AUDIO_URL = './musica/Hedwigs_Theme.mp3';

const STYLE_ID = 'hogwarts-cinematic-styles';
const OVERLAY_ID = 'hogwarts-cinematic-overlay';
const DEFAULT_DURATION = 58.0;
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
      --hw-bar-h: clamp(0px, calc((100vh - (100vw / 2.35)) / 2), 14vh);
      --hw-indigo-deep: #060916;
      --hw-indigo-mid: #0d1329;
      --hw-gold: #e6c27a;
      --hw-gold-line: rgba(230, 194, 122, 0.72);
      --hw-gold-bright: #f8e2a6;
      --hw-gold-antique: #b88b3a;
      --hw-ivory: #f9f3e3;
      --hw-sans: 'Nunito', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      --hw-serif: 'Cormorant Garamond', 'Playfair Display', 'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, 'Times New Roman', serif;

      position: fixed;
      inset: 0;
      z-index: 60;
      pointer-events: none;
      overflow: hidden;
      opacity: 0;
      visibility: hidden;
      transition: opacity 0.35s ease, visibility 0.35s ease;
      font-family: var(--hw-sans);
      color: var(--hw-ivory);
      user-select: none;
      -webkit-user-select: none;
    }

    @supports (height: 100dvh) {
      #${OVERLAY_ID} {
        --hw-bar-h: clamp(0px, calc((100dvh - (100vw / 2.35)) / 2), 14dvh);
      }
    }

    #${OVERLAY_ID}.is-visible {
      opacity: 1;
      visibility: visible;
    }

    /* Widescreen 2.35:1 midnight indigo letterbox bars with antique brass hairline */
    #${OVERLAY_ID} .hw-letterbox {
      position: fixed;
      left: 0;
      right: 0;
      height: var(--hw-bar-h);
      z-index: 62;
      pointer-events: none;
      box-sizing: border-box;
    }

    #${OVERLAY_ID} .hw-letterbox-top {
      top: 0;
      background: linear-gradient(180deg, var(--hw-indigo-deep) 0%, var(--hw-indigo-mid) 100%);
      border-bottom: 1px solid var(--hw-gold-line);
      box-shadow: 0 1px 14px rgba(230, 194, 122, 0.16);
    }

    #${OVERLAY_ID} .hw-letterbox-bottom {
      bottom: 0;
      background: linear-gradient(0deg, var(--hw-indigo-deep) 0%, var(--hw-indigo-mid) 100%);
      border-top: 1px solid var(--hw-gold-line);
      box-shadow: 0 -1px 14px rgba(230, 194, 122, 0.16);
    }

    /* Crisp 2.5px antique gold progress bar along the top edge of the bottom bar */
    #${OVERLAY_ID} .hw-progress-track {
      position: absolute;
      top: -1.5px;
      left: 0;
      right: 0;
      height: 2.5px;
      background: rgba(230, 194, 122, 0.14);
      overflow: hidden;
      pointer-events: none;
    }

    #${OVERLAY_ID} .hw-progress-fill {
      width: 100%;
      height: 100%;
      transform-origin: left center;
      transform: scaleX(0);
      background: linear-gradient(90deg, #9b732d 0%, #e6c27a 58%, #fff0c2 100%);
      box-shadow: 0 0 8px rgba(248, 226, 166, 0.72);
      will-change: transform;
    }

    /* Upper starry-sky title crest above the gothic castle silhouette */
    #hw-title-crest {
      position: fixed;
      left: 50%;
      top: 28%;
      transform: translate(-50%, -50%) scale(0.96);
      z-index: 62;
      pointer-events: none;
      text-align: center;
      opacity: 0;
      width: min(92vw, 760px);
      padding: 24px 20px;
      will-change: opacity, transform;
    }

    #hw-title-crest::before {
      content: '';
      position: absolute;
      inset: -48% -24%;
      border-radius: 50%;
      background: radial-gradient(
        ellipse closest-side at center,
        rgba(230, 194, 122, 0.22) 0%,
        rgba(130, 152, 220, 0.10) 46%,
        rgba(6, 9, 22, 0) 100%
      );
      pointer-events: none;
      z-index: -1;
    }

    #hw-title-crest .hw-title-eyebrow {
      font-family: var(--hw-sans);
      font-size: clamp(0.68rem, 1.35vw, 0.86rem);
      font-weight: 700;
      letter-spacing: 0.32em;
      text-transform: uppercase;
      color: #f4dfae;
      text-shadow:
        0 1px 8px rgba(6, 9, 22, 0.9),
        0 0 18px rgba(230, 194, 122, 0.45);
      margin-bottom: 10px;
    }

    #hw-title-crest .hw-title-main {
      font-family: var(--hw-serif);
      font-weight: 700;
      font-size: clamp(2.1rem, 6.2vw, 4.55rem);
      line-height: 1.05;
      letter-spacing: 0.08em;
      margin: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.22em;
      filter: drop-shadow(0 4px 18px rgba(6, 9, 22, 0.82));
    }

    #hw-title-crest .hw-title-emoji {
      font-style: normal;
      font-size: 0.88em;
      transform: translateY(-0.04em);
      filter: drop-shadow(0 0 12px rgba(248, 226, 166, 0.55));
    }

    #hw-title-crest .hw-title-wordmark {
      background: linear-gradient(
        112deg,
        #a87e31 0%,
        #e6c27a 26%,
        #fff5d6 48%,
        #dfba6e 68%,
        #9f742b 100%
      );
      background-size: 220% 100%;
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
      animation: hw-gold-shimmer 4.8s linear infinite;
    }

    #hw-title-crest .hw-title-rule {
      width: min(260px, 56vw);
      height: 1px;
      margin: 13px auto 11px;
      background: linear-gradient(
        90deg,
        rgba(230, 194, 122, 0) 0%,
        rgba(248, 226, 166, 0.9) 50%,
        rgba(230, 194, 122, 0) 100%
      );
      box-shadow: 0 0 10px rgba(230, 194, 122, 0.45);
    }

    #hw-title-crest .hw-title-tagline {
      font-family: var(--hw-serif);
      font-style: italic;
      font-weight: 500;
      font-size: clamp(1.04rem, 2.25vw, 1.48rem);
      letter-spacing: 0.05em;
      color: #f6eedb;
      text-shadow:
        0 2px 12px rgba(6, 9, 22, 0.9),
        0 0 22px rgba(230, 194, 122, 0.32);
      margin: 0;
    }

    @keyframes hw-gold-shimmer {
      0% { background-position: 180% 50%; }
      100% { background-position: -40% 50%; }
    }

    /* Bottom-center italic serif Spanish subtitles with feathered dark indigo scrim */
    #${OVERLAY_ID} .hw-subtitle-wrap {
      position: fixed;
      left: 50%;
      bottom: calc(var(--hw-bar-h) + max(14px, env(safe-area-inset-bottom, 0px)));
      transform: translate(-50%, 6px);
      z-index: 63;
      pointer-events: none;
      width: min(92vw, 820px);
      padding: 16px 34px;
      box-sizing: border-box;
      text-align: center;
      opacity: 0;
      transition: opacity 0.45s ease, transform 0.45s ease, bottom 0.25s ease;
      background: radial-gradient(
        ellipse at center,
        rgba(6, 9, 22, 0.78) 0%,
        rgba(13, 19, 41, 0.48) 56%,
        rgba(6, 9, 22, 0) 82%
      );
      will-change: opacity, transform;
    }

    #${OVERLAY_ID} .hw-subtitle-wrap.has-text {
      opacity: 1;
      transform: translate(-50%, 0);
    }

    #${OVERLAY_ID} .hw-subtitle-text {
      font-family: var(--hw-serif);
      font-style: italic;
      font-weight: 500;
      font-size: clamp(1.04rem, 2.25vw, 1.5rem);
      line-height: 1.4;
      letter-spacing: 0.02em;
      color: var(--hw-ivory);
      text-shadow:
        0 2px 10px rgba(4, 6, 16, 0.92),
        0 1px 2px rgba(4, 6, 16, 0.96);
      margin: 0;
    }

    /* Fullscreen fade veil */
    #hw-fade-veil {
      position: fixed;
      inset: 0;
      z-index: 64;
      background: #040610;
      opacity: 0;
      pointer-events: none;
      will-change: opacity;
    }

    /* Centered autoplay prompt (shown only when silentAutoplayFallback is false) */
    #hw-start-prompt {
      position: fixed;
      inset: 0;
      z-index: 65;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      background: radial-gradient(
        circle at center,
        rgba(13, 19, 41, 0.54) 0%,
        rgba(6, 9, 22, 0.80) 100%
      );
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transition: opacity 0.35s ease, visibility 0.35s ease;
      cursor: pointer;
    }

    #hw-start-prompt.is-open {
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
    }

    #hw-start-prompt .hw-prompt-card {
      position: relative;
      max-width: 430px;
      width: 100%;
      text-align: center;
      padding: 32px 28px 28px;
      border-radius: 18px;
      background: linear-gradient(165deg, rgba(16, 23, 49, 0.88) 0%, rgba(6, 9, 22, 0.94) 100%);
      border: 1px solid rgba(230, 194, 122, 0.55);
      box-shadow:
        0 20px 60px rgba(0, 0, 0, 0.62),
        0 0 0 1px rgba(248, 226, 166, 0.08) inset,
        0 0 42px rgba(230, 194, 122, 0.14);
      transform: translateY(8px) scale(0.98);
      transition: transform 0.35s ease;
    }

    #hw-start-prompt.is-open .hw-prompt-card {
      transform: translateY(0) scale(1);
    }

    #hw-start-prompt .hw-prompt-title {
      margin: 0 0 8px;
      font-family: var(--hw-serif);
      font-size: clamp(1.42rem, 3.8vw, 1.82rem);
      font-weight: 700;
      letter-spacing: 0.02em;
      color: #faeed0;
      text-shadow: 0 2px 14px rgba(230, 194, 122, 0.25);
    }

    #hw-start-prompt .hw-prompt-subtitle {
      margin: 0 0 22px;
      font-family: var(--hw-sans);
      font-size: 0.9rem;
      font-weight: 600;
      letter-spacing: 0.06em;
      color: rgba(236, 214, 166, 0.84);
    }

    #hw-start-prompt .hw-prompt-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 12px 26px;
      border-radius: 999px;
      border: 1px solid rgba(255, 238, 192, 0.78);
      background: linear-gradient(135deg, #b88b3a 0%, #e6c27a 52%, #c99d49 100%);
      color: #0b1024;
      font-family: var(--hw-sans);
      font-size: 0.95rem;
      font-weight: 800;
      letter-spacing: 0.04em;
      box-shadow:
        0 6px 22px rgba(230, 194, 122, 0.34),
        0 1px 0 rgba(255, 255, 255, 0.45) inset;
      cursor: pointer;
      transition: transform 0.18s ease, box-shadow 0.18s ease, filter 0.18s ease;
    }

    #hw-start-prompt:hover .hw-prompt-btn,
    #hw-start-prompt .hw-prompt-btn:focus-visible {
      transform: translateY(-1px) scale(1.02);
      box-shadow:
        0 8px 28px rgba(230, 194, 122, 0.48),
        0 1px 0 rgba(255, 255, 255, 0.6) inset;
      filter: brightness(1.05);
      outline: none;
    }

    #hw-start-prompt:active .hw-prompt-btn {
      transform: translateY(0) scale(0.99);
    }

    /* Top-right controls */
    #${OVERLAY_ID} .hw-controls {
      position: fixed;
      top: max(10px, env(safe-area-inset-top, 0px));
      right: max(12px, env(safe-area-inset-right, 0px));
      z-index: 66;
      display: flex;
      align-items: center;
      gap: 8px;
      pointer-events: none;
    }

    #${OVERLAY_ID} .hw-ctrl-btn {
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
      border: 1px solid rgba(230, 194, 122, 0.42);
      background: rgba(9, 13, 30, 0.7);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      color: #f6e7c4;
      font-family: var(--hw-sans);
      font-size: 0.78rem;
      font-weight: 700;
      letter-spacing: 0.04em;
      cursor: pointer;
      transition: background 0.2s ease, border-color 0.2s ease, transform 0.16s ease, color 0.2s ease;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.34);
    }

    #${OVERLAY_ID} .hw-ctrl-btn:hover {
      background: rgba(20, 29, 62, 0.88);
      border-color: rgba(248, 226, 166, 0.78);
      color: #fff6de;
      transform: translateY(-1px);
    }

    #${OVERLAY_ID} .hw-ctrl-btn:focus-visible {
      outline: 2px solid var(--hw-gold-bright);
      outline-offset: 2px;
    }

    #${OVERLAY_ID} .hw-ctrl-btn:active {
      transform: translateY(0) scale(0.97);
    }

    #${OVERLAY_ID} .hw-mute-btn {
      width: 34px;
      padding: 0;
      font-size: 0.95rem;
    }

    /* Tap-anywhere-to-skip layout: shift subtitles cleanly above hint */
    #${OVERLAY_ID}.hw-tap-skip-active {
      pointer-events: auto;
      cursor: pointer;
    }

    #${OVERLAY_ID}.hw-tap-skip-active .hw-subtitle-wrap {
      bottom: calc(var(--hw-bar-h) + max(52px, calc(env(safe-area-inset-bottom, 0px) + 46px)));
    }

    #hw-tap-skip-hint {
      position: fixed;
      left: 50%;
      bottom: calc(var(--hw-bar-h) + max(10px, env(safe-area-inset-bottom, 0px)));
      transform: translateX(-50%);
      z-index: 63;
      pointer-events: none;
      display: none;
      padding: 6px 16px;
      border-radius: 999px;
      background: rgba(9, 13, 30, 0.62);
      border: 1px solid rgba(230, 194, 122, 0.44);
      color: rgba(249, 243, 227, 0.92);
      font-family: var(--hw-sans);
      font-size: clamp(0.72rem, 1.45vw, 0.84rem);
      font-weight: 700;
      letter-spacing: 0.08em;
      white-space: nowrap;
      text-shadow: 0 1px 6px rgba(0, 0, 0, 0.72);
      animation: hw-hint-pulse 2.2s ease-in-out infinite;
    }

    #hw-tap-skip-hint.is-visible {
      display: block;
    }

    @keyframes hw-hint-pulse {
      0%, 100% { opacity: 0.55; }
      50% { opacity: 0.98; }
    }

    @media (max-width: 520px) {
      #${OVERLAY_ID} .hw-ctrl-btn {
        height: 32px;
        font-size: 0.72rem;
        padding: 0 11px;
      }

      #${OVERLAY_ID} .hw-mute-btn {
        width: 32px;
        padding: 0;
      }

      #${OVERLAY_ID} .hw-subtitle-wrap {
        padding: 12px 18px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      #hw-title-crest .hw-title-wordmark,
      #hw-tap-skip-hint {
        animation: none;
        background-position: 50% 50%;
      }
      #${OVERLAY_ID},
      #${OVERLAY_ID} .hw-subtitle-wrap,
      #hw-start-prompt,
      #hw-start-prompt .hw-prompt-card,
      #${OVERLAY_ID} .hw-ctrl-btn {
        transition-duration: 0.01ms !important;
      }
    }
  `;

  document.head.appendChild(style);
}

export function createHogwartsAudioUI(options = {}) {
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
    if (overlay) overlay.classList.toggle('hw-tap-skip-active', on);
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
    if (target && typeof target.closest === 'function' && target.closest('.hw-controls')) return;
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
    overlay.setAttribute('aria-label', 'Cinemática Lago Negro SMORS CAFE');

    overlay.innerHTML = `
      <div class="hw-letterbox hw-letterbox-top" aria-hidden="true"></div>
      <div class="hw-letterbox hw-letterbox-bottom" aria-hidden="true">
        <div class="hw-progress-track">
          <div class="hw-progress-fill"></div>
        </div>
      </div>

      <div id="hw-title-crest" aria-hidden="true">
        <div class="hw-title-eyebrow">✦ NOCHE EN EL LAGO NEGRO ✦</div>
        <h1 class="hw-title-main">
          <span class="hw-title-emoji">🍮</span>
          <span class="hw-title-wordmark">SMORS CAFE</span>
        </h1>
        <div class="hw-title-rule"></div>
        <p class="hw-title-tagline">Un refugio mágico bajo las estrellas</p>
      </div>

      <div class="hw-subtitle-wrap" aria-live="polite">
        <p class="hw-subtitle-text"></p>
      </div>

      <div id="hw-tap-skip-hint" aria-hidden="true">Toca en cualquier lugar para jugar</div>

      <div id="hw-fade-veil" aria-hidden="true"></div>

      <div id="hw-start-prompt" role="dialog" aria-modal="true" aria-hidden="true" aria-label="Iniciar cinemática del Lago Negro">
        <div class="hw-prompt-card">
          <p class="hw-prompt-title">🦉 Toca para zarpar por el Lago Negro</p>
          <p class="hw-prompt-subtitle">Con Hedwig's Theme • 0:58</p>
          <button type="button" class="hw-prompt-btn">▶ Iniciar cinemática</button>
        </div>
      </div>

      <div class="hw-controls">
        <button type="button" class="hw-ctrl-btn hw-mute-btn" aria-label="Silenciar sonido" aria-pressed="false" title="Silenciar sonido">🔊</button>
        <button type="button" class="hw-ctrl-btn hw-skip-btn">Saltar cinemática ⏭️</button>
      </div>
    `;

    progressFill = overlay.querySelector('.hw-progress-fill');
    subtitleWrap = overlay.querySelector('.hw-subtitle-wrap');
    subtitleText = overlay.querySelector('.hw-subtitle-text');
    fadeVeil = overlay.querySelector('#hw-fade-veil');
    titleCrest = overlay.querySelector('#hw-title-crest');
    startPrompt = overlay.querySelector('#hw-start-prompt');
    muteBtn = overlay.querySelector('.hw-mute-btn');
    skipBtn = overlay.querySelector('.hw-skip-btn');
    tapSkipHint = overlay.querySelector('#hw-tap-skip-hint');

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

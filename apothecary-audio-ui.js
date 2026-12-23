// SMORS CAFE — Inner Palace Sunset Stroll (Los Diarios de la Boticaria, 91 s)
// Zero-dependency ES module for audio-locked playback and 2.35:1 vermilion-lacquer & antique-gold cinema UI.

export const DEFAULT_AUDIO_URL = './musica/The%20Apothecary%20Diaries%20Opening%20Hana%20ni%20Natte%20by%20-%20Crunchyroll.mp3';

const STYLE_ID = 'apothecary-cinematic-styles';
const OVERLAY_ID = 'apothecary-cinematic-overlay';
const DEFAULT_DURATION = 91.0;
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
      --ap-bar-h: clamp(0px, calc((100vh - (100vw / 2.35)) / 2), 14vh);
      --ap-lacquer-deep: #1a080c;
      --ap-lacquer-mid: #290f14;
      --ap-plum-deep: #240914;
      --ap-vermilion: #c93b2b;
      --ap-vermilion-bright: #e85a3f;
      --ap-gold: #eab96b;
      --ap-gold-line: rgba(234, 185, 107, 0.78);
      --ap-gold-bright: #ffe8b8;
      --ap-ivory: #fff4e4;
      --ap-sans: 'Nunito', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      --ap-serif: 'Cormorant Garamond', 'Playfair Display', 'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, 'Times New Roman', serif;

      position: fixed;
      inset: 0;
      z-index: 60;
      pointer-events: none;
      overflow: hidden;
      opacity: 0;
      visibility: hidden;
      transition: opacity 0.35s ease, visibility 0.35s ease;
      font-family: var(--ap-sans);
      color: var(--ap-ivory);
      user-select: none;
      -webkit-user-select: none;
    }

    @supports (height: 100dvh) {
      #${OVERLAY_ID} {
        --ap-bar-h: clamp(0px, calc((100dvh - (100vw / 2.35)) / 2), 14dvh);
      }
    }

    #${OVERLAY_ID}.is-visible {
      opacity: 1;
      visibility: visible;
    }

    /* Widescreen 2.35:1 vermilion-lacquer letterbox bars with antique gold hairline */
    #${OVERLAY_ID} .ap-letterbox {
      position: fixed;
      left: 0;
      right: 0;
      height: var(--ap-bar-h);
      z-index: 62;
      pointer-events: none;
      box-sizing: border-box;
    }

    #${OVERLAY_ID} .ap-letterbox-top {
      top: 0;
      background: linear-gradient(180deg, var(--ap-lacquer-deep) 0%, var(--ap-lacquer-mid) 100%);
      border-bottom: 1px solid var(--ap-gold-line);
      box-shadow: 0 1px 16px rgba(234, 185, 107, 0.22);
    }

    #${OVERLAY_ID} .ap-letterbox-bottom {
      bottom: 0;
      background: linear-gradient(0deg, var(--ap-lacquer-deep) 0%, var(--ap-lacquer-mid) 100%);
      border-top: 1px solid var(--ap-gold-line);
      box-shadow: 0 -1px 16px rgba(234, 185, 107, 0.22);
    }

    /* Crisp 2.5px vermilion-gold progress bar along the top edge of the bottom bar */
    #${OVERLAY_ID} .ap-progress-track {
      position: absolute;
      top: -1.5px;
      left: 0;
      right: 0;
      height: 2.5px;
      background: rgba(234, 185, 107, 0.16);
      overflow: hidden;
      pointer-events: none;
    }

    #${OVERLAY_ID} .ap-progress-fill {
      width: 100%;
      height: 100%;
      transform-origin: left center;
      transform: scaleX(0);
      background: linear-gradient(90deg, #8e1f1c 0%, #d4462c 32%, #eab96b 72%, #fff0c8 100%);
      box-shadow: 0 0 10px rgba(255, 224, 152, 0.78);
      will-change: transform;
    }

    /* Title crest positioned cleanly in the warm sunset sky */
    #ap-title-crest {
      position: fixed;
      left: 50%;
      top: 30%;
      transform: translate(-50%, -50%) scale(0.96);
      z-index: 62;
      pointer-events: none;
      text-align: center;
      opacity: 0;
      width: min(92vw, 760px);
      padding: 24px 20px;
      will-change: opacity, transform;
    }

    #ap-title-crest::before {
      content: '';
      position: absolute;
      inset: -48% -24%;
      border-radius: 50%;
      background: radial-gradient(
        ellipse closest-side at center,
        rgba(234, 185, 107, 0.24) 0%,
        rgba(201, 59, 43, 0.14) 46%,
        rgba(26, 8, 12, 0) 100%
      );
      pointer-events: none;
      z-index: -1;
    }

    #ap-title-crest .ap-title-eyebrow {
      font-family: var(--ap-sans);
      font-size: clamp(0.68rem, 1.35vw, 0.86rem);
      font-weight: 700;
      letter-spacing: 0.30em;
      text-transform: uppercase;
      color: #fde6b8;
      text-shadow:
        0 1px 10px rgba(26, 8, 12, 0.92),
        0 0 18px rgba(234, 185, 107, 0.48);
      margin-bottom: 10px;
    }

    #ap-title-crest .ap-title-main {
      font-family: var(--ap-serif);
      font-weight: 700;
      font-size: clamp(2.1rem, 6.2vw, 4.55rem);
      line-height: 1.05;
      letter-spacing: 0.08em;
      margin: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.22em;
      filter: drop-shadow(0 4px 18px rgba(26, 8, 12, 0.82));
    }

    #ap-title-crest .ap-title-emoji {
      font-style: normal;
      font-size: 0.88em;
      transform: translateY(-0.04em);
      filter: drop-shadow(0 0 12px rgba(255, 224, 152, 0.62));
    }

    #ap-title-crest .ap-title-wordmark {
      background: linear-gradient(
        112deg,
        #b83024 0%,
        #eab96b 24%,
        #fff5d8 48%,
        #e57b42 70%,
        #9e2420 100%
      );
      background-size: 220% 100%;
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
      animation: ap-crimson-gold-shimmer 4.6s linear infinite;
    }

    #ap-title-crest .ap-title-rule {
      width: min(260px, 56vw);
      height: 1px;
      margin: 13px auto 11px;
      background: linear-gradient(
        90deg,
        rgba(234, 185, 107, 0) 0%,
        rgba(255, 232, 184, 0.92) 50%,
        rgba(234, 185, 107, 0) 100%
      );
      box-shadow: 0 0 10px rgba(234, 185, 107, 0.48);
    }

    #ap-title-crest .ap-title-tagline {
      font-family: var(--ap-serif);
      font-style: italic;
      font-weight: 500;
      font-size: clamp(1.04rem, 2.25vw, 1.48rem);
      letter-spacing: 0.05em;
      color: #fff2df;
      text-shadow:
        0 2px 12px rgba(26, 8, 12, 0.92),
        0 0 22px rgba(234, 185, 107, 0.36);
      margin: 0;
    }

    @keyframes ap-crimson-gold-shimmer {
      0% { background-position: 180% 50%; }
      100% { background-position: -40% 50%; }
    }

    /* Bottom-center italic serif Spanish subtitles with feathered deep plum-crimson scrim */
    #${OVERLAY_ID} .ap-subtitle-wrap {
      position: fixed;
      left: 50%;
      bottom: calc(var(--ap-bar-h) + max(14px, env(safe-area-inset-bottom, 0px)));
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
        rgba(36, 9, 20, 0.80) 0%,
        rgba(41, 15, 20, 0.50) 56%,
        rgba(26, 8, 12, 0) 82%
      );
      will-change: opacity, transform;
    }

    #${OVERLAY_ID} .ap-subtitle-wrap.has-text {
      opacity: 1;
      transform: translate(-50%, 0);
    }

    #${OVERLAY_ID} .ap-subtitle-text {
      font-family: var(--ap-serif);
      font-style: italic;
      font-weight: 500;
      font-size: clamp(1.04rem, 2.25vw, 1.5rem);
      line-height: 1.4;
      letter-spacing: 0.02em;
      color: var(--ap-ivory);
      text-shadow:
        0 2px 10px rgba(20, 6, 10, 0.94),
        0 1px 2px rgba(20, 6, 10, 0.98);
      margin: 0;
    }

    /* Fullscreen fade veil */
    #ap-fade-veil {
      position: fixed;
      inset: 0;
      z-index: 64;
      background: #120508;
      opacity: 0;
      pointer-events: none;
      will-change: opacity;
    }

    /* Centered autoplay prompt (shown only when silentAutoplayFallback is false) */
    #ap-start-prompt {
      position: fixed;
      inset: 0;
      z-index: 65;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      background: radial-gradient(
        circle at center,
        rgba(56, 18, 26, 0.56) 0%,
        rgba(26, 8, 12, 0.82) 100%
      );
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transition: opacity 0.35s ease, visibility 0.35s ease;
      cursor: pointer;
    }

    #ap-start-prompt.is-open {
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
    }

    #ap-start-prompt .ap-prompt-card {
      position: relative;
      max-width: 440px;
      width: 100%;
      text-align: center;
      padding: 32px 28px 28px;
      border-radius: 18px;
      background: linear-gradient(165deg, rgba(48, 16, 22, 0.90) 0%, rgba(26, 8, 12, 0.95) 100%);
      border: 1px solid rgba(234, 185, 107, 0.58);
      box-shadow:
        0 20px 60px rgba(0, 0, 0, 0.62),
        0 0 0 1px rgba(255, 232, 184, 0.09) inset,
        0 0 42px rgba(201, 59, 43, 0.22);
      transform: translateY(8px) scale(0.98);
      transition: transform 0.35s ease;
    }

    #ap-start-prompt.is-open .ap-prompt-card {
      transform: translateY(0) scale(1);
    }

    #ap-start-prompt .ap-prompt-title {
      margin: 0 0 8px;
      font-family: var(--ap-serif);
      font-size: clamp(1.42rem, 3.8vw, 1.82rem);
      font-weight: 700;
      letter-spacing: 0.02em;
      color: #fff0d6;
      text-shadow: 0 2px 14px rgba(234, 185, 107, 0.28);
    }

    #ap-start-prompt .ap-prompt-subtitle {
      margin: 0 0 22px;
      font-family: var(--ap-sans);
      font-size: 0.9rem;
      font-weight: 600;
      letter-spacing: 0.06em;
      color: rgba(245, 214, 160, 0.86);
    }

    #ap-start-prompt .ap-prompt-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 12px 26px;
      border-radius: 999px;
      border: 1px solid rgba(255, 238, 198, 0.82);
      background: linear-gradient(135deg, #b83024 0%, #eab96b 55%, #cf7b34 100%);
      color: #1a080c;
      font-family: var(--ap-sans);
      font-size: 0.95rem;
      font-weight: 800;
      letter-spacing: 0.04em;
      box-shadow:
        0 6px 22px rgba(234, 185, 107, 0.34),
        0 1px 0 rgba(255, 255, 255, 0.45) inset;
      cursor: pointer;
      transition: transform 0.18s ease, box-shadow 0.18s ease, filter 0.18s ease;
    }

    #ap-start-prompt:hover .ap-prompt-btn,
    #ap-start-prompt .ap-prompt-btn:focus-visible {
      transform: translateY(-1px) scale(1.02);
      box-shadow:
        0 8px 28px rgba(234, 185, 107, 0.48),
        0 1px 0 rgba(255, 255, 255, 0.6) inset;
      filter: brightness(1.05);
      outline: none;
    }

    #ap-start-prompt:active .ap-prompt-btn {
      transform: translateY(0) scale(0.99);
    }

    /* Top-right controls */
    #${OVERLAY_ID} .ap-controls {
      position: fixed;
      top: max(10px, env(safe-area-inset-top, 0px));
      right: max(12px, env(safe-area-inset-right, 0px));
      z-index: 66;
      display: flex;
      align-items: center;
      gap: 8px;
      pointer-events: none;
    }

    #${OVERLAY_ID} .ap-ctrl-btn {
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
      border: 1px solid rgba(234, 185, 107, 0.46);
      background: rgba(26, 8, 12, 0.72);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      color: #fae9ca;
      font-family: var(--ap-sans);
      font-size: 0.78rem;
      font-weight: 700;
      letter-spacing: 0.04em;
      cursor: pointer;
      transition: background 0.2s ease, border-color 0.2s ease, transform 0.16s ease, color 0.2s ease;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.36);
    }

    #${OVERLAY_ID} .ap-ctrl-btn:hover {
      background: rgba(62, 19, 28, 0.88);
      border-color: rgba(255, 232, 184, 0.82);
      color: #fff7e6;
      transform: translateY(-1px);
    }

    #${OVERLAY_ID} .ap-ctrl-btn:focus-visible {
      outline: 2px solid var(--ap-gold-bright);
      outline-offset: 2px;
    }

    #${OVERLAY_ID} .ap-ctrl-btn:active {
      transform: translateY(0) scale(0.97);
    }

    #${OVERLAY_ID} .ap-mute-btn {
      width: 34px;
      padding: 0;
      font-size: 0.95rem;
    }

    /* Tap-anywhere-to-skip layout: shift subtitles cleanly above hint with zero overlap */
    #${OVERLAY_ID}.ap-tap-skip-active {
      pointer-events: auto;
      cursor: pointer;
    }

    #${OVERLAY_ID}.ap-tap-skip-active .ap-subtitle-wrap {
      bottom: calc(var(--ap-bar-h) + max(52px, calc(env(safe-area-inset-bottom, 0px) + 46px)));
    }

    #ap-tap-skip-hint {
      position: fixed;
      left: 50%;
      bottom: calc(var(--ap-bar-h) + max(10px, env(safe-area-inset-bottom, 0px)));
      transform: translateX(-50%);
      z-index: 63;
      pointer-events: none;
      display: none;
      padding: 6px 16px;
      border-radius: 999px;
      background: rgba(26, 8, 12, 0.66);
      border: 1px solid rgba(234, 185, 107, 0.46);
      color: rgba(255, 244, 228, 0.94);
      font-family: var(--ap-sans);
      font-size: clamp(0.72rem, 1.45vw, 0.84rem);
      font-weight: 700;
      letter-spacing: 0.08em;
      white-space: nowrap;
      text-shadow: 0 1px 6px rgba(0, 0, 0, 0.72);
      animation: ap-hint-pulse 2.2s ease-in-out infinite;
    }

    #ap-tap-skip-hint.is-visible {
      display: block;
    }

    @keyframes ap-hint-pulse {
      0%, 100% { opacity: 0.55; }
      50% { opacity: 0.98; }
    }

    @media (max-width: 520px) {
      #${OVERLAY_ID} .ap-ctrl-btn {
        height: 32px;
        font-size: 0.72rem;
        padding: 0 11px;
      }

      #${OVERLAY_ID} .ap-mute-btn {
        width: 32px;
        padding: 0;
      }

      #${OVERLAY_ID} .ap-subtitle-wrap {
        padding: 12px 18px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      #ap-title-crest .ap-title-wordmark,
      #ap-tap-skip-hint {
        animation: none;
        background-position: 50% 50%;
      }
      #${OVERLAY_ID},
      #${OVERLAY_ID} .ap-subtitle-wrap,
      #ap-start-prompt,
      #ap-start-prompt .ap-prompt-card,
      #${OVERLAY_ID} .ap-ctrl-btn {
        transition-duration: 0.01ms !important;
      }
    }
  `;

  document.head.appendChild(style);
}

export function createApothecaryAudioUI(options = {}) {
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
    if (overlay) overlay.classList.toggle('ap-tap-skip-active', on);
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
    if (target && typeof target.closest === 'function' && target.closest('.ap-controls')) return;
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
    overlay.setAttribute('aria-label', 'Cinemática Palacio Interior SMORS CAFE');

    overlay.innerHTML = `
      <div class="ap-letterbox ap-letterbox-top" aria-hidden="true"></div>
      <div class="ap-letterbox ap-letterbox-bottom" aria-hidden="true">
        <div class="ap-progress-track">
          <div class="ap-progress-fill"></div>
        </div>
      </div>

      <div id="ap-title-crest" aria-hidden="true">
        <div class="ap-title-eyebrow">✦ JARDÍN DEL PALACIO INTERIOR ✦</div>
        <h1 class="ap-title-main">
          <span class="ap-title-emoji">🍮</span>
          <span class="ap-title-wordmark">SMORS CAFE</span>
        </h1>
        <div class="ap-title-rule"></div>
        <p class="ap-title-tagline">Donde florece cada atardecer</p>
      </div>

      <div class="ap-subtitle-wrap" aria-live="polite">
        <p class="ap-subtitle-text"></p>
      </div>

      <div id="ap-tap-skip-hint" aria-hidden="true">Toca en cualquier lugar para jugar</div>

      <div id="ap-fade-veil" aria-hidden="true"></div>

      <div id="ap-start-prompt" role="dialog" aria-modal="true" aria-hidden="true" aria-label="Iniciar cinemática del Palacio Interior">
        <div class="ap-prompt-card">
          <p class="ap-prompt-title">🌸 Toca para entrar al Palacio Interior</p>
          <p class="ap-prompt-subtitle">Con Hana ni Natte • 1:31</p>
          <button type="button" class="ap-prompt-btn">▶ Iniciar cinemática</button>
        </div>
      </div>

      <div class="ap-controls">
        <button type="button" class="ap-ctrl-btn ap-mute-btn" aria-label="Silenciar sonido" aria-pressed="false" title="Silenciar sonido">🔊</button>
        <button type="button" class="ap-ctrl-btn ap-skip-btn">Saltar cinemática ⏭️</button>
      </div>
    `;

    progressFill = overlay.querySelector('.ap-progress-fill');
    subtitleWrap = overlay.querySelector('.ap-subtitle-wrap');
    subtitleText = overlay.querySelector('.ap-subtitle-text');
    fadeVeil = overlay.querySelector('#ap-fade-veil');
    titleCrest = overlay.querySelector('#ap-title-crest');
    startPrompt = overlay.querySelector('#ap-start-prompt');
    muteBtn = overlay.querySelector('.ap-mute-btn');
    skipBtn = overlay.querySelector('.ap-skip-btn');
    tapSkipHint = overlay.querySelector('#ap-tap-skip-hint');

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

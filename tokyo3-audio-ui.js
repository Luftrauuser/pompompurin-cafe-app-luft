// SMORS CAFE — Tokyo-III Wakes Up (83 s) Audio & Cinema Overlay Controller
// Zero-dependency ES module for deterministic audio-locked playback and 2.35:1 cinema UI.

export const DEFAULT_AUDIO_URL = './musica/Evangelion_2_22_-_TOKYO-III_Wakes_up_1080p.mp3';

const STYLE_ID = 'tokyo3-cinematic-styles';
const OVERLAY_ID = 'tokyo3-cinematic-overlay';
const DEFAULT_DURATION = 83.0;
const MAX_FALLBACK_DT = 0.5;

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
      --t3-bar-h: clamp(0px, calc((100vh - (100vw / 2.35)) / 2), 14vh);
      --t3-espresso-deep: #110a06;
      --t3-espresso-mid: #1c120c;
      --t3-gold-line: rgba(242, 200, 120, 0.72);
      --t3-gold-soft: rgba(242, 200, 120, 0.28);
      --t3-gold-bright: #fbe2a0;
      --t3-gold-rich: #d99f3c;
      --t3-ivory: #fff8ea;
      --t3-sans: 'Nunito', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      --t3-serif: 'Cormorant Garamond', 'Playfair Display', 'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, 'Times New Roman', serif;

      position: fixed;
      inset: 0;
      z-index: 60;
      pointer-events: none;
      overflow: hidden;
      opacity: 0;
      visibility: hidden;
      transition: opacity 0.35s ease, visibility 0.35s ease;
      font-family: var(--t3-sans);
      color: var(--t3-ivory);
      user-select: none;
      -webkit-user-select: none;
    }

    @supports (height: 100dvh) {
      #${OVERLAY_ID} {
        --t3-bar-h: clamp(0px, calc((100dvh - (100vw / 2.35)) / 2), 14dvh);
      }
    }

    #${OVERLAY_ID}.is-visible {
      opacity: 1;
      visibility: visible;
    }

    /* Widescreen 2.35:1 matte espresso-dark letterbox bars */
    #${OVERLAY_ID} .t3-letterbox {
      position: fixed;
      left: 0;
      right: 0;
      height: var(--t3-bar-h);
      z-index: 62;
      pointer-events: none;
      box-sizing: border-box;
    }

    #${OVERLAY_ID} .t3-letterbox-top {
      top: 0;
      background: linear-gradient(180deg, var(--t3-espresso-deep) 0%, var(--t3-espresso-mid) 100%);
      border-bottom: 1px solid var(--t3-gold-line);
      box-shadow: 0 1px 12px rgba(242, 200, 120, 0.14);
    }

    #${OVERLAY_ID} .t3-letterbox-bottom {
      bottom: 0;
      background: linear-gradient(0deg, var(--t3-espresso-deep) 0%, var(--t3-espresso-mid) 100%);
      border-top: 1px solid var(--t3-gold-line);
      box-shadow: 0 -1px 12px rgba(242, 200, 120, 0.14);
    }

    /* Crisp 2.5px golden progress bar along the top edge of the bottom letterbox */
    #${OVERLAY_ID} .t3-progress-track {
      position: absolute;
      top: -1.5px;
      left: 0;
      right: 0;
      height: 2.5px;
      background: rgba(242, 200, 120, 0.14);
      overflow: hidden;
      pointer-events: none;
    }

    #${OVERLAY_ID} .t3-progress-fill {
      width: 100%;
      height: 100%;
      transform-origin: left center;
      transform: scaleX(0);
      background: linear-gradient(90deg, #b87c24 0%, #f0be5b 58%, #fff1c2 100%);
      box-shadow: 0 0 8px rgba(251, 226, 160, 0.75);
      will-change: transform;
    }

    /* Radiant morning-sky title crest */
    #t3-title-crest {
      position: fixed;
      left: 50%;
      top: 43%;
      transform: translate(-50%, -50%) scale(0.96);
      z-index: 62;
      pointer-events: none;
      text-align: center;
      opacity: 0;
      width: min(92vw, 760px);
      padding: 28px 20px;
      will-change: opacity, transform;
    }

    #t3-title-crest::before {
      content: '';
      position: absolute;
      inset: -52% -26%;
      border-radius: 50%;
      background: radial-gradient(
        ellipse closest-side at center,
        rgba(255, 240, 198, 0.28) 0%,
        rgba(242, 194, 102, 0.12) 44%,
        rgba(24, 14, 8, 0) 100%
      );
      pointer-events: none;
      z-index: -1;
    }

    #t3-title-crest .t3-title-eyebrow {
      font-family: var(--t3-sans);
      font-size: clamp(0.68rem, 1.35vw, 0.86rem);
      font-weight: 700;
      letter-spacing: 0.34em;
      text-transform: uppercase;
      color: #ffedc2;
      text-shadow:
        0 1px 6px rgba(18, 10, 5, 0.8),
        0 0 18px rgba(255, 220, 138, 0.55);
      margin-bottom: 10px;
    }

    #t3-title-crest .t3-title-main {
      font-family: var(--t3-serif);
      font-weight: 700;
      font-size: clamp(2.15rem, 6.4vw, 4.7rem);
      line-height: 1.05;
      letter-spacing: 0.08em;
      margin: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.22em;
      filter: drop-shadow(0 4px 18px rgba(16, 8, 4, 0.68));
    }

    #t3-title-crest .t3-title-emoji {
      font-style: normal;
      font-size: 0.88em;
      transform: translateY(-0.04em);
      filter: drop-shadow(0 0 12px rgba(255, 222, 145, 0.55));
    }

    #t3-title-crest .t3-title-wordmark {
      background: linear-gradient(
        112deg,
        #c88a2b 0%,
        #f3ca6b 26%,
        #fff7db 48%,
        #f1c45e 66%,
        #c98b2c 100%
      );
      background-size: 220% 100%;
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
      animation: t3-gold-shimmer 4.6s linear infinite;
    }

    #t3-title-crest .t3-title-rule {
      width: min(260px, 56vw);
      height: 1px;
      margin: 14px auto 12px;
      background: linear-gradient(
        90deg,
        rgba(242, 200, 120, 0) 0%,
        rgba(255, 232, 174, 0.92) 50%,
        rgba(242, 200, 120, 0) 100%
      );
      box-shadow: 0 0 10px rgba(255, 220, 135, 0.5);
    }

    #t3-title-crest .t3-title-tagline {
      font-family: var(--t3-serif);
      font-style: italic;
      font-weight: 500;
      font-size: clamp(1.05rem, 2.3vw, 1.52rem);
      letter-spacing: 0.06em;
      color: #fff6e3;
      text-shadow:
        0 2px 10px rgba(18, 10, 5, 0.82),
        0 0 22px rgba(242, 198, 114, 0.35);
      margin: 0;
    }

    @keyframes t3-gold-shimmer {
      0% { background-position: 180% 50%; }
      100% { background-position: -40% 50%; }
    }

    /* Bottom-center elegant italic serif subtitle with feathered dark scrim */
    #${OVERLAY_ID} .t3-subtitle-wrap {
      position: fixed;
      left: 50%;
      bottom: calc(var(--t3-bar-h) + max(14px, env(safe-area-inset-bottom, 0px)));
      transform: translate(-50%, 6px);
      z-index: 63;
      pointer-events: none;
      width: min(92vw, 820px);
      padding: 16px 34px;
      text-align: center;
      opacity: 0;
      transition: opacity 0.32s ease, transform 0.32s ease;
      background: radial-gradient(
        ellipse at center,
        rgba(17, 10, 6, 0.72) 0%,
        rgba(17, 10, 6, 0.44) 56%,
        rgba(17, 10, 6, 0) 82%
      );
      will-change: opacity, transform;
    }

    #${OVERLAY_ID} .t3-subtitle-wrap.has-text {
      opacity: 1;
      transform: translate(-50%, 0);
    }

    #${OVERLAY_ID} .t3-subtitle-text {
      font-family: var(--t3-serif);
      font-style: italic;
      font-weight: 500;
      font-size: clamp(1.04rem, 2.25vw, 1.5rem);
      line-height: 1.4;
      letter-spacing: 0.02em;
      color: var(--t3-ivory);
      text-shadow:
        0 1px 3px rgba(0, 0, 0, 0.92),
        0 2px 14px rgba(12, 7, 4, 0.85);
      margin: 0;
    }

    /* Fullscreen black fade veil */
    #t3-fade-veil {
      position: fixed;
      inset: 0;
      z-index: 64;
      background: #000000;
      opacity: 0;
      pointer-events: none;
      will-change: opacity;
    }

    /* Centered anime-cinema autoplay prompt */
    #t3-start-prompt {
      position: fixed;
      inset: 0;
      z-index: 65;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      background: radial-gradient(
        circle at center,
        rgba(28, 17, 10, 0.48) 0%,
        rgba(12, 7, 4, 0.74) 100%
      );
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transition: opacity 0.35s ease, visibility 0.35s ease;
      cursor: pointer;
    }

    #t3-start-prompt.is-open {
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
    }

    #t3-start-prompt .t3-prompt-card {
      position: relative;
      max-width: 420px;
      width: 100%;
      text-align: center;
      padding: 32px 28px 28px;
      border-radius: 18px;
      background: linear-gradient(165deg, rgba(32, 20, 12, 0.86) 0%, rgba(18, 11, 7, 0.92) 100%);
      border: 1px solid rgba(242, 200, 120, 0.52);
      box-shadow:
        0 20px 60px rgba(0, 0, 0, 0.58),
        0 0 0 1px rgba(255, 240, 200, 0.08) inset,
        0 0 42px rgba(242, 196, 104, 0.16);
      transform: translateY(8px) scale(0.98);
      transition: transform 0.35s ease;
    }

    #t3-start-prompt.is-open .t3-prompt-card {
      transform: translateY(0) scale(1);
    }

    #t3-start-prompt .t3-prompt-title {
      margin: 0 0 8px;
      font-family: var(--t3-serif);
      font-size: clamp(1.45rem, 3.8vw, 1.85rem);
      font-weight: 700;
      letter-spacing: 0.02em;
      color: #fff3d2;
      text-shadow: 0 2px 14px rgba(242, 196, 104, 0.28);
    }

    #t3-start-prompt .t3-prompt-subtitle {
      margin: 0 0 22px;
      font-family: var(--t3-sans);
      font-size: 0.9rem;
      font-weight: 600;
      letter-spacing: 0.08em;
      color: rgba(245, 224, 178, 0.82);
    }

    #t3-start-prompt .t3-prompt-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 12px 26px;
      border-radius: 999px;
      border: 1px solid rgba(255, 234, 178, 0.78);
      background: linear-gradient(135deg, #d89b38 0%, #f5d07a 52%, #dca13f 100%);
      color: #1f1208;
      font-family: var(--t3-sans);
      font-size: 0.95rem;
      font-weight: 800;
      letter-spacing: 0.04em;
      box-shadow:
        0 6px 22px rgba(232, 175, 72, 0.38),
        0 1px 0 rgba(255, 255, 255, 0.5) inset;
      cursor: pointer;
      transition: transform 0.18s ease, box-shadow 0.18s ease, filter 0.18s ease;
    }

    #t3-start-prompt:hover .t3-prompt-btn,
    #t3-start-prompt .t3-prompt-btn:focus-visible {
      transform: translateY(-1px) scale(1.02);
      box-shadow:
        0 8px 28px rgba(245, 200, 102, 0.52),
        0 1px 0 rgba(255, 255, 255, 0.65) inset;
      filter: brightness(1.04);
      outline: none;
    }

    #t3-start-prompt:active .t3-prompt-btn {
      transform: translateY(0) scale(0.99);
    }

    /* Top-left discreet chapter tag */
    #${OVERLAY_ID} .t3-chapter-pill {
      position: fixed;
      top: max(12px, env(safe-area-inset-top, 0px));
      left: max(14px, env(safe-area-inset-left, 0px));
      z-index: 66;
      pointer-events: none;
      max-width: min(56vw, 380px);
      padding: 6px 13px;
      border-radius: 999px;
      background: rgba(19, 12, 8, 0.62);
      border: 1px solid var(--t3-gold-soft);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      font-family: var(--t3-sans);
      font-size: 0.68rem;
      font-weight: 700;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      color: var(--t3-gold-bright);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      opacity: 0;
      transform: translateY(-4px);
      transition: opacity 0.3s ease, transform 0.3s ease;
    }

    #${OVERLAY_ID} .t3-chapter-pill.has-text {
      opacity: 1;
      transform: translateY(0);
    }

    /* Top-right controls (always clickable above veil & prompt) */
    #${OVERLAY_ID} .t3-controls {
      position: fixed;
      top: max(10px, env(safe-area-inset-top, 0px));
      right: max(12px, env(safe-area-inset-right, 0px));
      z-index: 66;
      display: flex;
      align-items: center;
      gap: 8px;
      pointer-events: none;
    }

    #${OVERLAY_ID} .t3-ctrl-btn {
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
      border: 1px solid rgba(242, 200, 120, 0.36);
      background: rgba(19, 12, 8, 0.66);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      color: #faecd0;
      font-family: var(--t3-sans);
      font-size: 0.78rem;
      font-weight: 700;
      letter-spacing: 0.04em;
      cursor: pointer;
      transition: background 0.2s ease, border-color 0.2s ease, transform 0.16s ease, color 0.2s ease;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.28);
    }

    #${OVERLAY_ID} .t3-ctrl-btn:hover {
      background: rgba(42, 26, 16, 0.86);
      border-color: rgba(248, 212, 134, 0.72);
      color: #fff8e8;
      transform: translateY(-1px);
    }

    #${OVERLAY_ID} .t3-ctrl-btn:focus-visible {
      outline: 2px solid var(--t3-gold-bright);
      outline-offset: 2px;
    }

    #${OVERLAY_ID} .t3-ctrl-btn:active {
      transform: translateY(0) scale(0.97);
    }

    #${OVERLAY_ID} .t3-mute-btn {
      width: 34px;
      padding: 0;
      font-size: 0.95rem;
    }

    @media (max-width: 520px) {
      #${OVERLAY_ID} .t3-chapter-pill {
        max-width: 44vw;
        font-size: 0.6rem;
        letter-spacing: 0.14em;
        padding: 5px 10px;
      }

      #${OVERLAY_ID} .t3-ctrl-btn {
        height: 32px;
        font-size: 0.72rem;
        padding: 0 11px;
      }

      #${OVERLAY_ID} .t3-mute-btn {
        width: 32px;
        padding: 0;
      }

      #${OVERLAY_ID} .t3-subtitle-wrap {
        padding: 12px 18px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      #t3-title-crest .t3-title-wordmark {
        animation: none;
        background-position: 50% 50%;
      }
      #${OVERLAY_ID},
      #${OVERLAY_ID} .t3-subtitle-wrap,
      #${OVERLAY_ID} .t3-chapter-pill,
      #t3-start-prompt,
      #t3-start-prompt .t3-prompt-card,
      #${OVERLAY_ID} .t3-ctrl-btn {
        transition-duration: 0.01ms !important;
      }
    }
  `;

  document.head.appendChild(style);
}

export function createAudioUIController(options = {}) {
  const onSkip = typeof options.onSkip === 'function' ? options.onSkip : () => {};
  const onEnded = typeof options.onEnded === 'function' ? options.onEnded : () => {};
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

  // Cached DOM state to avoid redundant 60fps writes
  const stateCache = {
    progress01: -1,
    chapterLabel: '',
    subtitle: '',
    fadeBlack: -1,
    titleOpacity: -1,
  };

  // HTMLAudioElement setup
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
  let chapterPill = null;
  let subtitleWrap = null;
  let subtitleText = null;
  let fadeVeil = null;
  let titleCrest = null;
  let startPrompt = null;
  let muteBtn = null;
  let skipBtn = null;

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
    stateCache.chapterLabel = '';
    stateCache.subtitle = '';
    stateCache.fadeBlack = -1;
    stateCache.titleOpacity = -1;

    if (progressFill) progressFill.style.transform = 'scaleX(0)';
    if (chapterPill) {
      chapterPill.textContent = '';
      chapterPill.classList.remove('has-text');
    }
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

    // Only fall back to deltaTime clock if audio genuinely failed to load / is unsupported.
    if (hasMediaError || errName === 'NotSupportedError') {
      activateFallbackClock();
      return;
    }

    // Autoplay blocked (NotAllowedError or generic rejected Promise): freeze at 0.00s and prompt.
    lastTime = 0;
    fallbackTime = 0;
    resetAudioTimeToZero();
    setPromptVisible(true);
  }

  function handleAudioEnded() {
    if (disposed || !active) return;
    const endedTime = audio && Number.isFinite(audio.duration) && audio.duration > 0
      ? audio.duration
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

  function handleKeyDown(event) {
    if (disposed || !active || !awaitingGesture) return;
    if (event.key !== 'Enter' && event.key !== ' ' && event.code !== 'Space') return;

    // Do not hijack Enter/Space when focused on Skip or Mute controls.
    const target = event.target;
    if (target && (target === skipBtn || target === muteBtn)) return;

    handleUserStart(event);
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
    overlay.setAttribute('aria-label', 'Cinemática Tokyo-III SMORS CAFE');

    overlay.innerHTML = `
      <div class="t3-letterbox t3-letterbox-top" aria-hidden="true"></div>
      <div class="t3-letterbox t3-letterbox-bottom" aria-hidden="true">
        <div class="t3-progress-track">
          <div class="t3-progress-fill"></div>
        </div>
      </div>

      <div id="t3-title-crest" aria-hidden="true">
        <div class="t3-title-eyebrow">✦ GRAN INAUGURACIÓN ✦</div>
        <h1 class="t3-title-main">
          <span class="t3-title-emoji">🍮</span>
          <span class="t3-title-wordmark">SMORS CAFE</span>
        </h1>
        <div class="t3-title-rule"></div>
        <p class="t3-title-tagline">Un nuevo amanecer juntos</p>
      </div>

      <div class="t3-subtitle-wrap" aria-live="polite">
        <p class="t3-subtitle-text"></p>
      </div>

      <div id="t3-fade-veil" aria-hidden="true"></div>

      <div id="t3-start-prompt" role="dialog" aria-modal="true" aria-hidden="true" aria-label="Iniciar cinemática de Tokyo-III">
        <div class="t3-prompt-card">
          <p class="t3-prompt-title">☀️ Toca para despertar Tokyo-III</p>
          <p class="t3-prompt-subtitle">Con música original • 1:23</p>
          <button type="button" class="t3-prompt-btn">▶ Iniciar cinemática</button>
        </div>
      </div>

      <div class="t3-chapter-pill" aria-hidden="true"></div>

      <div class="t3-controls">
        <button type="button" class="t3-ctrl-btn t3-mute-btn" aria-label="Silenciar sonido" aria-pressed="false" title="Silenciar sonido">🔊</button>
        <button type="button" class="t3-ctrl-btn t3-skip-btn">Saltar cinemática ⏭️</button>
      </div>
    `;

    progressFill = overlay.querySelector('.t3-progress-fill');
    chapterPill = overlay.querySelector('.t3-chapter-pill');
    subtitleWrap = overlay.querySelector('.t3-subtitle-wrap');
    subtitleText = overlay.querySelector('.t3-subtitle-text');
    fadeVeil = overlay.querySelector('#t3-fade-veil');
    titleCrest = overlay.querySelector('#t3-title-crest');
    startPrompt = overlay.querySelector('#t3-start-prompt');
    muteBtn = overlay.querySelector('.t3-mute-btn');
    skipBtn = overlay.querySelector('.t3-skip-btn');

    updateMuteButtonUI();

    startPrompt.addEventListener('click', handleUserStart);
    muteBtn.addEventListener('click', handleMuteClick);
    skipBtn.addEventListener('click', handleSkipClick);

    document.body.appendChild(overlay);
  }

  if (audio) {
    audio.addEventListener('ended', handleAudioEnded);
    audio.addEventListener('error', handleAudioError);
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', handleKeyDown);
  }

  function play(audioUrl = DEFAULT_AUDIO_URL) {
    if (disposed) return;

    playSessionId += 1;
    const sessionId = playSessionId;

    active = true;
    fallbackActive = false;
    endedFired = false;
    lastTime = 0;
    fallbackTime = 0;

    ensureOverlayMounted();
    resetVisualState();
    setPromptVisible(false);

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

    // Deterministic audio-locked clock when HTMLAudioElement is actively playing.
    if (
      !fallbackActive &&
      audio &&
      !audio.paused &&
      !audio.ended &&
      Number.isFinite(audio.currentTime)
    ) {
      lastTime = audio.currentTime;
      return audio.currentTime;
    }

    // Monotonic fallback clock ONLY after genuine audio load failure (onerror / NotSupportedError).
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
    if (disposed || !overlay || !meta || typeof meta !== 'object') return;

    if (meta.progress01 !== undefined) {
      const p = clamp01(meta.progress01);
      if (p !== stateCache.progress01) {
        stateCache.progress01 = p;
        if (progressFill) {
          progressFill.style.transform = `scaleX(${p.toFixed(5)})`;
        }
      }
    }

    if (meta.chapterLabel !== undefined) {
      const label = typeof meta.chapterLabel === 'string' ? meta.chapterLabel.trim() : '';
      if (label !== stateCache.chapterLabel) {
        stateCache.chapterLabel = label;
        if (chapterPill) {
          chapterPill.textContent = label;
          chapterPill.classList.toggle('has-text', label.length > 0);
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
    endedFired = false;
    lastTime = 0;
    fallbackTime = 0;

    setPromptVisible(false);

    if (audio) {
      try {
        audio.pause();
      } catch {
        // Ignore pause errors on torn-down media elements.
      }
      resetAudioTimeToZero();
    }

    if (overlay) {
      overlay.classList.remove('is-visible');
    }
    resetVisualState();
  }

  function dispose() {
    if (disposed) return;
    stop();
    disposed = true;

    if (audio) {
      audio.removeEventListener('ended', handleAudioEnded);
      audio.removeEventListener('error', handleAudioError);
      try {
        audio.removeAttribute('src');
        audio.load();
      } catch {
        // Ignore cleanup errors.
      }
    }

    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', handleKeyDown);
    }

    if (startPrompt) startPrompt.removeEventListener('click', handleUserStart);
    if (muteBtn) muteBtn.removeEventListener('click', handleMuteClick);
    if (skipBtn) skipBtn.removeEventListener('click', handleSkipClick);

    if (overlay && overlay.parentNode) {
      overlay.parentNode.removeChild(overlay);
    }

    overlay = null;
    progressFill = null;
    chapterPill = null;
    subtitleWrap = null;
    subtitleText = null;
    fadeVeil = null;
    titleCrest = null;
    startPrompt = null;
    muteBtn = null;
    skipBtn = null;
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

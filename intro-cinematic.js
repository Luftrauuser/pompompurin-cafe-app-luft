// =========================================================================
// SMORS CAFE — Cinemática Inicial Híbrida ("El Amanecer de SMORS CAFE")
// =========================================================================
// Combina un prólogo ilustrado cozy (sobre con sello de pudin + carta)
// con un plano secuencia 3D en tiempo real sobre la cafetería y Purin,
// 2 momentos interactivos mágicos, partículas en canvas HiDPI y botón Saltar.

const STYLE_ELEMENT_ID = 'intro-cinematic-styles';

function injectIntroStyles() {
  if (document.getElementById(STYLE_ELEMENT_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ELEMENT_ID;
  style.textContent = `
    #intro-cinematic-overlay {
      position: fixed;
      inset: 0;
      z-index: 60;
      overflow: hidden;
      font-family: inherit;
      user-select: none;
      -webkit-user-select: none;
      touch-action: manipulation;
    }
    #intro-cinematic-overlay.hidden { display: none !important; }

    /* Fondo del prólogo 2D al amanecer */
    .ic-storybook-bg {
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, #FFF7E4 0%, #FFE4BF 52%, #FAD0DA 100%);
      transition: opacity 0.85s ease, transform 0.85s ease;
    }
    .ic-sunbeams {
      position: absolute;
      left: 50%;
      top: 44%;
      width: 170vmax;
      height: 170vmax;
      transform: translate(-50%, -50%);
      background: repeating-conic-gradient(
        from 0deg,
        rgba(255, 248, 214, 0.34) 0deg 12deg,
        rgba(255, 248, 214, 0.0) 12deg 28deg
      );
      animation: icSpinSlow 46s linear infinite;
      pointer-events: none;
    }
    .ic-cloud {
      position: absolute;
      background: rgba(255, 253, 247, 0.78);
      border-radius: 999px;
      box-shadow: 0 8px 24px rgba(214, 152, 92, 0.14);
      pointer-events: none;
    }
    .ic-cloud::before, .ic-cloud::after {
      content: '';
      position: absolute;
      background: inherit;
      border-radius: 999px;
    }
    .ic-cloud-a {
      width: 138px; height: 42px; top: 14%; left: -160px;
      animation: icCloudDrift 26s linear infinite;
    }
    .ic-cloud-a::before { width: 58px; height: 58px; top: -26px; left: 22px; }
    .ic-cloud-a::after { width: 46px; height: 46px; top: -18px; left: 68px; }

    .ic-cloud-b {
      width: 112px; height: 34px; top: 27%; left: -150px;
      opacity: 0.72;
      animation: icCloudDrift 34s linear infinite 9s;
    }
    .ic-cloud-b::before { width: 46px; height: 46px; top: -20px; left: 16px; }
    .ic-cloud-b::after { width: 38px; height: 38px; top: -14px; left: 52px; }

    .ic-cloud-c {
      width: 164px; height: 48px; bottom: 18%; left: -190px;
      opacity: 0.65;
      animation: icCloudDrift 30s linear infinite 4s;
    }
    .ic-cloud-c::before { width: 68px; height: 68px; top: -30px; left: 28px; }
    .ic-cloud-c::after { width: 54px; height: 54px; top: -22px; left: 84px; }

    /* Sobre sellado interactivo */
    .ic-envelope-wrap {
      position: relative;
      width: min(310px, 82vw);
      height: 204px;
      cursor: pointer;
      filter: drop-shadow(0 18px 34px rgba(108, 60, 22, 0.24));
      animation: icFloat 3.2s ease-in-out infinite;
      transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease;
    }
    .ic-envelope-wrap:hover { transform: scale(1.03); }
    .ic-envelope-wrap:active { transform: scale(0.97); }
    .ic-env-body {
      position: absolute;
      inset: 0;
      border-radius: 22px;
      background: linear-gradient(180deg, #FFFDF5 0%, #FFF2D8 100%);
      border: 3px solid #D9B077;
      overflow: hidden;
    }
    .ic-env-letter-peek {
      position: absolute;
      left: 16px; right: 16px; top: 18px; bottom: 16px;
      border-radius: 16px;
      background: linear-gradient(180deg, #FFFFFF 0%, #FFF8E8 100%);
      border: 2px solid #ECC882;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-start;
      padding-top: 18px;
      color: #6B3E21;
      font-weight: 800;
      font-size: 12px;
      transition: transform 0.72s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .ic-env-front-pocket {
      position: absolute;
      inset: 0;
      pointer-events: none;
      clip-path: polygon(0 100%, 0 36%, 50% 66%, 100% 36%, 100% 100%);
      background: linear-gradient(180deg, #FDEBC8 0%, #F7DCAC 100%);
      border-top: 2px solid #DEC08B;
      border-radius: 0 0 19px 19px;
    }
    .ic-env-flap {
      position: absolute;
      left: -1px; right: -1px; top: -1px;
      height: 58%;
      transform-origin: top center;
      transform-style: preserve-3d;
      transition: transform 0.72s cubic-bezier(0.22, 1, 0.36, 1);
      z-index: 3;
      pointer-events: none;
    }
    .ic-env-flap-shape {
      width: 100%; height: 100%;
      clip-path: polygon(0 0, 100% 0, 50% 100%);
      background: linear-gradient(180deg, #FFF7E2 0%, #F6D8A4 100%);
      border-radius: 20px 20px 0 0;
      filter: drop-shadow(0 4px 6px rgba(130, 78, 28, 0.16));
    }
    .ic-wax-seal {
      position: absolute;
      left: 50%;
      top: 52%;
      transform: translate(-50%, -50%);
      width: 68px;
      height: 68px;
      border-radius: 999px;
      background: radial-gradient(circle at 32% 28%, #FFE88E 0%, #F4B63A 55%, #C97A12 100%);
      border: 3px solid #FFF6D2;
      box-shadow: 0 6px 16px rgba(146, 78, 12, 0.36), inset 0 -3px 6px rgba(128, 64, 6, 0.25);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 32px;
      z-index: 4;
      animation: icSealPulse 1.9s ease-in-out infinite;
      transition: transform 0.38s ease, opacity 0.32s ease;
    }
    .ic-envelope-wrap.opening { animation: none; }
    .ic-envelope-wrap.opening .ic-wax-seal {
      transform: translate(-50%, -50%) scale(1.42) rotate(18deg);
      opacity: 0;
    }
    .ic-envelope-wrap.opening .ic-env-flap {
      transform: perspective(700px) rotateX(170deg);
    }
    .ic-envelope-wrap.opening .ic-env-letter-peek {
      transform: translateY(-48%);
    }

    /* Carta ilustrada */
    .ic-letter-card {
      width: min(410px, 90vw);
      background: linear-gradient(180deg, #FFFDF8 0%, #FFF4DF 100%);
      border: 3px solid #E3BA72;
      border-radius: 30px;
      box-shadow: 0 22px 54px rgba(84, 44, 16, 0.28), inset 0 0 0 5px rgba(255, 255, 255, 0.65);
      animation: icCardEnter 0.65s cubic-bezier(0.22, 1, 0.36, 1) both;
      cursor: pointer;
    }

    /* Flash dorado para revelar el 3D */
    .ic-flash {
      position: absolute;
      inset: 0;
      background: radial-gradient(circle at 50% 45%, #FFFDF4 0%, #FFEAB3 58%, #F8CA76 100%);
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.65s ease;
      z-index: 8;
    }

    /* Barras letterbox cinematográficas caramelo */
    .ic-letterbox {
      position: absolute;
      left: 0; right: 0;
      height: clamp(46px, 9.5vh, 78px);
      background: linear-gradient(180deg, #3B2314 0%, #2C180C 100%);
      z-index: 4;
      pointer-events: none;
      transition: transform 0.72s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .ic-letterbox-top {
      top: 0;
      border-bottom: 2px solid #E8B84B;
      box-shadow: 0 8px 24px rgba(44, 24, 12, 0.35);
      transform: translateY(-105%);
    }
    .ic-letterbox-bottom {
      bottom: 0;
      border-top: 2px solid #E8B84B;
      box-shadow: 0 -8px 24px rgba(44, 24, 12, 0.35);
      transform: translateY(105%);
    }
    .ic-letterbox.visible { transform: translateY(0); }

    /* Cartel colgante CERRADO / ABIERTO con giro 3D */
    .ic-sign-stage {
      perspective: 900px;
      pointer-events: auto;
      cursor: pointer;
    }
    .ic-sign-swing {
      transform-origin: top center;
      animation: icSignSwing 3.2s ease-in-out infinite;
    }
    .ic-sign-board {
      position: relative;
      width: 230px;
      height: 82px;
      transform-style: preserve-3d;
      transition: transform 0.85s cubic-bezier(0.34, 1.4, 0.64, 1);
    }
    .ic-sign-board.flipped {
      transform: rotateY(180deg);
    }
    .ic-sign-face {
      position: absolute;
      inset: 0;
      backface-visibility: hidden;
      -webkit-backface-visibility: hidden;
      border-radius: 20px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      box-shadow: 0 14px 28px rgba(44, 24, 12, 0.35);
    }
    .ic-sign-front {
      background: linear-gradient(180deg, #7C4A27 0%, #593118 100%);
      border: 3px solid #E8C07A;
      color: #FFF3D4;
    }
    .ic-sign-back {
      transform: rotateY(180deg);
      background: linear-gradient(180deg, #FFF7C8 0%, #FFD66B 55%, #F4A926 100%);
      border: 3px solid #FFFDF2;
      color: #4A2618;
      box-shadow: 0 14px 36px rgba(244, 169, 38, 0.55);
    }

    /* Subtítulo cinematográfico */
    .ic-subtitle-pill {
      background: rgba(59, 35, 20, 0.86);
      border: 2px solid rgba(238, 198, 114, 0.9);
      color: #FFF8E8;
      box-shadow: 0 10px 28px rgba(32, 16, 6, 0.35);
      backdrop-filter: blur(6px);
      -webkit-backdrop-filter: blur(6px);
      animation: icSubFade 0.45s ease both;
    }

    /* Título final */
    .ic-title-crest {
      animation: icTitlePop 0.8s cubic-bezier(0.22, 1, 0.36, 1) both;
      text-shadow: 0 4px 18px rgba(92, 46, 10, 0.35), 0 0 2px #FFFDF5;
    }

    /* Botón CTA pulsante */
    .ic-cta-pulse {
      animation: icBtnPulse 1.85s ease-in-out infinite;
    }

    @keyframes icSpinSlow {
      from { transform: translate(-50%, -50%) rotate(0deg); }
      to { transform: translate(-50%, -50%) rotate(360deg); }
    }
    @keyframes icCloudDrift {
      from { transform: translateX(0); }
      to { transform: translateX(calc(100vw + 360px)); }
    }
    @keyframes icFloat {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-9px); }
    }
    @keyframes icSealPulse {
      0%, 100% { transform: translate(-50%, -50%) scale(1); box-shadow: 0 6px 16px rgba(146, 78, 12, 0.36), 0 0 0 0 rgba(255, 224, 120, 0.65); }
      50% { transform: translate(-50%, -50%) scale(1.07); box-shadow: 0 8px 20px rgba(146, 78, 12, 0.42), 0 0 0 12px rgba(255, 224, 120, 0); }
    }
    @keyframes icCardEnter {
      0% { opacity: 0; transform: translateY(42px) scale(0.88) rotate(-2deg); }
      100% { opacity: 1; transform: translateY(0) scale(1) rotate(0deg); }
    }
    @keyframes icSignSwing {
      0%, 100% { transform: rotate(-2.5deg); }
      50% { transform: rotate(2.5deg); }
    }
    @keyframes icSubFade {
      0% { opacity: 0; transform: translateY(10px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    @keyframes icTitlePop {
      0% { opacity: 0; transform: scale(0.72) translateY(18px); }
      100% { opacity: 1; transform: scale(1) translateY(0); }
    }
    @keyframes icBtnPulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.045); }
    }
  `;
  document.head.appendChild(style);
}

function createStorybookSvg() {
  return `
    <svg viewBox="0 0 280 148" class="w-full max-w-[270px] mx-auto rounded-2xl border-2 border-[#ECC989] shadow-inner bg-[#FFF7E2]" aria-hidden="true">
      <defs>
        <linearGradient id="icSkyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFE6C4" />
          <stop offset="65%" stop-color="#FFF5D9" />
          <stop offset="100%" stop-color="#FFEBF0" />
        </linearGradient>
        <linearGradient id="icSunGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFF6A6" />
          <stop offset="100%" stop-color="#FFCA57" />
        </linearGradient>
        <linearGradient id="icPudGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFE37A" />
          <stop offset="100%" stop-color="#F6B948" />
        </linearGradient>
      </defs>
      <rect width="280" height="148" fill="url(#icSkyGrad)" />
      <!-- Sol del amanecer -->
      <circle cx="140" cy="72" r="42" fill="url(#icSunGrad)" opacity="0.65" />
      <circle cx="140" cy="72" r="28" fill="#FFF7C4" opacity="0.85" />
      <!-- Toldo rayado SMORS CAFE -->
      <path d="M22 18 H258 L252 46 Q240 58 228 46 Q216 58 204 46 Q192 58 180 46 Q168 58 156 46 Q144 58 132 46 Q120 58 108 46 Q96 58 84 46 Q72 58 60 46 Q48 58 36 46 Q28 52 22 46 Z" fill="#FFFDF7" stroke="#A66534" stroke-width="2" />
      <path d="M28 18 H52 L48 48 Q38 56 26 48 Z" fill="#E89378" opacity="0.85" />
      <path d="M76 18 H100 L96 48 Q86 56 74 48 Z" fill="#E89378" opacity="0.85" />
      <path d="M124 18 H148 L144 48 Q134 56 122 48 Z" fill="#E89378" opacity="0.85" />
      <path d="M172 18 H196 L192 48 Q182 56 170 48 Z" fill="#E89378" opacity="0.85" />
      <path d="M220 18 H244 L240 48 Q230 56 218 48 Z" fill="#E89378" opacity="0.85" />
      <!-- Mostrador -->
      <rect x="0" y="114" width="280" height="34" fill="#D9A76E" />
      <rect x="0" y="110" width="280" height="10" rx="4" fill="#F0CCA0" stroke="#9C6030" stroke-width="1.5" />
      <!-- Boina de Pompompurin -->
      <g transform="translate(88, 92) rotate(-6)">
        <ellipse cx="0" cy="4" rx="34" ry="15" fill="#7D4322" stroke="#4F2811" stroke-width="2" />
        <ellipse cx="-6" cy="0" rx="18" ry="6" fill="#A05A32" opacity="0.55" />
        <circle cx="0" cy="-11" r="4.5" fill="#5E3016" stroke="#4F2811" stroke-width="1.5" />
      </g>
      <!-- Taza/flan pudin humeante -->
      <g transform="translate(184, 72)">
        <!-- Vapor -->
        <path d="M-8 -8 Q-12 -18 -6 -26" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.9" />
        <path d="M6 -10 Q10 -20 4 -28" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.85" />
        <!-- Plato -->
        <ellipse cx="0" cy="40" rx="34" ry="7" fill="#FFFDF7" stroke="#C79458" stroke-width="2" />
        <!-- Pudin -->
        <path d="M-22 38 L-16 10 Q0 4 16 10 L22 38 Q0 43 -22 38 Z" fill="url(#icPudGrad)" stroke="#9C6030" stroke-width="2" />
        <!-- Caramelo -->
        <path d="M-16 12 Q0 4 16 12 Q18 18 12 18 Q6 14 0 21 Q-6 14 -12 19 Q-17 19 -16 12 Z" fill="#6F381B" />
        <circle cx="-6" cy="11" r="2.2" fill="#FFF2C2" opacity="0.8" />
        <!-- Carita kawaii -->
        <circle cx="-6" cy="27" r="2" fill="#4A2618" />
        <circle cx="6" cy="27" r="2" fill="#4A2618" />
        <path d="M-3 31 Q0 34 3 31" fill="none" stroke="#4A2618" stroke-width="1.8" stroke-linecap="round" />
        <ellipse cx="-11" cy="30" rx="3" ry="1.8" fill="#FF9AA8" opacity="0.7" />
        <ellipse cx="11" cy="30" rx="3" ry="1.8" fill="#FF9AA8" opacity="0.7" />
      </g>
      <!-- Estrellitas -->
      <text x="34" y="84" font-size="16" fill="#F5A623">✦</text>
      <text x="234" y="78" font-size="14" fill="#F285A0">✦</text>
      <text x="136" y="64" font-size="12" fill="#E89D1E">★</text>
    </svg>
  `;
}

export function createIntroCinematicController(deps = {}) {
  const {
    THREE,
    camera,
    controls,
    purinRoot,
    purinAnim,
    audio,
    triggerPurinJoyHop,
    setHudVisible,
    onBeforeStart,
    onAfterEnd
  } = deps;

  injectIntroStyles();

  // Contenedor principal de la cinemática
  const overlay = document.createElement('div');
  overlay.id = 'intro-cinematic-overlay';
  overlay.className = 'hidden';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Cinemática inicial de SMORS CAFE');

  overlay.innerHTML = `
    <!-- Fondo ilustrado 2D (Fases 1 y 2) -->
    <div id="ic-storybook-bg" class="ic-storybook-bg">
      <div class="ic-sunbeams"></div>
      <div class="ic-cloud ic-cloud-a"></div>
      <div class="ic-cloud ic-cloud-b"></div>
      <div class="ic-cloud ic-cloud-c"></div>
    </div>

    <!-- Canvas HiDPI para chispas y confeti -->
    <canvas id="ic-fx-canvas" class="absolute inset-0 w-full h-full pointer-events-none" style="z-index: 6;"></canvas>

    <!-- Barras cinematográficas (Fases 3 a 6) -->
    <div id="ic-lb-top" class="ic-letterbox ic-letterbox-top"></div>
    <div id="ic-lb-bottom" class="ic-letterbox ic-letterbox-bottom"></div>

    <!-- Flash dorado para transición 2D -> 3D -->
    <div id="ic-flash" class="ic-flash"></div>

    <!-- Botón Saltar siempre visible con safe-area -->
    <button id="ic-btn-skip" type="button"
      class="fixed z-20 px-3.5 py-1.5 rounded-full bg-[#3B2314]/80 hover:bg-[#3B2314] text-[#FFF8E8] border-2 border-[#E8C07A] font-display font-bold text-xs shadow-lg backdrop-blur-sm transition active:scale-95 cursor-pointer"
      style="top: max(14px, env(safe-area-inset-top)); right: max(14px, env(safe-area-inset-right)); z-index: 20;">
      Saltar ⏭️
    </button>

    <!-- Fase 1: Sobre interactivo -->
    <div id="ic-stage-envelope" class="absolute inset-0 flex flex-col items-center justify-center p-5 gap-6" style="z-index: 7;">
      <div id="ic-envelope-btn" class="ic-envelope-wrap" role="button" tabindex="0" aria-label="Abrir la carta con sello de pudin">
        <div class="ic-env-body">
          <div class="ic-env-letter-peek">
            <span>🍮 SMORS CAFE</span>
            <span class="text-[10px] opacity-75 mt-1">Invitación especial</span>
          </div>
          <div class="ic-env-front-pocket"></div>
        </div>
        <div class="ic-env-flap"><div class="ic-env-flap-shape"></div></div>
        <div class="ic-wax-seal">🍮</div>
      </div>

      <div class="text-center max-w-sm flex flex-col items-center gap-3">
        <p class="px-4 py-2 rounded-2xl bg-[#FFFDF6]/85 border-2 border-[#E8C589] text-xs sm:text-sm font-extrabold text-[#5B351B] shadow-md">
          Un amanecer cualquiera, llegó una carta con olor a caramelo recién hecho...
        </p>
        <button id="ic-btn-open-envelope" type="button"
          class="ic-cta-pulse tama-btn tama-btn-gold px-5 py-2.5 rounded-full font-display font-bold text-sm shadow-lg cursor-pointer">
          ✉️ Toca el sello para abrir la carta
        </button>
      </div>
    </div>

    <!-- Fase 2: Carta ilustrada -->
    <div id="ic-stage-letter" class="hidden absolute inset-0 flex flex-col items-center justify-center p-4 gap-4" style="z-index: 7;">
      <div id="ic-letter-card" class="ic-letter-card p-5 sm:p-6 flex flex-col items-center gap-3 text-center" role="button" tabindex="0" aria-label="Entrar a la cafetería">
        <div class="px-3 py-0.5 rounded-full bg-[#FFF0CC] border border-[#E6BE6C] text-[10px] font-extrabold tracking-wider text-[#7A3F0D] uppercase">
          ✦ Carta Oficial del Barrio Caramelo ✦
        </div>
        ${createStorybookSvg()}
        <h2 class="font-display text-2xl font-extrabold text-[#4A2618] leading-tight">
          ¡Has heredado SMORS CAFE!
        </h2>
        <p class="text-xs sm:text-sm font-bold text-[#6E4427] leading-relaxed">
          Las llaves de la cafetería más acogedora del barrio son tuyas. Alguien con una boina marrón lleva toda la mañana esperándote dentro...
        </p>
        <div class="text-[11px] font-extrabold text-[#B86A14] animate-pulse pt-1">
          Toca para entrar a la cafetería ▸
        </div>
      </div>
    </div>

    <!-- Fase 5: Cartel interactivo CERRADO / ABIERTO -->
    <div id="ic-stage-sign" class="hidden absolute inset-0 flex flex-col items-center justify-between px-4 pointer-events-none"
         style="z-index: 9; padding-top: clamp(48px, 10vh, 80px); padding-bottom: clamp(54px, 11vh, 88px);">
      <div id="ic-sign-trigger" class="ic-sign-stage" role="button" tabindex="0" aria-label="Girar el cartel a abierto">
        <div class="flex flex-col items-center">
          <div class="w-1.5 h-3.5 bg-[#D9A76E] rounded-full shadow"></div>
          <div class="w-24 h-1.5 -mt-0.5 rounded-full bg-[#E8C07A] shadow-sm"></div>
          <div class="ic-sign-swing -mt-0.5">
            <div id="ic-sign-board" class="ic-sign-board">
              <div class="ic-sign-face ic-sign-front">
                <span class="text-[10px] tracking-widest opacity-80 uppercase">Estado</span>
                <span class="font-display text-2xl tracking-wide">CERRADO</span>
              </div>
              <div class="ic-sign-face ic-sign-back">
                <span class="text-[10px] tracking-widest uppercase">SMORS CAFE</span>
                <span class="font-display text-xl tracking-wide">✨ ¡ABIERTO! ✨</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <button id="ic-btn-open-sign" type="button"
        class="pointer-events-auto ic-cta-pulse tama-btn tama-btn-gold px-6 py-2.5 sm:py-3 rounded-full font-display font-bold text-sm sm:text-base shadow-2xl border-2 border-[#FFF8DF] cursor-pointer">
        🍮 ¡Girar el cartel a ABIERTO!
      </button>
    </div>

    <!-- Fase 6: Título final -->
    <div id="ic-stage-title" class="hidden absolute inset-0 flex flex-col items-center justify-center p-6 pointer-events-none text-center" style="z-index: 9;">
      <div class="ic-title-crest flex flex-col items-center gap-2">
        <div class="px-4 py-1 rounded-full bg-[#FFF7DE] border-2 border-[#E5B85D] text-xs font-extrabold text-[#6E360C] shadow-lg">
          ✦ ¡Gran Inauguración! ✦
        </div>
        <h1 class="font-display text-4xl sm:text-6xl font-extrabold text-[#FFFDF5] tracking-wide"
            style="-webkit-text-stroke: 2px #5C3114;">
          🍮 SMORS CAFE ✨
        </h1>
        <p class="font-display text-sm sm:text-lg font-bold text-[#FFF8E6] bg-[#3B2314]/88 border border-[#E8C07A] px-4 py-1 rounded-full shadow-lg">
          Tu cafetería 3D cozy abre sus puertas
        </p>
      </div>
    </div>

    <!-- Barra de subtítulos cinematográficos (Fases 3 y 4) -->
    <div id="ic-subtitle-wrap" class="hidden fixed left-1/2 -translate-x-1/2 w-[92%] max-w-lg text-center pointer-events-none"
         style="bottom: clamp(58px, 11.5vh, 96px); z-index: 9;">
      <div id="ic-subtitle-text" class="ic-subtitle-pill inline-block px-4 py-2 rounded-2xl text-xs sm:text-sm font-extrabold leading-snug"></div>
    </div>
  `;

  document.body.appendChild(overlay);

  const elStoryBg = overlay.querySelector('#ic-storybook-bg');
  const elCanvas = overlay.querySelector('#ic-fx-canvas');
  const ctx = elCanvas.getContext('2d');
  const elLbTop = overlay.querySelector('#ic-lb-top');
  const elLbBottom = overlay.querySelector('#ic-lb-bottom');
  const elFlash = overlay.querySelector('#ic-flash');
  const elStageEnv = overlay.querySelector('#ic-stage-envelope');
  const elEnvWrap = overlay.querySelector('#ic-envelope-btn');
  const elBtnOpenEnv = overlay.querySelector('#ic-btn-open-envelope');
  const elStageLetter = overlay.querySelector('#ic-stage-letter');
  const elLetterCard = overlay.querySelector('#ic-letter-card');
  const elStageSign = overlay.querySelector('#ic-stage-sign');
  const elSignTrigger = overlay.querySelector('#ic-sign-trigger');
  const elSignBoard = overlay.querySelector('#ic-sign-board');
  const elBtnOpenSign = overlay.querySelector('#ic-btn-open-sign');
  const elStageTitle = overlay.querySelector('#ic-stage-title');
  const elSubWrap = overlay.querySelector('#ic-subtitle-wrap');
  const elSubText = overlay.querySelector('#ic-subtitle-text');
  const elBtnSkip = overlay.querySelector('#ic-btn-skip');

  // Vectores de cámara reutilizables
  const camPosA = THREE ? new THREE.Vector3(-4.2, 4.8, 8.6) : null;
  const camPosB = THREE ? new THREE.Vector3(2.2, 3.2, 7.2) : null;
  const camPosC = THREE ? new THREE.Vector3(0.0, 2.6, 5.95) : null;
  const defaultEndPos = THREE ? new THREE.Vector3(0.25, 3.65, 7.25) : null;
  const defaultEndTarget = THREE ? new THREE.Vector3(0, 0.95, 0) : null;
  const lookA = THREE ? new THREE.Vector3(0, 1.25, 0) : null;
  const lookC = THREE ? new THREE.Vector3(0, 1.15, 0.1) : null;
  const handoffEndPos = THREE ? new THREE.Vector3(0.25, 3.65, 7.25) : null;
  const handoffEndTarget = THREE ? new THREE.Vector3(0, 0.95, 0) : null;

  // Estado interno
  let active = false;
  let phase = 'idle'; // 'envelope' | 'envelopeOpening' | 'letter' | 'reveal3d' | 'purinEnter' | 'openSign' | 'signFlipping' | 'titleCard'
  let phaseElapsed = 0;
  let cineMode = 'newGame';
  let onCompleteCb = null;
  let savedCameraPos = null;
  let savedCameraTarget = null;
  let savedPurinVisible = true;
  let savedControlsEnabled = true;

  let timers = [];
  let hop1Done = false;
  let hop2Done = false;
  let signIdleHopTimer = 0;
  let ambientSparkleAcc = 0;

  // Sistema de partículas HiDPI 2D
  let particles = [];
  let fxRafId = 0;
  let fxLastTs = 0;
  let viewW = 1;
  let viewH = 1;

  function clearTimers() {
    timers.forEach(id => clearTimeout(id));
    timers = [];
  }

  function schedule(ms, fn) {
    const id = setTimeout(() => {
      if (!active) return;
      fn();
    }, ms);
    timers.push(id);
    return id;
  }

  function resizeFxCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewW = window.innerWidth || 1;
    viewH = window.innerHeight || 1;
    elCanvas.width = Math.max(1, Math.floor(viewW * dpr));
    elCanvas.height = Math.max(1, Math.floor(viewH * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnSparkleBurst(cx, cy, count = 26, emojiMode = false) {
    const glyphs = emojiMode ? ['🍮', '💛', '✨', '🌟', '🎀'] : ['✦', '★', '✨', '•'];
    const colors = ['#FFE066', '#FFB347', '#FF9AA8', '#FFFDF2', '#F59E0B', '#F472B6'];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const speed = emojiMode ? (130 + Math.random() * 290) : (60 + Math.random() * 190);
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (emojiMode ? 120 : 35),
        gravity: emojiMode ? 360 : 120,
        size: emojiMode ? (16 + Math.random() * 14) : (10 + Math.random() * 12),
        life: 0,
        maxLife: emojiMode ? (1.25 + Math.random() * 0.8) : (0.75 + Math.random() * 0.55),
        rot: (Math.random() - 0.5) * Math.PI,
        vrot: (Math.random() - 0.5) * 5.2,
        glyph: glyphs[Math.floor(Math.random() * glyphs.length)],
        color: colors[Math.floor(Math.random() * colors.length)],
        isEmoji: emojiMode
      });
    }
  }

  function spawnAmbientSparkle() {
    const colors = ['#FFF8D6', '#FFE17D', '#FFB8C6', '#FFFFFF'];
    particles.push({
      x: Math.random() * viewW,
      y: viewH * (0.2 + Math.random() * 0.72),
      vx: (Math.random() - 0.5) * 18,
      vy: -(16 + Math.random() * 28),
      gravity: 0,
      size: 7 + Math.random() * 9,
      life: 0,
      maxLife: 1.6 + Math.random() * 1.4,
      rot: Math.random() * Math.PI,
      vrot: (Math.random() - 0.5) * 1.2,
      glyph: Math.random() > 0.35 ? '✦' : '•',
      color: colors[Math.floor(Math.random() * colors.length)],
      isEmoji: false
    });
  }

  function fxTick(ts) {
    if (!active) {
      fxRafId = 0;
      return;
    }
    const dt = fxLastTs ? Math.min(0.05, (ts - fxLastTs) / 1000) : 0.016;
    fxLastTs = ts;

    ctx.clearRect(0, 0, viewW, viewH);

    // Chispas suaves constantes en el prólogo y en la entrada de Purin
    if (phase === 'envelope' || phase === 'letter' || phase === 'purinEnter' || phase === 'titleCard') {
      ambientSparkleAcc += dt;
      if (ambientSparkleAcc >= (phase === 'titleCard' ? 0.09 : 0.19)) {
        ambientSparkleAcc = 0;
        spawnAmbientSparkle();
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
      const t = p.life / p.maxLife;
      const alpha = p.isEmoji ? Math.max(0, 1 - Math.pow(t, 2.2)) : Math.sin(t * Math.PI);

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.font = `bold ${Math.round(p.size)}px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (!p.isEmoji) {
        ctx.fillStyle = p.color;
        ctx.shadowColor = '#FFF8DC';
        ctx.shadowBlur = 8;
      }
      ctx.fillText(p.glyph, 0, 0);
      ctx.restore();
    }

    fxRafId = requestAnimationFrame(fxTick);
  }

  function startFxLoop() {
    if (fxRafId) return;
    fxLastTs = 0;
    resizeFxCanvas();
    fxRafId = requestAnimationFrame(fxTick);
  }

  function stopFxLoop() {
    if (fxRafId) {
      cancelAnimationFrame(fxRafId);
      fxRafId = 0;
    }
    particles = [];
    ctx.clearRect(0, 0, viewW, viewH);
  }

  function setSubtitle(text) {
    if (!text) {
      elSubWrap.classList.add('hidden');
      return;
    }
    elSubText.textContent = text;
    elSubText.style.animation = 'none';
    // Reiniciar animación suave
    void elSubText.offsetWidth;
    elSubText.style.animation = '';
    elSubWrap.classList.remove('hidden');
  }

  function easeInOutCubic(t) {
    const x = Math.max(0, Math.min(1, t));
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  function easeOutCubic(t) {
    const x = Math.max(0, Math.min(1, t));
    return 1 - Math.pow(1 - x, 3);
  }

  function safeAudio(fn) {
    if (!audio) return;
    try { fn(audio); } catch {}
  }

  // === TRANSICIONES DE FASES ===
  function enterPhase2Letter() {
    if (!active || (phase !== 'envelope' && phase !== 'envelopeOpening')) return;
    phase = 'letter';
    phaseElapsed = 0;
    elStageEnv.classList.add('hidden');
    elStageLetter.classList.remove('hidden');
    safeAudio(a => a.playBell?.(783.99, 0.45, 0.065, 0));
    schedule(5200, () => {
      if (phase === 'letter') enterPhase3Reveal3D();
    });
  }

  function handleOpenEnvelope() {
    if (!active || phase !== 'envelope') return;
    phase = 'envelopeOpening';
    phaseElapsed = 0;
    safeAudio(a => {
      a.init?.();
      a.playNoise?.(0.14, 2100, 0.06, 0);
      a.playGolden?.();
    });
    const rect = elEnvWrap.getBoundingClientRect();
    spawnSparkleBurst(rect.left + rect.width / 2, rect.top + rect.height * 0.48, 30, false);
    spawnSparkleBurst(rect.left + rect.width / 2, rect.top + rect.height * 0.48, 10, true);
    elEnvWrap.classList.add('opening');
    elBtnOpenEnv.style.opacity = '0';
    elBtnOpenEnv.style.pointerEvents = 'none';
    schedule(860, enterPhase2Letter);
  }

  function enterPhase3Reveal3D() {
    if (!active || phase !== 'letter') return;
    clearTimers();
    phase = 'reveal3d';
    phaseElapsed = 0;
    hop1Done = false;
    hop2Done = false;

    // Flash dorado suave para revelar el mundo 3D
    elFlash.style.opacity = '1';
    safeAudio(a => {
      a.playBell?.(659.25, 0.55, 0.065, 0);
      a.playBell?.(987.77, 0.65, 0.055, 0.12);
    });

    if (purinRoot && purinAnim) {
      purinRoot.visible = true;
      purinRoot.position.set(-2.5, 0, -1.5);
      purinRoot.rotation.y = 0.7;
      purinAnim.targetPos.set(-2.5, 0, -1.5);
      purinAnim.targetRotY = 0.7;
    }
    if (camera && controls && camPosA && lookA) {
      controls.enabled = false;
      camera.position.copy(camPosA);
      controls.target.copy(lookA);
      controls.update();
    }

    schedule(260, () => {
      elStageLetter.classList.add('hidden');
      elStoryBg.style.opacity = '0';
      elStoryBg.style.pointerEvents = 'none';
      elLbTop.classList.add('visible');
      elLbBottom.classList.add('visible');
      elFlash.style.opacity = '0';
      setSubtitle('El primer rayo de sol ilumina tu nueva cafetería... ¡pero falta el ingrediente secreto!');
    });

    schedule(3600, enterPhase4PurinEnter);
  }

  function enterPhase4PurinEnter() {
    if (!active || phase !== 'reveal3d') return;
    phase = 'purinEnter';
    phaseElapsed = 0;
    hop1Done = false;
    hop2Done = false;

    if (purinAnim) {
      purinAnim.targetPos.set(0, 0, 0.25);
      purinAnim.targetRotY = 0;
    }

    setSubtitle('¡Ta-daaa! Tu perrito pudin ya lleva su boina puesta y está listo para preparar los mejores postres 🍮✨');
    safeAudio(a => {
      a.playSetComplete?.();
      ['p', 'u', 'r', 'i', 'n'].forEach((ch, idx) => {
        schedule(180 + idx * 130, () => a.playVoiceSyllable?.(ch, 'happy', idx / 4, idx === 4 ? '!' : ''));
      });
    });
    spawnSparkleBurst(viewW * 0.5, viewH * 0.54, 24, false);

    schedule(3800, enterPhase5OpenSign);
  }

  function enterPhase5OpenSign() {
    if (!active || phase !== 'purinEnter') return;
    phase = 'openSign';
    phaseElapsed = 0;
    signIdleHopTimer = 1.6;
    setSubtitle('');
    elSignBoard.classList.remove('flipped');
    elStageSign.classList.remove('hidden');
    elBtnOpenSign.style.opacity = '1';
    elBtnOpenSign.style.pointerEvents = 'auto';
  }

  function handleFlipOpenSign() {
    if (!active || phase !== 'openSign') return;
    phase = 'signFlipping';
    phaseElapsed = 0;
    elSignBoard.classList.add('flipped');
    elBtnOpenSign.style.opacity = '0';
    elBtnOpenSign.style.pointerEvents = 'none';

    if (typeof triggerPurinJoyHop === 'function') triggerPurinJoyHop(1.45);
    safeAudio(a => {
      a.init?.();
      a.playRankUp?.();
      schedule(120, () => a.playGolden?.());
    });
    spawnSparkleBurst(viewW * 0.5, viewH * 0.34, 34, true);
    spawnSparkleBurst(viewW * 0.5, viewH * 0.52, 28, false);

    schedule(1550, enterPhase6TitleCard);
  }

  function enterPhase6TitleCard() {
    if (!active || phase !== 'signFlipping') return;
    phase = 'titleCard';
    phaseElapsed = 0;
    elStageSign.classList.add('hidden');
    elStageTitle.classList.remove('hidden');
    spawnSparkleBurst(viewW * 0.5, viewH * 0.44, 22, false);

    schedule(2950, () => finishCinematic(false));
  }

  function finishCinematic(skipped) {
    if (!active) return;
    active = false;
    phase = 'idle';
    clearTimers();
    stopFxLoop();
    window.removeEventListener('resize', resizeFxCanvas);

    // Restaurar escena 3D y cámara de manera limpia
    if (purinAnim) {
      purinAnim.targetPos.set(0, 0, 0);
      purinAnim.targetRotY = 0;
    }
    if (purinRoot) {
      purinRoot.position.set(0, 0, 0);
      purinRoot.rotation.y = 0;
      if (cineMode === 'replay') {
        purinRoot.visible = savedPurinVisible;
      } else {
        purinRoot.visible = true;
      }
    }
    if (camera && controls) {
      if (cineMode === 'replay' && savedCameraPos && savedCameraTarget) {
        camera.position.copy(savedCameraPos);
        controls.target.copy(savedCameraTarget);
      } else if (defaultEndPos && defaultEndTarget) {
        camera.position.copy(defaultEndPos);
        controls.target.copy(defaultEndTarget);
      }
      controls.enabled = savedControlsEnabled;
      controls.update();
    }

    // Ocultar overlay y restaurar HUD
    overlay.classList.add('hidden');
    elLbTop.classList.remove('visible');
    elLbBottom.classList.remove('visible');
    elStageEnv.classList.remove('hidden');
    elStageLetter.classList.add('hidden');
    elStageSign.classList.add('hidden');
    elStageTitle.classList.add('hidden');
    elSubWrap.classList.add('hidden');
    elFlash.style.opacity = '0';
    elStoryBg.style.opacity = '1';
    elStoryBg.style.pointerEvents = 'auto';

    if (typeof setHudVisible === 'function') setHudVisible(true);
    if (typeof onAfterEnd === 'function') onAfterEnd({ mode: cineMode, skipped });

    const cb = onCompleteCb;
    onCompleteCb = null;
    if (typeof cb === 'function') cb({ mode: cineMode, skipped });
  }

  // Eventos interactivos
  elEnvWrap.addEventListener('click', handleOpenEnvelope);
  elEnvWrap.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleOpenEnvelope(); }
  });
  elBtnOpenEnv.addEventListener('click', (e) => {
    e.stopPropagation();
    handleOpenEnvelope();
  });
  elLetterCard.addEventListener('click', enterPhase3Reveal3D);
  elLetterCard.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); enterPhase3Reveal3D(); }
  });
  elSignTrigger.addEventListener('click', handleFlipOpenSign);
  elSignTrigger.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleFlipOpenSign(); }
  });
  elBtnOpenSign.addEventListener('click', handleFlipOpenSign);
  elBtnSkip.addEventListener('click', () => {
    safeAudio(a => { a.init?.(); a.playUiClick?.(); });
    finishCinematic(true);
  });

  // === API PÚBLICA ===
  function start({ mode = 'newGame', onComplete = null } = {}) {
    if (active) return;
    active = true;
    cineMode = mode;
    onCompleteCb = onComplete;
    phase = 'envelope';
    phaseElapsed = 0;
    hop1Done = false;
    hop2Done = false;
    ambientSparkleAcc = 0;

    clearTimers();

    if (typeof onBeforeStart === 'function') onBeforeStart({ mode });
    if (typeof setHudVisible === 'function') setHudVisible(false);

    if (camera && controls) {
      savedCameraPos = camera.position.clone();
      savedCameraTarget = controls.target.clone();
      savedControlsEnabled = controls.enabled;
      controls.enabled = false;
      if (handoffEndPos && handoffEndTarget) {
        if (mode === 'replay') {
          handoffEndPos.copy(savedCameraPos);
          handoffEndTarget.copy(savedCameraTarget);
        } else {
          handoffEndPos.copy(defaultEndPos);
          handoffEndTarget.copy(defaultEndTarget);
        }
      }
    }
    if (purinRoot) {
      savedPurinVisible = purinRoot.visible;
    }

    // Reiniciar estados visuales de cada fase
    elStoryBg.style.opacity = '1';
    elStoryBg.style.pointerEvents = 'auto';
    elFlash.style.opacity = '0';
    elLbTop.classList.remove('visible');
    elLbBottom.classList.remove('visible');
    elEnvWrap.classList.remove('opening');
    elBtnOpenEnv.style.opacity = '1';
    elBtnOpenEnv.style.pointerEvents = 'auto';
    elSignBoard.classList.remove('flipped');
    elBtnOpenSign.style.opacity = '1';
    elBtnOpenSign.style.pointerEvents = 'auto';
    elStageEnv.classList.remove('hidden');
    elStageLetter.classList.add('hidden');
    elStageSign.classList.add('hidden');
    elStageTitle.classList.add('hidden');
    setSubtitle('');

    overlay.classList.remove('hidden');
    window.addEventListener('resize', resizeFxCanvas);
    startFxLoop();
  }

  function skip() {
    finishCinematic(true);
  }

  function isActive() {
    return active;
  }

  function update3D(dt, elapsed) {
    if (!active || !camera || !controls || !THREE) return;
    phaseElapsed += dt;

    if (phase === 'reveal3d') {
      const k = easeInOutCubic(Math.min(1, phaseElapsed / 3.6));
      camera.position.lerpVectors(camPosA, camPosB, k);
      controls.target.copy(lookA);
    } else if (phase === 'purinEnter') {
      const k = easeInOutCubic(Math.min(1, phaseElapsed / 3.8));
      camera.position.lerpVectors(camPosB, camPosC, k);
      controls.target.lerpVectors(lookA, lookC, k);

      if (!hop1Done && phaseElapsed >= 0.1) {
        hop1Done = true;
        if (typeof triggerPurinJoyHop === 'function') triggerPurinJoyHop(1.25);
      }
      if (!hop2Done && phaseElapsed >= 1.8) {
        hop2Done = true;
        if (typeof triggerPurinJoyHop === 'function') triggerPurinJoyHop(0.95);
        spawnSparkleBurst(viewW * 0.5, viewH * 0.56, 16, false);
      }
    } else if (phase === 'openSign' || phase === 'signFlipping') {
      const swayX = Math.sin(elapsed * 0.9) * 0.22;
      const swayY = Math.cos(elapsed * 0.7) * 0.08;
      camera.position.set(camPosC.x + swayX, camPosC.y + swayY, camPosC.z);
      controls.target.copy(lookC);

      if (phase === 'openSign') {
        signIdleHopTimer -= dt;
        if (signIdleHopTimer <= 0) {
          signIdleHopTimer = 2.6;
          if (typeof triggerPurinJoyHop === 'function') triggerPurinJoyHop(0.7);
        }
      }
    } else if (phase === 'titleCard') {
      const k = easeOutCubic(Math.min(1, phaseElapsed / 2.6));
      camera.position.lerpVectors(camPosC, handoffEndPos, k);
      controls.target.lerpVectors(lookC, handoffEndTarget, k);
      if (purinAnim) {
        purinAnim.targetPos.set(0, 0, 0);
        purinAnim.targetRotY = 0;
      }
      if (phaseElapsed >= 2.2) {
        elLbTop.classList.remove('visible');
        elLbBottom.classList.remove('visible');
      }
    }
  }

  return {
    start,
    skip,
    isActive,
    update3D
  };
}

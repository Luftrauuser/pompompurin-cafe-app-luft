// =========================================================================
// 4 MINIJUEGOS DISTINTOS DE CAPTURA DE INSECTOS (BOSQUE SAKURA)
// - flyer:  Vuelo y Red (movimiento Lissajous + captura con red)
// - beetle: Sigilo en Tronco (acercarse manteniendo y congelarse cuando mire)
// - hopper: Rastreo y Salto (adivinar arbusto + captura en el salto final)
// - glow:   Eco de Luz (anillos rítmicos luminosos sobre el estanque)
// =========================================================================

export function createBugCaptureMinigame({ canvas, titleEl, hintEl, statusEl, actionBtn, audio, onComplete }) {
  const LOGICAL_W = 360;
  const LOGICAL_H = 260;

  let active = false;
  let bugDef = null;
  let weatherId = 'sunny';
  let rafId = null;
  let lastTs = 0;
  let elapsed = 0;
  let gameState = {};

  function resizeHiDPI() {
    if (!canvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== LOGICAL_W * dpr || canvas.height !== LOGICAL_H * dpr) {
      canvas.width = LOGICAL_W * dpr;
      canvas.height = LOGICAL_H * dpr;
    }
  }

  const RARITY_META = {
    common: { label: 'Común', color: '#15803D', bg: '#DCFCE7' },
    rare: { label: 'Raro', color: '#1D4ED8', bg: '#DBEAFE' },
    epic: { label: 'Épico', color: '#7E22CE', bg: '#F3E8FF' },
    legendary: { label: 'Legendario', color: '#B45309', bg: '#FEF3C7' }
  };

  function getDifficulty() {
    const r = bugDef?.rarity || 'common';
    if (r === 'legendary') return 3;
    if (r === 'epic') return 2;
    if (r === 'rare') return 1;
    return 0;
  }

  function finish(won) {
    if (!active) return;
    active = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    const b = bugDef;
    const mm = won
      ? Math.round((b.minMm || 15) + Math.random() * Math.max(2, (b.maxMm || 35) - (b.minMm || 15)))
      : 0;
    if (audio) {
      if (won) audio.playMinigameWin?.();
      else audio.playMinigameMiss?.();
    }
    setTimeout(() => {
      onComplete?.({ won, bug: b, mm });
    }, 180);
  }

  function getCanvasCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / Math.max(1, rect.width)) * LOGICAL_W;
    const y = ((clientY - rect.top) / Math.max(1, rect.height)) * LOGICAL_H;
    return {
      x: Math.max(0, Math.min(LOGICAL_W, x)),
      y: Math.max(0, Math.min(LOGICAL_H, y))
    };
  }

  function setStatus(txt) {
    if (statusEl) statusEl.textContent = txt;
  }

  function initModeState() {
    const diff = getDifficulty();
    const rarityKey = bugDef?.rarity || 'common';
    const rMeta = RARITY_META[rarityKey] || RARITY_META.common;
    const cat = bugDef.category || 'flyer';
    elapsed = 0;

    if (cat === 'flyer') {
      const maxSwings = [3, 3, 2, 2][diff];
      const timeLimit = [0, 0, 14, 11][diff];
      gameState = {
        mode: 'flyer',
        diff,
        rarityKey,
        swingsLeft: maxSwings,
        maxSwings,
        netX: LOGICAL_W * 0.5,
        netY: LOGICAL_H * 0.58,
        targetX: LOGICAL_W * 0.5,
        targetY: LOGICAL_H * 0.58,
        swingAnim: 0,
        bugX: LOGICAL_W * 0.5,
        bugY: LOGICAL_H * 0.38,
        speedMult: [0.95, 1.32, 1.72, 2.15][diff],
        catchRadius: [44, 36, 29, 24][diff],
        phaseOffset: Math.random() * 6.28,
        dashTimer: diff === 3 ? 1.5 : 2.2,
        dashShift: 0,
        dashRemain: 0,
        evasionPhase: 0,
        timeLimit,
        timeLeft: timeLimit,
        msgTimer: 0,
        msgText: ''
      };
      if (titleEl) titleEl.textContent = `🦋 Vuelo y Red • ${bugDef.name} [${rMeta.label}]`;
      if (hintEl) hintEl.textContent = `Mueve la red hacia el bicho y pulsa para cazarlo (${maxSwings} intentos).`;
      if (actionBtn) actionBtn.textContent = '🕸️ ¡Lanzar Red!';
      setStatus(`Intentos: ${maxSwings} / ${maxSwings}`);
    } else if (cat === 'beetle') {
      const timeLimit = [0, 0, 22, 18][diff];
      gameState = {
        mode: 'beetle',
        diff,
        rarityKey,
        progress: 0,
        alert: 0,
        holding: false,
        lookPhase: 'calm', // 'calm' | 'warn' | 'look'
        lookTimer: [1.6, 1.2, 0.85, 0.55][diff] + Math.random() * [0.9, 0.8, 0.65, 0.6][diff],
        captureThreshold: [0.80, 0.85, 0.90, 0.94][diff],
        creepRate: [0.35, 0.28, 0.22, 0.175][diff],
        warnDuration: [0.55, 0.42, 0.30, 0.22][diff],
        calmMin: [1.6, 1.2, 0.85, 0.55][diff],
        calmSpan: [0.9, 0.8, 0.65, 0.6][diff],
        lookMin: [0.85, 0.95, 1.1, 1.25][diff],
        lookSpan: [0.45, 0.55, 0.65, 0.75][diff],
        alertRiseRate: [1.15, 1.55, 2.15, 2.95][diff],
        alertDecayRate: [0.42, 0.30, 0.20, 0.12][diff],
        timeLimit,
        timeLeft: timeLimit
      };
      if (titleEl) titleEl.textContent = `🪲 Sigilo en Tronco • ${bugDef.name} [${rMeta.label}]`;
      if (hintEl) hintEl.textContent = 'Mantén pulsado para acercarte; suelta rápido cuando te mire 👀.';
      if (actionBtn) actionBtn.textContent = '🐾 Mantén para acercarte';
      setStatus('Distancia: 0% • Alerta: 0%');
    } else if (cat === 'hopper') {
      const bushY = 178;
      const bushes = [0, 1, 2, 3, 4].map(i => ({
        x: 46 + i * 67,
        y: bushY - (i % 2 === 1 ? 14 : 0),
        shake: 0
      }));
      const seqLen = [2, 3, 5, 7][diff];
      const seq = [];
      let prev = Math.floor(Math.random() * 5);
      seq.push(prev);
      for (let i = 0; i < seqLen; i++) {
        let nxt = Math.floor(Math.random() * 5);
        while (nxt === prev) nxt = Math.floor(Math.random() * 5);
        seq.push(nxt);
        prev = nxt;
      }
      const roundsNeeded = [2, 2, 3, 3][diff];
      const wrongLeft = [2, 2, 1, 1][diff];
      gameState = {
        mode: 'hopper',
        diff,
        rarityKey,
        phase: 'hopping', // 'hopping' | 'pick' | 'leap'
        bushes,
        seq,
        seqStep: 0,
        hopTimer: 0,
        hopSpeed: [1.55, 2.15, 2.85, 3.65][diff],
        roundsNeeded,
        roundsWon: 0,
        wrongLeft,
        hiddenIdx: seq[seq.length - 1],
        leapProg: 0,
        leapSpeed: [0.45, 0.62, 0.80, 1.02][diff],
        leapRingR: [36, 30, 25, 21][diff],
        leapHitRadius: [40, 33, 27, 22][diff],
        ringX: 195 + (Math.random() - 0.5) * 56,
        ringY: 112,
        timeLimit: 0,
        timeLeft: 0,
        leapMsg: ''
      };
      if (titleEl) titleEl.textContent = `🦗 Rastreo y Salto • ${bugDef.name} [${rMeta.label}]`;
      if (hintEl) hintEl.textContent = 'Observa con atención a qué arbusto salta y tócalo para hacerlo salir.';
      if (actionBtn) actionBtn.textContent = '👀 Observa el salto...';
      setStatus(`Ronda 1 / ${roundsNeeded} • Fallos: ${wrongLeft}`);
    } else {
      const req = [3, 4, 5, 6][diff];
      const missesLeft = [2, 2, 1, 1][diff];
      const baseSpeed = [58, 82, 108, 134][diff];
      gameState = {
        mode: 'glow',
        diff,
        rarityKey,
        hits: 0,
        reqHits: req,
        missesLeft,
        ringR: 108,
        targetR: 42,
        tolerance: [18, 14, 10.5, 8][diff],
        baseShrinkSpeed: baseSpeed,
        shrinkSpeed: baseSpeed,
        timeLimit: 0,
        timeLeft: 0,
        feedback: '',
        feedbackTimer: 0
      };
      if (titleEl) titleEl.textContent = `✨ Eco de Luz • ${bugDef.name} [${rMeta.label}]`;
      if (hintEl) hintEl.textContent = 'Pulsa cuando el aro luminoso coincida con el aro dorado.';
      if (actionBtn) actionBtn.textContent = '✨ ¡Sintonizar!';
      setStatus(`Destellos: 0 / ${req} • Fallos: ${missesLeft}`);
    }
  }

  function nextHopperRound() {
    const st = gameState;
    const diff = getDifficulty();
    const seqLen = [2, 3, 5, 7][diff];
    const seq = [];
    let prev = Math.floor(Math.random() * 5);
    seq.push(prev);
    for (let i = 0; i < seqLen; i++) {
      let nxt = Math.floor(Math.random() * 5);
      while (nxt === prev) nxt = Math.floor(Math.random() * 5);
      seq.push(nxt);
      prev = nxt;
    }
    st.phase = 'hopping';
    st.seq = seq;
    st.seqStep = 0;
    st.hopTimer = 0;
    st.hiddenIdx = seq[seq.length - 1];
    st.bushes.forEach(b => { b.shake = 0; });
    if (actionBtn) actionBtn.textContent = '👀 Observa el salto...';
    setStatus(`Ronda ${st.roundsWon + 1} / ${st.roundsNeeded} • Fallos: ${st.wrongLeft}`);
  }

  function triggerPrimaryAction(coords = null) {
    if (!active) return;
    const st = gameState;

    if (st.mode === 'flyer') {
      if (st.swingAnim > 0.05) return;
      if (coords) {
        st.netX = coords.x;
        st.netY = coords.y;
        st.targetX = coords.x;
        st.targetY = coords.y;
      }
      st.swingAnim = 0.28;
      st.swingsLeft--;
      const d = Math.hypot(st.netX - st.bugX, st.netY - st.bugY);
      if (d <= st.catchRadius) {
        st.msgText = '¡ATRAPADO!';
        st.msgTimer = 0.6;
        setStatus('✨ ¡Captura limpia!');
        finish(true);
      } else {
        audio?.playPop?.(260, 180, 0.06, 0.06);
        st.msgText = st.swingsLeft > 0 ? '¡Casi!' : '¡Se escapó!';
        st.msgTimer = 0.5;
        setStatus(`Intentos: ${st.swingsLeft} / ${st.maxSwings}`);
        if (st.swingsLeft <= 0) finish(false);
      }
    } else if (st.mode === 'beetle') {
      if (st.progress >= st.captureThreshold) {
        setStatus('🪲 ¡En la red!');
        finish(true);
      }
    } else if (st.mode === 'hopper') {
      if (st.phase === 'pick' && coords) {
        let bestIdx = -1;
        let bestDist = 42;
        st.bushes.forEach((b, i) => {
          const d = Math.hypot(coords.x - b.x, coords.y - b.y);
          if (d < bestDist) { bestDist = d; bestIdx = i; }
        });
        if (bestIdx < 0) return;
        st.bushes[bestIdx].shake = 0.35;
        if (bestIdx === st.hiddenIdx) {
          audio?.playMinigameHit?.();
          st.roundsWon++;
          if (st.roundsWon >= st.roundsNeeded) {
            st.phase = 'leap';
            st.leapProg = 0;
            st.ringX = 188 + (Math.random() - 0.5) * 44;
            st.ringY = 108;
            if (hintEl) hintEl.textContent = '¡Saltó al aire! Pulsa cuando pase por el aro dorado.';
            if (actionBtn) actionBtn.textContent = '🕸️ ¡Atrapar al vuelo!';
            setStatus('🦗 ¡Salto Final!');
          } else {
            nextHopperRound();
          }
        } else {
          audio?.playMinigameMiss?.();
          st.wrongLeft--;
          setStatus(`¡Ahí no estaba! Fallos: ${st.wrongLeft}`);
          if (st.wrongLeft <= 0) finish(false);
        }
      } else if (st.phase === 'leap') {
        const bx = 40 + st.leapProg * 280;
        const by = 185 - Math.sin(st.leapProg * Math.PI) * 115;
        const d = Math.hypot(bx - st.ringX, by - st.ringY);
        if (d <= st.leapHitRadius) {
          setStatus('🦗✨ ¡Atrapado en pleno salto!');
          finish(true);
        } else {
          st.leapMsg = '¡Fallo!';
          finish(false);
        }
      }
    } else if (st.mode === 'glow') {
      const diffR = Math.abs(st.ringR - st.targetR);
      if (diffR <= st.tolerance) {
        st.hits++;
        st.feedback = diffR <= st.tolerance * 0.45 ? '¡PERFECTO!' : '¡Bien!';
        st.feedbackTimer = 0.45;
        st.ringR = 110;
        if (st.diff >= 2) {
          st.targetR = 32 + Math.round(Math.random() * 22);
          st.shrinkSpeed = st.baseShrinkSpeed * (0.9 + Math.random() * 0.25);
        }
        audio?.playMinigameHit?.();
        setStatus(`Destellos: ${st.hits} / ${st.reqHits} • Fallos: ${st.missesLeft}`);
        if (st.hits >= st.reqHits) {
          finish(true);
        }
      } else {
        st.missesLeft--;
        st.feedback = '¡A destiempo!';
        st.feedbackTimer = 0.45;
        st.ringR = 110;
        if (st.diff >= 2) {
          st.targetR = 32 + Math.round(Math.random() * 22);
          st.shrinkSpeed = st.baseShrinkSpeed * (0.9 + Math.random() * 0.25);
        }
        audio?.playMinigameMiss?.();
        setStatus(`Destellos: ${st.hits} / ${st.reqHits} • Fallos: ${st.missesLeft}`);
        if (st.missesLeft <= 0) {
          finish(false);
        }
      }
    }
  }

  function update(dt) {
    elapsed += dt;
    const st = gameState;

    if (st.mode === 'flyer') {
      if (st.timeLimit > 0) {
        st.timeLeft = Math.max(0, st.timeLeft - dt);
        if (st.timeLeft <= 0) {
          setStatus('🦋💨 ¡Se cansó y escapó!');
          finish(false);
          return;
        }
      }
      if (st.diff >= 2) {
        st.dashTimer -= dt;
        if (st.dashTimer <= 0) {
          st.dashTimer = st.diff === 3 ? 1.5 : 2.2;
          st.dashShift = (Math.random() < 0.5 ? -1 : 1) * (0.7 + Math.random() * 0.5);
          st.dashRemain = 0.2;
        }
        if (st.dashRemain > 0) {
          const step = Math.min(dt, st.dashRemain);
          st.phaseOffset += (st.dashShift / 0.2) * step;
          st.dashRemain = Math.max(0, st.dashRemain - step);
        }
      }
      const t = elapsed * st.speedMult + st.phaseOffset;
      let bx = LOGICAL_W * 0.5 + Math.sin(t * 2.15) * 124 + Math.cos(t * 4.3) * 18;
      let by = LOGICAL_H * 0.44 + Math.sin(t * 3.1) * 62 + Math.cos(t * 1.4) * 12;
      if (st.diff === 3) {
        const dx = bx - st.netX;
        const dy = by - st.netY;
        const distNet = Math.hypot(dx, dy);
        if (distNet < 48 && distNet > 0.1) {
          const push = ((48 - distNet) / 48) * 16;
          bx = Math.max(24, Math.min(LOGICAL_W - 24, bx + (dx / distNet) * push));
          by = Math.max(24, Math.min(LOGICAL_H - 24, by + (dy / distNet) * push));
        }
      }
      st.bugX = bx;
      st.bugY = by;
      st.netX += (st.targetX - st.netX) * Math.min(1, dt * 14);
      st.netY += (st.targetY - st.netY) * Math.min(1, dt * 14);
      if (st.swingAnim > 0) st.swingAnim = Math.max(0, st.swingAnim - dt);
      if (st.msgTimer > 0) st.msgTimer = Math.max(0, st.msgTimer - dt);
    } else if (st.mode === 'beetle') {
      if (st.timeLimit > 0) {
        st.timeLeft = Math.max(0, st.timeLeft - dt);
        if (st.timeLeft <= 0) {
          setStatus('🪲💨 ¡Se cansó y voló!');
          finish(false);
          return;
        }
      }
      st.lookTimer -= dt;
      if (st.lookTimer <= 0) {
        if (st.lookPhase === 'calm') {
          st.lookPhase = 'warn';
          st.lookTimer = st.warnDuration;
        } else if (st.lookPhase === 'warn') {
          st.lookPhase = 'look';
          st.lookTimer = st.lookMin + Math.random() * st.lookSpan;
          audio?.playUiClick?.();
        } else {
          st.lookPhase = 'calm';
          st.lookTimer = st.calmMin + Math.random() * st.calmSpan;
        }
      }

      if (st.holding) {
        st.progress = Math.min(1, st.progress + st.creepRate * dt);
        if (st.lookPhase === 'look') {
          st.alert = Math.min(1, st.alert + st.alertRiseRate * dt);
          if (st.alert >= 1) {
            setStatus('🪲💨 ¡Te vio moverte!');
            finish(false);
            return;
          }
        }
        if (st.progress >= 0.98) {
          setStatus('🪲✨ ¡Atrapado!');
          finish(true);
          return;
        }
      } else {
        st.alert = Math.max(0, st.alert - st.alertDecayRate * dt);
      }

      if (actionBtn) {
        actionBtn.textContent = st.progress >= st.captureThreshold
          ? '🕸️ ¡ZAS! ¡Atrapar ahora!'
          : (st.lookPhase === 'look' ? '🛑 ¡Quieto! Suelta' : '🐾 Mantén para acercarte');
      }
      setStatus(`Distancia: ${Math.round(st.progress * 100)}%${st.progress >= st.captureThreshold ? ' (¡EN RANGO!)' : ''} • Alerta: ${Math.round(st.alert * 100)}%`);
    } else if (st.mode === 'hopper') {
      st.bushes.forEach(b => { if (b.shake > 0) b.shake = Math.max(0, b.shake - dt); });
      if (st.phase === 'hopping') {
        st.hopTimer += dt * st.hopSpeed;
        if (st.hopTimer >= 1) {
          st.hopTimer = 0;
          st.seqStep++;
          audio?.playPop?.(620, 820, 0.04, 0.04);
          if (st.seqStep >= st.seq.length - 1) {
            st.phase = 'pick';
            st.bushes.forEach(b => { b.shake = 0; });
            if (actionBtn) actionBtn.textContent = '🌿 Toca el arbusto correcto';
          }
        }
      } else if (st.phase === 'leap') {
        st.leapProg += dt * st.leapSpeed;
        if (st.leapProg >= 1) {
          finish(false);
        }
      }
    } else if (st.mode === 'glow') {
      const accel = st.diff === 3 ? (1 + Math.max(0, 1 - st.ringR / 110) * 0.28) : 1;
      st.ringR -= st.shrinkSpeed * accel * dt;
      if (st.feedbackTimer > 0) st.feedbackTimer = Math.max(0, st.feedbackTimer - dt);
      if (st.ringR < 16) {
        st.missesLeft--;
        st.feedback = '¡Se apagó!';
        st.feedbackTimer = 0.45;
        st.ringR = 110;
        if (st.diff >= 2) {
          st.targetR = 32 + Math.round(Math.random() * 22);
          st.shrinkSpeed = st.baseShrinkSpeed * (0.9 + Math.random() * 0.25);
        }
        audio?.playMinigameMiss?.();
        setStatus(`Destellos: ${st.hits} / ${st.reqHits} • Fallos: ${st.missesLeft}`);
        if (st.missesLeft <= 0) {
          finish(false);
        }
      }
    }
  }

  function render() {
    if (!canvas) return;
    resizeHiDPI();
    const ctx = canvas.getContext('2d');
    const dpr = canvas.width / LOGICAL_W;
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);

    const st = gameState;
    const isRain = weatherId === 'rain' || weatherId === 'storm';

    if (st.mode === 'flyer') {
      const grad = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
      grad.addColorStop(0, isRain ? '#C7D2FE' : '#FCE7F3');
      grad.addColorStop(0.65, isRain ? '#E0F2FE' : '#FFF1F2');
      grad.addColorStop(1, '#BBF7D0');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Flores y pétalos de fondo
      ctx.fillStyle = '#4ADE80';
      ctx.beginPath();
      ctx.ellipse(180, 260, 220, 62, 0, 0, Math.PI * 2);
      ctx.fill();
      ['#F472B6', '#FBBF24', '#FFFFFF', '#FB7185', '#F9A8D4'].forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(44 + i * 68, 228 + (i % 2) * 10, 6, 0, Math.PI * 2);
        ctx.fill();
      });

      // Bicho volador
      ctx.save();
      ctx.translate(st.bugX, st.bugY);
      const wingFlap = Math.sin(elapsed * 22) * 0.25;
      ctx.fillStyle = bugDef.color || '#F97316';
      ctx.beginPath();
      ctx.ellipse(-10, -4 + wingFlap * 6, 12, 9, -0.4, 0, Math.PI * 2);
      ctx.ellipse(10, -4 + wingFlap * 6, 12, 9, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '26px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(bugDef.icon || '🦋', 0, 0);
      ctx.restore();

      // Red del jugador
      ctx.save();
      ctx.translate(st.netX, st.netY);
      const swingScale = st.swingAnim > 0 ? 1.25 : 1.0;
      ctx.scale(swingScale, swingScale);
      ctx.strokeStyle = st.swingAnim > 0 ? '#F59E0B' : '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath();
      ctx.arc(0, 0, st.catchRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#92400E';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(st.catchRadius * 0.7, st.catchRadius * 0.7);
      ctx.lineTo(st.catchRadius + 24, st.catchRadius + 24);
      ctx.stroke();
      ctx.restore();

      if (st.msgTimer > 0) {
        ctx.font = 'bold 20px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#BE185D';
        ctx.fillText(st.msgText, LOGICAL_W / 2, 42);
      }
    } else if (st.mode === 'beetle') {
      const grad = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
      grad.addColorStop(0, '#FDF2F8');
      grad.addColorStop(1, '#DCFCE7');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Tronco vertical central
      ctx.fillStyle = '#78350F';
      ctx.fillRect(118, 0, 124, LOGICAL_H);
      ctx.fillStyle = '#92400E';
      ctx.fillRect(132, 0, 96, LOGICAL_H);
      // Zona verde de captura alineada con st.captureThreshold
      const zoneTopY = 228 - 145;
      const zoneBotY = 228 - st.captureThreshold * 145;
      ctx.fillStyle = 'rgba(34, 197, 94, 0.28)';
      ctx.fillRect(118, zoneTopY - 14, 124, Math.max(18, (zoneBotY - zoneTopY) + 18));

      // Estado del escarabajo arriba del tronco
      const badgeCol = st.lookPhase === 'look' ? '#DC2626' : (st.lookPhase === 'warn' ? '#F59E0B' : '#16A34A');
      const badgeTxt = st.lookPhase === 'look' ? '👀 ¡QUIETO!' : (st.lookPhase === 'warn' ? '⚠️ ¡Cuidado!' : '😌 Acércate');
      ctx.fillStyle = badgeCol;
      ctx.beginPath();
      ctx.roundRect(115, 10, 130, 26, 13);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(badgeTxt, 180, 23);

      // Escarabajo posado
      ctx.font = '34px sans-serif';
      ctx.fillText(bugDef.icon || '🪲', 180, 68);

      // Red acercándose desde abajo
      const netY = 228 - st.progress * 145;
      ctx.strokeStyle = st.progress >= st.captureThreshold ? '#22C55E' : '#FDE047';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(180, netY, 24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = '22px sans-serif';
      ctx.fillText('🕸️', 180, netY);

      // Barra lateral de Alerta
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(28, 42, 16, 176);
      ctx.fillStyle = st.alert > 0.65 ? '#EF4444' : '#F59E0B';
      const ah = Math.round(st.alert * 176);
      ctx.fillRect(28, 218 - ah, 16, ah);
      ctx.fillStyle = '#78350F';
      ctx.font = 'bold 10px sans-serif';
      ctx.fillText('ALERTA', 36, 30);
    } else if (st.mode === 'hopper') {
      const grad = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
      grad.addColorStop(0, '#E0F2FE');
      grad.addColorStop(0.55, '#ECFDF5');
      grad.addColorStop(1, '#86EFAC');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Dibujar 5 arbustos idénticos (sin estrellas ni pistas tramposas)
      st.bushes.forEach((b) => {
        const wob = b.shake > 0 ? Math.sin(elapsed * 42) * 5 : 0;
        ctx.fillStyle = '#16A34A';
        ctx.beginPath();
        ctx.arc(b.x + wob, b.y, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#22C55E';
        ctx.beginPath();
        ctx.arc(b.x - 8 + wob, b.y - 6, 16, 0, Math.PI * 2);
        ctx.arc(b.x + 10 + wob, b.y - 4, 15, 0, Math.PI * 2);
        ctx.fill();
      });

      if (st.phase === 'hopping') {
        const fromB = st.bushes[st.seq[st.seqStep]];
        const toB = st.bushes[st.seq[st.seqStep + 1]];
        const arcH = st.diff === 3 ? (55 + (st.seqStep % 2) * 24) : 65;
        const hx = fromB.x + (toB.x - fromB.x) * st.hopTimer;
        const hy = fromB.y + (toB.y - fromB.y) * st.hopTimer - Math.sin(st.hopTimer * Math.PI) * arcH - 12;
        ctx.font = '28px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(bugDef.icon || '🦗', hx, hy);
      } else if (st.phase === 'leap') {
        // Aro objetivo dorado escalado por rareza
        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = 4;
        ctx.fillStyle = 'rgba(253, 224, 71, 0.22)';
        ctx.beginPath();
        ctx.arc(st.ringX, st.ringY, st.leapRingR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        const bx = 40 + st.leapProg * 280;
        const by = 185 - Math.sin(st.leapProg * Math.PI) * 115;
        ctx.font = '32px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(bugDef.icon || '🦗', bx, by);
      }
    } else {
      // glow: Eco de Luz sobre estanque nocturno
      const grad = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
      grad.addColorStop(0, '#1E1B4B');
      grad.addColorStop(0.55, '#1E3A8A');
      grad.addColorStop(1, '#0F172A');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Nenúfar central
      ctx.fillStyle = '#059669';
      ctx.beginPath();
      ctx.ellipse(180, 148, 52, 22, 0, 0, Math.PI * 2);
      ctx.fill();

      // Aro dorado objetivo
      ctx.strokeStyle = '#FBBF24';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(180, 130, st.targetR, 0, Math.PI * 2);
      ctx.stroke();

      // Aro pulsante que se contrae
      const inZone = Math.abs(st.ringR - st.targetR) <= st.tolerance;
      ctx.strokeStyle = inZone ? '#4ADE80' : '#7DD3FC';
      ctx.lineWidth = inZone ? 5 : 3;
      ctx.beginPath();
      ctx.arc(180, 130, Math.max(8, st.ringR), 0, Math.PI * 2);
      ctx.stroke();

      ctx.font = '34px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(bugDef.icon || '✨', 180, 130 + Math.sin(elapsed * 4) * 4);

      if (st.feedbackTimer > 0) {
        ctx.font = 'bold 18px sans-serif';
        ctx.fillStyle = st.feedback.includes('destiempo') || st.feedback.includes('apagó') ? '#FCA5A5' : '#86EFAC';
        ctx.fillText(st.feedback, 180, 34);
      }
    }

    // Insignia de rareza (arriba a la derecha) y temporizador opcional (arriba a la izquierda)
    const rMeta = RARITY_META[st.rarityKey || 'common'] || RARITY_META.common;
    ctx.fillStyle = rMeta.bg;
    ctx.strokeStyle = rMeta.color;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(LOGICAL_W - 88, 8, 80, 20, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = rMeta.color;
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(rMeta.label.toUpperCase(), LOGICAL_W - 48, 18.5);

    if (st.timeLimit > 0) {
      const frac = Math.max(0, Math.min(1, st.timeLeft / st.timeLimit));
      ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
      ctx.beginPath();
      ctx.roundRect(10, 10, 82, 16, 8);
      ctx.fill();
      ctx.fillStyle = frac < 0.3 ? '#EF4444' : '#F59E0B';
      ctx.beginPath();
      ctx.roundRect(12, 12, Math.max(4, Math.round(78 * frac)), 12, 6);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 9.5px sans-serif';
      ctx.fillText(`⏱️ ${Math.ceil(st.timeLeft)}s`, 51, 18.5);
    }

    ctx.restore();
  }

  function loop(ts) {
    if (!active) return;
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    if (active) render();
    if (active) rafId = requestAnimationFrame(loop);
  }

  function handlePointerDown(e) {
    if (!active) return;
    e.preventDefault();
    const coords = getCanvasCoords(e.clientX, e.clientY);
    if (gameState.mode === 'beetle') {
      gameState.holding = true;
    } else if (gameState.mode === 'flyer') {
      triggerPrimaryAction(coords);
    } else {
      triggerPrimaryAction(coords);
    }
  }

  function handlePointerMove(e) {
    if (!active || gameState.mode !== 'flyer') return;
    const coords = getCanvasCoords(e.clientX, e.clientY);
    gameState.targetX = coords.x;
    gameState.targetY = coords.y;
  }

  function handlePointerUp() {
    if (active && gameState.mode === 'beetle') {
      gameState.holding = false;
      if (gameState.progress >= 0.80) triggerPrimaryAction();
    }
  }

  function handleKeyDown(e) {
    if (!active) return;
    if (e.code === 'Space') {
      e.preventDefault();
      if (gameState.mode === 'beetle') gameState.holding = true;
      else triggerPrimaryAction();
    }
  }

  function handleKeyUp(e) {
    if (!active) return;
    if (e.code === 'Space' && gameState.mode === 'beetle') {
      gameState.holding = false;
      if (gameState.progress >= 0.80) triggerPrimaryAction();
    }
  }

  if (canvas) {
    canvas.addEventListener('pointerdown', handlePointerDown);
    canvas.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
  }
  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);

  if (actionBtn) {
    actionBtn.addEventListener('pointerdown', (e) => {
      if (!active) return;
      e.preventDefault();
      if (gameState.mode === 'beetle') gameState.holding = true;
      else triggerPrimaryAction();
    });
    actionBtn.addEventListener('pointerup', () => {
      if (!active || gameState.mode !== 'beetle') return;
      gameState.holding = false;
      if (gameState.progress >= 0.80) triggerPrimaryAction();
    });
    actionBtn.addEventListener('pointerleave', () => {
      if (active && gameState.mode === 'beetle') gameState.holding = false;
    });
  }

  return {
    start(nextBug, curWeather = 'sunny') {
      this.stop();
      bugDef = nextBug || { id: 'bug_monarch', name: 'Mariposa Monarca', icon: '🦋', category: 'flyer', rarity: 'common', minMm: 45, maxMm: 70, color: '#F97316' };
      weatherId = curWeather || 'sunny';
      initModeState();
      active = true;
      lastTs = 0;
      render();
      rafId = requestAnimationFrame(loop);
    },
    stop() {
      active = false;
      if (gameState) gameState.holding = false;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }
  };
}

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
    const cat = bugDef.category || 'flyer';
    elapsed = 0;

    if (cat === 'flyer') {
      gameState = {
        mode: 'flyer',
        swingsLeft: 3,
        netX: LOGICAL_W * 0.5,
        netY: LOGICAL_H * 0.58,
        targetX: LOGICAL_W * 0.5,
        targetY: LOGICAL_H * 0.58,
        swingAnim: 0,
        bugX: LOGICAL_W * 0.5,
        bugY: LOGICAL_H * 0.38,
        speedMult: 1 + diff * 0.28,
        catchRadius: Math.max(34, 46 - diff * 4),
        phaseOffset: Math.random() * 6.28,
        msgTimer: 0,
        msgText: ''
      };
      if (titleEl) titleEl.textContent = `🦋 Vuelo y Red • ${bugDef.name}`;
      if (hintEl) hintEl.textContent = 'Mueve la red hacia el bicho y pulsa para cazarlo (3 intentos).';
      if (actionBtn) actionBtn.textContent = '🕸️ ¡Lanzar Red!';
      setStatus('Intentos: 3 / 3');
    } else if (cat === 'beetle') {
      gameState = {
        mode: 'beetle',
        progress: 0,
        alert: 0,
        holding: false,
        lookPhase: 'calm', // 'calm' | 'warn' | 'look'
        lookTimer: 1.5 + Math.random() * 1.1,
        diff
      };
      if (titleEl) titleEl.textContent = `🪲 Sigilo en Tronco • ${bugDef.name}`;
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
      const seqLen = 2 + Math.min(2, diff);
      const seq = [];
      let prev = Math.floor(Math.random() * 5);
      seq.push(prev);
      for (let i = 0; i < seqLen; i++) {
        let nxt = Math.floor(Math.random() * 5);
        while (nxt === prev) nxt = Math.floor(Math.random() * 5);
        seq.push(nxt);
        prev = nxt;
      }
      gameState = {
        mode: 'hopper',
        phase: 'hopping', // 'hopping' | 'pick' | 'leap'
        bushes,
        seq,
        seqStep: 0,
        hopTimer: 0,
        roundsNeeded: diff >= 2 ? 3 : 2,
        roundsWon: 0,
        wrongLeft: 2,
        hiddenIdx: seq[seq.length - 1],
        leapProg: 0,
        ringX: 195 + (Math.random() - 0.5) * 50,
        ringY: 112,
        leapMsg: ''
      };
      if (titleEl) titleEl.textContent = `🦗 Rastreo y Salto • ${bugDef.name}`;
      if (hintEl) hintEl.textContent = 'Observa a qué arbusto salta y tócalo para hacerlo salir.';
      if (actionBtn) actionBtn.textContent = '👀 Observa el salto...';
      setStatus(`Ronda 1 / ${gameState.roundsNeeded} • Fallos: 2`);
    } else {
      const req = diff === 0 ? 3 : (diff <= 2 ? 4 : 5);
      gameState = {
        mode: 'glow',
        hits: 0,
        reqHits: req,
        missesLeft: 2,
        ringR: 108,
        targetR: 42,
        shrinkSpeed: 64 + diff * 18,
        feedback: '',
        feedbackTimer: 0
      };
      if (titleEl) titleEl.textContent = `✨ Eco de Luz • ${bugDef.name}`;
      if (hintEl) hintEl.textContent = 'Pulsa cuando el aro luminoso coincida con el aro dorado.';
      if (actionBtn) actionBtn.textContent = '✨ ¡Sintonizar!';
      setStatus(`Destellos: 0 / ${req} • Fallos: 2`);
    }
  }

  function nextHopperRound() {
    const st = gameState;
    const diff = getDifficulty();
    const seqLen = 2 + Math.min(2, diff);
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
        setStatus(`Intentos: ${st.swingsLeft} / 3`);
        if (st.swingsLeft <= 0) finish(false);
      }
    } else if (st.mode === 'beetle') {
      if (st.progress >= 0.80) {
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
        if (d <= 40) {
          setStatus('🦗✨ ¡Atrapado en pleno salto!');
          finish(true);
        } else {
          st.leapMsg = '¡Fallo!';
          finish(false);
        }
      }
    } else if (st.mode === 'glow') {
      const diffR = Math.abs(st.ringR - st.targetR);
      if (diffR <= 16) {
        st.hits++;
        st.feedback = diffR <= 7 ? '¡PERFECTO!' : '¡Bien!';
        st.feedbackTimer = 0.45;
        st.ringR = 110;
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
      const t = elapsed * st.speedMult + st.phaseOffset;
      st.bugX = LOGICAL_W * 0.5 + Math.sin(t * 2.15) * 124 + Math.cos(t * 4.3) * 18;
      st.bugY = LOGICAL_H * 0.44 + Math.sin(t * 3.1) * 62 + Math.cos(t * 1.4) * 12;
      st.netX += (st.targetX - st.netX) * Math.min(1, dt * 14);
      st.netY += (st.targetY - st.netY) * Math.min(1, dt * 14);
      if (st.swingAnim > 0) st.swingAnim = Math.max(0, st.swingAnim - dt);
      if (st.msgTimer > 0) st.msgTimer = Math.max(0, st.msgTimer - dt);
    } else if (st.mode === 'beetle') {
      st.lookTimer -= dt;
      if (st.lookTimer <= 0) {
        if (st.lookPhase === 'calm') {
          st.lookPhase = 'warn';
          st.lookTimer = 0.45;
        } else if (st.lookPhase === 'warn') {
          st.lookPhase = 'look';
          st.lookTimer = 0.95 + Math.random() * 0.75;
          audio?.playUiClick?.();
        } else {
          st.lookPhase = 'calm';
          st.lookTimer = Math.max(0.95, 1.8 - st.diff * 0.22) + Math.random() * 0.8;
        }
      }

      if (st.holding) {
        const creepRate = 0.34 - st.diff * 0.025;
        st.progress = Math.min(1, st.progress + creepRate * dt);
        if (st.lookPhase === 'look') {
          st.alert = Math.min(1, st.alert + (1.35 + st.diff * 0.2) * dt);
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
        st.alert = Math.max(0, st.alert - 0.38 * dt);
      }

      if (actionBtn) {
        actionBtn.textContent = st.progress >= 0.80
          ? '🕸️ ¡ZAS! ¡Atrapar ahora!'
          : (st.lookPhase === 'look' ? '🛑 ¡Quieto! Suelta' : '🐾 Mantén para acercarte');
      }
      setStatus(`Distancia: ${Math.round(st.progress * 100)}%${st.progress >= 0.80 ? ' (¡EN RANGO!)' : ''} • Alerta: ${Math.round(st.alert * 100)}%`);
    } else if (st.mode === 'hopper') {
      st.bushes.forEach(b => { if (b.shake > 0) b.shake = Math.max(0, b.shake - dt); });
      if (st.phase === 'hopping') {
        st.hopTimer += dt * 1.95;
        if (st.hopTimer >= 1) {
          st.hopTimer = 0;
          st.seqStep++;
          audio?.playPop?.(620, 820, 0.04, 0.04);
          if (st.seqStep >= st.seq.length - 1) {
            st.phase = 'pick';
            st.bushes[st.hiddenIdx].shake = 0.45;
            if (actionBtn) actionBtn.textContent = '🌿 Toca el arbusto correcto';
          }
        }
      } else if (st.phase === 'leap') {
        st.leapProg += dt * (0.48 + getDifficulty() * 0.09);
        if (st.leapProg >= 1) {
          finish(false);
        }
      }
    } else if (st.mode === 'glow') {
      st.ringR -= st.shrinkSpeed * dt;
      if (st.feedbackTimer > 0) st.feedbackTimer = Math.max(0, st.feedbackTimer - dt);
      if (st.ringR < 16) {
        st.missesLeft--;
        st.feedback = '¡Se apagó!';
        st.feedbackTimer = 0.45;
        st.ringR = 110;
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
      // Zona verde de captura
      ctx.fillStyle = 'rgba(34, 197, 94, 0.25)';
      ctx.fillRect(118, 52, 124, 52);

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
      ctx.strokeStyle = st.progress >= 0.80 ? '#22C55E' : '#FDE047';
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

      // Dibujar 5 arbustos
      st.bushes.forEach((b, i) => {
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
        if (st.phase === 'pick' && i === st.hiddenIdx && Math.sin(elapsed * 12) > 0.65) {
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 12px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('✨', b.x + wob, b.y - 28);
        }
      });

      if (st.phase === 'hopping') {
        const fromB = st.bushes[st.seq[st.seqStep]];
        const toB = st.bushes[st.seq[st.seqStep + 1]];
        const hx = fromB.x + (toB.x - fromB.x) * st.hopTimer;
        const hy = fromB.y + (toB.y - fromB.y) * st.hopTimer - Math.sin(st.hopTimer * Math.PI) * 65 - 12;
        ctx.font = '28px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(bugDef.icon || '🦗', hx, hy);
      } else if (st.phase === 'leap') {
        // Aro objetivo dorado
        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = 4;
        ctx.fillStyle = 'rgba(253, 224, 71, 0.22)';
        ctx.beginPath();
        ctx.arc(st.ringX, st.ringY, 34, 0, Math.PI * 2);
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
      const inZone = Math.abs(st.ringR - st.targetR) <= 15;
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

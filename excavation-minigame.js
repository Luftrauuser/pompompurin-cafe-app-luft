// =========================================================================
// MINIJUEGO DE EXCAVACIÓN SUBTERRÁNEA (Estilo Pokémon Diamante y Perla)
// Pared por capas 12x9, Martillo Rojo vs Pico Azul, Grieta del Muro,
// Placas de Acero Indestructibles, Partículas y Tesoros Enterrados
// =========================================================================

const BONUS_GEMS_CATALOG = [
  { id: 'gem_pudding', kind: 'puddings', qty: 1200, name: 'Esfera Caramelo', icon: '🍮', color: '#FB923C', shape: [[1], [1]], weight: 50 },
  { id: 'gem_shell', kind: 'shells', qty: 3, name: 'Concha Fósil', icon: '🐚', color: '#F472B6', shape: [[1, 1]], weight: 32 },
  { id: 'gem_star', kind: 'gold', qty: 1, name: 'Esfera Dorada', icon: '🌟', color: '#FBBF24', shape: [[1, 1], [1, 1]], weight: 14 },
  { id: 'gem_diamond', kind: 'diamond', qty: 1, name: 'Prisma Diamante', icon: '💎', color: '#38BDF8', shape: [[1, 1], [1, 1]], weight: 4 }
];

function pickWeightedBonusGem() {
  const total = BONUS_GEMS_CATALOG.reduce((acc, g) => acc + (g.weight || 10), 0);
  let r = Math.random() * total;
  for (const g of BONUS_GEMS_CATALOG) {
    r -= (g.weight || 10);
    if (r <= 0) return g;
  }
  return BONUS_GEMS_CATALOG[0];
}

const COLS = 12;
const ROWS = 9;
const MAX_CRACK = 38;

const THEME_PALETTES = {
  beach: {
    name: 'Subsuelo de Playa Caramelo',
    bedrock: '#3B2B23',
    bedrockAlt: '#33241D',
    layers: [null, '#F5DEB3', '#E3B873', '#B88346', '#7D512D']
  },
  garden: {
    name: 'Subsuelo del Jardín SMORS',
    bedrock: '#2D241E',
    bedrockAlt: '#261E18',
    layers: [null, '#D4B483', '#A67C52', '#7A5434', '#523822']
  }
};

export function createExcavationMinigame({
  canvas,
  crackCanvas,
  statusEl,
  itemsEl,
  toolPickBtn,
  toolHammerBtn,
  radarBtn,
  superHammerBtn,
  closeBtn,
  audio,
  relicsCatalog,
  fossilsCatalog = [],
  getFoundRelicIds,
  getFoundFossilIds,
  onSpendGold,
  onComplete
}) {
  let active = false;
  let finished = false;
  let theme = 'beach';
  let tool = 'pick'; // 'pick' | 'hammer' | 'super'
  let superHammerUses = 0;
  let crack = 0;
  let grid = [];        // 0..4 layers
  let ironGrid = [];    // boolean indestructible iron plates
  let items = [];       // { id, isRelic, isFossil, name, icon, color, kind, qty, cells, r0, c0, h, w, uncovered }
  let particles = [];
  let flashRings = [];
  let shakeTime = 0;
  let rafId = null;
  let lastTs = 0;

  function canPlace(shape, r0, c0, occupied) {
    const h = shape.length, w = shape[0].length;
    if (r0 < 0 || c0 < 0 || r0 + h > ROWS || c0 + w > COLS) return false;
    for (let r = 0; r < h; r++) {
      for (let c = 0; c < w; c++) {
        if (shape[r][c] && occupied[r0 + r][c0 + c]) return false;
      }
    }
    return true;
  }

  function placeItem(def, itemType, occupied) {
    const shape = def.shape || [[1, 1], [1, 1]];
    const h = shape.length, w = shape[0].length;
    for (let tries = 0; tries < 90; tries++) {
      const r0 = Math.floor(Math.random() * (ROWS - h + 1));
      const c0 = Math.floor(Math.random() * (COLS - w + 1));
      if (!canPlace(shape, r0, c0, occupied)) continue;
      const cells = [];
      for (let r = 0; r < h; r++) {
        for (let c = 0; c < w; c++) {
          if (shape[r][c]) {
            occupied[r0 + r][c0 + c] = true;
            cells.push([r0 + r, c0 + c]);
          }
        }
      }
      items.push({
        id: def.id,
        isRelic: itemType === 'relic',
        isFossil: itemType === 'fossil',
        name: def.name,
        icon: def.icon,
        color: def.color || '#FBBF24',
        kind: def.kind || null,
        qty: def.qty || 0,
        r0, c0, h, w,
        cells,
        uncovered: false,
        uncoverAnim: 0
      });
      return true;
    }
    return false;
  }

  function pickMainFindForWall(preferredSource) {
    const foundRelics = new Set(getFoundRelicIds ? getFoundRelicIds() : []);
    const foundFossils = new Set(getFoundFossilIds ? getFoundFossilIds() : []);
    const missingRelics = relicsCatalog.filter(r => !foundRelics.has(r.id));
    const missingFossils = fossilsCatalog.filter(f => !foundFossils.has(f.id));

    // 50% Fósil de esqueleto / 50% Tesoro único (si falta de uno y del otro no, prioriza el que falta)
    let wantFossil = fossilsCatalog.length > 0 && Math.random() < 0.5;
    if (wantFossil && !missingFossils.length && missingRelics.length) wantFossil = false;
    else if (!wantFossil && !missingRelics.length && missingFossils.length) wantFossil = true;

    const catalog = wantFossil ? fossilsCatalog : relicsCatalog;
    const missing = wantFossil ? missingFossils : missingRelics;
    const srcPool = missing.filter(x => x.source === preferredSource || x.source === 'dig');
    const usePool = (srcPool.length && Math.random() < 0.72) ? srcPool : (missing.length && Math.random() < 0.85 ? missing : catalog);
    const chosen = usePool[Math.floor(Math.random() * usePool.length)];
    return chosen ? { def: chosen, type: wantFossil ? 'fossil' : 'relic' } : null;
  }

  function syncToolUI() {
    if (toolPickBtn) {
      toolPickBtn.className = 'flex-1 py-2 px-3 rounded-2xl font-display font-extrabold text-xs border-2 transition flex items-center justify-center gap-1.5 ' + (
        tool === 'pick'
          ? 'bg-gradient-to-b from-[#38BDF8] to-[#0284C7] border-[#0369A1] text-white shadow-md scale-[1.02]'
          : 'bg-white border-[#BAE6FD] text-[#0369A1]'
      );
    }
    if (toolHammerBtn) {
      toolHammerBtn.className = 'flex-1 py-2 px-3 rounded-2xl font-display font-extrabold text-xs border-2 transition flex items-center justify-center gap-1.5 ' + (
        tool === 'hammer'
          ? 'bg-gradient-to-b from-[#FB7185] to-[#E11D48] border-[#9F1239] text-white shadow-md scale-[1.02]'
          : 'bg-white border-[#FECDD3] text-[#9F1239]'
      );
    }
    if (superHammerBtn) {
      if (superHammerUses > 0) {
        superHammerBtn.textContent = `⚡ Super Martillo (${superHammerUses}/3)`;
        superHammerBtn.className = 'flex-1 py-1.5 px-2.5 rounded-2xl font-display font-extrabold text-[11px] border-2 transition flex items-center justify-center gap-1 ' + (
          tool === 'super'
            ? 'bg-gradient-to-b from-[#FBBF24] to-[#D97706] border-[#92400E] text-white shadow-md scale-[1.02]'
            : 'bg-[#FEF3C7] border-[#F59E0B] text-[#78350F]'
        );
      } else {
        superHammerBtn.textContent = '⚡ Super Martillo x3 (5 🌟)';
        superHammerBtn.className = 'flex-1 py-1.5 px-2.5 rounded-2xl font-display font-extrabold text-[11px] border-2 transition flex items-center justify-center gap-1 bg-white hover:bg-[#FFFBEB] border-[#F59E0B] text-[#78350F] active:scale-95';
      }
    }
  }

  function updateItemPills() {
    if (!itemsEl) return;
    itemsEl.innerHTML = items.map(it => `
      <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
        it.uncovered
          ? 'bg-[#DCFCE7] border-[#22C55E] text-[#166534]'
          : 'bg-[#FEF3C7]/90 border-[#F59E0B] text-[#78350F]'
      }">${it.uncovered ? `${it.icon} ${it.name} ✓` : '✨ Objeto oculto'}</span>
    `).join('');
  }

  function spawnParticles(cx, cy, color, count = 10, spark = false) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (spark ? 95 : 55) + Math.random() * 110;
      particles.push({
        x: cx, y: cy,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - (spark ? 20 : 45),
        size: spark ? (2 + Math.random() * 2.5) : (3 + Math.random() * 4.5),
        color,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6,
        spark
      });
    }
  }

  function playDigSfx(type) {
    if (!audio) return;
    try {
      audio.init();
      if (type === 'iron') {
        audio.playPop(920, 1480, 0.05, 0.10);
      } else if (type === 'hammer') {
        audio.playPop(180, 95, 0.09, 0.12);
      } else if (type === 'pick') {
        audio.playPop(340, 210, 0.06, 0.09);
      } else if (type === 'uncover') {
        audio.playRankUp();
      } else if (type === 'collapse') {
        audio.playError();
      }
    } catch (_) {}
  }

  function checkUncovered() {
    let newly = 0;
    items.forEach(it => {
      if (it.uncovered) return;
      const allClear = it.cells.every(([r, c]) => grid[r][c] === 0);
      if (allClear) {
        it.uncovered = true;
        it.uncoverAnim = 1.0;
        newly++;
        const cellW = canvas.width / COLS;
        const cellH = canvas.height / ROWS;
        const cx = (it.c0 + it.w / 2) * cellW;
        const cy = (it.r0 + it.h / 2) * cellH;
        flashRings.push({ x: cx, y: cy, r: 8, maxR: Math.max(cellW, cellH) * 1.9, life: 0.65, color: '#FDE047' });
        spawnParticles(cx, cy, '#FDE047', 18, true);
      }
    });
    if (newly > 0) {
      playDigSfx('uncover');
      updateItemPills();
    }
    const allDone = items.every(it => it.uncovered);
    if (allDone) {
      finishDig(true);
    }
  }

  function finishDig(allCleared) {
    if (finished) return;
    finished = true;
    const foundItems = items.filter(it => it.uncovered);
    if (!allCleared) {
      playDigSfx('collapse');
      shakeTime = 0.45;
      if (statusEl) {
        statusEl.textContent = foundItems.length
          ? `💥 ¡El muro se derrumbó! Rescataste ${foundItems.length} objeto${foundItems.length > 1 ? 's' : ''}.`
          : '💥 ¡El muro se derrumbó antes de desenterrar ningún objeto!';
      }
    } else {
      if (statusEl) statusEl.textContent = `🎉 ¡Excavación Perfecta! Desenterraste los ${foundItems.length} tesoros.`;
    }
    setTimeout(() => {
      if (onComplete) onComplete({ allCleared, foundItems, theme });
    }, 950);
  }

  function hitCell(r, c) {
    if (!active || finished) return;
    if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return;

    const cellW = canvas.width / COLS;
    const cellH = canvas.height / ROWS;
    const cx = (c + 0.5) * cellW;
    const cy = (r + 0.5) * cellH;

    // ⚡ Super Martillo Dorado: 0 grieta y rompe TODA la dureza en un área 3x3
    if (tool === 'super' && superHammerUses > 0) {
      const pal = THEME_PALETTES[theme] || THEME_PALETTES.beach;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr, nc = c + dc;
          if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
          const col = ironGrid[nr][nc] ? '#CBD5E1' : (pal.layers[grid[nr][nc]] || '#FDE047');
          if (grid[nr][nc] > 0 || ironGrid[nr][nc]) {
            spawnParticles((nc + 0.5) * cellW, (nr + 0.5) * cellH, col, 6, false);
          }
          grid[nr][nc] = 0;
          ironGrid[nr][nc] = false;
        }
      }
      superHammerUses--;
      if (superHammerUses <= 0) tool = 'pick';
      flashRings.push({ x: cx, y: cy, r: 8, maxR: cellW * 2.3, life: 0.45, color: '#FDE047' });
      spawnParticles(cx, cy, '#FDE047', 16, true);
      playDigSfx('uncover');
      shakeTime = 0.22;
      syncToolUI();
      if (statusEl) {
        statusEl.textContent = superHammerUses > 0
          ? `⚡ ¡Super Martillo 3×3 sin grieta! Quedan ${superHammerUses} uso${superHammerUses === 1 ? '' : 's'}.`
          : '⚡ ¡Último golpe del Super Martillo! Volviendo al Pico Azul.';
      }
      checkUncovered();
      return;
    }

    // Placa de acero indestructible
    if (ironGrid[r][c]) {
      playDigSfx('iron');
      spawnParticles(cx, cy, '#E2E8F0', 12, true);
      flashRings.push({ x: cx, y: cy, r: 4, maxR: cellW * 0.9, life: 0.25, color: '#FFFFFF' });
      crack = Math.min(MAX_CRACK, crack + (tool === 'hammer' ? 3 : 2));
      shakeTime = 0.14;
      if (statusEl) statusEl.textContent = '🔩 ¡CLANG! Has golpeado una placa de hierro indestructible.';
      drawCrackBar();
      if (crack >= MAX_CRACK) finishDig(false);
      return;
    }

    const pal = THEME_PALETTES[theme] || THEME_PALETTES.beach;
    const pattern = tool === 'hammer'
      ? [
          [0, 0, 2], [-1, 0, 2], [1, 0, 2], [0, -1, 2], [0, 1, 2],
          [-1, -1, 1], [-1, 1, 1], [1, -1, 1], [1, 1, 1]
        ]
      : [
          [0, 0, 2], [-1, 0, 1], [1, 0, 1], [0, -1, 1], [0, 1, 1]
        ];

    let brokeAny = false;
    pattern.forEach(([dr, dc, dmg]) => {
      const nr = r + dr, nc = c + dc;
      if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) return;
      if (ironGrid[nr][nc]) return;
      if (grid[nr][nc] > 0) {
        const col = pal.layers[grid[nr][nc]] || '#B88346';
        grid[nr][nc] = Math.max(0, grid[nr][nc] - dmg);
        brokeAny = true;
        spawnParticles((nc + 0.5) * cellW, (nr + 0.5) * cellH, col, dr === 0 && dc === 0 ? 7 : 3, false);
      }
    });

    playDigSfx(tool);
    shakeTime = tool === 'hammer' ? 0.18 : 0.08;
    crack = Math.min(MAX_CRACK, crack + (tool === 'hammer' ? 5 : 2));

    if (brokeAny && statusEl) {
      const rem = items.filter(it => !it.uncovered).length;
      statusEl.textContent = tool === 'hammer'
        ? `🔨 ¡Golpe de Martillo! Quedan ${rem} objeto${rem === 1 ? '' : 's'} por descubrir.`
        : `⛏️ ¡Toque de Pico! Quedan ${rem} objeto${rem === 1 ? '' : 's'} por descubrir.`;
    }

    drawCrackBar();
    checkUncovered();
    if (!finished && crack >= MAX_CRACK) {
      finishDig(false);
    }
  }

  function drawCrackBar() {
    if (!crackCanvas) return;
    const ctx = crackCanvas.getContext('2d');
    const w = crackCanvas.width;
    const h = crackCanvas.height;
    ctx.clearRect(0, 0, w, h);

    // Fondo de roca estilo Sinnoh
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#6B5344');
    g.addColorStop(0.5, '#523E32');
    g.addColorStop(1, '#3B2B22');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Textura de bloques
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    for (let x = 24; x < w; x += 32) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }

    const ratio = Math.min(1, crack / MAX_CRACK);
    // Tinte de peligro cuando queda poco
    if (ratio > 0.7) {
      ctx.fillStyle = `rgba(239, 68, 68, ${(ratio - 0.7) * 1.1})`;
      ctx.fillRect(0, 0, w, h);
    }

    // Grieta dentada avanzando de derecha a izquierda (como en Pokémon Diamante/Perla)
    if (ratio > 0) {
      const startX = w - 6;
      const endX = Math.max(6, w - 6 - (w - 12) * ratio);
      const steps = Math.max(2, Math.floor((startX - endX) / 14));
      ctx.strokeStyle = '#140B06';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(startX, h * 0.5);
      for (let i = 1; i <= steps; i++) {
        const px = startX - ((startX - endX) * i) / steps;
        const py = h * 0.5 + (i % 2 === 0 ? -1 : 1) * (6 + ((i * 7) % 7));
        ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Brillo interior sutil de la grieta
      ctx.strokeStyle = ratio > 0.78 ? '#FCA5A5' : '#A88B73';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }

  function renderWall(ts) {
    if (!active || !canvas) return;
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;

    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const cellW = w / COLS;
    const cellH = h / ROWS;
    const pal = THEME_PALETTES[theme] || THEME_PALETTES.beach;

    ctx.save();
    if (shakeTime > 0) {
      shakeTime = Math.max(0, shakeTime - dt);
      const mag = shakeTime * 22;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    // 1. Fondo de lecho rocoso (capa 0)
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? pal.bedrock : pal.bedrockAlt;
        ctx.fillRect(c * cellW, r * cellH, cellW + 0.5, cellH + 0.5);
      }
    }

    // 2. Objetos enterrados (se dibujan debajo de las capas de tierra!)
    items.forEach(it => {
      if (it.uncoverAnim > 0) it.uncoverAnim = Math.max(0, it.uncoverAnim - dt * 1.4);
      // Pintamos cada celda del objeto con su color característico y borde brillante
      it.cells.forEach(([r, c]) => {
        const x = c * cellW;
        const y = r * cellH;
        ctx.fillStyle = it.color;
        ctx.globalAlpha = it.uncovered ? 0.95 : 0.88;
        ctx.beginPath();
        ctx.roundRect(x + 2, y + 2, cellW - 4, cellH - 4, 6);
        ctx.fill();
        ctx.strokeStyle = it.uncovered ? '#FEF08A' : 'rgba(255,255,255,0.55)';
        ctx.lineWidth = it.uncovered ? 2.5 : 1.5;
        ctx.stroke();
        ctx.globalAlpha = 1;
      });
      // Icono centrado sobre la silueta del tesoro
      const cx = (it.c0 + it.w / 2) * cellW;
      const cy = (it.r0 + it.h / 2) * cellH;
      ctx.font = `${Math.round(Math.min(cellW, cellH) * (it.w >= 2 && it.h >= 2 ? 1.15 : 0.78))}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(it.icon, cx, cy + 1);
    });

    // 3. Capas de arena / roca (1..4) y placas de acero
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const x = c * cellW;
        const y = r * cellH;
        if (ironGrid[r][c]) {
          const ig = ctx.createLinearGradient(x, y, x + cellW, y + cellH);
          ig.addColorStop(0, '#94A3B8');
          ig.addColorStop(0.5, '#64748B');
          ig.addColorStop(1, '#475569');
          ctx.fillStyle = ig;
          ctx.fillRect(x + 1, y + 1, cellW - 2, cellH - 2);
          ctx.strokeStyle = '#CBD5E1';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x + 2, y + 2, cellW - 4, cellH - 4);
          // Remaches
          ctx.fillStyle = '#E2E8F0';
          ctx.beginPath();
          ctx.arc(x + 6, y + 6, 1.8, 0, Math.PI * 2);
          ctx.arc(x + cellW - 6, y + cellH - 6, 1.8, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }
        const lv = grid[r][c];
        if (lv <= 0) continue;
        ctx.fillStyle = pal.layers[lv] || pal.layers[2];
        ctx.fillRect(x, y, cellW + 0.5, cellH + 0.5);
        // Bisel 3D para sentir el grosor de las capas
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        ctx.fillRect(x, y, cellW, 2.5);
        ctx.fillRect(x, y, 2.5, cellH);
        ctx.fillStyle = 'rgba(0,0,0,0.18)';
        ctx.fillRect(x, y + cellH - 2.5, cellW, 2.5);
        ctx.fillRect(x + cellW - 2.5, y, 2.5, cellH);
        if (lv >= 3) {
          // Pequeñas grietas/piedras en capas duras
          ctx.fillStyle = 'rgba(0,0,0,0.18)';
          ctx.beginPath();
          ctx.arc(x + cellW * 0.35, y + cellH * 0.42, lv === 4 ? 4 : 2.5, 0, Math.PI * 2);
          ctx.arc(x + cellW * 0.72, y + cellH * 0.68, lv === 4 ? 3 : 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // 4. Destellos de objetos desenterrados y partículas
    for (let i = flashRings.length - 1; i >= 0; i--) {
      const fr = flashRings[i];
      fr.life -= dt;
      fr.r += dt * fr.maxR * 2.1;
      if (fr.life <= 0) { flashRings.splice(i, 1); continue; }
      ctx.strokeStyle = fr.color;
      ctx.globalAlpha = Math.max(0, fr.life * 1.5);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(fr.x, fr.y, fr.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (!p.spark) p.vy += 320 * dt;
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
    rafId = requestAnimationFrame(renderWall);
  }

  function handlePointerDown(e) {
    if (!active || finished || !canvas) return;
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const py = ((e.clientY - rect.top) / rect.height) * canvas.height;
    const c = Math.floor(px / (canvas.width / COLS));
    const r = Math.floor(py / (canvas.height / ROWS));
    hitCell(r, c);
  }

  if (canvas) canvas.addEventListener('pointerdown', handlePointerDown);
  if (toolPickBtn) toolPickBtn.addEventListener('click', () => { tool = 'pick'; syncToolUI(); if (audio) audio.playUiClick(); });
  if (toolHammerBtn) toolHammerBtn.addEventListener('click', () => { tool = 'hammer'; syncToolUI(); if (audio) audio.playUiClick(); });
  if (radarBtn) {
    radarBtn.addEventListener('click', () => {
      if (!active || finished) return;
      const hiddenItems = items.filter(it => !it.uncovered);
      if (!hiddenItems.length) return;
      if (onSpendGold && !onSpendGold(5, 'Radar de Ondas')) return;
      const cellW = canvas.width / COLS;
      const cellH = canvas.height / ROWS;
      hiddenItems.forEach(it => {
        const cx = (it.c0 + it.w / 2) * cellW;
        const cy = (it.r0 + it.h / 2) * cellH;
        flashRings.push({ x: cx, y: cy, r: 6, maxR: cellW * 1.75, life: 0.95, color: '#FEF08A' });
        setTimeout(() => {
          if (active && !finished) {
            flashRings.push({ x: cx, y: cy, r: 4, maxR: cellW * 1.45, life: 0.85, color: '#38BDF8' });
          }
        }, 240);
      });
      if (audio) audio.playGolden();
      if (statusEl) statusEl.textContent = `📡 ¡Radar activado! Se muestran las ondas de los ${hiddenItems.length} objetos ocultos.`;
    });
  }
  if (superHammerBtn) {
    superHammerBtn.addEventListener('click', () => {
      if (!active || finished) return;
      if (superHammerUses > 0) {
        tool = 'super';
        syncToolUI();
        if (audio) audio.playUiClick();
        return;
      }
      if (onSpendGold && !onSpendGold(5, 'Super Martillo x3')) return;
      superHammerUses = 3;
      tool = 'super';
      syncToolUI();
      if (audio) audio.playRankUp();
      if (statusEl) statusEl.textContent = '⚡ ¡Super Martillo activado (3 usos)! Rompe toda la dureza en 3×3 sin agrietar el muro.';
    });
  }
  if (closeBtn) closeBtn.addEventListener('click', () => stop());

  function start(newTheme = 'beach') {
    theme = THEME_PALETTES[newTheme] ? newTheme : 'beach';
    active = true;
    finished = false;
    tool = 'pick';
    superHammerUses = 0;
    crack = 0;
    particles = [];
    flashRings = [];
    shakeTime = 0;
    lastTs = 0;

    // Generar capas de tierra/roca más duras (mayoría de 3 y 4 capas)
    grid = Array.from({ length: ROWS }, () =>
      Array.from({ length: COLS }, () => {
        const r = Math.random();
        return r < 0.36 ? 4 : (r < 0.78 ? 3 : 2);
      })
    );
    ironGrid = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
    const occupied = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
    items = [];

    // Exactamente 1 Fósil de esqueleto o Tesoro único por excavación + 1-2 Esferas/Gemas extra (Diamante 4%)
    const mainFind = pickMainFindForWall(theme === 'beach' ? 'sea' : 'garden');
    if (mainFind) placeItem(mainFind.def, mainFind.type, occupied);

    const gemCount = 1 + (Math.random() < 0.55 ? 1 : 0);
    for (let i = 0; i < gemCount; i++) {
      const gem = pickWeightedBonusGem();
      placeItem(gem, 'gem', occupied);
    }

    // 4 placas de hierro indestructibles fuera de los tesoros para añadir reto
    let ironPlaced = 0;
    for (let tries = 0; tries < 40 && ironPlaced < 4; tries++) {
      const r = 1 + Math.floor(Math.random() * (ROWS - 2));
      const c = 1 + Math.floor(Math.random() * (COLS - 2));
      if (!occupied[r][c] && !occupied[r][c + 1] && !ironGrid[r][c] && !ironGrid[r][c + 1]) {
        ironGrid[r][c] = true;
        ironGrid[r][c + 1] = true;
        ironPlaced++;
      }
    }

    syncToolUI();
    updateItemPills();
    drawCrackBar();
    if (statusEl) {
      statusEl.textContent = `⛏️ Detectados ${items.length} objetos ocultos en el muro. ¡Explora con cuidado!`;
    }
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(renderWall);
  }

  function stop() {
    active = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  return { start, stop, hitCell, isActive: () => active };
}

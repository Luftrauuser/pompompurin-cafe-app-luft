// =========================================================================
// SMORS CAFE — PASE DE BATALLA NAVIDEÑO (100 NIVELES, HASTA 31 DE ENERO)
// =========================================================================

export const BATTLE_PASS_SEASON = {
  id: 'xmas_2026',
  name: 'Pase Navideño SMORS',
  subtitle: 'Temporada de Invierno y Navidad • 100 Niveles',
  startDate: '2026-12-01T00:00:00',
  endDate: '2027-01-31T23:59:59',
  maxLevel: 100,
  xpPerLevel: 100
};

export const BATTLE_PASS_DAILY_ACTIVITY_CAP = 250; // Máx. 2,5 niveles/día por actividades variadas
export const BATTLE_PASS_DAILY_BONUS_CAP = 250;    // Máx. 2,5 niveles/día por racha + misiones diarias (total: 500 XP/día = 5 niveles)
export const BATTLE_PASS_BONUS_SOURCES = new Set(['dailyStreak', 'dailyMissionClaim', 'dailyAllBonus']);

export const BATTLE_PASS_XP_TABLE = {
  // Acciones rápidas (con tope diario individual bajo anti-spam)
  pet: 1,
  roomInteract: 3,
  museumTour: 4,
  nap: 5,
  photoCapture: 10,
  feed: 6,
  play: 6,
  // Actividades orgánicas de juego
  beachShell: 6,
  gardenCare: 10,
  cookDish: 12,
  serveOrder: 15,
  golden: 15,
  bathSpa: 15,
  fishCatch: 15,
  bugCatch: 15,
  parkFair: 15,
  digComplete: 20,
  shootingStar: 20,
  minigameWin: 25,
  museumDonate: 25,
  parkDate: 35,
  vipOrderBonus: 35,
  // Bonos diarios (excluidos del tope de actividades; máx. 250 XP/día en conjunto)
  dailyStreak: 60,
  dailyMissionClaim: 45,
  dailyAllBonus: 55
};

// Tope diario por tipo de acción repetible para evitar farmear un solo botón
export const BATTLE_PASS_ACTION_DAILY_CAPS = {
  pet: 15,
  roomInteract: 9,
  museumTour: 12,
  nap: 10,
  photoCapture: 20,
  feed: 24,
  play: 24,
  gardenCare: 60
};

export function isBattlePassSeasonActive(now = new Date()) {
  const t = now instanceof Date ? now.getTime() : Number(now);
  const endMs = new Date(BATTLE_PASS_SEASON.endDate).getTime();
  return Number.isFinite(t) && t <= endMs;
}

export function getBattlePassTimeRemainingText(now = new Date()) {
  const t = now instanceof Date ? now.getTime() : Number(now);
  const endMs = new Date(BATTLE_PASS_SEASON.endDate).getTime();
  const diff = endMs - t;
  if (!Number.isFinite(diff) || diff <= 0) {
    return 'Temporada finalizada (31 de enero)';
  }
  const totalHours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  if (days >= 1) {
    return `${days}d ${hours}h restantes • Hasta el 31 de enero`;
  }
  const mins = Math.max(1, Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)));
  return `${hours}h ${mins}m restantes • Hasta el 31 de enero`;
}

export function getBattlePassLevelFromXp(xp = 0) {
  const safeXp = Math.max(0, Math.floor(Number(xp) || 0));
  return Math.min(BATTLE_PASS_SEASON.maxLevel, Math.floor(safeXp / BATTLE_PASS_SEASON.xpPerLevel) + 1);
}

export function getBattlePassLevelProgress(xp = 0) {
  const safeXp = Math.max(0, Math.floor(Number(xp) || 0));
  const level = getBattlePassLevelFromXp(safeXp);
  const isMax = level >= BATTLE_PASS_SEASON.maxLevel;
  const xpNeeded = BATTLE_PASS_SEASON.xpPerLevel;
  const xpInLevel = isMax ? xpNeeded : (safeXp % xpNeeded);
  const pct = isMax ? 100 : Math.min(100, Math.round((xpInLevel / xpNeeded) * 100));
  return { level, xpInLevel, xpNeeded, pct, isMax };
}

// Recompensas destacadas fijas por nivel
const HIGHLIGHT_REWARDS = {
  5:  { type: 'furniture', id: 'xmas_wreath_stand', amount: 1, icon: '🎄', name: 'Corona Navideña con Pedestal', desc: 'Mueble 3D exclusivo del Pase Navideño: elegante pedestal con corona festiva y lazo rojo (+0,25 🍮/s).', highlight: true },
  10: { type: 'diamond', amount: 1, icon: '💎', name: '1 Diamante Brillante', desc: 'Recompensa especial de temporada: +1 💎 para muebles, mejoras o cosechas al instante.', highlight: true },
  12: { type: 'cloth', id: 'head_xmas_elf', amount: 1, icon: '🧝', name: 'Gorro de Elfo Navideño', desc: 'Atuendo festivo exclusivo: gorrito verde de elfo con ribete rojo y cascabel dorado.', highlight: true },
  15: { type: 'music', id: 'music_xmas_bells', amount: 1, icon: '🔔', name: 'Campanillas de Caramelo', desc: 'Nueva canción navideña alegre y chispeante desbloqueada para la Gramola SMORS.', highlight: true },
  20: { type: 'furniture', id: 'xmas_present_pile', amount: 1, icon: '🎁', name: 'Montaña de Regalos Navideños', desc: 'Mueble 3D exclusivo: pila de regalos envueltos con lazos dorados y bastón de caramelo (+0,28 🍮/s).', highlight: true },
  25: { type: 'diamond', amount: 2, icon: '💎', name: '2 Diamantes Brillantes', desc: 'Premio especial de cuarto de temporada: +2 💎.', highlight: true },
  28: { type: 'cloth', id: 'top_xmas_elf', amount: 1, icon: '🧝', name: 'Túnica de Elfo de Taller', desc: 'Atuendo festivo exclusivo: abrigo verde de elfo con cuello picudo rojo y cinturón dorado.', highlight: true },
  32: { type: 'cloth', id: 'shoes_xmas_elf', amount: 1, icon: '🥾', name: 'Botitas de Elfo con Cascabel', desc: 'Calzado festivo exclusivo: botitas verdes puntiagudas con cascabel dorado.', highlight: true },
  35: { type: 'furniture', id: 'xmas_gingerbread_house', amount: 1, icon: '🏠', name: 'Casita de Jengibre Gigante', desc: 'Mueble 3D exclusivo para tu Cocina o Salón: casita de galleta con glaseado y caramelos (+0,32 🍮/s).', highlight: true },
  40: { type: 'diamond', amount: 2, icon: '💎', name: '2 Diamantes Brillantes', desc: 'Premio de mitad de camino: +2 💎 para tu cafetería.', highlight: true },
  42: { type: 'cloth', id: 'head_xmas_reindeer', amount: 1, icon: '🦌', name: 'Diadema de Reno con Nariz Roja', desc: 'Atuendo festivo exclusivo: cuernos de reno, orejitas suaves y adorno de nariz roja brillante.', highlight: true },
  46: { type: 'cloth', id: 'top_xmas_reindeer', amount: 1, icon: '🧶', name: 'Jersey Invernal de Reno', desc: 'Atuendo festivo exclusivo: cálido jersey de punto con motivos navideños y pompón rojo.', highlight: true },
  50: { type: 'vip_unlock', id: 'piplup', amount: 1, icon: '🐧', name: '¡Cliente VIP Piplup!', desc: 'Desbloquea la visita de Piplup en el Comedor (misma prob. que otros VIPs). ¡Solo pide recetas navideñas y tiene sus 4 premios de amistad!', highlight: true },
  55: { type: 'furniture', id: 'xmas_snowman_lamp', amount: 1, icon: '⛄', name: 'Muñeco de Nieve Luminoso', desc: 'Mueble 3D exclusivo: adorable muñeco de nieve con bufanda roja y farol cálido (+0,35 🍮/s).', highlight: true },
  60: { type: 'diamond', amount: 2, icon: '💎', name: '2 Diamantes Brillantes', desc: 'Recompensa invernal brillante: +2 💎.', highlight: true },
  65: { type: 'music', id: 'music_xmas_snowfall', amount: 1, icon: '❄️', name: 'Vals de Nieve en la Chimenea', desc: 'Nueva canción navideña suave y acogedora desbloqueada para la Gramola SMORS.', highlight: true },
  70: { type: 'furniture', id: 'xmas_fireplace', amount: 1, icon: '🔥', name: 'Chimenea Navideña con Calcetines', desc: 'Mueble 3D exclusivo: chimenea de ladrillo con fuego cálido, guirnalda y calcetines (+0,40 🍮/s).', highlight: true },
  75: { type: 'diamond', amount: 3, icon: '💎', name: '3 Diamantes Brillantes', desc: 'Gran premio navideño: +3 💎 para expandir tu cafetería.', highlight: true },
  78: { type: 'cloth', id: 'head_xmas_santa', amount: 1, icon: '🎅', name: 'Gorro de Papá Noel', desc: 'Atuendo festivo exclusivo: el clásico gorro rojo de terciopelo con borde blanco y pompón.', highlight: true },
  82: { type: 'cloth', id: 'top_xmas_santa', amount: 1, icon: '🧥', name: 'Abrigo de Papá Noel', desc: 'Atuendo festivo exclusivo: chaqueta roja acolchada con ribete blanco y cinturón negro con hebilla dorada.', highlight: true },
  85: { type: 'furniture', id: 'xmas_tree_grand', amount: 1, icon: '🌟', name: 'Gran Árbol de Navidad SMORS', desc: 'Mueble 3D supremo: abeto gigante decorado con bolas, luces doradas y estrella brillante (+0,45 🍮/s).', highlight: true },
  88: { type: 'cloth', id: 'shoes_xmas_santa', amount: 1, icon: '👢', name: 'Botas Invernales de Santa', desc: 'Calzado festivo exclusivo: botas rojas y negras con ribete de nieve mullida.', highlight: true },
  90: { type: 'diamond', amount: 3, icon: '💎', name: '3 Diamantes Brillantes', desc: 'Premio de la recta final: +3 💎.', highlight: true },
  98: { type: 'diamond', amount: 5, icon: '💎', name: '5 Diamantes Brillantes', desc: 'Gran tesoro previo a la meta final: +5 💎.', highlight: true },
  100: { type: 'vip_unlock', id: 'hollow_knight', amount: 1, icon: '⚔️', name: '¡Cliente VIP El Caballerito!', desc: 'Desbloquea la visita de El Caballerito (Hollow Knight) en el Comedor. ¡Solo pide recetas navideñas y tiene sus 4 premios de amistad!', highlight: true }
};

const SEED_LEVELS = new Set([1, 8, 18, 30, 48, 68, 86, 95]);
const GOLDEN_LEVELS = new Set([3, 7, 13, 17, 22, 27, 33, 38, 44, 52, 57, 62, 67, 72, 77, 83, 89, 93, 97]);
const GACHA_LEVELS = new Set([9, 19, 29, 39, 49, 59, 69, 79, 92, 99]);
const PARK_LEVELS = new Set([6, 14, 24, 34, 45, 54, 64, 74, 84, 94]);

function buildFillerReward(level) {
  if (SEED_LEVELS.has(level)) {
    return {
      level,
      type: 'seed',
      id: 'crop_candycane',
      amount: 2,
      icon: '🍬',
      name: '2 Semillas de Menta de Caramelo',
      desc: 'Semillas navideñas de temporada (solo plantables hasta el 31 de enero).'
    };
  }
  if (GOLDEN_LEVELS.has(level)) {
    const amount = level >= 70 ? 3 : (level >= 30 ? 2 : 1);
    return {
      level,
      type: 'golden',
      amount,
      icon: '🌟',
      name: `${amount} Estrella${amount > 1 ? 's' : ''} Dorada${amount > 1 ? 's' : ''}`,
      desc: `Consigue +${amount} 🌟 para objetos y recetas exclusivas.`
    };
  }
  if (GACHA_LEVELS.has(level)) {
    const amount = level >= 60 ? 2 : 1;
    return {
      level,
      type: 'gachaTicket',
      amount,
      icon: '🎟️',
      name: `${amount} Ticket${amount > 1 ? 's' : ''} Gachapon`,
      desc: `Tirada${amount > 1 ? 's' : ''} gratis en la máquina Gachapon del Centro Lúdico.`
    };
  }
  if (PARK_LEVELS.has(level)) {
    const amount = level >= 50 ? 3 : 2;
    return {
      level,
      type: 'parkTicket',
      amount,
      icon: '🎡',
      name: `${amount} Tickets del Parque`,
      desc: `Canjéalos en el Parque de Atracciones para premios y feria.`
    };
  }
  // Pudines equilibrados según Economía Cozy V2 (500 -> 6.000)
  const step = Math.round((500 + (level / 100) * 5500) / 100) * 100;
  return {
    level,
    type: 'puddings',
    amount: step,
    icon: '🍮',
    name: `${step.toLocaleString('es-ES')} Pudines`,
    desc: `Bolsa navideña de +${step.toLocaleString('es-ES')} 🍮 para tu cafetería.`
  };
}

export const BATTLE_PASS_REWARDS = Array.from({ length: BATTLE_PASS_SEASON.maxLevel }, (_, idx) => {
  const level = idx + 1;
  if (HIGHLIGHT_REWARDS[level]) {
    return { level, ...HIGHLIGHT_REWARDS[level] };
  }
  return buildFillerReward(level);
});

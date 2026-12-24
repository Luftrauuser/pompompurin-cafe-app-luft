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

export const BATTLE_PASS_REWARD_REV = 2;

export function getBattlePassRewardKey(reward) {
  if (!reward || typeof reward !== 'object') return '';
  return `${reward.type || ''}:${reward.id || ''}:${Number(reward.amount) || 1}`;
}

// 100 recompensas únicas del Pase Navideño (v82):
// - 18 diamantes exactos (1 💎 cada 5 niveles excepto 50 y 100)
// - 2 clientes VIP exclusivos (Nv.50 Piplup, Nv.100 El Caballerito)
// - 3 packs de semillas de Menta de Caramelo (Nv.1, 21, 49)
// - 24 muebles 3D, 27 prendas por piezas, 4 papeles, 3 suelos, 3 ventanas,
//   3 skins, 4 canciones, 3 fondos de foto, 3 marcos de foto, 3 títulos.
const REWARD_MAP = {
  1:   { type: 'seed', id: 'crop_candycane', amount: 3, icon: '🍬', name: '3 Semillas de Menta de Caramelo', desc: 'Semillas navideñas de temporada (también comprables en el Huerto con 🌟).' },
  2:   { type: 'furniture', id: 'xmas_wreath_stand', amount: 1, icon: '🎄', name: 'Corona Navideña con Pedestal', desc: 'Mueble 3D exclusivo: pedestal festivo con corona y lazo rojo (+0,25 🍮/s).', highlight: true },
  3:   { type: 'cloth', id: 'head_xmas_elf', amount: 1, icon: '🧝', name: 'Gorro de Elfo Navideño', desc: 'Pieza 1/3 del conjunto Elfo: gorrito verde con cascabel dorado.' },
  4:   { type: 'cloth', id: 'top_xmas_elf', amount: 1, icon: '🧝', name: 'Túnica de Elfo de Taller', desc: 'Pieza 2/3 del conjunto Elfo: abrigo verde con cinturón dorado.' },
  5:   { type: 'diamond', amount: 1, icon: '💎', name: '1 Diamante Brillante', desc: 'Premio de hito (+1 💎 para objetos exclusivos y mejoras).', highlight: true },
  6:   { type: 'cloth', id: 'shoes_xmas_elf', amount: 1, icon: '🥾', name: 'Botitas de Elfo con Cascabel', desc: 'Pieza 3/3 del conjunto Elfo: botitas verdes puntiagudas.' },
  7:   { type: 'furniture', id: 'xmas_candycane_lamp', amount: 1, icon: '🍬', name: 'Farola de Bastón de Caramelo', desc: 'Mueble 3D exclusivo: farola rayada con luz cálida (+0,24 🍮/s).' },
  8:   { type: 'cloth', id: 'head_xmas_reindeer', amount: 1, icon: '🦌', name: 'Diadema de Reno', desc: 'Pieza 1/3 del conjunto Reno: cuernos, orejitas y nariz roja brillante.' },
  9:   { type: 'cloth', id: 'top_xmas_reindeer', amount: 1, icon: '🧶', name: 'Jersey Invernal de Reno', desc: 'Pieza 2/3 del conjunto Reno: jersey de punto con motivos navideños.' },
  10:  { type: 'diamond', amount: 1, icon: '💎', name: '1 Diamante Brillante', desc: 'Premio de hito (+1 💎 para tu cafetería).', highlight: true },

  11:  { type: 'cloth', id: 'shoes_xmas_reindeer', amount: 1, icon: '🦌', name: 'Botitas de Reno', desc: 'Pieza 3/3 del conjunto Reno: botitas mullidas marrones con nieve.' },
  12:  { type: 'furniture', id: 'xmas_present_pile', amount: 1, icon: '🎁', name: 'Montaña de Regalos Navideños', desc: 'Mueble 3D exclusivo: pila de regalos con lazos dorados (+0,28 🍮/s).', highlight: true },
  13:  { type: 'cloth', id: 'head_xmas_santa', amount: 1, icon: '🎅', name: 'Gorro de Papá Noel', desc: 'Pieza 1/3 del conjunto Papá Noel: gorro rojo de terciopelo con pompón.' },
  14:  { type: 'cloth', id: 'top_xmas_santa', amount: 1, icon: '🧥', name: 'Abrigo de Papá Noel', desc: 'Pieza 2/3 del conjunto Papá Noel: chaqueta roja acolchada con hebilla.' },
  15:  { type: 'diamond', amount: 1, icon: '💎', name: '1 Diamante Brillante', desc: 'Premio de hito (+1 💎 para tu cafetería).', highlight: true },
  16:  { type: 'cloth', id: 'shoes_xmas_santa', amount: 1, icon: '👢', name: 'Botas Invernales de Santa', desc: 'Pieza 3/3 del conjunto Papá Noel: botas con ribete de nieve.' },
  17:  { type: 'furniture', id: 'xmas_cocoa_cart', amount: 1, icon: '☕', name: 'Carrito de Chocolate Caliente', desc: 'Mueble 3D exclusivo para tu Cocina: carrito con caldera y tazas (+0,28 🍮/s).' },
  18:  { type: 'wallpaper', id: 'wall_xmas_cabin', amount: 1, icon: '🪵', name: 'Papel Cabaña Navideña', desc: 'Papel de pared exclusivo: madera cálida con guirnaldas festivas.', highlight: true },
  19:  { type: 'photoBg', id: 'bg_xmas_snow', amount: 1, icon: '❄️', name: 'Fondo Foto: Bosque Nevado', desc: 'Nuevo fondo para el Estudio de Fotos Kawaii.' },
  20:  { type: 'diamond', amount: 1, icon: '💎', name: '1 Diamante Brillante', desc: 'Premio de hito (+1 💎 para tu cafetería).', highlight: true },

  21:  { type: 'seed', id: 'crop_candycane', amount: 3, icon: '🍬', name: '3 Semillas de Menta de Caramelo', desc: 'Pack extra de semillas navideñas para recetas de temporada.' },
  22:  { type: 'furniture', id: 'xmas_nutcracker', amount: 1, icon: '💂', name: 'Figura de Cascanueces Real', desc: 'Mueble 3D exclusivo: soldadito pintado en rojo y oro (+0,30 🍮/s).' },
  23:  { type: 'cloth', id: 'head_xmas_snowman', amount: 1, icon: '⛄', name: 'Sombrero de Muñeco de Nieve', desc: 'Pieza 1/3 del conjunto Muñeco de Nieve: chistera con cinta roja.' },
  24:  { type: 'cloth', id: 'top_xmas_snowman', amount: 1, icon: '🧣', name: 'Bufanda de Muñeco de Nieve', desc: 'Pieza 2/3 del conjunto Muñeco de Nieve: jersey nevado con bufanda.' },
  25:  { type: 'diamond', amount: 1, icon: '💎', name: '1 Diamante Brillante', desc: 'Premio de hito (+1 💎 para tu cafetería).', highlight: true },
  26:  { type: 'cloth', id: 'shoes_xmas_snowman', amount: 1, icon: '🥾', name: 'Zapatos de Nieve', desc: 'Pieza 3/3 del conjunto Muñeco de Nieve: calzado azul glacial.' },
  27:  { type: 'furniture', id: 'xmas_snowglobe', amount: 1, icon: '🔮', name: 'Bola de Nieve Gigante', desc: 'Mueble 3D exclusivo: cúpula de cristal con pino nevado (+0,30 🍮/s).' },
  28:  { type: 'floor', id: 'floor_xmas_snowwood', amount: 1, icon: '❄️', name: 'Suelo Madera Escarchada', desc: 'Suelo 3D exclusivo: tarima invernal con suave brillo de escarcha.', highlight: true },
  29:  { type: 'skin', id: 'skin_xmas_gingerbread', amount: 1, icon: '🍪', name: 'Skin Galleta de Jengibre', desc: 'Aspecto exclusivo para tu mascota en tono galleta cálida con glaseado.', highlight: true },
  30:  { type: 'diamond', amount: 1, icon: '💎', name: '1 Diamante Brillante', desc: 'Premio de hito (+1 💎 para tu cafetería).', highlight: true },

  31:  { type: 'music', id: 'music_xmas_bells', amount: 1, icon: '🔔', name: 'Campanillas de Caramelo', desc: 'Canción navideña alegre y chispeante para la Gramola SMORS.', highlight: true },
  32:  { type: 'furniture', id: 'xmas_sleigh_bed', amount: 1, icon: '🛷', name: 'Cama Trineo de Santa', desc: 'Mueble 3D exclusivo: cama en forma de trineo rojo (+0,36 🍮/s).', highlight: true },
  33:  { type: 'window', id: 'win_xmas_snowfall', amount: 1, icon: '🌨️', name: 'Ventana Nevada de Invierno', desc: 'Vista exterior exclusiva con copos de nieve cayendo en calma.', highlight: true },
  34:  { type: 'photoFrame', id: 'frame_xmas_candycane', amount: 1, icon: '🍬', name: 'Marco Foto: Bastón Caramelo', desc: 'Nuevo marco festivo a rayas para el Estudio de Fotos.' },
  35:  { type: 'diamond', amount: 1, icon: '💎', name: '1 Diamante Brillante', desc: 'Premio de hito (+1 💎 para tu cafetería).', highlight: true },
  36:  { type: 'cloth', id: 'head_xmas_nutcracker', amount: 1, icon: '💂', name: 'Gorro de Cascanueces', desc: 'Pieza 1/3 del conjunto Cascanueces: morrión real con visera dorada.' },
  37:  { type: 'furniture', id: 'xmas_gingerbread_house', amount: 1, icon: '🏠', name: 'Casita de Jengibre Gigante', desc: 'Mueble 3D exclusivo: casita de galleta con glaseado (+0,32 🍮/s).', highlight: true },
  38:  { type: 'cloth', id: 'top_xmas_nutcracker', amount: 1, icon: '🎖️', name: 'Casaca de Cascanueces', desc: 'Pieza 2/3 del conjunto Cascanueces: uniforme rojo con alamares dorados.' },
  39:  { type: 'cloth', id: 'shoes_xmas_nutcracker', amount: 1, icon: '👢', name: 'Botas de Cascanueces', desc: 'Pieza 3/3 del conjunto Cascanueces: botas de gala azul marino y oro.' },
  40:  { type: 'diamond', amount: 1, icon: '💎', name: '1 Diamante Brillante', desc: 'Premio de hito (+1 💎 para tu cafetería).', highlight: true },

  41:  { type: 'furniture', id: 'xmas_cookie_table', amount: 1, icon: '🍪', name: 'Mesa de Galletas Navideñas', desc: 'Mueble 3D exclusivo: mesa festiva con galletas y leche (+0,30 🍮/s).' },
  42:  { type: 'title', id: 'title_xmas_elf', amount: 1, icon: '🧝', name: 'Título: Ayudante de Santa', desc: 'Nuevo título exclusivo para tu perfil de cafetería.', highlight: true },
  43:  { type: 'wallpaper', id: 'wall_xmas_snow', amount: 1, icon: '🌨️', name: 'Papel Bosque Nevado', desc: 'Papel de pared exclusivo: cielo invernal pastel con copos.' },
  44:  { type: 'furniture', id: 'xmas_train_set', amount: 1, icon: '🚂', name: 'Tren de Juguete Polar', desc: 'Mueble 3D exclusivo: locomotora roja sobre vías nevadas (+0,32 🍮/s).' },
  45:  { type: 'diamond', amount: 1, icon: '💎', name: '1 Diamante Brillante', desc: 'Premio de hito (+1 💎 para tu cafetería).', highlight: true },
  46:  { type: 'music', id: 'music_xmas_snowfall', amount: 1, icon: '❄️', name: 'Vals de Nieve en la Chimenea', desc: 'Canción navideña suave y acogedora para la Gramola SMORS.', highlight: true },
  47:  { type: 'furniture', id: 'xmas_northpole_mailbox', amount: 1, icon: '📮', name: 'Buzón del Polo Norte', desc: 'Mueble 3D exclusivo para tu Jardín: buzón nevado (+0,28 🍮/s).' },
  48:  { type: 'skin', id: 'skin_xmas_snowflake', amount: 1, icon: '❄️', name: 'Skin Copo de Nieve', desc: 'Aspecto glacial exclusivo en tonos hielo con boina azul ártico.', highlight: true },
  49:  { type: 'seed', id: 'crop_candycane', amount: 3, icon: '🍬', name: '3 Semillas de Menta de Caramelo', desc: 'Pack previo al cliente VIP Piplup para cocinar recetas navideñas.' },
  50:  { type: 'vip_unlock', id: 'piplup', amount: 1, icon: '🐧', name: '¡Cliente VIP Piplup!', desc: 'Desbloquea la visita de Piplup en el Comedor. ¡Solo pide recetas navideñas y tiene sus 4 premios de amistad!', highlight: true },

  51:  { type: 'cloth', id: 'head_xmas_ice', amount: 1, icon: '🧊', name: 'Tiara de Hada de Hielo', desc: 'Pieza 1/3 del conjunto Hada de Hielo: corona cristalina azul hielo.' },
  52:  { type: 'furniture', id: 'xmas_star_rug', amount: 1, icon: '⭐', name: 'Alfombra Estrella Invernal', desc: 'Mueble 3D exclusivo: alfombra roja con estrella dorada (+0,25 🍮/s).' },
  53:  { type: 'cloth', id: 'top_xmas_ice', amount: 1, icon: '💎', name: 'Capa de Hada de Hielo', desc: 'Pieza 2/3 del conjunto Hada de Hielo: capa celestial escarchada.' },
  54:  { type: 'photoBg', id: 'bg_xmas_hearth', amount: 1, icon: '🔥', name: 'Fondo Foto: Chimenea Cálida', desc: 'Nuevo fondo acogedor para el Estudio de Fotos Kawaii.' },
  55:  { type: 'diamond', amount: 1, icon: '💎', name: '1 Diamante Brillante', desc: 'Premio de hito (+1 💎 para tu cafetería).', highlight: true },
  56:  { type: 'furniture', id: 'xmas_snowman_lamp', amount: 1, icon: '⛄', name: 'Muñeco de Nieve Luminoso', desc: 'Mueble 3D exclusivo: muñeco de nieve con farol cálido (+0,35 🍮/s).', highlight: true },
  57:  { type: 'cloth', id: 'shoes_xmas_ice', amount: 1, icon: '🥿', name: 'Zapatos de Cristal Helado', desc: 'Pieza 3/3 del conjunto Hada de Hielo: calzado translúcido celeste.' },
  58:  { type: 'floor', id: 'floor_xmas_carpet', amount: 1, icon: '🎄', name: 'Alfombra Roja Navideña', desc: 'Suelo 3D exclusivo: moqueta festiva burdeos con ribete dorado.', highlight: true },
  59:  { type: 'furniture', id: 'xmas_velvet_armchair', amount: 1, icon: '🛋️', name: 'Sillón de Terciopelo Navideño', desc: 'Mueble 3D exclusivo: sillón mullido burdeos con cojín (+0,32 🍮/s).' },
  60:  { type: 'diamond', amount: 1, icon: '💎', name: '1 Diamante Brillante', desc: 'Premio de hito (+1 💎 para tu cafetería).', highlight: true },

  61:  { type: 'cloth', id: 'head_xmas_ginger', amount: 1, icon: '🍪', name: 'Boina de Galleta Glaseada', desc: 'Pieza 1/3 del conjunto Galleta de Jengibre: gorro con glaseado blanco.' },
  62:  { type: 'furniture', id: 'xmas_cuckoo_clock', amount: 1, icon: '🕰️', name: 'Reloj Cuco de Cabaña', desc: 'Mueble 3D exclusivo: reloj alpino con tejado nevado (+0,30 🍮/s).' },
  63:  { type: 'cloth', id: 'top_xmas_ginger', amount: 1, icon: '🍪', name: 'Traje de Galleta de Jengibre', desc: 'Pieza 2/3 del conjunto Galleta de Jengibre: traje con botones de caramelo.' },
  64:  { type: 'photoFrame', id: 'frame_xmas_snowflakes', amount: 1, icon: '❄️', name: 'Marco Foto: Copos de Nieve', desc: 'Nuevo marco invernal azul escarcha para el Estudio de Fotos.' },
  65:  { type: 'diamond', amount: 1, icon: '💎', name: '1 Diamante Brillante', desc: 'Premio de hito (+1 💎 para tu cafetería).', highlight: true },
  66:  { type: 'furniture', id: 'xmas_ice_bench', amount: 1, icon: '🧊', name: 'Banco de Cristal de Hielo', desc: 'Mueble 3D exclusivo: banco translúcido glacial (+0,34 🍮/s).' },
  67:  { type: 'cloth', id: 'shoes_xmas_ginger', amount: 1, icon: '👞', name: 'Zapatitos de Caramelo', desc: 'Pieza 3/3 del conjunto Galleta de Jengibre: calzado color canela y nata.' },
  68:  { type: 'wallpaper', id: 'wall_xmas_candycane', amount: 1, icon: '🍬', name: 'Papel Bastones de Caramelo', desc: 'Papel de pared exclusivo a rayas dulces rojas y crema.' },
  69:  { type: 'furniture', id: 'xmas_fireplace', amount: 1, icon: '🔥', name: 'Chimenea Navideña con Calcetines', desc: 'Mueble 3D exclusivo: chimenea con fuego y calcetines (+0,40 🍮/s).', highlight: true },
  70:  { type: 'diamond', amount: 1, icon: '💎', name: '1 Diamante Brillante', desc: 'Premio de hito (+1 💎 para tu cafetería).', highlight: true },

  71:  { type: 'window', id: 'win_xmas_aurora', amount: 1, icon: '🌌', name: 'Ventana Aurora Invernal', desc: 'Vista exterior exclusiva con aurora boreal sobre pinos nevados.', highlight: true },
  72:  { type: 'furniture', id: 'xmas_mistletoe_arch', amount: 1, icon: '🌿', name: 'Arco de Muérdago y Luces', desc: 'Mueble 3D exclusivo para tu Jardín: arco de pino iluminado (+0,38 🍮/s).' },
  73:  { type: 'cloth', id: 'head_xmas_angel', amount: 1, icon: '👼', name: 'Aureola de Estrella Navideña', desc: 'Pieza 1/3 del conjunto Ángel de Navidad: halo dorado brillante.' },
  74:  { type: 'cloth', id: 'top_xmas_angel', amount: 1, icon: '🕊️', name: 'Túnica de Ángel de Invierno', desc: 'Pieza 2/3 del conjunto Ángel de Navidad: túnica blanca con bordes de oro.' },
  75:  { type: 'diamond', amount: 1, icon: '💎', name: '1 Diamante Brillante', desc: 'Premio de hito (+1 💎 para tu cafetería).', highlight: true },
  76:  { type: 'furniture', id: 'xmas_reindeer_statue', amount: 1, icon: '🦌', name: 'Escultura de Reno Dorado', desc: 'Mueble 3D exclusivo: elegante reno dorado sobre nieve (+0,40 🍮/s).' },
  77:  { type: 'cloth', id: 'shoes_xmas_angel', amount: 1, icon: '✨', name: 'Botines Dorados Celestiales', desc: 'Pieza 3/3 del conjunto Ángel de Navidad: botines blancos y oro.' },
  78:  { type: 'music', id: 'music_xmas_carol', amount: 1, icon: '🎶', name: 'Villancico de las Estrellas', desc: 'Nueva canción navideña coral y mágica para la Gramola SMORS.', highlight: true },
  79:  { type: 'furniture', id: 'xmas_story_bookshelf', amount: 1, icon: '📚', name: 'Estantería de Cuentos de Invierno', desc: 'Mueble 3D exclusivo: librero decorado con guirnaldas (+0,36 🍮/s).' },
  80:  { type: 'diamond', amount: 1, icon: '💎', name: '1 Diamante Brillante', desc: 'Premio de hito (+1 💎 para tu cafetería).', highlight: true },

  81:  { type: 'photoBg', id: 'bg_xmas_pine', amount: 1, icon: '🌲', name: 'Fondo Foto: Noche de Pinos', desc: 'Nuevo fondo nocturno invernal para el Estudio de Fotos.' },
  82:  { type: 'title', id: 'title_xmas_winter', amount: 1, icon: '❄️', name: 'Título: Espíritu Invernal', desc: 'Nuevo título exclusivo de temporada para tu perfil.', highlight: true },
  83:  { type: 'furniture', id: 'xmas_white_piano', amount: 1, icon: '🎹', name: 'Piano de Cola Nevada', desc: 'Mueble 3D exclusivo: piano blanco reluciente con lazo rojo (+0,42 🍮/s).', highlight: true },
  84:  { type: 'floor', id: 'floor_xmas_ice', amount: 1, icon: '🧊', name: 'Suelo Pista de Hielo', desc: 'Suelo 3D exclusivo: baldosas heladas azul celeste brillantes.', highlight: true },
  85:  { type: 'diamond', amount: 1, icon: '💎', name: '1 Diamante Brillante', desc: 'Premio de hito (+1 💎 para tu cafetería).', highlight: true },
  86:  { type: 'furniture', id: 'xmas_tree_grand', amount: 1, icon: '🌟', name: 'Gran Árbol de Navidad SMORS', desc: 'Mueble 3D supremo: abeto gigante decorado con estrella (+0,45 🍮/s).', highlight: true },
  87:  { type: 'wallpaper', id: 'wall_xmas_workshop', amount: 1, icon: '🧸', name: 'Papel Taller de Santa', desc: 'Papel de pared exclusivo: taller festivo rojo y verde pino.', highlight: true },
  88:  { type: 'cloth', id: 'head_xmas_pajama', amount: 1, icon: '🌙', name: 'Gorro de Pijama Polar', desc: 'Pieza 1/3 del conjunto Pijama Polar: gorro de dormir a rayas rojas.' },
  89:  { type: 'furniture', id: 'xmas_hot_tub_winter', amount: 1, icon: '♨️', name: 'Termal Invernal de Madera', desc: 'Mueble 3D exclusivo: bañera de cedro con vapor y nieve (+0,44 🍮/s).', highlight: true },
  90:  { type: 'diamond', amount: 1, icon: '💎', name: '1 Diamante Brillante', desc: 'Premio de hito (+1 💎 para tu cafetería).', highlight: true },

  91:  { type: 'cloth', id: 'top_xmas_pajama', amount: 1, icon: '🛌', name: 'Pijama Polar Navideño', desc: 'Pieza 2/3 del conjunto Pijama Polar: conjuntito suave de franela roja.' },
  92:  { type: 'cloth', id: 'shoes_xmas_pajama', amount: 1, icon: '🧦', name: 'Calcetines Mullidos Polares', desc: 'Pieza 3/3 del conjunto Pijama Polar: pantuflas invernales.' },
  93:  { type: 'furniture', id: 'xmas_carousel_mini', amount: 1, icon: '🎠', name: 'Tiovivo Musical de Navidad', desc: 'Mueble 3D legendario: tiovivo dorado con carpa roja (+0,48 🍮/s).', highlight: true },
  94:  { type: 'photoFrame', id: 'frame_xmas_golden_star', amount: 1, icon: '🌟', name: 'Marco Foto: Estrella Dorada', desc: 'Marco de gala navideño para el Estudio de Fotos Kawaii.' },
  95:  { type: 'diamond', amount: 1, icon: '💎', name: '1 Diamante Brillante', desc: 'Último diamante del Pase Navideño (+1 💎).', highlight: true },
  96:  { type: 'window', id: 'win_xmas_lanterns', amount: 1, icon: '🏮', name: 'Ventana Farolillos de Nieve', desc: 'Vista exterior exclusiva con farolillos cálidos flotando sobre nieve.', highlight: true },
  97:  { type: 'music', id: 'music_xmas_nutcracker', amount: 1, icon: '🥁', name: 'Suite del Cascanueces SMORS', desc: 'Canción navideña clásica adaptada para la Gramola SMORS.', highlight: true },
  98:  { type: 'skin', id: 'skin_xmas_candycane', amount: 1, icon: '🍬', name: 'Skin Bastón de Caramelo', desc: 'Aspecto exclusivo de temporada en crema menta con boina roja brillante.', highlight: true },
  99:  { type: 'title', id: 'title_xmas_legend', amount: 1, icon: '👑', name: 'Título: Leyenda de Navidad', desc: 'El título más exclusivo del Pase Navideño SMORS 2026.', highlight: true },
  100: { type: 'vip_unlock', id: 'hollow_knight', amount: 1, icon: '⚔️', name: '¡Cliente VIP El Caballerito!', desc: 'Desbloquea la visita de El Caballerito (Hollow Knight) en el Comedor. ¡Solo pide recetas navideñas y tiene sus 4 premios de amistad!', highlight: true }
};

export const BATTLE_PASS_REWARDS = Array.from({ length: BATTLE_PASS_SEASON.maxLevel }, (_, idx) => {
  const level = idx + 1;
  return { level, ...REWARD_MAP[level] };
});

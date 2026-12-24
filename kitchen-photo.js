// =========================================================================
// SMORS CAFE — SISTEMA DE COCINA (RECETAS 3D) Y MODO FOTO / ESTUDIO KAWAII
// =========================================================================

export const RECIPES_CATALOG = [
  {
    id: 'recipe_flan',
    name: 'Flan Clásico de Caramelo',
    icon: '🍮',
    desc: 'La receta tradicional de la casa: suave, dulce y con caramelo brillante. +12% 🍮/s durante 35s al cocinarlo.',
    unlockCost: 0,
    unlockCurrency: 'puddings',
    cookCost: 0,
    difficulty: 1,
    tummy: 14,
    mood: 6,
    energy: 2,
    buffMult: 0.12,
    buffDuration: 35,
    requiresKitchen: true,
    speech: '¡Mmm, el flan clásico recién hecho en la cocina nunca falla! 🍮💛'
  },
  {
    id: 'recipe_pancake',
    name: 'Pancakes de Fresa & Nata',
    icon: '🥞',
    desc: 'Torre de tortitas esponjosas con sirope y fresas frescas. +25% 🍮/s durante 60s.',
    unlockCost: 4500,
    unlockCurrency: 'puddings',
    cookCost: 250,
    difficulty: 1,
    tummy: 24,
    mood: 12,
    energy: 4,
    buffMult: 0.25,
    buffDuration: 60,
    requiresKitchen: true,
    speech: '¡Tortitas calentitas con fresas! ¡Qué delicia! 🥞🍓'
  },
  {
    id: 'recipe_macarons',
    name: 'Macarons Pastel',
    icon: '🧁',
    desc: 'Trío parisino de macarons crujientes de fresa, menta y lavanda con crema suave. +30% 🍮/s durante 70s.',
    unlockCost: 11000,
    unlockCurrency: 'puddings',
    cookCost: 500,
    difficulty: 2,
    tummy: 22,
    mood: 18,
    energy: 8,
    buffMult: 0.30,
    buffDuration: 70,
    requiresKitchen: true,
    speech: '¡Crujientes por fuera y cremositos por dentro! ¡Qué macarons tan finos! 🧁✨'
  },
  {
    id: 'recipe_matcha',
    name: 'Matcha Latte Cremoso',
    icon: '🍵',
    desc: 'Té matcha batido con espuma de leche en forma de osito. Recarga +24% Energía y +35% 🍮/s (75s).',
    unlockCost: 20000,
    unlockCurrency: 'puddings',
    cookCost: 800,
    difficulty: 2,
    tummy: 16,
    mood: 10,
    energy: 24,
    buffMult: 0.35,
    buffDuration: 75,
    requiresKitchen: true,
    speech: '¡Aaaah! ¡Este Matcha Latte me devuelve toda la energía! 🍵⚡'
  },
  {
    id: 'recipe_choco_strawberries',
    name: 'Fresas con Chocolate',
    icon: '🍓',
    desc: 'Fresas frescas bañadas en chocolate fundido y virutas dulces — las favoritas de la cochina. +45% 🍮/s durante 85s.',
    unlockCost: 28000,
    unlockCurrency: 'puddings',
    cookCost: 0,
    ingredientsReq: [{ cropId: 'crop_strawberry', qty: 1 }, { cropId: 'crop_cocoa', qty: 1 }],
    difficulty: 3,
    tummy: 30,
    mood: 28,
    energy: 10,
    buffMult: 0.45,
    buffDuration: 85,
    requiresKitchen: true,
    speech: '¡Fresas con chocolate! ¡Las favoritas de la cochina, qué ricas están! 🍓🍫💖'
  },
  {
    id: 'recipe_parfait',
    name: 'Parfait Real de Caramelo',
    icon: '🍨',
    desc: 'Copa alta con capas de pudin, helado, nata y galleta. +50% 🍮/s durante 90s.',
    unlockCost: 48000,
    unlockCurrency: 'puddings',
    cookCost: 1400,
    difficulty: 3,
    tummy: 36,
    mood: 22,
    energy: 12,
    buffMult: 0.50,
    buffDuration: 90,
    requiresKitchen: true,
    speech: '¡Un Parfait Real! ¡Tiene hasta mi galletita favorita! 🍨👑'
  },
  {
    id: 'recipe_rainbow_cake',
    name: 'Tarta Arcoíris SMORS',
    icon: '🎂',
    desc: 'Receta Exclusiva 🌟: bizcocho pastel de 5 capas con chispas mágicas. +75% 🍮/s durante 120s.',
    unlockCost: 10,
    unlockCurrency: 'golden',
    cookCost: 2200,
    difficulty: 4,
    tummy: 50,
    mood: 35,
    energy: 18,
    buffMult: 0.75,
    buffDuration: 120,
    requiresKitchen: true,
    speech: '¡Tarta Arcoíris! ¡Cada bocado sabe a nube y magia! 🎂🌈✨'
  },
  {
    id: 'recipe_haagen_oreo',
    name: 'Helado de Häagen-Dazs de Oreo',
    icon: '🍦',
    desc: 'Receta Exclusiva 🌟: tarrina cremosa de vainilla con trocitos crujientes de Oreo — para las mejores ocasiones. +85% 🍮/s durante 135s.',
    unlockCost: 15,
    unlockCurrency: 'golden',
    cookCost: 0,
    ingredientsReq: [{ cropId: 'crop_cocoa', qty: 2 }, { cropId: 'crop_starfruit', qty: 1 }],
    difficulty: 4,
    tummy: 56,
    mood: 42,
    energy: 25,
    buffMult: 0.85,
    buffDuration: 135,
    requiresKitchen: true,
    speech: '¡Helado de Häagen-Dazs de Oreo! ¡Esto sí que es para las mejores ocasiones! 🍦🍪👑'
  },
  {
    id: 'recipe_golden_souffle',
    name: 'Soufflé Dorado VIP',
    icon: '✨',
    desc: 'Receta Suprema 🌟: soufflé esponjoso con oro comestible. ¡DOBLA (+100%) tus ganancias durante 150s!',
    unlockCost: 22,
    unlockCurrency: 'golden',
    cookCost: 3500,
    difficulty: 5,
    tummy: 68,
    mood: 45,
    energy: 32,
    buffMult: 1.0,
    buffDuration: 150,
    requiresKitchen: true,
    speech: '¡Soufflé Dorado! ¡El manjar más lujoso de SMORS CAFE! ✨🍮👑'
  },
  // === RECETAS DEL HUERTO (Se desbloquean al cosechar su cultivo en el Jardín y se cocinan con esos ingredientes) ===
  {
    id: 'recipe_garden_strawberry_tart',
    name: 'Tarta de Fresas del Huerto',
    icon: '🍰',
    desc: 'Receta del Huerto 🌱: masa crujiente con fresas recién cosechadas. +40% 🍮/s durante 80s.',
    unlockCost: 0,
    unlockCurrency: 'garden',
    fromGarden: true,
    ingredientCropId: 'crop_strawberry',
    ingredientQty: 1,
    cookCost: 0,
    difficulty: 2,
    tummy: 32,
    mood: 24,
    energy: 10,
    buffMult: 0.40,
    buffDuration: 80,
    requiresKitchen: true,
    speech: '¡Qué dulces están las fresas recién cogidas de nuestro jardín! 🍰🍓'
  },
  {
    id: 'recipe_garden_matcha_mochi',
    name: 'Mochi de Matcha Fresco',
    icon: '🍡',
    desc: 'Receta del Huerto 🌱: mochis tiernos rellenos de crema de matcha natural. +55% 🍮/s (95s) y +28% Energía.',
    unlockCost: 0,
    unlockCurrency: 'garden',
    fromGarden: true,
    ingredientCropId: 'crop_matcha',
    ingredientQty: 1,
    cookCost: 0,
    difficulty: 3,
    tummy: 28,
    mood: 26,
    energy: 28,
    buffMult: 0.55,
    buffDuration: 95,
    requiresKitchen: true,
    speech: '¡Mochi blandito de matcha recién cosechado! ¡Me da muchísima energía! 🍡🍵'
  },
  {
    id: 'recipe_garden_creme_brulee',
    name: 'Crème Brûlée de Vainilla',
    icon: '🍮',
    desc: 'Receta del Huerto 🌱: crema suave de vainilla natural con costra de caramelo tostado. +65% 🍮/s durante 110s.',
    unlockCost: 0,
    unlockCurrency: 'garden',
    fromGarden: true,
    ingredientCropId: 'crop_vanilla',
    ingredientQty: 1,
    cookCost: 0,
    difficulty: 3,
    tummy: 42,
    mood: 30,
    energy: 15,
    buffMult: 0.65,
    buffDuration: 110,
    requiresKitchen: true,
    speech: '¡Crac! ¡Esa capita de caramelo tostado con vainilla del huerto es mágica! 🍮🌼'
  },
  {
    id: 'recipe_garden_choco_lava',
    name: 'Volcán de Chocolate Artesanal',
    icon: '🍫',
    desc: 'Receta del Huerto 🌱: bizcocho tibio con corazón fundido de cacao cultivado a mano. +85% 🍮/s durante 130s.',
    unlockCost: 0,
    unlockCurrency: 'garden',
    fromGarden: true,
    ingredientCropId: 'crop_cocoa',
    ingredientQty: 1,
    cookCost: 0,
    difficulty: 4,
    tummy: 54,
    mood: 40,
    energy: 22,
    buffMult: 0.85,
    buffDuration: 130,
    requiresKitchen: true,
    speech: '¡Chocolate fundido de nuestro propio cacao! ¡El paraíso existe! 🍫✨'
  },
  {
    id: 'recipe_garden_star_pudding',
    name: 'Pudin Celestial de Estrella',
    icon: '⭐',
    desc: 'Receta Suprema del Huerto 🌱🌟: flan luminoso con fruta estrella dorada. ¡+120% 🍮/s durante 165s y +50% Ánimo!',
    unlockCost: 0,
    unlockCurrency: 'garden',
    fromGarden: true,
    ingredientCropId: 'crop_starfruit',
    ingredientQty: 1,
    cookCost: 0,
    difficulty: 5,
    tummy: 72,
    mood: 50,
    energy: 36,
    buffMult: 1.20,
    buffDuration: 165,
    requiresKitchen: true,
    speech: '¡Un Pudin Celestial de Fruta Estrella! ¡Brilla como el cielo entero! ⭐🍮👑'
  },
  {
    id: 'recipe_fish_sushi',
    name: 'Sushi Caramelo de Purin',
    icon: '🍣',
    desc: 'Receta Marinera 🐟: nigiris frescos y makis preparados con filetes de tu pesca en Playa Caramelo. +42% 🍮/s durante 85s.',
    unlockCost: 14000,
    unlockCurrency: 'puddings',
    cookCost: 0,
    ingredientsReq: [{ cropId: 'fish_fillet', qty: 2 }],
    difficulty: 2,
    tummy: 34,
    mood: 24,
    energy: 14,
    buffMult: 0.42,
    buffDuration: 85,
    requiresKitchen: true,
    speech: '¡Sushi fresquito recién pescado en Playa Caramelo! ¡Itadakimasu! 🍣🐟✨'
  },
  {
    id: 'recipe_fish_chips',
    name: 'Fish & Chips del Muelle',
    icon: '🍤',
    desc: 'Receta Marinera 🐟: filetes dorados y crujientes con patatitas y salsa tártara dulce. +55% 🍮/s durante 95s.',
    unlockCost: 32000,
    unlockCurrency: 'puddings',
    cookCost: 0,
    ingredientsReq: [{ cropId: 'fish_fillet', qty: 2 }],
    difficulty: 3,
    tummy: 44,
    mood: 26,
    energy: 16,
    buffMult: 0.55,
    buffDuration: 95,
    requiresKitchen: true,
    speech: '¡Crujiente por fuera y súper jugoso por dentro! ¡Vivan las tardes de playa! 🍤🍟💛'
  },
  {
    id: 'recipe_fish_ramen',
    name: 'Ramen Marinero SMORS',
    icon: '🍲',
    desc: 'Receta Marinera Especial 🐟: caldo caliente de mar con filetes tiernos, naruto y huevito. +78% 🍮/s durante 120s.',
    unlockCost: 65000,
    unlockCurrency: 'puddings',
    cookCost: 0,
    ingredientsReq: [{ cropId: 'fish_fillet', qty: 3 }],
    difficulty: 4,
    tummy: 58,
    mood: 36,
    energy: 24,
    buffMult: 0.78,
    buffDuration: 120,
    requiresKitchen: true,
    speech: '¡Caldito marino calentito y súper reconfortante! ¡El mejor ramen de la cafetería! 🍲🐟✨'
  },
  // === RECETAS NAVIDEÑAS DE TEMPORADA (Solo hasta el 31 de enero • usan Menta de Caramelo 🍬) ===
  {
    id: 'recipe_xmas_candycane_cocoa',
    name: 'Galleta Bastón de Caramelo',
    icon: '🍬',
    desc: 'Receta de Navidad 🎄 (hasta 31 Ene): galleta crujiente con Menta de Caramelo recién cosechada. +45% 🍮/s durante 85s.',
    unlockCost: 0,
    unlockCurrency: 'garden',
    fromGarden: true,
    seasonal: 'xmas_2026',
    ingredientCropId: 'crop_candycane',
    ingredientQty: 1,
    cookCost: 0,
    difficulty: 2,
    tummy: 34,
    mood: 28,
    energy: 14,
    buffMult: 0.45,
    buffDuration: 85,
    requiresKitchen: true,
    speech: '¡Mmmm, qué fresquito y dulce este bastón de caramelo navideño! 🍬🎄'
  },
  {
    id: 'recipe_xmas_strawberry_log',
    name: 'Tronco de Navidad de Fresa y Menta',
    icon: '🪵',
    desc: 'Receta de Navidad 🎄 (hasta 31 Ene): bizcocho enrollado con crema de fresas y bastón de caramelo. +60% 🍮/s durante 100s.',
    unlockCost: 14000,
    unlockCurrency: 'puddings',
    seasonal: 'xmas_2026',
    cookCost: 0,
    ingredientsReq: [{ cropId: 'crop_candycane', qty: 1 }, { cropId: 'crop_strawberry', qty: 1 }],
    difficulty: 3,
    tummy: 44,
    mood: 34,
    energy: 16,
    buffMult: 0.60,
    buffDuration: 100,
    requiresKitchen: true,
    speech: '¡Tronco de Navidad de Fresa y Menta! ¡El postre perfecto para las fiestas! 🪵🍓🍬'
  },
  {
    id: 'recipe_xmas_star_gingerbread',
    name: 'Pudin Estelar de Navidad',
    icon: '🎄',
    desc: 'Receta Suprema de Navidad 🎄 (hasta 31 Ene): pudin festivo con menta de caramelo, cacao y fruta estrella. +90% 🍮/s durante 140s.',
    unlockCost: 8,
    unlockCurrency: 'golden',
    seasonal: 'xmas_2026',
    cookCost: 0,
    ingredientsReq: [{ cropId: 'crop_candycane', qty: 1 }, { cropId: 'crop_cocoa', qty: 1 }, { cropId: 'crop_starfruit', qty: 1 }],
    difficulty: 4,
    tummy: 60,
    mood: 46,
    energy: 28,
    buffMult: 0.90,
    buffDuration: 140,
    requiresKitchen: true,
    speech: '¡Pudin Estelar de Navidad! ¡Brilla tanto como la estrella del árbol! 🎄⭐✨'
  }
];

// Configuración de dificultad del minijuego de cocina según el nivel/precio de la receta
export function getCookingMinigameConfig(recipe) {
  const diff = Math.max(1, Math.min(5, recipe?.difficulty || 1));
  const configs = {
    1: {
      difficulty: 1,
      label: 'Fácil ⭐',
      steps: ['Remover la masa 🥣', 'Cortar ingredientes 🔪', 'Colocar toppings ✨'],
      stepTypes: ['stir', 'chop', 'decorate'],
      speed: 0.88,
      goodWidth: 0.36,
      perfectWidth: 0.15,
      movingTarget: false,
      wobble: 0,
      stirTurns: 3.5,
      stirTime: 9.0,
      heatBand: 0.40,
      heatTime: 6.2,
      heatGravity: 0.34,
      decorateCount: 3,
      decorateTime: 4.8,
      chopCount: 3,
      chopTime: 6.5,
      seqLength: 3,
      seqTime: 7.5
    },
    2: {
      difficulty: 2,
      label: 'Media ⭐⭐',
      steps: ['Añadir en orden 📝', 'Controlar el horno 🔥', 'Verter al punto 🎯'],
      stepTypes: ['sequence', 'heat', 'timing'],
      speed: 1.20,
      goodWidth: 0.30,
      perfectWidth: 0.12,
      movingTarget: false,
      wobble: 0.10,
      stirTurns: 4.5,
      stirTime: 8.5,
      heatBand: 0.36,
      heatTime: 6.4,
      heatGravity: 0.38,
      decorateCount: 3,
      decorateTime: 4.5,
      chopCount: 4,
      chopTime: 6.2,
      seqLength: 3,
      seqTime: 7.2
    },
    3: {
      difficulty: 3,
      label: 'Chef ⭐⭐⭐',
      steps: ['Cortar fruta fresca 🔪', 'Templar al punto 🔥', 'Remover con arte 🥣', 'Colocar toppings ✨'],
      stepTypes: ['chop', 'heat', 'stir', 'decorate'],
      speed: 1.50,
      goodWidth: 0.24,
      perfectWidth: 0.095,
      movingTarget: true,
      wobble: 0.18,
      stirTurns: 5.5,
      stirTime: 8.0,
      heatBand: 0.32,
      heatTime: 6.5,
      heatGravity: 0.42,
      decorateCount: 4,
      decorateTime: 4.4,
      chopCount: 4,
      chopTime: 6.0,
      seqLength: 4,
      seqTime: 7.0
    },
    4: {
      difficulty: 4,
      label: 'Maestro ⭐⭐⭐⭐',
      steps: ['Receta secreta 📝', 'Remover mezcla 🥣', 'Temperatura VIP 🔥', 'Cortar topping 🔪', 'Emplatado final 🎯'],
      stepTypes: ['sequence', 'stir', 'heat', 'chop', 'timing'],
      speed: 1.82,
      goodWidth: 0.19,
      perfectWidth: 0.08,
      movingTarget: true,
      wobble: 0.28,
      stirTurns: 6.5,
      stirTime: 7.5,
      heatBand: 0.29,
      heatTime: 6.5,
      heatGravity: 0.46,
      decorateCount: 4,
      decorateTime: 4.1,
      chopCount: 5,
      chopTime: 5.8,
      seqLength: 4,
      seqTime: 6.8
    },
    5: {
      difficulty: 5,
      label: 'Supremo ⭐⭐⭐⭐⭐',
      steps: ['Fórmula dorada 📝', 'Corte de chef 🔪', 'Montar claras 🥣', 'Calor milimétrico 🔥', 'Baño de oro ✨', 'Firma del Chef 🎯'],
      stepTypes: ['sequence', 'chop', 'stir', 'heat', 'decorate', 'timing'],
      speed: 2.15,
      goodWidth: 0.16,
      perfectWidth: 0.068,
      movingTarget: true,
      wobble: 0.38,
      stirTurns: 7.5,
      stirTime: 7.2,
      heatBand: 0.26,
      heatTime: 6.6,
      heatGravity: 0.50,
      decorateCount: 5,
      decorateTime: 4.2,
      chopCount: 5,
      chopTime: 5.6,
      seqLength: 4,
      seqTime: 6.5
    }
  };
  return configs[diff];
}

// Escala los resultados de buff, duración y recuperación según la precisión del jugador
export function evaluateCookingQuality(avgScore) {
  if (avgScore >= 90) {
    return {
      id: 'masterpiece',
      badge: '👑 ¡Obra Maestra!',
      buffScale: 1.5,
      durationScale: 1.35,
      statScale: 1.25,
      color: '#B45309',
      speechSuffix: ' ¡Te ha quedado de 5 estrellas! 👑✨'
    };
  }
  if (avgScore >= 70) {
    return {
      id: 'great',
      badge: '🌟 ¡Delicia del Chef!',
      buffScale: 1.25,
      durationScale: 1.15,
      statScale: 1.12,
      color: '#1F6B2A',
      speechSuffix: ' ¡Qué buena mano tienes en la cocina! 🌟'
    };
  }
  if (avgScore >= 45) {
    return {
      id: 'good',
      badge: '😋 ¡Rico y Casero!',
      buffScale: 1.0,
      durationScale: 1.0,
      statScale: 1.0,
      color: '#7A3E1D',
      speechSuffix: ''
    };
  }
  return {
    id: 'burnt',
    badge: '🔥 ¡Un poco pasadito!',
    buffScale: 0.65,
    durationScale: 0.75,
    statScale: 0.8,
    color: '#9A3412',
    speechSuffix: ' ¡Un pelín tostadito pero me lo como igual con amor! 😅💛'
  };
}

export const PHOTO_POSES_CATALOG = [
  { id: 'pose_normal', name: 'Natural', icon: '😊', cost: 0, currency: 'puddings' },
  { id: 'pose_wave', name: 'Saludo', icon: '👋', cost: 0, currency: 'puddings' },
  { id: 'pose_wink', name: 'Guiño', icon: '😉', cost: 2500, currency: 'puddings' },
  { id: 'pose_jump', name: 'Salto', icon: '⭐', cost: 9000, currency: 'puddings' },
  { id: 'pose_hug_pudding', name: 'Abrazo Pudin', icon: '🍮', cost: 8, currency: 'golden' },
  { id: 'pose_idol', name: 'Idol VIP', icon: '🎤', cost: 15, currency: 'golden' }
];

export const PHOTO_BGS_CATALOG = [
  { id: 'bg_room', name: 'Tu Sala 3D', icon: '🏠', cost: 0, currency: 'puddings', hideRoom: false, color: null },
  { id: 'bg_pastel_pink', name: 'Rosa Algodón', icon: '🌸', cost: 2000, currency: 'puddings', hideRoom: true, color: '#FFDCEB' },
  { id: 'bg_mint_sky', name: 'Cielo Menta', icon: '☁️', cost: 6500, currency: 'puddings', hideRoom: true, color: '#D6F5EB' },
  { id: 'bg_sunset_gold', name: 'Atardecer', icon: '🌇', cost: 20000, currency: 'puddings', hideRoom: true, color: '#FFD9B3' },
  { id: 'bg_kpop_stage', name: 'Neón K-Pop', icon: '💜', cost: 10, currency: 'golden', hideRoom: true, color: '#2B1B4D' },
  { id: 'bg_starlight', name: 'Galaxia VIP', icon: '🌌', cost: 18, currency: 'golden', hideRoom: true, color: '#181A3D' },
  { id: 'bg_xmas_snow', name: 'Bosque Nevado', icon: '❄️', cost: 0, currency: 'puddings', hideRoom: true, color: '#D8ECFF', battlePassOnly: true, battlePassLevel: 19 },
  { id: 'bg_xmas_hearth', name: 'Chimenea Cálida', icon: '🔥', cost: 0, currency: 'puddings', hideRoom: true, color: '#5A2218', battlePassOnly: true, battlePassLevel: 54 },
  { id: 'bg_xmas_pine', name: 'Noche de Pinos', icon: '🌲', cost: 0, currency: 'puddings', hideRoom: true, color: '#0F2B28', battlePassOnly: true, battlePassLevel: 81 }
];

export const PHOTO_FRAMES_CATALOG = [
  { id: 'frame_none', name: 'Sin marco', icon: '⬜', cost: 0, currency: 'puddings' },
  { id: 'frame_polaroid', name: 'Polaroid', icon: '🖼️', cost: 0, currency: 'puddings' },
  { id: 'frame_lace', name: 'Coquette', icon: '🎀', cost: 3500, currency: 'puddings' },
  { id: 'frame_magazine', name: 'Revista Idol', icon: '✨', cost: 9, currency: 'golden' },
  { id: 'frame_royal_gold', name: 'Real Dorado', icon: '👑', cost: 16, currency: 'golden' },
  { id: 'frame_xmas_candycane', name: 'Bastón Caramelo', icon: '🍬', cost: 0, currency: 'puddings', battlePassOnly: true, battlePassLevel: 34 },
  { id: 'frame_xmas_snowflakes', name: 'Copos de Nieve', icon: '❄️', cost: 0, currency: 'puddings', battlePassOnly: true, battlePassLevel: 64 },
  { id: 'frame_xmas_golden_star', name: 'Estrella Dorada', icon: '🌟', cost: 0, currency: 'puddings', battlePassOnly: true, battlePassLevel: 94 }
];

export const PHOTO_FILTERS_CATALOG = [
  { id: 'none', name: 'Original', css: 'none' },
  { id: 'warm', name: 'Caramelo', css: 'sepia(0.18) saturate(1.22) brightness(1.04)' },
  { id: 'pastel', name: 'Pastel', css: 'contrast(0.94) brightness(1.09) saturate(1.18)' },
  { id: 'vintage', name: 'Retro', css: 'sepia(0.32) contrast(0.95) brightness(1.02)' },
  { id: 'pop', name: 'Brillo Pop', css: 'saturate(1.38) contrast(1.06) brightness(1.04)' }
];

export const PHOTO_STICKERS_CATALOG = [
  { id: 'stk_pudding', emoji: '🍮', x: 0.14, y: 0.18, size: 52, rot: -0.18 },
  { id: 'stk_sparkle', emoji: '✨', x: 0.86, y: 0.16, size: 50, rot: 0.12 },
  { id: 'stk_heart', emoji: '💖', x: 0.85, y: 0.78, size: 52, rot: 0.15 },
  { id: 'stk_bow', emoji: '🎀', x: 0.15, y: 0.78, size: 50, rot: -0.14 },
  { id: 'stk_sakura', emoji: '🌸', x: 0.50, y: 0.11, size: 46, rot: 0.06 },
  { id: 'stk_crown', emoji: '👑', x: 0.50, y: 0.22, size: 48, rot: -0.05 }
];

// Genera modelos 3D únicos para cada receta al servirla en la mesa de comer
export function createFoodDishMesh(THREE, recipeId) {
  const root = new THREE.Group();
  const plateMat = new THREE.MeshStandardMaterial({ color: '#FFFDF7', roughness: 0.25 });
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.34, 0.06, 26), plateMat);
  plate.position.y = 0.03;
  plate.castShadow = true;
  plate.receiveShadow = true;
  root.add(plate);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.018, 8, 28),
    new THREE.MeshStandardMaterial({ color: '#F5C451', roughness: 0.3, metalness: 0.45 })
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.06;
  root.add(rim);

  const jp = new THREE.Group();
  jp.position.y = 0.06;
  root.add(jp);

  const mat = (color, roughness = 0.5, metalness = 0.05, emissive = null, ei = 0) => {
    const o = { color, roughness, metalness };
    if (emissive) { o.emissive = emissive; o.emissiveIntensity = ei; }
    return new THREE.MeshStandardMaterial(o);
  };

  if (recipeId === 'recipe_pancake') {
    const cakeMat = mat('#F2B86B', 0.72);
    const syrupMat = mat('#8A3D16', 0.22);
    const creamMat = mat('#FFFDF8', 0.85);
    const berryMat = mat('#EE3B5B', 0.38);
    for (let i = 0; i < 3; i++) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.32 - i * 0.015, 0.33 - i * 0.015, 0.095, 24), cakeMat);
      p.position.y = 0.05 + i * 0.105;
      p.castShadow = true;
      jp.add(p);
    }
    const syrup = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.31, 0.05, 24), syrupMat);
    syrup.position.y = 0.33;
    jp.add(syrup);
    const cream = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), creamMat);
    cream.position.y = 0.40;
    jp.add(cream);
    [[-0.12, 0.38, 0.09], [0.11, 0.38, -0.08], [0, 0.49, 0]].forEach(([x, y, z]) => {
      const b = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.12, 12), berryMat);
      b.position.set(x, y, z);
      jp.add(b);
    });
  } else if (recipeId === 'recipe_matcha') {
    const cupMat = mat('#FFF6E8', 0.32);
    const matchaMat = mat('#6BAE54', 0.35);
    const foamMat = mat('#FFFDF5', 0.88);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.42, 24), cupMat);
    cup.position.y = 0.21;
    cup.castShadow = true;
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 10, 18), cupMat);
    handle.position.set(0.24, 0.22, 0);
    const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 22), matchaMat);
    liq.position.y = 0.41;
    const bearHead = new THREE.Mesh(new THREE.SphereGeometry(0.10, 14, 12), foamMat);
    bearHead.scale.set(1.1, 0.55, 1.0);
    bearHead.position.y = 0.44;
    const earL = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), foamMat);
    earL.position.set(-0.08, 0.46, -0.05);
    const earR = earL.clone();
    earR.position.x = 0.08;
    jp.add(cup, handle, liq, bearHead, earL, earR);
  } else if (recipeId === 'recipe_parfait') {
    const glassMat = new THREE.MeshStandardMaterial({ color: '#E8F7FF', transparent: true, opacity: 0.45, roughness: 0.12 });
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.14, 0.16, 16), glassMat);
    stem.position.y = 0.08;
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.12, 0.46, 22), glassMat);
    bowl.position.y = 0.38;
    const l1 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.11, 0.14, 18), mat('#8A441D', 0.4));
    l1.position.y = 0.24;
    const l2 = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.16, 0.15, 18), mat('#FFE074', 0.45));
    l2.position.y = 0.38;
    const l3 = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.20, 0.12, 18), mat('#FFB2CB', 0.5));
    l3.position.y = 0.51;
    const scoop = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 14), mat('#FFFDF5', 0.7));
    scoop.position.y = 0.64;
    const wafer = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.26, 0.025), mat('#D99852', 0.7));
    wafer.position.set(0.12, 0.74, -0.05);
    wafer.rotation.z = -0.35;
    const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), mat('#E62E4D', 0.25));
    cherry.position.set(0, 0.80, 0.03);
    jp.add(stem, bowl, l1, l2, l3, scoop, wafer, cherry);
  } else if (recipeId === 'recipe_rainbow_cake') {
    const colors = ['#FF9AA2', '#FFD6A5', '#FDFFB6', '#CAFFBF', '#A0C4FF'];
    colors.forEach((col, i) => {
      const layer = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.075, 24), mat(col, 0.65));
      layer.position.y = 0.04 + i * 0.078;
      layer.castShadow = true;
      jp.add(layer);
    });
    const icing = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.04, 24), mat('#FFFFFF', 0.5));
    icing.position.y = 0.43;
    jp.add(icing);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), mat(colors[i % colors.length], 0.5));
      puff.position.set(Math.cos(a) * 0.23, 0.47, Math.sin(a) * 0.23);
      jp.add(puff);
    }
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), mat('#FFE066', 0.2, 0.65, '#FFB703', 0.45));
    star.position.y = 0.56;
    jp.add(star);
  } else if (recipeId === 'recipe_macarons') {
    const creamMat = mat('#FFFDF6', 0.65);
    const macColors = [
      { col: '#FFA8C8', pos: [-0.14, 0.08, 0.08], rotZ: 0.04 },
      { col: '#A6ECC8', pos: [0.15, 0.08, 0.06], rotZ: -0.05 },
      { col: '#CDB8FF', pos: [0.0, 0.08, -0.15], rotZ: 0.02 },
      { col: '#FFE08A', pos: [0.01, 0.24, 0.01], rotZ: -0.06 }
    ];
    macColors.forEach(({ col, pos, rotZ }) => {
      const mGroup = new THREE.Group();
      const shellMat = mat(col, 0.36);
      const botShell = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.13, 0.052, 22), shellMat);
      botShell.position.y = -0.045;
      botShell.castShadow = true;
      const filling = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.045, 22), creamMat);
      filling.position.y = 0;
      const topShell = new THREE.Mesh(new THREE.SphereGeometry(0.142, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), shellMat);
      topShell.scale.set(1, 0.62, 1);
      topShell.position.y = 0.022;
      topShell.castShadow = true;
      mGroup.add(botShell, filling, topShell);
      mGroup.position.set(pos[0], pos[1], pos[2]);
      mGroup.rotation.z = rotZ;
      jp.add(mGroup);
    });
    const goldSpec = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 0), mat('#FFE373', 0.2, 0.85, '#FFBA08', 0.45));
    goldSpec.position.set(0.01, 0.35, 0.01);
    jp.add(goldSpec);
  } else if (recipeId === 'recipe_choco_strawberries') {
    const berryMat = mat('#E62645', 0.34);
    const chocoMat = mat('#3A1B0E', 0.18, 0.12);
    const whiteDrizzleMat = mat('#FFF4E4', 0.45);
    const leafMat = mat('#3E9B47', 0.6);
    const coords = [
      [-0.16, 0.11, 0.10, 0.28, 0.2],
      [0.16, 0.11, 0.10, -0.25, -0.2],
      [-0.14, 0.11, -0.14, 0.22, -0.25],
      [0.14, 0.11, -0.14, -0.22, 0.25],
      [0, 0.22, 0, 0.08, 0.05]
    ];
    coords.forEach(([x, y, z, rx, rz]) => {
      const s = new THREE.Group();
      // Fresa invertida con punta arriba
      const berry = new THREE.Mesh(new THREE.ConeGeometry(0.105, 0.22, 16), berryMat);
      berry.position.y = 0.05;
      berry.castShadow = true;
      // Baño de chocolate en la mitad inferior/media
      const chocoDip = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.106, 0.12, 16), chocoMat);
      chocoDip.position.y = -0.01;
      chocoDip.castShadow = true;
      // Hilos de chocolate blanco
      const drizzle1 = new THREE.Mesh(new THREE.TorusGeometry(0.101, 0.009, 6, 18), whiteDrizzleMat);
      drizzle1.rotation.x = Math.PI / 2 + 0.18;
      drizzle1.position.y = 0.01;
      const drizzle2 = new THREE.Mesh(new THREE.TorusGeometry(0.104, 0.008, 6, 18), whiteDrizzleMat);
      drizzle2.rotation.x = Math.PI / 2 - 0.16;
      drizzle2.position.y = -0.03;
      // Coronita de hojas verdes
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.02, 0.03, 6), leafMat);
      crown.position.y = 0.15;
      s.add(berry, chocoDip, drizzle1, drizzle2, crown);
      s.position.set(x, y, z);
      s.rotation.set(rx, 0, rz);
      jp.add(s);
    });
  } else if (recipeId === 'recipe_haagen_oreo') {
    // Tarrina estilo Häagen-Dazs (burdeos, dorado y banda crema)
    const tubMat = mat('#6B1228', 0.32, 0.08);
    const goldMat = mat('#E6B94D', 0.24, 0.65);
    const labelMat = mat('#FFF9EE', 0.45);
    const creamMat = mat('#FFFDF6', 0.72);
    const oreoCookieMat = mat('#231B1A', 0.8);
    const oreoCreamMat = mat('#FFFFFF', 0.6);
    const spoonMat = mat('#DDE6EE', 0.18, 0.88);

    const tub = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.22, 0.36, 26), tubMat);
    tub.position.y = 0.18;
    tub.castShadow = true;
    const labelBand = new THREE.Mesh(new THREE.CylinderGeometry(0.258, 0.240, 0.14, 26), labelMat);
    labelBand.position.y = 0.19;
    const goldRimTop = new THREE.Mesh(new THREE.TorusGeometry(0.272, 0.016, 10, 28), goldMat);
    goldRimTop.rotation.x = Math.PI / 2;
    goldRimTop.position.y = 0.36;
    const goldRimBot = new THREE.Mesh(new THREE.TorusGeometry(0.225, 0.014, 8, 26), goldMat);
    goldRimBot.rotation.x = Math.PI / 2;
    goldRimBot.position.y = 0.04;

    // Montaña de helado de vainilla cremosa
    const scoopMain = new THREE.Mesh(new THREE.SphereGeometry(0.23, 20, 16), creamMat);
    scoopMain.scale.set(1, 0.85, 1);
    scoopMain.position.y = 0.42;
    scoopMain.castShadow = true;
    const scoopTop = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), creamMat);
    scoopTop.position.set(-0.04, 0.56, 0.02);

    // Trocitos crujientes de Oreo repartidos en el helado
    [
      [-0.14, 0.47, 0.12], [0.15, 0.45, 0.09], [0.02, 0.49, 0.18],
      [-0.10, 0.54, -0.09], [0.08, 0.57, -0.06], [-0.04, 0.64, 0.08],
      [0.12, 0.42, -0.14], [-0.16, 0.43, -0.04]
    ].forEach(([cx, cy, cz]) => {
      const crumb = new THREE.Mesh(new THREE.DodecahedronGeometry(0.028, 0), oreoCookieMat);
      crumb.position.set(cx, cy, cz);
      crumb.rotation.set(cx * 8, cy * 5, cz * 7);
      jp.add(crumb);
    });

    // Dos mini galletas Oreo completas clavadas en el helado
    const makeMiniOreo = (x, y, z, rx, ry, rz) => {
      const og = new THREE.Group();
      const w1 = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.018, 18), oreoCookieMat);
      w1.position.y = 0.018;
      const cr = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.018, 18), oreoCreamMat);
      const w2 = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.018, 18), oreoCookieMat);
      w2.position.y = -0.018;
      og.add(w1, cr, w2);
      og.position.set(x, y, z);
      og.rotation.set(rx, ry, rz);
      return og;
    };
    const oreo1 = makeMiniOreo(0.13, 0.59, 0.04, 0.85, 0.3, -0.45);
    const oreo2 = makeMiniOreo(-0.14, 0.55, -0.06, 0.72, -0.5, 0.52);

    // Cucharilla plateada elegante
    const spoon = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.010, 0.32, 10), spoonMat);
    spoon.position.set(0.04, 0.65, -0.12);
    spoon.rotation.set(-0.35, 0, -0.25);

    jp.add(tub, labelBand, goldRimTop, goldRimBot, scoopMain, scoopTop, oreo1, oreo2, spoon);
  } else if (recipeId === 'recipe_golden_souffle') {
    const ramekin = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.28, 24), mat('#FFF9EB', 0.3));
    ramekin.position.y = 0.14;
    ramekin.castShadow = true;
    const puff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.26, 0.26, 24),
      mat('#FFE373', 0.42, 0.25, '#FFA800', 0.32)
    );
    puff.position.y = 0.36;
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.25, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5),
      mat('#FFD147', 0.35, 0.35, '#FF9900', 0.35)
    );
    dome.position.y = 0.48;
    const goldLeaf = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), mat('#FFF3A8', 0.15, 0.9, '#FFCC00', 0.65));
    goldLeaf.position.y = 0.72;
    jp.add(ramekin, puff, dome, goldLeaf);
  } else if (recipeId === 'recipe_fish_sushi') {
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 0.42), mat('#C48A52', 0.6));
    board.position.y = 0.03;
    jp.add(board);
    [-0.18, 0.0, 0.18].forEach((sx, si) => {
      const rice = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.08, 0.22), mat('#FFFDF9', 0.5));
      rice.position.set(sx, 0.10, 0);
      const fishCol = si === 1 ? '#FBBF24' : '#FB7185';
      const top = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.045, 0.25), mat(fishCol, 0.35));
      top.position.set(sx, 0.155, 0);
      const nori = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.10, 0.045), mat('#1E293B', 0.8));
      nori.position.set(sx, 0.12, 0);
      jp.add(rice, top, nori);
    });
  } else if (recipeId === 'recipe_fish_chips') {
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.32, 0.05, 24), mat('#FFF8EE', 0.3));
    plate.position.y = 0.025;
    jp.add(plate);
    const fillet = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.28, 8, 12), mat('#D97706', 0.55));
    fillet.rotation.z = Math.PI / 2;
    fillet.scale.set(0.65, 1.0, 1.1);
    fillet.position.set(-0.04, 0.12, 0.06);
    jp.add(fillet);
    for (let i = 0; i < 6; i++) {
      const fry = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.22), mat('#FACC15', 0.5));
      fry.position.set(-0.12 + i * 0.05, 0.08 + (i % 2) * 0.03, -0.10);
      fry.rotation.y = (i - 2.5) * 0.18;
      jp.add(fry);
    }
    const sauceCup = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.065, 0.08, 14), mat('#FFFFFF', 0.25));
    sauceCup.position.set(0.20, 0.08, 0.08);
    jp.add(sauceCup);
  } else if (recipeId === 'recipe_fish_ramen') {
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.34, 22, 14, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58), mat('#1E3A8A', 0.35));
    bowl.position.y = 0.34;
    const broth = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.04, 22), mat('#F59E0B', 0.25));
    broth.position.y = 0.29;
    const egg = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), mat('#FFFFFF', 0.3));
    egg.scale.set(1, 0.45, 1.25);
    egg.position.set(-0.11, 0.32, 0.06);
    const yolk = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), mat('#FBBF24', 0.25));
    yolk.scale.set(1, 0.55, 1);
    yolk.position.set(-0.11, 0.345, 0.06);
    const naruto = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.03, 14), mat('#FFF1F2', 0.3));
    naruto.position.set(0.12, 0.32, -0.05);
    const fishSlice = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.11), mat('#FB7185', 0.35));
    fishSlice.position.set(0.08, 0.325, 0.11);
    jp.add(bowl, broth, egg, yolk, naruto, fishSlice);
  } else if (recipeId === 'recipe_xmas_candycane_cocoa') {
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.30, 0.05, 22), mat('#FEF2F2', 0.3));
    plate.position.y = 0.025;
    const cookie = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.07, 18), mat('#B45309', 0.72));
    cookie.position.y = 0.085;
    const icing = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.02, 18), mat('#FFFFFF', 0.45));
    icing.position.y = 0.13;
    const caneStem = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.28, 12), mat('#EF4444', 0.35));
    caneStem.rotation.z = Math.PI / 2.2;
    caneStem.position.set(0, 0.175, 0.02);
    const caneHook = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.03, 10, 14, Math.PI), mat('#FFFFFF', 0.35));
    caneHook.position.set(0.12, 0.19, 0.02);
    caneHook.rotation.z = -Math.PI / 2.2;
    const berry1 = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), mat('#DC2626', 0.3));
    berry1.position.set(-0.08, 0.17, -0.06);
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), mat('#16A34A', 0.55));
    leaf.scale.set(1.3, 0.45, 0.75);
    leaf.position.set(-0.12, 0.155, -0.02);
    jp.add(plate, cookie, icing, caneStem, caneHook, berry1, leaf);
  } else if (recipeId === 'recipe_xmas_strawberry_log') {
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.05, 0.38), mat('#FFF7ED', 0.35));
    board.position.y = 0.025;
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.48, 20), mat('#7C3F18', 0.65));
    log.rotation.z = Math.PI / 2;
    log.position.y = 0.18;
    const snow = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.24), mat('#FFFFFF', 0.5));
    snow.position.set(0, 0.32, 0);
    const swirlL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 16), mat('#FDE68A', 0.45));
    swirlL.rotation.z = Math.PI / 2;
    swirlL.position.set(-0.245, 0.18, 0);
    const swirlR = swirlL.clone();
    swirlR.position.x = 0.245;
    [-0.12, 0.12].forEach(sx => {
      const st = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.11, 10), mat('#EF4444', 0.35));
      st.position.set(sx, 0.38, 0);
      jp.add(st);
    });
    const mint = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.18, 10), mat('#EF4444', 0.3));
    mint.rotation.set(0.35, 0, -0.4);
    mint.position.set(0, 0.40, 0.02);
    jp.add(board, log, snow, swirlL, swirlR, mint);
  } else if (recipeId === 'recipe_xmas_star_gingerbread') {
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.32, 0.05, 22), mat('#FEF3C7', 0.28, 0.2));
    plate.position.y = 0.025;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.30, 0.30, 22), mat('#92400E', 0.45));
    base.position.y = 0.18;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.23, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), mat('#FFFDF8', 0.42));
    cap.position.y = 0.31;
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.10, 0), mat('#FDE047', 0.15, 0.7, '#F59E0B', 0.75));
    star.position.y = 0.58;
    [-0.14, 0.14].forEach((sx, i) => {
      const deco = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), mat(i === 0 ? '#EF4444' : '#22C55E', 0.3));
      deco.position.set(sx, 0.41, 0.12);
      jp.add(deco);
    });
    jp.add(plate, base, cap, star);
  } else {
    // Flan clásico
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 0.34, 24), mat('#FFE169', 0.35));
    body.position.y = 0.17;
    body.castShadow = true;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.25, 0.09, 24), mat('#7A3E1D', 0.22));
    cap.position.y = 0.32;
    jp.add(body, cap);
  }

  root.userData.jigglyPart = jp;
  return root;
}

// Dibuja el marco pastel y pegatinas sobre la captura PNG final
export function drawPhotoOverlayOnCanvas(ctx, W, H, frameId, petName, activeStickerIds) {
  ctx.save();
  const minDim = Math.min(W, H);

  if (frameId === 'frame_polaroid') {
    const pad = Math.round(minDim * 0.045);
    const bot = Math.round(minDim * 0.14);
    ctx.fillStyle = '#FFFDF9';
    ctx.fillRect(0, 0, W, pad);
    ctx.fillRect(0, 0, pad, H);
    ctx.fillRect(W - pad, 0, pad, H);
    ctx.fillRect(0, H - bot, W, bot);
    ctx.strokeStyle = '#EAD8BE';
    ctx.lineWidth = Math.max(3, minDim * 0.005);
    ctx.strokeRect(pad, pad, W - pad * 2, H - pad - bot);
    ctx.fillStyle = '#5B341E';
    ctx.font = `bold ${Math.round(minDim * 0.044)}px Fredoka, Nunito, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const today = new Date().toLocaleDateString('es-ES');
    ctx.fillText(`🍮 ${petName} • SMORS CAFE  (${today})`, W * 0.5, H - bot * 0.5);
  } else if (frameId === 'frame_lace') {
    const b = Math.round(minDim * 0.042);
    ctx.strokeStyle = '#FFB6D0';
    ctx.lineWidth = b * 1.4;
    ctx.strokeRect(0, 0, W, H);
    ctx.fillStyle = '#FFF7FA';
    const step = Math.round(minDim * 0.055);
    for (let x = step * 0.5; x < W; x += step) {
      ctx.beginPath(); ctx.arc(x, b * 0.65, b * 0.42, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x, H - b * 0.65, b * 0.42, 0, Math.PI * 2); ctx.fill();
    }
    ctx.font = `${Math.round(minDim * 0.065)}px sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🎀', b * 1.5, b * 1.5);
    ctx.fillText('🎀', W - b * 1.5, b * 1.5);
    ctx.fillText('💖', b * 1.5, H - b * 1.5);
    ctx.fillText('💖', W - b * 1.5, H - b * 1.5);
  } else if (frameId === 'frame_magazine') {
    const b = Math.round(minDim * 0.032);
    ctx.strokeStyle = '#FF70C6';
    ctx.lineWidth = b;
    ctx.strokeRect(b * 0.5, b * 0.5, W - b, H - b);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.fillRect(W * 0.14, b * 1.1, W * 0.72, Math.round(minDim * 0.095));
    ctx.fillStyle = '#C2257A';
    ctx.font = `900 ${Math.round(minDim * 0.056)}px Fredoka, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`★ SMORS IDOL • ${petName.toUpperCase()} ★`, W * 0.5, b * 1.1 + minDim * 0.048);
    ctx.fillStyle = '#FFE47A';
    ctx.font = `800 ${Math.round(minDim * 0.034)}px Nunito, sans-serif`;
    ctx.fillText('EDICIÓN ESPECIAL KAWAII ✨', W * 0.5, H - b * 1.6);
  } else if (frameId === 'frame_royal_gold') {
    const b = Math.round(minDim * 0.04);
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#FFE47A');
    grad.addColorStop(0.5, '#D49A1C');
    grad.addColorStop(1, '#FFF1A8');
    ctx.strokeStyle = grad;
    ctx.lineWidth = b * 1.3;
    ctx.strokeRect(b * 0.5, b * 0.5, W - b, H - b);
    ctx.strokeStyle = '#FFFDF5';
    ctx.lineWidth = Math.max(3, minDim * 0.004);
    ctx.strokeRect(b * 1.35, b * 1.35, W - b * 2.7, H - b * 2.7);
    ctx.font = `${Math.round(minDim * 0.068)}px sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('👑', W * 0.5, b * 1.3);
    ctx.fillStyle = '#FFFDF5';
    ctx.font = `800 ${Math.round(minDim * 0.038)}px Fredoka, sans-serif`;
    ctx.fillText(`✨ ${petName} • SMORS ROYAL ✨`, W * 0.5, H - b * 1.45);
  } else if (frameId === 'frame_xmas_candycane') {
    const b = Math.round(minDim * 0.038);
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = b * 1.3;
    ctx.strokeRect(b * 0.5, b * 0.5, W - b, H - b);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(4, b * 0.42);
    ctx.setLineDash([Math.round(minDim * 0.045), Math.round(minDim * 0.045)]);
    ctx.strokeRect(b * 0.5, b * 0.5, W - b, H - b);
    ctx.setLineDash([]);
    ctx.font = `${Math.round(minDim * 0.062)}px sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🍬', b * 1.4, b * 1.4);
    ctx.fillText('🍬', W - b * 1.4, b * 1.4);
    ctx.fillText('🎄', b * 1.4, H - b * 1.4);
    ctx.fillText('🎄', W - b * 1.4, H - b * 1.4);
  } else if (frameId === 'frame_xmas_snowflakes') {
    const b = Math.round(minDim * 0.036);
    ctx.strokeStyle = '#7DD3FC';
    ctx.lineWidth = b * 1.2;
    ctx.strokeRect(b * 0.5, b * 0.5, W - b, H - b);
    ctx.strokeStyle = '#F0F9FF';
    ctx.lineWidth = Math.max(3, minDim * 0.005);
    ctx.strokeRect(b * 1.2, b * 1.2, W - b * 2.4, H - b * 2.4);
    ctx.font = `${Math.round(minDim * 0.056)}px sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('❄️', b * 1.5, b * 1.5);
    ctx.fillText('❄️', W - b * 1.5, b * 1.5);
    ctx.fillText('⛄', b * 1.5, H - b * 1.5);
    ctx.fillText('⛄', W - b * 1.5, H - b * 1.5);
    ctx.fillStyle = '#E0F2FE';
    ctx.font = `800 ${Math.round(minDim * 0.034)}px Fredoka, sans-serif`;
    ctx.fillText(`❄️ INVIERNO CON ${petName.toUpperCase()} ❄️`, W * 0.5, H - b * 1.35);
  } else if (frameId === 'frame_xmas_golden_star') {
    const b = Math.round(minDim * 0.042);
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#B91C1C');
    grad.addColorStop(0.5, '#FACC15');
    grad.addColorStop(1, '#166534');
    ctx.strokeStyle = grad;
    ctx.lineWidth = b * 1.3;
    ctx.strokeRect(b * 0.5, b * 0.5, W - b, H - b);
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = Math.max(3, minDim * 0.004);
    ctx.strokeRect(b * 1.3, b * 1.3, W - b * 2.6, H - b * 2.6);
    ctx.font = `${Math.round(minDim * 0.072)}px sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🌟', W * 0.5, b * 1.25);
    ctx.fillStyle = '#FFFDF5';
    ctx.font = `800 ${Math.round(minDim * 0.036)}px Fredoka, sans-serif`;
    ctx.fillText(`🎄 NAVIDAD SMORS • ${petName} 🎄`, W * 0.5, H - b * 1.4);
  }

  // Pegatinas activas
  if (Array.isArray(activeStickerIds) && activeStickerIds.length) {
    PHOTO_STICKERS_CATALOG.forEach(st => {
      if (!activeStickerIds.includes(st.id)) return;
      ctx.save();
      ctx.translate(W * st.x, H * st.y);
      ctx.rotate(st.rot);
      ctx.font = `${Math.round((st.size / 640) * minDim)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(st.emoji, 0, 0);
      ctx.restore();
    });
  }

  ctx.restore();
}

// =========================================================================
// COMEDOR DE LA CAFETERÍA Y EVENTOS DE CLIENTES / PEDIDOS
// =========================================================================

// Límite óptimo: 4 mesas (espacio cómodo en la sala 3D y ritmo ágil para el minijuego de cocina)
export const MAX_DINING_TABLES = 4;

export const DINING_TABLES_CONFIG = [
  { index: 0, name: 'Mesa 1 (Incluida)', reqLevel: 1, cost: 0, currency: 'puddings', x: -1.85, z: -1.35, rotY: 0.35, clothColor: 0xffe4ec },
  { index: 1, name: 'Mesa 2 de Café', reqLevel: 8, cost: 18000, currency: 'puddings', x: 1.85, z: -1.35, rotY: -0.35, clothColor: 0xfff0c2 },
  { index: 2, name: 'Mesa 3 Pastel', reqLevel: 13, cost: 52000, currency: 'puddings', x: -1.85, z: 1.45, rotY: 0.25, clothColor: 0xdff5e3 },
  { index: 3, name: 'Mesa 4 VIP', reqLevel: 18, cost: 120000, currency: 'puddings', x: 1.85, z: 1.45, rotY: -0.25, clothColor: 0xe6e0ff }
];

export const CAFE_CUSTOMERS_CATALOG = [
  { id: 'muffin', name: 'Muffin', title: 'Hámster Goloso', icon: '🐹', bodyColor: 0xf6d39c, bellyColor: 0xfff5e4, earStyle: 'round', scarfColor: 0xff8fab, shirtColor: 0xffc8dd },
  { id: 'macaron', name: 'Macaron', title: 'Perrita Dulce', icon: '🐶', bodyColor: 0xf9e5d8, bellyColor: 0xffffff, earStyle: 'floppy', scarfColor: 0xf472b6, shirtColor: 0xfde2e4 },
  { id: 'scone', name: 'Scone', title: 'Ratón Barista', icon: '🐭', bodyColor: 0xe5e7eb, bellyColor: 0xffffff, earStyle: 'biground', scarfColor: 0x60a5fa, shirtColor: 0xdbeafe },
  { id: 'powder', name: 'Powder', title: 'Conejita Nube', icon: '🐰', bodyColor: 0xfff8f6, bellyColor: 0xffe4e6, earStyle: 'tall', scarfColor: 0xc084fc, shirtColor: 0xf3e8ff },
  { id: 'bagel', name: 'Bagel', title: 'Ardilla Feliz', icon: '🐿️', bodyColor: 0xd99b66, bellyColor: 0xfef3c7, earStyle: 'pointy', scarfColor: 0x34d399, shirtColor: 0xd1fae5 }
];

// Clientes VIP especiales que piden varios platos (2 a 3) y dejan recompensas muy superiores
export const VIP_CUSTOMERS_CATALOG = [
  { id: 'pochacco', name: 'Pochacco', title: 'VIP • Perrito Deportista', icon: '🐶✨', isVip: true, vipStyle: 'pochacco', bodyColor: 0xffffff, bellyColor: 0xffffff, scarfColor: 0xe63946, shirtColor: 0xe63946, minDishes: 2, maxDishes: 3 },
  { id: 'cinnamoroll', name: 'Cinnamoroll', title: 'VIP • Cachorro Nube', icon: '☁️🐶', isVip: true, vipStyle: 'cinnamoroll', bodyColor: 0xffffff, bellyColor: 0xffffff, scarfColor: 0x7dd3fc, shirtColor: 0xe0f2fe, minDishes: 2, maxDishes: 3 },
  { id: 'keroppi', name: 'Keroppi', title: 'VIP • La Rana Alegre', icon: '🐸✨', isVip: true, vipStyle: 'keroppi', bodyColor: 0x7ed957, bellyColor: 0xe8fcd8, scarfColor: 0xe63946, shirtColor: 0xffffff, minDishes: 2, maxDishes: 3 },
  { id: 'kuromi', name: 'Kuromi', title: 'VIP • Rebelde Kawaii', icon: '😈🎀', isVip: true, vipStyle: 'kuromi', bodyColor: 0xffffff, bellyColor: 0xffffff, scarfColor: 0xf472b6, shirtColor: 0x26232b, minDishes: 2, maxDishes: 3 },
  { id: 'badtzmaru', name: 'Badtz-Maru', title: 'VIP • El Cuervo Travieso', icon: '🐧🖤', isVip: true, vipStyle: 'badtzmaru', bodyColor: 0x222228, bellyColor: 0xffffff, scarfColor: 0xef4444, shirtColor: 0x222228, minDishes: 2, maxDishes: 3 },
  { id: 'mymelody', name: 'My Melody', title: 'VIP • Conejita Pastel', icon: '🐰🌸', isVip: true, vipStyle: 'mymelody', bodyColor: 0xffffff, bellyColor: 0xffffff, scarfColor: 0xff8fab, shirtColor: 0xffb3c6, minDishes: 2, maxDishes: 3 },
  { id: 'hellokitty', name: 'Hello Kitty', title: 'VIP • Icono del Lazo Rojo', icon: '🎀🐱', isVip: true, vipStyle: 'hellokitty', bodyColor: 0xffffff, bellyColor: 0xffffff, scarfColor: 0xe63946, shirtColor: 0x3b82f6, minDishes: 2, maxDishes: 3 },
  { id: 'tuxedosam', name: 'Tuxedosam', title: 'VIP • Pingüino Marinero', icon: '🐧🎀', isVip: true, vipStyle: 'tuxedosam', bodyColor: 0x7dd3fc, bellyColor: 0xffffff, scarfColor: 0xe63946, shirtColor: 0x7dd3fc, minDishes: 2, maxDishes: 3 },
  { id: 'piplup', name: 'Piplup', title: 'VIP Navideño • Pingüino Orgulloso', icon: '🐧❄️', isVip: true, vipStyle: 'piplup', battlePassLevel: 50, seasonalRecipesOnly: 'xmas_2026', bodyColor: 0x38bdf8, bellyColor: 0xe0f2fe, scarfColor: 0x1d4ed8, shirtColor: 0x38bdf8, minDishes: 2, maxDishes: 3 },
  { id: 'hollow_knight', name: 'El Caballerito', title: 'VIP Navideño • Vasija Silenciosa', icon: '⚔️🪲', isVip: true, vipStyle: 'hollow_knight', battlePassLevel: 100, seasonalRecipesOnly: 'xmas_2026', bodyColor: 0x1e293b, bellyColor: 0xf8fafc, scarfColor: 0x475569, shirtColor: 0x334155, minDishes: 2, maxDishes: 3 }
];

// Calcula recompensas según receta, precisión del minijuego, racha, si es cliente VIP y bono de propinas
export function calculateCafeOrderReward(recipe, quality, streak = 0, isVip = false, tipMult = 1) {
  const diff = Math.max(1, Math.min(5, recipe?.difficulty || 1));
  const isGardenOrCraft = Boolean(recipe?.ingredientCropId || (recipe?.ingredientsReq && recipe.ingredientsReq.length > 0));
  const cookCost = Math.max(0, Number(recipe?.cookCost) || 0);
  const reqQtyTotal = Array.isArray(recipe?.ingredientsReq)
    ? recipe.ingredientsReq.reduce((acc, r) => acc + (Number(r.qty) || 1), 0)
    : (recipe?.ingredientCropId ? Math.max(1, Number(recipe?.ingredientQty) || 1) : 0);
  const usesStarfruit = Array.isArray(recipe?.ingredientsReq) && recipe.ingredientsReq.some(r => r.cropId === 'crop_starfruit');
  const multiIngBonus = (reqQtyTotal > 1 ? (reqQtyTotal - 1) * 550 : 0) + (usesStarfruit ? 1200 : 0);
  const basePuddings = Math.round(350 + diff * 420 + (isGardenOrCraft ? diff * 380 + multiIngBonus : cookCost * 1.55));
  const qualityMultMap = {
    masterpiece: 1.85,
    perfect: 1.85,
    great: 1.4,
    good: 1.0,
    burnt: 0.55
  };
  const qId = quality?.id || 'good';
  const qMult = qualityMultMap[qId] ?? 1.0;
  const streakBonus = 1 + Math.min(0.5, Math.max(0, streak) * 0.1);
  const vipMult = isVip ? 1.45 : 1.0;
  const safeTipMult = Math.max(1, Number(tipMult) || 1);
  const puddings = Math.round(basePuddings * qMult * streakBonus * vipMult * safeTipMult);

  // El diamante VIP (1 💎 máximo al día) se entrega al completar la comanda VIP siempre que no salga fatal ('burnt')
  const diamonds = 0;
  let golden = 0;
  if ((qId === 'masterpiece' || qId === 'perfect') && diff >= 4) golden = 1;

  return { puddings, diamonds, golden, qualityMult: qMult, streakBonus, vipMult };
}

// Mesa de cafetería 3D detallada para el Comedor
export function createDiningTableMesh(THREE, tableCfg) {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshToonMaterial({ color: 0xb67647 });
  const darkWoodMat = new THREE.MeshToonMaterial({ color: 0x8a512a });
  const clothMat = new THREE.MeshToonMaterial({ color: tableCfg?.clothColor || 0xffe4ec });
  const creamMat = new THREE.MeshToonMaterial({ color: 0xfffaf0 });
  const goldMat = new THREE.MeshToonMaterial({ color: 0xf5c04a });
  const leafMat = new THREE.MeshToonMaterial({ color: 0x5dbb63 });

  // Base torneada y pata central de la mesa
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.40, 0.08, 20), darkWoodMat);
  base.position.y = 0.04;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  const ringBase = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.03, 8, 20), goldMat);
  ringBase.rotation.x = Math.PI / 2;
  ringBase.position.y = 0.085;
  g.add(ringBase);

  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.11, 0.62, 14), woodMat);
  leg.position.y = 0.37;
  leg.castShadow = true;
  g.add(leg);

  // Tablero con mantel pastel y ribete de puntilla
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.08, 28), creamMat);
  top.position.y = 0.71;
  top.castShadow = true;
  top.receiveShadow = true;
  g.add(top);

  const cloth = new THREE.Mesh(new THREE.CylinderGeometry(0.675, 0.70, 0.15, 28), clothMat);
  cloth.position.y = 0.665;
  g.add(cloth);

  const lace = new THREE.Mesh(new THREE.TorusGeometry(0.685, 0.022, 8, 28), creamMat);
  lace.rotation.x = Math.PI / 2;
  lace.position.y = 0.595;
  g.add(lace);

  // Servilleta doblada y posavasos
  const napkin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.015, 0.14), creamMat);
  napkin.position.set(-0.34, 0.76, -0.18);
  napkin.rotation.y = 0.25;
  g.add(napkin);

  // Florero kawaii con margarita de pétalos
  const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.072, 0.15, 14), goldMat);
  vase.position.set(0.34, 0.825, -0.22);
  g.add(vase);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.12, 6), leafMat);
  stem.position.set(0.34, 0.94, -0.22);
  g.add(stem);
  const petalMat = new THREE.MeshToonMaterial({ color: 0xff82a9 });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), petalMat);
    p.position.set(0.34 + Math.cos(a) * 0.042, 1.00, -0.22 + Math.sin(a) * 0.042);
    g.add(p);
  }
  const center = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), goldMat);
  center.position.set(0.34, 1.005, -0.22);
  g.add(center);

  // Silla acogedora detrás de la mesa con cojín y respaldo redondeado
  const chair = new THREE.Group();
  chair.position.set(0, 0, -0.86);
  const seatBase = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.30, 0.06, 20), woodMat);
  seatBase.position.y = 0.38;
  seatBase.castShadow = true;
  chair.add(seatBase);
  const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.29, 0.07, 20), clothMat);
  cushion.position.y = 0.435;
  chair.add(cushion);
  [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].forEach(([lx, lz]) => {
    const cl = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.38, 8), darkWoodMat);
    cl.position.set(lx, 0.19, lz);
    chair.add(cl);
  });
  [-0.18, 0.18].forEach(lx => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.034, 0.48, 8), woodMat);
    post.position.set(lx, 0.64, -0.24);
    chair.add(post);
  });
  const backBar = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.26, 8, 12), clothMat);
  backBar.rotation.z = Math.PI / 2;
  backBar.position.set(0, 0.78, -0.24);
  backBar.castShadow = true;
  chair.add(backBar);
  g.add(chair);

  return g;
}

// Corazón 3D flotante para clientes disfrutando de su comida
function createFloatingHeartMesh(THREE, colorHex = 0xff6b9d) {
  const hg = new THREE.Group();
  const mat = new THREE.MeshToonMaterial({ color: colorHex, emissive: colorHex, emissiveIntensity: 0.25 });
  const l = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 10), mat);
  l.position.set(-0.052, 0.035, 0);
  const r = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 10), mat);
  r.position.set(0.052, 0.035, 0);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.105, 0.15, 10), mat);
  tip.rotation.z = Math.PI;
  tip.position.set(0, -0.055, 0);
  hg.add(l, r, tip);
  return hg;
}

// Personaje 3D kawaii detallado de cliente (regulares + VIP: Pochacco, Cinnamoroll, Keroppi, Kuromi, Badtz-Maru)
export function createCustomerMesh(THREE, customerDef, status = 'waiting') {
  const g = new THREE.Group();
  const vipStyle = customerDef?.vipStyle || null;
  const bodyMat = new THREE.MeshToonMaterial({ color: customerDef?.bodyColor ?? 0xf6d39c });
  const bellyMat = new THREE.MeshToonMaterial({ color: customerDef?.bellyColor ?? 0xfff5e4 });
  const shirtMat = new THREE.MeshToonMaterial({ color: customerDef?.shirtColor ?? 0xffc8dd });
  const scarfMat = new THREE.MeshToonMaterial({ color: customerDef?.scarfColor ?? 0xff8fab });
  const blackMat = new THREE.MeshToonMaterial({ color: 0x1f1e24 });
  const whiteMat = new THREE.MeshToonMaterial({ color: 0xffffff });
  const pinkMat = new THREE.MeshToonMaterial({ color: 0xff7eb6 });
  const yellowMat = new THREE.MeshToonMaterial({ color: 0xffcf33 });
  const eyeColor = vipStyle === 'cinnamoroll' ? 0x38bdf8 : 0x2a1810;
  const eyeMat = new THREE.MeshBasicMaterial({ color: eyeColor });
  const shineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const blushMat = new THREE.MeshBasicMaterial({ color: 0xff9bb3 });

  // Torso con ropita acogedora
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 16), vipStyle === 'pochacco' || vipStyle === 'keroppi' || !vipStyle ? shirtMat : bodyMat);
  torso.scale.set(1.02, 1.06, 0.92);
  torso.position.y = 0.65;
  torso.castShadow = true;
  g.add(torso);

  if (vipStyle === 'keroppi') {
    // Camiseta a rayas rojas y blancas de Keroppi
    const stripeMat = new THREE.MeshToonMaterial({ color: 0xe63946 });
    [-0.08, 0.08].forEach(sy => {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.27, 0.06, 18), stripeMat);
      st.position.y = 0.64 + sy;
      g.add(st);
    });
  } else if (vipStyle === 'badtzmaru') {
    // Barriguita blanca de pingüino/cuervo
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 14), whiteMat);
    belly.scale.set(0.92, 1.05, 0.55);
    belly.position.set(0, 0.63, 0.17);
    g.add(belly);
  } else if (vipStyle === 'pochacco') {
    // Cuello deportivo amarillo
    const trim = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.032, 8, 18), yellowMat);
    trim.rotation.x = Math.PI / 2;
    trim.position.y = 0.85;
    g.add(trim);
  } else if (!vipStyle) {
    // Botoncitos de jersey
    [0.72, 0.61].forEach(by => {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), whiteMat);
      btn.position.set(0, by, 0.255);
      g.add(btn);
    });
  }

  // Cuello / lazo / bufanda
  if (vipStyle === 'kuromi') {
    // Cuello rizado rosa/negro con pompón
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const ruf = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), i % 2 === 0 ? pinkMat : new THREE.MeshToonMaterial({ color: 0xc084fc }));
      ruf.position.set(Math.cos(a) * 0.20, 0.86, Math.sin(a) * 0.18);
      g.add(ruf);
    }
  } else if (vipStyle === 'keroppi' || vipStyle === 'cinnamoroll') {
    // Pajarita / lacito coqueto
    const bowCenter = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), scarfMat);
    bowCenter.position.set(0, 0.84, 0.21);
    g.add(bowCenter);
    [-1, 1].forEach(side => {
      const wing = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.10, 8), scarfMat);
      wing.rotation.z = side * Math.PI / 2;
      wing.position.set(side * 0.068, 0.84, 0.20);
      g.add(wing);
    });
  } else if (vipStyle !== 'pochacco') {
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.052, 10, 20), scarfMat);
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 0.86;
    g.add(scarf);
  }

  // Piernas sentadas y patitas apoyadas hacia la mesa
  [-0.14, 0.14].forEach(sx => {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.12, 6, 8), bodyMat);
    leg.rotation.x = Math.PI / 2.2;
    leg.position.set(sx, 0.46, 0.20);
    g.add(leg);
  });
  [-0.22, 0.22].forEach(sx => {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.14, 6, 10), bodyMat);
    arm.rotation.x = Math.PI / 2.6;
    arm.rotation.z = sx > 0 ? -0.25 : 0.25;
    arm.position.set(sx, 0.72, 0.18);
    g.add(arm);
  });

  // Cabeza
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.30, 20, 18), bodyMat);
  head.scale.set(vipStyle === 'keroppi' ? 1.18 : 1.10, vipStyle === 'keroppi' ? 0.88 : 0.96, 0.98);
  head.position.y = 1.10;
  head.castShadow = true;
  g.add(head);

  // Rasgos faciales y detalles específicos por personaje
  if (vipStyle === 'piplup') {
    const deepBlueMat = new THREE.MeshToonMaterial({ color: 0x1d4ed8 });
    const lightBlueMat = new THREE.MeshToonMaterial({ color: 0x38bdf8 });
    const creamFaceMat = new THREE.MeshToonMaterial({ color: 0xf8fafc });
    // Cabeza azul oscuro encima de la cabeza base + antifaz blanco + cresta
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.322, 18, 16), deepBlueMat);
    cap.position.set(0, 1.11, -0.02);
    g.add(cap);
    const faceL = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 14), creamFaceMat);
    faceL.scale.set(0.95, 1.05, 0.55);
    faceL.position.set(-0.10, 1.09, 0.22);
    const faceR = faceL.clone();
    faceR.position.x = 0.10;
    g.add(faceL, faceR);
    // Cresta/coronita celeste en la frente
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), lightBlueMat);
    crown.scale.set(1.1, 0.75, 0.7);
    crown.position.set(0, 1.32, 0.22);
    g.add(crown);
    // Ojos redondos brillantes
    [-0.11, 0.11].forEach(sx => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 12), blackMat);
      eye.scale.set(1.0, 1.25, 0.75);
      eye.position.set(sx, 1.12, 0.285);
      g.add(eye);
      const sh = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), shineMat);
      sh.position.set(sx - 0.012, 1.145, 0.315);
      g.add(sh);
    });
    // Pico amarillo
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.13, 10), yellowMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 1.045, 0.33);
    g.add(beak);
    // Cuello celeste con 2 botones blancos de pingüino
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.065, 10, 20), deepBlueMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.85;
    g.add(collar);
    [-0.08, 0.08].forEach(bx => {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), whiteMat);
      btn.scale.set(1.0, 1.0, 0.55);
      btn.position.set(bx, 0.68, 0.26);
      g.add(btn);
    });
  } else if (vipStyle === 'hollow_knight') {
    const ivoryMat = new THREE.MeshToonMaterial({ color: 0xf8fafc });
    const voidMat = new THREE.MeshBasicMaterial({ color: 0x090b12 });
    const cloakMat = new THREE.MeshToonMaterial({ color: 0x475569 });
    const bladeMat = new THREE.MeshToonMaterial({ color: 0xcbd5e1 });
    // Máscara marfil ligeramente cuadrada característica de El Caballerito
    const mask = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 16), ivoryMat);
    mask.scale.set(1.05, 1.12, 0.96);
    mask.position.set(0, 1.12, 0.01);
    mask.castShadow = true;
    g.add(mask);
    // Ojos ovalados vacíos negros
    [-0.12, 0.12].forEach(sx => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 12), voidMat);
      eye.scale.set(0.76, 1.24, 0.45);
      eye.position.set(sx, 1.09, 0.295);
      g.add(eye);
    });
    // Dos cuernos curvos hacia arriba
    [-1, 1].forEach(side => {
      const hBase = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.18, 8, 12), ivoryMat);
      hBase.position.set(side * 0.22, 1.43, 0.0);
      hBase.rotation.z = -side * 0.52;
      const hTip = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.22, 10), ivoryMat);
      hTip.position.set(side * 0.26, 1.60, 0.0);
      hTip.rotation.z = side * 0.22;
      g.add(hBase, hTip);
    });
    // Capa gris-índigo acogedora
    const cloak = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.52, 14), cloakMat);
    cloak.position.set(0, 0.66, 0);
    cloak.castShadow = true;
    g.add(cloak);
    // Aguijón a la espalda
    const nail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.56, 0.03), bladeMat);
    nail.position.set(0.18, 0.80, -0.27);
    nail.rotation.z = -0.45;
    g.add(nail);
  } else if (vipStyle === 'keroppi') {
    // Ojos grandes saltones blancos de Keroppi arriba de la cabeza
    [-0.14, 0.14].forEach(sx => {
      const eyeBall = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 14), whiteMat);
      eyeBall.position.set(sx, 1.32, 0.10);
      g.add(eyeBall);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 10), blackMat);
      pupil.position.set(sx, 1.33, 0.205);
      g.add(pupil);
      const sh = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), shineMat);
      sh.position.set(sx + 0.02, 1.355, 0.25);
      g.add(sh);
      const blush = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), blushMat);
      blush.scale.set(1.25, 0.7, 0.35);
      blush.position.set(sx * 1.45, 1.07, 0.24);
      g.add(blush);
    });
    // Boca sonriente en V
    [-1, 1].forEach(side => {
      const sm = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.08, 4, 6), blackMat);
      sm.rotation.z = side * 0.75;
      sm.position.set(side * 0.04, 1.04, 0.285);
      g.add(sm);
    });
  } else if (vipStyle === 'badtzmaru') {
    // 4 mechones de pelo en punta icónicos de Badtz-Maru
    [-0.16, -0.055, 0.055, 0.16].forEach((sx, idx) => {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.068, idx === 1 || idx === 2 ? 0.24 : 0.19, 8), blackMat);
      spike.position.set(sx, 1.42, 0.02);
      spike.rotation.z = -sx * 2.1;
      g.add(spike);
    });
    // Ojos traviesos blancos con párpado plano
    [-0.11, 0.11].forEach(sx => {
      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), whiteMat);
      sclera.scale.set(1.05, 0.75, 0.55);
      sclera.position.set(sx, 1.13, 0.265);
      g.add(sclera);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), blackMat);
      pupil.position.set(sx + 0.01, 1.125, 0.295);
      g.add(pupil);
      const lid = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.032, 0.06), blackMat);
      lid.position.set(sx, 1.17, 0.275);
      g.add(lid);
    });
    // Pico amarillo triangular
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.12, 4), yellowMat);
    beak.rotation.x = Math.PI / 2;
    beak.rotation.y = Math.PI / 4;
    beak.position.set(0, 1.04, 0.32);
    g.add(beak);
  } else {
    // Ojos kawaii con brillo blanco + mofletes + hocico
    [-0.115, 0.115].forEach(sx => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 12), eyeMat);
      eye.scale.set(1.0, 1.12, 0.8);
      eye.position.set(sx, 1.12, 0.265);
      g.add(eye);
      const shine = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), shineMat);
      shine.position.set(sx - 0.014, 1.14, 0.298);
      g.add(shine);
      const blush = new THREE.Mesh(new THREE.SphereGeometry(0.046, 10, 8), blushMat);
      blush.scale.set(1.25, 0.65, 0.35);
      blush.position.set(sx * 1.52, 1.05, 0.245);
      g.add(blush);
    });
    // Naricita
    const nose = new THREE.Mesh(
      new THREE.SphereGeometry(vipStyle === 'pochacco' ? 0.034 : 0.024, 10, 10),
      vipStyle === 'pochacco' ? blackMat : (vipStyle === 'kuromi' ? pinkMat : new THREE.MeshToonMaterial({ color: 0x5c3419 }))
    );
    nose.scale.set(1.2, 0.85, 0.8);
    nose.position.set(0, 1.075, 0.295);
    g.add(nose);
  }

  // Orejas y tocados detallados
  if (vipStyle === 'pochacco') {
    // Orejas negras largas caídas + mechón negro en la coronilla + colita negra
    [-1, 1].forEach(side => {
      const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.24, 8, 12), blackMat);
      ear.position.set(side * 0.30, 1.16, -0.02);
      ear.rotation.z = side * 0.42;
      ear.castShadow = true;
      g.add(ear);
    });
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.12, 8), blackMat);
    tuft.position.set(0, 1.40, 0.04);
    g.add(tuft);
    const tail = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), blackMat);
    tail.position.set(0, 0.56, -0.26);
    g.add(tail);
  } else if (vipStyle === 'cinnamoroll') {
    // Grandes orejas blancas largas y esponjosas + colita enrollada de canela
    [-1, 1].forEach(side => {
      const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.34, 8, 12), whiteMat);
      ear.position.set(side * 0.42, 1.05, -0.03);
      ear.rotation.z = side * 0.92;
      ear.castShadow = true;
      g.add(ear);
    });
    const tail = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.042, 10, 16), whiteMat);
    tail.position.set(0, 0.58, -0.28);
    g.add(tail);
  } else if (vipStyle === 'kuromi') {
    // Capucha negra de bufón + dos orejas puntiagudas con pompones rosas + calavera rosa + colita diablillo
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.325, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.62), blackMat);
    hood.position.set(0, 1.11, -0.02);
    hood.rotation.x = -0.35;
    g.add(hood);
    [-1, 1].forEach(side => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.088, 0.34, 12), blackMat);
      ear.position.set(side * 0.20, 1.48, -0.02);
      ear.rotation.z = -side * 0.28;
      ear.castShadow = true;
      g.add(ear);
      const pom = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 10), pinkMat);
      pom.position.set(side * 0.26, 1.64, -0.02);
      g.add(pom);
    });
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), pinkMat);
    skull.scale.set(1.15, 0.95, 0.45);
    skull.position.set(0, 1.29, 0.26);
    g.add(skull);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 6), blackMat);
    tail.rotation.x = -Math.PI / 2;
    tail.position.set(0, 0.56, -0.32);
    g.add(tail);
  } else if (vipStyle === 'mymelody') {
    // Capucha rosa pastel con largas orejitas de conejo y florecita blanca/amarilla
    const hoodMat = new THREE.MeshToonMaterial({ color: 0xff8fab });
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.33, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.65), hoodMat);
    hood.position.set(0, 1.11, -0.02);
    hood.rotation.x = -0.38;
    g.add(hood);
    [-1, 1].forEach(side => {
      const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.34, 8, 12), hoodMat);
      ear.position.set(side * 0.14, 1.54, -0.02);
      ear.rotation.z = side === 1 ? -0.35 : 0.12;
      ear.castShadow = true;
      g.add(ear);
    });
    // Florecita blanca con centro amarillo sobre la capucha
    const flCenter = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), yellowMat);
    flCenter.position.set(-0.20, 1.32, 0.24);
    g.add(flCenter);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const pet = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), whiteMat);
      pet.position.set(-0.20 + Math.cos(a) * 0.05, 1.32 + Math.sin(a) * 0.05, 0.23);
      g.add(pet);
    }
    const tail = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), whiteMat);
    tail.position.set(0, 0.56, -0.28);
    g.add(tail);
  } else if (vipStyle === 'hellokitty') {
    // Orejitas puntiagudas blancas + icónico lazo rojo + naricita amarilla + bigotitos
    const redMat = new THREE.MeshToonMaterial({ color: 0xe63946 });
    [-1, 1].forEach(side => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.22, 10), whiteMat);
      ear.position.set(side * 0.21, 1.36, 0);
      ear.rotation.z = -side * 0.28;
      ear.castShadow = true;
      g.add(ear);
      // Bigotitos
      [-0.035, 0, 0.035].forEach(wy => {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.11, 6), blackMat);
        w.rotation.z = Math.PI / 2 + side * (wy * 4);
        w.position.set(side * 0.27, 1.07 + wy, 0.18);
        g.add(w);
      });
    });
    // Naricita amarilla ovalada
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), yellowMat);
    nose.scale.set(1.3, 0.85, 0.7);
    nose.position.set(0, 1.07, 0.305);
    g.add(nose);
    // Lazo rojo icónico en su oreja izquierda
    const bowC = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), redMat);
    bowC.position.set(-0.20, 1.33, 0.14);
    const bowL = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 10), redMat);
    bowL.scale.set(1.2, 0.85, 0.6);
    bowL.position.set(-0.28, 1.36, 0.14);
    const bowR = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 10), redMat);
    bowR.scale.set(1.2, 0.85, 0.6);
    bowR.position.set(-0.12, 1.30, 0.14);
    g.add(bowC, bowL, bowR);
    // Peto azul con botones amarillos
    const overall = new THREE.Mesh(new THREE.SphereGeometry(0.29, 16, 14), new THREE.MeshToonMaterial({ color: 0x3b82f6 }));
    overall.scale.set(1.01, 0.82, 0.93);
    overall.position.y = 0.58;
    g.add(overall);
  } else if (vipStyle === 'tuxedosam') {
    // Barriguita blanca + pico amarillo + pajarita roja + gorrito marinero blanco
    const redMat = new THREE.MeshToonMaterial({ color: 0xe63946 });
    const navyMat = new THREE.MeshToonMaterial({ color: 0x1d4ed8 });
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 14), whiteMat);
    belly.scale.set(0.95, 1.05, 0.58);
    belly.position.set(0, 0.63, 0.17);
    g.add(belly);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.12, 10), yellowMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 1.06, 0.34);
    g.add(beak);
    // Pajarita roja elegante
    const bMid = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), redMat);
    bMid.position.set(0, 0.86, 0.27);
    [-1, 1].forEach(s => {
      const wing = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.11, 8), redMat);
      wing.rotation.z = s * Math.PI / 2;
      wing.position.set(s * 0.065, 0.86, 0.27);
      g.add(wing);
    });
    g.add(bMid);
    // Gorrito marinero blanco con cinta azul
    const hatBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.10, 16), whiteMat);
    hatBase.position.set(0, 1.43, 0.02);
    const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.04, 16), navyMat);
    hatBand.position.set(0, 1.39, 0.02);
    g.add(hatBase, hatBand);
  } else if (!vipStyle) {
    const style = customerDef?.earStyle || 'round';
    const innerEarMat = new THREE.MeshToonMaterial({ color: 0xffc2d1 });
    [-1, 1].forEach(side => {
      let ear;
      if (style === 'tall') {
        ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.24, 6, 10), bodyMat);
        ear.position.set(side * 0.14, 1.46, -0.02);
        ear.rotation.z = -side * 0.15;
      } else if (style === 'floppy') {
        ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.19, 6, 10), bodyMat);
        ear.position.set(side * 0.31, 1.07, 0);
        ear.rotation.z = side * 0.38;
      } else if (style === 'pointy') {
        ear = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.22, 10), bodyMat);
        ear.position.set(side * 0.18, 1.38, 0);
        ear.rotation.z = -side * 0.22;
      } else {
        const r = style === 'biground' ? 0.135 : 0.10;
        ear = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 12), bodyMat);
        ear.position.set(side * 0.23, 1.34, 0);
        const inn = new THREE.Mesh(new THREE.SphereGeometry(r * 0.58, 10, 10), innerEarMat);
        inn.position.set(side * 0.23, 1.34, r * 0.52);
        g.add(inn);
      }
      ear.castShadow = true;
      g.add(ear);
    });
    const tail = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), bellyMat);
    tail.position.set(0, 0.56, -0.27);
    g.add(tail);
  }

  // Indicador flotante sobre la cabeza:
  // - Esperando pedido: diamante dorado (o corona VIP morada/dorada)
  // - Comiendo: corazón rosa/dorado flotante
  if (status !== 'portrait') {
    if (status === 'eating') {
      const heart = createFloatingHeartMesh(THREE, customerDef?.isVip ? 0xffb703 : 0xff6b9d);
      heart.position.y = 1.78;
      heart.name = 'orderBadge';
      g.add(heart);
    } else if (customerDef?.isVip) {
      const crown = new THREE.Group();
      const baseC = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.08, 6), yellowMat);
      crown.add(baseC);
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), new THREE.MeshToonMaterial({ color: 0xc084fc, emissive: 0x9333ea, emissiveIntensity: 0.35 }));
      gem.position.y = 0.08;
      crown.add(gem);
      crown.position.y = 1.80;
      crown.name = 'orderBadge';
      g.add(crown);
    } else {
      const badge = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), new THREE.MeshToonMaterial({ color: 0xffc83d, emissive: 0xffa600, emissiveIntensity: 0.2 }));
      badge.position.y = 1.75;
      badge.name = 'orderBadge';
      g.add(badge);
    }
  }

  return g;
}

// =========================================================================
// HUERTO DE LA TERRAZA JARDÍN (SEMILLAS, CULTIVOS 3D Y RECETAS VINCULADAS)
// =========================================================================

export const GARDEN_PLOTS_CONFIG = [
  { index: 0, name: 'Maceta 1 (Incluida)', cost: 0, currency: 'puddings', x: -2.05, z: -1.45 },
  { index: 1, name: 'Maceta 2 de Madera', cost: 24000, currency: 'puddings', x: 2.05, z: -1.45 },
  { index: 2, name: 'Maceta 3 Dorada', cost: 6, currency: 'golden', x: -2.05, z: 0.05 },
  { index: 3, name: 'Maceta 4 Dorada', cost: 10, currency: 'golden', x: 2.05, z: 0.05 },
  { index: 4, name: 'Maceta 5 Diamante', cost: 5, currency: 'diamond', x: -2.05, z: 1.55 },
  { index: 5, name: 'Maceta 6 Diamante', cost: 10, currency: 'diamond', x: 2.05, z: 1.55 }
];

export const GARDEN_CROPS_CATALOG = [
  {
    id: 'crop_strawberry',
    name: 'Fresas Dulces',
    fertilizerCost: 1,
    icon: '🍓',
    ingredientName: 'Fresa Fresca',
    unlockCost: 6000,
    unlockCurrency: 'puddings',
    seedCost: 400,
    seedCurrency: 'puddings',
    growSeconds: 300, // 5 minutos
    yieldQty: 2,
    recipeId: 'recipe_garden_strawberry_tart',
    fruitColor: 0xef4444,
    leafColor: 0x4ade80,
    desc: 'Fresas jugosas y dulces (5 min). Al cosecharlas desbloquean la Tarta de Fresas del Huerto.'
  },
  {
    id: 'crop_matcha',
    name: 'Hojas de Matcha',
    fertilizerCost: 1,
    icon: '🍵',
    ingredientName: 'Hoja de Matcha',
    unlockCost: 18000,
    unlockCurrency: 'puddings',
    seedCost: 900,
    seedCurrency: 'puddings',
    growSeconds: 1500, // 25 minutos
    yieldQty: 2,
    recipeId: 'recipe_garden_matcha_mochi',
    fruitColor: 0x65a30d,
    leafColor: 0x84cc16,
    desc: 'Brotes de té verde japonés (25 min). Al cosecharlos desbloquean el Mochi de Matcha Fresco.'
  },
  {
    id: 'crop_vanilla',
    name: 'Vainilla & Miel',
    fertilizerCost: 2,
    icon: '🌼',
    ingredientName: 'Flor de Vainilla',
    unlockCost: 42000,
    unlockCurrency: 'puddings',
    seedCost: 1800,
    seedCurrency: 'puddings',
    growSeconds: 5400, // 1 hora 30 min
    yieldQty: 2,
    recipeId: 'recipe_garden_creme_brulee',
    fruitColor: 0xfef08a,
    leafColor: 0x4ade80,
    desc: 'Flores aromáticas de vainilla dorada (1h 30m). Desbloquean la Crème Brûlée de Vainilla.'
  },
  {
    id: 'crop_cocoa',
    name: 'Cacao Artesanal',
    fertilizerCost: 3,
    icon: '🍫',
    ingredientName: 'Grano de Cacao',
    unlockCost: 6,
    unlockCurrency: 'golden',
    seedCost: 3200,
    seedCurrency: 'puddings',
    growSeconds: 14400, // 4 horas
    yieldQty: 2,
    recipeId: 'recipe_garden_choco_lava',
    fruitColor: 0x7c3f18,
    leafColor: 0x22c55e,
    desc: 'Mazorcas de cacao puro (4h). Desbloqueo con 🌟; semillas con 🍮. Desbloquean el Volcán de Chocolate.'
  },
  {
    id: 'crop_starfruit',
    name: 'Fruta Estrella Dorada',
    fertilizerCost: 3,
    icon: '⭐',
    ingredientName: 'Fruta Estrella',
    unlockCost: 12,
    unlockCurrency: 'golden',
    seedCost: 2,
    seedCurrency: 'golden',
    growSeconds: 28800, // 8 horas
    yieldQty: 2,
    recipeId: 'recipe_garden_star_pudding',
    fruitColor: 0xfbbf24,
    leafColor: 0x34d399,
    desc: 'Cultivo Supremo 🌟 (8h): desbloqueo y semillas con 🌟. Desbloquea el Pudin Celestial de Estrella.'
  },
  {
    id: 'crop_candycane',
    name: 'Menta de Caramelo',
    fertilizerCost: 1,
    icon: '🍬',
    ingredientName: 'Bastón de Caramelo',
    seasonal: 'xmas_2026',
    seasonalLabel: 'Navidad (hasta 31 Ene)',
    unlockCost: 3500,
    unlockCurrency: 'puddings',
    seedCost: 600,
    seedCurrency: 'puddings',
    altSeedCost: 1,
    altSeedCurrency: 'golden',
    altSeedQty: 2,
    growSeconds: 900, // 15 minutos
    yieldQty: 2,
    recipeId: 'recipe_xmas_candycane_cocoa',
    fruitColor: 0xef4444,
    leafColor: 0x16a34a,
    desc: 'Cultivo navideño de temporada (15 min, solo plantable hasta el 31 de enero). Al cosecharlo desbloquea la Galleta Bastón de Caramelo.'
  }
];

// Parcela / macetero elevado 3D para el Huerto en el Jardín
export function createGardenPlotMesh(THREE, plotState, cropDef, progress = 0) {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshToonMaterial({ color: 0xb37444 });
  const darkWoodMat = new THREE.MeshToonMaterial({ color: 0x875128 });
  const soilMat = new THREE.MeshToonMaterial({ color: plotState?.watered ? 0x4b2e19 : 0x6b4226 });

  // Caja de madera elevada del huerto
  const box = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.34, 0.96), woodMat);
  box.position.y = 0.17;
  box.castShadow = true;
  box.receiveShadow = true;
  g.add(box);

  // Bordes superiores de madera
  const rim = new THREE.Mesh(new THREE.BoxGeometry(1.40, 0.07, 1.04), darkWoodMat);
  rim.position.y = 0.34;
  rim.castShadow = true;
  g.add(rim);

  // Tierra fértil
  const soil = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.08, 0.86), soilMat);
  soil.position.y = 0.35;
  soil.receiveShadow = true;
  g.add(soil);

  // Área táctil invisible generosa para facilitar el toque en móvil
  const hitbox = new THREE.Mesh(new THREE.BoxGeometry(1.48, 1.15, 1.12), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  hitbox.position.y = 0.58;
  g.add(hitbox);

  if (!plotState || !cropDef) {
    // Cartelito pequeño de parcela libre
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.32, 8), darkWoodMat);
    post.position.set(0.42, 0.50, -0.24);
    g.add(post);
    const sign = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.04), new THREE.MeshToonMaterial({ color: 0xfff3d4 }));
    sign.position.set(0.42, 0.64, -0.24);
    g.add(sign);
    return g;
  }

  const leafMat = new THREE.MeshToonMaterial({ color: cropDef.leafColor || 0x4ade80 });
  const fruitMat = new THREE.MeshToonMaterial({
    color: cropDef.fruitColor || 0xef4444,
    emissive: cropDef.id === 'crop_starfruit' ? 0xf59e0b : 0x000000,
    emissiveIntensity: cropDef.id === 'crop_starfruit' ? 0.35 : 0
  });

  const plantSpots = [[-0.32, -0.14], [0.32, -0.14], [-0.32, 0.16], [0.32, 0.16], [0, 0.02]];
  const clamped = Math.max(0, Math.min(1, progress));
  const scale = 0.35 + clamped * 0.65;

  plantSpots.forEach(([px, pz], idx) => {
    const pg = new THREE.Group();
    pg.position.set(px, 0.39, pz);

    // Tallo / brote
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.032, 0.24 * scale, 8), leafMat);
    stem.position.y = 0.12 * scale;
    pg.add(stem);

    // Hojas
    [-1, 1].forEach(side => {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.095 * scale, 10, 8), leafMat);
      leaf.scale.set(1.3, 0.45, 0.85);
      leaf.position.set(side * 0.085 * scale, 0.18 * scale, 0);
      leaf.rotation.z = -side * 0.35;
      pg.add(leaf);
    });

    // Arbusto frondoso cuando supera el 45%
    if (clamped >= 0.45) {
      const bush = new THREE.Mesh(new THREE.SphereGeometry(0.14 * scale, 12, 10), leafMat);
      bush.scale.set(1.1, 0.85, 1.1);
      bush.position.y = 0.24 * scale;
      bush.castShadow = true;
      pg.add(bush);
    }

    // Frutos visibles cuando está listo (>= 100%)
    if (clamped >= 1) {
      if (cropDef.id === 'crop_candycane') {
        const whiteCaneMat = new THREE.MeshToonMaterial({ color: 0xffffff });
        const redCaneMat = new THREE.MeshToonMaterial({ color: 0xef4444 });
        const stemC = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.24, 10), redCaneMat);
        stemC.position.set(idx % 2 === 0 ? 0.05 : -0.05, 0.36, 0.04);
        const stripeC = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.06, 10), whiteCaneMat);
        stripeC.position.set(idx % 2 === 0 ? 0.05 : -0.05, 0.38, 0.04);
        const hookC = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.028, 8, 12, Math.PI), whiteCaneMat);
        hookC.position.set((idx % 2 === 0 ? 0.05 : -0.05) + 0.055, 0.47, 0.04);
        pg.add(stemC, stripeC, hookC);
      } else {
        const fruitGeo = cropDef.id === 'crop_starfruit'
          ? new THREE.OctahedronGeometry(0.085, 0)
          : new THREE.SphereGeometry(0.072, 10, 10);
        const fruit = new THREE.Mesh(fruitGeo, fruitMat);
        fruit.position.set((idx % 2 === 0 ? 0.06 : -0.06), 0.34, 0.05);
        fruit.castShadow = true;
        pg.add(fruit);
      }
    }

    g.add(pg);
  });

  // Destello flotante dorado cuando está listo para cosechar
  if (clamped >= 1) {
    const spark = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.11, 0),
      new THREE.MeshToonMaterial({ color: 0xffe066, emissive: 0xffaa00, emissiveIntensity: 0.4 })
    );
    spark.position.y = 1.05;
    spark.name = 'harvestSpark';
    g.add(spark);
  } else if (!plotState.watered) {
    // Gota de agua 3D flotante cuando la maceta se puede regar (tocarla riega al instante)
    const dropGroup = new THREE.Group();
    dropGroup.name = 'waterDrop';
    dropGroup.position.set(0, 1.22, 0);
    const dropMat = new THREE.MeshToonMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.28 });
    const dropBot = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 14), dropMat);
    const dropTop = new THREE.Mesh(new THREE.ConeGeometry(0.145, 0.24, 14), dropMat);
    dropTop.position.y = 0.16;
    const dropShine = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    dropShine.position.set(-0.055, 0.04, 0.115);
    const dropRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.018, 8, 20),
      new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.85 })
    );
    dropRing.rotation.x = Math.PI / 2;
    dropRing.position.y = -0.06;
    // Área táctil generosa para tocar la gota fácilmente
    const dropHit = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 10, 10),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    dropGroup.add(dropBot, dropTop, dropShine, dropRing, dropHit);
    dropGroup.userData.isWaterDrop = true;
    dropGroup.traverse(o => { o.userData.isWaterDrop = true; });
    g.add(dropGroup);
  }

  return g;
}

// =========================================================================
// LIBRO DE AMISTAD VIP (PROGRESIÓN, RECOMPENSAS Y MODELOS 3D EXCLUSIVOS)
// =========================================================================

export function getVipFriendshipXpForQuality(qualityId) {
  if (qualityId === 'masterpiece' || qualityId === 'perfect') return 20;
  if (qualityId === 'great') return 14;
  if (qualityId === 'good') return 9;
  return 3;
}

export const VIP_FRIENDSHIP_MILESTONES = {
  pochacco: [
    { level: 1, xp: 30, type: 'furniture', rewardId: 'vip_portrait_pochacco', icon: '🖼️', name: 'Cuadro Retrato de Pochacco', desc: 'Cuadro 3D con el retrato firmado de Pochacco para decorar tus salas.' },
    { level: 2, xp: 85, type: 'furniture', rewardId: 'vip_plush_pochacco', icon: '🧸', name: 'Peluche de Pochacco', desc: 'Adorable peluche 3D de Pochacco sobre un cojín mullido.' },
    { level: 3, xp: 165, type: 'cloth', rewardId: 'vip_hat_pochacco', icon: '🐶', name: 'Orejas y Cinta de Pochacco', desc: 'Accesorio exclusivo para Pompompurin con las orejitas negras y cinta deportiva.' },
    { level: 4, xp: 270, type: 'miniature', rewardId: 'pochacco', icon: '✨', name: 'Miniatura Interactiva de Pochacco', desc: 'Pochacco en miniatura te acompaña en la cafetería y salta de alegría al tocarlo.' }
  ],
  cinnamoroll: [
    { level: 1, xp: 30, type: 'furniture', rewardId: 'vip_portrait_cinnamoroll', icon: '🖼️', name: 'Cuadro Retrato de Cinnamoroll', desc: 'Cuadro 3D celestial con el retrato de Cinnamoroll.' },
    { level: 2, xp: 85, type: 'furniture', rewardId: 'vip_plush_cinnamoroll', icon: '🧸', name: 'Peluche de Cinnamoroll', desc: 'Peluche 3D esponjoso de Cinnamoroll con sus orejas nube.' },
    { level: 3, xp: 165, type: 'cloth', rewardId: 'vip_hat_cinnamoroll', icon: '☁️', name: 'Diadema Nube de Cinnamoroll', desc: 'Orejas largas blancas y lazo celeste para Pompompurin.' },
    { level: 4, xp: 270, type: 'miniature', rewardId: 'cinnamoroll', icon: '✨', name: 'Miniatura Interactiva de Cinnamoroll', desc: 'Cinnamoroll en miniatura flota feliz en tu sala e interactúa al tocarlo.' }
  ],
  keroppi: [
    { level: 1, xp: 30, type: 'furniture', rewardId: 'vip_portrait_keroppi', icon: '🖼️', name: 'Cuadro Retrato de Keroppi', desc: 'Cuadro 3D primaveral con la sonrisa de Keroppi.' },
    { level: 2, xp: 85, type: 'furniture', rewardId: 'vip_plush_keroppi', icon: '🧸', name: 'Peluche de Keroppi', desc: 'Peluche 3D de Keroppi con su camiseta a rayas y pajarita roja.' },
    { level: 3, xp: 165, type: 'cloth', rewardId: 'vip_hat_keroppi', icon: '🐸', name: 'Gorrito Rana de Keroppi', desc: 'Gorrito verde súper simpático con los ojitos de Keroppi para Pompompurin.' },
    { level: 4, xp: 270, type: 'miniature', rewardId: 'keroppi', icon: '✨', name: 'Miniatura Interactiva de Keroppi', desc: 'Keroppi en miniatura da saltitos en tu cafetería y te regala pudines.' }
  ],
  kuromi: [
    { level: 1, xp: 30, type: 'furniture', rewardId: 'vip_portrait_kuromi', icon: '🖼️', name: 'Cuadro Retrato de Kuromi', desc: 'Cuadro 3D estilo gótico-pastel con el retrato de Kuromi.' },
    { level: 2, xp: 85, type: 'furniture', rewardId: 'vip_plush_kuromi', icon: '🧸', name: 'Peluche de Kuromi', desc: 'Peluche 3D de Kuromi con su capucha de bufón y pompones rosas.' },
    { level: 3, xp: 165, type: 'cloth', rewardId: 'vip_hat_kuromi', icon: '😈', name: 'Capucha Bufón de Kuromi', desc: 'La icónica capucha negra con pompones y calavera rosa para Pompompurin.' },
    { level: 4, xp: 270, type: 'miniature', rewardId: 'kuromi', icon: '✨', name: 'Miniatura Interactiva de Kuromi', desc: 'Kuromi en miniatura vigila tu cafetería con estilo rebelde y te anima al tocarla.' }
  ],
  badtzmaru: [
    { level: 1, xp: 30, type: 'furniture', rewardId: 'vip_portrait_badtzmaru', icon: '🖼️', name: 'Cuadro Retrato de Badtz-Maru', desc: 'Cuadro 3D súper cool con el retrato de Badtz-Maru.' },
    { level: 2, xp: 85, type: 'furniture', rewardId: 'vip_plush_badtzmaru', icon: '🧸', name: 'Peluche de Badtz-Maru', desc: 'Peluche 3D de Badtz-Maru con sus 4 mechones en punta.' },
    { level: 3, xp: 165, type: 'cloth', rewardId: 'vip_hat_badtzmaru', icon: '🐧', name: 'Corona Rebelde de Badtz-Maru', desc: 'Gorro negro con mechones en punta y estrella dorada para Pompompurin.' },
    { level: 4, xp: 270, type: 'miniature', rewardId: 'badtzmaru', icon: '✨', name: 'Miniatura Interactiva de Badtz-Maru', desc: 'Badtz-Maru en miniatura te acompaña en la sala con frases traviesas.' }
  ],
  mymelody: [
    { level: 1, xp: 30, type: 'furniture', rewardId: 'vip_portrait_mymelody', icon: '🖼️', name: 'Cuadro Retrato de My Melody', desc: 'Cuadro 3D dulcísimo con el retrato firmado de My Melody.' },
    { level: 2, xp: 85, type: 'furniture', rewardId: 'vip_plush_mymelody', icon: '🧸', name: 'Peluche de My Melody', desc: 'Adorable peluche 3D de My Melody con su capucha rosa pastel.' },
    { level: 3, xp: 165, type: 'cloth', rewardId: 'vip_hat_mymelody', icon: '🐰', name: 'Capucha Rosa de My Melody', desc: 'Capucha 3D rosa con orejitas de conejo y florecita blanca para Purin.' },
    { level: 4, xp: 270, type: 'miniature', rewardId: 'mymelody', icon: '✨', name: 'Miniatura Interactiva de My Melody', desc: 'My Melody en miniatura te acompaña en la sala con frases dulces.' }
  ],
  hellokitty: [
    { level: 1, xp: 30, type: 'furniture', rewardId: 'vip_portrait_hellokitty', icon: '🖼️', name: 'Cuadro Retrato de Hello Kitty', desc: 'Cuadro 3D icónico con el retrato de Hello Kitty.' },
    { level: 2, xp: 85, type: 'furniture', rewardId: 'vip_plush_hellokitty', icon: '🧸', name: 'Peluche de Hello Kitty', desc: 'Peluche 3D de Hello Kitty con su lazo rojo y peto azul.' },
    { level: 3, xp: 165, type: 'cloth', rewardId: 'vip_hat_hellokitty', icon: '🎀', name: 'Diadema Lazo de Hello Kitty', desc: 'Orejitas blancas y el famoso lazo rojo de Hello Kitty para Purin.' },
    { level: 4, xp: 270, type: 'miniature', rewardId: 'hellokitty', icon: '✨', name: 'Miniatura Interactiva de Hello Kitty', desc: 'Hello Kitty en miniatura te acompaña en la sala con frases cariñosas.' }
  ],
  tuxedosam: [
    { level: 1, xp: 30, type: 'furniture', rewardId: 'vip_portrait_tuxedosam', icon: '🖼️', name: 'Cuadro Retrato de Tuxedosam', desc: 'Cuadro 3D marinero con el retrato de Tuxedosam.' },
    { level: 2, xp: 85, type: 'furniture', rewardId: 'vip_plush_tuxedosam', icon: '🧸', name: 'Peluche de Tuxedosam', desc: 'Peluche 3D de Tuxedosam con su pajarita roja y gorrito marinero.' },
    { level: 3, xp: 165, type: 'cloth', rewardId: 'vip_hat_tuxedosam', icon: '⛵', name: 'Gorrito Marinero de Tuxedosam', desc: 'Elegante gorrito marinero blanco con cinta azul de Tuxedosam.' },
    { level: 4, xp: 270, type: 'miniature', rewardId: 'tuxedosam', icon: '✨', name: 'Miniatura Interactiva de Tuxedosam', desc: 'Tuxedosam en miniatura te acompaña en la sala con estilo elegante.' }
  ],
  piplup: [
    { level: 1, xp: 30, type: 'furniture', rewardId: 'vip_portrait_piplup', icon: '🖼️', name: 'Cuadro Retrato de Piplup', desc: 'Cuadro 3D invernal con el retrato de Piplup.' },
    { level: 2, xp: 85, type: 'furniture', rewardId: 'vip_plush_piplup', icon: '🧸', name: 'Peluche de Piplup', desc: 'Adorable peluche 3D esponjoso de Piplup sobre cojín azul.' },
    { level: 3, xp: 165, type: 'cloth', rewardId: 'vip_hat_piplup', icon: '🐧', name: 'Gorrito Pingüino de Piplup', desc: 'Gorrito azul con la cresta celeste y piquito amarillo de Piplup para Purin.' },
    { level: 4, xp: 270, type: 'miniature', rewardId: 'piplup', icon: '✨', name: 'Miniatura Interactiva de Piplup', desc: 'Piplup en miniatura te acompaña en la sala con energía helada.' }
  ],
  hollow_knight: [
    { level: 1, xp: 30, type: 'furniture', rewardId: 'vip_portrait_hollow_knight', icon: '🖼️', name: 'Cuadro Retrato de El Caballerito', desc: 'Cuadro 3D solemne con el retrato de El Caballerito.' },
    { level: 2, xp: 85, type: 'furniture', rewardId: 'vip_plush_hollow_knight', icon: '🧸', name: 'Peluche de El Caballerito', desc: 'Peluche 3D de El Caballerito con su capa gris y cuernos marfil.' },
    { level: 3, xp: 165, type: 'cloth', rewardId: 'vip_hat_hollow_knight', icon: '⚔️', name: 'Cuernos Vasija de El Caballerito', desc: 'Máscara y cuernos marfil curvos de El Caballerito para Pompompurin.' },
    { level: 4, xp: 270, type: 'miniature', rewardId: 'hollow_knight', icon: '✨', name: 'Miniatura Interactiva de El Caballerito', desc: 'El Caballerito en miniatura custodia tu cafetería en silencio.' }
  ]
};

// Cuadro 3D con retrato pintado en canvas del cliente VIP (sobre caballete elegante)
export function createVipPortraitMesh(THREE, vipDef, vipThumbUrl = null) {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshToonMaterial({ color: 0x8b5a2b });
  const goldMat = new THREE.MeshToonMaterial({ color: 0xe6b84c });

  // Caballete de madera elegante
  [-0.30, 0.30].forEach(lx => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 1.35, 8), woodMat);
    leg.position.set(lx, 0.65, 0.04);
    leg.rotation.x = -0.10;
    leg.rotation.z = lx > 0 ? 0.08 : -0.08;
    leg.castShadow = true;
    g.add(leg);
  });
  const backLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.036, 1.25, 8), woodMat);
  backLeg.position.set(0, 0.58, -0.26);
  backLeg.rotation.x = 0.36;
  g.add(backLeg);
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.06, 0.12), woodMat);
  shelf.position.set(0, 0.58, 0.08);
  g.add(shelf);

  // Marco dorado del cuadro
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.96, 0.07), goldMat);
  frame.position.set(0, 1.06, 0.02);
  frame.rotation.x = -0.10;
  frame.castShadow = true;
  g.add(frame);

  // Retrato 2D kawaii pintado en canvas (con render 3D real del VIP)
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 300;
  const ctx = cv.getContext('2d');
  const bgMap = {
    pochacco: ['#FFE4E6', '#FECDD3'],
    cinnamoroll: ['#E0F2FE', '#BAE6FD'],
    keroppi: ['#DCFCE7', '#BBF7D0'],
    kuromi: ['#F3E8FF', '#E9D5FF'],
    badtzmaru: ['#FEF3C7', '#E5E7EB'],
    mymelody: ['#FFE4F2', '#FBCFE8'],
    hellokitty: ['#FFF1F2', '#FECDD3'],
    tuxedosam: ['#E0F2FE', '#DBEAFE'],
    piplup: ['#E0F2FE', '#93C5FD'],
    hollow_knight: ['#E2E8F0', '#CBD5E1']
  };
  const [c1, c2] = bgMap[vipDef?.id] || ['#FFF3D4', '#FFE4B5'];

  const drawPortraitBase = (portraitImg = null) => {
    const gr = ctx.createLinearGradient(0, 0, 0, 300);
    gr.addColorStop(0, c1); gr.addColorStop(1, c2);
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, 256, 300);

    // Halo circular
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.beginPath(); ctx.arc(128, 130, 86, 0, Math.PI * 2); ctx.fill();

    if (portraitImg) {
      ctx.save();
      ctx.beginPath(); ctx.arc(128, 130, 84, 0, Math.PI * 2); ctx.clip();
      ctx.drawImage(portraitImg, 44, 46, 168, 168);
      ctx.restore();
    } else {
      ctx.font = '88px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(vipDef?.icon || '👑', 128, 132);
    }

    ctx.fillStyle = '#4A2618';
    ctx.font = 'bold 26px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(vipDef?.name || 'VIP', 128, 244);
    ctx.fillStyle = '#8D5B3C';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('★ AMIGO VIP SMORS ★', 128, 272);
  };

  drawPortraitBase(null);
  const tex = new THREE.CanvasTexture(cv);
  if (vipThumbUrl && typeof Image !== 'undefined') {
    const img = new Image();
    img.onload = () => {
      drawPortraitBase(img);
      tex.needsUpdate = true;
    };
    img.src = vipThumbUrl;
  }

  const art = new THREE.Mesh(
    new THREE.PlaneGeometry(0.70, 0.84),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  art.position.set(0, 1.06, 0.06);
  art.rotation.x = -0.10;
  g.add(art);

  return g;
}

// Peluche 3D coleccionable del cliente VIP sobre un cojín pastel
export function createVipPlushieMesh(THREE, vipDef) {
  const g = new THREE.Group();
  const cushion = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.40, 0.14, 20),
    new THREE.MeshToonMaterial({ color: vipDef?.scarfColor || 0xffc8dd })
  );
  cushion.position.y = 0.07;
  cushion.castShadow = true;
  cushion.receiveShadow = true;
  g.add(cushion);

  const mini = createCustomerMesh(THREE, vipDef, 'waiting');
  const badge = mini.getObjectByName('orderBadge');
  if (badge) mini.remove(badge);
  mini.scale.setScalar(0.62);
  mini.position.y = -0.12;
  g.add(mini);
  return g;
}

// Gorro / accesorio de cabeza 3D exclusivo para Pompompurin
export function createVipHatMesh(THREE, hatId) {
  const g = new THREE.Group();
  const blackMat = new THREE.MeshToonMaterial({ color: 0x201f26 });
  const whiteMat = new THREE.MeshToonMaterial({ color: 0xffffff });
  const pinkMat = new THREE.MeshToonMaterial({ color: 0xff7eb6 });
  const redMat = new THREE.MeshToonMaterial({ color: 0xe63946 });
  const skyMat = new THREE.MeshToonMaterial({ color: 0x7dd3fc });
  const greenMat = new THREE.MeshToonMaterial({ color: 0x7ed957 });
  const goldMat = new THREE.MeshToonMaterial({ color: 0xffcf33 });

  if (hatId === 'vip_hat_pochacco') {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.065, 10, 24), redMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.05;
    g.add(band);
    [-1, 1].forEach(side => {
      const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.28, 8, 12), blackMat);
      ear.position.set(side * 0.48, 0.10, -0.02);
      ear.rotation.z = side * 0.50;
      g.add(ear);
    });
  } else if (hatId === 'vip_hat_cinnamoroll') {
    const bow = new THREE.Mesh(new THREE.SphereGeometry(0.10, 10, 10), skyMat);
    bow.position.set(0, 0.20, 0.14);
    g.add(bow);
    [-1, 1].forEach(side => {
      const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.42, 8, 12), whiteMat);
      ear.position.set(side * 0.56, 0.12, -0.02);
      ear.rotation.z = side * 1.05;
      g.add(ear);
    });
  } else if (hatId === 'vip_hat_keroppi') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.50, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), greenMat);
    cap.position.y = 0.02;
    g.add(cap);
    [-0.22, 0.22].forEach(sx => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 14), whiteMat);
      eye.position.set(sx, 0.36, 0.14);
      g.add(eye);
      const pup = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), blackMat);
      pup.position.set(sx, 0.37, 0.27);
      g.add(pup);
    });
  } else if (hatId === 'vip_hat_kuromi') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.51, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), blackMat);
    cap.position.y = 0.02;
    g.add(cap);
    [-1, 1].forEach(side => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.46, 12), blackMat);
      ear.position.set(side * 0.26, 0.52, -0.02);
      ear.rotation.z = -side * 0.30;
      g.add(ear);
      const pom = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), pinkMat);
      pom.position.set(side * 0.35, 0.74, -0.02);
      g.add(pom);
    });
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), pinkMat);
    skull.scale.set(1.15, 0.95, 0.45);
    skull.position.set(0, 0.24, 0.46);
    g.add(skull);
  } else if (hatId === 'vip_hat_mymelody') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.51, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.54), pinkMat);
    cap.position.y = 0.02;
    g.add(cap);
    [-1, 1].forEach(side => {
      const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.10, 0.42, 8, 12), pinkMat);
      ear.position.set(side * 0.22, 0.54, -0.02);
      ear.rotation.z = side === 1 ? -0.35 : 0.14;
      g.add(ear);
    });
    const flower = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), whiteMat);
    flower.position.set(-0.28, 0.30, 0.34);
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), goldMat);
    center.position.set(-0.28, 0.30, 0.41);
    g.add(flower, center);
  } else if (hatId === 'vip_hat_hellokitty') {
    [-1, 1].forEach(side => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.30, 10), whiteMat);
      ear.position.set(side * 0.34, 0.34, 0);
      ear.rotation.z = -side * 0.28;
      g.add(ear);
    });
    const bowC = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), redMat);
    bowC.position.set(-0.30, 0.32, 0.20);
    const bowL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), redMat);
    bowL.scale.set(1.25, 0.85, 0.65);
    bowL.position.set(-0.42, 0.36, 0.20);
    const bowR = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), redMat);
    bowR.scale.set(1.25, 0.85, 0.65);
    bowR.position.set(-0.18, 0.28, 0.20);
    g.add(bowC, bowL, bowR);
  } else if (hatId === 'vip_hat_tuxedosam') {
    const navyMat = new THREE.MeshToonMaterial({ color: 0x1d4ed8 });
    const hatBase = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.30, 0.22, 18), whiteMat);
    hatBase.position.y = 0.22;
    const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.08, 18), navyMat);
    hatBand.position.y = 0.14;
    const bow = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), redMat);
    bow.position.set(0, 0.14, 0.32);
    g.add(hatBase, hatBand, bow);
  } else if (hatId === 'vip_hat_piplup') {
    const deepBlueMat = new THREE.MeshToonMaterial({ color: 0x1d4ed8 });
    const yellowBeakMat = new THREE.MeshToonMaterial({ color: 0xfacc15 });
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.50, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), deepBlueMat);
    cap.position.y = 0.04;
    g.add(cap);
    // Cresta celeste de Piplup
    const crest = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), skyMat);
    crest.scale.set(1.15, 0.85, 0.72);
    crest.position.set(0, 0.42, 0.32);
    // Piquito amarillo frontal
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.18, 10), yellowBeakMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.16, 0.49);
    // Antifaz blanco en ambos lados
    [-0.18, 0.18].forEach(sx => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), whiteMat);
      eye.scale.set(1.0, 1.0, 0.45);
      eye.position.set(sx, 0.24, 0.43);
      const pup = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), blackMat);
      pup.position.set(sx, 0.24, 0.48);
      g.add(eye, pup);
    });
    g.add(crest, beak);
  } else if (hatId === 'vip_hat_hollow_knight') {
    const ivoryMat = new THREE.MeshToonMaterial({ color: 0xf8fafc });
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.055, 10, 24), new THREE.MeshToonMaterial({ color: 0x334155 }));
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.06;
    g.add(band);
    [-1, 1].forEach(side => {
      const hBase = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.28, 8, 12), ivoryMat);
      hBase.position.set(side * 0.36, 0.34, 0.0);
      hBase.rotation.z = -side * 0.52;
      const hTip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.32, 10), ivoryMat);
      hTip.position.set(side * 0.43, 0.60, 0.0);
      hTip.rotation.z = side * 0.20;
      g.add(hBase, hTip);
    });
    // Pequeña máscara frontal decorativa con ojos vacíos
    const miniMask = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), ivoryMat);
    miniMask.scale.set(1.15, 0.9, 0.35);
    miniMask.position.set(0, 0.19, 0.45);
    g.add(miniMask);
    [-0.065, 0.065].forEach(ex => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), blackMat);
      eye.scale.set(0.75, 1.25, 0.5);
      eye.position.set(ex, 0.19, 0.50);
      g.add(eye);
    });
  } else {
    // vip_hat_badtzmaru
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.18, 18), blackMat);
    cap.position.y = 0.10;
    g.add(cap);
    [-0.22, -0.08, 0.08, 0.22].forEach((sx, idx) => {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.085, idx === 1 || idx === 2 ? 0.34 : 0.26, 8), blackMat);
      sp.position.set(sx, 0.32, 0);
      sp.rotation.z = -sx * 1.4;
      g.add(sp);
    });
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), goldMat);
    star.position.set(0, 0.12, 0.46);
    g.add(star);
  }
  return g;
}

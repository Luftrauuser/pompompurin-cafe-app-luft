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
    unlockCost: 12000,
    unlockCurrency: 'puddings',
    cookCost: 1800,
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
    unlockCost: 28000,
    unlockCurrency: 'puddings',
    cookCost: 3500,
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
    unlockCost: 45000,
    unlockCurrency: 'puddings',
    cookCost: 5200,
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
    unlockCost: 85000,
    unlockCurrency: 'puddings',
    cookCost: 9500,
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
    unlockCost: 150000,
    unlockCurrency: 'puddings',
    cookCost: 16000,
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
    cookCost: 32000,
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
    cookCost: 48000,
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
    cookCost: 75000,
    difficulty: 5,
    tummy: 68,
    mood: 45,
    energy: 32,
    buffMult: 1.0,
    buffDuration: 150,
    requiresKitchen: true,
    speech: '¡Soufflé Dorado! ¡El manjar más lujoso de SMORS CAFE! ✨🍮👑'
  }
];

// Configuración de dificultad del minijuego de cocina según el nivel/precio de la receta
export function getCookingMinigameConfig(recipe) {
  const diff = Math.max(1, Math.min(5, recipe?.difficulty || 1));
  const configs = {
    1: {
      difficulty: 1,
      label: 'Fácil ⭐',
      steps: ['Batir ingredientes 🥣', 'Verter con cariño 🍮', 'Toque dulce ✨'],
      speed: 0.92,
      goodWidth: 0.34,
      perfectWidth: 0.14,
      movingTarget: false,
      wobble: 0
    },
    2: {
      difficulty: 2,
      label: 'Media ⭐⭐',
      steps: ['Tamizar y mezclar 🥄', 'Controlar el horno 🔥', 'Decorar con mimo 🎀'],
      speed: 1.28,
      goodWidth: 0.27,
      perfectWidth: 0.11,
      movingTarget: false,
      wobble: 0.12
    },
    3: {
      difficulty: 3,
      label: 'Chef ⭐⭐⭐',
      steps: ['Preparar ingredientes 🍓', 'Templar al punto 🍫', 'Montar con arte 🍨', 'Acabado gourmet ✨'],
      speed: 1.62,
      goodWidth: 0.22,
      perfectWidth: 0.088,
      movingTarget: true,
      wobble: 0.22
    },
    4: {
      difficulty: 4,
      label: 'Maestro ⭐⭐⭐⭐',
      steps: ['Mezcla cremosa 🍦', 'Batido rápido ⚡', 'Punto exacto ❄️', 'Topping exclusivo 🌟', 'Emplatado VIP 👑'],
      speed: 1.98,
      goodWidth: 0.175,
      perfectWidth: 0.072,
      movingTarget: true,
      wobble: 0.34
    },
    5: {
      difficulty: 5,
      label: 'Supremo ⭐⭐⭐⭐⭐',
      steps: ['Montar claras 🥚', 'Infusión dorada ✨', 'Subida en horno 🔥', 'Calor milimétrico 🌡️', 'Baño de oro 🌟', 'Firma del Chef 👑'],
      speed: 2.35,
      goodWidth: 0.145,
      perfectWidth: 0.060,
      movingTarget: true,
      wobble: 0.45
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
  { id: 'pose_wink', name: 'Guiño', icon: '😉', cost: 4500, currency: 'puddings' },
  { id: 'pose_jump', name: 'Salto', icon: '⭐', cost: 18000, currency: 'puddings' },
  { id: 'pose_hug_pudding', name: 'Abrazo Pudin', icon: '🍮', cost: 8, currency: 'golden' },
  { id: 'pose_idol', name: 'Idol VIP', icon: '🎤', cost: 15, currency: 'golden' }
];

export const PHOTO_BGS_CATALOG = [
  { id: 'bg_room', name: 'Tu Sala 3D', icon: '🏠', cost: 0, currency: 'puddings', hideRoom: false, color: null },
  { id: 'bg_pastel_pink', name: 'Rosa Algodón', icon: '🌸', cost: 3500, currency: 'puddings', hideRoom: true, color: '#FFDCEB' },
  { id: 'bg_mint_sky', name: 'Cielo Menta', icon: '☁️', cost: 12000, currency: 'puddings', hideRoom: true, color: '#D6F5EB' },
  { id: 'bg_sunset_gold', name: 'Atardecer', icon: '🌇', cost: 45000, currency: 'puddings', hideRoom: true, color: '#FFD9B3' },
  { id: 'bg_kpop_stage', name: 'Neón K-Pop', icon: '💜', cost: 10, currency: 'golden', hideRoom: true, color: '#2B1B4D' },
  { id: 'bg_starlight', name: 'Galaxia VIP', icon: '🌌', cost: 18, currency: 'golden', hideRoom: true, color: '#181A3D' }
];

export const PHOTO_FRAMES_CATALOG = [
  { id: 'frame_none', name: 'Sin marco', icon: '⬜', cost: 0, currency: 'puddings' },
  { id: 'frame_polaroid', name: 'Polaroid', icon: '🖼️', cost: 0, currency: 'puddings' },
  { id: 'frame_lace', name: 'Coquette', icon: '🎀', cost: 6000, currency: 'puddings' },
  { id: 'frame_magazine', name: 'Revista Idol', icon: '✨', cost: 9, currency: 'golden' },
  { id: 'frame_royal_gold', name: 'Real Dorado', icon: '👑', cost: 16, currency: 'golden' }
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
  { index: 0, name: 'Mesa 1 (Incluida)', cost: 0, currency: 'puddings', x: -1.85, z: -1.35, rotY: 0.35, clothColor: 0xffe4ec },
  { index: 1, name: 'Mesa 2 de Café', cost: 35000, currency: 'puddings', x: 1.85, z: -1.35, rotY: -0.35, clothColor: 0xfff0c2 },
  { index: 2, name: 'Mesa 3 Pastel', cost: 120000, currency: 'puddings', x: -1.85, z: 1.45, rotY: 0.25, clothColor: 0xdff5e3 },
  { index: 3, name: 'Mesa 4 VIP', cost: 380000, currency: 'puddings', x: 1.85, z: 1.45, rotY: -0.25, clothColor: 0xe6e0ff }
];

export const CAFE_CUSTOMERS_CATALOG = [
  { id: 'muffin', name: 'Muffin', title: 'Hámster Goloso', icon: '🐹', bodyColor: 0xf6d39c, bellyColor: 0xfff5e4, earStyle: 'round', scarfColor: 0xff8fab },
  { id: 'macaron', name: 'Macaron', title: 'Perrita Dulce', icon: '🐶', bodyColor: 0xf9e5d8, bellyColor: 0xffffff, earStyle: 'floppy', scarfColor: 0xf472b6 },
  { id: 'scone', name: 'Scone', title: 'Ratón Barista', icon: '🐭', bodyColor: 0xe5e7eb, bellyColor: 0xffffff, earStyle: 'biground', scarfColor: 0x60a5fa },
  { id: 'powder', name: 'Powder', title: 'Conejita Nube', icon: '🐰', bodyColor: 0xfff8f6, bellyColor: 0xffe4e6, earStyle: 'tall', scarfColor: 0xc084fc },
  { id: 'mint', name: 'Mint', title: 'Ranita Matcha', icon: '🐸', bodyColor: 0xa7e8bd, bellyColor: 0xecfdf5, earStyle: 'frog', scarfColor: 0xfbbf24 },
  { id: 'bagel', name: 'Bagel', title: 'Ardilla Feliz', icon: '🐿️', bodyColor: 0xd99b66, bellyColor: 0xfef3c7, earStyle: 'pointy', scarfColor: 0x34d399 }
];

// Calcula recompensas según receta, precisión del minijuego y racha de servicio
export function calculateCafeOrderReward(recipe, quality, streak = 0) {
  const diff = Math.max(1, Math.min(5, recipe?.difficulty || 1));
  const basePuddings = Math.max(2500, Math.round((recipe?.cookCost || 800) * 3.2 + diff * 3500));
  const qualityMultMap = {
    perfect: 2.0,
    great: 1.45,
    good: 1.0,
    burnt: 0.55
  };
  const qId = quality?.id || 'good';
  const qMult = qualityMultMap[qId] ?? 1.0;
  const streakBonus = 1 + Math.min(0.5, Math.max(0, streak) * 0.1);
  const puddings = Math.round(basePuddings * qMult * streakBonus);

  let diamonds = 0;
  if (qId === 'perfect') diamonds = 1 + Math.floor(diff / 2); // 1 a 3 diamantes
  else if (qId === 'great' && diff >= 2) diamonds = 1;

  let golden = 0;
  if (qId === 'perfect' && diff >= 4) golden = 1;

  return { puddings, diamonds, golden, qualityMult: qMult, streakBonus };
}

// Mesa de cafetería 3D para el Comedor
export function createDiningTableMesh(THREE, tableCfg) {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshToonMaterial({ color: 0xb97a4b });
  const clothMat = new THREE.MeshToonMaterial({ color: tableCfg?.clothColor || 0xffe4ec });
  const creamMat = new THREE.MeshToonMaterial({ color: 0xfff8eb });
  const goldMat = new THREE.MeshToonMaterial({ color: 0xf5c04a });

  // Base y pata central de la mesa
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.07, 16), woodMat);
  base.position.y = 0.035;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.64, 12), woodMat);
  leg.position.y = 0.36;
  leg.castShadow = true;
  g.add(leg);

  // Tablero con mantel pastel
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.09, 24), creamMat);
  top.position.y = 0.70;
  top.castShadow = true;
  top.receiveShadow = true;
  g.add(top);

  const cloth = new THREE.Mesh(new THREE.CylinderGeometry(0.635, 0.65, 0.13, 24), clothMat);
  cloth.position.y = 0.675;
  g.add(cloth);

  // Florero central kawaii
  const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.14, 12), goldMat);
  vase.position.set(0.18, 0.81, -0.14);
  g.add(vase);
  const flower = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), new THREE.MeshToonMaterial({ color: 0xff7aa2 }));
  flower.position.set(0.18, 0.91, -0.14);
  g.add(flower);

  // Silla acogedora detrás de la mesa (donde se sienta el cliente)
  const chair = new THREE.Group();
  chair.position.set(0, 0, -0.82);
  const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 16), clothMat);
  seat.position.y = 0.40;
  seat.castShadow = true;
  chair.add(seat);
  [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]].forEach(([lx, lz]) => {
    const cl = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.40, 8), woodMat);
    cl.position.set(lx, 0.20, lz);
    chair.add(cl);
  });
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.07), woodMat);
  back.position.set(0, 0.64, -0.23);
  back.castShadow = true;
  chair.add(back);
  g.add(chair);

  return g;
}

// Personaje 3D kawaii de cliente sentado en el Comedor
export function createCustomerMesh(THREE, customerDef) {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshToonMaterial({ color: customerDef?.bodyColor || 0xf6d39c });
  const bellyMat = new THREE.MeshToonMaterial({ color: customerDef?.bellyColor || 0xfff5e4 });
  const scarfMat = new THREE.MeshToonMaterial({ color: customerDef?.scarfColor || 0xff8fab });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x3b2314 });
  const blushMat = new THREE.MeshBasicMaterial({ color: 0xff9bb3 });

  // Torso sentado
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 14), bodyMat);
  torso.scale.set(1.0, 1.05, 0.92);
  torso.position.y = 0.64;
  torso.castShadow = true;
  g.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), bellyMat);
  belly.position.set(0, 0.62, 0.16);
  g.add(belly);

  // Bufanda / lazo
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.055, 10, 18), scarfMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 0.85;
  g.add(scarf);

  // Cabeza
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.29, 18, 16), bodyMat);
  head.scale.set(1.08, 0.96, 0.98);
  head.position.y = 1.08;
  head.castShadow = true;
  g.add(head);

  // Ojos y mofletes
  [-0.11, 0.11].forEach(sx => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), eyeMat);
    eye.position.set(sx, 1.10, 0.25);
    g.add(eye);
    const blush = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), blushMat);
    blush.scale.set(1.2, 0.65, 0.4);
    blush.position.set(sx * 1.55, 1.03, 0.23);
    g.add(blush);
  });

  // Orejas según especie
  const style = customerDef?.earStyle || 'round';
  [-1, 1].forEach(side => {
    let ear;
    if (style === 'tall') {
      ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.22, 6, 10), bodyMat);
      ear.position.set(side * 0.14, 1.44, -0.02);
      ear.rotation.z = -side * 0.15;
    } else if (style === 'floppy') {
      ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.18, 6, 10), bodyMat);
      ear.position.set(side * 0.30, 1.05, 0);
      ear.rotation.z = side * 0.35;
    } else if (style === 'pointy') {
      ear = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.20, 10), bodyMat);
      ear.position.set(side * 0.18, 1.36, 0);
      ear.rotation.z = -side * 0.22;
    } else if (style === 'frog') {
      ear = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 12), bodyMat);
      ear.position.set(side * 0.16, 1.34, 0.05);
    } else {
      const r = style === 'biground' ? 0.13 : 0.095;
      ear = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 12), bodyMat);
      ear.position.set(side * 0.22, 1.32, 0);
    }
    ear.castShadow = true;
    g.add(ear);
  });

  // Patitas apoyadas hacia la mesa
  [-0.18, 0.18].forEach(sx => {
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), bodyMat);
    paw.position.set(sx, 0.72, 0.24);
    g.add(paw);
  });

  // Indicador flotante de pedido (signo de exclamación dorado sobre la cabeza)
  const badge = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), new THREE.MeshToonMaterial({ color: 0xffc83d }));
  badge.position.y = 1.72;
  badge.name = 'orderBadge';
  g.add(badge);

  return g;
}

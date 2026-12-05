// =========================================================================
// SMORS CAFE — MÓDULO DE ESTANCIAS, AMPLIACIONES Y MUEBLES 3D PROCEDURALES
// =========================================================================

export const HOUSE_ROOMS_CATALOG = [
  {
    id: 'main',
    name: 'Salón Cafetería',
    shortName: 'Salón',
    icon: '🏠',
    desc: 'La estancia principal de SMORS CAFE donde empezó todo.',
    cost: 0,
    currency: 'puddings',
    defaultWall: 'wall_cream',
    defaultFloor: 'floor_oak',
    defaultWin: 'win_sunny'
  },
  {
    id: 'kitchen',
    name: 'Cocina Dulce',
    shortName: 'Cocina',
    icon: '🍳',
    desc: 'Espacio ideal para montar fogones, nevera, encimeras y preparar recetas.',
    cost: 25000,
    currency: 'puddings',
    defaultWall: 'wall_matcha',
    defaultFloor: 'floor_checker',
    defaultWin: 'win_sunny'
  },
  {
    id: 'dining',
    name: 'Comedor Cafetería',
    shortName: 'Comedor',
    icon: '🍽️',
    desc: 'Sala anexa a la Cocina para recibir clientes y servir pedidos. Incluye 1 mesa (ampliable hasta 4 mesas).',
    cost: 40000,
    currency: 'puddings',
    requiresRoom: 'kitchen',
    limitedDiningRoom: true,
    defaultWall: 'wall_cream',
    defaultFloor: 'floor_oak',
    defaultWin: 'win_sunny'
  },
  {
    id: 'bedroom',
    name: 'Dormitorio Nube',
    shortName: 'Dormitorio',
    icon: '🛏️',
    desc: 'Tu habitación acogedora para colocar la cama de Purin, tocador y armario.',
    cost: 85000,
    currency: 'puddings',
    defaultWall: 'wall_sky',
    defaultFloor: 'floor_pinkwood',
    defaultWin: 'win_starry'
  },
  {
    id: 'bathroom',
    name: 'Baño de Burbujas',
    shortName: 'Baño',
    icon: '🛁',
    desc: 'Relajante cuarto de baño para bañera de espuma, lavabo y toallas.',
    cost: 240000,
    currency: 'puddings',
    defaultWall: 'wall_strawberry',
    defaultFloor: 'floor_checker',
    defaultWin: 'win_sunset'
  },
  {
    id: 'garden',
    name: 'Jardín',
    shortName: 'Jardín',
    outdoor: true,
    icon: '🌸',
    desc: 'Jardín al aire libre para cultivar el huerto, flores, arcos y tardes de té.',
    cost: 18,
    currency: 'golden',
    defaultWall: 'wall_sky',
    defaultFloor: 'floor_tatami',
    defaultWin: 'win_sakura'
  }
];

export const ROOM_EXPANSION_TIERS = [
  { level: 1, name: 'Estándar', radius: 5.20, dragRadius: 4.45, cost: 0, currency: 'puddings' },
  { level: 2, name: 'Amplia', radius: 6.45, dragRadius: 5.65, cost: 45000, currency: 'puddings' },
  { level: 3, name: 'Mansión', radius: 7.75, dragRadius: 6.85, cost: 14, currency: 'golden' }
];

// Catálogo de muebles 3D construibles (únicos vs repetibles según tipo)
export const BUILDER_FURNITURE_CATALOG = [
  // === CAMAS DE POMPOMPURIN (uniqueGroup: 'bed' -> solo 1 colocada en toda la casa) ===
  {
    id: 'bed_classic',
    cat: 'beds',
    name: 'Cama Cojín Clásica',
    icon: '🛏️',
    desc: 'La camita mullida original de caramelo. Solo puede haber 1 cama colocada en la casa.',
    cost: 0,
    currency: 'puddings',
    ppsBonus: 0,
    maxOwned: 1,
    uniqueGroup: 'bed'
  },
  {
    id: 'bed_canopy',
    cat: 'beds',
    name: 'Cama Real con Dosel',
    icon: '👑',
    desc: 'Cama con columnas de madera, cortinas rosa pastel y corona. Reemplaza la cama activa.',
    cost: 18000,
    currency: 'puddings',
    ppsBonus: 280,
    maxOwned: 1,
    uniqueGroup: 'bed'
  },
  {
    id: 'bed_cloud',
    cat: 'beds',
    name: 'Cama Nube de Algodón VIP',
    icon: '☁️',
    desc: 'Exclusiva 🌟: colchón en forma de nube esponjosa con estrellitas doradas.',
    cost: 14,
    currency: 'golden',
    ppsBonus: 9500,
    maxOwned: 1,
    uniqueGroup: 'bed'
  },
  {
    id: 'bed_diamond',
    cat: 'beds',
    name: 'Cama Cristal de Diamante',
    icon: '💎',
    desc: 'Exclusiva 💎: lecho real zafiro con pilares de cristal luminoso.',
    cost: 10,
    currency: 'diamond',
    ppsBonus: 180000,
    maxOwned: 1,
    uniqueGroup: 'bed'
  },

  // === COCINA ===
  {
    id: 'k_fridge',
    cat: 'kitchen',
    name: 'Nevera Pastel Retro',
    icon: '🧊',
    desc: 'Nevera redondeada color menta con tiradores cromados y pegatina de flan.',
    cost: 3200,
    currency: 'puddings',
    ppsBonus: 45,
    maxOwned: 1
  },
  {
    id: 'k_stove',
    cat: 'kitchen',
    name: 'Fogones y Horno Dulce',
    icon: '🔥',
    desc: 'Cocina crema con 4 fogones, horno con ventana y ollita de caramelo.',
    cost: 5800,
    currency: 'puddings',
    ppsBonus: 82,
    maxOwned: 1
  },
  {
    id: 'k_counter',
    cat: 'kitchen',
    name: 'Encimera Modular',
    icon: '🪵',
    desc: 'Módulo de cocina repetible (hasta 6) para diseñar tu encimera a medida.',
    cost: 1800,
    currency: 'puddings',
    ppsBonus: 22,
    maxOwned: 6,
    repeatable: true
  },
  {
    id: 'k_sink',
    cat: 'kitchen',
    name: 'Mueble Fregadero',
    icon: '🚰',
    desc: 'Encimera con pila de acero, grifo curvo y esponjita amarilla.',
    cost: 3600,
    currency: 'puddings',
    ppsBonus: 50,
    maxOwned: 1
  },
  {
    id: 'k_island',
    cat: 'kitchen',
    name: 'Isla de Repostería',
    icon: '🍮',
    desc: 'Gran barra central con tabla de amasar y bandeja de flanes recién hechos.',
    cost: 14000,
    currency: 'puddings',
    ppsBonus: 195,
    maxOwned: 1
  },
  {
    id: 'k_dining_table',
    cat: 'kitchen',
    name: 'Mesa de Comedor',
    icon: '🍽️',
    desc: 'Mesa familiar de madera cálida con mantelito crema (hasta 4 unidades).',
    cost: 4200,
    currency: 'puddings',
    ppsBonus: 58,
    maxOwned: 4,
    repeatable: true
  },
  {
    id: 'k_chair',
    cat: 'kitchen',
    name: 'Silla de Comedor',
    icon: '🪑',
    desc: 'Silla kawaii con respaldo redondeado y cojín pastel (hasta 8 unidades).',
    cost: 950,
    currency: 'puddings',
    ppsBonus: 12,
    maxOwned: 8,
    repeatable: true
  },
  {
    id: 'k_toaster',
    cat: 'kitchen',
    name: 'Carrito de Postres',
    icon: '🧁',
    desc: 'Carrito con ruedas lleno de magdalenas, tetera y pudines (hasta 3 unidades).',
    cost: 2800,
    currency: 'puddings',
    ppsBonus: 36,
    maxOwned: 3,
    repeatable: true
  },

  // === BAÑO ===
  {
    id: 'b_tub',
    cat: 'bathroom',
    name: 'Bañera con Espuma',
    icon: '🛁',
    desc: 'Bañera vintage de patitas doradas llena de burbujas y un patito de goma.',
    cost: 9500,
    currency: 'puddings',
    ppsBonus: 135,
    maxOwned: 1
  },
  {
    id: 'b_vanity',
    cat: 'bathroom',
    name: 'Lavabo con Espejo',
    icon: '🪞',
    desc: 'Mueble de baño celeste con espejo ovalado, grifo y botecitos de jabón.',
    cost: 6200,
    currency: 'puddings',
    ppsBonus: 88,
    maxOwned: 1
  },
  {
    id: 'b_toilet',
    cat: 'bathroom',
    name: 'Inodoro Cute Pastel',
    icon: '🚽',
    desc: 'Porcelana blanca brillante con tapa crema y portarrollos de madera.',
    cost: 4800,
    currency: 'puddings',
    ppsBonus: 64,
    maxOwned: 1
  },
  {
    id: 'b_rug',
    cat: 'bathroom',
    name: 'Alfombrilla de Baño',
    icon: '🐥',
    desc: 'Alfombrilla mullida antideslizante en tono mantequilla (hasta 4 unidades).',
    cost: 1400,
    currency: 'puddings',
    ppsBonus: 18,
    maxOwned: 4,
    repeatable: true
  },
  {
    id: 'b_towel_rack',
    cat: 'bathroom',
    name: 'Toallero de Madera',
    icon: '🧺',
    desc: 'Soporte con toallas esponjosas rosas y crema (hasta 3 unidades).',
    cost: 2200,
    currency: 'puddings',
    ppsBonus: 28,
    maxOwned: 3,
    repeatable: true
  },
  {
    id: 'b_laundry',
    cat: 'bathroom',
    name: 'Lavadora Pastel',
    icon: '🫧',
    desc: 'Lavadora frontal con ojo de buey transparente y cesta de ropa limpia.',
    cost: 16500,
    currency: 'puddings',
    ppsBonus: 240,
    maxOwned: 1
  },

  // === DORMITORIO ===
  {
    id: 'd_nightstand',
    cat: 'bedroom',
    name: 'Mesilla de Noche',
    icon: '🛋️',
    desc: 'Mesilla con cajón dorado y despertador pollito (hasta 4 unidades).',
    cost: 2100,
    currency: 'puddings',
    ppsBonus: 28,
    maxOwned: 4,
    repeatable: true
  },
  {
    id: 'd_wardrobe',
    cat: 'bedroom',
    name: 'Armario Ropero',
    icon: '🚪',
    desc: 'Gran armario de dos puertas en crema y miel para guardar todos tus trajes.',
    cost: 11500,
    currency: 'puddings',
    ppsBonus: 165,
    maxOwned: 2,
    repeatable: true
  },
  {
    id: 'd_vanity_desk',
    cat: 'bedroom',
    name: 'Tocador con Espejo',
    icon: '💄',
    desc: 'Tocador pastel con espejo con lucecitas, taburete y perfumes dulces.',
    cost: 15000,
    currency: 'puddings',
    ppsBonus: 220,
    maxOwned: 1
  },
  {
    id: 'd_desk',
    cat: 'bedroom',
    name: 'Escritorio de Estudio',
    icon: '💻',
    desc: 'Escritorio con portátil rosa, flexo cálido y cuaderno de recetas.',
    cost: 12800,
    currency: 'puddings',
    ppsBonus: 185,
    maxOwned: 1
  },
  {
    id: 'd_plush_shelf',
    cat: 'bedroom',
    name: 'Estantería de Peluches',
    icon: '🧸',
    desc: 'Vitrina abierta con peluchitos y trofeos pastel (hasta 3 unidades).',
    cost: 7400,
    currency: 'puddings',
    ppsBonus: 105,
    maxOwned: 3,
    repeatable: true
  },
  {
    id: 'd_cloud_rug',
    cat: 'bedroom',
    name: 'Alfombra Nube Mullida',
    icon: '☁️',
    desc: 'Alfombra blanca esponjosa en forma de nube (hasta 4 unidades).',
    cost: 3400,
    currency: 'puddings',
    ppsBonus: 44,
    maxOwned: 4,
    repeatable: true
  },

  // === SALÓN Y DIVISORES ===
  {
    id: 'l_sofa',
    cat: 'living',
    name: 'Sofá Mullido Caramelo',
    icon: '🛋️',
    desc: 'Sofá de 2 plazas súper blandito con cojines pastel (hasta 3 unidades).',
    cost: 8500,
    currency: 'puddings',
    ppsBonus: 120,
    maxOwned: 3,
    repeatable: true
  },
  {
    id: 'l_armchair',
    cat: 'living',
    name: 'Sillón Orejero',
    icon: '🪑',
    desc: 'Sillón individual acogedor para leer junto a la ventana (hasta 4 unidades).',
    cost: 4600,
    currency: 'puddings',
    ppsBonus: 62,
    maxOwned: 4,
    repeatable: true
  },
  {
    id: 'l_coffee_table',
    cat: 'living',
    name: 'Mesa de Centro',
    icon: '☕',
    desc: 'Mesita baja ovalada con bandeja de galletas y té (hasta 3 unidades).',
    cost: 3100,
    currency: 'puddings',
    ppsBonus: 42,
    maxOwned: 3,
    repeatable: true
  },
  {
    id: 'l_tv',
    cat: 'living',
    name: 'Tele Retro Kawaii',
    icon: '📺',
    desc: 'Mueble de salón con televisor pastel encendido y manditos de consola.',
    cost: 19000,
    currency: 'puddings',
    ppsBonus: 290,
    maxOwned: 1
  },
  {
    id: 'l_fireplace',
    cat: 'living',
    name: 'Chimenea Acogedora',
    icon: '🔥',
    desc: 'Chimenea crema con ladrillos suaves, fuego cálido y reloj encima.',
    cost: 32000,
    currency: 'puddings',
    ppsBonus: 520,
    maxOwned: 1
  },
  {
    id: 'l_partition',
    cat: 'living',
    name: 'Tabique Divisor',
    icon: '🧱',
    desc: 'Pared divisoria de madera y crema para separar zonas dentro de una sala (hasta 8).',
    cost: 2600,
    currency: 'puddings',
    ppsBonus: 30,
    maxOwned: 8,
    repeatable: true
  },
  {
    id: 'l_arch',
    cat: 'living',
    name: 'Arco de Paso Pastel',
    icon: '🏛️',
    desc: 'Arco decorativo con flores para unir zonas de tu sala (hasta 4).',
    cost: 5200,
    currency: 'puddings',
    ppsBonus: 70,
    maxOwned: 4,
    repeatable: true
  },
  {
    id: 'l_plant_tall',
    cat: 'living',
    name: 'Planta Alta de Interior',
    icon: '🪴',
    desc: 'Maceta cerámica con ficus frondoso para dar vida a cualquier esquina (hasta 6).',
    cost: 1900,
    currency: 'puddings',
    ppsBonus: 24,
    maxOwned: 6,
    repeatable: true
  },
  {
    id: 'l_floor_cushion',
    cat: 'living',
    name: 'Cojín Suelo Pudin',
    icon: '🍮',
    desc: 'Cojín redondo blandito con glaseado caramelo (hasta 6 unidades).',
    cost: 1200,
    currency: 'puddings',
    ppsBonus: 15,
    maxOwned: 6,
    repeatable: true
  },
  // === RECOMPENSAS EXCLUSIVAS DEL LIBRO DE AMISTAD VIP (Cuadros Retrato y Peluches 3D) ===
  { id: 'vip_portrait_pochacco', cat: 'living', name: 'Cuadro de Pochacco', icon: '🖼️', desc: 'Retrato firmado de Pochacco (Amistad Nv.1).', cost: 0, currency: 'puddings', ppsBonus: 180, maxOwned: 1, vipRewardOnly: true },
  { id: 'vip_plush_pochacco', cat: 'living', name: 'Peluche de Pochacco', icon: '🧸', desc: 'Peluche 3D coleccionable de Pochacco (Amistad Nv.2).', cost: 0, currency: 'puddings', ppsBonus: 420, maxOwned: 1, vipRewardOnly: true },
  { id: 'vip_portrait_cinnamoroll', cat: 'living', name: 'Cuadro de Cinnamoroll', icon: '🖼️', desc: 'Retrato celestial de Cinnamoroll (Amistad Nv.1).', cost: 0, currency: 'puddings', ppsBonus: 180, maxOwned: 1, vipRewardOnly: true },
  { id: 'vip_plush_cinnamoroll', cat: 'living', name: 'Peluche de Cinnamoroll', icon: '🧸', desc: 'Peluche 3D esponjoso de Cinnamoroll (Amistad Nv.2).', cost: 0, currency: 'puddings', ppsBonus: 420, maxOwned: 1, vipRewardOnly: true },
  { id: 'vip_portrait_keroppi', cat: 'living', name: 'Cuadro de Keroppi', icon: '🖼️', desc: 'Retrato alegre de Keroppi (Amistad Nv.1).', cost: 0, currency: 'puddings', ppsBonus: 180, maxOwned: 1, vipRewardOnly: true },
  { id: 'vip_plush_keroppi', cat: 'living', name: 'Peluche de Keroppi', icon: '🧸', desc: 'Peluche 3D de Keroppi (Amistad Nv.2).', cost: 0, currency: 'puddings', ppsBonus: 420, maxOwned: 1, vipRewardOnly: true },
  { id: 'vip_portrait_kuromi', cat: 'living', name: 'Cuadro de Kuromi', icon: '🖼️', desc: 'Retrato kawaii-rebelde de Kuromi (Amistad Nv.1).', cost: 0, currency: 'puddings', ppsBonus: 180, maxOwned: 1, vipRewardOnly: true },
  { id: 'vip_plush_kuromi', cat: 'living', name: 'Peluche de Kuromi', icon: '🧸', desc: 'Peluche 3D de Kuromi (Amistad Nv.2).', cost: 0, currency: 'puddings', ppsBonus: 420, maxOwned: 1, vipRewardOnly: true },
  { id: 'vip_portrait_badtzmaru', cat: 'living', name: 'Cuadro de Badtz-Maru', icon: '🖼️', desc: 'Retrato rebelde de Badtz-Maru (Amistad Nv.1).', cost: 0, currency: 'puddings', ppsBonus: 180, maxOwned: 1, vipRewardOnly: true },
  { id: 'vip_plush_badtzmaru', cat: 'living', name: 'Peluche de Badtz-Maru', icon: '🧸', desc: 'Peluche 3D de Badtz-Maru (Amistad Nv.2).', cost: 0, currency: 'puddings', ppsBonus: 420, maxOwned: 1, vipRewardOnly: true },
  { id: 'vip_portrait_mymelody', cat: 'living', name: 'Cuadro de My Melody', icon: '🖼️', desc: 'Retrato dulcísimo de My Melody (Amistad Nv.1).', cost: 0, currency: 'puddings', ppsBonus: 180, maxOwned: 1, vipRewardOnly: true },
  { id: 'vip_plush_mymelody', cat: 'living', name: 'Peluche de My Melody', icon: '🧸', desc: 'Peluche 3D de My Melody con su capucha rosa (Amistad Nv.2).', cost: 0, currency: 'puddings', ppsBonus: 420, maxOwned: 1, vipRewardOnly: true },
  { id: 'vip_portrait_hellokitty', cat: 'living', name: 'Cuadro de Hello Kitty', icon: '🖼️', desc: 'Retrato icónico de Hello Kitty (Amistad Nv.1).', cost: 0, currency: 'puddings', ppsBonus: 180, maxOwned: 1, vipRewardOnly: true },
  { id: 'vip_plush_hellokitty', cat: 'living', name: 'Peluche de Hello Kitty', icon: '🧸', desc: 'Peluche 3D de Hello Kitty con su lazo rojo (Amistad Nv.2).', cost: 0, currency: 'puddings', ppsBonus: 420, maxOwned: 1, vipRewardOnly: true },
  { id: 'vip_portrait_tuxedosam', cat: 'living', name: 'Cuadro de Tuxedosam', icon: '🖼️', desc: 'Retrato marinero de Tuxedosam (Amistad Nv.1).', cost: 0, currency: 'puddings', ppsBonus: 180, maxOwned: 1, vipRewardOnly: true },
  { id: 'vip_plush_tuxedosam', cat: 'living', name: 'Peluche de Tuxedosam', icon: '🧸', desc: 'Peluche 3D de Tuxedosam con su pajarita roja (Amistad Nv.2).', cost: 0, currency: 'puddings', ppsBonus: 420, maxOwned: 1, vipRewardOnly: true },
  // === RECOMPENSAS EXCLUSIVAS DE GACHAPON (Centro Lúdico / Casino Purin) ===
  { id: 'gacha_mini_capsule', cat: 'living', name: 'Capsulero Pastel Gacha', icon: '🔮', desc: 'Expositor 3D con cápsulas coleccionables del Centro Lúdico.', cost: 0, currency: 'puddings', ppsBonus: 120, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_plush_claw', cat: 'living', name: 'Osito de Máquina Gancho', icon: '🧸', desc: 'Adorable peluche pastel con lazo ganado en el Centro Lúdico.', cost: 0, currency: 'puddings', ppsBonus: 350, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_mini_machine', cat: 'living', name: 'Mini Máquina Gachapon', icon: '🎰', desc: 'Réplica 3D con cúpula de cristal y cápsulas de colores para tu sala.', cost: 0, currency: 'puddings', ppsBonus: 480, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_neon_star', cat: 'living', name: 'Lámpara Neón Lucky Star', icon: '⭐', desc: 'Estrella luminosa dorada sobre pedestal del Casino Purin.', cost: 0, currency: 'puddings', ppsBonus: 950, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_arcade_cabinet', cat: 'living', name: 'Recreativa Retro SMORS', icon: '🕹️', desc: 'Cabina arcade 3D legendaria con pantalla brillante y joystick.', cost: 0, currency: 'puddings', ppsBonus: 2400, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_diamond_throne', cat: 'living', name: 'Trono de Cristal Casino', icon: '👑', desc: 'Trono majestuoso de terciopelo rubí y pilares de cristal zafiro.', cost: 0, currency: 'puddings', ppsBonus: 4200, maxOwned: 1, gachaRewardOnly: true },
  // Nuevos muebles Gachapon Dorado
  { id: 'gacha_pudding_stool', cat: 'living', name: 'Taburete Pudin Pastel', icon: '🍮', desc: 'Taburete blandito con forma de pudin de caramelo del Gachapon.', cost: 0, currency: 'puddings', ppsBonus: 140, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_lucky_vase', cat: 'living', name: 'Jarrón Flores de la Suerte', icon: '🌷', desc: 'Jarrón pastel con tulipanes y tréboles dorados.', cost: 0, currency: 'puddings', ppsBonus: 160, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_plush_bunny', cat: 'living', name: 'Peluche Conejito Fresa', icon: '🐰', desc: 'Tierno peluche de conejito rosa ganado en el Centro Lúdico.', cost: 0, currency: 'puddings', ppsBonus: 190, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_candy_jar', cat: 'living', name: 'Tarro Caramelos Arcoíris', icon: '🍬', desc: 'Dispensador de cristal lleno de caramelos de colores.', cost: 0, currency: 'puddings', ppsBonus: 380, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_sakura_lamp', cat: 'living', name: 'Farolillo Sakura Neón', icon: '🏮', desc: 'Lámpara japonesa de flores de cerezo con brillo rosado cálido.', cost: 0, currency: 'puddings', ppsBonus: 920, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_claw_machine', cat: 'living', name: 'Máquina Gancho Peluches', icon: '🪝', desc: 'Máquina recreativa 3D con gancho metálico y peluches pastel dentro.', cost: 0, currency: 'puddings', ppsBonus: 2600, maxOwned: 1, gachaRewardOnly: true },
  // Cuadros de pared Gachapon Dorado (8)
  { id: 'gacha_art_pudding', cat: 'living', name: 'Cuadro "Pudin Pop-Art"', icon: '🖼️', desc: 'Lienzo colorido estilo pop-art de un pudin sonriente.', cost: 0, currency: 'puddings', ppsBonus: 150, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_art_sakura', cat: 'living', name: 'Cuadro "Brisa de Cerezos"', icon: '🌸', desc: 'Pintura pastel de pétalos de sakura volando al viento.', cost: 0, currency: 'puddings', ppsBonus: 160, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_art_sunset', cat: 'living', name: 'Cuadro "Atardecer SMORS"', icon: '🌇', desc: 'Paisaje cálido del atardecer dorado sobre la cafetería.', cost: 0, currency: 'puddings', ppsBonus: 170, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_art_strawberry', cat: 'living', name: 'Cuadro "Tarta de Fresas"', icon: '🍓', desc: 'Ilustración dulce de pastelería con fresas y nata.', cost: 0, currency: 'puddings', ppsBonus: 360, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_art_cat', cat: 'living', name: 'Cuadro "Gatito Maneki"', icon: '🐱', desc: 'Obra kawaii del gatito de la buena suerte con cascabel.', cost: 0, currency: 'puddings', ppsBonus: 400, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_art_starry', cat: 'living', name: 'Cuadro "Noche Estrellada"', icon: '🌌', desc: 'Cielo nocturno añil con estrellas remolinantes y luna crema.', cost: 0, currency: 'puddings', ppsBonus: 880, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_art_neon_cafe', cat: 'living', name: 'Cuadro "Neón Tokio Café"', icon: '🌃', desc: 'Arte nocturno vibrante con neones rosas y cian.', cost: 0, currency: 'puddings', ppsBonus: 960, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_art_golden_crown', cat: 'living', name: 'Cuadro "Retrato Real Oro"', icon: '👑', desc: 'Obra maestra con marco dorado y corona legendaria.', cost: 0, currency: 'puddings', ppsBonus: 2200, maxOwned: 1, gachaRewardOnly: true },
  // Muebles y cuadros EXCLUSIVOS de Gachapon Diamante 💎 (6)
  { id: 'gacha_dia_chandelier_stand', cat: 'living', name: 'Lámpara Pie de Diamantes', icon: '💎', desc: 'Exclusivo 💎: lámpara de pie con prismas de cristal zafiro luminosos.', cost: 0, currency: 'puddings', ppsBonus: 1900, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_dia_fountain', cat: 'living', name: 'Fuente de Cristal Zafiro', icon: '⛲', desc: 'Exclusivo 💎: fuente interior luminosa de agua turquesa y cristales.', cost: 0, currency: 'puddings', ppsBonus: 4600, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_dia_piano', cat: 'living', name: 'Piano de Cola Cristalino', icon: '🎹', desc: 'Exclusivo 💎: piano de cola blanco perlado con teclas y brillo zafiro.', cost: 0, currency: 'puddings', ppsBonus: 5200, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_art_dia_galaxy', cat: 'living', name: 'Cuadro "Nebulosa Diamante"', icon: '🌠', desc: 'Exclusivo 💎: lienzo holográfico galáctico con marco zafiro.', cost: 0, currency: 'puddings', ppsBonus: 1850, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_art_dia_palace', cat: 'living', name: 'Cuadro "Palacio de Cristal"', icon: '🏰', desc: 'Exclusivo 💎: pintura de un castillo cristalino sobre nubes.', cost: 0, currency: 'puddings', ppsBonus: 2100, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_art_dia_angel', cat: 'living', name: 'Cuadro "Purin Celestial"', icon: '👼', desc: 'Exclusivo 💎: retablo legendario dorado con aureola de diamante.', cost: 0, currency: 'puddings', ppsBonus: 4400, maxOwned: 1, gachaRewardOnly: true }
];

export function createBuilderFurnitureMesh(THREE, itemId) {
  const g = new THREE.Group();
  const mat = (color, roughness = 0.65, metalness = 0.05, emissive = null, emissiveIntensity = 0) => {
    const opts = { color, roughness, metalness };
    if (emissive) {
      opts.emissive = emissive;
      opts.emissiveIntensity = emissiveIntensity;
    }
    return new THREE.MeshStandardMaterial(opts);
  };
  const addBox = (w, h, d, m, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    g.add(mesh);
    return mesh;
  };
  const addCyl = (rt, rb, h, m, x = 0, y = 0, z = 0, seg = 18) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    g.add(mesh);
    return mesh;
  };
  const addSph = (r, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), m);
    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    g.add(mesh);
    return mesh;
  };

  const wood = mat('#C48A55', 0.65);
  const darkWood = mat('#8B562E', 0.68);
  const cream = mat('#FFF7E6', 0.72);
  const pastelPink = mat('#FFB6CC', 0.72);
  const pastelMint = mat('#AEEAD0', 0.55);
  const pastelBlue = mat('#B8E3FF', 0.55);
  const gold = mat('#FFD447', 0.28, 0.65);
  const chrome = mat('#E8EFF5', 0.22, 0.78);
  const caramel = mat('#7A3E1D', 0.55);

  switch (itemId) {
    case 'bed_classic': {
      addCyl(0.84, 0.88, 0.24, mat('#E7AF7A', 0.85), 0, 0.12, 0, 32);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.15, 14, 36), mat('#F2C291', 0.88));
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.24;
      rim.castShadow = true;
      g.add(rim);
      addCyl(0.68, 0.70, 0.12, mat('#FFF3CE', 0.92), 0, 0.20, 0, 28);
      addSph(0.24, pastelPink, 0, 0.30, -0.45, 1.4, 0.55, 0.85);
      break;
    }
    case 'bed_canopy': {
      addBox(1.55, 0.30, 1.85, wood, 0, 0.18, 0);
      addBox(1.42, 0.22, 1.72, cream, 0, 0.40, 0);
      addBox(1.44, 0.16, 1.10, pastelPink, 0, 0.45, 0.28);
      addSph(0.26, mat('#FFFDF5', 0.85), 0, 0.56, -0.58, 1.6, 0.45, 0.85);
      [[-0.72, -0.86], [0.72, -0.86], [-0.72, 0.86], [0.72, 0.86]].forEach(([px, pz]) => {
        addCyl(0.045, 0.05, 1.85, wood, px, 0.96, pz, 10);
        addSph(0.075, gold, px, 1.92, pz);
      });
      addBox(1.56, 0.10, 1.86, pastelPink, 0, 1.88, 0);
      addBox(1.58, 0.06, 1.88, gold, 0, 1.94, 0);
      break;
    }
    case 'bed_cloud': {
      const cloudMat = mat('#FFFFFF', 0.88, 0, '#E8F4FF', 0.12);
      addSph(0.62, cloudMat, 0, 0.28, 0, 1.45, 0.48, 1.25);
      [[-0.65, -0.35], [0.65, -0.35], [-0.65, 0.35], [0.65, 0.35], [0, -0.58], [0, 0.58]].forEach(([cx, cz]) => {
        addSph(0.38, cloudMat, cx, 0.24, cz, 1, 0.65, 1);
      });
      addSph(0.28, mat('#FFE680', 0.7), 0, 0.48, -0.45, 1.4, 0.42, 0.8);
      addBox(0.95, 0.10, 0.88, pastelBlue, 0, 0.45, 0.22);
      break;
    }
    case 'bed_diamond': {
      const sapphire = mat('#2864CC', 0.35, 0.35, '#123880', 0.2);
      const crystal = mat('#B8F0FF', 0.15, 0.82, '#58C4FF', 0.45);
      addBox(1.62, 0.32, 1.90, sapphire, 0, 0.18, 0);
      addBox(1.48, 0.22, 1.76, mat('#EEF9FF', 0.5), 0, 0.40, 0);
      addBox(1.50, 0.16, 1.12, mat('#6CB8FF', 0.45), 0, 0.46, 0.28);
      addSph(0.26, crystal, 0, 0.58, -0.56, 1.5, 0.45, 0.85);
      addBox(1.64, 0.95, 0.14, sapphire, 0, 0.65, -0.92);
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), crystal);
      gem.position.set(0, 1.24, -0.92);
      g.add(gem);
      break;
    }

    // === COCINA ===
    case 'k_fridge': {
      addBox(0.92, 1.88, 0.82, pastelMint, 0, 0.96, 0);
      addBox(0.88, 0.03, 0.84, mat('#7EC4A8', 0.5), 0, 1.32, 0.01);
      addBox(0.05, 0.34, 0.06, chrome, 0.34, 1.56, 0.44);
      addBox(0.05, 0.44, 0.06, chrome, 0.34, 0.96, 0.44);
      addCyl(0.12, 0.14, 0.04, gold, -0.18, 1.58, 0.42, 14);
      break;
    }
    case 'k_stove': {
      addBox(1.06, 0.92, 0.82, cream, 0, 0.46, 0);
      addBox(1.10, 0.07, 0.86, wood, 0, 0.95, 0);
      addBox(0.78, 0.48, 0.05, mat('#443632', 0.35), 0, 0.42, 0.40);
      addBox(0.68, 0.32, 0.06, mat('#FFB86B', 0.3, 0, '#FF8C2B', 0.38), 0, 0.42, 0.41);
      addBox(0.62, 0.04, 0.06, chrome, 0, 0.72, 0.44);
      [[-0.28, -0.18], [0.28, -0.18], [-0.28, 0.18], [0.28, 0.18]].forEach(([bx, bz]) => {
        addCyl(0.15, 0.16, 0.03, mat('#3A2E2A', 0.5), bx, 1.0, bz, 16);
      });
      // Ollita encima
      addCyl(0.16, 0.14, 0.18, pastelPink, -0.28, 1.10, -0.18, 16);
      addCyl(0.17, 0.17, 0.03, chrome, -0.28, 1.20, -0.18, 16);
      break;
    }
    case 'k_counter': {
      addBox(1.02, 0.90, 0.78, cream, 0, 0.45, 0);
      addBox(1.06, 0.08, 0.84, wood, 0, 0.94, 0);
      addBox(0.44, 0.68, 0.04, mat('#F4E5C8', 0.7), -0.24, 0.45, 0.39);
      addBox(0.44, 0.68, 0.04, mat('#F4E5C8', 0.7), 0.24, 0.45, 0.39);
      addSph(0.035, gold, -0.06, 0.55, 0.43);
      addSph(0.035, gold, 0.06, 0.55, 0.43);
      break;
    }
    case 'k_sink': {
      addBox(1.06, 0.90, 0.78, cream, 0, 0.45, 0);
      addBox(1.10, 0.08, 0.84, wood, 0, 0.94, 0);
      addBox(0.62, 0.05, 0.46, chrome, 0, 0.97, 0.04);
      addBox(0.54, 0.06, 0.38, mat('#A8D8EA', 0.25), 0, 0.98, 0.04);
      addCyl(0.025, 0.028, 0.28, chrome, 0, 1.12, -0.24, 10);
      addBox(0.04, 0.04, 0.18, chrome, 0, 1.24, -0.16);
      addBox(0.12, 0.05, 0.08, gold, 0.36, 1.0, -0.18);
      break;
    }
    case 'k_island': {
      addBox(1.75, 0.92, 1.02, cream, 0, 0.46, 0);
      addBox(1.86, 0.09, 1.12, wood, 0, 0.96, 0);
      addBox(0.55, 0.04, 0.38, mat('#E6BE8A', 0.7), -0.45, 1.02, 0.06);
      // Mini pudin en bandeja
      addCyl(0.22, 0.22, 0.03, chrome, 0.38, 1.02, -0.04, 18);
      addCyl(0.11, 0.15, 0.16, mat('#FFE066', 0.45), 0.38, 1.11, -0.04, 16);
      addCyl(0.115, 0.12, 0.05, caramel, 0.38, 1.18, -0.04, 16);
      break;
    }
    case 'k_dining_table': {
      addBox(1.65, 0.09, 1.02, wood, 0, 0.78, 0);
      addBox(1.12, 0.015, 1.04, cream, 0, 0.83, 0);
      [[-0.72, -0.42], [0.72, -0.42], [-0.72, 0.42], [0.72, 0.42]].forEach(([lx, lz]) => {
        addCyl(0.045, 0.04, 0.76, darkWood, lx, 0.38, lz, 10);
      });
      break;
    }
    case 'k_chair': {
      addBox(0.52, 0.08, 0.52, wood, 0, 0.46, 0);
      addBox(0.46, 0.06, 0.46, pastelPink, 0, 0.52, 0);
      addBox(0.50, 0.52, 0.08, wood, 0, 0.74, -0.22);
      [[-0.20, -0.20], [0.20, -0.20], [-0.20, 0.20], [0.20, 0.20]].forEach(([lx, lz]) => {
        addCyl(0.03, 0.028, 0.46, darkWood, lx, 0.23, lz, 8);
      });
      break;
    }
    case 'k_toaster': {
      addBox(0.84, 0.05, 0.52, wood, 0, 0.26, 0);
      addBox(0.84, 0.05, 0.52, wood, 0, 0.78, 0);
      [[-0.38, -0.22], [0.38, -0.22], [-0.38, 0.22], [0.38, 0.22]].forEach(([lx, lz]) => {
        addCyl(0.022, 0.022, 0.78, gold, lx, 0.44, lz, 8);
        addSph(0.06, darkWood, lx, 0.06, lz);
      });
      addSph(0.12, pastelPink, -0.18, 0.90, 0, 1, 0.85, 1);
      addCyl(0.10, 0.13, 0.13, gold, 0.18, 0.88, 0, 14);
      break;
    }

    // === BAÑO ===
    case 'b_tub': {
      const porc = mat('#FFFFFF', 0.25, 0.08);
      addBox(1.56, 0.58, 0.88, porc, 0, 0.38, 0);
      addBox(1.38, 0.12, 0.72, mat('#AEE6FF', 0.2, 0.1, '#7CD4FF', 0.2), 0, 0.64, 0);
      [[-0.64, -0.34], [0.64, -0.34], [-0.64, 0.34], [0.64, 0.34]].forEach(([lx, lz]) => {
        addSph(0.09, gold, lx, 0.09, lz);
      });
      // Espuma y patito
      const foam = mat('#FFFDFB', 0.9);
      [[-0.4, 0.1], [-0.15, -0.15], [0.15, 0.12], [0.42, -0.08], [0.0, 0.05]].forEach(([fx, fz]) => {
        addSph(0.15, foam, fx, 0.72, fz);
      });
      addSph(0.11, mat('#FFE047', 0.4), 0.32, 0.77, 0.14);
      addSph(0.075, mat('#FFE047', 0.4), 0.36, 0.88, 0.18);
      addCyl(0.03, 0.035, 0.30, gold, -0.76, 0.78, 0, 10);
      break;
    }
    case 'b_vanity': {
      addBox(1.06, 0.82, 0.64, pastelBlue, 0, 0.41, 0);
      addBox(1.12, 0.08, 0.68, mat('#FFFFFF', 0.3), 0, 0.86, 0);
      addCyl(0.24, 0.20, 0.12, mat('#E6F7FF', 0.2), 0, 0.92, 0.04, 20);
      addCyl(0.025, 0.025, 0.18, chrome, 0, 0.98, -0.22, 10);
      // Espejo ovalado arriba
      addBox(0.86, 0.95, 0.06, wood, 0, 1.56, -0.28);
      addBox(0.74, 0.82, 0.07, mat('#D8F3FF', 0.12, 0.65), 0, 1.56, -0.26);
      break;
    }
    case 'b_toilet': {
      const porc = mat('#FFFFFF', 0.25);
      addCyl(0.24, 0.18, 0.38, porc, 0, 0.19, 0.08, 18);
      addCyl(0.27, 0.24, 0.12, cream, 0, 0.42, 0.08, 18);
      addBox(0.46, 0.56, 0.22, porc, 0, 0.62, -0.20);
      addBox(0.50, 0.06, 0.26, cream, 0, 0.92, -0.20);
      addSph(0.035, chrome, 0.25, 0.82, -0.20);
      break;
    }
    case 'b_rug': {
      addCyl(0.58, 0.60, 0.035, mat('#FFE680', 0.95), 0, 0.018, 0, 28);
      addCyl(0.46, 0.46, 0.038, mat('#FFF8DC', 0.95), 0, 0.02, 0, 24);
      break;
    }
    case 'b_towel_rack': {
      addBox(0.72, 0.06, 0.34, wood, 0, 0.03, 0);
      addCyl(0.025, 0.025, 0.92, wood, -0.30, 0.48, 0, 10);
      addCyl(0.025, 0.025, 0.92, wood, 0.30, 0.48, 0, 10);
      addCyl(0.022, 0.022, 0.64, gold, 0, 0.88, 0, 10).rotation.z = Math.PI / 2;
      addBox(0.22, 0.44, 0.08, pastelPink, -0.14, 0.66, 0);
      addBox(0.22, 0.44, 0.08, cream, 0.14, 0.66, 0);
      break;
    }
    case 'b_laundry': {
      addBox(0.84, 0.98, 0.76, mat('#FFFDF8', 0.35), 0, 0.49, 0);
      addBox(0.86, 0.16, 0.78, pastelBlue, 0, 0.92, 0);
      const door = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.045, 12, 24), chrome);
      door.position.set(0, 0.46, 0.39);
      g.add(door);
      addCyl(0.22, 0.22, 0.04, mat('#9CD8FF', 0.2), 0, 0.46, 0.38, 20).rotation.x = Math.PI / 2;
      break;
    }

    // === DORMITORIO ===
    case 'd_nightstand': {
      addBox(0.62, 0.58, 0.54, wood, 0, 0.31, 0);
      addBox(0.52, 0.20, 0.04, cream, 0, 0.42, 0.27);
      addBox(0.52, 0.20, 0.04, cream, 0, 0.18, 0.27);
      addSph(0.03, gold, 0, 0.42, 0.31);
      addSph(0.03, gold, 0, 0.18, 0.31);
      // Despertador pollito
      addSph(0.10, gold, 0, 0.70, 0);
      break;
    }
    case 'd_wardrobe': {
      addBox(1.38, 2.05, 0.72, cream, 0, 1.02, 0);
      addBox(1.46, 0.10, 0.78, wood, 0, 2.08, 0);
      addBox(0.60, 1.82, 0.05, mat('#F6E8CC', 0.7), -0.33, 1.02, 0.36);
      addBox(0.60, 1.82, 0.05, mat('#F6E8CC', 0.7), 0.33, 1.02, 0.36);
      addSph(0.04, gold, -0.07, 1.05, 0.41);
      addSph(0.04, gold, 0.07, 1.05, 0.41);
      break;
    }
    case 'd_vanity_desk': {
      addBox(1.18, 0.10, 0.62, pastelPink, 0, 0.76, 0);
      [[-0.52, -0.24], [0.52, -0.24], [-0.52, 0.24], [0.52, 0.24]].forEach(([lx, lz]) => {
        addCyl(0.035, 0.03, 0.74, cream, lx, 0.37, lz, 10);
      });
      addBox(0.84, 0.78, 0.06, cream, 0, 1.24, -0.26);
      addBox(0.72, 0.66, 0.07, mat('#E0F4FF', 0.12, 0.65), 0, 1.24, -0.24);
      addCyl(0.24, 0.24, 0.40, pastelPink, 0, 0.22, 0.56, 18);
      break;
    }
    case 'd_desk': {
      addBox(1.36, 0.09, 0.72, wood, 0, 0.78, 0);
      addBox(0.36, 0.74, 0.66, cream, 0.48, 0.37, 0);
      addCyl(0.04, 0.04, 0.74, darkWood, -0.58, 0.37, -0.28, 10);
      addCyl(0.04, 0.04, 0.74, darkWood, -0.58, 0.37, 0.28, 10);
      // Portátil rosa
      addBox(0.42, 0.03, 0.28, pastelPink, -0.14, 0.84, 0.04);
      const scr = addBox(0.42, 0.28, 0.03, pastelPink, -0.14, 0.98, -0.10);
      scr.rotation.x = -0.18;
      break;
    }
    case 'd_plush_shelf': {
      addBox(1.06, 1.56, 0.44, wood, 0, 0.78, 0);
      [0.36, 0.82, 1.26].forEach((sy, idx) => {
        addBox(0.94, 0.05, 0.42, cream, 0, sy, 0.03);
        addSph(0.13, idx === 0 ? gold : (idx === 1 ? pastelPink : pastelMint), -0.24, sy + 0.14, 0.05);
        addSph(0.13, idx === 0 ? pastelBlue : gold, 0.22, sy + 0.14, 0.05);
      });
      break;
    }
    case 'd_cloud_rug': {
      const rMat = mat('#FFFFFF', 0.95);
      addCyl(0.76, 0.78, 0.03, rMat, 0, 0.015, 0, 28);
      [[-0.52, 0.1], [0.52, 0.1], [-0.28, -0.45], [0.32, -0.42], [0, 0.52]].forEach(([cx, cz]) => {
        addCyl(0.38, 0.39, 0.03, rMat, cx, 0.015, cz, 20);
      });
      break;
    }

    // === SALÓN Y DIVISORES ===
    case 'l_sofa': {
      const fab = mat('#F7CFA0', 0.88);
      addBox(1.82, 0.36, 0.88, fab, 0, 0.24, 0);
      addBox(1.82, 0.62, 0.24, fab, 0, 0.64, -0.34);
      addBox(0.24, 0.52, 0.88, fab, -0.82, 0.44, 0);
      addBox(0.24, 0.52, 0.88, fab, 0.82, 0.44, 0);
      addSph(0.20, pastelPink, -0.46, 0.56, -0.10, 1.1, 0.9, 0.6);
      addSph(0.20, pastelMint, 0.46, 0.56, -0.10, 1.1, 0.9, 0.6);
      break;
    }
    case 'l_armchair': {
      const fab = mat('#FFE0A8', 0.88);
      addBox(0.96, 0.36, 0.86, fab, 0, 0.24, 0);
      addBox(0.96, 0.68, 0.24, fab, 0, 0.68, -0.32);
      addBox(0.20, 0.48, 0.84, fab, -0.42, 0.42, 0);
      addBox(0.20, 0.48, 0.84, fab, 0.42, 0.42, 0);
      addSph(0.18, pastelPink, 0, 0.54, -0.08, 1.2, 0.85, 0.6);
      break;
    }
    case 'l_coffee_table': {
      addCyl(0.62, 0.62, 0.07, wood, 0, 0.42, 0, 28);
      [[-0.36, -0.26], [0.36, -0.26], [-0.36, 0.26], [0.36, 0.26]].forEach(([lx, lz]) => {
        addCyl(0.035, 0.03, 0.40, darkWood, lx, 0.20, lz, 10);
      });
      addCyl(0.16, 0.16, 0.03, cream, 0, 0.47, 0, 16);
      addCyl(0.06, 0.06, 0.09, pastelPink, 0.05, 0.52, 0.02, 12);
      break;
    }
    case 'l_tv': {
      addBox(1.42, 0.52, 0.54, wood, 0, 0.26, 0);
      addBox(1.04, 0.68, 0.14, cream, 0, 0.88, 0);
      addBox(0.90, 0.54, 0.15, mat('#8ED8FF', 0.2, 0.1, '#58B8FF', 0.35), 0, 0.88, 0.02);
      addCyl(0.04, 0.10, 0.12, darkWood, 0, 0.56, 0, 12);
      break;
    }
    case 'l_fireplace': {
      addBox(1.48, 1.32, 0.62, cream, 0, 0.66, 0);
      addBox(1.62, 0.12, 0.72, wood, 0, 1.36, 0);
      addBox(0.84, 0.68, 0.46, mat('#3A2319', 0.9), 0, 0.36, 0.12);
      // Llamita cálida
      addSph(0.18, mat('#FF8C2B', 0.3, 0, '#FF6B00', 0.95), 0, 0.24, 0.18, 1.2, 1.35, 0.8);
      addSph(0.11, mat('#FFE66D', 0.3, 0, '#FFD43B', 1.0), 0, 0.26, 0.22, 0.9, 1.2, 0.7);
      // Reloj en la repisa
      addCyl(0.14, 0.14, 0.08, gold, 0, 1.54, 0, 18).rotation.x = Math.PI / 2;
      break;
    }
    case 'l_partition': {
      addBox(1.85, 2.25, 0.16, cream, 0, 1.12, 0);
      addBox(1.88, 0.26, 0.20, wood, 0, 0.13, 0);
      addBox(1.88, 0.10, 0.20, wood, 0, 2.24, 0);
      addBox(1.88, 0.08, 0.19, wood, 0, 1.05, 0);
      break;
    }
    case 'l_arch': {
      addBox(0.28, 2.20, 0.28, cream, -0.82, 1.10, 0);
      addBox(0.28, 2.20, 0.28, cream, 0.82, 1.10, 0);
      const topArch = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.15, 12, 28, Math.PI), cream);
      topArch.position.set(0, 2.15, 0);
      topArch.castShadow = true;
      g.add(topArch);
      addSph(0.12, pastelPink, -0.78, 2.25, 0.14);
      addSph(0.12, pastelPink, 0.78, 2.25, 0.14);
      addSph(0.14, gold, 0, 2.96, 0.14);
      break;
    }
    case 'l_plant_tall': {
      addCyl(0.28, 0.22, 0.44, mat('#E69F6B', 0.75), 0, 0.22, 0, 18);
      addCyl(0.05, 0.07, 0.85, darkWood, 0, 0.75, 0, 10);
      const leaf = mat('#59B868', 0.7);
      addSph(0.36, leaf, 0, 1.32, 0);
      addSph(0.26, leaf, -0.22, 1.12, 0.12);
      addSph(0.26, leaf, 0.24, 1.18, -0.10);
      break;
    }
    case 'l_floor_cushion': {
      addCyl(0.46, 0.48, 0.16, mat('#FFE078', 0.9), 0, 0.08, 0, 24);
      addCyl(0.38, 0.40, 0.05, caramel, 0, 0.16, 0, 24);
      break;
    }
    case 'gacha_mini_capsule': {
      addCyl(0.38, 0.42, 0.12, cream, 0, 0.06, 0, 22);
      addCyl(0.34, 0.34, 0.04, gold, 0, 0.14, 0, 22);
      const colors = ['#FF7AA8', '#68C5FF', '#FFE066'];
      [[-0.14, 0.06], [0.14, 0.06], [0, -0.12]].forEach(([cx, cz], idx) => {
        addSph(0.12, mat(colors[idx], 0.25, 0.1), cx, 0.27, cz);
        const topCap = new THREE.Mesh(
          new THREE.SphereGeometry(0.124, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
          new THREE.MeshStandardMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.65, roughness: 0.1 })
        );
        topCap.position.set(cx, 0.27, cz);
        g.add(topCap);
      });
      break;
    }
    case 'gacha_plush_claw': {
      const bear = mat('#F7C59F', 0.92);
      const belly = mat('#FFF2DB', 0.95);
      const ribbon = mat('#FF5A8A', 0.5);
      addSph(0.24, bear, 0, 0.26, 0, 1.0, 1.05, 0.92);
      addSph(0.16, belly, 0, 0.24, 0.13, 0.9, 0.95, 0.5);
      addSph(0.21, bear, 0, 0.56, 0.02);
      addSph(0.08, bear, -0.16, 0.74, 0);
      addSph(0.08, bear, 0.16, 0.74, 0);
      addSph(0.075, bear, -0.22, 0.30, 0.08);
      addSph(0.075, bear, 0.22, 0.30, 0.08);
      addSph(0.085, bear, -0.14, 0.10, 0.18);
      addSph(0.085, bear, 0.14, 0.10, 0.18);
      addSph(0.025, mat('#3B2314', 0.3), -0.07, 0.58, 0.20);
      addSph(0.025, mat('#3B2314', 0.3), 0.07, 0.58, 0.20);
      addBox(0.16, 0.06, 0.06, ribbon, 0, 0.40, 0.18);
      break;
    }
    case 'gacha_mini_machine': {
      const bodyRed = mat('#FF6B8B', 0.45, 0.1);
      addBox(0.56, 0.62, 0.52, bodyRed, 0, 0.31, 0);
      addBox(0.60, 0.08, 0.56, cream, 0, 0.04, 0);
      addBox(0.60, 0.08, 0.56, gold, 0, 0.62, 0);
      // Ranura y manivela dorada
      addBox(0.22, 0.14, 0.05, mat('#3A2319', 0.7), 0, 0.18, 0.25);
      addCyl(0.07, 0.07, 0.05, gold, 0, 0.42, 0.27, 16).rotation.x = Math.PI / 2;
      addBox(0.14, 0.035, 0.035, cream, 0, 0.42, 0.30);
      // Cúpula transparente con bolitas de colores
      const glassDome = new THREE.Mesh(
        new THREE.SphereGeometry(0.30, 22, 18),
        new THREE.MeshStandardMaterial({ color: '#E8F7FF', transparent: true, opacity: 0.42, roughness: 0.08, metalness: 0.15 })
      );
      glassDome.position.set(0, 0.92, 0);
      g.add(glassDome);
      const ballCols = ['#FFE066', '#68C5FF', '#FF7AA8', '#8EE4AF', '#C084FC', '#FFA94D'];
      [[-0.12, 0.80, 0.08], [0.11, 0.82, 0.06], [0, 0.84, -0.10], [-0.08, 0.96, -0.02], [0.09, 0.97, 0.04], [0, 1.04, 0.02]].forEach(([bx, by, bz], idx) => {
        addSph(0.075, mat(ballCols[idx % ballCols.length], 0.25), bx, by, bz);
      });
      addCyl(0.18, 0.24, 0.08, bodyRed, 0, 1.22, 0, 18);
      addSph(0.06, gold, 0, 1.29, 0);
      break;
    }
    case 'gacha_neon_star': {
      addCyl(0.32, 0.38, 0.16, mat('#4C1D95', 0.5, 0.15), 0, 0.08, 0, 20);
      addCyl(0.06, 0.08, 0.58, gold, 0, 0.42, 0, 14);
      const neonGold = mat('#FFE866', 0.15, 0.1, '#FFBF00', 0.95);
      addSph(0.24, neonGold, 0, 0.90, 0, 1.0, 1.0, 0.45);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 8), neonGold);
        cone.position.set(Math.cos(a) * 0.26, 0.90 + Math.sin(a) * 0.26, 0);
        cone.rotation.z = a - Math.PI / 2;
        g.add(cone);
      }
      break;
    }
    case 'gacha_arcade_cabinet': {
      const cabMat = mat('#5B3FD9', 0.45, 0.15);
      const trimGold = mat('#FFD15C', 0.3, 0.45);
      addBox(0.86, 0.85, 0.72, cabMat, 0, 0.425, 0);
      addBox(0.86, 0.92, 0.56, cabMat, 0, 1.28, -0.08);
      // Marquee brillante superior
      addBox(0.82, 0.22, 0.12, mat('#FF77B7', 0.2, 0, '#FF4D94', 0.75), 0, 1.66, 0.20);
      // Pantalla iluminada
      addBox(0.68, 0.54, 0.06, mat('#7EE8FF', 0.15, 0.1, '#38BDF8', 0.82), 0, 1.22, 0.18);
      // Consola con joystick y botones
      addBox(0.84, 0.10, 0.32, trimGold, 0, 0.88, 0.22);
      addCyl(0.02, 0.02, 0.12, cream, -0.20, 0.98, 0.24, 10);
      addSph(0.055, mat('#FF4D6D', 0.2), -0.20, 1.05, 0.24);
      addCyl(0.04, 0.04, 0.04, mat('#34D399', 0.3), 0.10, 0.95, 0.24, 12);
      addCyl(0.04, 0.04, 0.04, mat('#FBBF24', 0.3), 0.22, 0.95, 0.24, 12);
      break;
    }
    case 'gacha_diamond_throne': {
      const velvet = mat('#B91C5A', 0.85);
      const crystal = mat('#7DD3FC', 0.12, 0.3, '#38BDF8', 0.48);
      addBox(1.08, 0.28, 0.92, gold, 0, 0.14, 0);
      addBox(0.92, 0.26, 0.80, velvet, 0, 0.40, 0.02);
      // Respaldo real alto
      addBox(0.96, 1.38, 0.22, velvet, 0, 1.08, -0.34);
      addBox(1.08, 1.46, 0.14, gold, 0, 1.10, -0.40);
      // Pilares de cristal laterales
      [-0.50, 0.50].forEach(px => {
        addCyl(0.08, 0.10, 0.92, crystal, px, 0.62, 0.20, 8);
        addSph(0.11, crystal, px, 1.12, 0.20);
        addBox(0.18, 0.16, 0.72, gold, px, 0.60, -0.06);
      });
      // Corona de diamante en la cima del respaldo
      addSph(0.16, crystal, 0, 1.92, -0.36, 0.9, 1.25, 0.7);
      addSph(0.10, gold, -0.26, 1.84, -0.36);
      addSph(0.10, gold, 0.26, 1.84, -0.36);
      break;
    }
    case 'gacha_pudding_stool': {
      addCyl(0.32, 0.38, 0.42, mat('#FFE27A', 0.55), 0, 0.21, 0, 24);
      addCyl(0.33, 0.34, 0.11, mat('#8B4513', 0.35), 0, 0.44, 0, 24);
      addSph(0.06, mat('#FFFDF5', 0.8), 0, 0.52, 0);
      addSph(0.04, mat('#FF4D6D', 0.3), 0, 0.57, 0);
      break;
    }
    case 'gacha_lucky_vase': {
      addCyl(0.22, 0.26, 0.10, wood, 0, 0.05, 0, 18);
      addSph(0.22, mat('#D8F3FF', 0.25, 0.1), 0, 0.30, 0, 0.95, 1.25, 0.95);
      addCyl(0.11, 0.14, 0.18, mat('#D8F3FF', 0.25, 0.1), 0, 0.54, 0, 16);
      const cols = ['#FF7AA8', '#FFE066', '#6EE7B7'];
      [[-0.08, 0.04], [0.09, 0.02], [0, -0.07]].forEach(([fx, fz], i) => {
        addCyl(0.015, 0.015, 0.36, mat('#2F9E44', 0.7), fx, 0.72, fz, 8);
        addSph(0.085, mat(cols[i], 0.4), fx, 0.92, fz);
      });
      break;
    }
    case 'gacha_plush_bunny': {
      const pink = mat('#FFC2D9', 0.92);
      const inner = mat('#FF8FB8', 0.85);
      addSph(0.22, pink, 0, 0.24, 0, 1.0, 1.05, 0.92);
      addSph(0.19, pink, 0, 0.52, 0.02);
      [-0.09, 0.09].forEach(ex => {
        addCyl(0.045, 0.055, 0.34, pink, ex, 0.82, 0, 12);
        addCyl(0.025, 0.03, 0.24, inner, ex, 0.81, 0.03, 10);
      });
      addSph(0.022, mat('#3B2314', 0.3), -0.06, 0.54, 0.19);
      addSph(0.022, mat('#3B2314', 0.3), 0.06, 0.54, 0.19);
      addSph(0.025, mat('#FF4D8D', 0.3), 0, 0.50, 0.20);
      break;
    }
    case 'gacha_candy_jar': {
      addCyl(0.24, 0.28, 0.28, mat('#FF7AA8', 0.45), 0, 0.14, 0, 20);
      const glass = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 22, 16),
        new THREE.MeshStandardMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.38, roughness: 0.08 })
      );
      glass.position.set(0, 0.54, 0);
      g.add(glass);
      const cCols = ['#FF5A8A', '#FDE047', '#38BDF8', '#34D399', '#C084FC', '#FB923C'];
      [[-0.12, 0.42, 0.08], [0.12, 0.44, 0.05], [0, 0.40, -0.10], [-0.08, 0.58, -0.04], [0.10, 0.58, 0.04], [0, 0.66, 0]].forEach(([cx, cy, cz], i) => {
        addSph(0.078, mat(cCols[i], 0.22), cx, cy, cz);
      });
      addCyl(0.16, 0.20, 0.07, gold, 0, 0.86, 0, 18);
      break;
    }
    case 'gacha_sakura_lamp': {
      addCyl(0.24, 0.30, 0.10, darkWood, 0, 0.05, 0, 18);
      addCyl(0.045, 0.055, 0.92, darkWood, 0, 0.54, 0, 12);
      const lantern = mat('#FFC2DF', 0.3, 0.05, '#FF7EB6', 0.65);
      addSph(0.28, lantern, 0, 1.12, 0, 1.0, 1.25, 1.0);
      addCyl(0.16, 0.16, 0.05, darkWood, 0, 1.44, 0, 16);
      addCyl(0.16, 0.16, 0.05, darkWood, 0, 0.80, 0, 16);
      break;
    }
    case 'gacha_claw_machine': {
      const pinkCab = mat('#FF7EB6', 0.42, 0.1);
      addBox(0.92, 0.78, 0.82, pinkCab, 0, 0.39, 0);
      addBox(0.96, 0.10, 0.86, gold, 0, 0.78, 0);
      addBox(0.96, 0.20, 0.86, pinkCab, 0, 1.82, 0);
      // 4 esquinas y vitrina transparente
      [[-0.43, -0.38], [0.43, -0.38], [-0.43, 0.38], [0.43, 0.38]].forEach(([px, pz]) => {
        addBox(0.07, 0.96, 0.07, cream, px, 1.30, pz);
      });
      const vitrine = new THREE.Mesh(
        new THREE.BoxGeometry(0.84, 0.92, 0.74),
        new THREE.MeshStandardMaterial({ color: '#E0F7FF', transparent: true, opacity: 0.28, roughness: 0.08 })
      );
      vitrine.position.set(0, 1.30, 0);
      g.add(vitrine);
      // Gancho metálico y peluchitos dentro
      addCyl(0.02, 0.02, 0.32, gold, 0, 1.56, 0, 10);
      addSph(0.06, gold, 0, 1.38, 0);
      [['#FCE181', -0.20, 0.96, 0.10], ['#FFC2D9', 0.18, 0.96, 0.06], ['#BAE6FD', 0, 0.98, -0.14]].forEach(([c, x, y, z]) => {
        addSph(0.13, mat(c, 0.85), x, y, z);
      });
      // Joystick frontal
      addSph(0.05, mat('#FFE066', 0.2), -0.18, 0.88, 0.42);
      addCyl(0.04, 0.04, 0.04, mat('#38BDF8', 0.3), 0.16, 0.85, 0.42, 12);
      break;
    }
    case 'gacha_dia_chandelier_stand': {
      const crystal = mat('#93E2FF', 0.1, 0.35, '#38BDF8', 0.75);
      addCyl(0.30, 0.36, 0.12, gold, 0, 0.06, 0, 20);
      addCyl(0.045, 0.06, 1.48, gold, 0, 0.82, 0, 14);
      addSph(0.18, crystal, 0, 1.62, 0, 1, 1.35, 1);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        addSph(0.09, crystal, Math.cos(a) * 0.28, 1.46, Math.sin(a) * 0.28, 0.8, 1.4, 0.8);
      }
      break;
    }
    case 'gacha_dia_fountain': {
      const marble = mat('#F8FDFF', 0.25, 0.1);
      const water = mat('#67E8F9', 0.12, 0.15, '#06B6D4', 0.55);
      const crystal = mat('#BAE6FD', 0.1, 0.35, '#38BDF8', 0.72);
      addCyl(0.76, 0.82, 0.26, marble, 0, 0.13, 0, 28);
      addCyl(0.68, 0.68, 0.06, water, 0, 0.26, 0, 26);
      addCyl(0.16, 0.22, 0.64, marble, 0, 0.56, 0, 18);
      addCyl(0.44, 0.30, 0.14, marble, 0, 0.88, 0, 24);
      addCyl(0.38, 0.38, 0.05, water, 0, 0.94, 0, 22);
      addCyl(0.09, 0.12, 0.42, crystal, 0, 1.18, 0, 14);
      addSph(0.16, crystal, 0, 1.48, 0, 0.9, 1.35, 0.9);
      break;
    }
    case 'gacha_dia_piano': {
      const pearl = mat('#F8FAFC', 0.18, 0.2);
      const crystal = mat('#7DD3FC', 0.12, 0.35, '#38BDF8', 0.45);
      addBox(1.36, 0.28, 0.96, pearl, 0, 0.74, -0.06);
      addCyl(0.56, 0.56, 0.28, pearl, 0.18, 0.74, -0.44, 22);
      // Tapa levantada con brillo zafiro
      const lid = addBox(1.30, 0.05, 0.86, crystal, 0, 1.12, -0.24);
      lid.rotation.x = 0.42;
      // Teclado blanco y negro
      addBox(1.18, 0.08, 0.26, mat('#FFFFFF', 0.3), 0, 0.72, 0.48);
      for (let k = -5; k <= 5; k++) {
        if (k % 3 === 0) continue;
        addBox(0.045, 0.05, 0.14, mat('#1E293B', 0.3), k * 0.095, 0.78, 0.44);
      }
      // 3 patas doradas + banqueta
      [[-0.54, 0.32], [0.54, 0.32], [0.16, -0.78]].forEach(([lx, lz]) => {
        addCyl(0.05, 0.035, 0.62, gold, lx, 0.31, lz, 12);
      });
      addBox(0.56, 0.10, 0.28, pearl, 0, 0.42, 0.88);
      addBox(0.06, 0.40, 0.22, gold, -0.22, 0.20, 0.88);
      addBox(0.06, 0.40, 0.22, gold, 0.22, 0.20, 0.88);
      break;
    }
    case 'gacha_art_pudding':
    case 'gacha_art_sakura':
    case 'gacha_art_sunset':
    case 'gacha_art_strawberry':
    case 'gacha_art_cat':
    case 'gacha_art_starry':
    case 'gacha_art_neon_cafe':
    case 'gacha_art_golden_crown':
    case 'gacha_art_dia_galaxy':
    case 'gacha_art_dia_palace':
    case 'gacha_art_dia_angel': {
      const ART_DEFS = {
        gacha_art_pudding: { bg1: '#FFF3B0', bg2: '#FFD166', icon: '🍮', title: 'POP PUDIN', frame: '#D97706' },
        gacha_art_sakura: { bg1: '#FFE4F1', bg2: '#FBCFE8', icon: '🌸', title: 'SAKURA', frame: '#DB2777' },
        gacha_art_sunset: { bg1: '#FDBA74', bg2: '#F472B6', icon: '🌇', title: 'SMORS', frame: '#B45309' },
        gacha_art_strawberry: { bg1: '#FFF1F2', bg2: '#FDA4AF', icon: '🍓', title: 'SWEET', frame: '#E11D48' },
        gacha_art_cat: { bg1: '#FEF9C3', bg2: '#FCA5A5', icon: '🐱', title: 'LUCKY', frame: '#DC2626' },
        gacha_art_starry: { bg1: '#1E1B4B', bg2: '#4338CA', icon: '🌌', title: 'STARRY', frame: '#EAB308' },
        gacha_art_neon_cafe: { bg1: '#2E1065', bg2: '#86198F', icon: '🌃', title: 'TOKYO', frame: '#38BDF8' },
        gacha_art_golden_crown: { bg1: '#78350F', bg2: '#F59E0B', icon: '👑', title: 'ROYAL', frame: '#FDE047', emissive: '#D97706' },
        gacha_art_dia_galaxy: { bg1: '#0C4A6E', bg2: '#6D28D9', icon: '🌠', title: 'NEBULA', frame: '#7DD3FC', emissive: '#38BDF8' },
        gacha_art_dia_palace: { bg1: '#0284C7', bg2: '#BAE6FD', icon: '🏰', title: 'CRYSTAL', frame: '#38BDF8', emissive: '#0EA5E9' },
        gacha_art_dia_angel: { bg1: '#1E3A8A', bg2: '#FDE68A', icon: '👼', title: 'CELESTIAL', frame: '#FDE047', emissive: '#38BDF8' }
      };
      const ad = ART_DEFS[itemId] || ART_DEFS.gacha_art_pudding;
      const frameMat = mat(ad.frame, 0.25, 0.5, ad.emissive || null, ad.emissive ? 0.35 : 0);
      // Caballete / soporte elegante de galería para colocar contra cualquier pared
      addBox(0.08, 1.35, 0.08, darkWood, -0.34, 0.66, -0.06).rotation.z = -0.08;
      addBox(0.08, 1.35, 0.08, darkWood, 0.34, 0.66, -0.06).rotation.z = 0.08;
      addBox(0.08, 1.25, 0.08, darkWood, 0, 0.60, -0.34).rotation.x = 0.35;
      addBox(0.96, 0.07, 0.14, darkWood, 0, 0.72, 0.04);
      // Marco del cuadro
      addBox(1.04, 1.18, 0.09, frameMat, 0, 1.34, 0.02);
      // Lienzo pintado con CanvasTexture
      const cv = document.createElement('canvas');
      cv.width = 256;
      cv.height = 296;
      const c2 = cv.getContext('2d');
      const grd = c2.createLinearGradient(0, 0, 256, 296);
      grd.addColorStop(0, ad.bg1);
      grd.addColorStop(1, ad.bg2);
      c2.fillStyle = grd;
      c2.fillRect(0, 0, 256, 296);
      c2.fillStyle = 'rgba(255,255,255,0.22)';
      c2.beginPath(); c2.arc(128, 126, 78, 0, Math.PI * 2); c2.fill();
      c2.strokeStyle = 'rgba(255,255,255,0.65)';
      c2.lineWidth = 6;
      c2.strokeRect(14, 14, 228, 268);
      c2.font = '104px sans-serif';
      c2.textAlign = 'center';
      c2.textBaseline = 'middle';
      c2.fillText(ad.icon, 128, 130);
      c2.fillStyle = '#FFFFFF';
      c2.font = 'bold 26px sans-serif';
      c2.fillText(ad.title, 128, 246);
      const artTex = new THREE.CanvasTexture(cv);
      artTex.colorSpace = THREE.SRGBColorSpace;
      const artMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(0.88, 1.02),
        new THREE.MeshStandardMaterial({ map: artTex, roughness: 0.45 })
      );
      artMesh.position.set(0, 1.34, 0.072);
      g.add(artMesh);
      break;
    }
    default: {
      addBox(0.8, 0.8, 0.8, cream, 0, 0.4, 0);
    }
  }

  return g;
}

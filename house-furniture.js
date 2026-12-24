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
    reqLevel: 1,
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
    reqLevel: 3,
    cost: 12000,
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
    reqLevel: 5,
    cost: 22000,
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
    reqLevel: 8,
    cost: 42000,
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
    reqLevel: 12,
    cost: 75000,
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
    reqLevel: 11,
    cost: 15,
    currency: 'golden',
    defaultWall: 'wall_sky',
    defaultFloor: 'floor_tatami',
    defaultWin: 'win_sakura'
  }
];

export const ROOM_EXPANSION_TIERS = [
  { level: 1, name: 'Estándar', reqLevel: 1, radius: 5.20, dragRadius: 4.45, cost: 0, currency: 'puddings' },
  { level: 2, name: 'Amplia', reqLevel: 9, radius: 6.45, dragRadius: 5.65, cost: 28000, currency: 'puddings' },
  { level: 3, name: 'Mansión', reqLevel: 16, radius: 7.75, dragRadius: 6.85, cost: 14, currency: 'golden' }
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
    cost: 12000,
    currency: 'puddings',
    ppsBonus: 0.15,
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
    ppsBonus: 0.3,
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
    ppsBonus: 0.6,
    maxOwned: 1,
    uniqueGroup: 'bed'
  },
  {
    id: 'bed_sakura',
    cat: 'beds',
    name: 'Cama Futón Sakura',
    icon: '🌸',
    desc: 'Tatami suave con acolchado rosa cerezo, cabecero de flores y manta pastel.',
    cost: 26000,
    currency: 'puddings',
    ppsBonus: 0.35,
    maxOwned: 1,
    uniqueGroup: 'bed'
  },
  {
    id: 'bed_pudding',
    cat: 'beds',
    name: 'Cama Pudin Gigante VIP',
    icon: '🍮',
    desc: 'Exclusiva 🌟: enorme pudin mullido con baño de caramelo y boina decorativa.',
    cost: 16,
    currency: 'golden',
    ppsBonus: 0.35,
    maxOwned: 1,
    uniqueGroup: 'bed'
  },
  {
    id: 'bed_princess',
    cat: 'beds',
    name: 'Cama Carruaje Real',
    icon: '🎀',
    desc: 'Exclusiva 🌟: cama carroza dorada con arco de lazos rosa y rueditas ornamentales.',
    cost: 26,
    currency: 'golden',
    ppsBonus: 0.45,
    maxOwned: 1,
    uniqueGroup: 'bed'
  },
  {
    id: 'bed_starlight',
    cat: 'beds',
    name: 'Cama Media Luna Estelar',
    icon: '🌙',
    desc: 'Exclusiva 🌟: arco celestial de luna creciente dorada con estrella colgante luminosa.',
    cost: 34,
    currency: 'golden',
    ppsBonus: 0.5,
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
    ppsBonus: 0.05,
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
    ppsBonus: 0.1,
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
    ppsBonus: 0.05,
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
    ppsBonus: 0.05,
    maxOwned: 1
  },
  {
    id: 'k_island',
    cat: 'kitchen',
    name: 'Isla de Repostería',
    icon: '🍮',
    desc: 'Gran barra central con tabla de amasar y bandeja de flanes recién hechos.',
    cost: 9500,
    currency: 'puddings',
    ppsBonus: 0.15,
    maxOwned: 1
  },
  {
    id: 'k_dining_table',
    cat: 'kitchen',
    name: 'Mesa de Comedor',
    icon: '🍽️',
    desc: 'Mesa familiar de madera cálida con mantelito crema (hasta 4 unidades).',
    cost: 3800,
    currency: 'puddings',
    ppsBonus: 0.05,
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
    ppsBonus: 0.05,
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
    ppsBonus: 0.05,
    maxOwned: 3,
    repeatable: true
  },
  {
    id: 'k_coffee_bar',
    cat: 'kitchen',
    name: 'Estación de Café Latte',
    icon: '☕',
    desc: 'Barra barista crema con máquina espresso cromada, molinillo y tacitas (hasta 2).',
    cost: 6800,
    currency: 'puddings',
    ppsBonus: 0.1,
    maxOwned: 2,
    repeatable: true
  },
  {
    id: 'k_pantry',
    cat: 'kitchen',
    name: 'Alacena Vintage de Tarros',
    icon: '🍯',
    desc: 'Estantería de cocina pastel llena de tarros de miel, mermelada y harina (hasta 2).',
    cost: 8800,
    currency: 'puddings',
    ppsBonus: 0.15,
    maxOwned: 2,
    repeatable: true
  },
  {
    id: 'k_bar_stool',
    cat: 'kitchen',
    name: 'Taburete Alto de Barra',
    icon: '🪑',
    desc: 'Taburete giratorio cromado con asiento mullido rosa fresa (hasta 6).',
    cost: 2400,
    currency: 'puddings',
    ppsBonus: 0.05,
    maxOwned: 6,
    repeatable: true
  },
  {
    id: 'k_bakery_case',
    cat: 'kitchen',
    name: 'Vitrina de Pastelería Oro',
    icon: '🍰',
    desc: 'Exclusiva 🌟: vitrina curva de cristal iluminada con tartas, flanes y macarons (hasta 2).',
    cost: 12,
    currency: 'golden',
    ppsBonus: 0.3,
    maxOwned: 2,
    repeatable: true
  },
  {
    id: 'k_choco_fountain',
    cat: 'kitchen',
    name: 'Fuente de Chocolate & Caramelo',
    icon: '🍫',
    desc: 'Exclusiva 🌟: cascada dorada de chocolate caliente con brochetas de fresa.',
    cost: 18,
    currency: 'golden',
    ppsBonus: 0.35,
    maxOwned: 1
  },
  {
    id: 'k_tea_bar_star',
    cat: 'kitchen',
    name: 'Barra de Té Matcha & Boba VIP',
    icon: '🧋',
    desc: 'Exclusiva 🌟: barra luminosa con dispensadores de perlas boba, tetera y carteles estrella.',
    cost: 15,
    currency: 'golden',
    ppsBonus: 0.3,
    maxOwned: 1
  },
  {
    id: 'k_oven_royal',
    cat: 'kitchen',
    name: 'Horno Artesanal de Leña Pastel',
    icon: '🥖',
    desc: 'Exclusiva 🌟: gran horno abovedado con fuego dorado, chimenea y panes recién horneados.',
    cost: 22,
    currency: 'golden',
    ppsBonus: 0.4,
    maxOwned: 1
  },

  // === BAÑO ===
  {
    id: 'b_tub',
    cat: 'bathroom',
    name: 'Bañera con Espuma',
    icon: '🛁',
    desc: 'Bañera vintage de patitas doradas llena de burbujas y un patito de goma.',
    cost: 7500,
    currency: 'puddings',
    ppsBonus: 0.1,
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
    ppsBonus: 0.1,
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
    ppsBonus: 0.1,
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
    ppsBonus: 0.05,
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
    ppsBonus: 0.05,
    maxOwned: 3,
    repeatable: true
  },
  {
    id: 'b_laundry',
    cat: 'bathroom',
    name: 'Lavadora Pastel',
    icon: '🫧',
    desc: 'Lavadora frontal con ojo de buey transparente y cesta de ropa limpia.',
    cost: 11500,
    currency: 'puddings',
    ppsBonus: 0.15,
    maxOwned: 1
  },
  {
    id: 'b_shower',
    cat: 'bathroom',
    name: 'Ducha de Cristal Lluvia',
    icon: '🚿',
    desc: 'Cabina de ducha esquinera con mampara celeste, plato mármol y rociador dorado.',
    cost: 10800,
    currency: 'puddings',
    ppsBonus: 0.15,
    maxOwned: 1
  },
  {
    id: 'b_scale_basket',
    cat: 'bathroom',
    name: 'Cesta Spa & Sales de Baño',
    icon: '🧴',
    desc: 'Mesita de bambú con esponjas, aceites esenciales y toallas enrolladas (hasta 3).',
    cost: 3200,
    currency: 'puddings',
    ppsBonus: 0.05,
    maxOwned: 3,
    repeatable: true
  },
  {
    id: 'b_mirror_lamp',
    cat: 'bathroom',
    name: 'Espejo Cuerpo Entero con Luz',
    icon: '🪞',
    desc: 'Espejo alto arqueado con marco de bambú y tira de bombillas cálidas (hasta 2).',
    cost: 7800,
    currency: 'puddings',
    ppsBonus: 0.1,
    maxOwned: 2,
    repeatable: true
  },
  {
    id: 'b_onsen_hinoki',
    cat: 'bathroom',
    name: 'Onsen Japonés de Ciprés',
    icon: '♨️',
    desc: 'Exclusiva 🌟: bañera termal tradicional de madera hinoki con agua turquesa, piedras y patito.',
    cost: 20,
    currency: 'golden',
    ppsBonus: 0.4,
    maxOwned: 1
  },
  {
    id: 'b_jacuzzi_star',
    cat: 'bathroom',
    name: 'Jacuzzi Burbujas Celestial',
    icon: '🫧',
    desc: 'Exclusiva 🌟: amplio spa hexagonal de mármol con chorros dorados y leds relajantes.',
    cost: 28,
    currency: 'golden',
    ppsBonus: 0.5,
    maxOwned: 1
  },
  {
    id: 'b_aroma_candle',
    cat: 'bathroom',
    name: 'Altar de Velas Aromáticas',
    icon: '🕯️',
    desc: 'Exclusiva 🌟: trípode dorado con velas encendidas de vainilla y pétalos de rosa (hasta 3).',
    cost: 8,
    currency: 'golden',
    ppsBonus: 0.25,
    maxOwned: 3,
    repeatable: true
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
    ppsBonus: 0.05,
    maxOwned: 4,
    repeatable: true
  },
  {
    id: 'd_wardrobe',
    cat: 'bedroom',
    name: 'Armario Ropero',
    icon: '🚪',
    desc: 'Gran armario de dos puertas en crema y miel para guardar todos tus trajes.',
    cost: 7800,
    currency: 'puddings',
    ppsBonus: 0.1,
    maxOwned: 2,
    repeatable: true
  },
  {
    id: 'd_vanity_desk',
    cat: 'bedroom',
    name: 'Tocador con Espejo',
    icon: '💄',
    desc: 'Tocador pastel con espejo con lucecitas, taburete y perfumes dulces.',
    cost: 11000,
    currency: 'puddings',
    ppsBonus: 0.15,
    maxOwned: 1
  },
  {
    id: 'd_desk',
    cat: 'bedroom',
    name: 'Escritorio de Estudio',
    icon: '💻',
    desc: 'Escritorio con portátil rosa, flexo cálido y cuaderno de recetas.',
    cost: 9800,
    currency: 'puddings',
    ppsBonus: 0.15,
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
    ppsBonus: 0.1,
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
    ppsBonus: 0.05,
    maxOwned: 4,
    repeatable: true
  },
  {
    id: 'd_bookshelf_arch',
    cat: 'bedroom',
    name: 'Librería Arco Pastel',
    icon: '📚',
    desc: 'Estantería arqueada crema llena de cuentos coloridos y una plantita colgante (hasta 3).',
    cost: 7200,
    currency: 'puddings',
    ppsBonus: 0.1,
    maxOwned: 3,
    repeatable: true
  },
  {
    id: 'd_beanbag',
    cat: 'bedroom',
    name: 'Puf Gigante Osito',
    icon: '🧸',
    desc: 'Sillón puf súper blando con orejitas de oso caramelo para descansar (hasta 4).',
    cost: 3400,
    currency: 'puddings',
    ppsBonus: 0.05,
    maxOwned: 4,
    repeatable: true
  },
  {
    id: 'd_clothes_rack',
    cat: 'bedroom',
    name: 'Perchero Boutique Kawaii',
    icon: '👗',
    desc: 'Burro dorado con vestiditos pastel colgados y cajita de zapatos abajo (hasta 2).',
    cost: 6800,
    currency: 'puddings',
    ppsBonus: 0.1,
    maxOwned: 2,
    repeatable: true
  },
  {
    id: 'd_neon_gaming',
    cat: 'bedroom',
    name: 'Setup Gamer Pastel RGB',
    icon: '🎮',
    desc: 'Exclusiva 🌟: escritorio con doble monitor neón, torre iluminada y silla orejitas gamer.',
    cost: 22,
    currency: 'golden',
    ppsBonus: 0.4,
    maxOwned: 1
  },
  {
    id: 'd_star_projector_lamp',
    cat: 'bedroom',
    name: 'Lámpara Proyector de Galaxia',
    icon: '🌌',
    desc: 'Exclusiva 🌟: esfera planetario luminosa sobre trípode con anillos cósmicos (hasta 2).',
    cost: 11,
    currency: 'golden',
    ppsBonus: 0.25,
    maxOwned: 2,
    repeatable: true
  },
  {
    id: 'd_music_box_stand',
    cat: 'bedroom',
    name: 'Caja de Música Gigante Purin',
    icon: '🎶',
    desc: 'Exclusiva 🌟: pedestal musical pastel con minifigura dorada giratoria bajo cúpula.',
    cost: 16,
    currency: 'golden',
    ppsBonus: 0.35,
    maxOwned: 1
  },
  {
    id: 'd_light_tent',
    cat: 'bedroom',
    name: 'Tipi de Lectura con Luces',
    icon: '⛺',
    desc: 'Exclusiva 🌟: tienda acogedora de tela crema con cojines suaves y guirnalda cálida.',
    cost: 14,
    currency: 'golden',
    ppsBonus: 0.3,
    maxOwned: 1
  },

  // === SALÓN Y DIVISORES ===
  {
    id: 'l_sofa',
    cat: 'living',
    name: 'Sofá Mullido Caramelo',
    icon: '🛋️',
    desc: 'Sofá de 2 plazas súper blandito con cojines pastel (hasta 3 unidades).',
    cost: 7200,
    currency: 'puddings',
    ppsBonus: 0.1,
    maxOwned: 3,
    repeatable: true
  },
  {
    id: 'l_armchair',
    cat: 'living',
    name: 'Sillón Orejero',
    icon: '🪑',
    desc: 'Sillón individual acogedor para leer junto a la ventana (hasta 4 unidades).',
    cost: 3600,
    currency: 'puddings',
    ppsBonus: 0.05,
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
    ppsBonus: 0.05,
    maxOwned: 3,
    repeatable: true
  },
  {
    id: 'l_tv',
    cat: 'living',
    name: 'Tele Retro Kawaii',
    icon: '📺',
    desc: 'Mueble de salón con televisor pastel encendido y manditos de consola.',
    cost: 14500,
    currency: 'puddings',
    ppsBonus: 0.2,
    maxOwned: 1
  },
  {
    id: 'l_fireplace',
    cat: 'living',
    name: 'Chimenea Acogedora',
    icon: '🔥',
    desc: 'Chimenea crema con ladrillos suaves, fuego cálido y reloj encima.',
    cost: 22500,
    currency: 'puddings',
    ppsBonus: 0.3,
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
    ppsBonus: 0.05,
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
    ppsBonus: 0.1,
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
    ppsBonus: 0.05,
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
    ppsBonus: 0.05,
    maxOwned: 6,
    repeatable: true
  },
  {
    id: 'l_corner_sofa',
    cat: 'living',
    name: 'Sofá Rinconera en L',
    icon: '🛋️',
    desc: 'Amplio sofá modular en forma de L con manta tejida y cojines pastel (hasta 2).',
    cost: 15500,
    currency: 'puddings',
    ppsBonus: 0.2,
    maxOwned: 2,
    repeatable: true
  },
  {
    id: 'l_floor_lamp',
    cat: 'living',
    name: 'Lámpara de Pie Tulipán',
    icon: '🌷',
    desc: 'Esbelto pie dorado con doble pantalla floral que ilumina el rincón favorito (hasta 4).',
    cost: 5400,
    currency: 'puddings',
    ppsBonus: 0.1,
    maxOwned: 4,
    repeatable: true
  },
  {
    id: 'l_cat_tree',
    cat: 'living',
    name: 'Torre Rascador de Felpa',
    icon: '🐾',
    desc: 'Árbol multinivel de peluche crema con casita, pompones y hamaca (hasta 2).',
    cost: 7600,
    currency: 'puddings',
    ppsBonus: 0.1,
    maxOwned: 2,
    repeatable: true
  },
  {
    id: 'l_vinyl_console',
    cat: 'living',
    name: 'Mueble Tocadiscos Retro',
    icon: '📻',
    desc: 'Aparador de nogal con giradiscos de vinilo, altavoces estéreo y colección de discos.',
    cost: 11200,
    currency: 'puddings',
    ppsBonus: 0.15,
    maxOwned: 1
  },
  {
    id: 'l_light_aquarium',
    cat: 'living',
    name: 'Acuario Panorámico de Salón',
    icon: '🐠',
    desc: 'Exclusiva 🌟: pecera luminosa panorámica sobre mueble blanco con corales y peces de colores.',
    cost: 24,
    currency: 'golden',
    ppsBonus: 0.45,
    maxOwned: 1
  },
  {
    id: 'l_grand_piano_gold',
    cat: 'living',
    name: 'Piano de Cola Dorado VIP',
    icon: '🎹',
    desc: 'Exclusiva 🌟: majestuoso piano de cola blanco marfil con tapa abierta, arpa dorada y banqueta.',
    cost: 32,
    currency: 'golden',
    ppsBonus: 0.5,
    maxOwned: 1
  },
  {
    id: 'l_jukebox_neon',
    cat: 'living',
    name: 'Jukebox Retro Neón',
    icon: '🎵',
    desc: 'Exclusiva 🌟: gramola vintage con arcos neón arcoíris brillantes y altavoz dorado.',
    cost: 19,
    currency: 'golden',
    ppsBonus: 0.35,
    maxOwned: 1
  },
  {
    id: 'l_kotatsu_table',
    cat: 'living',
    name: 'Mesa Kotatsu Japonesa',
    icon: '🍊',
    desc: 'Exclusiva 🌟: mesita baja acogedora con edredón acolchado, té verde y mandarinas encima.',
    cost: 13,
    currency: 'golden',
    ppsBonus: 0.3,
    maxOwned: 1
  },
  {
    id: 'l_star_display',
    cat: 'living',
    name: 'Vitrina Real de Trofeos',
    icon: '🏆',
    desc: 'Exclusiva 🌟: expositor iluminado con copa de oro, gemas y recuerdos del museo (hasta 2).',
    cost: 16,
    currency: 'golden',
    ppsBonus: 0.35,
    maxOwned: 2,
    repeatable: true
  },

  // === JARDÍN Y EXTERIOR ===
  {
    id: 'g_bench',
    cat: 'garden',
    name: 'Banco de Jardín Pastel',
    icon: '🪑',
    desc: 'Banco romántico de hierro crema y listones miel ideal para paseos al aire libre (hasta 4).',
    cost: 4800,
    currency: 'puddings',
    ppsBonus: 0.1,
    maxOwned: 4,
    repeatable: true
  },
  {
    id: 'g_picnic_set',
    cat: 'garden',
    name: 'Mesa de Picnic con Sombrilla',
    icon: '⛱️',
    desc: 'Mesa de campo con mantel vichy rosa, cesta de merienda y sombrilla pastel (hasta 2).',
    cost: 7500,
    currency: 'puddings',
    ppsBonus: 0.1,
    maxOwned: 2,
    repeatable: true
  },
  {
    id: 'g_flower_bed',
    cat: 'garden',
    name: 'Jardinera de Tulipanes',
    icon: '🌷',
    desc: 'Macetero alargado de madera repleto de tulipanes rosas, amarillos y lila (hasta 6).',
    cost: 3200,
    currency: 'puddings',
    ppsBonus: 0.05,
    maxOwned: 6,
    repeatable: true
  },
  {
    id: 'g_stone_lantern',
    cat: 'garden',
    name: 'Farol de Piedra Zen',
    icon: '🏮',
    desc: 'Exclusiva 🌟: farolillo japonés Tōrō tallado con cálida luz interior de papel (hasta 4).',
    cost: 7,
    currency: 'golden',
    ppsBonus: 0.2,
    maxOwned: 4,
    repeatable: true
  },
  {
    id: 'g_sakura_lantern_gazebo',
    cat: 'garden',
    name: 'Cenador Sakura Imperial',
    icon: '🌸',
    desc: 'Exclusiva 🌟: pabellón abierto con pilares blancos, techo de cerezos y farolillos encendidos.',
    cost: 28,
    currency: 'golden',
    ppsBonus: 0.5,
    maxOwned: 1
  },
  {
    id: 'g_koi_pond',
    cat: 'garden',
    name: 'Estanque Koi con Nenúfares',
    icon: '🎏',
    desc: 'Exclusiva 🌟: estanque de piedras naturales con nenúfares floridos y pececitos koi naranjas.',
    cost: 22,
    currency: 'golden',
    ppsBonus: 0.4,
    maxOwned: 1
  },
  {
    id: 'g_swing_chair',
    cat: 'garden',
    name: 'Columpio Huevo de Mimbre',
    icon: '🌿',
    desc: 'Exclusiva 🌟: sillón colgante trenzado suspendido de un arco dorado con cojín pastel (hasta 2).',
    cost: 15,
    currency: 'golden',
    ppsBonus: 0.3,
    maxOwned: 2,
    repeatable: true
  },
  {
    id: 'g_marble_fountain',
    cat: 'garden',
    name: 'Fuente Jardín de los Deseos',
    icon: '⛲',
    desc: 'Exclusiva 🌟: fuente clásica de dos pisos en mármol blanco con agua turquesa y destellos oro.',
    cost: 25,
    currency: 'golden',
    ppsBonus: 0.45,
    maxOwned: 1
  },
  {
    id: 'g_tea_pergola',
    cat: 'garden',
    name: 'Mesa de Té de Jardín VIP',
    icon: '🫖',
    desc: 'Exclusiva 🌟: mesita forjada con pérgola floral, tetera dorada y torre de scones dulces.',
    cost: 18,
    currency: 'golden',
    ppsBonus: 0.35,
    maxOwned: 1
  },
  // === RECOMPENSAS EXCLUSIVAS DEL LIBRO DE AMISTAD VIP (Cuadros Retrato y Peluches 3D) ===
  { id: 'vip_portrait_pochacco', cat: 'living', name: 'Cuadro de Pochacco', icon: '🖼️', desc: 'Retrato firmado de Pochacco (Amistad Nv.1).', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, vipRewardOnly: true },
  { id: 'vip_plush_pochacco', cat: 'living', name: 'Peluche de Pochacco', icon: '🧸', desc: 'Peluche 3D coleccionable de Pochacco (Amistad Nv.2).', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, vipRewardOnly: true },
  { id: 'vip_portrait_cinnamoroll', cat: 'living', name: 'Cuadro de Cinnamoroll', icon: '🖼️', desc: 'Retrato celestial de Cinnamoroll (Amistad Nv.1).', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, vipRewardOnly: true },
  { id: 'vip_plush_cinnamoroll', cat: 'living', name: 'Peluche de Cinnamoroll', icon: '🧸', desc: 'Peluche 3D esponjoso de Cinnamoroll (Amistad Nv.2).', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, vipRewardOnly: true },
  { id: 'vip_portrait_keroppi', cat: 'living', name: 'Cuadro de Keroppi', icon: '🖼️', desc: 'Retrato alegre de Keroppi (Amistad Nv.1).', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, vipRewardOnly: true },
  { id: 'vip_plush_keroppi', cat: 'living', name: 'Peluche de Keroppi', icon: '🧸', desc: 'Peluche 3D de Keroppi (Amistad Nv.2).', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, vipRewardOnly: true },
  { id: 'vip_portrait_kuromi', cat: 'living', name: 'Cuadro de Kuromi', icon: '🖼️', desc: 'Retrato kawaii-rebelde de Kuromi (Amistad Nv.1).', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, vipRewardOnly: true },
  { id: 'vip_plush_kuromi', cat: 'living', name: 'Peluche de Kuromi', icon: '🧸', desc: 'Peluche 3D de Kuromi (Amistad Nv.2).', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, vipRewardOnly: true },
  { id: 'vip_portrait_badtzmaru', cat: 'living', name: 'Cuadro de Badtz-Maru', icon: '🖼️', desc: 'Retrato rebelde de Badtz-Maru (Amistad Nv.1).', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, vipRewardOnly: true },
  { id: 'vip_plush_badtzmaru', cat: 'living', name: 'Peluche de Badtz-Maru', icon: '🧸', desc: 'Peluche 3D de Badtz-Maru (Amistad Nv.2).', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, vipRewardOnly: true },
  { id: 'vip_portrait_mymelody', cat: 'living', name: 'Cuadro de My Melody', icon: '🖼️', desc: 'Retrato dulcísimo de My Melody (Amistad Nv.1).', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, vipRewardOnly: true },
  { id: 'vip_plush_mymelody', cat: 'living', name: 'Peluche de My Melody', icon: '🧸', desc: 'Peluche 3D de My Melody con su capucha rosa (Amistad Nv.2).', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, vipRewardOnly: true },
  { id: 'vip_portrait_hellokitty', cat: 'living', name: 'Cuadro de Hello Kitty', icon: '🖼️', desc: 'Retrato icónico de Hello Kitty (Amistad Nv.1).', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, vipRewardOnly: true },
  { id: 'vip_plush_hellokitty', cat: 'living', name: 'Peluche de Hello Kitty', icon: '🧸', desc: 'Peluche 3D de Hello Kitty con su lazo rojo (Amistad Nv.2).', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, vipRewardOnly: true },
  { id: 'vip_portrait_tuxedosam', cat: 'living', name: 'Cuadro de Tuxedosam', icon: '🖼️', desc: 'Retrato marinero de Tuxedosam (Amistad Nv.1).', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, vipRewardOnly: true },
  { id: 'vip_plush_tuxedosam', cat: 'living', name: 'Peluche de Tuxedosam', icon: '🧸', desc: 'Peluche 3D de Tuxedosam con su pajarita roja (Amistad Nv.2).', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, vipRewardOnly: true },
  { id: 'vip_portrait_piplup', cat: 'living', name: 'Cuadro de Piplup', icon: '🖼️', desc: 'Retrato invernal de Piplup (Amistad Nv.1).', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, vipRewardOnly: true },
  { id: 'vip_plush_piplup', cat: 'living', name: 'Peluche de Piplup', icon: '🧸', desc: 'Peluche 3D esponjoso de Piplup (Amistad Nv.2).', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, vipRewardOnly: true },
  { id: 'vip_portrait_hollow_knight', cat: 'living', name: 'Cuadro de El Caballerito', icon: '🖼️', desc: 'Retrato solemne de El Caballerito (Amistad Nv.1).', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, vipRewardOnly: true },
  { id: 'vip_plush_hollow_knight', cat: 'living', name: 'Peluche de El Caballerito', icon: '🧸', desc: 'Peluche 3D de El Caballerito con su capa (Amistad Nv.2).', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, vipRewardOnly: true },
  // === RECOMPENSAS EXCLUSIVAS DEL PASE NAVIDEÑO (Temporada hasta 31 de Enero) ===
  { id: 'xmas_wreath_stand', cat: 'living', name: 'Corona Navideña con Pedestal', icon: '🎄', desc: 'Exclusivo Pase Navideño: corona festiva con lazo rojo y bayas doradas.', cost: 0, currency: 'puddings', ppsBonus: 0.25, maxOwned: 1, battlePassOnly: true },
  { id: 'xmas_present_pile', cat: 'living', name: 'Montaña de Regalos Navideños', icon: '🎁', desc: 'Exclusivo Pase Navideño: pila de regalos envueltos con lazos dorados.', cost: 0, currency: 'puddings', ppsBonus: 0.28, maxOwned: 1, battlePassOnly: true },
  { id: 'xmas_gingerbread_house', cat: 'kitchen', name: 'Casita de Jengibre Gigante', icon: '🏠', desc: 'Exclusivo Pase Navideño: casita de galleta con glaseado blanco y caramelos.', cost: 0, currency: 'puddings', ppsBonus: 0.32, maxOwned: 1, battlePassOnly: true },
  { id: 'xmas_snowman_lamp', cat: 'garden', name: 'Muñeco de Nieve Luminoso', icon: '⛄', desc: 'Exclusivo Pase Navideño: muñeco de nieve con bufanda roja y farol cálido.', cost: 0, currency: 'puddings', ppsBonus: 0.35, maxOwned: 1, battlePassOnly: true },
  { id: 'xmas_fireplace', cat: 'living', name: 'Chimenea Navideña con Calcetines', icon: '🔥', desc: 'Exclusivo Pase Navideño: chimenea con fuego acogedor, guirnalda y calcetines.', cost: 0, currency: 'puddings', ppsBonus: 0.40, maxOwned: 1, battlePassOnly: true },
  { id: 'xmas_tree_grand', cat: 'living', name: 'Gran Árbol de Navidad SMORS', icon: '🌟', desc: 'Exclusivo Pase Navideño: abeto gigante decorado con bolas y estrella dorada.', cost: 0, currency: 'puddings', ppsBonus: 0.45, maxOwned: 1, battlePassOnly: true },
  { id: 'xmas_candycane_lamp', cat: 'living', name: 'Farola de Bastón de Caramelo', icon: '🍬', desc: 'Exclusivo Pase Navideño: farola a rayas rojas y blancas con globo cálido.', cost: 0, currency: 'puddings', ppsBonus: 0.24, maxOwned: 1, battlePassOnly: true },
  { id: 'xmas_cocoa_cart', cat: 'kitchen', name: 'Carrito de Chocolate Caliente', icon: '☕', desc: 'Exclusivo Pase Navideño: carrito festivo con caldera humeante y tazas.', cost: 0, currency: 'puddings', ppsBonus: 0.28, maxOwned: 1, battlePassOnly: true },
  { id: 'xmas_nutcracker', cat: 'living', name: 'Figura de Cascanueces Real', icon: '💂', desc: 'Exclusivo Pase Navideño: soldadito cascanueces pintado en rojo y oro.', cost: 0, currency: 'puddings', ppsBonus: 0.30, maxOwned: 1, battlePassOnly: true },
  { id: 'xmas_snowglobe', cat: 'living', name: 'Bola de Nieve Gigante', icon: '🔮', desc: 'Exclusivo Pase Navideño: cúpula de cristal con pino nevado y peana dorada.', cost: 0, currency: 'puddings', ppsBonus: 0.30, maxOwned: 1, battlePassOnly: true },
  { id: 'xmas_sleigh_bed', cat: 'beds', uniqueGroup: 'bed', name: 'Cama Trineo de Santa', icon: '🛷', desc: 'Exclusivo Pase Navideño: acogedora cama con forma de trineo rojo y mantita.', cost: 0, currency: 'puddings', ppsBonus: 0.36, maxOwned: 1, battlePassOnly: true },
  { id: 'xmas_cookie_table', cat: 'kitchen', name: 'Mesa de Galletas Navideñas', icon: '🍪', desc: 'Exclusivo Pase Navideño: mesa redonda llena de galletas decoradas y leche.', cost: 0, currency: 'puddings', ppsBonus: 0.30, maxOwned: 1, battlePassOnly: true },
  { id: 'xmas_train_set', cat: 'living', name: 'Tren de Juguete Polar', icon: '🚂', desc: 'Exclusivo Pase Navideño: locomotora roja y dorada sobre vías nevadas.', cost: 0, currency: 'puddings', ppsBonus: 0.32, maxOwned: 1, battlePassOnly: true },
  { id: 'xmas_northpole_mailbox', cat: 'garden', name: 'Buzón del Polo Norte', icon: '📮', desc: 'Exclusivo Pase Navideño: buzón rojo nevado para las cartas a Santa.', cost: 0, currency: 'puddings', ppsBonus: 0.28, maxOwned: 1, battlePassOnly: true },
  { id: 'xmas_star_rug', cat: 'living', name: 'Alfombra Estrella Invernal', icon: '⭐', desc: 'Exclusivo Pase Navideño: alfombra circular roja con estrella dorada bordada.', cost: 0, currency: 'puddings', ppsBonus: 0.25, maxOwned: 1, battlePassOnly: true },
  { id: 'xmas_velvet_armchair', cat: 'living', name: 'Sillón de Terciopelo Navideño', icon: '🛋️', desc: 'Exclusivo Pase Navideño: sillón mullido burdeos con cojín de nieve.', cost: 0, currency: 'puddings', ppsBonus: 0.32, maxOwned: 1, battlePassOnly: true },
  { id: 'xmas_cuckoo_clock', cat: 'living', name: 'Reloj Cuco de Cabaña', icon: '🕰️', desc: 'Exclusivo Pase Navideño: reloj alpino de madera con tejado nevado.', cost: 0, currency: 'puddings', ppsBonus: 0.30, maxOwned: 1, battlePassOnly: true },
  { id: 'xmas_ice_bench', cat: 'garden', name: 'Banco de Cristal de Hielo', icon: '🧊', desc: 'Exclusivo Pase Navideño: banco translúcido azul glacial con brillo suave.', cost: 0, currency: 'puddings', ppsBonus: 0.34, maxOwned: 1, battlePassOnly: true },
  { id: 'xmas_mistletoe_arch', cat: 'garden', name: 'Arco de Muérdago y Luces', icon: '🌿', desc: 'Exclusivo Pase Navideño: arco festivo cubierto de pino, bayas y luces.', cost: 0, currency: 'puddings', ppsBonus: 0.38, maxOwned: 1, battlePassOnly: true },
  { id: 'xmas_reindeer_statue', cat: 'garden', name: 'Escultura de Reno Dorado', icon: '🦌', desc: 'Exclusivo Pase Navideño: elegante reno dorado sobre peana de nieve.', cost: 0, currency: 'puddings', ppsBonus: 0.40, maxOwned: 1, battlePassOnly: true },
  { id: 'xmas_story_bookshelf', cat: 'living', name: 'Estantería de Cuentos de Invierno', icon: '📚', desc: 'Exclusivo Pase Navideño: librero de madera decorado con guirnaldas y tomos.', cost: 0, currency: 'puddings', ppsBonus: 0.36, maxOwned: 1, battlePassOnly: true },
  { id: 'xmas_white_piano', cat: 'living', name: 'Piano de Cola Nevada', icon: '🎹', desc: 'Exclusivo Pase Navideño: piano blanco reluciente con lazo rojo de gala.', cost: 0, currency: 'puddings', ppsBonus: 0.42, maxOwned: 1, battlePassOnly: true },
  { id: 'xmas_hot_tub_winter', cat: 'garden', name: 'Termal Invernal de Madera', icon: '♨️', desc: 'Exclusivo Pase Navideño: bañera japonesa de cedro con vapor cálido y nieve.', cost: 0, currency: 'puddings', ppsBonus: 0.44, maxOwned: 1, battlePassOnly: true },
  { id: 'xmas_carousel_mini', cat: 'living', name: 'Tiovivo Musical de Navidad', icon: '🎠', desc: 'Exclusivo Pase Navideño: tiovivo en miniatura dorado con carpa roja y blanca.', cost: 0, currency: 'puddings', ppsBonus: 0.48, maxOwned: 1, battlePassOnly: true },
  // === RECOMPENSAS EXCLUSIVAS DE GACHAPON (Centro Lúdico / Casino Purin) ===
  { id: 'gacha_mini_capsule', cat: 'living', name: 'Capsulero Pastel Gacha', icon: '🔮', desc: 'Expositor 3D con cápsulas coleccionables del Centro Lúdico.', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_plush_claw', cat: 'living', name: 'Osito de Máquina Gancho', icon: '🧸', desc: 'Adorable peluche pastel con lazo ganado en el Centro Lúdico.', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_mini_machine', cat: 'living', name: 'Mini Máquina Gachapon', icon: '🎰', desc: 'Réplica 3D con cúpula de cristal y cápsulas de colores para tu sala.', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_neon_star', cat: 'living', name: 'Lámpara Neón Lucky Star', icon: '⭐', desc: 'Estrella luminosa dorada sobre pedestal del Casino Purin.', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_arcade_cabinet', cat: 'living', name: 'Recreativa Retro SMORS', icon: '🕹️', desc: 'Cabina arcade 3D legendaria con pantalla brillante y joystick.', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_diamond_throne', cat: 'living', name: 'Trono de Cristal Casino', icon: '👑', desc: 'Trono majestuoso de terciopelo rubí y pilares de cristal zafiro.', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, gachaRewardOnly: true },
  // Nuevos muebles Gachapon Dorado
  { id: 'gacha_pudding_stool', cat: 'living', name: 'Taburete Pudin Pastel', icon: '🍮', desc: 'Taburete blandito con forma de pudin de caramelo del Gachapon.', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_lucky_vase', cat: 'living', name: 'Jarrón Flores de la Suerte', icon: '🌷', desc: 'Jarrón pastel con tulipanes y tréboles dorados.', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_plush_bunny', cat: 'living', name: 'Peluche Conejito Fresa', icon: '🐰', desc: 'Tierno peluche de conejito rosa ganado en el Centro Lúdico.', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_candy_jar', cat: 'living', name: 'Tarro Caramelos Arcoíris', icon: '🍬', desc: 'Dispensador de cristal lleno de caramelos de colores.', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_sakura_lamp', cat: 'living', name: 'Farolillo Sakura Neón', icon: '🏮', desc: 'Lámpara japonesa de flores de cerezo con brillo rosado cálido.', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_claw_machine', cat: 'living', name: 'Máquina Gancho Peluches', icon: '🪝', desc: 'Máquina recreativa 3D con gancho metálico y peluches pastel dentro.', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, gachaRewardOnly: true },
  // Cuadros de pared Gachapon Dorado (8)
  { id: 'gacha_art_pudding', cat: 'living', name: 'Cuadro "Pudin Pop-Art"', icon: '🖼️', desc: 'Lienzo colorido estilo pop-art de un pudin sonriente.', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_art_sakura', cat: 'living', name: 'Cuadro "Brisa de Cerezos"', icon: '🌸', desc: 'Pintura pastel de pétalos de sakura volando al viento.', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_art_sunset', cat: 'living', name: 'Cuadro "Atardecer SMORS"', icon: '🌇', desc: 'Paisaje cálido del atardecer dorado sobre la cafetería.', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_art_strawberry', cat: 'living', name: 'Cuadro "Tarta de Fresas"', icon: '🍓', desc: 'Ilustración dulce de pastelería con fresas y nata.', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_art_cat', cat: 'living', name: 'Cuadro "Gatito Maneki"', icon: '🐱', desc: 'Obra kawaii del gatito de la buena suerte con cascabel.', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_art_starry', cat: 'living', name: 'Cuadro "Noche Estrellada"', icon: '🌌', desc: 'Cielo nocturno añil con estrellas remolinantes y luna crema.', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_art_neon_cafe', cat: 'living', name: 'Cuadro "Neón Tokio Café"', icon: '🌃', desc: 'Arte nocturno vibrante con neones rosas y cian.', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_art_golden_crown', cat: 'living', name: 'Cuadro "Retrato Real Oro"', icon: '👑', desc: 'Obra maestra con marco dorado y corona legendaria.', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, gachaRewardOnly: true },
  // Muebles y cuadros EXCLUSIVOS de Gachapon Diamante 💎 (6)
  { id: 'gacha_dia_chandelier_stand', cat: 'living', name: 'Lámpara Pie de Diamantes', icon: '💎', desc: 'Exclusivo 💎: lámpara de pie con prismas de cristal zafiro luminosos.', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_dia_fountain', cat: 'living', name: 'Fuente de Cristal Zafiro', icon: '⛲', desc: 'Exclusivo 💎: fuente interior luminosa de agua turquesa y cristales.', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_dia_piano', cat: 'living', name: 'Piano de Cola Cristalino', icon: '🎹', desc: 'Exclusivo 💎: piano de cola blanco perlado con teclas y brillo zafiro.', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_art_dia_galaxy', cat: 'living', name: 'Cuadro "Nebulosa Diamante"', icon: '🌠', desc: 'Exclusivo 💎: lienzo holográfico galáctico con marco zafiro.', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_art_dia_palace', cat: 'living', name: 'Cuadro "Palacio de Cristal"', icon: '🏰', desc: 'Exclusivo 💎: pintura de un castillo cristalino sobre nubes.', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, gachaRewardOnly: true },
  { id: 'gacha_art_dia_angel', cat: 'living', name: 'Cuadro "Purin Celestial"', icon: '👼', desc: 'Exclusivo 💎: retablo legendario dorado con aureola de diamante.', cost: 0, currency: 'puddings', ppsBonus: 0.2, maxOwned: 1, gachaRewardOnly: true }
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

    // === +42 NUEVOS MUEBLES 3D PROCEDURALES (CAMAS, COCINA, BAÑO, DORMITORIO, SALÓN Y JARDÍN) ===
    case 'bed_sakura': {
      const tatami = mat('#DCE4B2', 0.85);
      const sakura = mat('#F9A8D4', 0.65);
      const sakuraDeep = mat('#EC4899', 0.55);
      addBox(1.75, 0.14, 1.95, wood, 0, 0.07, 0);
      addBox(1.58, 0.06, 1.78, tatami, 0, 0.16, 0);
      addBox(1.40, 0.18, 1.62, cream, 0, 0.28, 0.02);
      addBox(1.42, 0.14, 1.02, sakura, 0, 0.36, 0.28);
      addSph(0.24, mat('#FFF1F2', 0.85), 0, 0.44, -0.56, 1.45, 0.42, 0.82);
      addBox(1.62, 0.68, 0.10, darkWood, 0, 0.46, -0.90);
      for (let i = 0; i < 5; i++) {
        const fx = -0.52 + i * 0.26;
        addSph(0.08, i % 2 === 0 ? sakura : sakuraDeep, fx, 0.72 + (i % 2) * 0.06, -0.83, 1, 1, 0.45);
      }
      break;
    }
    case 'bed_pudding': {
      const puddingBody = mat('#FFE07D', 0.72);
      const glaze = mat('#8A421A', 0.38, 0.08);
      addCyl(0.88, 0.94, 0.20, cream, 0, 0.10, 0, 28);
      addCyl(0.74, 0.86, 0.34, puddingBody, 0, 0.30, 0, 28);
      addCyl(0.75, 0.75, 0.09, glaze, 0, 0.44, 0, 28);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        addSph(0.11, glaze, Math.cos(a) * 0.74, 0.36, Math.sin(a) * 0.74, 0.8, 1.35, 0.8);
      }
      addSph(0.24, mat('#FFFDF5', 0.85), 0, 0.52, -0.44, 1.35, 0.45, 0.85);
      addCyl(0.18, 0.20, 0.08, glaze, -0.42, 0.50, -0.48, 16);
      break;
    }
    case 'bed_princess': {
      const pearl = mat('#FFF7FB', 0.45, 0.15);
      const rose = mat('#FB7185', 0.55);
      addBox(1.65, 0.22, 1.88, gold, 0, 0.20, 0);
      addBox(1.48, 0.20, 1.72, pearl, 0, 0.36, 0);
      addBox(1.50, 0.14, 1.06, pastelPink, 0, 0.44, 0.28);
      addSph(0.24, rose, 0, 0.54, -0.56, 1.45, 0.45, 0.85);
      [[-0.78, -0.68], [0.78, -0.68], [-0.78, 0.68], [0.78, 0.68]].forEach(([wx, wz]) => {
        const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.035, 8, 20), gold);
        wheel.rotation.y = Math.PI / 2;
        wheel.position.set(wx, 0.21, wz);
        g.add(wheel);
      });
      const arch = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.045, 10, 28, Math.PI), gold);
      arch.position.set(0, 0.65, -0.82);
      g.add(arch);
      addSph(0.12, rose, 0, 1.50, -0.82, 1.4, 0.8, 0.7);
      break;
    }
    case 'bed_starlight': {
      const midnight = mat('#1E295E', 0.48, 0.15);
      const glowStar = mat('#FDE047', 0.2, 0.5, '#FACC15', 0.65);
      addBox(1.66, 0.26, 1.88, midnight, 0, 0.15, 0);
      addBox(1.50, 0.20, 1.72, mat('#EEF2FF', 0.75), 0, 0.36, 0);
      addBox(1.52, 0.14, 1.08, mat('#818CF8', 0.65), 0, 0.43, 0.28);
      addSph(0.24, cream, 0, 0.52, -0.54, 1.45, 0.45, 0.85);
      const moon = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.08, 12, 32, Math.PI * 1.25), gold);
      moon.position.set(-0.08, 0.96, -0.88);
      moon.rotation.z = -0.35;
      g.add(moon);
      addCyl(0.012, 0.012, 0.36, gold, 0.44, 1.38, -0.86, 8);
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), glowStar);
      star.position.set(0.44, 1.15, -0.86);
      g.add(star);
      break;
    }

    case 'k_coffee_bar': {
      addBox(1.26, 0.86, 0.64, cream, 0, 0.43, 0);
      addBox(1.32, 0.07, 0.68, wood, 0, 0.89, 0);
      addBox(0.56, 0.42, 0.34, mat('#F87171', 0.35, 0.25), -0.22, 1.13, -0.05);
      addBox(0.48, 0.08, 0.26, chrome, -0.22, 1.36, -0.05);
      addCyl(0.05, 0.05, 0.12, chrome, -0.32, 1.12, 0.15, 10);
      addCyl(0.05, 0.05, 0.12, chrome, -0.12, 1.12, 0.15, 10);
      addCyl(0.09, 0.11, 0.28, caramel, 0.32, 1.06, -0.06, 12);
      addCyl(0.11, 0.08, 0.10, cream, 0.24, 0.97, 0.18, 12);
      addCyl(0.11, 0.08, 0.10, pastelPink, 0.42, 0.97, 0.18, 12);
      break;
    }
    case 'k_pantry': {
      const sage = mat('#B8DEC7', 0.62);
      addBox(1.06, 1.72, 0.48, sage, 0, 0.86, 0);
      addBox(0.96, 1.14, 0.42, cream, 0, 1.08, 0.04);
      [0.62, 0.98, 1.34].forEach((sy, r) => {
        addBox(0.94, 0.04, 0.42, wood, 0, sy, 0.05);
        [-0.28, 0, 0.28].forEach((jx, c) => {
          const jarMat = (r + c) % 3 === 0 ? gold : ((r + c) % 3 === 1 ? pastelPink : pastelBlue);
          addCyl(0.08, 0.08, 0.20, jarMat, jx, sy + 0.12, 0.08, 12);
          addCyl(0.085, 0.085, 0.04, darkWood, jx, sy + 0.23, 0.08, 12);
        });
      });
      break;
    }
    case 'k_bar_stool': {
      addCyl(0.28, 0.30, 0.05, chrome, 0, 0.03, 0, 20);
      addCyl(0.045, 0.045, 0.68, chrome, 0, 0.38, 0, 12);
      const footRing = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.02, 8, 20), chrome);
      footRing.rotation.x = Math.PI / 2;
      footRing.position.y = 0.26;
      g.add(footRing);
      addCyl(0.25, 0.23, 0.12, pastelPink, 0, 0.76, 0, 22);
      addBox(0.42, 0.20, 0.08, pastelPink, 0, 0.88, -0.20);
      addBox(0.44, 0.04, 0.10, cream, 0, 0.98, -0.20);
      break;
    }
    case 'k_bakery_case': {
      const glass = mat('#E0F7FF', 0.12, 0.1, '#FFF8D6', 0.28);
      glass.transparent = true; glass.opacity = 0.45;
      const warmGlow = mat('#FFF3B0', 0.25, 0.2, '#FDE047', 0.55);
      addBox(1.38, 0.58, 0.68, cream, 0, 0.29, 0);
      addBox(1.42, 0.06, 0.72, gold, 0, 0.60, 0);
      addBox(1.30, 0.66, 0.56, glass, 0, 0.96, -0.02);
      addBox(1.34, 0.05, 0.60, gold, 0, 1.31, -0.02);
      addBox(1.22, 0.03, 0.42, warmGlow, 0, 0.92, -0.02);
      [-0.38, 0, 0.38].forEach((cx, i) => {
        addCyl(0.12, 0.12, 0.12, i === 0 ? pastelPink : (i === 1 ? mat('#FBBF24', 0.5) : pastelMint), cx, 0.70, 0.04, 14);
        addCyl(0.11, 0.13, 0.11, i === 1 ? pastelPink : caramel, cx, 1.00, 0.02, 14);
      });
      break;
    }
    case 'k_choco_fountain': {
      const choco = mat('#4E2712', 0.22, 0.15, '#2A1205', 0.1);
      addBox(0.76, 0.72, 0.76, cream, 0, 0.36, 0);
      addBox(0.80, 0.06, 0.80, gold, 0, 0.74, 0);
      addCyl(0.32, 0.30, 0.12, chrome, 0, 0.82, 0, 22);
      addCyl(0.28, 0.28, 0.04, choco, 0, 0.88, 0, 20);
      addCyl(0.09, 0.11, 0.58, choco, 0, 1.16, 0, 16);
      addCyl(0.22, 0.22, 0.06, choco, 0, 1.08, 0, 20);
      addCyl(0.15, 0.15, 0.05, choco, 0, 1.30, 0, 18);
      addSph(0.07, mat('#FB7185', 0.5), 0.24, 0.92, 0.22);
      addSph(0.07, mat('#FB7185', 0.5), -0.24, 0.92, 0.22);
      break;
    }
    case 'k_tea_bar_star': {
      const matcha = mat('#86EFAC', 0.5);
      const neonSign = mat('#FDE047', 0.2, 0.4, '#F59E0B', 0.6);
      addBox(1.44, 0.90, 0.66, wood, 0, 0.45, 0);
      addBox(1.50, 0.07, 0.72, cream, 0, 0.93, 0);
      addBox(0.08, 0.92, 0.08, darkWood, -0.62, 1.38, -0.24);
      addBox(0.08, 0.92, 0.08, darkWood, 0.62, 1.38, -0.24);
      addBox(1.46, 0.22, 0.14, matcha, 0, 1.80, -0.24);
      addSph(0.11, neonSign, 0, 1.80, -0.14);
      [-0.36, 0, 0.36].forEach((bx, i) => {
        const jarM = i === 0 ? matcha : (i === 1 ? pastelPink : caramel);
        addCyl(0.11, 0.11, 0.34, jarM, bx, 1.14, 0, 14);
        addCyl(0.12, 0.12, 0.04, gold, bx, 1.32, 0, 14);
      });
      break;
    }
    case 'k_oven_royal': {
      const brick = mat('#E6A88A', 0.8);
      const fireGlow = mat('#FF9E3D', 0.25, 0, '#FF6B1A', 0.85);
      addBox(1.30, 0.72, 1.02, cream, 0, 0.36, 0);
      addBox(1.36, 0.07, 1.08, wood, 0, 0.74, 0);
      addSph(0.56, brick, 0, 0.98, -0.04, 1.08, 0.92, 0.92);
      addBox(0.54, 0.38, 0.14, mat('#3A2820', 0.6), 0, 0.96, 0.42);
      addBox(0.42, 0.26, 0.08, fireGlow, 0, 0.92, 0.44);
      addCyl(0.12, 0.14, 0.68, brick, 0, 1.66, -0.18, 14);
      addCyl(0.16, 0.13, 0.08, gold, 0, 2.00, -0.18, 14);
      addBox(0.42, 0.06, 0.28, caramel, 0, 0.79, 0.44);
      break;
    }

    case 'b_shower': {
      const glass = mat('#D8F3FF', 0.15, 0.1);
      glass.transparent = true; glass.opacity = 0.42;
      addBox(1.06, 0.12, 1.06, cream, 0, 0.06, 0);
      addBox(0.98, 0.03, 0.98, pastelBlue, 0, 0.13, 0);
      addBox(0.06, 1.90, 1.02, glass, -0.49, 1.07, 0);
      addBox(1.02, 1.90, 0.06, glass, 0, 1.07, -0.49);
      addCyl(0.03, 0.03, 1.85, gold, 0, 1.05, -0.44, 10);
      addBox(0.05, 0.05, 0.40, gold, 0, 1.94, -0.24);
      addCyl(0.15, 0.05, 0.08, gold, 0, 1.90, -0.04, 16);
      addCyl(0.02, 0.02, 0.24, pastelBlue, -0.05, 1.55, -0.04, 6);
      addCyl(0.02, 0.02, 0.24, pastelBlue, 0.06, 1.48, -0.04, 6);
      break;
    }
    case 'b_scale_basket': {
      const bamboo = mat('#D8B579', 0.65);
      addBox(0.76, 0.62, 0.44, bamboo, 0, 0.31, 0);
      addBox(0.72, 0.04, 0.40, cream, 0, 0.64, 0);
      addCyl(0.14, 0.12, 0.18, wood, -0.18, 0.75, 0, 14);
      addCyl(0.06, 0.06, 0.20, pastelPink, 0.16, 0.76, -0.06, 12);
      addCyl(0.06, 0.06, 0.16, pastelMint, 0.28, 0.74, 0.04, 12);
      addCyl(0.09, 0.09, 0.28, cream, -0.16, 0.32, 0, 12);
      addCyl(0.09, 0.09, 0.28, pastelPink, 0.16, 0.32, 0, 12);
      break;
    }
    case 'b_mirror_lamp': {
      const bamboo = mat('#D4A36A', 0.6);
      const mirrorGlass = mat('#EAF8FF', 0.1, 0.85, '#B8E8FF', 0.22);
      const bulb = mat('#FFF7C2', 0.2, 0, '#FDE047', 0.85);
      addBox(0.74, 0.12, 0.42, bamboo, 0, 0.06, 0);
      addBox(0.68, 1.54, 0.08, bamboo, 0, 0.89, -0.04);
      addBox(0.56, 1.40, 0.05, mirrorGlass, 0, 0.90, 0);
      [-0.24, 0, 0.24].forEach(bx => addSph(0.045, bulb, bx, 1.58, 0.04));
      addSph(0.045, bulb, -0.30, 1.15, 0.04);
      addSph(0.045, bulb, 0.30, 1.15, 0.04);
      break;
    }
    case 'b_onsen_hinoki': {
      const hinoki = mat('#E7BE8A', 0.58);
      const water = mat('#5CE1E6', 0.18, 0.1, '#26B6C6', 0.25);
      water.transparent = true; water.opacity = 0.82;
      const stone = mat('#78716C', 0.85);
      addCyl(0.86, 0.82, 0.54, hinoki, 0, 0.27, 0, 26);
      addCyl(0.75, 0.75, 0.06, water, 0, 0.52, 0, 24);
      addCyl(0.10, 0.10, 0.28, darkWood, 0, 0.40, 0.80, 10);
      addSph(0.14, stone, -0.62, 0.56, -0.45, 1.2, 0.7, 1);
      addSph(0.11, stone, -0.42, 0.56, -0.58, 1, 0.65, 1);
      addSph(0.085, mat('#FACC15', 0.4), 0.22, 0.58, 0.14);
      addSph(0.06, mat('#FACC15', 0.4), 0.26, 0.66, 0.18);
      break;
    }
    case 'b_jacuzzi_star': {
      const marble = mat('#FFFDF9', 0.25, 0.12);
      const aqua = mat('#38BDF8', 0.15, 0.2, '#0EA5E9', 0.45);
      aqua.transparent = true; aqua.opacity = 0.85;
      addCyl(1.02, 1.08, 0.52, marble, 0, 0.26, 0, 6);
      addCyl(1.06, 1.06, 0.08, gold, 0, 0.54, 0, 6);
      addCyl(0.88, 0.88, 0.06, aqua, 0, 0.52, 0, 6);
      [0, 1, 2, 3].forEach(i => {
        const a = (i / 4) * Math.PI * 2 + 0.4;
        addSph(0.09, mat('#FFFFFF', 0.35, 0, '#BAE6FD', 0.3), Math.cos(a) * 0.45, 0.56, Math.sin(a) * 0.45);
      });
      addBox(0.50, 0.18, 0.30, wood, 0, 0.09, 1.02);
      break;
    }
    case 'b_aroma_candle': {
      const wax1 = mat('#FFE4EC', 0.6);
      const wax2 = mat('#FEF3C7', 0.6);
      const flame = mat('#FDE047', 0.2, 0, '#FB923C', 0.95);
      addCyl(0.28, 0.32, 0.06, gold, 0, 0.03, 0, 20);
      addCyl(0.04, 0.05, 0.72, gold, 0, 0.40, 0, 12);
      addCyl(0.32, 0.32, 0.05, cream, 0, 0.78, 0, 20);
      [[-0.14, 0.26, 0.04, wax1], [0.12, 0.34, -0.06, wax2], [0.02, 0.20, 0.14, pastelMint]].forEach(([cx, h, cz, m]) => {
        addCyl(0.065, 0.065, h, m, cx, 0.80 + h / 2, cz, 12);
        addSph(0.035, flame, cx, 0.83 + h, cz, 0.75, 1.5, 0.75);
      });
      break;
    }

    case 'd_bookshelf_arch': {
      addBox(1.12, 1.62, 0.42, cream, 0, 0.81, 0);
      const topArch = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.42, 20, 1, false, 0, Math.PI), cream);
      topArch.rotation.x = Math.PI / 2;
      topArch.rotation.z = Math.PI / 2;
      topArch.position.set(0, 1.62, 0);
      g.add(topArch);
      [0.34, 0.78, 1.22].forEach((sy, row) => {
        addBox(0.98, 0.04, 0.38, wood, 0, sy, 0.04);
        [-0.32, -0.18, -0.04, 0.12, 0.28].forEach((bx, idx) => {
          const bm = (row + idx) % 3 === 0 ? pastelPink : ((row + idx) % 3 === 1 ? pastelBlue : pastelMint);
          addBox(0.09, 0.26 + ((idx % 2) * 0.05), 0.26, bm, bx, sy + 0.16, 0.06);
        });
      });
      break;
    }
    case 'd_beanbag': {
      addSph(0.54, mat('#E6A96E', 0.88), 0, 0.34, 0, 1.15, 0.76, 1.12);
      addSph(0.40, caramel, 0, 0.54, -0.24, 1.15, 0.92, 0.78);
      addSph(0.16, caramel, -0.36, 0.84, -0.22, 1, 1.15, 0.65);
      addSph(0.16, caramel, 0.36, 0.84, -0.22, 1, 1.15, 0.65);
      addSph(0.22, cream, 0, 0.32, 0.18, 1.1, 0.55, 0.9);
      break;
    }
    case 'd_clothes_rack': {
      addBox(1.16, 0.12, 0.48, wood, 0, 0.06, 0);
      addCyl(0.03, 0.03, 1.56, gold, -0.52, 0.84, 0, 10);
      addCyl(0.03, 0.03, 1.56, gold, 0.52, 0.84, 0, 10);
      addCyl(0.03, 0.03, 1.14, gold, 0, 1.60, 0, 10).rotation.z = Math.PI / 2;
      [[-0.28, pastelPink], [0, pastelBlue], [0.28, mat('#FDE047', 0.65)]].forEach(([dx, dm]) => {
        addCyl(0.08, 0.20, 0.66, dm, dx, 1.18, 0, 14);
      });
      addBox(0.32, 0.18, 0.28, pastelPink, -0.26, 0.21, 0);
      break;
    }
    case 'd_neon_gaming': {
      const rgbPink = mat('#F472B6', 0.25, 0.2, '#EC4899', 0.68);
      const rgbCyan = mat('#38BDF8', 0.25, 0.2, '#0EA5E9', 0.68);
      addBox(1.52, 0.07, 0.76, cream, 0, 0.74, 0);
      addBox(0.10, 0.74, 0.66, pastelPink, -0.66, 0.37, 0);
      addBox(0.10, 0.74, 0.66, pastelBlue, 0.66, 0.37, 0);
      addBox(0.56, 0.38, 0.04, mat('#1E1B4B', 0.3), -0.28, 1.06, -0.18);
      addBox(0.50, 0.32, 0.05, rgbPink, -0.28, 1.06, -0.16);
      addBox(0.52, 0.36, 0.04, mat('#1E1B4B', 0.3), 0.28, 1.05, -0.14).rotation.y = -0.28;
      addBox(0.46, 0.30, 0.05, rgbCyan, 0.28, 1.05, -0.12).rotation.y = -0.28;
      addBox(0.24, 0.44, 0.38, cream, 0.54, 0.99, -0.08);
      addBox(0.18, 0.36, 0.04, rgbCyan, 0.54, 0.99, 0.12);
      addBox(0.46, 0.10, 0.46, pastelPink, 0, 0.42, 0.42);
      addCyl(0.04, 0.04, 0.38, chrome, 0, 0.21, 0.42, 10);
      addBox(0.42, 0.58, 0.08, pastelPink, 0, 0.72, 0.62);
      break;
    }
    case 'd_star_projector_lamp': {
      const planet = mat('#6366F1', 0.25, 0.3, '#818CF8', 0.75);
      addCyl(0.28, 0.32, 0.06, gold, 0, 0.03, 0, 20);
      addCyl(0.045, 0.055, 0.88, darkWood, 0, 0.48, 0, 12);
      addCyl(0.22, 0.26, 0.12, gold, 0, 0.94, 0, 18);
      addSph(0.24, planet, 0, 1.18, 0);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.028, 8, 28), mat('#FDE047', 0.25, 0.5, '#FACC15', 0.55));
      ring.position.set(0, 1.18, 0);
      ring.rotation.x = 1.15;
      ring.rotation.y = 0.35;
      g.add(ring);
      break;
    }
    case 'd_music_box_stand': {
      const jewel = mat('#FBBF24', 0.2, 0.7, '#F59E0B', 0.4);
      const dome = mat('#E0F2FE', 0.1, 0.15);
      dome.transparent = true; dome.opacity = 0.42;
      addCyl(0.40, 0.46, 0.74, cream, 0, 0.37, 0, 22);
      addCyl(0.42, 0.42, 0.08, gold, 0, 0.76, 0, 22);
      addCyl(0.26, 0.30, 0.14, pastelPink, 0, 0.86, 0, 20);
      addSph(0.14, jewel, 0, 1.08, 0);
      addCyl(0.11, 0.12, 0.05, caramel, 0, 1.22, 0, 14);
      addSph(0.32, dome, 0, 1.08, 0, 1, 1.18, 1);
      addBox(0.14, 0.05, 0.05, gold, 0.42, 0.50, 0);
      break;
    }
    case 'd_light_tent': {
      const cloth = mat('#FFF7E8', 0.85);
      const warmLight = mat('#FDE047', 0.2, 0, '#F59E0B', 0.8);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.92, 1.62, 6, 1, false), cloth);
      cone.position.y = 0.81;
      g.add(cone);
      addCyl(0.76, 0.76, 0.06, pastelPink, 0, 0.03, 0, 22);
      [0, 1, 2].forEach(i => {
        const a = (i / 3) * Math.PI * 2;
        addCyl(0.03, 0.035, 1.72, wood, Math.cos(a) * 0.42, 0.86, Math.sin(a) * 0.42, 8);
      });
      addSph(0.22, pastelBlue, -0.18, 0.16, 0.12, 1.2, 0.55, 1);
      addSph(0.18, pastelMint, 0.22, 0.14, -0.10, 1.1, 0.55, 1);
      [-0.34, 0, 0.34].forEach((lx, i) => addSph(0.045, warmLight, lx, 1.02 - Math.abs(lx) * 0.4, 0.48 + (i === 1 ? 0.08 : 0)));
      break;
    }

    case 'l_corner_sofa': {
      addBox(1.88, 0.34, 0.78, cream, 0.14, 0.24, -0.34);
      addBox(1.88, 0.50, 0.18, cream, 0.14, 0.58, -0.66);
      addBox(0.78, 0.34, 1.10, cream, -0.44, 0.24, 0.42);
      addBox(0.18, 0.50, 1.10, cream, -0.76, 0.58, 0.42);
      addBox(0.16, 0.44, 0.78, wood, 1.00, 0.34, -0.34);
      addSph(0.18, pastelPink, -0.36, 0.52, -0.34, 1, 0.85, 0.7);
      addSph(0.18, pastelBlue, 0.52, 0.52, -0.34, 1, 0.85, 0.7);
      addBox(0.56, 0.12, 0.66, pastelMint, 0.36, 0.44, -0.26);
      break;
    }
    case 'l_floor_lamp': {
      const shade = mat('#FFE4EC', 0.35, 0, '#FFB8D0', 0.55);
      addCyl(0.24, 0.26, 0.06, gold, 0, 0.03, 0, 18);
      addCyl(0.035, 0.04, 1.48, gold, 0, 0.76, 0, 10);
      const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.38, 8), gold);
      branch.position.set(0.14, 1.24, 0);
      branch.rotation.z = -0.65;
      g.add(branch);
      addCyl(0.18, 0.10, 0.24, shade, 0, 1.56, 0, 14);
      addCyl(0.14, 0.08, 0.20, shade, 0.28, 1.36, 0, 14);
      break;
    }
    case 'l_cat_tree': {
      const plush = mat('#F6DEC1', 0.9);
      const sisal = mat('#C49563', 0.88);
      addBox(0.86, 0.10, 0.86, plush, 0, 0.05, 0);
      addCyl(0.08, 0.08, 0.62, sisal, -0.20, 0.38, 0, 12);
      addCyl(0.08, 0.08, 0.96, sisal, 0.20, 0.54, 0, 12);
      addBox(0.48, 0.42, 0.46, pastelPink, -0.20, 0.86, 0);
      addCyl(0.24, 0.24, 0.08, plush, 0.20, 1.04, 0, 16);
      addCyl(0.07, 0.07, 0.46, sisal, 0.20, 1.28, 0, 12);
      addCyl(0.26, 0.22, 0.10, cream, 0.20, 1.54, 0, 16);
      addSph(0.08, pastelPink, -0.02, 1.40, 0.12);
      break;
    }
    case 'l_vinyl_console': {
      const walnut = mat('#7A4423', 0.55);
      const vinyl = mat('#1E293B', 0.25, 0.3);
      addBox(1.38, 0.62, 0.56, walnut, 0, 0.46, 0);
      [[-0.56, -0.20], [0.56, -0.20], [-0.56, 0.20], [0.56, 0.20]].forEach(([lx, lz]) => {
        addCyl(0.035, 0.025, 0.18, gold, lx, 0.09, lz, 8);
      });
      addBox(0.56, 0.12, 0.42, cream, -0.24, 0.83, 0);
      addCyl(0.16, 0.16, 0.02, vinyl, -0.26, 0.90, 0, 20);
      addCyl(0.05, 0.05, 0.025, pastelPink, -0.26, 0.91, 0, 12);
      addBox(0.26, 0.38, 0.28, darkWood, 0.46, 0.96, -0.04);
      addCyl(0.10, 0.10, 0.04, gold, 0.46, 0.98, 0.10, 16).rotation.x = Math.PI / 2;
      break;
    }
    case 'l_light_aquarium': {
      const tankWater = mat('#38BDF8', 0.12, 0.1, '#0EA5E9', 0.58);
      tankWater.transparent = true; tankWater.opacity = 0.52;
      addBox(1.56, 0.66, 0.58, cream, 0, 0.33, 0);
      addBox(1.52, 0.78, 0.50, tankWater, 0, 1.06, 0);
      addBox(1.56, 0.08, 0.54, gold, 0, 1.48, 0);
      addCyl(0.06, 0.08, 0.24, pastelPink, -0.44, 0.80, 0, 10);
      addCyl(0.05, 0.07, 0.28, pastelMint, 0.42, 0.82, 0.04, 10);
      addSph(0.09, mat('#FB923C', 0.4), -0.14, 1.08, 0.04, 1.45, 0.85, 0.65);
      addSph(0.08, mat('#FDE047', 0.4), 0.24, 1.18, -0.04, 1.45, 0.85, 0.65);
      break;
    }
    case 'l_grand_piano_gold': {
      const ivory = mat('#FFFBF2', 0.24, 0.12);
      addCyl(0.045, 0.035, 0.62, gold, -0.62, 0.31, 0.46, 10);
      addCyl(0.045, 0.035, 0.62, gold, 0.62, 0.31, 0.46, 10);
      addCyl(0.045, 0.035, 0.62, gold, 0, 0.31, -0.68, 10);
      addBox(1.42, 0.22, 0.92, ivory, 0, 0.72, 0.08);
      addCyl(0.62, 0.62, 0.22, ivory, -0.06, 0.72, -0.34, 22);
      addBox(1.26, 0.06, 0.22, mat('#FFFFFF', 0.2), 0, 0.74, 0.54);
      const lid = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.05, 1.10), ivory);
      lid.position.set(-0.08, 1.06, -0.10);
      lid.rotation.z = 0.42;
      g.add(lid);
      addCyl(0.02, 0.02, 0.46, gold, 0.44, 1.02, -0.10, 8);
      addBox(0.72, 0.10, 0.34, pastelPink, 0, 0.46, 0.92);
      addCyl(0.03, 0.03, 0.44, gold, -0.28, 0.22, 0.92, 8);
      addCyl(0.03, 0.03, 0.44, gold, 0.28, 0.22, 0.92, 8);
      break;
    }
    case 'l_jukebox_neon': {
      const jukeBody = mat('#8B3A2B', 0.45);
      const neonArch = mat('#38BDF8', 0.2, 0.3, '#0EA5E9', 0.85);
      const neonPink = mat('#F472B6', 0.2, 0.3, '#EC4899', 0.85);
      addBox(0.84, 1.08, 0.58, jukeBody, 0, 0.54, 0);
      addCyl(0.42, 0.42, 0.58, jukeBody, 0, 1.08, 0, 20, ).rotation.x = Math.PI / 2;
      const archOuter = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 10, 24, Math.PI), neonArch);
      archOuter.position.set(0, 1.08, 0.30);
      g.add(archOuter);
      const archInner = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 10, 22, Math.PI), neonPink);
      archInner.position.set(0, 1.08, 0.30);
      g.add(archInner);
      addBox(0.56, 0.56, 0.06, gold, 0, 0.48, 0.30);
      addBox(0.10, 0.92, 0.08, neonArch, -0.39, 0.62, 0.30);
      addBox(0.10, 0.92, 0.08, neonPink, 0.39, 0.62, 0.30);
      break;
    }
    case 'l_kotatsu_table': {
      const quilt = mat('#FFB7C5', 0.88);
      const orange = mat('#FB923C', 0.45);
      addBox(1.52, 0.26, 1.52, quilt, 0, 0.13, 0);
      addBox(1.16, 0.14, 1.16, quilt, 0, 0.28, 0);
      addBox(1.06, 0.07, 1.06, wood, 0, 0.39, 0);
      addCyl(0.22, 0.20, 0.05, cream, 0, 0.45, 0, 16);
      addSph(0.065, orange, -0.06, 0.52, 0.04);
      addSph(0.065, orange, 0.08, 0.52, -0.04);
      addCyl(0.08, 0.06, 0.10, pastelMint, -0.30, 0.47, 0.24, 12);
      addCyl(0.08, 0.06, 0.10, pastelMint, 0.30, 0.47, -0.24, 12);
      break;
    }
    case 'l_star_display': {
      const glass = mat('#E0F7FF', 0.12, 0.2, '#FEF08A', 0.2);
      glass.transparent = true; glass.opacity = 0.36;
      const trophyGold = mat('#FFD447', 0.2, 0.75, '#F59E0B', 0.4);
      addBox(0.92, 0.48, 0.52, cream, 0, 0.24, 0);
      addBox(0.86, 1.18, 0.46, glass, 0, 1.07, 0);
      addBox(0.92, 0.06, 0.52, gold, 0, 1.69, 0);
      addBox(0.82, 0.04, 0.42, wood, 0, 1.06, 0);
      addCyl(0.11, 0.07, 0.20, trophyGold, 0, 1.24, 0, 14);
      addCyl(0.16, 0.08, 0.16, trophyGold, 0, 1.40, 0, 14);
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), mat('#38BDF8', 0.15, 0.7, '#0EA5E9', 0.45));
      gem.position.set(-0.22, 0.68, 0);
      g.add(gem);
      addSph(0.10, pastelPink, 0.22, 0.66, 0);
      break;
    }

    case 'g_bench': {
      const iron = mat('#FFF7EB', 0.55, 0.2);
      addBox(1.56, 0.07, 0.56, wood, 0, 0.46, 0);
      addBox(1.56, 0.07, 0.10, wood, 0, 0.74, -0.24);
      addBox(1.56, 0.07, 0.10, wood, 0, 0.90, -0.24);
      addBox(0.08, 0.46, 0.56, iron, -0.68, 0.23, 0);
      addBox(0.08, 0.46, 0.56, iron, 0.68, 0.23, 0);
      addBox(0.08, 0.52, 0.08, iron, -0.68, 0.72, -0.24);
      addBox(0.08, 0.52, 0.08, iron, 0.68, 0.72, -0.24);
      break;
    }
    case 'g_picnic_set': {
      addBox(1.36, 0.08, 0.86, wood, 0, 0.68, 0);
      addBox(0.92, 0.09, 0.88, pastelPink, 0, 0.69, 0);
      addBox(1.36, 0.07, 0.28, wood, 0, 0.38, -0.62);
      addBox(1.36, 0.07, 0.28, wood, 0, 0.38, 0.62);
      addBox(0.10, 0.68, 0.10, darkWood, -0.52, 0.34, 0);
      addBox(0.10, 0.68, 0.10, darkWood, 0.52, 0.34, 0);
      addCyl(0.04, 0.04, 1.92, cream, 0, 1.00, 0, 10);
      const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.12, 0.44, 8), pastelPink);
      canopy.position.y = 2.02;
      g.add(canopy);
      addBox(0.34, 0.20, 0.24, wood, -0.22, 0.82, 0.06);
      break;
    }
    case 'g_flower_bed': {
      const soil = mat('#5C3A21', 0.95);
      const stem = mat('#4ADE80', 0.65);
      addBox(1.48, 0.34, 0.58, wood, 0, 0.17, 0);
      addBox(1.38, 0.08, 0.48, soil, 0, 0.33, 0);
      [-0.50, -0.25, 0, 0.25, 0.50].forEach((fx, i) => {
        const flCol = i % 3 === 0 ? pastelPink : (i % 3 === 1 ? mat('#FACC15', 0.5) : mat('#C084FC', 0.5));
        addCyl(0.025, 0.025, 0.28, stem, fx, 0.48, (i % 2 ? 0.08 : -0.08), 6);
        addSph(0.095, flCol, fx, 0.65, (i % 2 ? 0.08 : -0.08), 0.9, 1.2, 0.9);
      });
      break;
    }
    case 'g_stone_lantern': {
      const stone = mat('#CBD5E1', 0.88);
      const darkStone = mat('#94A3B8', 0.85);
      const paperGlow = mat('#FEF08A', 0.2, 0, '#F59E0B', 0.9);
      addCyl(0.32, 0.38, 0.14, darkStone, 0, 0.07, 0, 6);
      addCyl(0.14, 0.18, 0.58, stone, 0, 0.42, 0, 8);
      addCyl(0.28, 0.22, 0.10, darkStone, 0, 0.76, 0, 6);
      addBox(0.30, 0.28, 0.30, paperGlow, 0, 0.95, 0);
      addBox(0.36, 0.28, 0.06, stone, 0, 0.95, 0.14);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.26, 6), darkStone);
      roof.position.y = 1.22;
      g.add(roof);
      addSph(0.08, stone, 0, 1.38, 0);
      break;
    }
    case 'g_sakura_lantern_gazebo': {
      const whiteWood = mat('#FFF8F0', 0.55);
      const sakura = mat('#F9A8D4', 0.65);
      const lantern = mat('#FDE047', 0.2, 0, '#F59E0B', 0.85);
      addCyl(1.16, 1.24, 0.12, cream, 0, 0.06, 0, 8);
      [[-0.78, -0.78], [0.78, -0.78], [-0.78, 0.78], [0.78, 0.78]].forEach(([px, pz]) => {
        addCyl(0.06, 0.07, 1.64, whiteWood, px, 0.92, pz, 10);
      });
      const roof = new THREE.Mesh(new THREE.ConeGeometry(1.42, 0.58, 8), sakura);
      roof.position.y = 2.02;
      g.add(roof);
      addSph(0.11, gold, 0, 2.34, 0);
      [[-0.58, 0.58], [0.58, 0.58]].forEach(([lx, lz]) => {
        addCyl(0.015, 0.015, 0.20, gold, lx, 1.64, lz, 6);
        addSph(0.11, lantern, lx, 1.50, lz, 0.85, 1.2, 0.85);
      });
      addBox(0.86, 0.34, 0.42, wood, 0, 0.28, -0.26);
      break;
    }
    case 'g_koi_pond': {
      const rock = mat('#94A3B8', 0.85);
      const pondWater = mat('#22D3EE', 0.15, 0.15, '#0891B2', 0.35);
      pondWater.transparent = true; pondWater.opacity = 0.85;
      const lily = mat('#22C55E', 0.7);
      const koi = mat('#FB923C', 0.35);
      addCyl(1.06, 1.14, 0.18, rock, 0, 0.09, 0, 14);
      addCyl(0.92, 0.92, 0.06, pondWater, 0, 0.17, 0, 24);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        addSph(0.20, rock, Math.cos(a) * 0.98, 0.18, Math.sin(a) * 0.98, 1.1, 0.72, 1.1);
      }
      addCyl(0.18, 0.18, 0.03, lily, -0.34, 0.21, 0.22, 14);
      addCyl(0.15, 0.15, 0.03, lily, 0.38, 0.21, -0.24, 14);
      addSph(0.08, pastelPink, -0.34, 0.25, 0.22);
      addSph(0.10, koi, 0.16, 0.20, 0.28, 1.75, 0.7, 0.65);
      addSph(0.09, mat('#FACC15', 0.35), -0.18, 0.20, -0.32, 1.65, 0.7, 0.65);
      break;
    }
    case 'g_swing_chair': {
      const rattan = mat('#D6A77A', 0.78);
      addCyl(0.56, 0.58, 0.06, gold, 0, 0.03, 0, 22);
      addCyl(0.045, 0.05, 1.66, gold, 0, 0.86, -0.42, 10);
      addBox(0.08, 0.06, 0.62, gold, 0, 1.68, -0.12);
      addCyl(0.018, 0.018, 0.34, gold, 0, 1.50, 0.12, 8);
      addSph(0.46, rattan, 0, 0.92, 0.12, 1.0, 1.24, 0.86);
      addSph(0.32, pastelPink, 0, 0.80, 0.18, 1.08, 0.58, 0.92);
      break;
    }
    case 'g_marble_fountain': {
      const marble = mat('#FFFDF9', 0.25, 0.1);
      const water = mat('#38BDF8', 0.15, 0.2, '#0EA5E9', 0.45);
      water.transparent = true; water.opacity = 0.85;
      addCyl(1.00, 1.10, 0.24, marble, 0, 0.12, 0, 24);
      addCyl(0.88, 0.88, 0.06, water, 0, 0.24, 0, 22);
      addCyl(0.16, 0.22, 0.64, marble, 0, 0.56, 0, 16);
      addCyl(0.56, 0.34, 0.14, marble, 0, 0.92, 0, 20);
      addCyl(0.48, 0.48, 0.04, water, 0, 1.00, 0, 18);
      addCyl(0.10, 0.14, 0.42, gold, 0, 1.22, 0, 14);
      addSph(0.12, water, 0, 1.48, 0, 1, 1.35, 1);
      break;
    }
    case 'g_tea_pergola': {
      addBox(0.08, 1.72, 0.08, cream, -0.68, 0.86, -0.44);
      addBox(0.08, 1.72, 0.08, cream, 0.68, 0.86, -0.44);
      addBox(1.56, 0.08, 0.96, wood, 0, 1.74, -0.14);
      addSph(0.20, pastelPink, -0.52, 1.80, -0.14, 1.2, 0.6, 1.2);
      addSph(0.20, pastelPink, 0.52, 1.80, -0.14, 1.2, 0.6, 1.2);
      addCyl(0.42, 0.44, 0.06, cream, 0, 0.72, 0.12, 20);
      addCyl(0.06, 0.10, 0.68, cream, 0, 0.36, 0.12, 12);
      addSph(0.11, gold, -0.14, 0.84, 0.12);
      addCyl(0.10, 0.10, 0.22, pastelPink, 0.16, 0.86, 0.12, 14);
      break;
    }
    // === MUEBLES 3D EXCLUSIVOS DEL PASE NAVIDEÑO ===
    case 'xmas_wreath_stand': {
      const pine = mat('#15803D', 0.8);
      const red = mat('#DC2626', 0.4);
      const goldBerry = mat('#FACC15', 0.25, 0.55, '#F59E0B', 0.3);
      addCyl(0.32, 0.38, 0.12, gold, 0, 0.06, 0, 18);
      addCyl(0.05, 0.06, 1.05, wood, 0, 0.60, -0.02, 12);
      const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.13, 12, 24), pine);
      wreath.position.set(0, 1.26, 0.03);
      wreath.castShadow = true;
      g.add(wreath);
      // Lazo rojo superior
      addSph(0.08, red, 0, 1.66, 0.14, 1.0, 0.9, 0.7);
      addBox(0.22, 0.11, 0.06, red, -0.14, 1.68, 0.12);
      addBox(0.22, 0.11, 0.06, red, 0.14, 1.68, 0.12);
      // Bayas doradas y rojas alrededor de la corona
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        addSph(0.055, i % 2 === 0 ? goldBerry : red, Math.cos(a) * 0.42, 1.26 + Math.sin(a) * 0.42, 0.15);
      }
      break;
    }
    case 'xmas_present_pile': {
      const red = mat('#DC2626', 0.45);
      const green = mat('#16A34A', 0.45);
      const blue = mat('#2563EB', 0.45);
      const pink = mat('#EC4899', 0.45);
      const ribbon = mat('#FACC15', 0.25, 0.5, '#D97706', 0.25);
      // Regalo grande rojo
      addBox(0.62, 0.48, 0.56, red, -0.26, 0.24, 0.02);
      addBox(0.66, 0.08, 0.60, red, -0.26, 0.48, 0.02);
      addBox(0.09, 0.54, 0.60, ribbon, -0.26, 0.27, 0.02);
      addBox(0.66, 0.54, 0.09, ribbon, -0.26, 0.27, 0.02);
      // Regalo mediano verde
      addBox(0.50, 0.40, 0.48, green, 0.36, 0.20, 0.10);
      addBox(0.54, 0.07, 0.52, green, 0.36, 0.40, 0.10);
      addBox(0.07, 0.45, 0.52, ribbon, 0.36, 0.225, 0.10);
      // Regalo superior azul
      addBox(0.38, 0.34, 0.38, blue, -0.24, 0.69, 0.04);
      addBox(0.06, 0.36, 0.40, cream, -0.24, 0.70, 0.04);
      addSph(0.075, ribbon, -0.24, 0.90, 0.04, 1.3, 0.7, 0.9);
      // Regalo pequeño rosa delante
      addBox(0.32, 0.26, 0.32, pink, 0.14, 0.13, 0.46);
      addBox(0.05, 0.28, 0.34, cream, 0.14, 0.14, 0.46);
      addSph(0.06, gold, 0.14, 0.30, 0.46, 1.2, 0.6, 0.8);
      break;
    }
    case 'xmas_gingerbread_house': {
      const cookie = mat('#B45309', 0.8);
      const icing = mat('#FFFDF8', 0.55);
      const red = mat('#EF4444', 0.35);
      const mint = mat('#22C55E', 0.35);
      const winGlow = mat('#FDE68A', 0.2, 0.1, '#F59E0B', 0.65);
      // Base nevada
      addBox(1.30, 0.08, 1.10, icing, 0, 0.04, 0);
      // Paredes de galleta de jengibre
      addBox(0.96, 0.76, 0.80, cookie, 0, 0.46, 0);
      // Tejado a dos aguas (prisma triangular simulado con planos gruesos)
      const roofL = addBox(0.66, 0.09, 0.94, icing, -0.28, 1.02, 0);
      roofL.rotation.z = 0.68;
      const roofR = addBox(0.66, 0.09, 0.94, icing, 0.28, 1.02, 0);
      roofR.rotation.z = -0.68;
      // Puerta y ventanas cálidas
      addBox(0.24, 0.38, 0.05, red, 0, 0.27, 0.41);
      addBox(0.20, 0.20, 0.05, winGlow, -0.28, 0.52, 0.41);
      addBox(0.20, 0.20, 0.05, winGlow, 0.28, 0.52, 0.41);
      // Chimenea y caramelos de goma
      addBox(0.18, 0.34, 0.18, cookie, 0.26, 1.18, -0.18);
      addSph(0.10, icing, 0.26, 1.38, -0.18, 1.1, 0.6, 1.1);
      [-0.36, -0.12, 0.12, 0.36].forEach((cx, i) => {
        addSph(0.065, i % 2 === 0 ? red : mint, cx, 0.88, 0.44);
      });
      // Bastones en la entrada
      addCyl(0.032, 0.032, 0.34, red, -0.22, 0.24, 0.48, 8);
      addCyl(0.032, 0.032, 0.34, red, 0.22, 0.24, 0.48, 8);
      break;
    }
    case 'xmas_snowman_lamp': {
      const snow = mat('#F8FAFC', 0.6);
      const red = mat('#DC2626', 0.55);
      const orange = mat('#F97316', 0.45);
      const black = mat('#1E293B', 0.6);
      const glow = mat('#FEF08A', 0.15, 0.1, '#F59E0B', 0.85);
      // Base de nieve
      addCyl(0.56, 0.62, 0.08, snow, 0, 0.04, 0, 20);
      // Cuerpo 3 bolas
      addSph(0.42, snow, 0, 0.40, 0, 1.05, 0.92, 1.05);
      addSph(0.30, snow, 0, 0.92, 0, 1.02, 0.94, 1.02);
      addSph(0.22, snow, 0, 1.34, 0);
      // Bufanda roja
      const sc = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.055, 10, 20), red);
      sc.rotation.x = Math.PI / 2;
      sc.position.set(0, 1.15, 0);
      g.add(sc);
      addBox(0.10, 0.30, 0.06, red, 0.16, 1.00, 0.21);
      // Sombrero de copa negro con cinta roja
      addCyl(0.26, 0.26, 0.04, black, 0, 1.54, 0, 18);
      addCyl(0.16, 0.18, 0.28, black, 0, 1.69, 0, 18);
      addCyl(0.185, 0.185, 0.06, red, 0, 1.59, 0, 18);
      // Ojos y nariz de zanahoria
      addSph(0.032, black, -0.075, 1.39, 0.19);
      addSph(0.032, black, 0.075, 1.39, 0.19);
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.18, 10), orange);
      nose.rotation.x = Math.PI / 2;
      nose.position.set(0, 1.33, 0.26);
      g.add(nose);
      // Botones carbón
      addSph(0.035, black, 0, 0.98, 0.28);
      addSph(0.035, black, 0, 0.85, 0.29);
      // Farol cálido sostenido al lado
      addBox(0.04, 0.55, 0.04, wood, 0.44, 0.96, 0.08);
      addBox(0.18, 0.24, 0.18, glow, 0.44, 1.24, 0.08);
      addCyl(0.03, 0.16, 0.10, black, 0.44, 1.40, 0.08, 4);
      break;
    }
    case 'xmas_fireplace': {
      const brick = mat('#9A3412', 0.85);
      const mantle = mat('#FFF7ED', 0.5);
      const hearth = mat('#334155', 0.8);
      const fireOuter = mat('#F97316', 0.2, 0.0, '#EA580C', 0.85);
      const fireInner = mat('#FDE047', 0.1, 0.0, '#FACC15', 0.95);
      const pine = mat('#15803D', 0.8);
      const red = mat('#DC2626', 0.5);
      const white = mat('#FFFFFF', 0.65);
      // Base y cuerpo principal
      addBox(1.56, 0.12, 0.72, hearth, 0, 0.06, 0.04);
      addBox(1.42, 1.26, 0.58, brick, 0, 0.72, -0.02);
      // Hueco negro y llamas
      addBox(0.84, 0.68, 0.12, mat('#0F172A', 0.9), 0, 0.46, 0.23);
      addBox(0.56, 0.12, 0.14, wood, 0, 0.20, 0.25);
      const flame1 = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.42, 10), fireOuter);
      flame1.position.set(0, 0.42, 0.26);
      g.add(flame1);
      const flame2 = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 10), fireInner);
      flame2.position.set(0.06, 0.36, 0.28);
      g.add(flame2);
      // Repisa superior blanca con guirnalda
      addBox(1.62, 0.14, 0.72, mantle, 0, 1.40, 0.02);
      addBox(1.44, 0.12, 0.16, pine, 0, 1.50, 0.32);
      [-0.45, -0.15, 0.15, 0.45].forEach((gx, i) => {
        addSph(0.055, i % 2 === 0 ? gold : red, gx, 1.50, 0.40);
      });
      // Calcetines navideños colgando
      [-0.42, 0, 0.42].forEach((sx, i) => {
        addBox(0.16, 0.28, 0.06, i === 1 ? pine : red, sx, 1.18, 0.32);
        addBox(0.20, 0.08, 0.08, white, sx, 1.32, 0.32);
        addBox(0.22, 0.10, 0.06, i === 1 ? pine : red, sx + 0.05, 1.06, 0.32);
      });
      break;
    }
    case 'xmas_tree_grand': {
      const pine = mat('#166534', 0.8);
      const pineLight = mat('#15803D', 0.78);
      const red = mat('#EF4444', 0.25, 0.45, '#DC2626', 0.2);
      const blue = mat('#38BDF8', 0.25, 0.45, '#0284C7', 0.25);
      const starGold = mat('#FDE047', 0.15, 0.7, '#F59E0B', 0.85);
      const goldOrb = mat('#FACC15', 0.2, 0.6, '#D97706', 0.3);
      // Alfombra roja circular bajo el árbol
      addCyl(0.92, 0.94, 0.04, red, 0, 0.02, 0, 24);
      // Tronco
      addCyl(0.15, 0.20, 0.42, wood, 0, 0.24, 0, 14);
      // 4 niveles de conos frondosos
      [
        { r: 0.86, h: 0.72, y: 0.72, m: pine },
        { r: 0.68, h: 0.66, y: 1.18, m: pineLight },
        { r: 0.48, h: 0.56, y: 1.60, m: pine },
        { r: 0.30, h: 0.46, y: 1.96, m: pineLight }
      ].forEach(tier => {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(tier.r, tier.h, 16), tier.m);
        cone.position.y = tier.y;
        cone.castShadow = true;
        cone.receiveShadow = true;
        g.add(cone);
      });
      // Bolas y luces alrededor de cada nivel
      const orbColors = [red, goldOrb, blue];
      [
        { r: 0.76, y: 0.50, n: 8 },
        { r: 0.58, y: 0.98, n: 7 },
        { r: 0.38, y: 1.44, n: 6 }
      ].forEach((ring, ri) => {
        for (let i = 0; i < ring.n; i++) {
          const a = (i / ring.n) * Math.PI * 2 + ri * 0.4;
          addSph(0.068, orbColors[(i + ri) % 3], Math.cos(a) * ring.r, ring.y, Math.sin(a) * ring.r);
        }
      });
      // Gran estrella brillante en la cima
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.19, 0), starGold);
      star.position.y = 2.28;
      star.scale.set(1.0, 1.2, 0.55);
      g.add(star);
      // Mini regalos al pie
      addBox(0.28, 0.22, 0.28, goldOrb, -0.44, 0.14, 0.38);
      addBox(0.24, 0.20, 0.24, blue, 0.46, 0.13, 0.32);
      break;
    }
    case 'xmas_candycane_lamp': {
      const red = mat('#DC2626', 0.35);
      const white = mat('#FFFFFF', 0.45);
      const globe = mat('#FEF08A', 0.15, 0.0, '#FDE047', 0.9);
      addCyl(0.24, 0.30, 0.10, gold, 0, 0.05, 0, 16);
      for (let i = 0; i < 8; i++) {
        addCyl(0.065, 0.065, 0.18, i % 2 === 0 ? red : white, 0, 0.19 + i * 0.18, 0, 12);
      }
      addCyl(0.055, 0.055, 0.22, red, 0.11, 1.62, 0, 10).rotation.z = Math.PI * 0.48;
      addSph(0.18, globe, 0.22, 1.44, 0);
      addCyl(0.08, 0.11, 0.08, gold, 0.22, 1.62, 0, 12);
      break;
    }
    case 'xmas_cocoa_cart': {
      const red = mat('#B91C1C', 0.55);
      const white = mat('#FFF7ED', 0.6);
      const cocoa = mat('#451A03', 0.35);
      addBox(1.18, 0.10, 0.68, wood, 0, 0.22, 0);
      addBox(1.12, 0.64, 0.62, red, 0, 0.59, 0);
      addBox(1.24, 0.08, 0.72, white, 0, 0.95, 0);
      [[-0.46, 0.34], [0.46, 0.34], [-0.46, -0.34], [0.46, -0.34]].forEach(([wx, wz]) => {
        const w = addCyl(0.16, 0.16, 0.07, gold, wx, 0.16, wz, 14);
        w.rotation.x = Math.PI / 2;
      });
      addCyl(0.20, 0.18, 0.32, gold, -0.22, 1.15, 0, 16);
      addCyl(0.17, 0.17, 0.04, cocoa, -0.22, 1.32, 0, 14);
      [0.16, 0.38].forEach(cx => {
        addCyl(0.08, 0.07, 0.14, white, cx, 1.06, 0.08, 12);
        addCyl(0.065, 0.065, 0.02, cocoa, cx, 1.13, 0.08, 10);
      });
      break;
    }
    case 'xmas_nutcracker': {
      const red = mat('#DC2626', 0.45);
      const navy = mat('#1E3A8A', 0.55);
      const skin = mat('#FDE6C4', 0.65);
      const white = mat('#F8FAFC', 0.7);
      addBox(0.56, 0.10, 0.56, gold, 0, 0.05, 0);
      addBox(0.14, 0.34, 0.16, navy, -0.10, 0.27, 0);
      addBox(0.14, 0.34, 0.16, navy, 0.10, 0.27, 0);
      addBox(0.38, 0.48, 0.26, red, 0, 0.68, 0);
      addBox(0.40, 0.07, 0.28, gold, 0, 0.48, 0);
      addBox(0.12, 0.38, 0.12, red, -0.26, 0.68, 0);
      addBox(0.12, 0.38, 0.12, red, 0.26, 0.68, 0);
      addBox(0.32, 0.30, 0.28, skin, 0, 1.07, 0);
      addBox(0.28, 0.14, 0.08, white, 0, 0.96, 0.15);
      addCyl(0.18, 0.19, 0.36, mat('#0F172A', 0.6), 0, 1.38, 0, 14);
      addBox(0.32, 0.06, 0.12, gold, 0, 1.24, 0.14);
      break;
    }
    case 'xmas_snowglobe': {
      const glass = new THREE.MeshStandardMaterial({ color: '#E0F2FE', transparent: true, opacity: 0.42, roughness: 0.08, metalness: 0.12 });
      const snow = mat('#FFFFFF', 0.85);
      const pine = mat('#15803D', 0.8);
      addCyl(0.44, 0.50, 0.28, wood, 0, 0.14, 0, 18);
      addCyl(0.46, 0.46, 0.06, gold, 0, 0.30, 0, 18);
      addCyl(0.34, 0.38, 0.10, snow, 0, 0.36, 0, 16);
      const tree = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.38, 12), pine);
      tree.position.set(0, 0.58, 0);
      g.add(tree);
      addSph(0.05, mat('#FDE047', 0.15, 0.5, '#FACC15', 0.7), 0, 0.79, 0);
      addSph(0.42, glass, 0, 0.68, 0);
      break;
    }
    case 'xmas_sleigh_bed': {
      const red = mat('#B91C1C', 0.45);
      const sheet = mat('#FFF7ED', 0.78);
      const blanket = mat('#166534', 0.82);
      // Patines dorados
      addBox(0.10, 0.10, 1.84, gold, -0.56, 0.05, 0);
      addBox(0.10, 0.10, 1.84, gold, 0.56, 0.05, 0);
      // Cuerpo del trineo
      addBox(1.24, 0.42, 1.66, red, 0, 0.31, 0);
      addBox(1.28, 0.38, 0.14, red, 0, 0.68, -0.78);
      addBox(1.28, 0.22, 0.14, gold, 0, 0.58, 0.78);
      // Colchón, almohada y mantita
      addBox(1.06, 0.18, 1.44, sheet, 0, 0.56, 0);
      addBox(1.06, 0.12, 0.92, blanket, 0, 0.66, 0.24);
      addBox(0.84, 0.16, 0.34, mat('#FFFFFF', 0.8), 0, 0.70, -0.46);
      break;
    }
    case 'xmas_cookie_table': {
      const red = mat('#DC2626', 0.72);
      const white = mat('#FFFDF5', 0.65);
      const cookie = mat('#B45309', 0.75);
      addCyl(0.12, 0.16, 0.62, wood, 0, 0.31, 0, 14);
      addCyl(0.32, 0.36, 0.08, wood, 0, 0.04, 0, 16);
      addCyl(0.66, 0.66, 0.08, red, 0, 0.64, 0, 20);
      addCyl(0.28, 0.28, 0.04, white, -0.14, 0.70, 0, 16);
      [[-0.22, 0.05], [-0.08, -0.06], [-0.14, 0.10]].forEach(([x, z]) => {
        addCyl(0.065, 0.065, 0.03, cookie, x, 0.73, z, 10);
      });
      addCyl(0.075, 0.075, 0.20, mat('#F8FAFC', 0.25), 0.28, 0.78, 0.04, 12);
      break;
    }
    case 'xmas_train_set': {
      const red = mat('#DC2626', 0.42);
      const green = mat('#15803D', 0.5);
      const dark = mat('#1E293B', 0.65);
      addBox(1.52, 0.06, 0.56, mat('#E2E8F0', 0.85), 0, 0.03, 0);
      addBox(0.48, 0.26, 0.30, red, -0.34, 0.24, 0);
      addCyl(0.12, 0.12, 0.32, dark, -0.16, 0.26, 0, 12).rotation.z = Math.PI / 2;
      addCyl(0.055, 0.075, 0.22, gold, -0.10, 0.44, 0, 10);
      addBox(0.42, 0.24, 0.28, green, 0.22, 0.22, 0);
      addBox(0.30, 0.22, 0.26, gold, 0.60, 0.21, 0);
      [-0.46, -0.18, 0.12, 0.34, 0.58].forEach(wx => {
        const w1 = addCyl(0.08, 0.08, 0.05, dark, wx, 0.11, 0.17, 10);
        w1.rotation.x = Math.PI / 2;
        const w2 = addCyl(0.08, 0.08, 0.05, dark, wx, 0.11, -0.17, 10);
        w2.rotation.x = Math.PI / 2;
      });
      break;
    }
    case 'xmas_northpole_mailbox': {
      const red = mat('#DC2626', 0.38);
      const snow = mat('#FFFFFF', 0.85);
      addCyl(0.22, 0.28, 0.12, snow, 0, 0.06, 0, 14);
      addBox(0.14, 0.84, 0.14, wood, 0, 0.52, 0);
      addBox(0.42, 0.34, 0.54, red, 0, 1.06, 0);
      addCyl(0.21, 0.21, 0.54, red, 0, 1.23, 0, 14).rotation.x = Math.PI / 2;
      addBox(0.46, 0.07, 0.56, snow, 0, 1.42, 0);
      addBox(0.04, 0.20, 0.04, gold, 0.24, 1.18, 0.08);
      addBox(0.05, 0.10, 0.14, gold, 0.24, 1.28, 0.14);
      break;
    }
    case 'xmas_star_rug': {
      const red = mat('#B91C1C', 0.88);
      const creamRim = mat('#FFF7ED', 0.85);
      const starGold = mat('#FACC15', 0.5, 0.25);
      addCyl(0.98, 1.00, 0.03, creamRim, 0, 0.015, 0, 28);
      addCyl(0.88, 0.90, 0.036, red, 0, 0.02, 0, 28);
      const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), starGold);
      st.scale.set(1.0, 0.12, 1.0);
      st.position.y = 0.045;
      g.add(st);
      break;
    }
    case 'xmas_velvet_armchair': {
      const velvet = mat('#881337', 0.86);
      const cushion = mat('#FFF7ED', 0.82);
      [[-0.42, 0.38], [0.42, 0.38], [-0.42, -0.38], [0.42, -0.38]].forEach(([lx, lz]) => {
        addCyl(0.05, 0.04, 0.18, wood, lx, 0.09, lz, 10);
      });
      addBox(1.04, 0.32, 0.92, velvet, 0, 0.32, 0);
      addBox(1.04, 0.72, 0.22, velvet, 0, 0.76, -0.36);
      addBox(0.20, 0.44, 0.88, velvet, -0.44, 0.56, 0.02);
      addBox(0.20, 0.44, 0.88, velvet, 0.44, 0.56, 0.02);
      addBox(0.46, 0.30, 0.16, cushion, 0, 0.62, -0.18);
      break;
    }
    case 'xmas_cuckoo_clock': {
      const pine = mat('#166534', 0.8);
      const snow = mat('#FFFFFF', 0.85);
      addBox(0.72, 1.24, 0.42, wood, 0, 0.62, 0);
      addBox(0.78, 0.16, 0.48, snow, 0, 1.32, 0);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.42, 4), snow);
      roof.position.set(0, 1.54, 0);
      roof.rotation.y = Math.PI / 4;
      g.add(roof);
      addCyl(0.20, 0.20, 0.05, mat('#FFFDF5', 0.5), 0, 0.92, 0.22, 18).rotation.x = Math.PI / 2;
      addBox(0.03, 0.14, 0.03, mat('#0F172A', 0.6), 0, 0.98, 0.26);
      addBox(0.11, 0.03, 0.03, mat('#0F172A', 0.6), 0.05, 0.92, 0.26);
      addBox(0.60, 0.10, 0.12, pine, 0, 1.22, 0.22);
      addCyl(0.05, 0.05, 0.42, gold, 0, 0.42, 0.22, 10);
      addSph(0.09, gold, 0, 0.22, 0.22);
      break;
    }
    case 'xmas_ice_bench': {
      const ice = new THREE.MeshStandardMaterial({ color: '#BAE6FD', transparent: true, opacity: 0.78, roughness: 0.15, metalness: 0.2, emissive: '#38BDF8', emissiveIntensity: 0.18 });
      const frost = mat('#F0F9FF', 0.45);
      addBox(0.18, 0.44, 0.48, ice, -0.58, 0.22, 0);
      addBox(0.18, 0.44, 0.48, ice, 0.58, 0.22, 0);
      addBox(1.52, 0.12, 0.58, ice, 0, 0.48, 0);
      addBox(1.54, 0.05, 0.60, frost, 0, 0.55, 0);
      break;
    }
    case 'xmas_mistletoe_arch': {
      const pine = mat('#166534', 0.8);
      const red = mat('#EF4444', 0.35);
      const light = mat('#FEF08A', 0.2, 0.0, '#FACC15', 0.85);
      addCyl(0.14, 0.18, 1.48, wood, -0.82, 0.74, 0, 12);
      addCyl(0.14, 0.18, 1.48, wood, 0.82, 0.74, 0, 12);
      const arch = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.14, 12, 24, Math.PI), pine);
      arch.position.set(0, 1.46, 0);
      g.add(arch);
      for (let i = 0; i <= 6; i++) {
        const a = (i / 6) * Math.PI;
        addSph(0.06, i % 2 === 0 ? red : light, Math.cos(a) * 0.82, 1.46 + Math.sin(a) * 0.82, 0.12);
      }
      break;
    }
    case 'xmas_reindeer_statue': {
      const goldStat = mat('#FACC15', 0.22, 0.72, '#D97706', 0.2);
      const snow = mat('#FFFFFF', 0.85);
      addBox(0.88, 0.16, 0.56, snow, 0, 0.08, 0);
      [[-0.22, 0.12], [0.22, 0.12], [-0.22, -0.12], [0.22, -0.12]].forEach(([lx, lz]) => {
        addCyl(0.04, 0.035, 0.42, goldStat, lx, 0.36, lz, 8);
      });
      addBox(0.62, 0.28, 0.28, goldStat, 0, 0.64, 0);
      addCyl(0.09, 0.11, 0.38, goldStat, 0.28, 0.90, 0, 10).rotation.z = -0.3;
      addSph(0.13, goldStat, 0.38, 1.12, 0);
      addCyl(0.025, 0.025, 0.30, goldStat, 0.34, 1.32, 0.09, 8).rotation.x = 0.4;
      addCyl(0.025, 0.025, 0.30, goldStat, 0.34, 1.32, -0.09, 8).rotation.x = -0.4;
      break;
    }
    case 'xmas_story_bookshelf': {
      const pine = mat('#15803D', 0.8);
      const colors = [mat('#DC2626', 0.6), mat('#1D4ED8', 0.6), mat('#F59E0B', 0.6), mat('#15803D', 0.6)];
      addBox(1.24, 1.62, 0.44, wood, 0, 0.81, 0);
      [0.42, 0.88, 1.32].forEach((sy, r) => {
        addBox(1.10, 0.06, 0.38, cream, 0, sy - 0.16, 0.06);
        for (let b = 0; b < 5; b++) {
          addBox(0.16, 0.28, 0.26, colors[(b + r) % colors.length], -0.40 + b * 0.20, sy + 0.02, 0.08);
        }
      });
      addBox(1.30, 0.12, 0.18, pine, 0, 1.66, 0.20);
      addSph(0.06, gold, -0.36, 1.66, 0.28);
      addSph(0.06, mat('#EF4444', 0.4), 0, 1.66, 0.28);
      addSph(0.06, gold, 0.36, 1.66, 0.28);
      break;
    }
    case 'xmas_white_piano': {
      const white = mat('#FFFFFF', 0.25, 0.08);
      const dark = mat('#0F172A', 0.4);
      const red = mat('#DC2626', 0.4);
      [[-0.56, 0.42], [0.56, 0.42], [0, -0.48]].forEach(([lx, lz]) => {
        addCyl(0.055, 0.045, 0.64, white, lx, 0.32, lz, 10);
      });
      addBox(1.36, 0.30, 1.18, white, 0, 0.78, -0.02);
      addBox(1.24, 0.08, 0.24, dark, 0, 0.74, 0.56);
      const lid = addBox(1.32, 0.05, 1.10, white, 0, 1.08, -0.10);
      lid.rotation.x = -0.32;
      addBox(0.32, 0.12, 0.12, red, 0.58, 0.96, 0.48);
      break;
    }
    case 'xmas_hot_tub_winter': {
      const cedar = mat('#9A3412', 0.72);
      const water = new THREE.MeshStandardMaterial({ color: '#38BDF8', transparent: true, opacity: 0.78, roughness: 0.12, emissive: '#0EA5E9', emissiveIntensity: 0.18 });
      const snow = mat('#FFFFFF', 0.88);
      addCyl(0.84, 0.88, 0.68, cedar, 0, 0.34, 0, 22);
      addCyl(0.74, 0.74, 0.08, water, 0, 0.66, 0, 20);
      addCyl(0.87, 0.87, 0.07, gold, 0, 0.22, 0, 22);
      addCyl(0.86, 0.86, 0.07, gold, 0, 0.52, 0, 22);
      addBox(0.42, 0.12, 0.26, snow, -0.54, 0.72, 0.36);
      addSph(0.14, mat('#F8FAFC', 0.9), -0.14, 0.88, 0.08);
      addSph(0.11, mat('#F8FAFC', 0.9), 0.18, 0.96, -0.10);
      break;
    }
    case 'xmas_carousel_mini': {
      const red = mat('#DC2626', 0.42);
      const white = mat('#FFFFFF', 0.6);
      addCyl(0.76, 0.80, 0.16, gold, 0, 0.08, 0, 22);
      addCyl(0.08, 0.08, 1.24, gold, 0, 0.72, 0, 12);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        addCyl(0.025, 0.025, 1.12, gold, Math.cos(a) * 0.52, 0.68, Math.sin(a) * 0.52, 8);
        addBox(0.20, 0.16, 0.12, i % 2 === 0 ? white : red, Math.cos(a) * 0.52, 0.46, Math.sin(a) * 0.52);
      }
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.84, 0.46, 16), red);
      roof.position.y = 1.48;
      g.add(roof);
      addCyl(0.82, 0.82, 0.08, white, 0, 1.26, 0, 18);
      addSph(0.10, gold, 0, 1.76, 0);
      break;
    }
    default: {
      addBox(0.8, 0.8, 0.8, cream, 0, 0.4, 0);
    }
  }

  return g;
}

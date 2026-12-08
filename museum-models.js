// =========================================================================
// MUSEO 3D DE SMORS CAFE
// - 50 Tesoros Únicos Individuales (MUSEUM_RELICS_CATALOG)
// - 10 Colecciones de Animales Extintos Imaginarios x 5 Piezas = 50 Fósiles
// - Modelos 3D de Tesoros, Piezas de Fósil y Esqueletos 3D Ensamblables
// =========================================================================

// === 50 TESOROS ÚNICOS ===
const EXTRA_TREASURES_DATA = [
  ['relic_caramel_chalice', 'Copa de Caramelo Real', '🏆', 'common', 'dig', 'Reino Antiguo', '#F59E0B', 'cup', 'Copa ceremonial bañada en azúcar tostada usada en banquetes reales.'],
  ['relic_shell_brooch', 'Broche de Nácar', '🐚', 'common', 'sea', 'Costa Antigua', '#F472B6', 'disc', 'Broche tallado en concha rosada que brillaba bajo la luna marina.'],
  ['relic_clay_pudding', 'Molde de Pudin Milenario', '🍮', 'common', 'garden', 'Era Postrera', '#D97706', 'egg', 'Antiguo molde de terracota con restos petrificados de vainilla.'],
  ['relic_brass_spoon', 'Cuchara de Latón Dorada', '🥄', 'common', 'dig', 'Siglo Dulce', '#EAB308', 'scepter', 'Cuchara grabada con la silueta de una pequeña boina.'],
  ['relic_jade_clover', 'Trébol de Jade', '🍀', 'common', 'garden', 'Bosque Verde', '#10B981', 'star', 'Amuleto de cuatro hojas esculpido en piedra verde pulida.'],
  ['relic_sea_glass', 'Prisma de Cristal Marino', '🔷', 'common', 'sea', 'Arrecife Viejo', '#38BDF8', 'gem', 'Cristal suavizado por siglos de mareas con reflejos turquesa.'],
  ['relic_honey_jar', 'Tarro de Miel Fósil', '🍯', 'common', 'garden', 'Colmena Antigua', '#FBBF24', 'vase', 'Pequeño ánfora sellada con miel cristalizada de hace 400 años.'],
  ['relic_copper_bell', 'Campanilla de Cobre', '🔔', 'common', 'dig', 'Plaza Antigua', '#EA580C', 'crown', 'Aún emite un tintineo suave si la agitas cerca del oído.'],
  ['relic_sugar_prism', 'Cristal de Azúcar Puro', '🧊', 'common', 'dig', 'Cueva Dulce', '#E0F2FE', 'gem', 'Formación geométrica traslúcida que parece un terrón gigante.'],
  ['relic_wooden_whistle', 'Silbato de Marinero', '📯', 'common', 'sea', 'Muelle Viejo', '#A16207', 'scepter', 'Tallado en madera de deriva para llamar a los delfines del puerto.'],
  ['relic_porcelain_cup', 'Taza de Té Sakura', '🍵', 'rare', 'garden', 'Jardín Imperial', '#F9A8D4', 'cup', 'Porcelana finísima pintada a mano con pétalos de cerezo.'],
  ['relic_emerald_beetle', 'Escarabajo Esmeralda', '🪲', 'rare', 'garden', 'Selva Antigua', '#059669', 'disc', 'Talla en esmeralda que los jardineros guardaban para buenas cosechas.'],
  ['relic_silver_anchor', 'Ancla de Plata Miniatura', '⚓', 'rare', 'sea', 'Flota Caramelo', '#94A3B8', 'scepter', 'Insignia de capitán rescatada de un velero de caramelo.'],
  ['relic_ruby_locket', 'Guardapelo Rubí', '❤️', 'rare', 'dig', 'Corte Real', '#E11D48', 'gem', 'Medallón en forma de corazón con una pequeña fotografía borrosa dentro.'],
  ['relic_music_gear', 'Engranaje de Caja Musical', '⚙️', 'rare', 'dig', 'Taller Relojero', '#D4AF37', 'disc', 'Pieza maestra de latón de una gramola centenaria.'],
  ['relic_opal_drop', 'Lágrima de Ópalo', '💧', 'rare', 'sea', 'Fosa Azul', '#67E8F9', 'egg', 'Gema iridiscente que cambia de color según la hora del día.'],
  ['relic_golden_acorn', 'Bellota de Oro Puro', '🌰', 'rare', 'garden', 'Robledal Antiguo', '#CA8A04', 'egg', 'Tesoro escondido por ardillas legendarias bajo el jardín.'],
  ['relic_ceramic_cat', 'Figurita de Gato Dormilón', '🐱', 'rare', 'dig', 'Aldea Pastel', '#FDBA74', 'vase', 'Pequeña estatua de cerámica que trae siestas reparadoras.'],
  ['relic_star_astrolabe', 'Astrolabio de Bolsillo', '🧭', 'rare', 'sea', 'Navegantes', '#F59E0B', 'disc', 'Instrumento astronómico usado para navegar por las estrellas dulces.'],
  ['relic_topaz_comb', 'Peine de Topacio', '🪮', 'rare', 'dig', 'Salón Real', '#FBBF24', 'crown', 'Peine ceremonial tallado en topacio miel para pelajes dorados.'],
  ['relic_sapphire_tiara', 'Tiara de Zafiro Lunar', '👑', 'epic', 'dig', 'Dinastía Lunar', '#2563EB', 'crown', 'Diadema engastada con cinco zafiros que reflejan la luz nocturna.'],
  ['relic_mermaid_mirror', 'Espejo de Sirena', '🪞', 'epic', 'sea', 'Reino Coral', '#2DD4BF', 'disc', 'Espejo de plata con marco de corales que siempre muestra una sonrisa.'],
  ['relic_phoenix_feather', 'Pluma de Fénix Dorada', '🪶', 'epic', 'garden', 'Era Mítica', '#F97316', 'scepter', 'Pluma metálica tibia al tacto que nunca pierde su brillo.'],
  ['relic_clockwork_bird', 'Pajarito Autómata', '🐦', 'epic', 'dig', 'Academia Real', '#38BDF8', 'egg', 'Juguete mecánico del siglo XVIII capaz de silbar melodías.'],
  ['relic_obsidian_mask', 'Máscara de Obsidiana Dulce', '🎭', 'epic', 'dig', 'Templo Cacao', '#475569', 'disc', 'Tallada en vidrio volcánico con incrustaciones de oro fino.'],
  ['relic_crystal_hourglass', 'Reloj de Arena Estelar', '⏳', 'epic', 'sea', 'Torre del Faro', '#A855F7', 'vase', 'Su arena luminosa cae hacia arriba durante la noche.'],
  ['relic_imperial_fan', 'Abanico Imperial SMORS', '🪭', 'epic', 'garden', 'Palacio Sakura', '#EC4899', 'crown', 'Abanico ceremonial lacado en rojo y oro con borlas de seda.'],
  ['relic_aurora_orb', 'Orbe de la Aurora', '🔮', 'legendary', 'dig', 'Cielo Polar', '#818CF8', 'gem', 'Esfera cristalina que atrapa el resplandor de las auroras boreales.'],
  ['relic_poseidon_trident', 'Mini Tridente de Coral', '🔱', 'legendary', 'sea', 'Abismo Real', '#0EA5E9', 'scepter', 'Reliquia legendaria del mar capaz de calmar las olas de Playa Caramelo.'],
  ['relic_eternal_pudding', 'Pudin Eterno de Oro Macizo', '🍮', 'legendary', 'dig', 'Tesoro Supremo', '#FACC15', 'crown', 'La obra cumbre de la orfebrería SMORS: un pudin tallado en oro puro.']
];

const SHAPES_POOL = [
  [[1, 1], [1, 1]],
  [[1, 1, 1], [0, 1, 0]],
  [[1, 1], [1, 0]],
  [[0, 1], [1, 1], [1, 0]],
  [[1, 1, 1], [1, 1, 1]],
  [[1, 1], [1, 1], [1, 1]]
];

export const MUSEUM_RELICS_CATALOG = [
  { id: 'relic_ammonite', name: 'Ammonite Dorado', icon: '🐚', rarity: 'common', source: 'sea', era: 'Mar Jurásico', shape: [[1, 1], [1, 1]], desc: 'Espiral marina mineralizada de hace millones de años con brillo caramelo.', color: '#F59E0B' },
  { id: 'relic_pudding_egg', name: 'Huevo de Pudin Antiguo', icon: '🥚', rarity: 'common', source: 'garden', era: 'Era Caramelo', shape: [[1, 1], [1, 1]], desc: 'Misterioso huevo petrificado con marcas de caramelo antiguo.', color: '#FDE68A' },
  { id: 'relic_trilobite', name: 'Trilobites Caramelo', icon: '🪲', rarity: 'common', source: 'dig', era: 'Cámbrico Dulce', shape: [[1, 1], [1, 1], [1, 1]], desc: 'Caparazón segmentado muy apreciado por los coleccionistas.', color: '#D97706' },
  { id: 'relic_fern_fossil', name: 'Helecho Petrificado', icon: '🌿', rarity: 'common', source: 'garden', era: 'Bosque Antiguo', shape: [[0, 1], [1, 1], [1, 0]], desc: 'Losa de roca con la silueta perfecta de un helecho prehistórico.', color: '#34D399' },
  { id: 'relic_paw_print', name: 'Huella Ancestral', icon: '🐾', rarity: 'common', source: 'garden', era: 'Villa Purin', shape: [[1, 1], [1, 1]], desc: 'Losa grabada con la huella de un perrito dorado de hace mil años.', color: '#FBBF24' },
  { id: 'relic_shark_tooth', name: 'Colmillo Megalodón', icon: '🦈', rarity: 'common', source: 'sea', era: 'Océano Profundo', shape: [[1, 1], [0, 1]], desc: 'Gigantesco diente encontrado en las corrientes de Playa Caramelo.', color: '#94A3B8' },
  { id: 'relic_amber_star', name: 'Estrella de Ámbar', icon: '⭐', rarity: 'rare', source: 'garden', era: 'Resina Milenaria', shape: [[0, 1, 0], [1, 1, 1]], desc: 'Estrella cristalizada dentro de ámbar dorado traslúcido.', color: '#FB923C' },
  { id: 'relic_imperial_teapot', name: 'Tetera Imperial SMORS', icon: '🫖', rarity: 'rare', source: 'dig', era: 'Dinastía Té', shape: [[1, 1, 1], [1, 1, 0]], desc: 'Antigua tetera de porcelana azul y oro usada en las primeras meriendas reales.', color: '#38BDF8' },
  { id: 'relic_coral_amphora', name: 'Ánfora de Coral', icon: '🏺', rarity: 'rare', source: 'sea', era: 'Ruta Marina', shape: [[1, 1], [1, 1], [1, 1]], desc: 'Vasija hundida cubierta de corales rosados de un barco mercante.', color: '#F472B6' },
  { id: 'relic_crystal_geode', name: 'Geoda Amatista', icon: '🔮', rarity: 'rare', source: 'dig', era: 'Caverna Violeta', shape: [[1, 1], [1, 1]], desc: 'Roca hueca repleta de cristales violeta que brillan bajo la tierra.', color: '#C084FC' },
  { id: 'relic_beret_statue', name: 'Boina de Piedra Sagrada', icon: '🟤', rarity: 'rare', source: 'dig', era: 'Templo Purin', shape: [[0, 1, 0], [1, 1, 1]], desc: 'Escultura ancestral con la icónica forma de la boina de Pompompurin.', color: '#92400E' },
  { id: 'relic_dino_claw', name: 'Garra de Caramelo-Saurio', icon: '🦖', rarity: 'rare', source: 'dig', era: 'Cretácico Dulce', shape: [[1, 0], [1, 1], [0, 1]], desc: 'Garra afilada y curvada de un antiguo habitante amante de los postres.', color: '#EAB308' },
  { id: 'relic_pearl_chalice', name: 'Cáliz de Perla Marina', icon: '🏆', rarity: 'rare', source: 'sea', era: 'Arrecife Real', shape: [[1, 1], [1, 1], [0, 1]], desc: 'Copa ceremonial nacarada rescatada del fondo del arrecife.', color: '#67E8F9' },
  { id: 'relic_sun_tablet', name: 'Tablilla Solar Antigua', icon: '☀️', rarity: 'epic', source: 'dig', era: 'Solsticio Dorado', shape: [[1, 1, 1], [1, 1, 1]], desc: 'Relieve de oro y arenisca con recetas secretas de pudin solar.', color: '#F59E0B' },
  { id: 'relic_ancient_crown', name: 'Corona Antigua SMORS', icon: '👑', rarity: 'epic', source: 'dig', era: 'Reino SMORS', shape: [[1, 1, 1], [1, 1, 1]], desc: 'Reliquia real hallada bajo la arena con gemas rubí y zafiro.', color: '#FACC15' },
  { id: 'relic_meteor_shard', name: 'Fragmento de Meteorito', icon: '☄️', rarity: 'epic', source: 'garden', era: 'Cosmos Antiguo', shape: [[1, 1], [1, 1]], desc: 'Roca espacial iridiscente que cayó hace siglos en el Jardín.', color: '#818CF8' },
  { id: 'relic_dino_skull', name: 'Talla de T-Rex Dulce', icon: '🦴', rarity: 'epic', source: 'dig', era: 'Palacio Fósil', shape: [[1, 1, 1], [1, 1, 1]], desc: 'Escultura ceremonial de marfil inspirada en el rey de los postres.', color: '#E7D8C3' },
  { id: 'relic_golden_compass', name: 'Brújula de los Mares', icon: '🧭', rarity: 'epic', source: 'sea', era: 'Gran Travesía', shape: [[1, 1], [1, 1]], desc: 'Brújula de latón encantada que siempre apunta hacia tesoros ocultos.', color: '#FBBF24' },
  { id: 'relic_caramel_dragon', name: 'Busto Dragón Caramelo', icon: '🐉', rarity: 'legendary', source: 'dig', era: 'Leyenda Dorada', shape: [[0, 1, 0], [1, 1, 1], [1, 0, 1]], desc: 'Pieza maestra del Museo: busto cristalizado de un pequeño dragón legendario.', color: '#A855F7' },
  { id: 'relic_stellar_scepter', name: 'Cetro Estelar Milenario', icon: '🪄', rarity: 'legendary', source: 'sea', era: 'Era Astral', shape: [[0, 1, 0], [1, 1, 1], [0, 1, 0]], desc: 'Cetro cósmico engastado con una estrella eterna de luz pura.', color: '#EC4899' },
  ...EXTRA_TREASURES_DATA.map(([id, name, icon, rarity, source, era, color, modelKind, desc], idx) => ({
    id, name, icon, rarity, source, era, color, modelKind, desc,
    shape: SHAPES_POOL[idx % SHAPES_POOL.length]
  }))
];

// === 10 COLECCIONES DE FÓSILES x 5 PIEZAS = 50 FÓSILES ===
export const MUSEUM_FOSSIL_SETS = [
  {
    id: 'set_pudinosaurus',
    name: 'Pudinosaurus Rex',
    icon: '🍮',
    era: 'Era Caramélica (hace 65 millones de postres)',
    habitat: 'Valles de Vainilla',
    color: '#F59E0B',
    bodyType: 'trex',
    desc: 'El majestuoso T-Rex de pudin: rugía con aroma a caramelo tostado y dejaba huellas blanditas.'
  },
  {
    id: 'set_croissantceratops',
    name: 'Croissantceratops',
    icon: '🥐',
    era: 'Período Hojaldre',
    habitat: 'Praderas de Mantequilla',
    color: '#D97706',
    bodyType: 'trike',
    desc: 'Triceratops con tres cuernos crujientes en forma de cruasán recién horneado.'
  },
  {
    id: 'set_fresadactylus',
    name: 'Fresadactylus',
    icon: '🍓',
    era: 'Cielos Merengados',
    habitat: 'Acantilados de Nata',
    color: '#FB7185',
    bodyType: 'ptero',
    desc: 'Reptil volador con cresta de fresa que planeaba sobre nubes de algodón de azúcar.'
  },
  {
    id: 'set_matchasaurus',
    name: 'Matchasaurus Longus',
    icon: '🍵',
    era: 'Jurásico Ceremonial',
    habitat: 'Bosques de Té Verde',
    color: '#10B981',
    bodyType: 'sauropod',
    desc: 'Gigante de cuello larguísimo capaz de alcanzar las hojas más tiernas de matcha.'
  },
  {
    id: 'set_donutdon',
    name: 'Glaseado-Donutdon',
    icon: '🍩',
    era: 'Océano Azucarado',
    habitat: 'Mares de Glaseado',
    color: '#EC4899',
    bodyType: 'shark',
    desc: 'Tiburón prehistórico gigantesco cuya aleta tenía forma de rosquilla con virutas.'
  },
  {
    id: 'set_gofrestego',
    name: 'Gofre-Stegosaurus',
    icon: '🧇',
    era: 'Cretácico Crujiente',
    habitat: 'Llanuras de Sirope',
    color: '#CA8A04',
    bodyType: 'stego',
    desc: 'Lucía placas dorsales cuadriculadas como gofres dorados que retenían el calor del sol.'
  },
  {
    id: 'set_heladomamut',
    name: 'Helado-Mamut Vainilla',
    icon: '🍦',
    era: 'Edad del Sorbete',
    habitat: 'Glaciares de Nata',
    color: '#38BDF8',
    bodyType: 'mammoth',
    desc: 'Enorme mamut de colmillos de barquillo que enfriaba los veranos prehistóricos.'
  },
  {
    id: 'set_galletaraptor',
    name: 'Galletaraptor Chips',
    icon: '🍪',
    era: 'Cañón Crujiente',
    habitat: 'Dunas de Cacao',
    color: '#92400E',
    bodyType: 'raptor',
    desc: 'Veloz cazador de chispas de chocolate que corría en manada dejando miguitas.'
  },
  {
    id: 'set_muffinankylo',
    name: 'Muffin-Ankylosaurus',
    icon: '🧁',
    era: 'Volcán de Horno',
    habitat: 'Colinas Esponjosas',
    color: '#A855F7',
    bodyType: 'ankylo',
    desc: 'Acorazado con un caparazón esponjoso de magdalena y maza caudal de caramelo duro.'
  },
  {
    id: 'set_siropelesio',
    name: 'Sirope-Plesiosaurio',
    icon: '🍯',
    era: 'Lago Caramelo Profundo',
    habitat: 'Aguas Termales Dulces',
    color: '#06B6D4',
    bodyType: 'plesio',
    desc: 'Elegante nadador de cuello serpenteante que dejaba estelas doradas en el agua.'
  }
];

const FOSSIL_PART_DEFS = [
  { key: 'skull', label: 'Cráneo', icon: '💀', shape: [[1, 1], [1, 1]], rarity: 'rare' },
  { key: 'torso', label: 'Costillas', icon: '🦴', shape: [[1, 1, 1], [1, 1, 1]], rarity: 'common' },
  { key: 'tail', label: 'Cola', icon: '〰️', shape: [[1, 1, 1]], rarity: 'common' },
  { key: 'limbs', label: 'Extremidades', icon: '🐾', shape: [[1, 0], [1, 1]], rarity: 'common' },
  { key: 'crest', label: 'Cresta Especial', icon: '✨', shape: [[0, 1, 0], [1, 1, 1]], rarity: 'epic' }
];

export const MUSEUM_FOSSILS_CATALOG = MUSEUM_FOSSIL_SETS.flatMap((set, si) =>
  FOSSIL_PART_DEFS.map((part, pi) => ({
    id: `fossil_${set.id}_${part.key}`,
    setId: set.id,
    partKey: part.key,
    partLabel: part.label,
    name: `${part.label} de ${set.name}`,
    icon: part.icon,
    rarity: part.rarity,
    source: (si + pi) % 3 === 0 ? 'dig' : ((si + pi) % 3 === 1 ? 'sea' : 'garden'),
    shape: part.shape,
    color: set.color,
    desc: `Pieza ${pi + 1}/5 del esqueleto de ${set.name}. ${set.desc}`
  }))
);

export const MUSEUM_MILESTONES = [
  { id: 'ms_25', pct: 25, label: '25% Colección', icon: '🥉', gold: 12, diamonds: 1, tickets: 3, desc: '¡Primera gran galería! +12 🌟, +1 💎 y +3 🎟️ Fichas Gacha.' },
  { id: 'ms_50', pct: 50, label: '50% Colección', icon: '🥈', gold: 25, diamonds: 3, tickets: 5, desc: '¡Museo de prestigio! +25 🌟, +3 💎 y +5 🎟️ Fichas Gacha.' },
  { id: 'ms_75', pct: 75, label: '75% Colección', icon: '🥇', gold: 40, diamonds: 6, tickets: 8, desc: '¡Curador Maestro! +40 🌟, +6 💎 y +8 🎟️ Fichas Gacha.' },
  { id: 'ms_100', pct: 100, label: '100% Colección', icon: '🏆', gold: 80, diamonds: 15, tickets: 15, desc: '¡Museo 200/200 Completo! +80 🌟, +15 💎 y +15 🎟️ Fichas Gacha.' }
];

// === CONSTRUCTOR 3D DE TESOROS ===
export function createMuseumRelicMesh(THREE, relicId) {
  const g = new THREE.Group();
  const def = MUSEUM_RELICS_CATALOG.find(r => r.id === relicId);
  const accentHex = def ? def.color : '#FBBF24';

  const accentMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.25, metalness: 0.42 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.28, metalness: 0.55 });
  const stoneMat = new THREE.MeshToonMaterial({ color: 0xe7d8c3 });
  const darkStoneMat = new THREE.MeshToonMaterial({ color: 0x9c8974 });
  const amberMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.15, metalness: 0.15, transparent: true, opacity: 0.86, emissive: 0xd97706, emissiveIntensity: 0.25 });
  const bluePorcMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.22, metalness: 0.2 });
  const purpleMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.25, metalness: 0.35, emissive: 0x7e22ce, emissiveIntensity: 0.25 });
  const rubyMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.18, metalness: 0.35, emissive: 0xe11d48, emissiveIntensity: 0.25 });
  const coralMat = new THREE.MeshToonMaterial({ color: 0xf472b6 });
  const leafMat = new THREE.MeshToonMaterial({ color: 0x34d399 });
  const pearlMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.12, metalness: 0.3, emissive: 0xbae6fd, emissiveIntensity: 0.18 });

  // Base de exposición elegante
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.08, 18), new THREE.MeshToonMaterial({ color: 0x6b3e26 }));
  plinth.position.y = 0.04;
  g.add(plinth);

  // Modelos paramétricos para los 30 nuevos tesoros (por modelKind + color único)
  if (def && def.modelKind) {
    const k = def.modelKind;
    if (k === 'cup') {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.11, 0.20, 14), goldMat);
      stem.position.y = 0.18;
      const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 12, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58), accentMat);
      bowl.position.y = 0.40;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.022, 8, 18), goldMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.42;
      g.add(stem, bowl, rim);
      return g;
    }
    if (k === 'disc') {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.07, 20), accentMat);
      disc.rotation.x = 1.2;
      disc.position.y = 0.30;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.026, 8, 22), goldMat);
      ring.rotation.x = 1.2 - Math.PI / 2;
      ring.position.y = 0.30;
      const center = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), goldMat);
      center.position.set(0, 0.31, 0.05);
      g.add(disc, ring, center);
      return g;
    }
    if (k === 'egg') {
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.20, 18, 16), accentMat);
      orb.scale.set(0.92, 1.25, 0.92);
      orb.position.y = 0.32;
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.026, 8, 20), goldMat);
      band.rotation.x = Math.PI / 2;
      band.position.y = 0.33;
      g.add(orb, band);
      return g;
    }
    if (k === 'scepter') {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.42, 12), goldMat);
      rod.position.y = 0.28;
      const head = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), accentMat);
      head.position.y = 0.52;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.02, 8, 18), goldMat);
      ring.position.y = 0.52;
      g.add(rod, head, ring);
      return g;
    }
    if (k === 'star' || k === 'gem') {
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.14, metalness: 0.35, emissive: accentHex, emissiveIntensity: 0.22 }));
      gem.scale.set(1.0, 1.22, 0.85);
      gem.position.y = 0.34;
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.018, 8, 22), goldMat);
      halo.rotation.x = 1.1;
      halo.position.y = 0.34;
      g.add(gem, halo);
      return g;
    }
    if (k === 'vase') {
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 14), accentMat);
      body.scale.set(0.95, 1.28, 0.95);
      body.position.y = 0.28;
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.16, 12), accentMat);
      neck.position.y = 0.48;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.022, 8, 16), goldMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.55;
      g.add(body, neck, rim);
      return g;
    }
    // crown
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.16, 0.14, 16), accentMat);
    base.position.y = 0.20;
    g.add(base);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 6), goldMat);
      tip.position.set(Math.cos(a) * 0.15, 0.33, Math.sin(a) * 0.15);
      g.add(tip);
    }
    return g;
  }

  // 20 tesoros originales dedicados
  if (relicId === 'relic_ammonite') {
    const outer = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.085, 12, 24), goldMat);
    outer.position.y = 0.30;
    const inner = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.055, 10, 18), stoneMat);
    inner.position.set(0.02, 0.30, 0.03);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), goldMat);
    core.position.set(0.03, 0.30, 0.04);
    g.add(outer, inner, core);
  } else if (relicId === 'relic_pudding_egg') {
    const egg = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 16), stoneMat);
    egg.scale.set(0.92, 1.25, 0.92);
    egg.position.y = 0.32;
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.035, 10, 22), goldMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.36;
    const topCap = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.45), new THREE.MeshToonMaterial({ color: 0x8b4513 }));
    topCap.position.y = 0.38;
    g.add(egg, band, topCap);
  } else if (relicId === 'relic_trilobite') {
    const slab = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.25, 0.08, 14), darkStoneMat);
    slab.position.y = 0.14;
    g.add(slab);
    for (let i = 0; i < 4; i++) {
      const seg = new THREE.Mesh(new THREE.SphereGeometry(0.11 - i * 0.015, 12, 10), goldMat);
      seg.scale.set(1.3, 0.55, 0.72);
      seg.position.set(0, 0.20, -0.10 + i * 0.075);
      g.add(seg);
    }
  } else if (relicId === 'relic_fern_fossil') {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.40, 0.08), stoneMat);
    slab.position.y = 0.28;
    slab.rotation.x = -0.18;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.30, 8), leafMat);
    stem.position.set(0, 0.28, 0.05);
    stem.rotation.x = -0.18;
    g.add(slab, stem);
    for (let i = 0; i < 4; i++) {
      [-1, 1].forEach(s => {
        const lf = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), leafMat);
        lf.scale.set(1.6, 0.45, 0.3);
        lf.position.set(s * 0.07, 0.18 + i * 0.065, 0.05 + i * 0.01);
        lf.rotation.z = s * 0.35;
        g.add(lf);
      });
    }
  } else if (relicId === 'relic_paw_print') {
    const slab = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.24, 0.08, 16), stoneMat);
    slab.position.y = 0.26;
    slab.rotation.x = 1.25;
    const pad = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), goldMat);
    pad.scale.set(1.15, 0.9, 0.45);
    pad.position.set(0, 0.22, 0.05);
    g.add(slab, pad);
    [[-0.09, 0.34], [0, 0.37], [0.09, 0.34]].forEach(([px, py]) => {
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), goldMat);
      toe.scale.set(1, 1, 0.5);
      toe.position.set(px, py, 0.04);
      g.add(toe);
    });
  } else if (relicId === 'relic_shark_tooth') {
    const root = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.10, 0.08), darkStoneMat);
    root.position.y = 0.44;
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.38, 4), stoneMat);
    blade.rotation.x = Math.PI;
    blade.scale.set(1.0, 1.0, 0.42);
    blade.position.y = 0.25;
    g.add(root, blade);
  } else if (relicId === 'relic_amber_star') {
    const block = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), amberMat);
    block.scale.set(1.0, 1.15, 0.85);
    block.position.y = 0.34;
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), goldMat);
    star.position.y = 0.34;
    g.add(block, star);
  } else if (relicId === 'relic_imperial_teapot') {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.21, 18, 14), bluePorcMat);
    body.scale.set(1.12, 0.88, 1.12);
    body.position.y = 0.26;
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), goldMat);
    lid.scale.set(1, 0.55, 1);
    lid.position.y = 0.44;
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.045, 0.22, 10), bluePorcMat);
    spout.position.set(0.22, 0.30, 0);
    spout.rotation.z = -0.75;
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 8, 18, Math.PI * 1.25), goldMat);
    handle.position.set(-0.20, 0.28, 0);
    handle.rotation.z = Math.PI * 0.4;
    g.add(body, lid, spout, handle);
  } else if (relicId === 'relic_coral_amphora') {
    const vase = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 14), coralMat);
    vase.scale.set(0.95, 1.35, 0.95);
    vase.position.y = 0.28;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.16, 14), coralMat);
    neck.position.y = 0.48;
    g.add(vase, neck);
  } else if (relicId === 'relic_crystal_geode') {
    const outer = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), darkStoneMat);
    outer.position.y = 0.28;
    g.add(outer);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const cr = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.22, 6), purpleMat);
      cr.position.set(Math.cos(a) * 0.08, 0.34, Math.sin(a) * 0.08 + 0.08);
      cr.rotation.x = 0.55;
      g.add(cr);
    }
  } else if (relicId === 'relic_beret_statue') {
    const beretMat = new THREE.MeshToonMaterial({ color: 0x78350f });
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.25, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), beretMat);
    cap.scale.set(1.15, 0.65, 1.15);
    cap.position.y = 0.18;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.024, 0.12, 10), goldMat);
    stem.position.y = 0.38;
    g.add(cap, stem);
  } else if (relicId === 'relic_dino_claw') {
    const claw = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.065, 10, 20, Math.PI * 0.85), stoneMat);
    claw.position.set(0.04, 0.28, 0);
    claw.rotation.z = -0.35;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.062, 0.18, 10), goldMat);
    tip.position.set(0.21, 0.42, 0);
    tip.rotation.z = -0.6;
    g.add(claw, tip);
  } else if (relicId === 'relic_pearl_chalice') {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.10, 0.22, 14), goldMat);
    stem.position.y = 0.18;
    const cup = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58), goldMat);
    cup.position.y = 0.42;
    const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), pearlMat);
    pearl.position.y = 0.44;
    g.add(stem, cup, pearl);
  } else if (relicId === 'relic_sun_tablet') {
    const tab = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.08), amberMat);
    tab.position.y = 0.28;
    const sun = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.10, 16), goldMat);
    sun.rotation.x = Math.PI / 2;
    sun.position.set(0, 0.28, 0.02);
    g.add(tab, sun);
  } else if (relicId === 'relic_ancient_crown') {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.17, 0.14, 18), goldMat);
    base.position.y = 0.20;
    g.add(base);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.18, 6), goldMat);
      tip.position.set(Math.cos(a) * 0.17, 0.34, Math.sin(a) * 0.17);
      g.add(tip);
    }
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), rubyMat);
    gem.position.set(0, 0.22, 0.20);
    g.add(gem);
  } else if (relicId === 'relic_meteor_shard') {
    const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 0), new THREE.MeshStandardMaterial({ color: 0x4f46e5, roughness: 0.25, metalness: 0.6, emissive: 0x6366f1, emissiveIntensity: 0.32 }));
    rock.position.y = 0.30;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.018, 8, 22), goldMat);
    ring.rotation.x = 1.1;
    ring.position.y = 0.30;
    g.add(rock, ring);
  } else if (relicId === 'relic_dino_skull') {
    const cranium = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.20), stoneMat);
    cranium.position.set(-0.06, 0.34, 0);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.16), stoneMat);
    snout.position.set(0.14, 0.30, 0);
    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.07, 0.14), darkStoneMat);
    jaw.position.set(0.08, 0.16, 0);
    g.add(cranium, snout, jaw);
  } else if (relicId === 'relic_golden_compass') {
    const casing = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.09, 20), goldMat);
    casing.rotation.x = 1.15;
    casing.position.y = 0.30;
    const face = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.095, 18), bluePorcMat);
    face.rotation.x = 1.15;
    face.position.y = 0.30;
    g.add(casing, face);
  } else if (relicId === 'relic_stellar_scepter') {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 0.44, 12), goldMat);
    rod.position.y = 0.28;
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), rubyMat);
    orb.position.y = 0.52;
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.022, 8, 20), goldMat);
    halo.position.y = 0.52;
    g.add(rod, orb, halo);
  } else {
    // relic_caramel_dragon
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.26, 12), purpleMat);
    neck.position.y = 0.20;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 14), purpleMat);
    head.scale.set(1.25, 0.95, 0.95);
    head.position.set(0.06, 0.38, 0);
    [-1, 1].forEach(s => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.22, 8), goldMat);
      horn.position.set(-0.06, 0.54, s * 0.10);
      horn.rotation.z = 0.4;
      const wing = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.30, 6), goldMat);
      wing.position.set(-0.16, 0.28, s * 0.18);
      wing.rotation.z = 0.85;
      g.add(horn, wing);
    });
    g.add(neck, head);
  }
  return g;
}

// === CONSTRUCTOR 3D DE ESQUELETO ENSAMBLABLE (5 PIEZAS POR COLECCIÓN) ===
export function createFossilSkeletonMesh(THREE, setId, ownedPartKeys = ['skull', 'torso', 'tail', 'limbs', 'crest']) {
  const g = new THREE.Group();
  const set = MUSEUM_FOSSIL_SETS.find(s => s.id === setId) || MUSEUM_FOSSIL_SETS[0];
  const has = new Set(ownedPartKeys);
  const complete = has.size >= 5;

  const boneMat = new THREE.MeshStandardMaterial({
    color: complete ? 0xfff8e7 : 0xe7dcc8,
    roughness: 0.42,
    metalness: complete ? 0.18 : 0.05,
    emissive: complete ? 0xd97706 : 0x000000,
    emissiveIntensity: complete ? 0.12 : 0
  });
  const ghostMat = new THREE.MeshBasicMaterial({ color: 0x94a3b8, wireframe: true, transparent: true, opacity: 0.22 });
  const accentMat = new THREE.MeshStandardMaterial({ color: set.color, roughness: 0.28, metalness: 0.35 });
  const m = (partKey) => has.has(partKey) ? boneMat : ghostMat;
  const ma = (partKey) => has.has(partKey) ? accentMat : ghostMat;

  // Pedestal paleontológico
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 0.14, 24), new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.6 }));
  base.position.y = 0.07;
  g.add(base);

  const isTall = set.bodyType === 'sauropod' || set.bodyType === 'plesio';
  const isFlyer = set.bodyType === 'ptero';
  const isSwimmer = set.bodyType === 'shark' || set.bodyType === 'plesio';

  // 1. TORSO / COSTILLAS
  const spine = new THREE.Mesh(new THREE.CapsuleGeometry(0.10, 0.85, 8, 12), m('torso'));
  spine.rotation.z = Math.PI / 2;
  spine.position.set(0, isFlyer ? 1.05 : 0.78, 0);
  g.add(spine);
  for (let i = -2; i <= 2; i++) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.22 - Math.abs(i) * 0.025, 0.032, 8, 16, Math.PI * 1.3), m('torso'));
    rib.rotation.y = Math.PI / 2;
    rib.rotation.z = Math.PI * 0.85;
    rib.position.set(i * 0.17, isFlyer ? 0.98 : 0.72, 0);
    g.add(rib);
  }

  // 2. CRÁNEO (+ cuello largo si sauropod/plesio)
  const headX = isTall ? 0.82 : 0.68;
  const headY = isTall ? 1.38 : (isFlyer ? 1.22 : 0.96);
  if (isTall) {
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.68, 10), m('skull'));
    neck.position.set(0.58, 1.06, 0);
    neck.rotation.z = -0.55;
    g.add(neck);
  }
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.24), m('skull'));
  skull.position.set(headX, headY, 0);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.18), m('skull'));
  snout.position.set(headX + 0.22, headY - 0.03, 0);
  g.add(skull, snout);

  // 3. COLA
  for (let i = 0; i < 4; i++) {
    const seg = new THREE.Mesh(new THREE.SphereGeometry(0.09 - i * 0.015, 10, 8), m('tail'));
    seg.scale.set(1.4, 0.85, 0.85);
    seg.position.set(-0.56 - i * 0.18, (isFlyer ? 1.0 : 0.74) - i * 0.05, 0);
    g.add(seg);
  }

  // 4. EXTREMIDADES (patas / alas / aletas)
  [-1, 1].forEach(s => {
    if (isFlyer) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.85), m('limbs'));
      wing.position.set(0.08, 1.08, s * 0.52);
      wing.rotation.x = s * -0.25;
      g.add(wing);
    } else if (isSwimmer) {
      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.45, 6), m('limbs'));
      fin.position.set(0.15, 0.62, s * 0.34);
      fin.rotation.x = s * 1.2;
      g.add(fin);
    } else {
      const legB = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.58, 10), m('limbs'));
      legB.position.set(-0.22, 0.42, s * 0.22);
      const legF = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.040, set.bodyType === 'trex' ? 0.32 : 0.56, 10), m('limbs'));
      legF.position.set(0.28, set.bodyType === 'trex' ? 0.56 : 0.42, s * 0.20);
      g.add(legB, legF);
    }
  });

  // 5. CRESTA / DETALLE CARACTERÍSTICO DEL ANIMAL IMAGINARIO
  if (set.bodyType === 'pudinosaurus' || set.bodyType === 'trex') {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.14, 14), ma('crest'));
    cap.position.set(headX, headY + 0.19, 0);
    g.add(cap);
  } else if (set.bodyType === 'trike' || set.bodyType === 'mammoth') {
    [-0.08, 0.08].forEach(hz => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.32, 8), ma('crest'));
      horn.position.set(headX + 0.26, headY + 0.08, hz);
      horn.rotation.z = -1.1;
      g.add(horn);
    });
  } else if (set.bodyType === 'stego' || set.bodyType === 'ankylo') {
    for (let i = -2; i <= 2; i++) {
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.05), ma('crest'));
      plate.position.set(i * 0.18, 1.02, 0);
      g.add(plate);
    }
  } else {
    const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), ma('crest'));
    crest.position.set(headX - 0.06, headY + 0.20, 0);
    g.add(crest);
  }

  return g;
}

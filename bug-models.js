// =========================================================================
// BOSQUE SAKURA: 50 INSECTOS & MODELOS 3D KAWAII (SMORS CAFE)
// =========================================================================

export const BUG_CATEGORIES = {
  flyer: {
    id: 'flyer',
    name: 'Voladores',
    icon: '🦋',
    minigameName: 'Vuelo y Red',
    minigameHint: 'Mueve la red y pulsa para atraparlo al vuelo'
  },
  beetle: {
    id: 'beetle',
    name: 'Escarabajos',
    icon: '🪲',
    minigameName: 'Sigilo en Tronco',
    minigameHint: 'Mantén pulsado para acercarte; frena cuando mire 👀'
  },
  hopper: {
    id: 'hopper',
    name: 'Hierba y Salto',
    icon: '🦗',
    minigameName: 'Rastreo y Salto',
    minigameHint: 'Sigue el arbusto donde salta y atrápalos en el aire'
  },
  glow: {
    id: 'glow',
    name: 'Luz y Lluvia',
    icon: '✨',
    minigameName: 'Eco de Luz',
    minigameHint: 'Pulsa al ritmo cuando el halo brille sobre el aro dorado'
  }
};

// [id, name, icon, category, rarity, habitat, weather, weatherTags, timeOfDay, minMm, maxMm, color, accentColor, sellGold, desc]
const BUG_RAW_50 = [
  // === VOLADORES (14) ===
  ['bug_cabbage_white', 'Mariposa Blanca Nata', '🦋', 'flyer', 'common', 'Prado de trébol', 'Día soleado', ['sunny', 'cloudy', 'any'], 'day', 35, 52, '#FFFDF5', '#FDE047', 0, 'Sus alas parecen dos pétalos de merengue bailando entre las flores blancas.'],
  ['bug_monarch', 'Mariposa Monarca', '🦋', 'flyer', 'common', 'Flores del sendero', 'Sol y brisa', ['sunny', 'petals'], 'day', 78, 105, '#F97316', '#1E293B', 0, 'Viajera incansable de alas naranjas veteadas con el color del caramelo tostado.'],
  ['bug_lemon_brim', 'Mariposa Limonera', '🦋', 'flyer', 'common', 'Arbustos dulces', 'Mañana despejada', ['sunny', 'any'], 'day', 45, 64, '#FACC15', '#A3E635', 0, 'Amarilla como un pudin de limón; se posa tan quieta que parece una hoja más.'],
  ['bug_azure_blue', 'Mariposa Azul Cielo', '🦋', 'flyer', 'common', 'Claro luminoso', 'Día claro', ['sunny', 'cloudy'], 'day', 26, 38, '#38BDF8', '#E0F2FE', 0, 'Diminuta joya celeste que refleja la luz del cielo despejado en cada aleteo.'],
  ['bug_bee_honey', 'Abejita Caramelo', '🐝', 'flyer', 'common', 'Cerezos en flor', 'Día soleado', ['sunny', 'petals'], 'day', 14, 21, '#FBBF24', '#451A03', 0, 'Trabajadora alegre con rayas de miel; le chifla el néctar de las flores del café.'],
  ['bug_bumble_fluff', 'Abejorro Pompón', '🐝', 'flyer', 'common', 'Macizos de lavanda', 'Brisa suave', ['sunny', 'cloudy', 'petals'], 'day', 18, 28, '#F59E0B', '#FEF3C7', 0, 'Tan redondito y peludo que recuerda a un pequeño Pompompurin zumbador.'],
  ['bug_sakura_swallow', 'Mariposa Cola de Sakura', '🌸', 'flyer', 'rare', 'Cerezos altos', 'Lluvia de pétalos', ['petals', 'sunny'], 'day', 68, 92, '#F472B6', '#FFF1F2', 0, 'Sus largas colas rosadas dejan una estela mágica cuando sopla brisa de cerezos.'],
  ['bug_morpho', 'Morpho Zafiro Real', '🦋', 'flyer', 'rare', 'Claro del río', 'Sol radiante', ['sunny'], 'day', 95, 130, '#2563EB', '#60A5FA', 0, 'Azul eléctrico metálico que deslumbra como un espejo marino en pleno vuelo.'],
  ['bug_dragonfly_red', 'Libélula Rubí', '🪁', 'flyer', 'rare', 'Orilla del estanque', 'Nublado o llovizna', ['cloudy', 'rain'], 'any', 52, 74, '#EF4444', '#FCA5A5', 0, 'Hace piruetas en ángulo recto sobre el agua buscando reflejos entre las nubes.'],
  ['bug_luna_moth', 'Polilla Luna Menta', '🌙', 'flyer', 'epic', 'Copas nocturnas', 'Noche estrellada', ['starry', 'petals'], 'night', 85, 118, '#6EE7B7', '#ECFDF5', 1, 'Silenciosa y verde pastel; solo despliega sus alas bajo el resplandor de la luna.'],
  ['bug_birdwing', 'Alas de Pájaro Esmeralda', '🦋', 'flyer', 'epic', 'Dosel del bosque', 'Sol o pétalos', ['sunny', 'petals'], 'day', 120, 165, '#10B981', '#FDE047', 1, 'Gigante tropical de terciopelo negro y verde brillante, orgullo de cualquier museo.'],
  ['bug_comet_moth', 'Polilla Cometa Dorada', '☄️', 'flyer', 'epic', 'Cerezos milenarios', 'Noche estrellada', ['starry', 'cloudy'], 'night', 110, 150, '#FBBF24', '#B45309', 1, 'Sus colas doradas miden casi tanto como sus alas y brillan como polvo estelar.'],
  ['bug_atlas_moth', 'Polilla Atlas Imperial', '👑', 'flyer', 'legendary', 'Santuario del bosque', 'Noche clara o pétalos', ['starry', 'petals'], 'night', 190, 250, '#D97706', '#FEF3C7', 2, 'Una de las mariposas más grandes del mundo; sus puntas imitan la forma de dos corazones.'],
  ['bug_aurora_fairy', 'Mariposa Aurora Boreal', '🌈', 'flyer', 'legendary', 'Cumbre sakura', 'Pétalos o estrellas', ['petals', 'starry', 'snow'], 'any', 105, 145, '#C084FC', '#38BDF8', 2, 'Mítica criatura multicolor cuyas alas cambian de tono con cada suspiro del viento.'],

  // === ESCARABAJOS (13) ===
  ['bug_ladybug', 'Mariquita Fresa', '🐞', 'beetle', 'common', 'Hojas tiernas', 'Todo clima', ['sunny', 'cloudy', 'petals', 'any'], 'day', 6, 10, '#EF4444', '#1E293B', 0, 'Pequeña esfera roja con siete lunares de chocolate que trae buena suerte a la cafetería.'],
  ['bug_rose_chafer', 'Escarabajo Esmeralda', '🪲', 'beetle', 'common', 'Flores blancas', 'Día soleado', ['sunny', 'petals'], 'day', 16, 24, '#22C55E', '#BBF7D0', 0, 'Brilla como una gema verde pulida mientras mordisquea polen con mucha educación.'],
  ['bug_pine_beetle', 'Escarabajo Piñita', '🪲', 'beetle', 'common', 'Cortezas bajas', 'Nublado o lluvia', ['cloudy', 'rain'], 'any', 18, 28, '#92400E', '#FDE68A', 0, 'Le encanta esconderse en las grietas húmedas de los troncos tras la lluvia.'],
  ['bug_blue_weevil', 'Gorgojo Turquesa', '💎', 'beetle', 'common', 'Ramas jóvenes', 'Brisa nublada', ['cloudy', 'sunny'], 'day', 11, 17, '#06B6D4', '#CFFAFE', 0, 'Tiene una naricita alargada súper graciosa y caparazón con brillo turquesa.'],
  ['bug_tiger_beetle', 'Escarabajo Tigre Menta', '🪲', 'beetle', 'rare', 'Sendero arenoso', 'Sol cálido', ['sunny'], 'day', 15, 22, '#14B8A6', '#FDE047', 0, 'El corredor más veloz del suelo del bosque; sus rayas recuerdan a un helado de menta.'],
  ['bug_stag_saw', 'Ciervo Volante Sierra', '🪲', 'beetle', 'rare', 'Tronco de roble', 'Noche templada', ['starry', 'cloudy'], 'night', 48, 72, '#78350F', '#D97706', 0, 'Luce mandíbulas dentadas como si fueran pequeñas pinzas de pastelería.'],
  ['bug_kabuto', 'Escarabajo Rinoceronte', '🪲', 'beetle', 'rare', 'Savia de cerezo', 'Noche o tormenta', ['starry', 'storm', 'rain'], 'night', 55, 82, '#451A03', '#B45309', 0, 'Campeón indiscutible de los troncos dulces; levanta veinte veces su propio peso.'],
  ['bug_jewel_beetle', 'Escarabajo Joya Arcoíris', '💚', 'beetle', 'rare', 'Troncos soleados', 'Día soleado', ['sunny', 'petals'], 'day', 32, 46, '#10B981', '#F472B6', 0, 'Sus élitros iridiscentes mezclan verde esmeralda, fucsia y oro al darle el sol.'],
  ['bug_elephant_beetle', 'Escarabajo Elefante', '🐘', 'beetle', 'epic', 'Viejo tronco sakura', 'Lluvia o tormenta', ['rain', 'storm'], 'night', 78, 115, '#A16207', '#FDE047', 1, 'Cubierto por una pelusilla dorada aterciopelada que brilla cuando llueve.'],
  ['bug_miyama_stag', 'Ciervo Dorado Miyama', '🦌', 'beetle', 'epic', 'Tronco alto', 'Noche fresca', ['starry', 'cloudy'], 'night', 58, 78, '#CA8A04', '#FEF08A', 1, 'Sus astas doradas en forma de corona lo convierten en el favorito de los coleccionistas.'],
  ['bug_goliath', 'Escarabajo Goliat Cacao', '🍫', 'beetle', 'epic', 'Frutos caídos', 'Tormenta o lluvia', ['storm', 'rain', 'cloudy'], 'any', 75, 108, '#7C2D12', '#FFFBEB', 1, 'Con rayas blancas y marrón cacao, parece una tableta gigante de chocolate artesanal.'],
  ['bug_hercules', 'Escarabajo Hércules', '🏆', 'beetle', 'legendary', 'Tronco sagrado', 'Tormenta o noche', ['storm', 'starry'], 'night', 125, 175, '#EAB308', '#1E293B', 2, 'El rey legendario del bosque: su enorme cuerno dorado brilla en medio de la tormenta.'],
  ['bug_golden_scarab', 'Escarabeo Dorado Purin', '🍮', 'beetle', 'legendary', 'Raíz del cerezo real', 'Sol o estrellas', ['sunny', 'starry'], 'any', 42, 62, '#FBBF24', '#92400E', 3, 'Reliquia viviente de oro puro con reflejos de caramelo; se dice que protege el bosque.'],

  // === HIERBA Y SALTO (12) ===
  ['bug_cricket_caramel', 'Grillito Caramelo', '🦗', 'hopper', 'common', 'Hierba tibia', 'Tarde o noche', ['sunny', 'starry', 'cloudy'], 'any', 18, 27, '#B45309', '#FDE68A', 0, 'Toca un violín diminuto cada noche acompañando la música de la cafetería.'],
  ['bug_katydid', 'Esperanza Hoja Verde', '🌿', 'hopper', 'common', 'Arbustos bajos', 'Día o nublado', ['sunny', 'cloudy'], 'any', 34, 48, '#4ADE80', '#166534', 0, 'Sus alas son idénticas a hojas frescas; ¡hasta sus nervaduras están perfectamente dibujadas!'],
  ['bug_grasshopper_tea', 'Saltamontes Té Verde', '🦗', 'hopper', 'common', 'Pradera alta', 'Sol o viento', ['sunny', 'petals'], 'day', 28, 44, '#84CC16', '#365314', 0, 'Salta tres metros de un solo impulso cuando alguien se acerca haciendo ruido.'],
  ['bug_pillbug', 'Cochinilla Bolita', '⚪', 'hopper', 'common', 'Musgo húmedo', 'Lluvia o nublado', ['rain', 'cloudy', 'snow'], 'any', 10, 16, '#64748B', '#CBD5E1', 0, 'Si se asusta se enrolla en una canica perfecta y rueda suavemente entre el musgo.'],
  ['bug_ant_sugar', 'Hormiguita Azúcar', '🐜', 'hopper', 'common', 'Borde del sendero', 'Día despejado', ['sunny', 'any'], 'day', 8, 13, '#7C2D12', '#FDBA74', 0, 'Capaz de cargar miguitas de galleta diez veces más grandes que ella hasta su hormiguero.'],
  ['bug_mantis_green', 'Mantis Matcha', '🌱', 'hopper', 'rare', 'Arbustos floridos', 'Día soleado', ['sunny', 'cloudy'], 'day', 62, 88, '#10B981', '#D1FAE5', 0, 'Observa el mundo girando la cabeza con mucha elegancia y poses de kung-fu.'],
  ['bug_bell_cricket', 'Grillo Campanilla', '🔔', 'hopper', 'rare', 'Jardín de helechos', 'Lluvia o noche', ['rain', 'starry'], 'night', 19, 26, '#334155', '#38BDF8', 0, 'Su canto suena exactamente como una campanilla plateada tintineando bajo la lluvia.'],
  ['bug_cicada_mint', 'Cigarra Menta Sakura', '🎶', 'hopper', 'rare', 'Tallos del claro', 'Sol o pétalos', ['sunny', 'petals'], 'day', 38, 52, '#2DD4BF', '#FDF2F8', 0, 'Anuncia los días más alegres del verano con un coro vibrante entre las ramas.'],
  ['bug_leaf_bug', 'Insecto Hoja Milagro', '🍃', 'hopper', 'epic', 'Setos del santuario', 'Nublado o lluvia', ['cloudy', 'rain'], 'day', 68, 95, '#22C55E', '#A16207', 1, 'Camuflaje tan perfecto que incluso al caminar se balancea como si le diera la brisa.'],
  ['bug_walking_stick', 'Insecto Palo Canela', '🪵', 'hopper', 'epic', 'Matorrales altos', 'Nublado o estrellas', ['cloudy', 'starry'], 'night', 95, 145, '#92400E', '#D6D3D1', 1, 'Parece una ramita de canela larga y delgada hasta que empieza a dar pasitos rítmicos.'],
  ['bug_orchid_mantis', 'Mantis Orquídea Sakura', '🌺', 'hopper', 'legendary', 'Pétalos del altar', 'Lluvia de pétalos', ['petals', 'sunny'], 'day', 54, 78, '#F9A8D4', '#FFFDF5', 2, 'Parece una flor de cerezo con patas de porcelana; la joya rosada del Bosque Sakura.'],
  ['bug_frost_hopper', 'Saltamontes Cristal Hielo', '❄️', 'hopper', 'legendary', 'Claro invernal', 'Nieve o tormenta', ['snow', 'starry', 'rain'], 'any', 44, 62, '#7DD3FC', '#F8FAFC', 2, 'Sus alas traslúcidas reflejan destellos helados como un copo de nieve saltando.'],

  // === LUZ Y LLUVIA (11) ===
  ['bug_snail_berry', 'Caracolillo Fresa', '🐌', 'glow', 'common', 'Rocas del estanque', 'Lluvia o rocío', ['rain', 'cloudy', 'storm'], 'any', 24, 38, '#FB7185', '#FEF3C7', 0, 'Sale a pasear en cuanto caen las primeras gotas reales llevando su concha rosada.'],
  ['bug_pond_skater', 'Zapatero de Agua', '💧', 'glow', 'common', 'Espejo del estanque', 'Lluvia o calma', ['rain', 'sunny', 'cloudy'], 'any', 14, 22, '#0284C7', '#BAE6FD', 0, 'Patina sobre la superficie del agua sin hundirse jamás gracias a sus patitas ligeras.'],
  ['bug_firefly_mint', 'Luciérnaga Menta', '✨', 'glow', 'common', 'Juncos nocturnos', 'Noche calma', ['starry', 'cloudy'], 'night', 12, 19, '#A3E635', '#FEF08A', 0, 'Enciende su farolillo verdoso en pequeños destellos suaves al caer el anochecer.'],
  ['bug_snail_matcha', 'Caracol Caracola Matcha', '🐌', 'glow', 'rare', 'Hojas mojadas', 'Lluvia o tormenta', ['rain', 'storm'], 'any', 32, 48, '#34D399', '#ECFDF5', 0, 'Le chiflan las lluvias intensas; deja un rastro brillante bajo los nenúfares.'],
  ['bug_glowworm', 'Gusano Luminoso Zafiro', '🩵', 'glow', 'rare', 'Gruta húmeda', 'Noche o lluvia', ['starry', 'rain'], 'night', 28, 42, '#38BDF8', '#E0F2FE', 0, 'Emite una suave luz azul cristalina que guía a otros bichitos por la noche.'],
  ['bug_lantern_bug', 'Chinche Farolillo Arcoíris', '🏮', 'glow', 'rare', 'Lianas del lago', 'Pétalos o estrellas', ['petals', 'starry'], 'any', 44, 64, '#F472B6', '#FACC15', 0, 'Su largo hocico luminoso parece un pequeño farolillo de festival japonés.'],
  ['bug_diving_beetle', 'Escarabajo Buceador Perla', '🫧', 'glow', 'rare', 'Fondo del estanque', 'Lluvia o tormenta', ['rain', 'storm', 'cloudy'], 'any', 28, 42, '#1D4ED8', '#93C5FD', 0, 'Lleva su propia burbuja de aire plateada bajo las alas para nadar en el lago.'],
  ['bug_firefly_gold', 'Luciérnaga Linterna Oro', '🌟', 'glow', 'epic', 'Nenúfares sagrados', 'Noche estrellada', ['starry'], 'night', 16, 25, '#FBBF24', '#FFFBEB', 1, 'Su brillo dorado cálido ilumina los nenúfares como si flotaran velitas en el agua.'],
  ['bug_tarantula_velvet', 'Tarántula Terciopelo Morado', '🕷️', 'glow', 'epic', 'Raíces nocturnas', 'Noche o tormenta', ['starry', 'storm'], 'night', 65, 92, '#7E22CE', '#F472B6', 1, 'Pese a su tamaño, es timidísima y tiene las patitas suaves como pompón violeta.'],
  ['bug_scorpion_moon', 'Escorpión Luna Cristal', '🦂', 'glow', 'epic', 'Piedras del santuario', 'Noche estrellada', ['starry', 'snow'], 'night', 58, 86, '#38BDF8', '#6366F1', 1, 'Bajo la luz nocturna su exoesqueleto brilla con fluorescencia azul celestial.'],
  ['bug_starlight_fairy', 'Luciérnaga Estrella Fugaz', '🌠', 'glow', 'legendary', 'Centro del estanque', 'Estrellada o tormenta', ['starry', 'storm', 'snow'], 'night', 24, 36, '#FDE047', '#C084FC', 3, 'Leyenda luminosa que solo desciende cuando el cielo brilla con magia real.']
];

const BUG_SELL_PUDDINGS = { common: 220, rare: 550, epic: 1400, legendary: 3800 };

export const BUG_SPECIES_CATALOG = BUG_RAW_50.map(([
  id, name, icon, category, rarity, habitat, weather, weatherTags, timeOfDay, minMm, maxMm, color, accentColor, sellGold, desc
], idx) => ({
  id,
  name,
  icon,
  category,
  rarity,
  habitat,
  weather,
  weatherTags,
  timeOfDay,
  minMm,
  maxMm,
  color,
  accentColor,
  sellGold,
  sellPuddings: Math.round(((BUG_SELL_PUDDINGS[rarity] || 220) * (0.9 + (idx % 5) * 0.05)) / 10) * 10,
  desc
}));

// === CONSTRUCTOR DE MALLA 3D KAWAII PARA LOS 50 INSECTOS ===
export function createBugMesh(THREE, bugInput) {
  const bugDef = typeof bugInput === 'string'
    ? (BUG_SPECIES_CATALOG.find(b => b.id === bugInput) || BUG_SPECIES_CATALOG[0])
    : (bugInput || BUG_SPECIES_CATALOG[0]);

  const g = new THREE.Group();
  const id = bugDef.id || 'bug_monarch';
  const cat = bugDef.category || 'flyer';
  const mainMat = new THREE.MeshStandardMaterial({ color: bugDef.color || '#F97316', roughness: 0.42, metalness: 0.12 });
  const accentMat = new THREE.MeshStandardMaterial({ color: bugDef.accentColor || '#FEF3C7', roughness: 0.45, metalness: 0.18 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#2B1B12', roughness: 0.55 });
  const whiteMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });

  // 1. VOLADORES (MARIPOSAS, ABEJITAS, LIBÉLULAS, POLILLAS)
  if (cat === 'flyer') {
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.34, 8, 12), darkMat);
    body.rotation.x = Math.PI / 2;
    g.add(body);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), id.includes('bee') || id.includes('bumble') ? mainMat : darkMat);
    head.position.set(0, 0.02, 0.22);
    g.add(head);

    [-1, 1].forEach(s => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), whiteMat);
      eye.position.set(s * 0.048, 0.045, 0.275);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.013, 6, 6), darkMat);
      pupil.position.set(s * 0.052, 0.045, 0.292);
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 6), darkMat);
      ant.position.set(s * 0.038, 0.11, 0.26);
      ant.rotation.set(0.35, 0, -s * 0.45);
      g.add(eye, pupil, ant);
    });

    if (id.includes('bee') || id.includes('bumble')) {
      body.material = mainMat;
      [-0.08, 0.04].forEach(zs => {
        const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.018, 8, 16), darkMat);
        stripe.position.set(0, 0, zs);
        g.add(stripe);
      });
    }

    const leftWingPivot = new THREE.Group();
    const rightWingPivot = new THREE.Group();
    const isDragon = id.includes('dragonfly');
    const wingMat = new THREE.MeshStandardMaterial({
      color: bugDef.color || '#F472B6',
      roughness: 0.35,
      emissive: bugDef.rarity === 'legendary' ? (bugDef.accentColor || '#FDE047') : '#000000',
      emissiveIntensity: bugDef.rarity === 'legendary' ? 0.28 : 0,
      transparent: isDragon,
      opacity: isDragon ? 0.78 : 0.96,
      side: THREE.DoubleSide
    });

    [-1, 1].forEach(s => {
      const piv = s < 0 ? leftWingPivot : rightWingPivot;
      if (isDragon) {
        [-0.05, 0.08].forEach((wz, wi) => {
          const w = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.014, 0.08), wingMat);
          w.position.set(s * 0.23, 0.03 + wi * 0.015, wz);
          w.rotation.y = s * (wi === 0 ? -0.15 : 0.12);
          piv.add(w);
        });
      } else {
        const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.12, 0.02, 16), wingMat);
        upper.scale.set(1.15, 1, 0.85);
        upper.position.set(s * 0.22, 0.03, 0.09);
        upper.rotation.z = s * 0.18;
        const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.09, 0.02, 14), accentMat);
        lower.position.set(s * 0.17, 0.015, -0.10);
        lower.rotation.z = s * 0.14;
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), accentMat);
        dot.scale.set(1, 0.3, 1);
        dot.position.set(s * 0.24, 0.045, 0.09);
        piv.add(upper, lower, dot);
      }
      g.add(piv);
    });

    g.userData.leftWingPivot = leftWingPivot;
    g.userData.rightWingPivot = rightWingPivot;
    return g;
  }

  // 2. ESCARABAJOS
  if (cat === 'beetle') {
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 14), mainMat);
    shell.scale.set(0.86, 0.62, 1.24);
    shell.position.set(0, 0.10, -0.02);
    g.add(shell);

    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.04, 0.52), darkMat);
    seam.position.set(0, 0.24, -0.05);
    g.add(seam);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), darkMat);
    head.scale.set(1.1, 0.72, 0.9);
    head.position.set(0, 0.08, 0.25);
    g.add(head);

    if (id.includes('ladybug')) {
      [[-0.09, 0.22, 0.04], [0.09, 0.22, 0.04], [-0.11, 0.18, -0.12], [0.11, 0.18, -0.12]].forEach(([dx, dy, dz]) => {
        const sp = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), accentMat);
        sp.position.set(dx, dy, dz);
        g.add(sp);
      });
    } else {
      [-0.08, 0.08].forEach(sx => {
        const sheen = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), accentMat);
        sheen.scale.set(0.9, 0.45, 1.6);
        sheen.position.set(sx, 0.23, -0.02);
        g.add(sheen);
      });
    }

    // Cuernos o pinzas características
    if (id.includes('stag') || id.includes('scarab')) {
      [-1, 1].forEach(s => {
        const pincer = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 8, 12, Math.PI * 0.9), accentMat);
        pincer.rotation.x = Math.PI / 2;
        pincer.rotation.z = s < 0 ? 0.2 : Math.PI - 0.2;
        pincer.position.set(s * 0.05, 0.09, 0.38);
        g.add(pincer);
      });
    } else if (id.includes('kabuto') || id.includes('hercules') || id.includes('elephant') || id.includes('goliath')) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.26, 8), accentMat);
      horn.position.set(0, 0.18, 0.40);
      horn.rotation.x = 1.05;
      g.add(horn);
    }

    [-1, 1].forEach(s => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), whiteMat);
      eye.position.set(s * 0.075, 0.12, 0.33);
      g.add(eye);
      [-0.12, 0.0, 0.12].forEach(lz => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.012, 0.18, 6), darkMat);
        leg.position.set(s * 0.21, 0.01, lz);
        leg.rotation.z = s * 0.85;
        g.add(leg);
      });
    });
    return g;
  }

  // 3. HIERBA Y SALTO (MANTIS, GRILLOS, HOJAS, SALTAMONTES)
  if (cat === 'hopper') {
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.36, 8, 12), mainMat);
    body.rotation.x = Math.PI / 2 - 0.15;
    body.position.set(0, 0.12, -0.02);
    g.add(body);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.082, 12, 10), mainMat);
    head.position.set(0, 0.18, 0.22);
    g.add(head);

    if (id.includes('leaf') || id.includes('katydid') || id.includes('mantis') || id.includes('cicada')) {
      [-1, 1].forEach(s => {
        const leafW = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), accentMat);
        leafW.scale.set(0.55, 0.18, 1.5);
        leafW.position.set(s * 0.10, 0.18, -0.05);
        leafW.rotation.y = s * -0.22;
        g.add(leafW);
      });
    }

    [-1, 1].forEach(s => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), whiteMat);
      eye.position.set(s * 0.055, 0.21, 0.27);
      const pup = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 6), darkMat);
      pup.position.set(s * 0.058, 0.21, 0.295);
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.22, 6), accentMat);
      ant.position.set(s * 0.04, 0.29, 0.28);
      ant.rotation.set(0.55, 0, -s * 0.35);

      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.20, 6, 8), accentMat);
      thigh.position.set(s * 0.12, 0.16, -0.08);
      thigh.rotation.x = -0.65;
      thigh.rotation.z = s * -0.22;
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.010, 0.22, 6), darkMat);
      shin.position.set(s * 0.14, 0.08, -0.20);
      shin.rotation.x = 0.72;
      g.add(eye, pup, ant, thigh, shin);
    });
    return g;
  }

  // 4. LUZ Y LLUVIA (CARACOLES, ZAPATEROS, LUCIÉRNAGAS, ESCORPIÓN/TARÁNTULA)
  if (id.includes('snail')) {
    const slug = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.30, 8, 10), accentMat);
    slug.rotation.x = Math.PI / 2;
    slug.position.set(0, 0.07, 0.04);
    const shell = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.08, 12, 20), mainMat);
    shell.rotation.y = Math.PI / 2;
    shell.position.set(0, 0.20, -0.04);
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), accentMat);
    center.position.set(0, 0.20, -0.04);
    g.add(slug, shell, center);
    [-1, 1].forEach(s => {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.012, 0.12, 6), accentMat);
      st.position.set(s * 0.04, 0.17, 0.22);
      st.rotation.z = -s * 0.25;
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), darkMat);
      eye.position.set(s * 0.055, 0.23, 0.22);
      g.add(st, eye);
    });
    return g;
  }

  if (id.includes('pond_skater') || id.includes('tarantula') || id.includes('scorpion')) {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), mainMat);
    body.scale.set(0.85, 0.65, 1.35);
    body.position.y = 0.08;
    g.add(body);
    [-1, 1].forEach(s => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), whiteMat);
      eye.position.set(s * 0.04, 0.12, 0.13);
      g.add(eye);
      [-0.10, -0.02, 0.06, 0.12].forEach((lz, i) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.008, 0.28, 6), accentMat);
        leg.position.set(s * 0.18, 0.04, lz * 1.4);
        leg.rotation.z = s * 1.15;
        leg.rotation.y = (i - 1.5) * s * 0.25;
        g.add(leg);
      });
    });
    if (id.includes('scorpion')) {
      for (let i = 0; i < 4; i++) {
        const seg = new THREE.Mesh(new THREE.SphereGeometry(0.045 - i * 0.005, 8, 8), accentMat);
        seg.position.set(0, 0.14 + i * 0.065, -0.15 - (i < 2 ? i * 0.04 : -0.05));
        g.add(seg);
      }
    }
    return g;
  }

  // Luciérnagas y farolillos brillantes
  const lanternMat = new THREE.MeshStandardMaterial({
    color: bugDef.color || '#FDE047',
    emissive: bugDef.color || '#FDE047',
    emissiveIntensity: 0.95,
    roughness: 0.25
  });
  const thorax = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), darkMat);
  thorax.position.set(0, 0.08, 0.12);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), lanternMat);
  bulb.scale.set(0.95, 0.85, 1.35);
  bulb.position.set(0, 0.06, -0.09);
  const lWing = new THREE.Group();
  const rWing = new THREE.Group();
  const glowWingMat = new THREE.MeshBasicMaterial({ color: bugDef.accentColor || '#FEF08A', transparent: true, opacity: 0.65, side: THREE.DoubleSide });
  [-1, 1].forEach(s => {
    const piv = s < 0 ? lWing : rWing;
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.012, 0.11), glowWingMat);
    w.position.set(s * 0.14, 0.13, 0.02);
    w.rotation.z = s * 0.18;
    piv.add(w);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), whiteMat);
    eye.position.set(s * 0.048, 0.11, 0.19);
    g.add(piv, eye);
  });
  g.add(thorax, bulb);
  g.userData.leftWingPivot = lWing;
  g.userData.rightWingPivot = rWing;
  return g;
}

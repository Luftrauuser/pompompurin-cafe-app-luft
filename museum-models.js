// =========================================================================
// MUSEO & ACUARIO 3D DE SMORS CAFE (Reliquias 3D, Hitos y Modelos)
// =========================================================================

export const MUSEUM_RELICS_CATALOG = [
  {
    id: 'relic_ammonite',
    name: 'Ammonite Dorado',
    icon: '🐚',
    rarity: 'common',
    desc: 'Fósil marino en espiral de hace millones de años con brillo caramelo.',
    color: '#F59E0B'
  },
  {
    id: 'relic_pudding_egg',
    name: 'Huevo de Pudin Fósil',
    icon: '🥚',
    rarity: 'common',
    desc: 'Misterioso huevo petrificado con marcas de caramelo antiguo.',
    color: '#FDE68A'
  },
  {
    id: 'relic_amber_star',
    name: 'Estrella de Ámbar',
    icon: '⭐',
    rarity: 'rare',
    desc: 'Estrella cristalizada dentro de ámbar dorado traslúcido.',
    color: '#FB923C'
  },
  {
    id: 'relic_imperial_teapot',
    name: 'Tetera Imperial SMORS',
    icon: '🫖',
    rarity: 'rare',
    desc: 'Antigua tetera de porcelana azul y oro usada en las primeras meriendas reales.',
    color: '#38BDF8'
  },
  {
    id: 'relic_ancient_crown',
    name: 'Corona Antigua SMORS',
    icon: '👑',
    rarity: 'epic',
    desc: 'Reliquia real hallada bajo la arena con gemas rubí y zafiro.',
    color: '#FACC15'
  },
  {
    id: 'relic_caramel_dragon',
    name: 'Fósil Dragón Caramelo',
    icon: '🐉',
    rarity: 'legendary',
    desc: 'Pieza maestra del Museo: busto cristalizado de un pequeño dragón legendario.',
    color: '#A855F7'
  }
];

export const MUSEUM_MILESTONES = [
  { id: 'ms_25', pct: 25, label: '25% Colección', icon: '🥉', gold: 8, diamonds: 0, tickets: 2, desc: '¡Primera galería inaugurada! +8 🌟 y +2 🎟️ Fichas Gacha.' },
  { id: 'ms_50', pct: 50, label: '50% Colección', icon: '🥈', gold: 15, diamonds: 2, tickets: 4, desc: '¡Museo en auge! +15 🌟, +2 💎 y +4 🎟️ Fichas Gacha.' },
  { id: 'ms_75', pct: 75, label: '75% Colección', icon: '🥇', gold: 25, diamonds: 4, tickets: 6, desc: '¡Curador Experto! +25 🌟, +4 💎 y +6 🎟️ Fichas Gacha.' },
  { id: 'ms_100', pct: 100, label: '100% Colección', icon: '🏆', gold: 50, diamonds: 10, tickets: 12, desc: '¡Museo Completo! +50 🌟, +10 💎 y +12 🎟️ Fichas Gacha.' }
];

export function createMuseumRelicMesh(THREE, relicId) {
  const g = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.28, metalness: 0.55 });
  const stoneMat = new THREE.MeshToonMaterial({ color: 0xe7d8c3 });
  const amberMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.15, metalness: 0.15, transparent: true, opacity: 0.86, emissive: 0xd97706, emissiveIntensity: 0.25 });
  const bluePorcMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.22, metalness: 0.2 });
  const purpleMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.25, metalness: 0.35, emissive: 0x7e22ce, emissiveIntensity: 0.25 });
  const rubyMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.18, metalness: 0.35, emissive: 0xe11d48, emissiveIntensity: 0.25 });

  // Base de exposición elegante
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.08, 18), new THREE.MeshToonMaterial({ color: 0x6b3e26 }));
  plinth.position.y = 0.04;
  g.add(plinth);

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
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), goldMat);
    knob.position.y = 0.50;
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.045, 0.22, 10), bluePorcMat);
    spout.position.set(0.22, 0.30, 0);
    spout.rotation.z = -0.75;
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 8, 18, Math.PI * 1.25), goldMat);
    handle.position.set(-0.20, 0.28, 0);
    handle.rotation.z = Math.PI * 0.4;
    g.add(body, lid, knob, spout, handle);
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
      horn.rotation.x = s * 0.25;
      const wing = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.30, 6), goldMat);
      wing.position.set(-0.16, 0.28, s * 0.18);
      wing.rotation.z = 0.85;
      wing.rotation.x = s * 0.65;
      g.add(horn, wing);
    });
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), rubyMat);
    gem.position.set(0.16, 0.44, 0);
    g.add(neck, head, gem);
  }

  return g;
}

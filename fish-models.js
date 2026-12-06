// =========================================================================
// MODELOS 3D KAWAII DE LOS 16 PECES DE PLAYA CARAMELO (SMORS CAFE)
// Reutilizable para iconos 3D de la Enciclopedia y para el futuro Acuario/Museo 3D
// =========================================================================

function addKawaiiEyes(THREE, parent, xOff, yOff, zOff, r = 0.055) {
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x24140d });
  const shineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const blushMat = new THREE.MeshBasicMaterial({ color: 0xff9bb5 });
  [-1, 1].forEach(side => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), eyeMat);
    eye.position.set(xOff, yOff, side * zOff);
    const sh = new THREE.Mesh(new THREE.SphereGeometry(r * 0.36, 8, 8), shineMat);
    sh.position.set(xOff + r * 0.55, yOff + r * 0.35, side * (zOff + r * 0.65));
    const bl = new THREE.Mesh(new THREE.SphereGeometry(r * 0.65, 8, 8), blushMat);
    bl.scale.set(0.6, 0.45, 0.35);
    bl.position.set(xOff - r * 0.5, yOff - r * 0.7, side * (zOff + r * 0.35));
    parent.add(eye, sh, bl);
  });
}

export function createFishMesh(THREE, fishDef) {
  const id = typeof fishDef === 'string' ? fishDef : (fishDef?.id || 'fish_clown');
  const baseHex = (typeof fishDef === 'object' && fishDef?.color) ? fishDef.color : '#FB923C';
  const g = new THREE.Group();

  const mainMat = new THREE.MeshToonMaterial({ color: baseHex });
  const whiteMat = new THREE.MeshToonMaterial({ color: 0xffffff });
  const creamMat = new THREE.MeshToonMaterial({ color: 0xfff3d4 });
  const goldMat = new THREE.MeshToonMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.18 });
  const pinkMat = new THREE.MeshToonMaterial({ color: 0xff85b3 });

  if (id === 'fish_starfish') {
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), mainMat);
    core.scale.set(1, 0.55, 1);
    g.add(core);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const arm = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.52, 12), mainMat);
      arm.position.set(Math.cos(a) * 0.28, 0, Math.sin(a) * 0.28);
      arm.rotation.z = -Math.PI / 2;
      arm.rotation.y = -a;
      g.add(arm);
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), creamMat);
      dot.position.set(Math.cos(a) * 0.22, 0.08, Math.sin(a) * 0.22);
      g.add(dot);
    }
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x24140d });
    [-0.08, 0.08].forEach(ex => {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8), eyeMat);
      e.position.set(ex, 0.13, 0.05);
      g.add(e);
    });
    g.rotation.x = 0.72;
    return g;
  }

  if (id === 'fish_crab') {
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 14), mainMat);
    shell.scale.set(1.22, 0.65, 0.92);
    g.add(shell);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), creamMat);
    belly.scale.set(1.05, 0.48, 0.86);
    belly.position.y = -0.09;
    g.add(belly);
    [-1, 1].forEach(s => {
      // Pinzas levantadas
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.24, 10), mainMat);
      arm.position.set(s * 0.34, 0.08, 0.18);
      arm.rotation.z = -s * 0.6;
      const claw = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 12), mainMat);
      claw.scale.set(1.15, 0.85, 0.9);
      claw.position.set(s * 0.44, 0.21, 0.23);
      g.add(arm, claw);
      // 3 patitas por lado
      [-0.1, 0.02, 0.14].forEach((lz, li) => {
        const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.18, 6, 8), mainMat);
        leg.position.set(s * 0.36, -0.1, lz - 0.04);
        leg.rotation.z = s * (0.95 + li * 0.1);
        g.add(leg);
      });
      // Ojitos en tallo
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.14, 8), mainMat);
      stalk.position.set(s * 0.12, 0.24, 0.14);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), new THREE.MeshBasicMaterial({ color: 0x24140d }));
      eye.position.set(s * 0.12, 0.32, 0.16);
      const sh = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), whiteMat);
      sh.position.set(s * 0.135, 0.34, 0.205);
      g.add(stalk, eye, sh);
    });
    return g;
  }

  if (id === 'fish_jelly') {
    const domeMat = new THREE.MeshToonMaterial({ color: baseHex, transparent: true, opacity: 0.88, emissive: 0xa855f7, emissiveIntensity: 0.22 });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), domeMat);
    dome.position.y = 0.16;
    g.add(dome);
    const frill = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.045, 10, 24), pinkMat);
    frill.rotation.x = Math.PI / 2;
    frill.position.y = 0.08;
    g.add(frill);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const tent = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.36 + (i % 2) * 0.1, 6, 8), i % 2 === 0 ? pinkMat : whiteMat);
      tent.position.set(Math.cos(a) * 0.15, -0.18, Math.sin(a) * 0.15);
      tent.rotation.z = Math.sin(a) * 0.18;
      g.add(tent);
    }
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x24140d });
    [-0.1, 0.1].forEach(ex => {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), eyeMat);
      e.position.set(ex, 0.23, 0.30);
      g.add(e);
    });
    return g;
  }

  if (id === 'fish_puffer') {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.36, 20, 18), mainMat);
    g.add(body);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.30, 16, 14), creamMat);
    belly.position.set(0.05, -0.11, 0);
    g.add(belly);
    // Púas suavecitas alrededor
    for (let i = 0; i < 12; i++) {
      const phi = Math.acos(1 - 2 * ((i + 0.5) / 12));
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.13, 8), goldMat);
      const dir = new THREE.Vector3(Math.sin(phi) * Math.cos(theta), Math.cos(phi), Math.sin(phi) * Math.sin(theta));
      spike.position.copy(dir).multiplyScalar(0.38);
      spike.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      g.add(spike);
    }
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.24, 10), goldMat);
    tail.rotation.z = -Math.PI / 2;
    tail.position.set(-0.42, 0, 0);
    g.add(tail);
    addKawaiiEyes(THREE, g, 0.22, 0.08, 0.22, 0.058);
    return g;
  }

  if (id === 'fish_seahorse') {
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 14), mainMat);
    head.position.set(0.06, 0.34, 0);
    const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.06, 0.2, 10), mainMat);
    snout.rotation.z = -Math.PI / 2;
    snout.position.set(0.24, 0.32, 0);
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 14), mainMat);
    torso.scale.set(0.95, 1.38, 0.82);
    torso.position.set(0, 0.04, 0);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), creamMat);
    belly.scale.set(0.8, 1.25, 0.72);
    belly.position.set(0.08, 0.03, 0);
    const curl = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.055, 10, 18, Math.PI * 1.45), mainMat);
    curl.position.set(0.04, -0.28, 0);
    curl.rotation.z = 0.6;
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.18, 8), goldMat);
    fin.rotation.z = Math.PI / 2;
    fin.position.set(-0.2, 0.06, 0);
    g.add(head, snout, torso, belly, curl, fin);
    addKawaiiEyes(THREE, g, 0.13, 0.37, 0.13, 0.042);
    return g;
  }

  if (id === 'fish_turtle') {
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.36, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.58), mainMat);
    shell.scale.set(1.18, 0.85, 0.96);
    shell.position.y = -0.02;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.055, 10, 24), creamMat);
    rim.rotation.x = Math.PI / 2;
    rim.scale.set(1.16, 0.94, 1);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), new THREE.MeshToonMaterial({ color: 0x6ee7b7 }));
    head.position.set(0.46, 0.04, 0);
    g.add(shell, rim, head);
    [-1, 1].forEach(s => {
      const fFin = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), new THREE.MeshToonMaterial({ color: 0x6ee7b7 }));
      fFin.scale.set(1.3, 0.32, 0.7);
      fFin.position.set(0.18, -0.06, s * 0.38);
      fFin.rotation.y = s * 0.45;
      const bFin = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshToonMaterial({ color: 0x6ee7b7 }));
      bFin.scale.set(1.1, 0.3, 0.65);
      bFin.position.set(-0.28, -0.07, s * 0.28);
      g.add(fFin, bFin);
    });
    addKawaiiEyes(THREE, g, 0.54, 0.08, 0.10, 0.038);
    return g;
  }

  if (id === 'fish_ray') {
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.16, 4), mainMat);
    body.rotation.y = Math.PI / 4;
    body.scale.set(1.1, 1, 1.35);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), whiteMat);
    belly.scale.set(1.3, 0.42, 1.2);
    belly.position.y = -0.02;
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.042, 0.62, 8), mainMat);
    tail.rotation.z = Math.PI / 2;
    tail.position.set(-0.55, -0.01, 0);
    const glow = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), goldMat);
    glow.position.set(-0.85, -0.01, 0);
    g.add(body, belly, tail, glow);
    addKawaiiEyes(THREE, g, 0.24, 0.06, 0.14, 0.042);
    return g;
  }

  if (id === 'fish_octopus') {
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.30, 18, 16), mainMat);
    head.position.y = 0.16;
    g.add(head);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const t = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.24, 6, 8), mainMat);
      t.position.set(Math.cos(a) * 0.22, -0.14, Math.sin(a) * 0.22);
      t.rotation.z = -Math.cos(a) * 0.55;
      t.rotation.x = Math.sin(a) * 0.55;
      g.add(t);
    }
    // Gorrito barista kawaii
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.1, 14), creamMat);
    cap.position.y = 0.46;
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), whiteMat);
    puff.scale.set(1, 0.72, 1);
    puff.position.y = 0.55;
    g.add(cap, puff);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x24140d });
    [-0.11, 0.11].forEach(ex => {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), eyeMat);
      e.position.set(ex, 0.18, 0.27);
      g.add(e);
    });
    return g;
  }

  // === 14 NUEVAS ESPECIES (TOTAL 30 PECES 3D) ===
  if (id === 'fish_clam') {
    const bot = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 12, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), mainMat);
    bot.scale.set(1.15, 0.72, 1.0);
    const top = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), mainMat);
    top.scale.set(1.15, 0.72, 1.0);
    top.position.set(-0.06, 0.14, 0);
    top.rotation.z = 0.55;
    const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 14), new THREE.MeshStandardMaterial({ color: 0xfff8f0, roughness: 0.12, metalness: 0.25, emissive: 0xfde68a, emissiveIntensity: 0.2 }));
    pearl.position.set(0.06, 0.04, 0);
    g.add(bot, top, pearl);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x24140d });
    [-0.05, 0.05].forEach(ez => {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), eyeMat);
      e.position.set(0.19, 0.06, ez);
      g.add(e);
    });
    return g;
  }

  if (id === 'fish_shrimp') {
    for (let i = 0; i < 5; i++) {
      const a = -0.5 + i * 0.42;
      const seg = new THREE.Mesh(new THREE.SphereGeometry(0.14 - i * 0.015, 14, 10), i % 2 === 0 ? mainMat : creamMat);
      seg.position.set(Math.cos(a) * 0.22 - 0.04, Math.sin(a) * 0.18, 0);
      g.add(seg);
    }
    const tailFan = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.22, 8), pinkMat);
    tailFan.position.set(-0.28, 0.14, 0);
    tailFan.rotation.z = 0.85;
    g.add(tailFan);
    [-1, 1].forEach(s => {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.42, 6), whiteMat);
      w.position.set(0.32, -0.02, s * 0.08);
      w.rotation.z = -1.1;
      w.rotation.y = s * 0.25;
      g.add(w);
    });
    addKawaiiEyes(THREE, g, 0.24, -0.04, 0.11, 0.042);
    return g;
  }

  if (id === 'fish_hermit') {
    const shell = new THREE.Mesh(new THREE.ConeGeometry(0.30, 0.56, 16), new THREE.MeshToonMaterial({ color: 0xd97706 }));
    shell.rotation.z = 1.15;
    shell.position.set(-0.14, 0.10, 0);
    const band1 = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 8, 18), creamMat);
    band1.rotation.y = Math.PI / 2;
    band1.rotation.x = 0.4;
    band1.position.set(-0.04, 0.04, 0);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), mainMat);
    head.position.set(0.24, -0.04, 0);
    g.add(shell, band1, head);
    [-1, 1].forEach(s => {
      const claw = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), mainMat);
      claw.position.set(0.38, -0.10, s * 0.16);
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.16, 6, 8), mainMat);
      leg.position.set(0.22, -0.18, s * 0.18);
      leg.rotation.z = 0.5;
      g.add(claw, leg);
    });
    addKawaiiEyes(THREE, g, 0.34, 0.04, 0.10, 0.042);
    return g;
  }

  if (id === 'fish_axolotl') {
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.44, 10, 14), mainMat);
    body.rotation.z = Math.PI / 2;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 14), mainMat);
    head.scale.set(1.05, 0.88, 1.12);
    head.position.set(0.26, 0.02, 0);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.46, 10), pinkMat);
    tail.rotation.z = Math.PI / 2;
    tail.scale.set(1, 1, 0.35);
    tail.position.set(-0.46, 0.02, 0);
    g.add(body, head, tail);
    [-1, 1].forEach(s => {
      for (let gi = -1; gi <= 1; gi++) {
        const gill = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.15, 6, 8), new THREE.MeshToonMaterial({ color: 0xec4899 }));
        gill.position.set(0.18, 0.04 + gi * 0.08, s * 0.25);
        gill.rotation.x = s * (0.9 + gi * 0.22);
        g.add(gill);
      }
      const legF = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.12, 6, 8), mainMat);
      legF.position.set(0.10, -0.15, s * 0.14);
      const legB = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.12, 6, 8), mainMat);
      legB.position.set(-0.18, -0.15, s * 0.14);
      g.add(legF, legB);
    });
    addKawaiiEyes(THREE, g, 0.38, 0.05, 0.13, 0.044);
    return g;
  }

  if (id === 'fish_squid') {
    const mantle = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.56, 16), mainMat);
    mantle.rotation.z = -Math.PI / 2;
    mantle.position.set(0.14, 0.02, 0);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.20, 14, 12), creamMat);
    head.position.set(-0.12, 0.02, 0);
    g.add(mantle, head);
    [-1, 1].forEach(s => {
      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.22, 8), pinkMat);
      fin.position.set(0.32, 0.02, s * 0.16);
      fin.rotation.x = s * Math.PI / 2;
      g.add(fin);
    });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const t = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.30, 6, 8), i % 2 === 0 ? mainMat : pinkMat);
      t.rotation.z = Math.PI / 2;
      t.position.set(-0.36, 0.02 + Math.cos(a) * 0.10, Math.sin(a) * 0.10);
      g.add(t);
    }
    addKawaiiEyes(THREE, g, -0.12, 0.06, 0.17, 0.048);
    return g;
  }

  if (id === 'fish_lobster') {
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.48, 10, 14), mainMat);
    body.rotation.z = Math.PI / 2;
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.24, 10), mainMat);
    tail.rotation.z = -Math.PI / 2;
    tail.scale.set(1, 1, 0.42);
    tail.position.set(-0.44, 0, 0);
    g.add(body, tail);
    [-1, 1].forEach(s => {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.26, 8), mainMat);
      arm.rotation.z = -Math.PI / 2;
      arm.position.set(0.34, 0.02, s * 0.18);
      const claw = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), mainMat);
      claw.scale.set(1.35, 0.78, 0.85);
      claw.position.set(0.52, 0.04, s * 0.22);
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.44, 6), goldMat);
      ant.rotation.z = -1.2;
      ant.position.set(0.46, 0.14, s * 0.08);
      g.add(arm, claw, ant);
    });
    addKawaiiEyes(THREE, g, 0.26, 0.11, 0.10, 0.042);
    return g;
  }

  if (id === 'fish_sunfish') {
    const disc = new THREE.Mesh(new THREE.SphereGeometry(0.40, 20, 16), mainMat);
    disc.scale.set(0.95, 1.18, 0.34);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), creamMat);
    belly.scale.set(0.85, 0.88, 0.36);
    belly.position.set(0.04, -0.06, 0);
    const topFin = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.42, 10), mainMat);
    topFin.position.set(-0.14, 0.56, 0);
    topFin.rotation.z = 0.25;
    const botFin = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.42, 10), mainMat);
    botFin.position.set(-0.14, -0.56, 0);
    botFin.rotation.z = Math.PI - 0.25;
    g.add(disc, belly, topFin, botFin);
    addKawaiiEyes(THREE, g, 0.22, 0.10, 0.14, 0.052);
    return g;
  }

  if (id === 'fish_leviathan') {
    const cosmicMat = new THREE.MeshStandardMaterial({ color: baseHex, roughness: 0.22, metalness: 0.35, emissive: 0x4f46e5, emissiveIntensity: 0.32 });
    for (let i = 0; i < 6; i++) {
      const seg = new THREE.Mesh(new THREE.SphereGeometry(0.20 - i * 0.022, 14, 12), i === 0 ? cosmicMat : mainMat);
      seg.position.set(0.32 - i * 0.16, Math.sin(i * 0.9) * 0.12, 0);
      g.add(seg);
    }
    const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), goldMat);
    crest.position.set(0.34, 0.24, 0);
    const tailStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), goldMat);
    tailStar.position.set(-0.62, -0.08, 0);
    g.add(crest, tailStar);
    [-1, 1].forEach(s => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.24, 8), goldMat);
      horn.position.set(0.26, 0.22, s * 0.11);
      horn.rotation.z = 0.45;
      const whisk = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.36, 6), goldMat);
      whisk.position.set(0.48, -0.02, s * 0.14);
      whisk.rotation.z = -1.1;
      g.add(horn, whisk);
    });
    addKawaiiEyes(THREE, g, 0.40, 0.06, 0.15, 0.048);
    return g;
  }

  // Peces hidrodinámicos y cetáceos (boquerón, pez payaso, koi, narval, linterna, pudin dorado, delfín, ballena, sardina, gobio, cirujano, mariposa, ángel, pez espada)
  const isWhale = id === 'fish_whale_cloud' || id === 'fish_narwhal';
  const isDolphin = id === 'fish_dolphin_star';
  const isPudding = id === 'fish_pudding_gold';
  const isTall = id === 'fish_angel' || id === 'fish_butterfly' || id === 'fish_tang';
  const isSleek = id === 'fish_sardine' || id === 'fish_swordfish';
  const sx = isWhale ? 1.48 : (isDolphin ? 1.55 : (isSleek ? 1.65 : (isTall ? 1.08 : (isPudding ? 1.25 : 1.38))));
  const sy = isWhale ? 0.98 : (isDolphin ? 0.72 : (isTall ? 1.18 : (isSleek ? 0.62 : (isPudding ? 1.05 : 0.84))));
  const sz = isWhale ? 0.92 : (isTall ? 0.42 : (isPudding ? 0.92 : 0.62));

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 16), mainMat);
  body.scale.set(sx, sy, sz);
  g.add(body);

  // Barriguita crema/blanca
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), isWhale ? whiteMat : creamMat);
  belly.scale.set(sx * 0.9, sy * 0.62, sz * 0.88);
  belly.position.set(0.04, -0.10, 0);
  g.add(belly);

  // Cola
  const tailMat = (isPudding || id === 'fish_tang') ? goldMat : mainMat;
  const tailGeo = new THREE.ConeGeometry(isWhale ? 0.24 : 0.20, 0.34, 12);
  const tail = new THREE.Mesh(tailGeo, tailMat);
  tail.rotation.z = -Math.PI / 2;
  tail.scale.set(1, 1, isWhale || isDolphin ? 1.4 : 0.45);
  tail.position.set(-0.34 * sx - 0.10, 0, 0);
  g.add(tail);

  // Aleta dorsal y laterales
  const dorsal = new THREE.Mesh(new THREE.ConeGeometry(id === 'fish_swordfish' ? 0.16 : 0.11, id === 'fish_angel' ? 0.48 : (id === 'fish_swordfish' ? 0.38 : 0.24), 10), isPudding ? new THREE.MeshToonMaterial({ color: 0x8b4513 }) : mainMat);
  dorsal.position.set(-0.04, 0.30 * sy + (id === 'fish_angel' ? 0.16 : 0.06), 0);
  dorsal.rotation.z = 0.35;
  g.add(dorsal);

  [-1, 1].forEach(s => {
    const fin = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), tailMat);
    fin.scale.set(1.2, 0.35, 0.85);
    fin.position.set(0.06, -0.06, s * (0.31 * sz + 0.04));
    fin.rotation.y = s * 0.5;
    g.add(fin);
  });

  // Detalles distintivos por especie
  if (id === 'fish_clown' || id === 'fish_butterfly') {
    [-0.12, 0.14].forEach(bx => {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.042, 10, 22), id === 'fish_butterfly' ? goldMat : whiteMat);
      band.rotation.y = Math.PI / 2;
      band.scale.set(sz / sy, 1, 1);
      band.position.x = bx;
      g.add(band);
    });
  } else if (id === 'fish_angel') {
    const botFin = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.44, 10), whiteMat);
    botFin.position.set(-0.08, -0.30 * sy - 0.14, 0);
    botFin.rotation.z = Math.PI - 0.35;
    g.add(botFin);
  } else if (id === 'fish_swordfish') {
    const sword = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.58, 10), new THREE.MeshToonMaterial({ color: 0xe0f2fe }));
    sword.rotation.z = -Math.PI / 2;
    sword.position.set(0.34 * sx + 0.25, 0.02, 0);
    g.add(sword);
  } else if (id === 'fish_sardine') {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.055, sz * 0.72), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.7, roughness: 0.2 }));
    stripe.position.set(0, 0.04, 0);
    g.add(stripe);
  } else if (id === 'fish_goby') {
    const fin2 = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 8), goldMat);
    fin2.position.set(0.14, 0.28, 0);
    g.add(fin2);
  } else if (id === 'fish_koi') {
    const redMat = new THREE.MeshToonMaterial({ color: 0xef4444 });
    [[-0.08, 0.16, 0.12], [0.16, 0.14, -0.10], [0.02, 0.22, 0]].forEach(([x, y, z]) => {
      const spot = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), redMat);
      spot.position.set(x, y, z);
      g.add(spot);
    });
  } else if (id === 'fish_narwhal') {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.56, 12), goldMat);
    horn.rotation.z = -Math.PI / 2;
    horn.position.set(0.34 * sx + 0.24, 0.06, 0);
    g.add(horn);
  } else if (id === 'fish_lantern') {
    const stalk = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.018, 8, 16, Math.PI * 0.85), goldMat);
    stalk.position.set(0.24, 0.26, 0);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    bulb.position.set(0.44, 0.26, 0);
    g.add(stalk, bulb);
  } else if (id === 'fish_pudding_gold') {
    // Cobertura de caramelo sobre el lomo + corona dorada
    const caramel = new THREE.Mesh(new THREE.SphereGeometry(0.345, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.42), new THREE.MeshToonMaterial({ color: 0x8b4513 }));
    caramel.scale.set(sx, sy, sz);
    caramel.position.y = 0.02;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.1, 6), goldMat);
    crown.position.set(0.1, 0.34 * sy + 0.06, 0);
    g.add(caramel, crown);
  } else if (id === 'fish_dolphin_star') {
    const beak = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.16, 6, 10), mainMat);
    beak.rotation.z = -Math.PI / 2;
    beak.position.set(0.34 * sx + 0.08, -0.02, 0);
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), goldMat);
    star.position.set(0.12, 0.28, 0);
    g.add(beak, star);
  } else if (id === 'fish_whale_cloud') {
    // Chorrito de agua brillante arriba
    [-0.08, 0.08].forEach(dx => {
      const drop = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), new THREE.MeshToonMaterial({ color: 0x7dd3fc, emissive: 0x38bdf8, emissiveIntensity: 0.3 }));
      drop.position.set(0.12 + dx, 0.46, 0);
      g.add(drop);
    });
  }

  addKawaiiEyes(THREE, g, 0.24 * sx, 0.06, 0.26 * sz, 0.052);
  return g;
}

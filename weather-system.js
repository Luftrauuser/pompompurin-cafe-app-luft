// =========================================================================
// CLIMA DINÁMICO EN TIEMPO REAL (OPEN-METEO) + EFECTOS 3D (SMORS CAFE)
// =========================================================================

export const WEATHER_TYPES = {
  sunny: {
    id: 'sunny',
    name: 'Soleado',
    icon: '☀️',
    desc: 'Cielo despejado y luminoso. Ideal para mariposas, peces dorados y arcoíris tras la lluvia.',
    bonusHint: '🦋 +Prob. Voladores & Peces de sol',
    skyDay: '#FFF4DA',
    skyNight: '#27203B',
    lightMult: 1.05
  },
  cloudy: {
    id: 'cloudy',
    name: 'Nublado',
    icon: '☁️',
    desc: 'Brisa fresca y luz suave. Salen libélulas, mantis e insectos de sombra.',
    bonusHint: '🦗 +Prob. Insectos de hierba y sombra',
    skyDay: '#DCE6F2',
    skyNight: '#23283D',
    lightMult: 0.90
  },
  petals: {
    id: 'petals',
    name: 'Brisa Sakura',
    icon: '🌸',
    desc: 'Viento primaveral con pétalos rosados cayendo suavemente del cielo.',
    bonusHint: '🌸 +Prob. Especies Sakura y mariposas raras',
    skyDay: '#FFF0F6',
    skyNight: '#2B1F3A',
    lightMult: 1.02
  },
  rain: {
    id: 'rain',
    name: 'Lluvia',
    icon: '🌧️',
    desc: 'Lluvia real refrescante: ¡riega gratis tus macetas del Huerto!',
    bonusHint: '💧 Huerto regado gratis + 🐌 Caracoles y agua',
    skyDay: '#B7CCE0',
    skyNight: '#17233B',
    lightMult: 0.78
  },
  storm: {
    id: 'storm',
    name: 'Tormenta',
    icon: '⛈️',
    desc: 'Relámpagos ocasionales y lluvia intensa. ¡Atrae escarabajos épicos!',
    bonusHint: '⚡ +Prob. Escarabajos raros y Hércules',
    skyDay: '#8FA2BA',
    skyNight: '#12192B',
    lightMult: 0.68
  },
  snow: {
    id: 'snow',
    name: 'Nieve',
    icon: '❄️',
    desc: 'Copos suaves cubriendo el paisaje exterior de blanco invernal.',
    bonusHint: '❄️ +Prob. Insectos invernales y luz fría',
    skyDay: '#EAF4FF',
    skyNight: '#222F4A',
    lightMult: 0.98
  },
  starry: {
    id: 'starry',
    name: 'Noche Estrellada',
    icon: '🌠',
    desc: 'Cielo nocturno cristalino con estrellas fugaces: ¡tócalas en el cielo para pedir deseos (máx. 3/día)!',
    bonusHint: '🌠 Toca estrellas fugaces en el cielo (+1 🌟, máx. 3/día) & Luciérnagas',
    skyDay: '#FFF4DA',
    skyNight: '#1D1836',
    lightMult: 1.0
  }
};

export function mapWmoToWeather(wmoCode, isDay, windKmh = 0, month = new Date().getMonth()) {
  const code = Number(wmoCode) || 0;
  if (code === 95 || code === 96 || code === 99) return 'storm';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  if (code === 1 || code === 2 || code === 3 || code === 45 || code === 48) {
    if (isDay && month >= 2 && month <= 4 && windKmh >= 8) return 'petals';
    return 'cloudy';
  }
  return isDay ? 'sunny' : 'starry';
}

export async function fetchRealWorldWeather(lat, lon) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 6000);
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&current=weather_code,temperature_2m,wind_speed_10m,is_day&timezone=auto`;
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const cur = data && data.current;
    if (!cur) throw new Error('Sin datos current');
    const wmoCode = Number(cur.weather_code) || 0;
    const isDay = cur.is_day === 1 || cur.is_day === true;
    const windKmh = Number(cur.wind_speed_10m) || 0;
    const tempC = typeof cur.temperature_2m === 'number' ? Math.round(cur.temperature_2m) : null;
    const weatherId = mapWmoToWeather(wmoCode, isDay, windKmh);
    return { weatherId, tempC, windKmh, wmoCode, isDay, fetchedAt: Date.now() };
  } finally {
    clearTimeout(timer);
  }
}

export async function searchCityOpenMeteo(query) {
  const q = String(query || '').trim();
  if (!q) return [];
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 6000);
  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=5&language=es&format=json`;
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) return [];
    const data = await res.json();
    const arr = Array.isArray(data?.results) ? data.results : [];
    return arr.map(r => ({
      name: r.name,
      country: r.country || '',
      admin1: r.admin1 || '',
      lat: Number(r.latitude),
      lon: Number(r.longitude)
    }));
  } catch (err) {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

export async function detectApproxLocation() {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 4000);
  try {
    const res = await fetch('https://get.geojs.io/v1/ip/geo.json', { signal: ctrl.signal });
    if (!res.ok) return null;
    const data = await res.json();
    const lat = Number(data?.latitude);
    const lon = Number(data?.longitude);
    if (!isFinite(lat) || !isFinite(lon)) return null;
    return {
      city: data.city || data.country || 'Tu zona',
      lat,
      lon
    };
  } catch (err) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export function getFallbackDynamicWeather(isNight = false) {
  const slot = Math.floor(Date.now() / 10800000);
  const seq = isNight
    ? ['starry', 'cloudy', 'rain', 'starry']
    : ['sunny', 'cloudy', 'petals', 'rain', 'sunny', 'storm'];
  return seq[slot % seq.length];
}

// === CONTROLADOR DE EFECTOS CLIMÁTICOS 3D ===
export function createWeather3DController(THREE, scene) {
  const weatherGroup = new THREE.Group();
  scene.add(weatherGroup);

  // 1. Lluvia (180 gotas)
  const rainGroup = new THREE.Group();
  const dropGeo = new THREE.BoxGeometry(0.018, 0.34, 0.018);
  const dropMat = new THREE.MeshBasicMaterial({ color: 0xBAE6FD, transparent: true, opacity: 0.65 });
  const rainDrops = [];
  for (let i = 0; i < 180; i++) {
    const d = new THREE.Mesh(dropGeo, dropMat);
    d.position.set((Math.random() - 0.5) * 14, Math.random() * 8, (Math.random() - 0.5) * 11);
    d.userData.speed = 9.5 + Math.random() * 4.5;
    rainGroup.add(d);
    rainDrops.push(d);
  }
  rainGroup.visible = false;
  weatherGroup.add(rainGroup);

  // 2. Nieve (140 copos)
  const snowGroup = new THREE.Group();
  const flakeGeo = new THREE.SphereGeometry(0.045, 6, 6);
  const flakeMat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.85 });
  const snowFlakes = [];
  for (let i = 0; i < 140; i++) {
    const f = new THREE.Mesh(flakeGeo, flakeMat);
    f.position.set((Math.random() - 0.5) * 14, Math.random() * 8, (Math.random() - 0.5) * 11);
    f.userData.speed = 1.15 + Math.random() * 1.1;
    f.userData.phase = Math.random() * 6.28;
    snowGroup.add(f);
    snowFlakes.push(f);
  }
  snowGroup.visible = false;
  weatherGroup.add(snowGroup);

  // 3. Pétalos Sakura (75 pétalos)
  const petalsGroup = new THREE.Group();
  const petalGeo = new THREE.PlaneGeometry(0.11, 0.08);
  const petalColors = [0xF9A8D4, 0xFBCFE8, 0xF472B6, 0xFFF1F2];
  const petals = [];
  for (let i = 0; i < 75; i++) {
    const pm = new THREE.MeshBasicMaterial({ color: petalColors[i % petalColors.length], side: THREE.DoubleSide, transparent: true, opacity: 0.90 });
    const p = new THREE.Mesh(petalGeo, pm);
    p.position.set((Math.random() - 0.5) * 14, Math.random() * 8, (Math.random() - 0.5) * 11);
    p.userData.speed = 0.85 + Math.random() * 0.75;
    p.userData.phase = Math.random() * 6.28;
    petalsGroup.add(p);
    petals.push(p);
  }
  petalsGroup.visible = false;
  weatherGroup.add(petalsGroup);

  // 4. Arcoíris exterior (bandas pastel)
  const rainbowGroup = new THREE.Group();
  rainbowGroup.position.set(0, 1.2, -7.2);
  const rbCols = [0xFB7185, 0xFBBF24, 0x4ADE80, 0x38BDF8, 0xA78BFA];
  rbCols.forEach((col, i) => {
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(4.4 - i * 0.17, 0.075, 8, 48, Math.PI),
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.42 })
    );
    rainbowGroup.add(arc);
  });
  rainbowGroup.visible = false;
  weatherGroup.add(rainbowGroup);

  // 5. Estrella fugaz nocturna visible y tocable en el cielo superior
  const shootingStarGroup = new THREE.Group();
  const starCoreMat = new THREE.MeshBasicMaterial({ color: 0xFEF08A });
  const starCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), starCoreMat);
  const starHalo = new THREE.Mesh(
    new THREE.SphereGeometry(0.38, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xFDE047, transparent: true, opacity: 0.34, depthWrite: false })
  );
  const starTail = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 1.85, 8),
    new THREE.MeshBasicMaterial({ color: 0xFDE047, transparent: true, opacity: 0.72, depthWrite: false })
  );
  starTail.rotation.x = -Math.PI / 2;
  starTail.position.set(0, 0, -0.95);
  const starHitbox = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.0, depthWrite: false })
  );
  starHitbox.userData.isShootingStarHit = true;
  shootingStarGroup.add(starCore, starHalo, starTail, starHitbox);
  shootingStarGroup.visible = false;
  weatherGroup.add(shootingStarGroup);

  const shootingStartPos = new THREE.Vector3();
  const shootingEndPos = new THREE.Vector3();
  const _fwd = new THREE.Vector3();
  const _upRef = new THREE.Vector3(0, 1, 0);
  const _right = new THREE.Vector3();
  const _camUp = new THREE.Vector3();
  const SHOOTING_DURATION = 4.4;

  let lightningFlash = 0;
  let nextLightningCooldown = 6 + Math.random() * 8;
  let shootingActive = false;
  let shootingClaimed = false;
  let shootingTimer = 0;
  let nextShootingCooldown = 2.5 + Math.random() * 2.5;
  let wasRainRecently = false;
  let rainbowTimer = 0;

  function spawnShootingStar(camera) {
    shootingActive = true;
    shootingClaimed = false;
    shootingTimer = 0;
    const dir = Math.random() < 0.5 ? 1 : -1;
    if (camera && typeof camera.getWorldDirection === 'function') {
      camera.getWorldDirection(_fwd);
      _right.crossVectors(_fwd, _upRef);
      if (_right.lengthSq() < 0.0001) _right.set(1, 0, 0);
      else _right.normalize();
      _camUp.crossVectors(_right, _fwd).normalize();

      const dist = 9.5;
      const halfH = dist * Math.tan(THREE.MathUtils.degToRad((camera.fov || 39) * 0.5));
      const halfW = halfH * Math.min(camera.aspect || 1, 1.35);

      const isPortrait = (camera.aspect || 1) < 0.85;
      const startUp = isPortrait ? (0.28 + Math.random() * 0.08) : (0.34 + Math.random() * 0.10);
      const endUp = isPortrait ? (0.12 + Math.random() * 0.08) : (0.16 + Math.random() * 0.08);

      shootingStartPos
        .copy(camera.position)
        .addScaledVector(_fwd, dist)
        .addScaledVector(_right, dir * halfW * 0.88)
        .addScaledVector(_camUp, halfH * startUp);

      shootingEndPos
        .copy(camera.position)
        .addScaledVector(_fwd, dist)
        .addScaledVector(_right, -dir * halfW * 0.88)
        .addScaledVector(_camUp, halfH * endUp);
    } else {
      shootingStartPos.set(dir * 4.8, 5.1, -4.6);
      shootingEndPos.set(-dir * 4.8, 3.2, -4.6);
    }
    shootingStarGroup.position.copy(shootingStartPos);
    shootingStarGroup.lookAt(shootingEndPos);
    shootingStarGroup.visible = true;
  }

  return {
    getLightningFlash() {
      return lightningFlash;
    },
    getShootingStarTarget() {
      return (shootingActive && !shootingClaimed && shootingStarGroup.visible) ? shootingStarGroup : null;
    },
    consumeShootingStar() {
      if (!shootingActive || shootingClaimed) return false;
      shootingClaimed = true;
      shootingStarGroup.visible = false;
      return true;
    },
    update(dt, elapsed, { weatherId = 'sunny', isOutdoor = false, isNight = false, inForest = false, camera = null, onShootingStar = null } = {}) {
      const showRain = isOutdoor && (weatherId === 'rain' || weatherId === 'storm');
      const showSnow = isOutdoor && weatherId === 'snow';
      const showPetals = isOutdoor && (weatherId === 'petals' || inForest);

      if (weatherId === 'rain' || weatherId === 'storm') {
        wasRainRecently = true;
        rainbowTimer = 95;
      } else if (wasRainRecently && rainbowTimer > 0) {
        rainbowTimer = Math.max(0, rainbowTimer - dt);
        if (rainbowTimer <= 0) wasRainRecently = false;
      }

      rainGroup.visible = showRain;
      if (showRain) {
        rainDrops.forEach(d => {
          d.position.y -= d.userData.speed * dt;
          if (d.position.y < 0) {
            d.position.y = 7.8;
            d.position.x = (Math.random() - 0.5) * 14;
          }
        });
      }

      snowGroup.visible = showSnow;
      if (showSnow) {
        snowFlakes.forEach(f => {
          f.position.y -= f.userData.speed * dt;
          f.position.x += Math.sin(elapsed * 1.4 + f.userData.phase) * 0.45 * dt;
          if (f.position.y < 0) {
            f.position.y = 7.8;
            f.position.x = (Math.random() - 0.5) * 14;
          }
        });
      }

      petalsGroup.visible = showPetals;
      if (showPetals) {
        petals.forEach(p => {
          p.position.y -= p.userData.speed * dt;
          p.position.x += (0.55 + Math.sin(elapsed * 1.6 + p.userData.phase) * 0.45) * dt;
          p.rotation.x += dt * 1.5;
          p.rotation.y += dt * 1.8;
          if (p.position.y < 0 || p.position.x > 7.5) {
            p.position.y = 7.6;
            p.position.x = -6.5 + Math.random() * 12;
          }
        });
      }

      rainbowGroup.visible = isOutdoor && !isNight && (weatherId === 'sunny' || weatherId === 'petals') && wasRainRecently;

      // Relámpagos en tormenta
      if (isOutdoor && weatherId === 'storm') {
        lightningFlash = Math.max(0, lightningFlash - dt * 4.5);
        nextLightningCooldown -= dt;
        if (nextLightningCooldown <= 0) {
          lightningFlash = 1.0;
          nextLightningCooldown = 5 + Math.random() * 9;
        }
      } else {
        lightningFlash = 0;
      }

      // Estrellas fugaces en cielo estrellado / noches claras exteriores
      if (isOutdoor && (weatherId === 'starry' || (isNight && weatherId === 'sunny'))) {
        if (shootingActive) {
          shootingTimer += dt;
          const t = shootingTimer / SHOOTING_DURATION;
          shootingStarGroup.position.lerpVectors(shootingStartPos, shootingEndPos, Math.min(1, t));
          shootingStarGroup.position.y += Math.sin(Math.min(1, t) * Math.PI) * 0.25;
          starCore.rotation.z += dt * 5;
          shootingStarGroup.visible = !shootingClaimed && t < 1;
          if (t >= 1) {
            shootingActive = false;
            shootingStarGroup.visible = false;
          }
        } else {
          nextShootingCooldown -= dt;
          if (nextShootingCooldown <= 0) {
            spawnShootingStar(camera);
            nextShootingCooldown = 18 + Math.random() * 14;
            if (onShootingStar) onShootingStar();
          }
        }
      } else {
        shootingActive = false;
        shootingClaimed = false;
        shootingStarGroup.visible = false;
      }
    }
  };
}

# PROJECT_NOTES — SMORS CAFE (Pompom Edition)

> Archivo de contexto compacto para iniciar conversaciones nuevas con el mínimo consumo de tokens.
> **Último commit de código:** `12fbee2` (`main`) • **Caché PWA:** `smors-cafe-v85` ([sw.js](sw.js))

## 1. Resumen y Stack
- **Juego:** PWA 3D *cozy* en español (Pompompurin Café).
- **Tecnología:** HTML + CSS + ES modules (sin bundler) • Three.js • Tailwind CDN • Firebase Firestore • GitHub Pages (`Luftrauuser/pompompurin-cafe-app-luft`).
- **Idioma:** Toda la UI, textos y respuestas al usuario van en **español**.

## 2. Reglas Inviolables (Constraints)
1. **Firestore ≤ 44 claves de nivel superior:** NO añadir claves nuevas en la raíz de `serializeStateForSave()` (`index.html:15013`). Todo dato nuevo va dentro de `extras.*` (p. ej. `extras.profile.*`, `extras.daily.*`, `extras.weatherPrefs.*`, `extras.battlePass.*`).
2. **Economía Cozy V2 (`🍮` Pudines):**
   - Las 16 mejoras de `UPGRADES_CATALOG` están capadas (`maxLevel: 5` en 15 mejoras; `maxLevel: 6` en `golden_magnet`).
   - Escala fija de catálogo: `40 – 165.000 🍮` (único paso `> 250k`: `galactic_cafe` Nv.4→5 = `317.150 🍮`).
   - `getBasePPS()`: `0,10 → 118,55 🍮/s` (hasta `~1.480 🍮/s` estable en endgame; tope burst con fiebre/buffs/siesta mucho mayor).
   - Mantener migración legacy (`economyVersion: 2`, `compressLegacyPuddings`).
3. **Equilibrio `🌟` Estrellas y `💎` Diamantes:**
   - Respetar `goldenReward: 0` en logros introductorios (nunca usar `Math.max(1, ...)`).
   - Misiones diarias: `1 🌟` por misión + bono `+1 💎` al completar `3/3`.
   - Estrellas fugaces: máximo `3/día`, se tocan directamente en el cielo 3D.
4. **Sin simulador de clima:** Solo clima del mundo real (Open-Meteo por ciudad/GPS + ciclo local automático de respaldo). No reintroducir `manualType` ni modo manual.
5. **Cero soft-blocks:**
   - `spawnCafeOrder()` solo elige recetas de `state.cooking.unlockedRecipes` y descuenta ingredientes reservados en pedidos `waiting` (y entre platos de una comanda VIP).
   - `getRecipeSourceLock()` impide comprar recetas de Cocina (`Nv.3`), Playa (`Nv.6`, filetes) o Jardín (`Nv.11`, cultivos) hasta desbloquear su fuente; las recetas del Huerto se desbloquean al cosechar ese cultivo.
   - `rollSingleGacha()` no suelta semillas hasta desbloquear Jardín (`Nv.11`).
   - Misiones diarias filtran con `isAvailable(s)` y fijan `state.daily.missionIds` intradía para no cambiar si desbloqueas una zona a mitad del día.
   - Subidas de nivel en vivo (`#levelup-modal`): pausa de seguridad `1,2 s` (`LEVELUP_SAFE_LOCK_MS = 1200`), no cierran tocando el fondo, y se encolan si hay otro modal a pantalla completa abierto (`isBlockingModalOpenForLevelUp`).
6. **Retrocompatibilidad de partidas previas:** Preservar estancias compradas, logros reclamados, skin secreta (`skin_prism_legend`) y *grandfathering* de destinos por actividad previa o `claimedRankLevel`.
7. **PWA y repo limpio:** Subir `CACHE_NAME` en `sw.js` cada vez que cambie código del juego (`smors-cafe-v69` → `v70`, etc.). Nunca dejar scripts de prueba o temporales dentro del repositorio git.

## 3. Mapa de Archivos del Repositorio
| Archivo | Contenido principal |
|---|---|
| `sw.js` | Service Worker PWA (`CACHE_NAME = 'smors-cafe-v85'`) y lista `ASSETS`. |
| `battle-pass.js` | Pase Navideño SMORS (`xmas_2026`, `BATTLE_PASS_REWARD_REV = 2`, 100 niveles hasta el 31 de enero de 2027), límite diario orgánico de **500 XP/día** (`250` bonos racha/misiones + `250` actividades con topes anti-spam), **18× `1 💎`** (cada 5 niveles excepto 50 y 100), **Piplup Nv.50**, **El Caballerito Nv.100** y 80 recompensas únicas (24 muebles 3D, 27 prendas en 9 conjuntos completos con bonus y frases, 4 papeles, 3 suelos, 3 ventanas, 3 skins, 4 canciones, 3 fondos/3 marcos de foto, 3 títulos y 3 packs de semillas). Migración retroactiva via `claimedRewardKeys`. |
| `patch-notes.js` | Sistema de Notas de Parche / Versión (`CURRENT_GAME_VERSION = 'v85'`, `PATCH_NOTES_STORAGE_KEY`, `PATCH_NOTES_HISTORY` con secciones de funciones nuevas, cambios menores y bug fixes). |
| `Tokyo3Cinematic.js` | Cinemática inicial modular de 83 s inspirada 1:1 en *Tokyo-III Wakes up* (Evangelion 2.22), sincronizada a `musica/Evangelion_2_22_-_TOKYO-III_Wakes_up_1080p.mp3`, rematada con el cartel interactivo `CERRADO → ¡ABIERTO!` de **SMORS CAFE**. Integrada en `OPENING_CINEMATICS_CATALOG` (`index.html`): se reproduce en `newGame` (`allowOnNewGame: true`), en cada arranque (`bootOpening`, rotando con `localStorage` `smors_cafe_last_boot_cine`) y desde Ajustes (`#btn-replay-intro`). Durante cualquier cinemática `audio.setCinematicMusicSuppressed(true)` silencia la gramola/BGM del juego. |
| `tokyo3-env-city.js` | Ciudad Tokyo-3 cel-shaded (48 rascacielos acorazados emergiendo con `cubic-out`, viaducto, tren elevado, estación `TOKYO-III`, cielo shader, sakura) + interior luminoso de **SMORS CAFE**. |
| `tokyo3-characters.js` | Modelos 3D procedurales `MeshToonMaterial` + ciclos `walk`/`float`/`idle`/`sit`/`wave` para Pompompurin, Cinnamoroll, Badtz-Maru, Keroppi, Piplup y El Caballerito (Hollow Knight) + pudines. |
| `tokyo3-camera-timeline.js` | Timeline determinista de 83 s (`CatmullRomCurve3`) con 4 actos, sin cartel de capítulos, encuadre frontal de Pompompurin (`25–31,5 s`), plano dedicado al tren pastel (`31,5–37,5 s`), Cinnamoroll centrado (`37,5–50 s`) y zoom-out final por el ventanal al cielo azul. |
| `tokyo3-audio-ui.js` | Reproductor `HTMLAudioElement` sincronizado a `audio.currentTime` con gestión de autoplay (`silentAutoplayFallback` en arranque), toque en cualquier parte para saltar (`tapAnywhereToSkip` + `#t3-tap-skip-hint`), subtítulos inferiores sin cartel superior de capítulos, letterbox, título final, botón **`Saltar cinemática`** y final interactivo `CERRADO → ¡ABIERTO!` con confeti. |
| `HogwartsLakeCinematic.js` | Cinemática nocturna modular de 58 s inspirada en el cruce del Lago Negro hacia Hogwarts (`musica/Hedwigs_Theme.mp3`). Solo elegible en arranque (`bootOpening`) y Ajustes (`#btn-replay-hogwarts`), **`allowOnNewGame: false`** (nunca en nueva partida). |
| `hogwarts-env-water.js` | Cielo estrellado con aurora y luna llena, agua del Lago Negro con shader de ondas y reflejos dinámicos de faroles/castillo/luna, acantilado con embarcadero y antorchas, castillo gótico iluminado, luciérnagas y bruma. |
| `hogwarts-characters.js` | Botes de madera con remos y farol oscilante + rigs toon de Pompompurin (farol mágico y bufanda), Piplup, Keroppi, Badtz-Maru, El Caballerito (capa y cuernos) y Cinnamoroll (vuelo de lechuza). |
| `hogwarts-camera-timeline.js` | Timeline determinista de 58 s (`CatmullRomCurve3`) con vuelo rasante, planos centrados en ambos botes (escritorio y móvil), seguimiento aéreo de Cinnamoroll y ascenso revelando el castillo bajo cielo estrellado. |
| `hogwarts-audio-ui.js` | Reproductor `HTMLAudioElement` aislado (`#hogwarts-cinematic-overlay`), sin cartel de capítulos, subtítulos inferiores sin solapamiento, fade de volumen al final, `tapAnywhereToSkip` y `silentAutoplayFallback`. |
| `HaikyuuGymCinematic.js` | Cinemática deportiva modular de **91 s (1:31)** inspirada en el Opening 1 (*Imagination*) de *Haikyuu!!* (`musica/Haikyuu (Season 1) Opening 1 -Imagination- - Shin Chan TV Anime.mp3`). Solo elegible en arranque (`bootOpening`) y Ajustes (`#btn-replay-haikyuu`), **`allowOnNewGame: false`**. |
| `haikyuu-court-lighting.js` | Gimnasio con encendido escalonado de focos (`0–14 s`), parqué pulido, red con deformación animada al impacto (`t = 64 s`), polvo en pisadas e impacto, gradas, banquillo, marcador `SMORS 24 - 23`, rayos de sol y ventana luminosa hacia el cielo (`82–91 s`). |
| `haikyuu-characters.js` | Rigs toon con equipaciones deportivas, zapatillas de pista para Pompompurin y modos `breathe`/`spinBall`/`run`/`set`/`spike`/`block`/`referee`/`bench`. |
| `haikyuu-camera-timeline.js` | Timeline determinista de **91 s** (6 actos) con intro en penumbra + zapatillas, construcción (respiración, balón girando, vuelo de Cinnamoroll, Caballerito), pre-coro, clímax slow-mo `0.35x` e impacto `t = 64 s`, resolución y outro al cielo. |
| `haikyuu-audio-ui.js` | Reproductor `HTMLAudioElement` aislado (`#haikyuu-cinematic-overlay`), sin cartel de capítulos, flash blanco-dorado `#hq-flash-veil`, subtítulos sin solapamiento, `tapAnywhereToSkip` y `silentAutoplayFallback` (`1:31`). |
| `ApothecaryPalaceCinematic.js` | Cinemática de atardecer modular de **91 s (1:31)** inspirada en el Opening 1 (*Hana ni Natte*) de *Los Diarios de la Boticaria* (`musica/The Apothecary Diaries Opening Hana ni Natte by - Crunchyroll.mp3`). Solo elegible en arranque (`bootOpening`) y Ajustes (`#btn-replay-apothecary`), **`allowOnNewGame: false`**. |
| `apothecary-palace-particles.js` | Corredor de laca roja con encendido secuencial de faroles (`0–15 s`), atardecer progresivo (`sunsetDepth`), estanque con nenúfares/kois, puente, tejados curvos, `420` pétalos rosas/blancos con viento variable y destellos dorados del estribillo. |
| `apothecary-characters.js` | Rigs toon con vestuario del Palacio Interior, modo `inspect` para Pompompurin y postura seria de brazos cruzados para Badtz-Maru, más `walk`/`idle`/`float`. |
| `apothecary-camera-timeline.js` | Timeline determinista de **91 s** (6 actos) con intro simétrica de pasillo, paseo + estanque, Caballerito bajo farol + ráfaga de pétalos con Cinnamoroll, vuelo circular por tejados, panorama y cielo despejado para el título. |
| `apothecary-audio-ui.js` | Reproductor `HTMLAudioElement` aislado (`#apothecary-cinematic-overlay`), sin cartel de capítulos, subtítulos sin solapamiento, fade de volumen, `tapAnywhereToSkip` y `silentAutoplayFallback` (`1:31`). |
| `house-furniture.js` (~2,5k líneas) | `HOUSE_ROOMS_CATALOG` (6 estancias), `ROOM_EXPANSION_TIERS` (Nv.1/9/16), `BUILDER_FURNITURE_CATALOG` (+4 muebles VIP Piplup/Caballerito y +6 muebles navideños 3D exclusivos del Pase Navideño). |
| `kitchen-photo.js` (~2,3k líneas) | `RECIPES_CATALOG` (20 recetas, incl. 3 navideñas de temporada `xmas_2026`), `GARDEN_CROPS_CATALOG` (6 cultivos, incl. `crop_candycane` hasta 31 Ene), `VIP_CUSTOMERS_CATALOG` (+`piplup` Nv.50 y `hollow_knight` Nv.100), `VIP_FRIENDSHIP_MILESTONES` (4 niveles c/u), modelos 3D y Modo Foto. |
| `fish-models.js` | 50 especies de peces (`catchPuddings` base `160/400/1050/2800`) y modelos 3D. |
| `bug-models.js` | 50 especies de insectos (`sellPuddings` base `220/550/1400/3800`) y modelos 3D. |
| `bug-minigames.js` | 4 minijuegos de captura por categoría de insecto, escalando dificultad según rareza. |
| `museum-models.js` | 50 tesoros + 50 fósiles (10 esqueletos de 5 piezas) + hitos de museo. |
| `excavation-minigame.js` | Excavación con ondas Radar (`5 🌟`), Super Martillo 3×3 de 3 usos sin grietas (`5 🌟`) y `gem_pudding` (`1.200 🍮`). |
| `weather-system.js` | API Open-Meteo (búsqueda de ciudad + IP/GPS + ciclo local de respaldo) y efectos 3D (lluvia, nieve, pétalos, tormenta, cielo estrellado). |
| `midi-tracks.js` | Pistas musicales MIDI custom (volumen/ganancia aumentados). |
| `index.html` (~30,6k líneas) | Aplicación principal, UI, lógica 3D, economía, guardado y todos los modales. |

### Mapa rápido de líneas en `index.html`
- **Modales HTML:** `#achievements-modal` (`~L793`), `#settings-modal` (`~L831`, incluye `#btn-open-tutorial`), `#name-modal` (`~L981`), `#levelup-modal` (`~L1102`), `#weather-modal` (`~L1440`), `#daily-modal` (`~L1646`).
- **Catálogos:** `UPGRADES_CATALOG` (`L2840`), `ROOM_ITEMS_CATALOG` (`L3031`), `WALLPAPER_CATALOG`/`FLOOR_CATALOG`/`WINDOW_CATALOG` (`~L3221–3250`, suelos ordenados `floor_terrazzo` 22k → `floor_tatami` 38k), `CLOTHES_CATALOG` (`L3297`), `SKINS_CATALOG` (`L4601`), `CAFE_LEVELS` (`L4928`, 30 niveles `0 → 240.000 XP`), `TRAVEL_DESTINATIONS` (`L4963`: `arcade` Nv.4 `4k`, `beach` Nv.6 `14k`, `museum` Nv.7 `18k` + Playa, `forest` Nv.10 `28k`, `park` Nv.14 `45k`), `PLAYER_TITLES_CATALOG` (`L5039`, 29 títulos), `ACHIEVEMENTS_CATALOG` (`L5074`, 78 logros, skin secreta a los `70`).
- **Estado y Progresión:** `createDefaultState` (`L5313`), `LEVEL_UNLOCK_GUIDES` y controlador `#levelup-modal` (`L5737–6265`), `serializeStateForSave` (`L15013`), `applyLoadedData` (`L15598`, incluye `checkAchievements(true)` + `checkRankUp(true)` silenciosos y migración de `weatherPrefs` a `'real'`).
- **Sistemas:** Onboarding 4 pasos (`L17755`), 4 Minijuegos Arcade (`L17968`), Misiones Diarias 18 retos (`L18957`), Amistad VIP (`L19401`, regalo `6k 🍮`/día/VIP), Baño Spa (`L19665`), Viajes y Gachapon (`L20699`), Playa y Pesca (`L21577`, cebos `2,2k`/`6,5k 🍮`), Parque/Noria/Deseo VIP `10 🌟` 50%/Feria/Fuegos (`L22762`, pase `4,5k 🍮`/día), Museo 5 salas y Primer Plano sin Pompompurin + Excavación (`L24097`), Clima Real (`L25936`), Niveles/Títulos (`L26173`), Bosque Sakura (`L26336`, spawn espaciado máx. 3 bichos), Huerto/Comedor/Cocina (`~L26970+`, `completeCafeOrderService` `~L28127`).

## 4. Funcionalidades Ya Completadas
- **Audio:** volumen/ganancia aumentados en las canciones custom (`midi-tracks.js`).
- **Niveles y títulos:** 30 niveles (`0 → 240.000 XP`), desglose XP (`getCafeXP`), 29 títulos equipables (`title_garden_6` ajustado a 5 cultivos + `title_ach_60`).
- **Clima real sin simulador:** Open-Meteo + ciclo automático, estrellas fugaces clicables en el cielo (`3/día`), riego gratis del Huerto con lluvia real.
- **Bosque Sakura:** 50 insectos, 4 minijuegos escalados por rareza, spawn limitado y espaciado (sin grillo marcado con estrellas).
- **Museo 3D:** 5 salas (Hall, Acuario, Tesoros, Fósiles en 10 esqueletos, Invernadero de Bichos = 200 piezas), vista Primer Plano sin Pompompurin manteniendo fichas y seguimiento del ítem seleccionado, descripción de fósiles bloqueada hasta `5/5`, excavación con Radar (`5 🌟`) y Super Martillo 3×3 (`5 🌟`).
- **Parque / VIPs:** odds iguales de VIPs + deseo en la Noria por `10 🌟` (50% prob., selección a ciegas si no lo conoces).
- **Economía (`🌟` y `🍮` Cozy V2):** reequilibrio completo, 42 muebles 3D nuevos, 22 precios de muebles reajustados (`≤ 80k 🍮/PPS`), arreglo del bug `masterpiece` vs `perfect` y bono de recetas multi-ingrediente/starfruit.
- **Logros y Misiones Diarias:** 78 logros con 6 pestañas de filtro y skin secreta a los `70`; 18 misiones diarias (7 base + 11 de nuevas mecánicas) con etiquetas de zona y estabilidad intradía.
- **Tutoriales y Onboarding:** bienvenida + nombre + mini-tutorial de 4 pasos (repasable desde Ajustes), modal automático de desbloqueos y tutorial en cada subida de nivel con pausa de seguridad de `1,2 s`, bloqueo de cierre por clic fuera y botones `📖 Guía` en el listado de niveles.
- **Pase Navideño (`battle-pass.js`), Notas de Parche (`patch-notes.js`), Cultivo/Recetas de temporada y VIPs (v81):** pase de 100 niveles hasta el 31 de enero (`xmas_2026`, diamantes, 6 muebles 3D navideños, 3 atuendos Elfo/Reno/Santa, 2 canciones para la Gramola, **Piplup Nv.50** y **El Caballerito Nv.100**), modal automático de notas de parche (funciones nuevas → cambios menores → bug fixes) accesible también desde Ajustes, cultivo **Menta de Caramelo (`crop_candycane`)** y 3 recetas navideñas temporales, con ambos VIPs pidiendo únicamente recetas de temporada y recompensas completas de amistad Nv.1–4.

## 5. Pendientes / Ideas de Futuras Expansiones
- [ ] ❄️ **Cierre de temporada navideña (31 de enero):** retirar el cultivo de temporada (`crop_candycane`) limpiando del inventario las semillas y lo ya cosechado, y decidir qué hacer con los desbloqueables/pedidos de **Piplup** y **El Caballerito**.
- [ ] 🏡 **Residencia / Alojamiento de Clientes VIP** (un sitio donde guardar o poner a vivir a los clientes VIP).
- [ ] 📋 **Tablón de Encargos de VIPs + Minijuego «Hora Punta» en el Comedor** (combinando cocina, pesca, bichos y huerto).
- [ ] 🔭 **Colina del Observatorio** (nuevo destino nocturno con telescopio 3D y constelaciones).
- [ ] 🐾 **Compañeros con habilidades pasivas en viajes** (Muffin, Scone, Macaron, Bagel...).
- [ ] 🛍️ **Mercado ambulante diario** (ofertas rotativas en `🍮` y `🐚`, cebos raros, comprador del día).
- [ ] 🎃🎄 **Eventos estacionales y Cumpleaños de Pompompurin (16 de abril)**.
- [ ] **Extras de calidad de vida:** 🖼️ Álbum de Fotos en cuadros 3D, 📊 Panel de Progreso Global (0–100%), 🌱 Expansión del Huerto y recetas de temporada.
- [ ] **Mantenibilidad (opcional):** extraer secciones de `index.html` a módulos `.js` más pequeños para reducir consumo de tokens y facilitar ediciones.

## 6. Nota sobre Pendientes de Limpieza Menor
- `berry_pud` (`2.200 🍮` ×3) y `star_pud` (`6.500 🍮` ×2) tienen ROI negativo en `🍮` a propósito (sumideros hacia `🐚`/`🌟`/`💎`/Museo).
- Valores hardcoded menores: regalo VIP `6000` (`~L19500`, `~L19647`) y pase feria `4500` (`~L23970`, `~L24005`).
- En `index.html` hay un `if (false)` residual en `buyBuilder` y `head_fisher_hat`/`top_fisher_vest`/`shoes_fisher_boots` están al final de `CLOTHES_CATALOG`.

## 7. Guía Rápida de Verificación y Ahorro de Tokens
- **Sintaxis rápida (siempre):**
  - `node --check house-furniture.js kitchen-photo.js fish-models.js bug-models.js bug-minigames.js museum-models.js excavation-minigame.js weather-system.js sw.js`
  - Para `index.html`, extraer `<script type="module">` a un archivo temporal **fuera del repo** y ejecutar `node --check`.
- **Ahorro de tokens:** usar `rg -n` y lecturas por rangos cortos en `index.html`; reservar Playwright para cambios grandes de UI o flujos completos.

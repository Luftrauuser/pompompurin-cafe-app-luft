// =========================================================================
// SMORS CAFE — SISTEMA DE NOTAS DE PARCHE / VERSIÓN
// =========================================================================

export const CURRENT_GAME_VERSION = 'v85';
export const PATCH_NOTES_STORAGE_KEY = 'smors_cafe_last_seen_version';

export const PATCH_NOTES_HISTORY = [
  {
    version: 'v85',
    date: '25 de diciembre de 2026',
    title: '9 Conjuntos Navideños completos con bonus y frases 🎄✨',
    bannerEmoji: '🧝🎅🎄',
    summary: 'Los 9 atuendos del Pase Navideño ya funcionan como conjuntos completos (3/3) en el armario, con botón «Vestir 3/3», bonus de ganancias progresivos y frases personalizadas.',
    sections: [
      {
        id: 'features',
        title: 'Funciones y contenido nuevo',
        icon: '✨',
        badgeColor: 'bg-[#FFF0CC] text-[#7A4400] border-[#E8BE54]',
        items: [
          {
            title: '9 conjuntos navideños completos en la pestaña Trajes',
            desc: 'Elfo del Taller (+25%), Reno Invernal (+30%), Papá Noel SMORS (+38%), Muñeco de Nieve (+45%), Cascanueces Real (+55%), Hada de Hielo (+65%), Galleta de Jengibre (+72%), Ángel de Navidad (+82%) y Pijama Polar (+95%).'
          },
          {
            title: 'Frases personalizadas y equipamiento 3/3',
            desc: 'Cada conjunto incluye 3 frases navideñas exclusivas para Pompompurin al llevarlo puesto y puede equiparse de un toque con «Vestir 3/3». Las piezas bloqueadas muestran su insignia «🎄 Pase Nv.X».'
          }
        ]
      }
    ]
  },
  {
    version: 'v84',
    date: '24 de diciembre de 2026',
    title: 'Ajuste de economía de semillas navideñas 🌟',
    bannerEmoji: '🍬🌟',
    summary: 'Las semillas de Menta de Caramelo pasan a comprarse exclusivamente con Estrellas Doradas para darles mayor valor de temporada.',
    sections: [
      {
        id: 'minor',
        title: 'Cambios menores',
        icon: '🔧',
        badgeColor: 'bg-[#E6F4FF] text-[#1D4E89] border-[#93C5FD]',
        items: [
          {
            title: 'Semillas de Menta de Caramelo solo con 🌟',
            desc: 'Se retira la compra con pudines (🍮). Ahora se adquieren en el Huerto en packs de 2 semillas por 1 🌟 (o 6 semillas por 3 🌟), además de las 9 semillas gratuitas del Pase Navideño.'
          }
        ]
      }
    ]
  },
  {
    version: 'v83',
    date: '24 de diciembre de 2026',
    title: 'HUD personalizable, cabecera compacta y arreglo del Huerto 🪴',
    bannerEmoji: '🪴✨',
    summary: 'Ahora puedes alternar cómo se muestran las ganancias y necesidades tocándolas, la cabecera superior izquierda se mantiene en una sola línea y el selector de semillas de las macetas ya no se reinicia hacia arriba al deslizar.',
    sections: [
      {
        id: 'features',
        title: 'Funciones y contenido nuevo',
        icon: '✨',
        badgeColor: 'bg-[#FFF0CC] text-[#7A4400] border-[#E8BE54]',
        items: [
          {
            title: 'Panel de ganancias y necesidades con 4 modos',
            desc: 'Toca el panel izquierdo (pudines, estrellas, diamantes y barras de estado) para alternar entre: Completo → Semitransparente → Compacto (solo iconos y valores) → Oculto (con un botón discreto «👁️ Datos» para volver a mostrarlo). Se guarda automáticamente.'
          }
        ]
      },
      {
        id: 'minor',
        title: 'Cambios menores',
        icon: '🔧',
        badgeColor: 'bg-[#E6F4FF] text-[#1D4E89] border-[#93C5FD]',
        items: [
          {
            title: 'Cabecera superior izquierda en una sola línea',
            desc: 'El título de la cafetería y el rango de nivel se mantienen alineados en una única línea horizontal también en pantallas móviles.'
          }
        ]
      },
      {
        id: 'fixes',
        title: 'Corrección de errores',
        icon: '🐛',
        badgeColor: 'bg-[#FFE4E6] text-[#9F1239] border-[#FDA4AF]',
        items: [
          {
            title: 'Scroll en el selector de semillas de las macetas',
            desc: 'Corregido el fallo que hacía subir automáticamente la lista de semillas cada segundo al intentar desplazarse hacia abajo en una maceta vacía.'
          }
        ]
      }
    ]
  },
  {
    version: 'v82',
    date: '24 de diciembre de 2026',
    title: 'Rediseño del Pase Navideño y arreglo del menú HUD 🎁',
    bannerEmoji: '🎁✨',
    summary: '¡Las 100 recompensas del Pase Navideño han sido renovadas! Ahora casi todos los niveles ofrecen premios únicos (muebles, ropa por piezas, papeles, suelos, ventanas, skins, música, fondos/marcos de foto y títulos), con 18 diamantes exactos.',
    sections: [
      {
        id: 'features',
        title: 'Funciones y contenido nuevo',
        icon: '✨',
        badgeColor: 'bg-[#FFF0CC] text-[#7A4400] border-[#E8BE54]',
        items: [
          {
            title: '100 recompensas únicas en el Pase Navideño',
            desc: 'Sin relleno de pudines ni estrellas: 24 muebles 3D navideños (18 nuevos), 27 prendas por piezas (9 conjuntos completos), 4 papeles pintados, 3 suelos, 3 ventanas, 3 skins, 4 canciones, 3 fondos y 3 marcos de Estudio de Fotos, 3 títulos de perfil y 3 packs de semillas de Menta de Caramelo.'
          },
          {
            title: '18 Diamantes exactos en hitos clave',
            desc: 'Recibe +1 💎 cada 5 niveles (excepto en el Nv.50 de Piplup y el Nv.100 de El Caballerito, que mantienen sus desbloqueos VIP).'
          },
          {
            title: 'Semillas de Menta de Caramelo con Estrellas (🌟)',
            desc: 'Además de pudines (🍮), ahora puedes comprar packs de 2 semillas de Menta de Caramelo por 1 🌟 directamente en el Huerto.'
          }
        ]
      },
      {
        id: 'minor',
        title: 'Cambios menores',
        icon: '🔧',
        badgeColor: 'bg-[#E6F4FF] text-[#1D4E89] border-[#93C5FD]',
        items: [
          {
            title: 'Reclamación retroactiva de niveles modificados',
            desc: 'Si ya habías alcanzado y reclamado niveles en la v81 cuyas recompensas cambiaron, esos niveles vuelven a estar disponibles para que reclames los nuevos premios sin perder ni duplicar lo que ya tenías.'
          },
          {
            title: 'Bloqueos visuales de temporada',
            desc: 'Papeles, suelos, ventanas, skins, fondos y marcos exclusivos del pase muestran su insignia «🎄 Pase Nv.X» hasta desbloquearlos.'
          }
        ]
      },
      {
        id: 'fixes',
        title: 'Corrección de errores',
        icon: '🐛',
        badgeColor: 'bg-[#FFE4E6] text-[#9F1239] border-[#FDA4AF]',
        items: [
          {
            title: 'Menú superior derecho recortado en móvil',
            desc: 'Corregido el desbordamiento de los botones rápidos y el menú desplegable (☰) en la esquina superior derecha provocado por el botón del Pase Navideño.'
          }
        ]
      }
    ]
  },
  {
    version: 'v81',
    date: '24 de diciembre de 2026',
    title: 'Especial de Navidad y Pase de Batalla 🎄',
    bannerEmoji: '🎄✨',
    summary: '¡Llega la temporada navideña a SMORS CAFE! Disfruta de 100 niveles de recompensas, dos nuevos clientes VIP muy especiales y un cultivo con recetas exclusivas por tiempo limitado hasta el 31 de enero.',
    sections: [
      {
        id: 'features',
        title: 'Funciones y contenido nuevo',
        icon: '✨',
        badgeColor: 'bg-[#FFF0CC] text-[#7A4400] border-[#E8BE54]',
        items: [
          {
            title: 'Pase Navideño SMORS (100 niveles, hasta el 31 de enero)',
            desc: 'Sube de nivel jugando en la cafetería y desbloquea diamantes (💎), pudines (🍮), estrellas (🌟), 6 muebles 3D navideños exclusivos, 3 atuendos festivos (Elfo, Reno y Papá Noel) y 2 canciones navideñas para la Gramola.'
          },
          {
            title: 'Nuevos Clientes VIP de Temporada',
            desc: 'Desbloquea a Piplup en el Nivel 50 y a El Caballerito (Hollow Knight) en el Nivel 100 del pase. Aparecen con la misma probabilidad que el resto de VIPs, piden exclusivamente recetas con el ingrediente navideño y tienen sus 4 niveles de amistad con cuadro, peluche, gorro y miniatura 3D.'
          },
          {
            title: 'Cultivo y Recetas de Temporada (tiempo limitado hasta el 31 de enero)',
            desc: 'Nuevo cultivo Menta de Caramelo (🍬) en el Huerto y 3 recetas navideñas combinadas en la Cocina: Galleta Bastón de Caramelo, Tronco de Navidad de Fresa y Menta y Pudin Estelar de Navidad.'
          }
        ]
      },
      {
        id: 'minor',
        title: 'Cambios menores',
        icon: '🔧',
        badgeColor: 'bg-[#E6F4FF] text-[#1D4E89] border-[#93C5FD]',
        items: [
          {
            title: 'Notas de parche automáticas',
            desc: 'Nuevo sistema de Notas de Parche automático tras cada actualización, accesible también en cualquier momento desde Ajustes.'
          },
          {
            title: 'Progresión orgánica equilibrada (3–5 niveles/día)',
            desc: 'Tope diario de 500 XP/día (250 XP de racha y misiones diarias + 250 XP de actividades variadas: cocina, pedidos, VIPs, pesca, bichos, huerto, minijuegos, Museo, Noria y estrellas fugaces), con límites anti-spam en acciones rápidas y guardado automático al subir de nivel.'
          },
          {
            title: 'Ingredientes navideños aprovechables tras el 31 de enero',
            desc: 'Después del 31 de enero no se podrán plantar semillas nuevas, pero podrás seguir cocinando recetas navideñas ya desbloqueadas y recibiendo a Piplup y El Caballerito mientras te queden ingredientes en la despensa.'
          },
          {
            title: 'Indicadores visuales de temporada',
            desc: 'Etiquetas e insignias de tiempo limitado en el Huerto, la Cocina, la Gramola y el Libro de Amistad VIP.'
          }
        ]
      },
      {
        id: 'fixes',
        title: 'Corrección de errores (Bug fixes)',
        icon: '🐛',
        badgeColor: 'bg-[#ECFDF5] text-[#166534] border-[#86EFAC]',
        items: [
          {
            title: 'Título «Alma Botánica» blindado frente a temporadas',
            desc: 'Ahora solo contabiliza los cultivos permanentes para evitar bloqueos cuando termina un evento estacional.'
          },
          {
            title: 'Gachapon y comandas VIP sin bloqueos',
            desc: 'El Gachapon excluye semillas de temporada fuera de fecha y el sistema de comandas VIP garantiza cero bloqueos al seleccionar recetas estacionales.'
          },
          {
            title: 'Nube de sueño oculta durante cinemáticas',
            desc: 'Corregido un error por el cual, si Pompompurin estaba durmiendo al volver a entrar al juego, la nube del sueño aparecía superpuesta por encima de la cinemática de arranque.'
          }
        ]
      }
    ]
  }
];

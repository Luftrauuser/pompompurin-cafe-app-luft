// =========================================================================
// SMORS CAFE — SISTEMA DE NOTAS DE PARCHE / VERSIÓN
// =========================================================================

export const CURRENT_GAME_VERSION = 'v81';
export const PATCH_NOTES_STORAGE_KEY = 'smors_cafe_last_seen_version';

export const PATCH_NOTES_HISTORY = [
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

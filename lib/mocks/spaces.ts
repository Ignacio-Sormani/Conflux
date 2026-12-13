import { SlotStatus, SpaceCategory } from "@/lib/enums";
import {
  ILLUSTRATION_URL_PREFIX,
  type AvailabilitySlot,
  type ImageAsset,
  type Rating,
  type Space,
  type SpaceScene,
} from "@/lib/mocks/types";

// Rosario timezone; mock dates are written as local wall-clock times.
const TZ_OFFSET = "-03:00";

function nextDay(date: string): string {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

function slot(
  spaceId: string,
  index: number,
  date: string,
  start: string,
  end: string,
  basePriceUsd: number,
  status: SlotStatus = SlotStatus.AVAILABLE
): AvailabilitySlot {
  // Night slots end after midnight, on the next calendar day.
  const endDate = end <= start ? nextDay(date) : date;
  return {
    id: `${spaceId}-slot-${index}`,
    spaceId,
    startsAt: `${date}T${start}:00${TZ_OFFSET}`,
    endsAt: `${endDate}T${end}:00${TZ_OFFSET}`,
    basePriceUsd,
    status,
  };
}

function images(spaceId: string, scenes: SpaceScene[]): ImageAsset[] {
  return scenes.map((scene, order) => ({
    id: `${spaceId}-img-${order + 1}`,
    name: `${spaceId}-${scene}-${order + 1}`,
    url: `${ILLUSTRATION_URL_PREFIX}${scene}`,
    order,
  }));
}

function rating(
  spaceId: string,
  index: number,
  clientName: string,
  score: number,
  date: string,
  comment: string
): Rating {
  // A bare "YYYY-MM-DD" parses as UTC midnight, which Rosario time shows as
  // the previous day; anchoring it at local noon keeps the calendar day.
  return {
    id: `${spaceId}-rating-${index}`,
    spaceId,
    clientName,
    score,
    comment,
    date: `${date}T12:00:00-03:00`,
  };
}

export const SPACES: Space[] = [
  {
    id: "salon-imperial",
    administrationId: "adm-pellegrini",
    name: "Salón Imperial",
    description:
      "Salón de fiestas con techos altos, arañas de cristal y pista central. Tiene recepción independiente, terraza privada con vista a Avenida Pellegrini y estacionamiento propio. Pensado para casamientos, cumpleaños de 15 y fiestas de empresa de hasta 200 invitados.",
    category: SpaceCategory.SOCIAL,
    capacity: 200,
    street: "Av. Pellegrini",
    number: "1234",
    city: "Rosario",
    province: "Santa Fe",
    active: true,
    ratingAverage: 4.7,
    ratingCount: 38,
    includedAmenities: [
      "Mobiliario para 200 personas",
      "Pista de baile",
      "Climatización",
      "Estacionamiento propio",
      "Grupo electrógeno",
      "Accesibilidad para sillas de ruedas",
    ],
    images: images("salon-imperial", ["hall", "terrace", "hall", "garden", "hall", "terrace"]),
    services: [
      {
        id: "salon-imperial-catering",
        name: "Catering completo",
        description: "Recepción, plato principal, postre y mesa dulce.",
        priceUsd: 1600,
      },
      {
        id: "salon-imperial-dj",
        name: "DJ y sonido",
        description: "DJ durante toda la fiesta, con equipo de sonido.",
        priceUsd: 450,
      },
      {
        id: "salon-imperial-lights",
        name: "Iluminación de pista",
        description: "Luces robóticas y ambientación del salón.",
        priceUsd: 300,
      },
      {
        id: "salon-imperial-decor",
        name: "Ambientación floral",
        description: "Centros de mesa y arreglos para la recepción.",
        priceUsd: 380,
      },
    ],
    packs: [
      {
        id: "salon-imperial-pack-fiesta",
        name: "Pack Fiesta Total",
        description: "Catering completo, DJ y sonido e iluminación de pista.",
        discount: 10,
        componentIds: ["salon-imperial-catering", "salon-imperial-dj", "salon-imperial-lights"],
      },
    ],
    availability: [
      slot("salon-imperial", 1, "2026-11-21", "21:00", "05:00", 1300, SlotStatus.RESERVED),
      slot("salon-imperial", 2, "2026-11-28", "21:00", "05:00", 1300),
      slot("salon-imperial", 3, "2026-12-05", "12:00", "18:00", 850),
      slot("salon-imperial", 4, "2026-12-05", "21:00", "05:00", 1400, SlotStatus.RESERVED),
      slot("salon-imperial", 5, "2026-12-12", "21:00", "05:00", 1400, SlotStatus.RESERVED),
      slot("salon-imperial", 6, "2026-12-19", "21:00", "05:00", 1500),
      slot("salon-imperial", 7, "2026-12-20", "12:00", "18:00", 900),
      slot("salon-imperial", 8, "2026-12-26", "21:00", "05:00", 1500),
    ],
    // Dated before 14 August, so the detail shows the page as it was the day
    // the demo booking was made (lib/mocks/booking.ts).
    ratings: [
      rating("salon-imperial", 1, "María G.", 5, "2026-07-26", "Hicimos el casamiento y fue impecable. El salón es hermoso y el equipo estuvo atento a todo."),
      rating("salon-imperial", 2, "Juan P.", 4, "2026-07-05", "Muy buen espacio y buena atención. El estacionamiento propio es un golazo."),
      rating("salon-imperial", 3, "Carolina R.", 5, "2026-06-14", "Festejamos los 15 de mi hija. La terraza para la recepción quedó divina."),
      rating("salon-imperial", 4, "Federico L.", 4, "2026-05-24", "Lindo salón, el sonido muy bien. La climatización tardó un poco en arrancar."),
    ],
  },
  {
    id: "quinta-los-aromos",
    administrationId: "adm-aromos",
    name: "Quinta Los Aromos",
    description:
      "Quinta de dos hectáreas en Funes, con parque arbolado, galería cubierta para 250 personas y pileta. Ideal para casamientos de día, cumpleaños y encuentros familiares al aire libre.",
    category: SpaceCategory.SOCIAL,
    capacity: 250,
    street: "Los Aromos",
    number: "2450",
    city: "Funes",
    province: "Santa Fe",
    active: true,
    ratingAverage: 4.9,
    ratingCount: 52,
    includedAmenities: [
      "Parque de dos hectáreas",
      "Galería cubierta",
      "Pileta",
      "Vestidores",
      "Estacionamiento para 80 autos",
    ],
    images: images("quinta-los-aromos", ["garden", "pool", "garden", "terrace"]),
    services: [
      {
        id: "quinta-los-aromos-asado",
        name: "Asado criollo",
        description: "Parrillada completa con entrada y postre.",
        priceUsd: 1400,
      },
      {
        id: "quinta-los-aromos-tent",
        name: "Carpa para lluvia",
        description: "Carpa estructural para el parque, por si llueve.",
        priceUsd: 700,
      },
      {
        id: "quinta-los-aromos-dj",
        name: "DJ y sonido",
        description: "DJ y equipo de sonido para exterior.",
        priceUsd: 500,
      },
    ],
    packs: [
      {
        id: "quinta-los-aromos-pack-dia",
        name: "Pack Día de Campo",
        description: "Asado criollo y DJ y sonido.",
        discount: 8,
        componentIds: ["quinta-los-aromos-asado", "quinta-los-aromos-dj"],
      },
    ],
    availability: [
      slot("quinta-los-aromos", 1, "2026-11-22", "11:00", "19:00", 1500, SlotStatus.RESERVED),
      slot("quinta-los-aromos", 2, "2026-11-29", "11:00", "19:00", 1500),
      slot("quinta-los-aromos", 3, "2026-12-06", "11:00", "19:00", 1600),
      slot("quinta-los-aromos", 4, "2026-12-12", "20:00", "04:00", 1800),
      slot("quinta-los-aromos", 5, "2026-12-13", "11:00", "19:00", 1600, SlotStatus.RESERVED),
      slot("quinta-los-aromos", 6, "2026-12-20", "11:00", "19:00", 1700),
    ],
    ratings: [
      rating("quinta-los-aromos", 1, "Lucía M.", 5, "2026-10-25", "Un parque soñado. Los chicos disfrutaron la pileta todo el día."),
      rating("quinta-los-aromos", 2, "Diego S.", 5, "2026-10-04", "Hicimos el cumple de 40 y todo salió perfecto. El asado, un lujo."),
      rating("quinta-los-aromos", 3, "Paula V.", 5, "2026-09-13", "Excelente atención del encargado. Muy recomendable para casamientos de día."),
    ],
  },
  {
    id: "quincho-don-mateo",
    administrationId: "adm-don-mateo",
    name: "Quincho Don Mateo",
    description:
      "Quincho con parrilla, horno de barro y patio con césped en Fisherton. Para reuniones de hasta 60 personas: cumpleaños, despedidas y asados con amigos.",
    category: SpaceCategory.SOCIAL,
    capacity: 60,
    street: "Wilde",
    number: "735",
    city: "Rosario",
    province: "Santa Fe",
    active: true,
    ratingAverage: 4.5,
    ratingCount: 21,
    includedAmenities: ["Parrilla y horno de barro", "Heladera y freezer", "Mesas y sillas para 60", "Patio con césped"],
    images: images("quincho-don-mateo", ["quincho", "garden", "quincho"]),
    services: [
      {
        id: "quincho-don-mateo-grill",
        name: "Parrillero",
        description: "Parrillero durante todo el evento.",
        priceUsd: 90,
      },
      {
        id: "quincho-don-mateo-cleaning",
        name: "Limpieza final",
        description: "Limpieza del quincho al terminar.",
        priceUsd: 40,
      },
    ],
    packs: [],
    availability: [
      slot("quincho-don-mateo", 1, "2026-11-20", "20:00", "02:00", 180),
      slot("quincho-don-mateo", 2, "2026-11-21", "12:00", "18:00", 150, SlotStatus.RESERVED),
      slot("quincho-don-mateo", 3, "2026-11-21", "20:00", "02:00", 200),
      slot("quincho-don-mateo", 4, "2026-11-27", "20:00", "02:00", 180),
      slot("quincho-don-mateo", 5, "2026-11-28", "20:00", "02:00", 200, SlotStatus.RESERVED),
      slot("quincho-don-mateo", 6, "2026-12-04", "20:00", "02:00", 190),
    ],
    ratings: [
      rating("quincho-don-mateo", 1, "Martín B.", 5, "2026-10-31", "El horno de barro hizo la diferencia. Volvemos seguro."),
      rating("quincho-don-mateo", 2, "Sofía T.", 4, "2026-10-10", "Cómodo y bien equipado. Para más de 50 queda un poco justo."),
      rating("quincho-don-mateo", 3, "Nicolás A.", 4, "2026-09-19", "Buena ubicación y el dueño muy amable."),
    ],
  },
  {
    id: "terraza-del-rio",
    administrationId: "adm-pellegrini",
    name: "Terraza del Río",
    description:
      "Terraza en Puerto Norte con vista al Paraná y al puente Rosario-Victoria. Barra propia, deck de madera y salón vidriado para los días de frío. Para cócteles, presentaciones y fiestas de hasta 120 personas.",
    category: SpaceCategory.SOCIAL,
    capacity: 120,
    street: "Av. Estanislao López",
    number: "2620",
    city: "Rosario",
    province: "Santa Fe",
    active: true,
    ratingAverage: 4.6,
    ratingCount: 29,
    includedAmenities: ["Vista al río", "Barra propia", "Salón vidriado climatizado", "Ascensor"],
    images: images("terraza-del-rio", ["terrace", "terrace", "hall"]),
    services: [
      {
        id: "terraza-del-rio-cocktail",
        name: "Servicio de cóctel",
        description: "Finger food y bebidas durante cuatro horas.",
        priceUsd: 900,
      },
      {
        id: "terraza-del-rio-bar",
        name: "Barra de tragos",
        description: "Bartenders y barra libre de tragos clásicos.",
        priceUsd: 550,
      },
      {
        id: "terraza-del-rio-photo",
        name: "Fotografía",
        description: "Fotógrafo durante el evento y entrega digital.",
        priceUsd: 350,
      },
    ],
    packs: [
      {
        id: "terraza-del-rio-pack-sunset",
        name: "Pack Atardecer",
        description: "Servicio de cóctel y barra de tragos.",
        discount: 10,
        componentIds: ["terraza-del-rio-cocktail", "terraza-del-rio-bar"],
      },
    ],
    availability: [
      slot("terraza-del-rio", 1, "2026-11-19", "19:00", "23:00", 700),
      slot("terraza-del-rio", 2, "2026-11-21", "20:00", "03:00", 950, SlotStatus.RESERVED),
      slot("terraza-del-rio", 3, "2026-11-27", "19:00", "23:00", 700),
      slot("terraza-del-rio", 4, "2026-11-28", "20:00", "03:00", 950),
      slot("terraza-del-rio", 5, "2026-12-04", "20:00", "03:00", 1000, SlotStatus.RESERVED),
      slot("terraza-del-rio", 6, "2026-12-11", "20:00", "03:00", 1000),
    ],
    ratings: [
      rating("terraza-del-rio", 1, "Valentina C.", 5, "2026-10-24", "El atardecer sobre el río es increíble. Los invitados no paraban de sacar fotos."),
      rating("terraza-del-rio", 2, "Agustín F.", 4, "2026-10-02", "Muy linda para un cóctel de empresa. La barra, excelente."),
    ],
  },
  {
    id: "auditorio-orono",
    administrationId: "adm-orono",
    name: "Auditorio Oroño",
    description:
      "Auditorio con butacas en desnivel para 300 personas, escenario, pantalla LED y cabina de traducción. Sobre Bulevar Oroño, con foyer para acreditación y coffee break.",
    category: SpaceCategory.CONFERENCE,
    capacity: 300,
    street: "Bv. Oroño",
    number: "890",
    city: "Rosario",
    province: "Santa Fe",
    active: true,
    ratingAverage: 4.8,
    ratingCount: 17,
    includedAmenities: ["Pantalla LED", "Sonido y micrófonos", "Wi-Fi", "Cabina de traducción", "Foyer de acreditación"],
    images: images("auditorio-orono", ["auditorium", "auditorium", "meeting"]),
    services: [
      {
        id: "auditorio-orono-coffee",
        name: "Coffee break",
        description: "Café, jugos y medialunas para cada pausa.",
        priceUsd: 420,
      },
      {
        id: "auditorio-orono-streaming",
        name: "Transmisión en vivo",
        description: "Cámaras, operador y transmisión por internet.",
        priceUsd: 600,
      },
    ],
    packs: [],
    availability: [
      slot("auditorio-orono", 1, "2026-11-18", "09:00", "13:00", 600),
      slot("auditorio-orono", 2, "2026-11-18", "14:00", "18:00", 600, SlotStatus.RESERVED),
      slot("auditorio-orono", 3, "2026-11-25", "09:00", "18:00", 1100),
      slot("auditorio-orono", 4, "2026-12-02", "09:00", "13:00", 600),
      slot("auditorio-orono", 5, "2026-12-09", "09:00", "18:00", 1100),
    ],
    ratings: [
      rating("auditorio-orono", 1, "Laura D.", 5, "2026-10-21", "Organizamos un congreso de dos días y la técnica funcionó perfecto."),
      rating("auditorio-orono", 2, "Pablo M.", 5, "2026-09-30", "Excelente acústica y muy buena ubicación."),
    ],
  },
  {
    id: "sala-libertad",
    administrationId: "adm-orono",
    name: "Sala Ejecutiva Libertad",
    description:
      "Sala de reuniones en el piso 14 de Torre Libertad, en el microcentro, con mesa para 24 y formato aula para 40. Para capacitaciones, directorios y presentaciones a clientes.",
    category: SpaceCategory.CORPORATE,
    capacity: 40,
    street: "Córdoba",
    number: "1500",
    city: "Rosario",
    province: "Santa Fe",
    active: true,
    ratingAverage: 4.4,
    ratingCount: 12,
    includedAmenities: ["Proyector y pantalla", "Wi-Fi", "Pizarra", "Climatización"],
    images: images("sala-libertad", ["meeting", "meeting"]),
    services: [
      {
        id: "sala-libertad-coffee",
        name: "Coffee break",
        description: "Café, agua y algo dulce para 40 personas.",
        priceUsd: 120,
      },
      {
        id: "sala-libertad-lunch",
        name: "Almuerzo ejecutivo",
        description: "Menú de pasos con bebida.",
        priceUsd: 380,
      },
    ],
    packs: [],
    availability: [
      slot("sala-libertad", 1, "2026-11-17", "09:00", "13:00", 120),
      slot("sala-libertad", 2, "2026-11-17", "14:00", "18:00", 120),
      slot("sala-libertad", 3, "2026-11-19", "09:00", "18:00", 210, SlotStatus.RESERVED),
      slot("sala-libertad", 4, "2026-11-24", "09:00", "13:00", 120),
      slot("sala-libertad", 5, "2026-11-26", "09:00", "18:00", 210),
    ],
    ratings: [
      rating("sala-libertad", 1, "Gonzalo R.", 4, "2026-10-15", "Práctica y bien ubicada. El café podría ser mejor."),
      rating("sala-libertad", 2, "Mariana E.", 5, "2026-09-24", "Ideal para la capacitación de nuestro equipo."),
    ],
  },
  {
    id: "quinta-la-arboleda",
    administrationId: "adm-aromos",
    name: "Quinta La Arboleda",
    description:
      "Quinta en Roldán con pileta, quincho para 150 personas y cancha de fútbol. Para cumpleaños, fiestas de fin de año y jornadas de empresa al aire libre.",
    category: SpaceCategory.RECREATIONAL,
    capacity: 150,
    street: "Ruta 9 km",
    number: "315",
    city: "Roldán",
    province: "Santa Fe",
    active: true,
    ratingAverage: 4.3,
    ratingCount: 19,
    includedAmenities: ["Pileta", "Quincho con parrilla", "Cancha de fútbol", "Juegos para chicos"],
    images: images("quinta-la-arboleda", ["pool", "garden", "quincho"]),
    services: [
      {
        id: "quinta-la-arboleda-lifeguard",
        name: "Guardavidas",
        description: "Guardavidas durante el uso de la pileta.",
        priceUsd: 80,
      },
      {
        id: "quinta-la-arboleda-catering",
        name: "Catering de campo",
        description: "Choripanes, ensaladas y postre.",
        priceUsd: 750,
      },
    ],
    packs: [],
    availability: [
      slot("quinta-la-arboleda", 1, "2026-11-22", "10:00", "19:00", 1000),
      slot("quinta-la-arboleda", 2, "2026-11-29", "10:00", "19:00", 1000, SlotStatus.RESERVED),
      slot("quinta-la-arboleda", 3, "2026-12-06", "10:00", "19:00", 1050),
      slot("quinta-la-arboleda", 4, "2026-12-13", "10:00", "19:00", 1100),
      slot("quinta-la-arboleda", 5, "2026-12-18", "20:00", "03:00", 1200),
    ],
    ratings: [
      rating("quinta-la-arboleda", 1, "Ezequiel N.", 4, "2026-10-12", "Hicimos la jornada de la empresa. Mucho espacio verde y la pileta impecable."),
      rating("quinta-la-arboleda", 2, "Romina H.", 4, "2026-09-20", "Muy buena para cumpleaños infantiles. El camino de tierra cuesta un poco con lluvia."),
    ],
  },
];

// Same space before its owner completes the listing: no photos, no
// description and no published prices.
export const INCOMPLETE_SPACE: Space = {
  id: "salon-sin-completar",
  administrationId: "adm-pellegrini",
  name: "Salón Imperial",
  description: "",
  category: SpaceCategory.SOCIAL,
  capacity: 200,
  street: "Av. Pellegrini",
  number: "1234",
  city: "Rosario",
  province: "Santa Fe",
  active: true,
  ratingAverage: 0,
  ratingCount: 0,
  includedAmenities: [],
  images: [],
  services: [],
  packs: [],
  availability: [],
  ratings: [],
};

export function getSpaceById(id: string): Space | undefined {
  return SPACES.find((space) => space.id === id);
}

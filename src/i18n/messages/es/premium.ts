import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const premium: Translation<Messages["premium"]> = {
  title: "Premium",
  intro: "Todo lo necesario para planificar y viajar juntos es gratis. Premium te da más ayuda de Storbert y de la IA.",
  free: "Gratis",
  premium: "Premium",
  month: {
    title: "Este mes",
    resets: "Tus límites se renuevan el {date}.",
    ends: "Tu Premium termina el {date}.",
    used: "{used} de {limit} usados",
  },
  uses: {
    places: "Lugares que planifica Storbert",
    questions: "Preguntas a Storbert",
    reads: "Archivos y fotos leídos por la IA",
  },
  compare: {
    title: "Gratis y Premium",
    hint: "Solo gasta su límite quien pregunta, así que nadie más del viaje necesita Premium.",
    each: "Cada mes",
    rest: "Viajes, viajeros, dinero, documentos, equipaje, votaciones, uso sin conexión y recordatorios",
    included: "Incluido",
    places: "Cada lugar que planifica Storbert cuenta como uno. Los lugares y preguntas sin respuesta se devuelven.",
  },
  notForSale: "Premium todavía no está a la venta.",
  left: {
    places: {
      one: "Puedes planificar {count} lugar más este mes.",
      other: "Puedes planificar {count} lugares más este mes.",
    },
    questions: {
      one: "Puedes hacer {count} pregunta más este mes.",
      other: "Puedes hacer {count} preguntas más este mes.",
    },
  },
  seeLimits: "Ver tus límites",
  errors: {
    places: "Ya has usado todos los lugares de este mes. Tendrás más el {date}.",
    questions: "Ya has usado todas las preguntas a Storbert de este mes. Tendrás más el {date}.",
    fewerPlaces: {
      one: "Este plan tiene {asked} lugares y te queda {count} este mes. Elige menos o mira Premium en el menú de tu cuenta.",
      other: "Este plan tiene {asked} lugares y te quedan {count} este mes. Elige menos o mira Premium en el menú de tu cuenta.",
    },
  },
};

export default premium;

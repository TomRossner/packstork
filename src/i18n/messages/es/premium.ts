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
  member: {
    renews: "Tu Premium se renueva el {date}.",
    grace: "Google Play no pudo cobrar tu último pago y lo está intentando de nuevo. Actualiza tu forma de pago para conservar Premium.",
    hold: "Tu Premium está en espera porque Google Play no pudo cobrar el pago. Actualiza tu forma de pago para recuperarlo.",
    paused: "Tu Premium está en pausa. Puedes reanudarlo en Google Play.",
    pending: "Tu pago sigue en camino. Premium empieza cuando Google Play lo confirme.",
    manage: "Gestionar tu suscripción en Google Play",
  },
  buy: {
    button: "Conseguir Premium",
    buying: "Abriendo Google Play…",
    year: "{price} al año",
    month: "{price} al mes",
    renews: "Se renueva sola hasta que la canceles en Google Play. Si cancelas, conservas Premium hasta el final del tiempo que pagaste.",
    terms: "Condiciones de pago y reembolso",
    looking: "Consultando el precio…",
    inApp: "Puedes comprar Premium en la app de Packstork para Android. Después funciona en todos los dispositivos donde inicies sesión.",
    failed: "La compra no se completó. Inténtalo de nuevo.",
    unconfirmed: "Todavía no hemos podido confirmar tu compra. Vuelve a abrir esta página en unos minutos y no la compres dos veces.",
    otherAccount: "Esta suscripción de Google Play pertenece a otra cuenta de Packstork. Inicia sesión con ella para usarla.",
  },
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

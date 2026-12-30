import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const bookingImport: Translation<Messages["bookingImport"]> = {
  open: "Rellenar desde una confirmación",
  openHint: "Añade el PDF, una imagen o el correo y los datos se rellenan solos. Solo tienes que revisarlos.",
  byHand: "Rellenar a mano",
  file: "Confirmación, en PDF o imagen",
  paste: "O pega el correo",
  pastePlaceholder: "Pega aquí toda la confirmación",
  privacy: "Una IA lee la confirmación para rellenar los datos. Packstork no guarda ni el archivo ni el texto.",
  read: "Leer",
  reading: "Leyendo…",
  wait: "Puede tardar hasta 45 segundos.",
  found: {
    one: "{count} reserva encontrada",
    other: "{count} reservas encontradas",
  },
  check: "Revisa los datos antes de añadirlos.",
  choose: "Añadir {name}",
  done: "Listo",
  missing: "Faltan datos. Complétalos para añadirla.",
  already: "Esto ya está reservado en el viaje.",
  outside: "Estas fechas quedan fuera del viaje.",
  replace: "Sustituir la idea {idea}",
  add: {
    one: "Añadir {count} reserva",
    other: "Añadir {count} reservas",
  },
  adding: "Añadiendo…",
  added: "Añadida",
  again: "Leer otra confirmación",
  errors: {
    empty: "Primero elige un archivo o pega el correo.",
    failed: "No se pudo leer esta confirmación. Inténtalo de nuevo o rellénala a mano.",
    nothing: "No se encontró ninguna reserva. Comprueba que sea la confirmación completa o rellénala a mano.",
    save: "No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.",
    some: "Algunas reservas no se añadieron. Mira las marcadas arriba.",
  },
};

export default bookingImport;

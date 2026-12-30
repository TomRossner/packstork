import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const bookingImport: Translation<Messages["bookingImport"]> = {
  open: "Rellenar desde una confirmación",
  openHint: "Añade el PDF, una imagen o el correo y los datos se rellenan solos. Solo tienes que revisarlos.",
  byHand: "Rellenar a mano",
  file: "Confirmaciones, en PDF o imagen",
  chooseFiles: "Elige archivos o suéltalos aquí",
  moreFiles: "Añadir otro archivo",
  fileLimit: "PDF o imágenes, hasta 5 MB cada uno. {count} archivos como máximo.",
  removeFile: "Quitar {name}",
  pasted: "el correo pegado",
  paste: "O pega el correo",
  pastePlaceholder: "Pega aquí toda la confirmación",
  privacy: "Una IA lee la confirmación para rellenar los datos. Packstork no guarda ni el archivo ni el texto, salvo que elijas guardar el archivo.",
  read: "Leer",
  reading: "Leyendo…",
  readingOf: "Leyendo {at} de {of}…",
  wait: "Puede tardar hasta 45 segundos por confirmación.",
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
  keep: {
    label: {
      one: "Guardar este archivo en Documentos",
      other: "Guardar estos {count} archivos en Documentos",
    },
    hint: "Todos los del viaje pueden abrirlo. La confirmación de un vuelo aparece junto al vuelo desde el día anterior.",
  },
  start: {
    title: "¿Ya reservaste un vuelo o alojamiento?",
    body: "Sube las confirmaciones y Storbert rellena los datos.",
    newBody: "Sube las confirmaciones y Storbert rellena el viaje y sus reservas.",
    open: "Añadir confirmaciones",
    check: "Se añadirán al crear el viaje. Revisa antes los datos.",
    endMissing: "Tus reservas solo indican cuándo empieza el viaje. Elige también cuándo termina.",
    unread: "Primero lee la confirmación o quítala.",
    tripName: "{place}, {month}",
  },
  errors: {
    unkept: "Las reservas se añadieron, pero no se pudo guardar {names}. Añádelo en Documentos.",
    tooMany: "Puedes añadir {count} archivos a la vez.",
    skipped: "No se pudo leer nada de: {names}",
    empty: "Primero elige un archivo o pega el correo.",
    failed: "No se pudo leer esta confirmación. Inténtalo de nuevo o rellénala a mano.",
    nothing: "No se encontró ninguna reserva. Comprueba que sea la confirmación completa o rellénala a mano.",
    save: "No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.",
    some: "Algunas reservas no se añadieron. Mira las marcadas arriba.",
  },
};

export default bookingImport;

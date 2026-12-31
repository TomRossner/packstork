import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const offline: Translation<Messages["offline"]> = {
  title: "Tus viajes, sin conexión",
  intro: "Estás sin conexión. Esta es la copia de tus viajes actuales y próximos guardada en este dispositivo. Ya puedes añadir gastos; lo demás se puede cambiar cuando vuelvas a tener conexión.",
  saved: "Guardado {time}",
  back: "Todos los viajes",
  stays: "Alojamientos",
  documents: "Documentos",
  travelers: "Viajeros",
  nothing: "No hay viajes guardados en este dispositivo.",
  none: "No hay documentos guardados.",
  retry: "Reintentar",
  confirmation: "Confirmación: {code}",
  seats: "Asientos: {seats}",
  arrives: "llega a las {time}",
  checkIn: "Entrada: {name}",
  checkOut: "Salida: {name}",
  allDay: "Todo el día",
  expense: {
    add: "Añadir un gasto",
    hint: "Se guarda en este dispositivo y se añade al viaje cuando abras Packstork con conexión.",
    title: "Título",
    amount: "Importe",
    currency: "Moneda",
    date: "Fecha",
    category: "Categoría",
    paidBy: "Pagado por",
    sharedBy: "A partes iguales entre",
    notes: "Notas",
    save: "Guardar gasto",
    cancel: "Cancelar",
    waiting: "Pendientes de enviar",
    remove: "Quitar",
    missing: "Escribe un título y un importe, y elige al menos a una persona.",
    notSaved: "No se pudo guardar en este dispositivo. Inténtalo de nuevo.",
  },
};

export default offline;

import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const search: Translation<Messages["search"]> = {
  open: "Buscar",
  title: "Buscar en el viaje",
  placeholder: "Código de reserva, plan, documento…",
  clear: "Borrar la búsqueda",
  hint: "Encuentra cualquier cosa de este viaje: códigos de reserva, planes, alojamientos, documentos, gastos, tareas, comentarios y lo que llevas en el equipaje.",
  loading: "Cargando el viaje…",
  failed: "No se ha podido cargar el viaje. Comprueba tu conexión.",
  noMatch: "Nada en este viaje coincide con “{query}”.",
  count: {
    one: "{count} resultado",
    other: "{count} resultados",
  },
  more: "Estos son los primeros {count}. Escribe más para acotar la búsqueda.",
  comment: "Comentario de {name} en {title}",
  fields: {
    code: "Confirmación",
    seats: "Asientos",
    notes: "Notas",
    who: "Viajeros",
    address: "Dirección",
    phone: "Teléfono",
    number: "Número",
    options: "Opciones",
  },
};

export default search;

import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const comments: Translation<Messages["comments"]> = {
  title: "Comentarios",
  count: {
    one: "{count} comentario",
    other: "{count} comentarios",
  },
  add: "Añadir un comentario",
  placeholder: "Escribe un comentario",
  send: "Enviar",
  delete: "Eliminar el comentario de {name}",
  confirmDelete: "¿Eliminar este comentario?",
  justNow: "ahora mismo",
  errors: {
    empty: "Escribe algo primero.",
    long: "No pases de {max} caracteres.",
    gone: "Esto ya no está en el viaje.",
    deleted: "Este comentario ya no está.",
    notYours: "Solo quien lo escribió o un admin puede eliminarlo.",
  },
};

export default comments;

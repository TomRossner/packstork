import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const report: Translation<Messages["report"]> = {
  title: "Informar de un problema",
  intro: "Cuéntanos qué ha fallado o qué echas en falta.",
  what: "¿Qué ha pasado?",
  placeholder: "Qué estabas haciendo y qué esperabas",
  note: "También recibimos la página en la que estás, tu navegador y tu idioma. No incluyas contraseñas ni números de documentos.",
  send: "Enviar",
  thanksTitle: "Gracias",
  thanks: "Hemos recibido tu mensaje. Si tienes cuenta y necesitamos saber más, te escribiremos a su correo.",
  errors: {
    empty: "Describe el problema en pocas palabras.",
    tooMany: "Has enviado varios mensajes en la última hora. Inténtalo más tarde.",
  },
};

export default report;

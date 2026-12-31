import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const offlineExpenses: Translation<Messages["offlineExpenses"]> = {
  sent: {
    one: "El gasto que añadiste sin conexión ya está en el viaje.",
    other: "Los {count} gastos que añadiste sin conexión ya están en el viaje.",
  },
  failed: "No se añadió {title} ({amount})",
  discard: "Quitar",
  dismiss: "Cerrar",
  errors: {
    unreadable: "No se pudo leer algún dato. Vuelve a añadirlo en el viaje.",
    notOnTrip: "Ya no formas parte de ese viaje.",
  },
};

export default offlineExpenses;

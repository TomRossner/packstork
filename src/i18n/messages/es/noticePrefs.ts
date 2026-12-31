import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const noticePrefs: Translation<Messages["noticePrefs"]> = {
  title: "Notificaciones",
  hint: "Elige de qué quieres enterarte. Las invitaciones siempre te llegan.",
  save: "Guardar notificaciones",
  saved: "Guardado",
  groups: {
    legend: "Avisarme de",
    plans: {
      title: "Planes y reservas",
      hint: "Cambios en el itinerario, alojamientos, vuelos, documentos y seguros.",
    },
    money: {
      title: "Dinero",
      hint: "Gastos nuevos, pagos y quién salda cuentas en conjunto.",
    },
    votes: {
      title: "Votaciones y comentarios",
      hint: "Votaciones del grupo y sobre planes de viaje, y comentarios.",
    },
    people: {
      title: "Viajeros",
      hint: "Quién se une, a quién se añade y quién se va.",
    },
    reminders: {
      title: "Recordatorios para ti",
      hint: "Tus tareas, la facturación, cambios de la aerolínea en tus vuelos, cosas que llevar y dinero que debes.",
    },
  },
  alerts: {
    legend: "Alertas en mi teléfono y ordenador",
    now: {
      title: "Al momento",
      hint: "Una alerta cada vez que pasa algo.",
    },
    daily: {
      title: "Una vez al día",
      hint: "Una sola alerta hacia las 18:00 con todo lo nuevo. Los recordatorios y las invitaciones llegan al momento.",
    },
  },
  mute: {
    title: "Viajes silenciados",
    hint: "Un viaje silenciado no te envía novedades. Los recordatorios para ti siguen llegando.",
  },
};

export default noticePrefs;

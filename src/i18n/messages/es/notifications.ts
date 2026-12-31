import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const notifications: Translation<Messages["notifications"]> = {
  someone: "Un viajero",
  someoneLower: "un viajero",
  theTrip: "el viaje",
  joined: {
    title: "Nuevo viajero",
    body: "{name} se unió a {trip}.",
  },
  guestAdded: {
    title: "Nuevo viajero",
    body: "{name} añadió a {guest} a {trip}.",
  },
  guestLinked: {
    title: "Te han vinculado con {guest}",
    body: "{name} vinculó a {guest} con tu cuenta. Sus gastos, asientos y maletas ahora son tuyos.",
  },
  householdSaved: {
    title: "Saldáis cuentas juntos",
    body: "{name} juntó a {people}. Ahora tienen un solo saldo.",
  },
  householdSplit: {
    title: "Cuentas por separado",
    body: "{name} hizo que {people} vuelvan a saldar cuentas por separado.",
  },
  payReminder: {
    title: "Debes {amount} a {name}",
    body: "Un recordatorio amistoso para saldar cuentas de {trip}.",
  },
  pollCreated: {
    title: "Nueva votación",
    body: "{name} pregunta: {question}",
  },
  pollDecided: {
    title: "Votación decidida",
    body: "{name} eligió {option} para «{question}»",
  },
  commentAdded: {
    title: "Nuevo comentario en {item}",
    body: "{name}: «{comment}»",
  },
  madeAdmin: {
    title: "Ahora eres admin",
    body: "{name} te hizo admin. Viaje: {trip}.",
  },
  leftTrip: {
    title: "Un viajero se fue",
    body: "{name} salió del viaje: {trip}.",
  },
  invited: {
    title: "Invitación a un viaje",
    body: "Te invitaron a {trip}.",
  },
  planVoted: {
    title: "Nuevo voto en tus planes",
    body: "{name} ha votado.",
  },
  planVotedComment: {
    title: "Nuevo voto en tus planes",
    body: "{name} ha votado: «{comment}»",
  },
  planCommented: {
    title: "Nuevo comentario en tus planes",
    body: "{name}: «{comment}»",
  },
  votersInvited: {
    title: "Ya hay plan elegido",
    body: "{name} eligió un plan. Puedes unirte a {trip}.",
  },
  plannedAdded: {
    title: "Coste previsto añadido",
    body: "{name} añadió {item}.",
  },
  budgetRowAdded: {
    title: "Coste previsto añadido",
    body: "{name} añadió {item} desde una hoja de presupuesto.",
  },
  budgetImported: {
    title: "Hoja de presupuesto importada",
    body: {
      one: "{name} importó {count} tabla de presupuesto.",
      other: "{name} importó {count} tablas de presupuesto.",
    },
  },
  documentAdded: {
    title: "Documento añadido",
    body: "{name} añadió {item}.",
  },
  documentUpdated: {
    title: "Documento actualizado",
    body: "{name} actualizó {item}.",
  },
  documentRemoved: {
    title: "Documento quitado",
    body: "{name} quitó {item}.",
  },
  expenseAdded: {
    title: "Gasto añadido",
    body: "{name} añadió {item}.",
  },
  expenseUpdated: {
    title: "Gasto actualizado",
    body: "{name} actualizó {item}.",
  },
  expenseRemoved: {
    title: "Gasto quitado",
    body: "{name} quitó {item}.",
  },
  expensePaid: {
    title: "Gasto marcado como pagado",
    body: "{name} marcó {item} como pagado.",
  },
  expenseUnpaid: {
    title: "Gasto marcado como no pagado",
    body: "{name} marcó {item} como no pagado.",
  },
  settlement: {
    title: "Pago registrado",
    body: "{name} pagó a {to}.",
  },
  insuranceAdded: {
    title: "Seguro añadido",
    body: "{name} añadió {item}.",
  },
  insuranceUpdated: {
    title: "Seguro actualizado",
    body: "{name} actualizó {item}.",
  },
  insuranceRemoved: {
    title: "Seguro quitado",
    body: "{name} quitó {item}.",
  },
  transportAdded: {
    title: "Transporte añadido",
    body: "{name} añadió {item}.",
  },
  transportUpdated: {
    title: "Transporte actualizado",
    body: "{name} actualizó {item}.",
  },
  transportRemoved: {
    title: "Transporte eliminado",
    body: "{name} eliminó {item}.",
  },
  flightAdded: {
    title: "Vuelo añadido",
    body: "{name} añadió {item}.",
  },
  flightsAdded: {
    title: "Vuelos añadidos",
    body: "{name} añadió {item}.",
  },
  flightUpdated: {
    title: "Vuelo actualizado",
    body: "{name} actualizó {item}.",
  },
  flightRemoved: {
    title: "Vuelo quitado",
    body: "{name} quitó {item}.",
  },
  flightChanged: {
    title: "Cambios en {item}",
    body: "{route}: {changes}.",
  },
  checkIn: {
    title: "Hora de facturar: {item}",
    body: "{route} sale el {when}. La facturación online suele estar abierta ya.",
  },
  checkInWithCode: {
    title: "Hora de facturar: {item}",
    body: "{route} sale el {when}. Número de confirmación: {code}.",
  },
  stayAdded: {
    title: "Alojamiento añadido",
    body: "{name} añadió {item}.",
  },
  stayUpdated: {
    title: "Alojamiento actualizado",
    body: "{name} actualizó {item}.",
  },
  stayRemoved: {
    title: "Alojamiento quitado",
    body: "{name} quitó {item}.",
  },
  tripDates: {
    title: "Cambiaron las fechas del viaje",
    body: "{name} cambió las fechas de {trip}: {when}.",
  },
  destinationAdded: {
    title: "Destino añadido",
    body: "{name} añadió {item}.",
  },
  destinationUpdated: {
    title: "Destino actualizado",
    body: "{name} actualizó {item}.",
  },
  destinationRemoved: {
    title: "Destino quitado",
    body: "{name} quitó {item}.",
  },
  planAdded: {
    title: "Agenda actualizada",
    body: {
      one: "{name} añadió {item}.",
      other: "{name} añadió {item} en {count} días.",
    },
  },
  planUpdated: {
    title: "Agenda actualizada",
    body: {
      one: "{name} actualizó {item}.",
      other: "{name} actualizó {item} en {count} días.",
    },
  },
  planRemoved: {
    title: "Agenda actualizada",
    body: "{name} quitó {item}.",
  },
  assistantApplied: {
    title: "Viaje actualizado",
    body: "{name} añadió {item} desde Pregunta a Storbert.",
  },
  assistantRemoved: {
    title: "Viaje actualizado",
    body: "{name} quitó {removed} con Storbert.",
  },
  assistantSwapped: {
    title: "Viaje actualizado",
    body: "{name} añadió {item} y quitó {removed} con Storbert.",
  },
  taskAdded: {
    title: "Pendiente añadido",
    body: "{name} añadió {item}.",
  },
  taskAssigned: {
    title: "Tienes un pendiente nuevo",
    body: "{name} te asignó un pendiente: {item}.",
  },
  taskDue: {
    title: "{item}",
    body: {
      zero: "Recordatorio: {trip} empieza hoy.",
      one: "Recordatorio: {trip} empieza mañana.",
      other: "Recordatorio: {trip} empieza en {count} días.",
    },
  },
  taskEarly: {
    title: "{item}",
    body: {
      one: "Vence el {date}. {trip} empieza mañana.",
      other: "Vence el {date}. {trip} empieza en {count} días.",
    },
  },
  taskDayOne: {
    title: "Aún pendiente: {item}",
    body: "{trip} empieza hoy.",
  },
  bringAsked: {
    title: "{name} te pide que lleves algo",
    body: "Para todo el grupo: {item}.",
  },
  summary: {
    title: "Hoy en {trips}",
    body: {
      one: "{count} notificación nueva.",
      other: "{count} notificaciones nuevas.",
    },
  },
  summaryPlain: {
    title: "Hoy en Packstork",
    body: {
      one: "{count} notificación nueva.",
      other: "{count} notificaciones nuevas.",
    },
  },
  bell: {
    label: "Notificaciones",
    labelUnread: "Notificaciones, {count} sin leer",
    fresh: "{count} nuevas",
    close: "Cerrar notificaciones",
    settings: "Elegir qué recibes",
    caughtUp: "Estás al día",
    caughtUpHint: "Aquí aparecerán invitaciones, cambios y recordatorios.",
    new: "Nuevas",
    earlier: "Anteriores",
    pushReady: "Las alertas están activadas en este dispositivo.",
    pushDenied: "Las notificaciones están bloqueadas en la configuración del navegador.",
    pushUnsupported: "Este navegador no puede mostrar alertas.",
    pushOffer: "Recibe alertas en este dispositivo, incluso con Packstork cerrado.",
    turnOn: "Activar",
    turnOff: "Desactivar",
    justNow: "ahora",
  },
  passportExpired: {
    title: "Renueva tu pasaporte antes de {trip}",
    body: "Es válido hasta el {date}, antes de que acabe el viaje. Renovarlo puede tardar meses, así que empieza pronto.",
  },
  passportSoon: {
    title: "Revisa tu pasaporte para {trip}",
    body: "Es válido hasta el {date}. Muchos países piden 6 meses de validez después del viaje, y renovarlo puede tardar meses.",
  },
  passportDate: {
    title: "Tu pasaporte caduca el {date}",
    body: "Renovarlo puede tardar meses, así que conviene empezar antes de tu próximo viaje.",
  },
  taskToday: {
    title: "{item}",
    body: "Vence hoy, durante {trip}.",
  },
  taskOnTrip: {
    title: "{item}",
    body: "Vence el {date}, durante {trip}.",
  },
};

export default notifications;

import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const today: Translation<Messages["today"]> = {
  title: "Hoy",
  dayOf: "Día {day} de {total}",
  next: "Lo próximo: {title} a las {time}, en {wait}",
  free: "Nada planeado para hoy. Disfruta del día libre.",
  allDay: "Todo el día",
  now: "Ahora",
  tonight: "Esta noche",
  nextFlight: "Tu próximo vuelo",
  departsIn: "Sale en {wait}",
  checkInWith: "Facturar con {airline}",
  checkInHint: "La facturación online suele estar abierta ya. Este enlace abre la web de la aerolínea.",
  checkInSoon: "la facturación online suele abrir en {wait}",
  checkIn: "Entrada en {name}",
  checkOut: "Salida de {name}",
  airport: "Aeropuerto {code}",
  flight: "Tu vuelo",
  flights: "Tus vuelos",
  seats: "Asientos {seats}",
  confirmation: "Confirmación {code}",
  allTickets: "Billetes para todos tus vuelos",
  addTicket: "Añadir un billete",
  newTab: "se abre en otra pestaña",
  brightness: "Sube el brillo de la pantalla para escanearlo.",
  previousTicket: "Billete anterior",
  nextTicket: "Billete siguiente",
  zoom: "Ampliar o reducir",
  yourTicket: "Tu billete",
};

export default today;

import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const today: Translation<Messages["today"]> = {
  title: "Aujourd'hui",
  dayOf: "Jour {day} sur {total}",
  next: "Ensuite : {title} à {time}, dans {wait}",
  free: "Rien de prévu aujourd'hui. Profitez de cette journée libre.",
  allDay: "Toute la journée",
  now: "Maintenant",
  tonight: "Ce soir",
  nextFlight: "Votre prochain vol",
  departsIn: "Départ dans {wait}",
  checkInWith: "S'enregistrer chez {airline}",
  checkInHint: "L'enregistrement en ligne est en général déjà ouvert. Ce lien ouvre le site de la compagnie.",
  checkInSoon: "l'enregistrement en ligne ouvre en général dans {wait}",
  checkIn: "Arrivée à {name}",
  checkOut: "Départ de {name}",
  airport: "Aéroport {code}",
  flight: "Votre vol",
  flights: "Vos vols",
  seats: "Sièges {seats}",
  confirmation: "Confirmation {code}",
  allTickets: "Billets pour tous vos vols",
  addTicket: "Ajouter un billet",
  newTab: "s'ouvre dans un nouvel onglet",
  brightness: "Augmentez la luminosité de l'écran pour le scanner.",
  previousTicket: "Billet précédent",
  nextTicket: "Billet suivant",
  zoom: "Agrandir ou réduire",
  yourTicket: "Votre billet",
};

export default today;

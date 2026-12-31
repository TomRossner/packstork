import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const offline: Translation<Messages["offline"]> = {
  title: "Vos voyages, hors ligne",
  intro: "Vous êtes hors ligne. Voici la copie de vos voyages en cours et à venir enregistrée sur cet appareil. Vous pouvez déjà ajouter des dépenses ; le reste pourra être modifié au retour de la connexion.",
  saved: "Enregistré {time}",
  back: "Tous les voyages",
  stays: "Hébergements",
  documents: "Documents",
  travelers: "Voyageurs",
  nothing: "Aucun voyage n'est enregistré sur cet appareil.",
  none: "Aucun document enregistré.",
  retry: "Réessayer",
  confirmation: "Confirmation : {code}",
  seats: "Places : {seats}",
  arrives: "arrivée à {time}",
  checkIn: "Arrivée : {name}",
  checkOut: "Départ : {name}",
  allDay: "Toute la journée",
  expense: {
    add: "Ajouter une dépense",
    hint: "Elle est enregistrée sur cet appareil et ajoutée au voyage quand vous ouvrez Packstork avec une connexion.",
    title: "Titre",
    amount: "Montant",
    currency: "Devise",
    date: "Date",
    category: "Catégorie",
    paidBy: "Payé par",
    sharedBy: "À parts égales entre",
    notes: "Notes",
    save: "Enregistrer la dépense",
    cancel: "Annuler",
    waiting: "En attente d'envoi",
    remove: "Retirer",
    missing: "Indiquez un titre et un montant, et choisissez au moins une personne.",
    notSaved: "Impossible de l'enregistrer sur cet appareil. Réessayez.",
  },
};

export default offline;

import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const notifications: Translation<Messages["notifications"]> = {
  someone: "Un voyageur",
  someoneLower: "un voyageur",
  theTrip: "le voyage",
  joined: {
    title: "Nouveau voyageur",
    body: "{name} a rejoint {trip}.",
  },
  guestAdded: {
    title: "Nouveau voyageur",
    body: "{name} a ajouté {guest} à {trip}.",
  },
  guestLinked: {
    title: "Vous êtes associé à {guest}",
    body: "{name} a associé {guest} à votre compte. Ses dépenses, sièges et bagages sont maintenant les vôtres.",
  },
  householdSaved: {
    title: "Règlement commun",
    body: "{name} a réuni {people}. Ils ont maintenant un seul solde.",
  },
  householdSplit: {
    title: "Règlement séparé",
    body: "{name} a de nouveau séparé les comptes de {people}.",
  },
  payReminder: {
    title: "Vous devez {amount} à {name}",
    body: "Petit rappel pour régler vos comptes de {trip}.",
  },
  pollCreated: {
    title: "Nouveau vote",
    body: "{name} demande : {question}",
  },
  pollDecided: {
    title: "Le vote est décidé",
    body: "{name} a choisi {option} pour « {question} »",
  },
  commentAdded: {
    title: "Nouveau commentaire sur {item}",
    body: "{name} : « {comment} »",
  },
  madeAdmin: {
    title: "Vous êtes maintenant admin",
    body: "{name} vous a nommé admin. Voyage : {trip}.",
  },
  leftTrip: {
    title: "Un voyageur est parti",
    body: "{name} a quitté le voyage : {trip}.",
  },
  invited: {
    title: "Invitation à un voyage",
    body: "Vous êtes invité à {trip}.",
  },
  planVoted: {
    title: "Nouveau vote sur vos plans",
    body: "{name} a voté.",
  },
  planVotedComment: {
    title: "Nouveau vote sur vos plans",
    body: "{name} a voté : « {comment} »",
  },
  planCommented: {
    title: "Nouveau commentaire sur vos plans",
    body: "{name} : « {comment} »",
  },
  votersInvited: {
    title: "Un plan a été choisi",
    body: "{name} a choisi un plan. Vous pouvez rejoindre {trip}.",
  },
  plannedAdded: {
    title: "Coût prévu ajouté",
    body: "{name} a ajouté {item}.",
  },
  budgetRowAdded: {
    title: "Coût prévu ajouté",
    body: "{name} a ajouté {item} depuis une feuille de budget.",
  },
  budgetImported: {
    title: "Feuille de budget importée",
    body: {
      one: "{name} a importé {count} tableau de budget.",
      other: "{name} a importé {count} tableaux de budget.",
    },
  },
  documentAdded: {
    title: "Document ajouté",
    body: "{name} a ajouté {item}.",
  },
  documentUpdated: {
    title: "Document modifié",
    body: "{name} a modifié {item}.",
  },
  documentRemoved: {
    title: "Document retiré",
    body: "{name} a retiré {item}.",
  },
  expenseAdded: {
    title: "Dépense ajoutée",
    body: "{name} a ajouté {item}.",
  },
  expenseUpdated: {
    title: "Dépense modifiée",
    body: "{name} a modifié {item}.",
  },
  expenseRemoved: {
    title: "Dépense retirée",
    body: "{name} a retiré {item}.",
  },
  expensePaid: {
    title: "Dépense marquée payée",
    body: "{name} a marqué {item} comme payé.",
  },
  expenseUnpaid: {
    title: "Dépense marquée non payée",
    body: "{name} a marqué {item} comme non payé.",
  },
  settlement: {
    title: "Remboursement enregistré",
    body: "{name} a payé {to}.",
  },
  insuranceAdded: {
    title: "Assurance ajoutée",
    body: "{name} a ajouté {item}.",
  },
  insuranceUpdated: {
    title: "Assurance modifiée",
    body: "{name} a modifié {item}.",
  },
  insuranceRemoved: {
    title: "Assurance retirée",
    body: "{name} a retiré {item}.",
  },
  transportAdded: {
    title: "Transport ajouté",
    body: "{name} a ajouté {item}.",
  },
  transportUpdated: {
    title: "Transport modifié",
    body: "{name} a modifié {item}.",
  },
  transportRemoved: {
    title: "Transport supprimé",
    body: "{name} a supprimé {item}.",
  },
  flightAdded: {
    title: "Vol ajouté",
    body: "{name} a ajouté {item}.",
  },
  flightsAdded: {
    title: "Vols ajoutés",
    body: "{name} a ajouté {item}.",
  },
  flightUpdated: {
    title: "Vol modifié",
    body: "{name} a modifié {item}.",
  },
  flightRemoved: {
    title: "Vol retiré",
    body: "{name} a retiré {item}.",
  },
  flightChanged: {
    title: "{item} a changé",
    body: "{route} : {changes}.",
  },
  checkIn: {
    title: "C'est le moment de s'enregistrer : {item}",
    body: "{route} part le {when}. L'enregistrement en ligne est en général déjà ouvert.",
  },
  checkInWithCode: {
    title: "C'est le moment de s'enregistrer : {item}",
    body: "{route} part le {when}. Numéro de confirmation : {code}.",
  },
  stayAdded: {
    title: "Hébergement ajouté",
    body: "{name} a ajouté {item}.",
  },
  stayUpdated: {
    title: "Hébergement modifié",
    body: "{name} a modifié {item}.",
  },
  stayRemoved: {
    title: "Hébergement retiré",
    body: "{name} a retiré {item}.",
  },
  tripDates: {
    title: "Les dates du voyage ont changé",
    body: "{name} a changé les dates de {trip} : {when}.",
  },
  destinationAdded: {
    title: "Destination ajoutée",
    body: "{name} a ajouté {item}.",
  },
  destinationUpdated: {
    title: "Destination modifiée",
    body: "{name} a modifié {item}.",
  },
  destinationRemoved: {
    title: "Destination retirée",
    body: "{name} a retiré {item}.",
  },
  planAdded: {
    title: "Programme mis à jour",
    body: {
      one: "{name} a ajouté {item}.",
      other: "{name} a ajouté {item} sur {count} jours.",
    },
  },
  planUpdated: {
    title: "Programme mis à jour",
    body: {
      one: "{name} a modifié {item}.",
      other: "{name} a modifié {item} sur {count} jours.",
    },
  },
  planRemoved: {
    title: "Programme mis à jour",
    body: "{name} a retiré {item}.",
  },
  assistantApplied: {
    title: "Voyage mis à jour",
    body: "{name} a ajouté {item} depuis Demander à Storbert.",
  },
  assistantRemoved: {
    title: "Voyage mis à jour",
    body: "{name} a retiré {removed} avec Storbert.",
  },
  assistantSwapped: {
    title: "Voyage mis à jour",
    body: "{name} a ajouté {item} et retiré {removed} avec Storbert.",
  },
  taskAdded: {
    title: "Tâche ajoutée",
    body: "{name} a ajouté {item}.",
  },
  taskAssigned: {
    title: "Nouvelle tâche pour vous",
    body: "{name} vous a confié une tâche : {item}.",
  },
  taskDue: {
    title: "{item}",
    body: {
      zero: "Rappel : {trip} commence aujourd’hui.",
      one: "Rappel : {trip} commence demain.",
      other: "Rappel : {trip} commence dans {count} jours.",
    },
  },
  taskEarly: {
    title: "{item}",
    body: {
      one: "Pour le {date}. {trip} commence demain.",
      other: "Pour le {date}. {trip} commence dans {count} jours.",
    },
  },
  taskDayOne: {
    title: "Toujours à faire : {item}",
    body: "{trip} commence aujourd’hui.",
  },
  bringAsked: {
    title: "{name} vous demande d'apporter quelque chose",
    body: "Pour tout le groupe : {item}.",
  },
  summary: {
    title: "Aujourd'hui : {trips}",
    body: {
      one: "{count} nouvelle notification.",
      other: "{count} nouvelles notifications.",
    },
  },
  summaryPlain: {
    title: "Aujourd'hui sur Packstork",
    body: {
      one: "{count} nouvelle notification.",
      other: "{count} nouvelles notifications.",
    },
  },
  bell: {
    label: "Notifications",
    labelUnread: "Notifications, {count} non lues",
    fresh: "{count} nouvelles",
    close: "Fermer les notifications",
    settings: "Choisir ce que vous recevez",
    caughtUp: "Vous êtes à jour",
    caughtUpHint: "Les invitations, changements et rappels apparaîtront ici.",
    new: "Nouvelles",
    earlier: "Plus tôt",
    pushReady: "Les alertes sont activées sur cet appareil.",
    pushDenied: "Les notifications sont bloquées dans les réglages du navigateur.",
    pushUnsupported: "Ce navigateur ne peut pas afficher d'alertes.",
    pushOffer: "Recevez des alertes sur cet appareil, même quand Packstork est fermé.",
    turnOn: "Activer",
    turnOff: "Désactiver",
    justNow: "à l'instant",
  },
  passportExpired: {
    title: "Renouvelez votre passeport avant {trip}",
    body: "Il est valable jusqu'au {date}, avant la fin du voyage. Le renouvellement peut prendre des mois, alors commencez bientôt.",
  },
  passportSoon: {
    title: "Vérifiez votre passeport pour {trip}",
    body: "Il est valable jusqu'au {date}. Beaucoup de pays exigent 6 mois de validité après le voyage, et le renouvellement peut prendre des mois.",
  },
  passportDate: {
    title: "Votre passeport expire le {date}",
    body: "Le renouvellement peut prendre des mois, mieux vaut commencer avant votre prochain voyage.",
  },
  taskToday: {
    title: "{item}",
    body: "Pour aujourd’hui, pendant {trip}.",
  },
  taskOnTrip: {
    title: "{item}",
    body: "Pour le {date}, pendant {trip}.",
  },
};

export default notifications;

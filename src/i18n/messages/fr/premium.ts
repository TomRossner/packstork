import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const premium: Translation<Messages["premium"]> = {
  title: "Premium",
  intro: "Tout ce qu'il faut pour organiser un voyage et partir ensemble est gratuit. Premium vous donne plus d'aide de Storbert et de l'IA.",
  free: "Gratuit",
  premium: "Premium",
  month: {
    title: "Ce mois-ci",
    resets: "Vos quotas repartent à zéro le {date}.",
    ends: "Votre Premium se termine le {date}.",
    used: "{used} sur {limit} utilisés",
  },
  uses: {
    places: "Lieux planifiés par Storbert",
    questions: "Questions à Storbert",
    reads: "Fichiers et photos lus par l'IA",
  },
  compare: {
    title: "Gratuit et Premium",
    hint: "Seule la personne qui demande utilise son quota : personne d'autre n'a besoin de Premium.",
    each: "Chaque mois",
    rest: "Voyages, voyageurs, argent, documents, bagages, votes, mode hors ligne et rappels",
    included: "Inclus",
    places: "Chaque lieu planifié par Storbert compte pour un. Les lieux et questions restés sans réponse vous sont rendus.",
  },
  notForSale: "Premium n'est pas encore en vente.",
  member: {
    renews: "Votre Premium se renouvelle le {date}.",
    grace: "Google Play n'a pas pu encaisser votre dernier paiement et réessaie. Mettez à jour votre moyen de paiement pour garder Premium.",
    hold: "Votre Premium est suspendu, car Google Play n'a pas pu encaisser le paiement. Mettez à jour votre moyen de paiement pour le retrouver.",
    paused: "Votre Premium est en pause. Vous pouvez le reprendre dans Google Play.",
    pending: "Votre paiement est en cours. Premium commencera dès que Google Play l'aura confirmé.",
    manage: "Gérer votre abonnement dans Google Play",
  },
  buy: {
    button: "Passer à Premium",
    buying: "Ouverture de Google Play…",
    year: "{price} par an",
    month: "{price} par mois",
    renews: "L'abonnement se renouvelle tout seul jusqu'à ce que vous l'annuliez dans Google Play. Si vous l'annulez, vous gardez Premium jusqu'à la fin de la période payée.",
    terms: "Conditions de paiement et de remboursement",
    looking: "Recherche du prix…",
    inApp: "Vous pouvez acheter Premium dans l'application Packstork pour Android. Il fonctionne ensuite partout où vous vous connectez.",
    failed: "L'achat n'a pas abouti. Veuillez réessayer.",
    unconfirmed: "Nous n'avons pas encore pu confirmer votre achat. Rouvrez cette page dans quelques minutes, sans acheter une deuxième fois.",
    otherAccount: "Cet abonnement Google Play appartient à un autre compte Packstork. Connectez-vous avec ce compte pour l'utiliser.",
  },
  left: {
    places: {
      one: "Vous pouvez encore planifier {count} lieu ce mois-ci.",
      other: "Vous pouvez encore planifier {count} lieux ce mois-ci.",
    },
    questions: {
      one: "Vous pouvez encore poser {count} question ce mois-ci.",
      other: "Vous pouvez encore poser {count} questions ce mois-ci.",
    },
  },
  seeLimits: "Voir vos quotas",
  errors: {
    places: "Vous avez utilisé tous vos lieux à planifier ce mois-ci. Vous en aurez d'autres le {date}.",
    questions: "Vous avez utilisé toutes vos questions à Storbert ce mois-ci. Vous en aurez d'autres le {date}.",
    fewerPlaces: {
      one: "Ce plan compte {asked} lieux et il vous en reste {count} ce mois-ci. Choisissez-en moins, ou ouvrez Premium dans le menu de votre compte.",
      other: "Ce plan compte {asked} lieux et il vous en reste {count} ce mois-ci. Choisissez-en moins, ou ouvrez Premium dans le menu de votre compte.",
    },
  },
};

export default premium;

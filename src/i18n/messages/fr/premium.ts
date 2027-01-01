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

import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const households: Translation<Messages["households"]> = {
  title: "Couples et familles",
  trigger: "Régler ensemble",
  description: "Réunissez un couple ou une famille : ils n'ont plus qu'un seul solde. La part de chacun dans chaque dépense ne change pas.",
  together: "Ensemble actuellement",
  change: "Modifier",
  separate: "Régler séparément",
  separateTitle: "Régler séparément ?",
  separateBody: "{names} auront de nouveau chacun leur solde. Aucune dépense ne change.",
  who: "Qui règle ensemble ?",
  whoIn: "Qui est avec {names} ?",
  submit: "Régler ensemble",
  guestsHint: "Si un voyageur paie la part de quelqu'un, cette personne suit ce voyageur.",
  badge: "Avec {names}",
  split: {
    option: "Une part par couple ou famille",
    asOne: "{names} comptent pour une seule part.",
    done: "Partagé par foyer",
  },
  remind: {
    button: "Relancer {name}",
    sent: "Rappel envoyé {when}",
    justNow: "à l'instant",
  },
  across: {
    title: "Sur tous vos voyages",
    getBack: "On vous doit {amount}",
    owe: "Vous devez {amount}",
    even: "Quitte",
    hint: "Les voyages dans la même devise sont additionnés ici. Enregistrez chaque paiement dans son voyage.",
  },
  errors: {
    notOnTrip: "Cette personne ne participe pas à ce voyage.",
    two: "Choisissez au moins deux voyageurs.",
    gone: "Ce groupe a déjà changé. Rechargez la page.",
    ownOnly: "Vous ne pouvez modifier que votre couple ou votre famille. Un admin peut modifier les autres.",
    taken: "Une personne choisie est déjà dans un autre couple ou une autre famille. Un admin peut la déplacer.",
    nothingOwed: "On ne vous doit plus rien ici.",
    noAccount: "Cette personne n'a pas de compte, impossible de la prévenir.",
  },
};

export default households;

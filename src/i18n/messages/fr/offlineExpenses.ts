import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const offlineExpenses: Translation<Messages["offlineExpenses"]> = {
  sent: {
    one: "La dépense ajoutée hors ligne est maintenant dans le voyage.",
    other: "Les {count} dépenses ajoutées hors ligne sont maintenant dans le voyage.",
  },
  failed: "{title} ({amount}) n'a pas été ajoutée",
  discard: "Retirer",
  dismiss: "Fermer",
  errors: {
    unreadable: "Une partie n'a pas pu être lue. Ajoutez-la de nouveau dans le voyage.",
    notOnTrip: "Vous ne faites plus partie de ce voyage.",
  },
};

export default offlineExpenses;

import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const bookingImport: Translation<Messages["bookingImport"]> = {
  open: "Remplir depuis une confirmation",
  openHint: "Ajoutez le PDF, une image ou l'e-mail : les détails se remplissent, il ne reste qu'à les vérifier.",
  byHand: "Remplir à la main",
  file: "Confirmation, en PDF ou en image",
  paste: "Ou collez l'e-mail",
  pastePlaceholder: "Collez ici toute la confirmation",
  privacy: "Une IA lit la confirmation pour remplir les détails. Packstork ne garde ni le fichier ni le texte.",
  read: "Lire",
  reading: "Lecture…",
  wait: "Cela peut prendre jusqu'à 45 secondes.",
  found: {
    one: "{count} réservation trouvée",
    other: "{count} réservations trouvées",
  },
  check: "Vérifiez les détails avant d'ajouter.",
  choose: "Ajouter {name}",
  done: "Terminé",
  missing: "Il manque des détails. Complétez-les pour l'ajouter.",
  already: "C'est déjà réservé dans ce voyage.",
  outside: "Ces dates sont en dehors du voyage.",
  replace: "Remplacer l'idée {idea}",
  add: {
    one: "Ajouter {count} réservation",
    other: "Ajouter {count} réservations",
  },
  adding: "Ajout…",
  added: "Ajouté",
  again: "Lire une autre confirmation",
  errors: {
    empty: "Choisissez d'abord un fichier ou collez l'e-mail.",
    failed: "Impossible de lire cette confirmation. Réessayez ou remplissez à la main.",
    nothing: "Aucune réservation trouvée. Vérifiez que la confirmation est complète, ou remplissez à la main.",
    save: "L'enregistrement a échoué. Vérifiez votre connexion et réessayez.",
    some: "Certaines réservations n'ont pas été ajoutées. Voyez celles signalées ci-dessus.",
  },
};

export default bookingImport;

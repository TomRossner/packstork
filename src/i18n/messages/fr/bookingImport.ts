import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const bookingImport: Translation<Messages["bookingImport"]> = {
  open: "Remplir depuis une confirmation",
  openHint: "Ajoutez le PDF, une image ou l'e-mail : les détails se remplissent, il ne reste qu'à les vérifier.",
  byHand: "Remplir à la main",
  file: "Confirmations, en PDF ou en images",
  chooseFiles: "Choisissez des fichiers ou déposez-les ici",
  moreFiles: "Ajouter un autre fichier",
  fileLimit: "PDF ou images, jusqu'à 5 Mo chacun. {count} fichiers au maximum.",
  removeFile: "Retirer {name}",
  pasted: "l'e-mail collé",
  paste: "Ou collez l'e-mail",
  pastePlaceholder: "Collez ici toute la confirmation",
  privacy: "Une IA lit la confirmation pour remplir les détails. Packstork ne garde ni le fichier ni le texte, sauf si vous choisissez de garder le fichier.",
  read: "Lire",
  reading: "Lecture…",
  readingOf: "Lecture {at} sur {of}…",
  wait: "Cela peut prendre jusqu'à 45 secondes par confirmation.",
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
  keep: {
    label: {
      one: "Garder ce fichier dans Documents",
      other: "Garder ces {count} fichiers dans Documents",
    },
    hint: "Tous les voyageurs peuvent l'ouvrir. La confirmation d'un vol s'affiche avec le vol dès la veille.",
  },
  start: {
    title: "Déjà réservé un vol ou un hébergement ?",
    body: "Importez les confirmations et Storbert remplit les détails.",
    newBody: "Importez les confirmations et Storbert remplit le voyage et ses réservations.",
    open: "Ajouter des confirmations",
    check: "Elles seront ajoutées à la création du voyage. Vérifiez d'abord les détails.",
    endMissing: "Vos réservations indiquent seulement le début du voyage. Choisissez aussi la fin.",
    unread: "Lisez d'abord la confirmation, ou retirez-la.",
    tripName: "{place}, {month}",
  },
  errors: {
    unkept: "Les réservations ont été ajoutées, mais {names} n'a pas pu être enregistré. Ajoutez-le dans Documents.",
    tooMany: "Vous pouvez ajouter {count} fichiers à la fois.",
    skipped: "Rien n'a pu être lu dans : {names}",
    empty: "Choisissez d'abord un fichier ou collez l'e-mail.",
    failed: "Impossible de lire cette confirmation. Réessayez ou remplissez à la main.",
    nothing: "Aucune réservation trouvée. Vérifiez que la confirmation est complète, ou remplissez à la main.",
    save: "L'enregistrement a échoué. Vérifiez votre connexion et réessayez.",
    some: "Certaines réservations n'ont pas été ajoutées. Voyez celles signalées ci-dessus.",
  },
};

export default bookingImport;

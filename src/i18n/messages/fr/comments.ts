import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const comments: Translation<Messages["comments"]> = {
  title: "Commentaires",
  count: {
    one: "{count} commentaire",
    other: "{count} commentaires",
  },
  add: "Ajouter un commentaire",
  placeholder: "Écrivez un commentaire",
  send: "Envoyer",
  delete: "Supprimer le commentaire de {name}",
  confirmDelete: "Supprimer ce commentaire ?",
  justNow: "à l'instant",
  errors: {
    empty: "Écrivez d'abord quelque chose.",
    long: "Pas plus de {max} caractères.",
    gone: "Cet élément n'est plus dans le voyage.",
    deleted: "Ce commentaire n'existe plus.",
    notYours: "Seule la personne qui l'a écrit, ou un admin, peut le supprimer.",
  },
};

export default comments;

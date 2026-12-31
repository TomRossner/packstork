import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const search: Translation<Messages["search"]> = {
  open: "Rechercher",
  title: "Rechercher dans le voyage",
  placeholder: "Code de réservation, activité, document…",
  clear: "Effacer la recherche",
  hint: "Trouvez tout ce qui concerne ce voyage : codes de réservation, activités, hébergements, documents, dépenses, tâches, commentaires et contenu de vos bagages.",
  loading: "Chargement du voyage…",
  failed: "Le voyage n'a pas pu être chargé. Vérifiez votre connexion.",
  noMatch: "Rien dans ce voyage ne correspond à « {query} ».",
  count: {
    one: "{count} résultat",
    other: "{count} résultats",
  },
  more: "Voici les {count} premiers résultats. Précisez votre recherche pour affiner.",
  comment: "Commentaire de {name} sur {title}",
  fields: {
    code: "Confirmation",
    seats: "Places",
    notes: "Notes",
    who: "Voyageurs",
    address: "Adresse",
    phone: "Téléphone",
    number: "Numéro",
    options: "Options",
  },
};

export default search;

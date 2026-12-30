import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const receipts: Translation<Messages["receipts"]> = {
  label: "Reçu (facultatif)",
  scan: "Scanner un reçu",
  fill: "Remplir depuis un reçu",
  fillHint: "Ajoutez une photo ou un PDF : les détails se remplissent, il ne reste qu'à les vérifier. Le reçu est gardé avec la dépense.",
  replace: "Remplacer le reçu",
  open: "Reçu",
  remove: "Retirer le reçu",
  hint: "Une photo ou un PDF du reçu remplit la dépense.",
  nothing: "Aucun total ni commerçant trouvé sur ce reçu. Remplissez la dépense à la main.",
  fields: {
    title: "titre",
    amount: "montant",
    currency: "devise",
    date: "date",
    category: "catégorie",
  },
  errors: {
    chooseFile: "Choisissez une photo ou un PDF du reçu.",
    readFailed: "Impossible de lire ce reçu. Remplissez la dépense à la main.",
  },
};

export default receipts;

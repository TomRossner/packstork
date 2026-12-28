import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const report: Translation<Messages["report"]> = {
  title: "Signaler un problème",
  intro: "Dites-nous ce qui n'a pas marché ou ce qui manque.",
  what: "Que s'est-il passé ?",
  placeholder: "Ce que vous faisiez et ce que vous attendiez",
  note: "Nous recevons aussi la page où vous êtes, votre navigateur et votre langue. N'indiquez ni mot de passe ni numéro de document.",
  send: "Envoyer",
  thanksTitle: "Merci",
  thanks: "Votre message est bien arrivé. Si vous avez un compte et qu'il nous faut plus de détails, nous écrirons à son adresse e-mail.",
  errors: {
    empty: "Décrivez le problème en quelques mots.",
    tooMany: "Vous avez envoyé plusieurs messages en une heure. Réessayez plus tard.",
  },
};

export default report;

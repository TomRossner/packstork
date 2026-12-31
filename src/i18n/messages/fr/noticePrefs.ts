import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const noticePrefs: Translation<Messages["noticePrefs"]> = {
  title: "Notifications",
  hint: "Choisissez ce dont vous voulez être informé. Les invitations vous parviennent toujours.",
  save: "Enregistrer les notifications",
  saved: "Enregistré",
  groups: {
    legend: "M'informer sur",
    plans: {
      title: "Programme et réservations",
      hint: "Changements du programme, des hébergements, des vols, des documents et de l'assurance.",
    },
    money: {
      title: "Argent",
      hint: "Nouvelles dépenses, paiements et qui règle ensemble.",
    },
    votes: {
      title: "Votes et commentaires",
      hint: "Votes du groupe et sur les plans de voyage, et commentaires.",
    },
    people: {
      title: "Voyageurs",
      hint: "Les personnes qui rejoignent le voyage, y sont ajoutées ou le quittent.",
    },
    reminders: {
      title: "Rappels pour vous",
      hint: "Vos tâches, l'enregistrement, les changements de vos vols par la compagnie, ce que vous devez apporter et l'argent que vous devez.",
    },
  },
  alerts: {
    legend: "Alertes sur mon téléphone et mon ordinateur",
    now: {
      title: "Tout de suite",
      hint: "Une alerte à chaque nouveauté.",
    },
    daily: {
      title: "Une fois par jour",
      hint: "Une seule alerte vers 18 h avec toutes les nouveautés. Les rappels et les invitations arrivent toujours tout de suite.",
    },
  },
  mute: {
    title: "Voyages en sourdine",
    hint: "Un voyage en sourdine ne vous envoie aucune nouvelle. Les rappels pour vous arrivent toujours.",
  },
};

export default noticePrefs;

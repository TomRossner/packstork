import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const storbert: Translation<Messages["storbert"]> = {
  more: "Un autre conseil de Storbert",
  loading: "Un instant…",
  plan: "Planifier avec Storbert",
  meet: {
    title: "Voici Storbert",
    body: "Storbert est votre guide de voyage IA. Il planifie des voyages entiers, repère ce qui manque et suggère des changements. Vous décidez de ce que vous ajoutez.",
    planTitle: "Planifie un voyage de A à Z",
    planBody: "Dites-lui qui part, quand et avec quel budget. Il compare les vols, les hébergements et les moyens de se déplacer.",
    spotTitle: "Repère ce qui manque",
    spotBody: "Une nuit sans hébergement ou aucun trajet depuis l'aéroport : il vous le signale.",
    askTitle: "Aide à chaque voyage",
    askBody: "Demandez un hébergement moins cher ou une idée pour un jour de pluie. Rien ne change tant que vous ne l'ajoutez pas.",
    honest: "Storbert est une IA et peut se tromper. Vérifiez les prix et les horaires avant de réserver.",
  },
  planner: {
    hello: "Bonjour, je suis Storbert, votre guide de voyage IA. Dites-moi qui part et quand, et je m'occupe des recherches.",
    places: "Vous ne savez pas où aller ? Laissez les destinations vides et je vous en proposerai trois.",
    children: "Vous voyagez avec des enfants ? Ajoutez leur âge et je calculerai le prix de chacun séparément.",
    booking: "Je ne réserve jamais rien. Vous recevez les liens, et vous décidez.",
  },
  ask: {
    hello: "Bonjour, je suis Storbert. Je vois les lieux, les dates et les réservations de ce voyage. De quoi avez-vous besoin ?",
    detail: "Les détails m'aident. « Un hébergement avec piscine à moins de 150 € la nuit » marche mieux que « un bel hôtel ».",
    change: "Un changement de programme ? Dites-moi ce qui s'est passé et je vous suggérerai quoi faire.",
    check: "Je peux me tromper : vérifiez les prix et les horaires avant de réserver.",
  },
  work: {
    thinking: "Je réfléchis à ce qui convient à votre groupe.",
    searching: "Je regarde les vols, les hébergements et les prix.",
    writing: "Je prépare un plan avec ce que j'ai trouvé.",
    fixing: "Un détail ne colle pas. Je le corrige.",
  },
  found: "Voici ce que j'ai trouvé. Comparez les plans et choisissez celui qui vous plaît.",
  added: "Ajouté à votre voyage !",
  next: {
    title: "Un autre voyage en vue ?",
    body: "Donnez-moi vos dates et votre budget, et je vous proposerai des plans à comparer.",
  },
  empty: {
    button: "Demander des idées à Storbert",
    stays: "Trouve où dormir pour les nuits qui n'ont pas encore d'hébergement.",
    schedule: "Suggère quelques activités pour ce voyage.",
    todos: "Que devrions-nous régler avant ce voyage ?",
  },
};

export default storbert;

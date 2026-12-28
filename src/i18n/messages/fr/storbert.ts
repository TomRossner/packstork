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
  added: "Votre voyage est à jour !",
  next: {
    title: "Un autre voyage en vue ?",
    body: "Donnez-moi vos dates et votre budget, et je vous proposerai des plans à comparer.",
  },
  empty: {
    button: "Demander des idées à Storbert",
  },
  panel: {
    title: "Interroger Storbert sur cette section",
    all: "Toutes les questions et réponses",
    ready: "Storbert a une réponse",
    working: "Storbert s'en occupe",
    askedIn: "Demandé dans {section}",
  },
  sections: {
    stays: {
      hint: "Je peux trouver où dormir, ou remplacer une idée par une meilleure.",
      ask1: "Trouve où dormir pour les nuits qui n'ont pas encore d'hébergement.",
      ask2: "Remplace les hébergements pas encore réservés par des moins chers.",
      ask3: "Nos hébergements sont-ils proches de ce que nous faisons ?",
    },
    schedule: {
      hint: "Je peux remplir une journée libre, ou remplacer ce qui ne convient plus.",
      ask1: "Suggère quelques activités pour ce voyage.",
      ask2: "Il risque de pleuvoir : remplace une sortie par une activité à l'intérieur.",
      ask3: "Comment aller de l'aéroport à notre hébergement ?",
    },
    map: {
      hint: "Je peux suggérer des lieux à ajouter et quoi faire dans chacun.",
      ask1: "Suggère un lieu qui mérite d'être ajouté à ce voyage.",
      ask2: "Que voir près de nos hébergements ?",
      ask3: "Certaines étapes sont-elles trop éloignées ?",
    },
    packing: {
      hint: "Je peux compléter la liste partagée, ou retirer ce qui ne servira pas. Je ne vois les bagages de personne.",
      ask1: "Que faut-il mettre sur la liste de bagages partagée ?",
      ask2: "De quoi avons-nous besoin pour la météo sur place ?",
      ask3: "Retire ce qui ne nous servira pas.",
    },
    money: {
      hint: "Je peux compléter le budget et chercher des économies. Je vois des totaux, pas qui a payé.",
      ask1: "Que manque-t-il à notre budget ?",
      ask2: "Où pouvons-nous économiser ?",
      ask3: "Combien prévoir pour les repas ?",
    },
    insurance: {
      hint: "Je peux expliquer quelle couverture chercher. Je ne peux pas lire vos contrats : vérifiez les détails auprès de l'assureur.",
      ask1: "Que devrait couvrir notre assurance pour ce voyage ?",
      ask2: "Nos contrats couvrent-ils toutes les dates du voyage ?",
      ask3: "Combien coûterait à peu près une assurance ?",
    },
    todos: {
      hint: "Je peux suggérer quoi régler avant le départ, et retirer ce qui n'est plus utile.",
      ask1: "Que devrions-nous régler avant ce voyage ?",
      ask2: "Que faut-il réserver à l'avance ?",
      ask3: "Retire les tâches qui ne servent plus.",
    },
  },
};

export default storbert;

import type { LegalText } from "./types";

const fr: LegalText = {
  updated: "Dernière mise à jour : {date}",
  draft: "Brouillon à relire. Les parties surlignées restent à compléter.",
  missing: { operator: "votre nom ou société", email: "e-mail de contact", country: "votre pays" },
  translationNote: "Ceci est une traduction. En cas de différence, la version anglaise s’applique, dans la mesure où la loi le permet.",
  privacy: {
    title: "Politique de confidentialité",
    description: "Ce que Packstork conserve sur vous, qui d’autre y a accès et comment le faire effacer.",
    intro:
      "Packstork conserve ce que vous et votre groupe y saisissez pour organiser votre voyage. Il n’y a ni publicité ni outil externe d’analyse ou de suivi, et nous ne vendons pas vos données. Nous tenons en revanche notre propre relevé, simple, de l’utilisation de l’application, décrit plus bas.",
    sections: [
      {
        title: "Qui est responsable",
        body: [
          "Packstork est géré par {operator}, qui décide de l’utilisation de vos données (le « responsable du traitement » en droit européen). Pour toute question ou demande concernant vos données, écrivez à {email}.",
        ],
      },
      {
        title: "Ce que nous conservons",
        body: [
          [
            "<b>Votre compte :</b> nom, adresse e-mail et, si vous en utilisez un, votre mot de passe sous une forme illisible (hachée). À l’inscription, nous demandons votre date de naissance pour vérifier que vous avez l’âge requis. L’inscription par e-mail demande aussi votre genre, votre téléphone, votre pays, votre ville et votre adresse.",
            "<b>Informations facultatives :</b> une photo de profil, les pays de vos passeports, vos allergies et besoins médicaux, et vos coordonnées PayPal, Bit ou PayBox pour qu’on puisse vous rembourser.",
            "<b>Vos voyages :</b> lieux, dates, vols, hébergements, transports, activités, dépenses, qui doit quoi à qui et qui règle ensemble, choses à faire, listes de bagages et adresses e-mail des personnes que vous invitez.",
            "<b>Votes et commentaires dans un voyage :</b> les questions et options que vous ajoutez, ce que vous cochez et ce que vous écrivez.",
            "<b>Les voyageurs que vous ajoutez sans compte,</b> comme des enfants : le nom que vous leur donnez, qui paie pour eux, les allergies que vous indiquez, et leur part dans les dépenses, les sièges et les bagages du voyage.",
            "<b>Les fichiers que vous importez :</b> passeports, pièces d’identité, visas et autres documents, contrats d’assurance, reçus et photos de la garde-robe, avec des informations comme les numéros de document et les dates d’expiration.",
            "<b>Ce que vous demandez à Storbert,</b> notre planificateur et assistant de voyage par IA, et ses réponses.",
            "<b>Votre formule et vos quotas :</b> si vous avez Premium, et ce que vous avez utilisé chaque mois de votre quota d’IA. Si vous achetez Premium, nous conservons aussi le code de l’achat dans Google Play, ses dates et son renouvellement éventuel, mais jamais les données de votre carte. Nous notons aussi la quantité d’IA utilisée par chaque demande, pour savoir ce qu’elle coûte.",
            "<b>Votes sur les plans partagés :</b> le nom que vous indiquez, les plans que vous choisissez et votre commentaire. Voter ne demande pas de compte.",
            "<b>Votre utilisation de l’application :</b> les parties que vous ouvrez et ce que vous y faites, comme lancer un plan ou ajouter une dépense, avec des détails simples comme le type de voyage ou le nombre de voyageurs. Ce relevé ne contient jamais ce que vous avez saisi.",
            "<b>Erreurs et problèmes signalés :</b> quand quelque chose ne fonctionne pas, ce qui a échoué et sur quel type de page, sans indiquer à qui c’est arrivé. Si vous signalez un problème, nous conservons votre message, le type de page où vous étiez, votre navigateur et votre langue, ainsi que votre compte si vous êtes connecté.",
            "<b>Données techniques :</b> votre langue, votre fuseau horaire et vos choix de notifications, l’adresse que votre navigateur nous donne pour les notifications si vous les activez, et des journaux du serveur contenant votre adresse IP, votre navigateur et les pages demandées.",
          ],
          "Certaines de ces données peuvent être sensibles. Un contrat ou un reçu peut par exemple mentionner votre santé, et les allergies sont des données de santé. N’ajoutez que ce que vous voulez conserver ici.",
        ],
      },
      {
        title: "Connexion avec Google",
        body: [
          "Si vous vous connectez avec Google, nous recevons votre nom et votre adresse e-mail, et nous les utilisons uniquement pour créer votre compte et vous connecter. Nous ne recevons ni votre mot de passe Google, ni l’accès à votre Gmail, votre agenda, votre Drive ou vos contacts.",
        ],
      },
      {
        title: "Pourquoi nous les utilisons",
        body: [
          [
            "<b>Pour fournir l’application à laquelle vous vous êtes inscrit :</b> votre compte, vos voyages, les rappels et le partage avec votre groupe.",
            "<b>Pour qu’elle reste sûre et fonctionne :</b> journaux, sauvegardes et limites sur les tentatives de connexion répétées. C’est notre intérêt légitime.",
            "<b>Pour l’améliorer :</b> nous regardons quelles parties sont utilisées, ce qui échoue et ce qui est signalé. C’est notre intérêt légitime. Vous pouvez vous y opposer en écrivant à {email}.",
            "<b>Parce que vous l’avez choisi :</b> les notifications et les informations facultatives ci-dessus. Vous pouvez désactiver les notifications et effacer ces informations à tout moment.",
          ],
        ],
      },
      {
        title: "Qui peut les voir",
        body: [
          [
            "<b>Les personnes de votre voyage</b> voient votre nom, votre photo, les pays de vos passeports, les allergies et besoins médicaux que vous avez ajoutés, les moyens de paiement que vous n’avez pas masqués et tout ce qui est ajouté au voyage, y compris les documents, les reçus, les dépenses, les votes et les commentaires. Elles peuvent aussi voir et préparer les bagages des voyageurs sans compte. Elles ne voient ni votre téléphone, ni votre adresse, ni votre date de naissance.",
            "<b>Vos propres documents, votre garde-robe et vos listes de bagages enregistrées</b> sont privés. Un document que vous ajoutez à un voyage peut être ouvert par toutes les personnes de ce voyage.",
            "<b>Toute personne ayant le lien famille d’un voyage</b> peut voir une page en lecture seule avec les prénoms, les lieux, les vols et hébergements réservés et le programme de chaque jour. Les voyageurs sans compte, dépenses, documents, informations d’urgence, notes, commentaires et numéros de confirmation n’y figurent pas. Un administrateur du voyage peut le désactiver.",
            "<b>Toute personne ayant le lien de vote d’un plan</b> peut voir les plans, leurs prix et leurs dates, votre lieu de départ, l’âge des enfants et votre prénom. Après avoir voté, elle voit aussi les noms, votes et commentaires de tous. Votre budget et votre note ne sont pas affichés, mais un plan peut reprendre un détail de la note. Vous pouvez désactiver le lien.",
            "<b>Toute personne ayant le lien de votre agenda</b> peut voir les événements qu’il contient : gardez-le pour vous.",
            "<b>La personne qui gère le serveur</b> a techniquement accès aux données conservées, et n’y accède que pour résoudre des problèmes, voir comment l’application est utilisée, répondre à vos demandes ou respecter une obligation légale.",
          ],
        ],
      },
      {
        title: "Les services qui font fonctionner Packstork",
        body: [
          "Nous n’envoyons à chacun que ce dont il a besoin :",
          [
            "<b>Hostinger</b> héberge en France le serveur, la base de données et les sauvegardes.",
            "<b>Cloudflare</b> conserve les fichiers que vous importez, chiffrés, dans l’Union européenne.",
            "<b>Resend</b> envoie nos e-mails : ceux liés à votre compte, comme le lien qui confirme votre adresse, les problèmes que vous nous signalez et les invitations à un voyage. Une invitation part à l’adresse que vous saisissez, avec votre nom, ainsi que le nom et les dates du voyage.",
            "<b>Neon</b> nous relie à des modèles d’IA de Google et d’Anthropic, décrits dans la partie suivante.",
            "<b>Google</b> fournit la connexion, les cartes, la recherche de lieux et les logos des compagnies aériennes. Votre navigateur charge directement les cartes et les logos : Google reçoit donc votre adresse IP. Les <googlePrivacy>règles de confidentialité de Google</googlePrivacy> s’y appliquent.",
            "<b>Google Play</b> encaisse le paiement si vous achetez Premium dans l’application Android, et nous dit si l’abonnement est payé, annulé ou remboursé.",
            "<b>Tavily</b> reçoit les recherches web de Storbert.",
            "<b>AeroDataBox, via RapidAPI,</b> reçoit des numéros de vol, des aéroports et des dates. <b>Open-Meteo</b> reçoit les coordonnées d’un lieu et des dates. <b>Frankfurter</b> et une liste de taux de change servie par <b>jsDelivr</b> reçoivent des codes de devises et des dates. <b>DuckDuckGo</b> reçoit le nom d’un site que vous liez, pour trouver son icône. Aucun ne sait qui vous êtes.",
            "<b>L’éditeur de votre navigateur,</b> comme Google, Apple ou Mozilla, transmet les notifications si vous les activez.",
          ],
          "Si vous ajoutez une photo de vêtement en collant une adresse web, votre navigateur la charge depuis ce site. Certaines de ces entreprises se trouvent hors de votre pays, notamment aux États-Unis, où les lois sur la vie privée peuvent différer des vôtres.",
        ],
      },
      {
        title: "Comment l’IA est utilisée",
        body: [
          [
            "<b>Lire des fichiers :</b> quand vous ajoutez une pièce d’identité, un contrat d’assurance, un reçu, une photo de vêtement ou un fichier pour les documents d’un voyage, le fichier entier peut être envoyé à un modèle d’IA qui reconnaît de quoi il s’agit et remplit le formulaire pour vous. Cela comprend les passeports numérisés. Il en va de même pour un tableau de budget que vous importez, et pour une confirmation de réservation que vous importez ou collez, avec les noms et prix qu’elle contient. Packstork ne garde pas la confirmation elle-même, seulement les détails que vous ajoutez, sauf si le fichier est gardé avec les documents du voyage. Avec Ajouter un document, quel qu’il soit, cette option est cochée tant que vous ne la décochez pas.",
            "<b>Organiser :</b> quand Storbert planifie un voyage, l’IA reçoit le voyage que vous décrivez. Quand quelqu’un ouvre des plans dans une autre langue, l’IA reçoit leur texte pour le traduire. Quand vous interrogez Storbert sur un voyage, elle reçoit votre question, les questions et réponses dont elle est la suite, ainsi que les lieux, dates, programme, réservations et prix du voyage, la météo, les tâches, la liste de bagages partagée, le budget, les totaux dépensés par catégorie, et les types et dates d’assurance. Elle reçoit le nombre de voyageurs mais ni leurs noms ni leurs e-mails, sauf si quelqu’un les a écrits dans un titre. Elle ne reçoit ni les bagages, ni les documents, ni les détails des contrats, ni les allergies, ni les votes, ni les commentaires de qui que ce soit.",
            "<b>Faire les bagages :</b> les suggestions de vêtements utilisent la liste de votre garde-robe, la météo et votre programme.",
          ],
          "L’IA ne fait que remplir des formulaires et proposer des idées. Vous choisissez ce qui est enregistré, et elle ne prend aucune décision à votre sujet.",
        ],
      },
      {
        title: "Cookies et stockage sur votre appareil",
        body: [
          "Nous utilisons des cookies pour vous garder connecté et retenir votre langue, le thème et quelques choix d’affichage. Aucun ne sert à la publicité. Votre navigateur retient aussi certains choix et garde une copie hors ligne des voyages en cours ou sur le point de commencer, avec leurs documents et leur page Urgences, y compris les allergies des personnes du voyage, et vos bagages. Les dépenses ajoutées hors ligne y attendent d’être envoyées. Cette copie est supprimée à la déconnexion : déconnectez-vous donc sur un appareil partagé. Si vous votez sur un plan sans compte, un cookie retient votre vote environ six mois pour que vous puissiez le modifier.",
        ],
      },
      {
        title: "Combien de temps nous les gardons",
        body: [
          [
            "<b>Votre compte et vos voyages :</b> jusqu’à ce que vous les supprimiez. Ce que vous supprimez disparaît aussitôt de l’application.",
            "<b>Votes :</b> jusqu’à ce que vous retiriez le vôtre, ou que le plan soit refait ou supprimé.",
            "<b>Les fichiers importés :</b> jusqu’à ce que vous les supprimiez ou les remplaciez, ou que vous supprimiez le voyage ou le compte auquel ils appartiennent.",
            "<b>Les sauvegardes :</b> environ deux semaines. Les données et fichiers supprimés y restent donc pendant cette durée.",
            "<b>Les journaux du serveur web :</b> environ deux semaines.",
            "<b>Les relevés d’utilisation et les problèmes signalés :</b> un an. <b>Les relevés d’erreurs :</b> 90 jours après la dernière apparition de l’erreur. Les signalements nous parviennent aussi par e-mail : une copie peut donc rester dans notre boîte de réception.",
          ],
        ],
      },
      {
        title: "Supprimer votre compte",
        body: [
          "Vous pouvez supprimer votre compte depuis le menu de votre profil. Les voyages qui vous appartiennent passent à un autre voyageur, avec les documents et contrats que vous y avez ajoutés. Si personne d’autre ne participe à un voyage, il est supprimé.",
          "Votre profil, vos documents, votre garde-robe, vos listes de bagages, vos projets de voyage enregistrés, vos questions à l’assistant, les relevés d’utilisation et vos signalements de problèmes sont effacés, avec leurs fichiers. Si vous avez partagé des dépenses, elles sont conservées pour que les soldes restent justes, sous le nom « Deleted traveler » (voyageur supprimé) et sans aucune information de votre profil. Vos votes et vos commentaires sont aussi effacés. Les questions que vous avez posées au groupe et les voyageurs que vous avez ajoutés sans compte restent dans le voyage pour les autres.",
          "Si vous avez un abonnement Premium, nous demandons à Google Play de l’arrêter, et ne gardons que le code de l’achat de Google jusqu’à ce que ce soit fait.",
        ],
      },
      {
        title: "Vos droits",
        body: [
          "Vous pouvez voir et modifier la plupart de vos données dans l’application. Selon votre lieu de résidence, vous pouvez aussi avoir le droit d’en obtenir une copie, de les faire corriger ou effacer, de limiter leur utilisation ou de vous y opposer, ou de les transférer vers un autre service. Écrivez à {email} : nous répondrons dans un délai d’un mois. Vous pouvez aussi adresser une réclamation à l’autorité de protection des données de votre pays.",
        ],
      },
      {
        title: "Sécurité",
        body: [
          "Les connexions sont chiffrées, les mots de passe sont hachés et les fichiers ne peuvent être ouverts que par les personnes autorisées à les voir. Aucun service n’est parfaitement sûr. Si un incident met vos données en danger, nous vous préviendrons, ainsi que les autorités, comme la loi l’exige.",
        ],
      },
      {
        title: "Enfants",
        body: [
          "Les comptes sont réservés aux personnes de 16 ans et plus, ce que nous vérifions avec la date de naissance donnée à l’inscription. Si vous ajoutez un enfant à votre voyage, ou des informations ou documents le concernant, faites-le en tant que parent ou tuteur, ou avec l’accord de cette personne.",
        ],
      },
      {
        title: "Modifications",
        body: [
          "Si cette politique change, nous mettrons à jour la date en haut de la page et vous préviendrons dans l’application ou par e-mail si le changement est important. Voir aussi les <terms>Conditions d’utilisation</terms>.",
        ],
      },
    ],
  },
  terms: {
    title: "Conditions d’utilisation",
    description: "Les règles d’utilisation de Packstork et ce que vous pouvez en attendre.",
    intro:
      "Ces conditions sont un accord entre vous et {operator}, qui gère Packstork. En créant un compte ou en utilisant l’application, vous les acceptez.",
    sections: [
      {
        title: "Ce qu’est Packstork",
        body: [
          "Packstork aide les groupes à organiser leurs voyages ensemble : lieux, réservations, dépenses, documents et bagages. Son utilisation est gratuite. Les plans de Storbert, les questions que vous lui posez et la lecture de fichiers par l’IA ont des quotas mensuels, que Premium augmente. Ce n’est ni une agence de voyages, ni un assureur, ni une banque. Packstork ne réserve pas de voyages, ne vend pas d’assurance et ne transfère pas d’argent.",
        ],
      },
      {
        title: "Premium",
        body: [
          "Premium est un abonnement facultatif qui augmente les quotas mensuels indiqués sur la page Premium. Quand il est en vente, il s’achète dans l’application Packstork pour Android, via Google Play. Il ne vaut que pour votre compte, et ce que vous n’utilisez pas un mois n’est pas reporté.",
          [
            "<b>Prix et paiement :</b> Google Play affiche le prix et la fréquence des paiements avant que vous confirmiez. Il encaisse le paiement selon ses propres conditions.",
            "<b>Renouvellement :</b> l’abonnement se renouvelle tout seul à la fin de chaque période jusqu’à ce que vous l’annuliez. Vous pouvez l’annuler à tout moment dans Google Play, parmi vos abonnements. Vous gardez alors Premium jusqu’à la fin de la période payée. Désinstaller l’application ne l’annule pas.",
            "<b>Remboursements :</b> demandez un remboursement dans Google Play, ou écrivez à {email} si cela ne fonctionne pas. L’annulation arrête le prochain paiement, mais ne rembourse pas le dernier. Vous gardez tout droit de vous rétracter ou d’être remboursé que la loi vous accorde.",
            "<b>Suppression de votre compte :</b> elle arrête aussi l’abonnement, et le temps de Premium restant est perdu.",
            "<b>Changements :</b> si nous augmentons le prix ou réduisons ce que Premium comprend, nous vous préviendrons avant que cela s’applique, pour que vous puissiez annuler.",
          ],
        ],
      },
      {
        title: "Votre compte",
        body: [
          [
            "Vous devez avoir au moins 16 ans.",
            "Donnez des informations exactes et utilisez une adresse e-mail qui vous appartient.",
            "Gardez votre mot de passe pour vous. Prévenez-nous si vous pensez que quelqu’un d’autre a utilisé votre compte.",
            "Vous pouvez supprimer votre compte à tout moment depuis votre profil.",
          ],
        ],
      },
      {
        title: "Organiser à plusieurs",
        body: [
          "Ce que vous ajoutez à un voyage est partagé avec toutes les personnes qui y participent, et elles peuvent en utiliser, modifier ou retirer une grande partie. Les administrateurs du voyage peuvent inviter et retirer des personnes et partager le lien famille. Seule la personne qui a créé le voyage peut le supprimer. Invitez des personnes de confiance, et réfléchissez avant d’ajouter un document à un voyage.",
        ],
      },
      {
        title: "Ce que vous ajoutez",
        body: [
          "Vos contenus restent les vôtres. Vous nous autorisez à les conserver, copier, traiter et afficher uniquement dans la mesure nécessaire pour faire fonctionner Packstork pour vous et votre groupe, comme le décrit la <privacy>Politique de confidentialité</privacy>.",
          "N’ajoutez que ce que vous avez le droit de partager. Demandez l’accord d’une personne avant d’ajouter ses documents ou ses informations personnelles.",
        ],
      },
      {
        title: "Bon usage",
        body: [
          "Merci de ne pas :",
          [
            "enfreindre la loi, ni importer un contenu illégal, nuisible ou appartenant à quelqu’un d’autre sans son accord",
            "essayer d’accéder à des comptes, voyages ou fichiers qui ne sont pas partagés avec vous",
            "perturber le service, contourner ses limites ou en extraire des données de façon automatisée",
            "l’utiliser pour envoyer du spam ou harceler quelqu’un",
          ],
        ],
      },
      {
        title: "Vérifiez avant de partir",
        body: [
          "Les horaires de vol, la météo, les taux de change, les prix, les cartes, les indications sur les visas et l’entrée dans un pays, les numéros d’urgence et les suggestions de l’IA viennent d’autres sources ou d’outils automatiques. Ils peuvent être faux, incomplets ou dépassés. Confirmez tout ce qui est important auprès de la compagnie aérienne, de votre hébergement, de votre assureur ou de l’ambassade du pays avant de réserver ou de partir.",
          "Il en va de même pour les rappels et les informations lues dans vos fichiers. Vérifiez-les, et ne comptez pas sur Packstork comme seule copie d’un document ou seul rappel d’une échéance.",
        ],
      },
      {
        title: "L’argent entre voyageurs",
        body: [
          "Les soldes reflètent ce que votre groupe a saisi. Les remboursements se font en dehors de Packstork, avec des services comme PayPal, Bit ou PayBox, selon leurs propres conditions. Vérifiez la personne et le montant avant de payer. Les désaccords sur les dépenses se règlent au sein de votre groupe.",
        ],
      },
      {
        title: "Les services d’autres entreprises",
        body: [
          "Packstork renvoie vers des services que nous ne contrôlons pas et en utilise certains, comme des sites de réservation. Leurs conditions s’appliquent quand vous les utilisez. Les cartes et la recherche de lieux viennent de Google : en les utilisant, vous acceptez aussi les <mapsTerms>conditions de Google Maps</mapsTerms> et les <googlePrivacy>règles de confidentialité de Google</googlePrivacy>.",
        ],
      },
      {
        title: "Disponibilité et évolution de l’application",
        body: [
          "Nous faisons de notre mieux pour que Packstork fonctionne bien, mais nous ne pouvons pas promettre qu’il sera toujours disponible, sans erreur, ni qu’il gardera toutes ses fonctions. Si nous décidons de l’arrêter, nous essaierons de vous prévenir assez tôt pour que vous puissiez enregistrer ce dont vous avez besoin.",
        ],
      },
      {
        title: "Fin de l’accès",
        body: [
          "Nous pouvons suspendre ou fermer un compte qui ne respecte pas ces conditions ou met d’autres personnes en danger. Nous vous dirons pourquoi quand c’est possible, et vous pouvez nous écrire si vous pensez que c’est une erreur.",
        ],
      },
      {
        title: "Notre responsabilité",
        body: [
          "Packstork est fourni tel quel. Dans la mesure où la loi le permet, nous ne sommes pas responsables des pertes indirectes, ni de pertes comme un vol manqué, un refus d’entrée, des frais de réservation ou des paiements entre voyageurs dues au fait de s’être fié à l’application.",
          "Rien ici ne limite une responsabilité que la loi interdit de limiter, par exemple en cas de fraude ou de dommage causé par une négligence grave, ni ne vous retire vos droits de consommateur.",
        ],
      },
      {
        title: "Droit applicable et litiges",
        body: [
          "Le droit applicable à ces conditions est celui du pays suivant : {country}. Si vous êtes un consommateur, vous gardez aussi la protection du pays où vous vivez. Écrivez-nous d’abord, pour que nous puissions essayer de régler les choses.",
        ],
      },
      {
        title: "Modifications et contact",
        body: [
          "Nous pouvons mettre à jour ces conditions. Nous changerons la date en haut de la page et vous préviendrons dans l’application ou par e-mail avant qu’un changement important ne s’applique. Si vous n’êtes pas d’accord, vous pouvez cesser d’utiliser Packstork et supprimer votre compte. Des questions ? Écrivez à {email}.",
        ],
      },
    ],
  },
};

export default fr;

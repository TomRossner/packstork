import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const guide: Translation<Messages["guide"]> = {
  landing: {
    eyebrow: "La façon sereine d'organiser un voyage à plusieurs",
    heading: "Préparez le voyage ensemble. Profitez de chaque jour.",
    intro: "Un seul espace partagé pour le programme, la carte, la météo, les bagages et qui doit quoi, pour tous ceux qui partent.",
    register: "Commencer",
    signIn: "Se connecter",
    features: "Fonctionnalités",
    featuresTitle: "Tout ce dont le voyage a besoin, rien de plus",
    featuresIntro: "Chaque partie de Packstork fait une seule chose, bien, et tous les voyageurs voient la même chose.",
    map: {
      title: "Carte",
      body: "Chaque étape épinglée, l'itinéraire à portée de doigt.",
    },
    schedule: {
      title: "Programme",
      body: "Vols, hébergements et activités sur une frise jour par jour.",
    },
    weather: {
      title: "Météo",
      body: "Les prévisions de chaque lieu, les jours où vous y êtes.",
    },
    documents: {
      title: "Documents",
      body: "Passeports, billets et assurance, prêts quand il le faut.",
    },
    packing: {
      title: "Bagages",
      body: "Des valises faites depuis votre propre garde-robe, avec une liste commune.",
    },
    expenses: {
      title: "Argent",
      body: "Partagez les frais équitablement et voyez qui doit quoi, dans toutes les devises.",
    },
    preview: {
      trip: "Long week-end à Lisbonne",
      dates: "9 – 12 oct.",
      day: "Aujourd'hui",
      plan1: "Tram 28 jusqu'à Alfama",
      plan2: "Dîner à la taberna",
      weather: "Ensoleillé, 24°",
      split: "Maya a payé le dîner",
      splitAmount: "42 € · partagé en 3",
      packed: "12 sur 15 prêts",
    },
    stepsTitle: "Prêt en trois étapes",
    step1: {
      title: "Créez un voyage",
      body: "Choisissez les dates, les pays et la devise.",
    },
    step2: {
      title: "Invitez vos proches",
      body: "Partagez un lien ou un QR code. Tout le monde prépare ensemble.",
    },
    step3: {
      title: "Partez",
      body: "Le programme, la météo et vos bagages voyagent avec vous.",
    },
    closingTitle: "Où allez-vous ensuite ?",
    closingBody: "Votre prochain voyage est à quelques clics.",
    footer: "Conçu pour ceux qui voyagent ensemble.",
  },
  how: {
    metaTitle: "Comment ça marche",
    metaDescription: "Ce que fait chaque partie de Packstork et comment l'utiliser.",
    heading: "Comment fonctionne Packstork",
    intro: "Packstork réunit tout le voyage au même endroit pour tous ceux qui partent : le programme, la météo, l'argent, les documents et les bagages. Voici ce que fait chaque partie.",
    gettingStarted: "Pour commencer",
    steps: {
      create: {
        title: "Créez un voyage",
        body: "Indiquez vous-même le nom, les dates et les pays, ou laissez Storbert planifier et comparez trois plans chiffrés.",
      },
      group: {
        title: "Réunissez le groupe",
        body: "Invitez par e-mail, ou partagez un lien ou un QR code. Toute personne ayant un compte Packstork peut rejoindre.",
      },
      plan: {
        title: "Planifiez ensemble",
        body: "Ajoutez destinations, vols, hébergements et activités. Tout le monde suit le même programme.",
      },
      pack: {
        title: "Bouclez vos valises",
        body: "Consultez la météo, joignez vos documents et faites vos bagages depuis votre garde-robe avec des suggestions adaptées.",
      },
    },
    worthKnowing: "Bon à savoir",
    worthKnowingBody: "Des choses utiles qui passent facilement inaperçues.",
    tips: {
      vote: {
        title: "Faites voter vos amis",
        body: "Partagez les plans de Storbert par un lien. Vos amis votent sans compte et lisent les plans dans leur langue.",
      },
      booking: {
        title: "Remplir depuis une confirmation",
        body: "Ajoutez un PDF, une image ou le texte de l'e-mail : vols, hébergements, trains et voitures sont remplis pour vous.",
      },
      receipt: {
        title: "Scanner un reçu",
        body: "Prenez une photo : le commerce, le total, la devise et la date sont remplis. Vous choisissez le partage.",
      },
      closet: {
        title: "Plusieurs vêtements à la fois",
        body: "Une seule photo peut contenir toute une pile. Storbert liste ce qu'il voit et vous cochez ce que vous ajoutez.",
      },
      tickets: {
        title: "Vos billets sans connexion",
        body: "Le jour du vol, vos billets sont en haut de l'accueil du voyage. Ouvrez Packstork en ligne avant de partir, et ils s'ouvriront aussi hors ligne.",
      },
      family: {
        title: "Montrez le voyage à la famille",
        body: "Partager propose un lien pour ceux qui restent. Ils voient l'itinéraire et les jours, sans argent ni documents.",
      },
    },
    insideTrip: "Dans un voyage",
    insideTripBody: "Chaque voyage a ces onglets. Tous les participants peuvent les voir et les modifier.",
    trip: {
      overview: {
        title: "Accueil du voyage",
        body: "Le tableau de bord du voyage : ce qui arrive, l'avancée des bagages, votre solde, une semaine de météo, les voyageurs et l'itinéraire.",
        p1: "Pendant le voyage, l'accueil du voyage s'ouvre sur Aujourd'hui : la suite avec un compte à rebours, l'hébergement du soir, la météo du jour et votre prochain vol. Au-dessus, des boutons rapides pour scanner un reçu, ajouter une dépense, ouvrir billets et documents ou demander à Storbert.",
        p2: "Une fois le voyage terminé, son accueil change : qui doit encore quoi à qui, le voyage en chiffres, ce que vous avez fait chaque jour et un bouton pour le copier la prochaine fois.",
        p3: "Copiez le voyage depuis sa bannière pour le refaire à d'autres dates, en choisissant les lieux, projets, réservations et listes à reprendre. Les réservations copiées restent « Pas encore réservé » jusqu'à ce que vous touchiez « C'est réservé ».",
        p4: "Ajoutez un enfant, ou quelqu'un qui ne veut pas s'inscrire, depuis la liste des voyageurs. Il compte dans les dépenses, les sièges et les bagages, et vous choisissez qui paie. S'il s'inscrit plus tard, associez-le à son compte.",
        p5: "Touchez Rechercher en haut de n'importe quelle page du voyage pour trouver un code de réservation, une activité, un hébergement, un document, une dépense, une tâche ou un commentaire, et y aller directement. Les bagages des autres restent privés.",
        p6: "La page Voyages met votre prochain voyage en premier : les jours restants, la suite, ce qu'il reste à faire et, deux semaines avant, vos bagages. Pendant le voyage, elle affiche le programme du jour.",
      },
      map: {
        title: "Carte",
        body: "Étapes, hébergements, activités, plans et aéroports sur une carte partagée.",
        p1: "Donnez un lieu à une activité pour l'épingler. Choisissez un jour au-dessus de la carte pour ne voir que lui, et touchez un repère pour les détails et l'itinéraire.",
      },
      weather: {
        title: "Météo",
        body: "Une prévision quotidienne pour chaque destination : température, pluie, vent et conditions.",
        p1: "Les étapes que les prévisions n'atteignent pas encore montrent le temps habituel à ces dates, d'après les cinq dernières années.",
        p2: "Ouvrez un jour pour le voir heure par heure : température, pluie, vent, lever et coucher du soleil, et UV.",
        p3: "Lisez les températures en °C ou en °F : changez en haut de Météo, et toute l'application suit.",
      },
      schedule: {
        title: "Programme",
        body: "Chaque jour du voyage en liste ou en calendrier, avec vols et activités dans l'ordre.",
        p1: "Ce qui n’a pas encore de jour, comme un événement trouvé par Storbert, attend en haut jusqu’à ce que vous en choisissiez un. Si vous raccourcissez un voyage, ce qui était prévu les jours retirés y apparaît aussi.",
        p2: "Packstork surveille les vols à venir et prévient tous les passagers quand les horaires ou terminaux changent. La veille d'un vol, il rappelle à tous les passagers de s'enregistrer, avec le numéro de confirmation.",
        p3: "Quand deux activités des mêmes personnes tombent en même temps, le programme le signale. Si votre vol part la veille, vous pouvez commencer le voyage un jour plus tôt d'un seul geste.",
        p4: "Tout le monde n'y va pas ? Choisissez qui participe à une activité et qui dort dans chaque hébergement. Les alertes ne concernent alors que ces personnes, et un nouveau coût est partagé entre elles.",
      },
      stays: {
        title: "Hébergements",
        body: "Hôtels et locations avec dates d'arrivée et de départ, adresse et numéro de confirmation.",
        p1: "Enregistrez des liens avec un hébergement, comme sa page de réservation. Un hébergement dont les dates sortent du voyage est signalé pour que vous le corrigiez.",
        p2: "Vous voyez les nuits sans hébergement, et les nuits où deux hébergements sont réservés.",
        p3: "Vous ne connaissez pas l’heure d’arrivée ou de départ ? Laissez-la vide. L’arrivée s’affiche après le trajet qui vous y amène, et le départ avant celui qui vous en éloigne.",
      },
      votes: {
        title: "Votes",
        body: "Pas d'accord sur un restaurant ou un hôtel ? Faites voter le groupe.",
        p1: "Chacun coche les options qui lui conviennent et peut en proposer une autre. La personne qui a posé la question, ou un admin, en choisit une et l'ajoute au programme ou aux hébergements.",
        p2: "Vous pouvez commenter les votes, les hébergements et tout ce qui est au programme. Ouvrez un élément pour lire ses commentaires ou en ajouter un.",
      },
      assistant: {
        title: "Demander à Storbert",
        body: "Un assistant pour le voyage : demandez un hébergement moins cher, une excursion d'une journée ou un transfert vers l'aéroport, et ajoutez les changements qui vous plaisent.",
        p1: "Ce qui manque liste les nuits sans hébergement, les vols sans moyen d'aller à l'aéroport ou d'en partir, les idées pas encore réservées à l'approche du voyage, et les voyageurs sans assurance. Pas besoin d'IA, et la liste est aussi sur l'accueil du voyage.",
        p2: "Demandez avec vos mots. Storbert lit le programme, les réservations, le budget, les tâches et la liste de bagages partagée du voyage (jamais les noms ni les e-mails des voyageurs), cherche quand il le peut et propose des changements avec prix et liens.",
        p3: "Rien ne change tant que quelqu'un du voyage n'a pas coché et approuvé les changements. Les nouvelles réservations arrivent comme Pas encore réservé, et tout le monde est prévenu.",
        p4: "Il peut aussi proposer de remplacer ou de retirer quelque chose. Il ne touche jamais à ce qui est réservé ou a un coût, et vous voyez ce qui partira avant d'approuver. Les bagages de chacun restent privés : il ne voit que la liste partagée.",
        p5: "Posez une question de suivi sous une réponse, comme « moins cher que ça », et il se souvient de quoi vous parliez.",
      },
      money: {
        title: "Argent",
        body: "Dépenses partagées et soldes dans Dépenses, et les coûts prévus avant le voyage dans Budget prévu.",
        p1: "Les tableaux du Budget prévu couvrent vols, hébergement, voitures et le reste. Importez-les depuis Excel et transformez une ligne en vraie dépense une fois payée.",
        p2: "Dans Équilibrer les comptes, payez directement avec PayPal, Bit ou PayBox si l'autre voyageur les a ajoutés à son profil.",
        p3: "Payez dans n'importe quelle devise. Chaque dépense est convertie au taux de son jour et le garde quand vous la modifiez.",
        p4: "Réunissez un couple ou une famille avec Régler ensemble : ils n'ont plus qu'un solde. Pour une dépense partagée à parts égales, chaque couple ou famille peut compter pour une seule part.",
        p5: "Vous attendez un remboursement ? Touchez Relancer à côté du paiement dans Équilibrer les comptes, une fois par jour au plus. La page Voyages additionne ce qui reste ouvert entre vous et les autres sur tous vos voyages.",
        p6: "Comparez vos dépenses à votre budget, par catégorie, et exportez le tout vers Excel.",
      },
      documents: {
        title: "Documents",
        body: "Billets, réservations et autres fichiers pour tout le groupe, plus les documents personnels joints par les voyageurs.",
        p1: "Votre passeport et votre pièce d'identité ne sont partagés avec le groupe que si vous les joignez à ce voyage.",
        p2: "Entrée et visas montre ce que chaque pays demande au passeport de chaque voyageur et prévient si le vôtre expire trop tôt.",
        p3: "Enregistrez la date d'expiration de votre passeport dans Documents : Packstork vous prévient des mois à l'avance s'il est trop court pour un voyage ou expire bientôt. Vous seul recevez ce rappel.",
        p4: "Ajouter un document, quel qu’il soit, accepte une réservation, une assurance, un reçu, un billet ou un passeport et trouve sa place. Vous vérifiez chacun avant l’enregistrement, et un fichier ajouté sur la mauvaise page peut aller sur la bonne.",
      },
      insurance: {
        title: "Assurance",
        body: "La police de chaque voyageur : assureur, dates, numéro, coût et fichier.",
        p1: "Importez la police et Packstork lit l'assureur, les dates, le numéro et la prime.",
        p2: "Au-dessus des polices, vous voyez qui n'est pas encore assuré, ou pas pour tout le voyage.",
      },
      emergency: {
        title: "Urgences",
        body: "Qui appeler pendant le voyage, et ce que les secours doivent savoir. S'ouvre aussi hors ligne.",
        p1: "Les numéros de la police, de l'ambulance et des pompiers de chaque pays, prêts à appeler. Enregistrez votre ambassade, et ajoutez le numéro d'urgence de votre assureur dans Assurance.",
        p2: "Ajoutez vos allergies et besoins médicaux pour que tout le monde puisse prévenir un médecin. C'est facultatif, et seules les personnes de vos voyages le voient.",
      },
      packing: {
        title: "Bagages",
        body: "Vos sacs et ce qu'il y a dans chacun, plus une liste partagée pour le groupe.",
        p1: "La suggestion de vêtements choisit dans votre garde-robe selon la météo et le programme de chaque jour, et explique pourquoi.",
        p2: "La liste partagée sert aux affaires que chacun doit apporter. Chacun choisit dans lequel de ses bagages va chaque objet et coche sa propre copie.",
        p3: "Pour ce dont le groupe n'a besoin qu'une fois, comme une trousse de secours, choisissez qui l'apporte.",
        p4: "Enregistrez vos bagages comme liste, par exemple « Séjour au ski », et ajoutez-la à un bagage dans n'importe quel voyage. Vos listes enregistrées sont privées.",
      },
      todos: {
        title: "À faire",
        body: "Ce qu’il faut régler avant le voyage, comme l’eSIM ou l’assurance, avec des rappels.",
        p1: "Une tâche est pour tout le monde, chacun cochant la sienne, ou pour une seule personne.",
        p2: "Packstork rappelle la tâche à ceux qui ne l’ont pas faite le jour de l’échéance, et plus tôt si vous ajoutez des rappels, à 9 h heure locale. Ceux qui ne l’ont toujours pas faite reçoivent une dernière relance le premier jour du voyage.",
        p3: "Fixez l’échéance avant le voyage ou pendant, par exemple réserver le musée le jour 3.",
      },
    },
    yourAccount: "Sur votre compte",
    yourAccountBody: "Ces éléments vous appartiennent et vous suivent dans chaque voyage.",
    account: {
      closet: {
        title: "Garde-robe",
        body: "Vos vêtements et équipements, avec les températures, la météo et les activités de chaque pièce.",
        p1: "Votre garde-robe vous suit dans chaque voyage et alimente les suggestions de bagages.",
      },
      documents: {
        title: "Documents",
        body: "Passeports, pièces d'identité et permis restent sur votre compte, privés.",
        p1: "Joignez un document à un voyage seulement quand il en a besoin.",
      },
      notifications: {
        title: "Notifications",
        body: "La cloche affiche les changements de voyage, nouvelles dépenses, invitations et mises à jour de vols.",
        p1: "Activez les alertes push une fois dans le panneau pour les recevoir même quand Packstork est fermée. Chaque appareil s'en souvient, et vous pouvez les désactiver au même endroit à tout moment.",
        p2: "Dans votre profil, choisissez ce dont vous voulez être informé, mettez un voyage en sourdine ou recevez un seul résumé le soir.",
      },
      app: {
        title: "Installer l'app",
        body: "Ajoutez Packstork à votre écran d'accueil ou à votre bureau : elle s'ouvre dans sa propre fenêtre, comme toute autre app.",
        p1: "Utilisez Installer l'app sur votre page de profil. Sur iPhone, touchez Partager dans Safari, puis Sur l'écran d'accueil.",
        p2: "Sans connexion, la page hors ligne affiche encore les voyages en cours ou qui commencent dans les deux semaines, avec leurs jours, hébergements, bagages, informations d'urgence et documents joints.",
        p3: "Vous pouvez aussi y ajouter une dépense. Elle rejoint le voyage quand vous ouvrez Packstork avec une connexion.",
      },
      profile: {
        title: "Profil",
        body: "Votre photo, vos coordonnées, votre pays de résidence et votre thème, plus la liste de vos voyages.",
        p1: "Activez le flux d'agenda pour voir vos voyages, vols et projets dans Google, Apple ou Outlook Agenda.",
        p2: "Ajoutez vos passeports pour les règles d'entrée de chaque voyage, et votre PayPal.me, Bit ou PayBox pour qu'on vous rembourse.",
        p3: "Quelque chose ne marche pas ? Ouvrez le menu sous votre photo et touchez Signaler un problème.",
      },
    },
    readingTitle: "Vos fichiers lus pour vous.",
    readingBody: "Partout où vous importez un document, une police, un reçu, une confirmation de réservation, une photo de vêtement ou une feuille Excel, Packstork remplit le formulaire pour vous. Vérifiez avant d'enregistrer.",
    goToTrips: "Voir mes voyages",
  },
};

export default guide;

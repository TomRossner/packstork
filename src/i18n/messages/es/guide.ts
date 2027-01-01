import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const guide: Translation<Messages["guide"]> = {
  landing: {
    eyebrow: "La forma tranquila de planear un viaje en grupo",
    heading: "Planead el viaje juntos. Disfrutad cada día.",
    intro: "Un lugar compartido para el plan, el mapa, el tiempo, el equipaje y quién debe qué, para todos los que van.",
    register: "Empezar a planear",
    signIn: "Iniciar sesión",
    features: "Funciones",
    featuresTitle: "Todo lo que el viaje necesita, nada que no",
    featuresIntro: "Cada parte de Packstork hace bien una cosa, y todos en el viaje ven lo mismo.",
    map: {
      title: "Mapa",
      body: "Cada parada marcada, con indicaciones a un toque.",
    },
    schedule: {
      title: "Itinerario",
      body: "Vuelos, alojamientos y planes en una línea de tiempo día a día.",
    },
    weather: {
      title: "Tiempo",
      body: "El pronóstico de cada lugar, en los días que estás allí.",
    },
    documents: {
      title: "Documentos",
      body: "Pasaportes, billetes y seguro, listos cuando los necesites.",
    },
    packing: {
      title: "Equipaje",
      body: "Maletas hechas desde tu propio armario, con una lista compartida.",
    },
    expenses: {
      title: "Dinero",
      body: "Divide gastos de forma justa y mira quién debe a quién, en cualquier moneda.",
    },
    preview: {
      trip: "Fin de semana en Lisboa",
      dates: "9 – 12 oct",
      day: "Hoy",
      plan1: "Tranvía 28 a Alfama",
      plan2: "Cena en la taberna",
      weather: "Soleado, 24°",
      split: "Maya pagó la cena",
      splitAmount: "42 € · entre 3",
      packed: "12 de 15 listos",
    },
    stepsTitle: "Listo en tres pasos",
    step1: {
      title: "Crea un viaje",
      body: "Elige las fechas, los países y la moneda.",
    },
    step2: {
      title: "Invita a tu gente",
      body: "Comparte un enlace o un código QR. Todos planean juntos.",
    },
    step3: {
      title: "A viajar",
      body: "El itinerario, el tiempo y tus maletas viajan contigo.",
    },
    closingTitle: "¿Adónde vamos ahora?",
    closingBody: "Tu próximo viaje está a unos toques.",
    footer: "Hecho para quienes viajan juntos.",
  },
  how: {
    metaTitle: "Cómo funciona",
    metaDescription: "Qué hace cada parte de Packstork y cómo usarla.",
    heading: "Cómo funciona Packstork",
    intro: "Packstork reúne todo el viaje en un solo lugar para todos los que van: el plan, el tiempo, el dinero, los documentos y el equipaje. Esto es lo que hace cada parte.",
    gettingStarted: "Primeros pasos",
    steps: {
      create: {
        title: "Crea un viaje",
        body: "Pon tú el nombre, las fechas y los países, o deja que Storbert lo planifique y compara tres planes con precios.",
      },
      group: {
        title: "Suma al grupo",
        body: "Invita por correo o comparte un enlace o un código QR. Cualquiera con una cuenta de Packstork puede unirse.",
      },
      plan: {
        title: "Planificad juntos",
        body: "Añade destinos, vuelos, alojamientos y actividades. Todos trabajan con el mismo plan.",
      },
      pack: {
        title: "Haz la maleta y vete",
        body: "Mira la previsión, adjunta tus documentos y prepara la maleta desde tu armario con sugerencias según el tiempo.",
      },
    },
    worthKnowing: "Conviene saber",
    worthKnowingBody: "Cosas útiles que es fácil pasar por alto.",
    tips: {
      vote: {
        title: "Deja que tus amigos voten",
        body: "Comparte los planes de Storbert con un enlace. Tus amigos votan sin cuenta y leen los planes en su idioma.",
      },
      booking: {
        title: "Rellenar desde una confirmación",
        body: "Añade un PDF, una imagen o el texto del correo, y los vuelos, alojamientos, trenes y coches se rellenan solos.",
      },
      receipt: {
        title: "Escanear un recibo",
        body: "Haz una foto y se rellenan el comercio, el total, la moneda y la fecha. Tú eliges cómo dividirlo.",
      },
      closet: {
        title: "Varias prendas a la vez",
        body: "En una foto cabe todo un montón. Storbert hace la lista de lo que ve y tú marcas qué añadir.",
      },
      tickets: {
        title: "Tus billetes sin conexión",
        body: "El día del vuelo, tus billetes están arriba en el inicio del viaje. Abre Packstork con conexión antes de salir y también se abrirán sin ella.",
      },
      family: {
        title: "Enseña el viaje a la familia",
        body: "Compartir tiene un enlace para quien se queda en casa. Ve la ruta y los días, pero no el dinero ni los documentos.",
      },
    },
    insideTrip: "Dentro de un viaje",
    insideTripBody: "Cada viaje tiene estas pestañas. Todos los participantes pueden verlas y editarlas.",
    trip: {
      overview: {
        title: "Inicio del viaje",
        body: "El panel del viaje: lo que viene, el progreso del equipaje, tu saldo, una semana de tiempo, los viajeros y la ruta.",
        p1: "Durante el viaje, el inicio del viaje se abre en Hoy: lo siguiente con cuenta atrás, el alojamiento de esta noche, el tiempo de hoy y tu próximo vuelo. Encima hay botones rápidos para escanear un recibo, añadir un gasto, abrir billetes y documentos o preguntar a Storbert.",
        p2: "Cuando el viaje termina, su inicio cambia: quién debe todavía a quién, el viaje en cifras, lo que hicisteis cada día y un botón para copiarlo la próxima vez.",
        p3: "Copia el viaje desde su banner para planearlo otra vez en otras fechas, eligiendo qué lugares, planes, reservas y listas se copian. Las reservas copiadas aparecen como Aún sin reservar hasta que pulses Ya reservado.",
        p4: "Añade a un niño, o a alguien que no quiera registrarse, desde la lista de viajeros. Cuenta en los gastos, los asientos y el equipaje, y tú eliges quién paga. Si se une más tarde, vincúlalo a su cuenta.",
        p5: "Toca Buscar en la parte superior de cualquier página del viaje para encontrar un código de reserva, un plan, un alojamiento, un documento, un gasto, una tarea o un comentario, e ir directamente a él. Las maletas de los demás siguen siendo privadas.",
        p6: "La página Viajes pone primero tu próximo viaje: los días que faltan, lo siguiente, lo que queda por hacer y, desde dos semanas antes, tu equipaje. Durante el viaje muestra los planes de hoy.",
      },
      map: {
        title: "Mapa",
        body: "Paradas, alojamientos, actividades, planes y aeropuertos en un mapa compartido.",
        p1: "Añade un lugar a una actividad para marcarla. Elige un día sobre el mapa para ver solo ese día y toca un marcador para ver detalles y cómo llegar.",
      },
      weather: {
        title: "Tiempo",
        body: "Una previsión diaria para cada destino: temperatura, lluvia, viento y estado del cielo.",
        p1: "Las paradas a las que aún no llega la previsión muestran cómo suelen ser sus fechas, según los últimos cinco años.",
        p2: "Abre un día para verlo hora a hora: temperatura, lluvia, viento, amanecer y atardecer, y UV.",
        p3: "Lee las temperaturas en °C o °F: cámbialo arriba en Tiempo y se aplica en toda la app.",
      },
      schedule: {
        title: "Itinerario",
        body: "Cada día del viaje como lista o calendario, con vuelos y planes en orden.",
        p1: "Lo que aún no tiene día, como un evento que encontró Storbert, espera arriba hasta que elijas uno. Si acortas un viaje, los planes de los días quitados también aparecen ahí.",
        p2: "Packstork sigue comprobando los próximos vuelos y avisa a todos los pasajeros cuando cambian las horas o las terminales. El día antes de un vuelo recuerda a todos los que viajan que facturen, con el número de confirmación.",
        p3: "Si dos planes de las mismas personas coinciden en hora, el itinerario te avisa. Si tu vuelo sale la noche anterior, puedes empezar el viaje un día antes con un toque.",
        p4: "¿No van todos? Elige quién va a cada plan o actividad y quién se aloja en cada sitio. Los avisos solo cuentan a esas personas, y un coste nuevo se reparte entre ellas.",
      },
      stays: {
        title: "Alojamientos",
        body: "Hoteles y alquileres con fechas de entrada y salida, dirección y número de confirmación.",
        p1: "Guarda enlaces con un alojamiento, como su página de reserva. Si sus fechas quedan fuera del viaje, se marca para que lo corrijas.",
        p2: "Te avisa de las noches sin alojamiento y de si hay dos reservados para la misma noche.",
        p3: "¿No sabes la hora de entrada o de salida? Déjala vacía. La entrada aparece después del trayecto que te lleva hasta allí, y la salida antes del que te saca de allí.",
      },
      votes: {
        title: "Votaciones",
        body: "¿No os ponéis de acuerdo con el restaurante o el hotel? Que vote el grupo.",
        p1: "Cada uno marca las opciones que le van bien y puede proponer otra. Quien preguntó, o un admin, elige una y la añade a la agenda o a los alojamientos.",
        p2: "Puedes comentar las votaciones, los alojamientos y todo lo de la agenda. Abre un plan para leer sus comentarios o añadir uno.",
      },
      assistant: {
        title: "Pregunta a Storbert",
        body: "Un asistente para el viaje: pide un alojamiento más barato, una excursión de un día o un traslado al aeropuerto, y añade los cambios que te gusten.",
        p1: "Qué falta muestra noches sin alojamiento, vuelos sin forma de llegar o salir del aeropuerto, ideas sin reservar con el viaje cerca y viajeros sin seguro. No necesita IA, y también está en el inicio del viaje.",
        p2: "Pregunta con tus palabras. Storbert lee los planes, las reservas, el presupuesto, los pendientes y la lista de equipaje compartida del viaje (nunca los nombres ni los correos de los viajeros), busca cuando puede y sugiere cambios con precios y enlaces.",
        p3: "Nada cambia hasta que alguien del viaje marca los cambios y los aprueba. Las reservas nuevas llegan como Sin reservar, y todos reciben un aviso.",
        p4: "También puede sugerir sustituir o quitar algo. Nunca toca lo que está reservado o tiene un coste, y ves qué se quitará antes de aprobarlo. Las maletas de cada uno siguen siendo privadas: solo ve la lista compartida.",
        p5: "Sigue preguntando bajo una respuesta, por ejemplo «algo más barato», y recuerda de qué hablabais.",
      },
      money: {
        title: "Dinero",
        body: "Gastos compartidos y saldos en Gastos, y los costes planeados antes del viaje en Presupuesto.",
        p1: "Las tablas de Presupuesto cubren vuelos, alojamiento, coches y lo que sea. Impórtalas desde Excel y convierte una fila en un gasto real cuando se pague.",
        p2: "En Saldar cuentas, paga directamente con PayPal, Bit o PayBox si el otro viajero los añadió a su perfil.",
        p3: "Paga en cualquier moneda. Cada gasto se convierte al tipo de cambio de su día y lo conserva al editarlo.",
        p4: "Junta a una pareja o familia con Saldar cuentas juntos y tendrán un solo saldo. Al dividir un gasto a partes iguales, puedes contar cada pareja o familia como una sola parte.",
        p5: "¿Esperas que te devuelvan dinero? Toca Recordar junto al pago en Saldar cuentas, como mucho una vez al día. Viajes suma lo que queda pendiente entre tú y los demás en todos tus viajes.",
        p6: "Compara lo gastado con tu presupuesto, por categoría, y expórtalo todo a Excel.",
      },
      documents: {
        title: "Documentos",
        body: "Billetes, reservas y otros archivos para todo el grupo, más los documentos personales que adjuntan los viajeros.",
        p1: "Tu pasaporte y tu DNI solo se comparten con el grupo cuando los adjuntas a este viaje.",
        p2: "Entrada y visados muestra lo que cada país pide al pasaporte de cada viajero y avisa si el tuyo caduca demasiado pronto.",
        p3: "Guarda la caducidad de tu pasaporte en Documentos y Packstork te avisa con meses de antelación si no basta para un viaje o está por caducar. Solo te llega a ti.",
        p4: "Añadir cualquier documento acepta una reserva, póliza, recibo, entrada o pasaporte y encuentra su sitio. Tú revisas cada uno antes de guardarlo, y un archivo añadido en la página equivocada puede pasar a la correcta.",
      },
      insurance: {
        title: "Seguro",
        body: "La póliza de cada viajero: aseguradora, fechas, número, coste y el archivo.",
        p1: "Sube la póliza y Packstork lee la aseguradora, las fechas, el número y la prima.",
        p2: "Encima de las pólizas ves quién aún no tiene seguro, o no para todo el viaje.",
      },
      emergency: {
        title: "Emergencias",
        body: "A quién llamar en el viaje y qué debe saber quien ayude. También se abre sin conexión.",
        p1: "Los números de policía, ambulancia y bomberos de cada país, listos para llamar. Guarda tu embajada y añade el teléfono de emergencia de tu aseguradora en Seguro.",
        p2: "Añade tus alergias y necesidades médicas para que cualquiera del viaje pueda avisar a un médico. Es opcional y solo lo ven las personas de tus viajes.",
      },
      packing: {
        title: "Equipaje",
        body: "Tus bolsas y lo que va en cada una, más una lista compartida para el grupo.",
        p1: "Sugerir ropa elige prendas de tu armario según la previsión y los planes de cada día, y explica por qué.",
        p2: "La lista compartida es para lo que todos deberían llevar. Cada uno elige en cuál de sus bolsas va cada cosa y marca su propia copia.",
        p3: "Para lo que el grupo necesita una sola vez, como un botiquín, elige quién lo lleva.",
        p4: "Guarda tus bolsas como lista, por ejemplo \"Viaje de esquí\", y añádela a una bolsa en cualquier viaje. Tus listas guardadas son privadas.",
      },
      todos: {
        title: "Pendientes",
        body: "Lo que hay que resolver antes del viaje, como la eSIM o el seguro, con recordatorios.",
        p1: "Un pendiente puede ser para todos, y cada uno marca el suyo, o para una sola persona.",
        p2: "Packstork avisa a quien aún no lo ha hecho el día que vence, y antes si añades recordatorios, a las 9:00 de su hora. Quien siga sin hacerlo recibe un último aviso el primer día del viaje.",
        p3: "Ponle fecha antes del viaje o en un día del viaje, como reservar el museo el día 3.",
      },
    },
    yourAccount: "En tu cuenta",
    yourAccountBody: "Esto es tuyo y te acompaña a cada viaje.",
    account: {
      closet: {
        title: "Armario",
        body: "La ropa y el equipo que tienes, con las temperaturas, el tiempo y las actividades para las que sirve cada prenda.",
        p1: "Tu armario te acompaña a cada viaje y alimenta las sugerencias de equipaje.",
      },
      documents: {
        title: "Documentos",
        body: "Pasaportes, DNI y permisos se quedan en tu cuenta, solo para ti.",
        p1: "Adjunta un documento a un viaje solo cuando ese viaje lo necesite.",
      },
      notifications: {
        title: "Notificaciones",
        body: "La campana muestra cambios del viaje, gastos nuevos, invitaciones y novedades de vuelos.",
        p1: "Activa las alertas push una vez en el panel para recibirlas aunque Packstork esté cerrada. Cada dispositivo lo recuerda y puedes desactivarlas ahí cuando quieras.",
        p2: "En tu perfil, elige de qué enterarte, silencia un viaje o recibe un solo resumen por la tarde.",
      },
      app: {
        title: "Instala la app",
        body: "Añade Packstork a tu pantalla de inicio o escritorio y se abrirá en su propia ventana, como cualquier otra app.",
        p1: "Usa Instala la app en tu página de perfil. En iPhone, toca Compartir en Safari y luego Añadir a pantalla de inicio.",
        p2: "Sin conexión, la página sin conexión sigue mostrando los viajes en curso o que empiezan en dos semanas, con sus días, alojamientos, equipaje, datos de emergencia y documentos adjuntos.",
        p3: "Ahí también puedes añadir un gasto. Se añade al viaje cuando abras Packstork con conexión.",
      },
      profile: {
        title: "Perfil",
        body: "Tu foto, tus datos de contacto, tu país de residencia y tu tema, además de una lista de tus viajes.",
        p1: "Activa el calendario para ver tus viajes, vuelos y planes en Google, Apple u Outlook Calendar.",
        p2: "Añade tus pasaportes para las normas de entrada de cada viaje, y tu PayPal.me, Bit o PayBox para que te devuelvan el dinero.",
        p3: "¿Algo no funciona? Abre el menú de tu foto y toca Informar de un problema.",
      },
    },
    readingTitle: "Leemos los archivos por ti.",
    readingBody: "Allí donde subas un documento, una póliza, un recibo, una confirmación de reserva, una foto de ropa o una hoja de Excel, Packstork rellena el formulario por ti. Revisa lo que leyó antes de guardar.",
    goToTrips: "Ir a mis viajes",
  },
};

export default guide;

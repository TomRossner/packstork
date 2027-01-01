import type { LegalText } from "./types";

const es: LegalText = {
  updated: "Última actualización: {date}",
  draft: "Borrador para revisar. Las partes resaltadas aún están por completar.",
  missing: { operator: "tu nombre o empresa", email: "correo de contacto", country: "tu país" },
  translationNote: "Esto es una traducción. Si hay diferencias, vale la versión en inglés, en la medida en que la ley lo permita.",
  privacy: {
    title: "Política de privacidad",
    description: "Qué guarda Packstork sobre ti, quién más lo trata y cómo pedir que se borre.",
    intro:
      "Packstork guarda lo que tú y tu grupo escribís para poder planificar el viaje. No hay anuncios ni herramientas externas de análisis o seguimiento, y no vendemos tus datos. Sí llevamos un registro propio y sencillo de cómo se usa la app, que se explica más abajo.",
    sections: [
      {
        title: "Quién es el responsable",
        body: [
          "Packstork está a cargo de {operator}, que decide cómo se usan tus datos (el «responsable del tratamiento» según la ley europea). Para cualquier pregunta o solicitud sobre tus datos, escribe a {email}.",
        ],
      },
      {
        title: "Qué guardamos",
        body: [
          [
            "<b>Tu cuenta:</b> nombre, correo electrónico y, si usas contraseña, esta en forma cifrada e irreconocible (hash). Al registrarte te pedimos tu fecha de nacimiento para comprobar que tienes la edad mínima. Si te registras con tu correo, también te pedimos género, teléfono, país, ciudad y dirección.",
            "<b>Datos opcionales:</b> una foto de perfil, los países de tus pasaportes, tus alergias y necesidades médicas, y tus datos de PayPal, Bit o PayBox para que puedan devolverte dinero.",
            "<b>Tus viajes:</b> lugares, fechas, vuelos, alojamientos, transporte, actividades, gastos, quién debe a quién y quiénes saldan cuentas juntos, pendientes, listas de equipaje y los correos de las personas a las que invitas.",
            "<b>Votaciones y comentarios dentro de un viaje:</b> las preguntas y opciones que añades, lo que marcas y lo que escribes.",
            "<b>Viajeros que añades sin cuenta,</b> como los niños: el nombre que les das, quién paga por ellos, las alergias que indiques y su parte en los gastos, los asientos y el equipaje del viaje.",
            "<b>Los archivos que subes:</b> pasaportes, documentos de identidad, visados y otros documentos, pólizas de seguro, recibos y fotos del armario, junto con datos como números de documento y fechas de caducidad.",
            "<b>Lo que preguntas a Storbert,</b> nuestro planificador y asistente de viaje con IA, y lo que responde.",
            "<b>Tu plan y tus límites:</b> si tienes Premium y cuánto has usado cada mes de tu límite de IA. Si compras Premium, también guardamos el código de la compra en Google Play, sus fechas y si se renueva, pero nunca los datos de tu tarjeta. También anotamos cuánta IA usó cada petición, para saber lo que cuesta.",
            "<b>Votos en planes compartidos:</b> el nombre que escribes, los planes que eliges y tu comentario. No hace falta cuenta para votar.",
            "<b>Cómo usas la app:</b> qué partes abres y qué haces en ellas, como empezar un plan o añadir un gasto, con detalles sencillos como el tipo de viaje o el número de viajeros. Este registro nunca contiene nada que hayas escrito.",
            "<b>Errores y avisos de problemas:</b> cuando algo falla, qué ha fallado y en qué tipo de página, sin indicar a quién le pasó. Si informas de un problema, guardamos tu mensaje, el tipo de página en la que estabas, tu navegador y tu idioma, y tu cuenta si has iniciado sesión.",
            "<b>Datos técnicos:</b> tu idioma, tu zona horaria y qué notificaciones has elegido, la dirección que tu navegador nos da para las notificaciones si las activas, y registros del servidor con tu dirección IP, tu navegador y las páginas solicitadas.",
          ],
          "Algunos de estos datos pueden ser delicados. Una póliza o un recibo, por ejemplo, puede mencionar tu salud, y las alergias son datos de salud. Añade solo lo que quieras guardar aquí.",
        ],
      },
      {
        title: "Iniciar sesión con Google",
        body: [
          "Si inicias sesión con Google, recibimos tu nombre y tu correo, y los usamos solo para crear tu cuenta y darte acceso. No recibimos tu contraseña de Google ni acceso a tu Gmail, Calendar, Drive o contactos.",
        ],
      },
      {
        title: "Para qué los usamos",
        body: [
          [
            "<b>Para ofrecerte la app en la que te registraste:</b> tu cuenta, tus viajes, los recordatorios y lo que compartes con tu grupo.",
            "<b>Para que sea segura y funcione:</b> registros, copias de seguridad y límites a los intentos repetidos de inicio de sesión. Es nuestro interés legítimo.",
            "<b>Para mejorarla:</b> miramos qué partes se usan, qué falla y de qué se informa. Es nuestro interés legítimo. Puedes oponerte escribiendo a {email}.",
            "<b>Porque tú lo elegiste:</b> las notificaciones y los datos opcionales de arriba. Puedes desactivar las notificaciones y borrar esos datos cuando quieras.",
          ],
        ],
      },
      {
        title: "Quién puede verlos",
        body: [
          [
            "<b>Las personas de tu viaje</b> ven tu nombre, tu foto, los países de tus pasaportes, las alergias y necesidades médicas que hayas añadido, los datos de pago que no hayas ocultado y todo lo que se añade al viaje, incluidos documentos, recibos, gastos, votaciones y comentarios. También pueden ver y preparar las maletas de los viajeros sin cuenta. No ven tu teléfono, tu dirección ni tu fecha de nacimiento.",
            "<b>Tus propios documentos, tu armario y tus listas de equipaje guardadas</b> son privados. Un documento que añades a un viaje lo pueden abrir todas las personas de ese viaje.",
            "<b>Quien tenga el enlace familiar de un viaje</b> puede ver una página de solo lectura con nombres de pila, lugares, vuelos y alojamientos reservados y los planes de cada día. No incluye a los viajeros sin cuenta, ni gastos, documentos, datos de emergencia, notas, comentarios o números de confirmación. Un administrador del viaje puede desactivarlo.",
            "<b>Quien tenga el enlace para votar un plan</b> puede ver los planes, sus precios y fechas, el lugar de salida, las edades de los niños y tu nombre de pila. Después de votar, también ve los nombres, votos y comentarios de todos. Tu presupuesto y tu nota no se muestran, aunque un plan puede mencionar algo de la nota. Puedes desactivar el enlace.",
            "<b>Quien tenga tu enlace de calendario</b> puede ver sus eventos, así que no lo compartas.",
            "<b>Quien administra el servidor</b> tiene acceso técnico a los datos guardados, y solo lo usa para resolver problemas, ver cómo se usa la app, atender tus solicitudes o cumplir una obligación legal.",
          ],
        ],
      },
      {
        title: "Servicios que ayudan a que Packstork funcione",
        body: [
          "A cada uno le enviamos solo lo que necesita:",
          [
            "<b>Hostinger</b> aloja en Francia el servidor, la base de datos y las copias de seguridad.",
            "<b>Cloudflare</b> guarda los archivos que subes, cifrados, en la Unión Europea.",
            "<b>Resend</b> envía nuestros correos: los de tu cuenta, como el enlace para confirmar tu dirección, los avisos de problemas que nos mandas y las invitaciones a viajes. Una invitación llega a la dirección que escribes, con tu nombre y el nombre y las fechas del viaje.",
            "<b>Neon</b> nos conecta con modelos de IA de Google y Anthropic, que explicamos en el apartado siguiente.",
            "<b>Google</b> ofrece el inicio de sesión, los mapas, la búsqueda de lugares y los logotipos de aerolíneas. Tu navegador carga los mapas y logotipos directamente, por lo que Google recibe tu dirección IP. Se les aplica la <googlePrivacy>Política de privacidad de Google</googlePrivacy>.",
            "<b>Google Play</b> cobra el pago si compras Premium en la app para Android, y nos dice si la suscripción está pagada, cancelada o reembolsada.",
            "<b>Tavily</b> recibe las búsquedas web que hace Storbert.",
            "<b>AeroDataBox, a través de RapidAPI,</b> recibe números de vuelo, aeropuertos y fechas. <b>Open-Meteo</b> recibe las coordenadas de un lugar y fechas. <b>Frankfurter</b> y una lista de tipos de cambio que sirve <b>jsDelivr</b> reciben códigos de moneda y fechas. <b>DuckDuckGo</b> recibe el nombre de un sitio web que enlazas, para encontrar su icono. A ninguno le decimos quién eres.",
            "<b>El fabricante de tu navegador,</b> como Google, Apple o Mozilla, entrega las notificaciones si las activas.",
          ],
          "Si añades una foto al armario pegando una dirección web, tu navegador la carga desde ese sitio. Algunas de estas empresas están fuera de tu país, también en Estados Unidos, donde las leyes de privacidad pueden ser distintas de las tuyas.",
        ],
      },
      {
        title: "Cómo se usa la IA",
        body: [
          [
            "<b>Leer archivos:</b> cuando añades un documento de identidad, una póliza de seguro, un recibo, una foto de ropa o un archivo para los documentos de un viaje, el archivo completo puede enviarse a un modelo de IA para saber qué es y rellenar el formulario por ti. Eso incluye los pasaportes escaneados. Lo mismo ocurre con una hoja de presupuesto que importes y con una confirmación de reserva que subas o pegues, con los nombres y precios que contenga. Packstork no guarda la confirmación, solo los datos que añadas, salvo que el archivo se guarde con los documentos del viaje. En Añadir cualquier documento, esa opción está marcada hasta que la quites.",
            "<b>Planificar:</b> cuando Storbert planea un viaje, la IA recibe el viaje que describes. Cuando alguien abre los planes en otro idioma, la IA recibe su texto para traducirlo. Cuando preguntas a Storbert por un viaje, recibe tu pregunta, las preguntas y respuestas a las que da continuidad, y los lugares, fechas, planes, reservas y precios del viaje, el tiempo, los pendientes, la lista de equipaje compartida, el presupuesto, los totales gastados por categoría y los tipos y fechas de los seguros. Recibe el número de viajeros pero no sus nombres ni correos, salvo que alguien los haya escrito en un título. No recibe las maletas, los documentos, los detalles de las pólizas, las alergias, los votos ni los comentarios de nadie.",
            "<b>Hacer la maleta:</b> las sugerencias de ropa usan la lista de tu armario, el tiempo y tus planes.",
          ],
          "La IA solo rellena formularios y hace sugerencias. Tú decides qué guardar, y no toma decisiones sobre ti.",
        ],
      },
      {
        title: "Cookies y almacenamiento en tu dispositivo",
        body: [
          "Usamos cookies para mantener tu sesión iniciada y recordar tu idioma, el tema y algunas opciones de visualización. Ninguna se usa para publicidad. Tu navegador también recuerda algunas opciones y guarda una copia sin conexión de los viajes en curso o a punto de empezar, con sus documentos y su página de emergencias, incluidas las alergias de las personas del viaje, y tu equipaje. Los gastos que añades sin conexión esperan ahí hasta que se envían. Esa copia se borra al cerrar sesión, así que ciérrala si compartes el dispositivo. Si votas un plan sin tener cuenta, una cookie recuerda tu voto unos seis meses para que puedas cambiarlo.",
        ],
      },
      {
        title: "Cuánto tiempo los guardamos",
        body: [
          [
            "<b>Tu cuenta y tus viajes:</b> hasta que los elimines. Lo que eliminas desaparece de la app al momento.",
            "<b>Votos:</b> hasta que quites el tuyo, o hasta que el plan se rehaga o se elimine.",
            "<b>Los archivos subidos:</b> hasta que los elimines o los sustituyas, o elimines el viaje o la cuenta a la que pertenecen.",
            "<b>Las copias de seguridad:</b> unas dos semanas, así que los datos y archivos eliminados siguen en ellas durante ese tiempo.",
            "<b>Los registros del servidor web:</b> unas dos semanas.",
            "<b>Los registros de uso y los avisos de problemas:</b> un año. <b>Los registros de errores:</b> 90 días desde la última vez que ocurrió el error. Los avisos también nos llegan por correo, así que puede quedar una copia en nuestro buzón.",
          ],
        ],
      },
      {
        title: "Eliminar tu cuenta",
        body: [
          "Puedes eliminar tu cuenta desde el menú de tu perfil. Los viajes que son tuyos pasan a otro viajero, junto con los documentos y pólizas que añadiste a ellos. Si no hay nadie más en un viaje, se elimina.",
          "Se borran tu perfil, tus documentos, tu armario, tus listas de equipaje, los planes de viaje guardados, tus preguntas al asistente, los registros de uso y tus avisos de problemas, junto con sus archivos. Si compartiste gastos con otras personas, esos gastos se conservan para que los saldos cuadren, con el nombre «Deleted traveler» (viajero eliminado) y sin ningún dato de tu perfil. También se borran tus votos y comentarios. Las preguntas que hiciste al grupo y los viajeros que añadiste sin cuenta se quedan en el viaje para los demás.",
          "Si tienes una suscripción Premium, pedimos a Google Play que la detenga y guardamos solo el código de la compra de Google hasta que esté hecho.",
        ],
      },
      {
        title: "Tus derechos",
        body: [
          "Puedes ver y cambiar la mayoría de tus datos en la app. Según dónde vivas, también puedes tener derecho a obtener una copia, a corregirlos o borrarlos, a limitar su uso u oponerte a él, o a llevarlos a otro servicio. Escribe a {email} y te responderemos en un mes como máximo. También puedes reclamar ante la autoridad de protección de datos de tu país.",
        ],
      },
      {
        title: "Seguridad",
        body: [
          "Las conexiones están cifradas, las contraseñas se guardan como hash y los archivos solo los puede abrir quien tiene permiso para verlos. Ningún servicio es totalmente seguro. Si un incidente pone en riesgo tus datos, te avisaremos a ti y a las autoridades como exige la ley.",
        ],
      },
      {
        title: "Menores",
        body: [
          "Las cuentas son para personas de 16 años o más, y lo comprobamos con la fecha de nacimiento que das al registrarte. Si añades a un menor a tu viaje, o sus datos o documentos, hazlo como su padre, madre o tutor, o con permiso de esa persona.",
        ],
      },
      {
        title: "Cambios",
        body: [
          "Si esta política cambia, actualizaremos la fecha de arriba y te avisaremos en la app o por correo cuando el cambio sea importante. Consulta también los <terms>Términos de uso</terms>.",
        ],
      },
    ],
  },
  terms: {
    title: "Términos de uso",
    description: "Las reglas para usar Packstork y lo que puedes esperar de la app.",
    intro:
      "Estos términos son un acuerdo entre tú y {operator}, a cargo de Packstork. Al crear una cuenta o usar la app, los aceptas.",
    sections: [
      {
        title: "Qué es Packstork",
        body: [
          "Packstork ayuda a los grupos a planificar viajes juntos: lugares, reservas, gastos, documentos y equipaje. Es gratis. Planificar con Storbert, hacerle preguntas y la lectura de archivos con IA tienen límites mensuales, que Premium aumenta. No es una agencia de viajes, una aseguradora ni un banco. No reserva viajes, no vende seguros y no mueve dinero.",
        ],
      },
      {
        title: "Premium",
        body: [
          "Premium es una suscripción opcional que aumenta los límites mensuales que aparecen en la página de Premium. Cuando está a la venta, se compra en la app de Packstork para Android, a través de Google Play. Es solo para tu cuenta, y lo que no uses en un mes no pasa al siguiente.",
          [
            "<b>Precio y pago:</b> Google Play muestra el precio y cada cuánto se paga antes de que confirmes. Cobra el pago según sus propias condiciones.",
            "<b>Renovación:</b> la suscripción se renueva sola al final de cada periodo hasta que la canceles. Puedes cancelarla en cualquier momento en Google Play, en tus suscripciones. Después conservas Premium hasta el final del periodo que pagaste. Desinstalar la app no la cancela.",
            "<b>Reembolsos:</b> pide el reembolso en Google Play o escribe a {email} si eso no funciona. Cancelar detiene el próximo pago, pero no reembolsa el último. Conservas cualquier derecho a anular una compra o a recuperar tu dinero que te dé la ley.",
            "<b>Eliminar tu cuenta:</b> también detiene la suscripción, y pierdes el tiempo de Premium que te quede.",
            "<b>Cambios:</b> si subimos el precio o reducimos lo que incluye Premium, te avisaremos antes de que se aplique, para que puedas cancelar.",
          ],
        ],
      },
      {
        title: "Tu cuenta",
        body: [
          [
            "Debes tener al menos 16 años.",
            "Da datos correctos y usa un correo que sea tuyo.",
            "No compartas tu contraseña. Avísanos si crees que otra persona ha usado tu cuenta.",
            "Puedes eliminar tu cuenta cuando quieras desde tu perfil.",
          ],
        ],
      },
      {
        title: "Planificar con otras personas",
        body: [
          "Lo que añades a un viaje se comparte con todas las personas que participan en él, y pueden usar, cambiar o quitar gran parte. Los administradores del viaje pueden invitar y quitar a personas y compartir el enlace familiar. Solo quien creó el viaje puede eliminarlo. Invita a gente de confianza y piénsalo antes de añadir un documento a un viaje.",
        ],
      },
      {
        title: "Lo que añades",
        body: [
          "Tu contenido sigue siendo tuyo. Nos permites guardarlo, copiarlo, tratarlo y mostrarlo solo en la medida necesaria para que Packstork funcione para ti y tu grupo, como describe la <privacy>Política de privacidad</privacy>.",
          "Añade solo lo que tengas derecho a compartir. Pide permiso antes de añadir documentos o datos personales de otra persona.",
        ],
      },
      {
        title: "Uso correcto",
        body: [
          "Por favor, no hagas lo siguiente:",
          [
            "incumplir la ley o subir algo ilegal, dañino o ajeno sin permiso",
            "intentar acceder a cuentas, viajes o archivos que no se han compartido contigo",
            "interrumpir el servicio, saltarte sus límites o recopilar datos de forma automática",
            "usarlo para enviar spam o acosar a alguien",
          ],
        ],
      },
      {
        title: "Compruébalo antes de viajar",
        body: [
          "Los horarios de vuelo, el tiempo, los tipos de cambio, los precios, los mapas, las notas sobre visados y entrada, los números de emergencia y las sugerencias de la IA vienen de otras fuentes o de herramientas automáticas. Pueden ser erróneos, incompletos o estar desactualizados. Confirma todo lo importante con la aerolínea, tu alojamiento, tu aseguradora o la embajada del país antes de reservar o viajar.",
          "Lo mismo vale para los recordatorios y los datos leídos de tus archivos. Revísalos, y no dependas de Packstork como única copia de un documento ni como único aviso de una fecha límite.",
        ],
      },
      {
        title: "Dinero entre viajeros",
        body: [
          "Los saldos reflejan lo que ha escrito tu grupo. Los pagos entre vosotros se hacen fuera de Packstork, con servicios como PayPal, Bit o PayBox y según sus propias condiciones. Comprueba la persona y el importe antes de pagar. Los desacuerdos sobre gastos los resuelve tu grupo.",
        ],
      },
      {
        title: "Servicios de otras empresas",
        body: [
          "Packstork enlaza y usa servicios que no controlamos, como webs de reservas, y al usarlos se aplican sus condiciones. Los mapas y la búsqueda de lugares son de Google, así que al usarlos también aceptas los <mapsTerms>Términos de Google Maps</mapsTerms> y la <googlePrivacy>Política de privacidad de Google</googlePrivacy>.",
        ],
      },
      {
        title: "Disponibilidad y cambios en la app",
        body: [
          "Intentamos que Packstork funcione bien, pero no podemos prometer que esté siempre disponible, que no tenga errores ni que conserve todas las funciones. Si decidimos cerrarlo, intentaremos avisarte con tiempo para que guardes lo que necesites.",
        ],
      },
      {
        title: "Fin del acceso",
        body: [
          "Podemos suspender o cerrar una cuenta que incumpla estos términos o ponga en riesgo a otras personas. Te diremos el motivo cuando sea posible, y puedes escribirnos si crees que nos hemos equivocado.",
        ],
      },
      {
        title: "Nuestra responsabilidad",
        body: [
          "Packstork se ofrece tal como es. En la medida en que la ley lo permita, no respondemos de pérdidas indirectas ni de pérdidas como vuelos perdidos, entradas denegadas, gastos de reserva o pagos entre viajeros que se deban a haber confiado en la app.",
          "Nada de esto limita la responsabilidad que la ley no permite limitar, como en caso de fraude o de daños por negligencia grave, ni te quita los derechos que tienes como consumidor.",
        ],
      },
      {
        title: "Ley y conflictos",
        body: [
          "A estos términos se les aplica la ley del siguiente país: {country}. Si eres consumidor, conservas además la protección del país en el que vives. Escríbenos primero, por favor, para que podamos intentar resolverlo.",
        ],
      },
      {
        title: "Cambios y contacto",
        body: [
          "Podemos actualizar estos términos. Cambiaremos la fecha de arriba y te avisaremos en la app o por correo antes de que entre en vigor un cambio importante. Si no estás de acuerdo, puedes dejar de usar Packstork y eliminar tu cuenta. ¿Preguntas? Escribe a {email}.",
        ],
      },
    ],
  },
};

export default es;

import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const storbert: Translation<Messages["storbert"]> = {
  more: "Otro consejo de Storbert",
  loading: "Un momento…",
  plan: "Planea con Storbert",
  meet: {
    title: "Te presentamos a Storbert",
    body: "Storbert es tu guía de viaje con IA. Planea viajes completos, detecta lo que falta y sugiere cambios. Tú decides qué añadir.",
    planTitle: "Planea un viaje desde cero",
    planBody: "Dile quién va, cuándo y con qué presupuesto. Compara vuelos, alojamientos y formas de moverse.",
    spotTitle: "Detecta lo que falta",
    spotBody: "Una noche sin alojamiento o ningún traslado desde el aeropuerto: él te avisa.",
    askTitle: "Ayuda en cada viaje",
    askBody: "Pídele un alojamiento más barato o una idea para un día de lluvia. Nada cambia hasta que lo añades.",
    honest: "Storbert es una IA y puede equivocarse. Comprueba precios y horarios antes de reservar.",
  },
  planner: {
    hello: "Hola, soy Storbert, tu guía de viaje con IA. Dime quién va y cuándo, y yo me encargo de buscar.",
    places: "¿No sabes adónde ir? Deja los destinos vacíos y te sugeriré tres.",
    children: "¿Viajas con niños? Añade sus edades y calcularé el precio de cada uno por separado.",
    booking: "Nunca reservo nada. Tú recibes los enlaces y tú decides.",
  },
  ask: {
    hello: "Hola, soy Storbert. Puedo ver los lugares, las fechas y las reservas de este viaje. ¿Qué necesitas?",
    detail: "Los detalles me ayudan. «Un alojamiento con piscina por menos de 150 € la noche» funciona mejor que «un hotel bonito».",
    change: "¿Han cambiado los planes? Cuéntame qué ha pasado y te sugeriré qué hacer.",
    check: "Puedo equivocarme, así que comprueba precios y horarios antes de reservar.",
  },
  work: {
    thinking: "Déjame pensar qué le va bien a tu grupo.",
    searching: "Estoy mirando vuelos, alojamientos y precios.",
    writing: "Estoy armando un plan con lo que encontré.",
    fixing: "Hay un detalle que no cuadra. Lo estoy corrigiendo.",
  },
  found: "Esto es lo que encontré. Compara los planes y elige el que más te guste.",
  added: "¡Tu viaje está actualizado!",
  next: {
    title: "¿Planeas otro viaje?",
    body: "Dime tus fechas y tu presupuesto, y te sugeriré planes para comparar.",
  },
  empty: {
    button: "Pide ideas a Storbert",
  },
  panel: {
    title: "Pregunta a Storbert sobre esta sección",
    all: "Todas las preguntas y respuestas",
    ready: "Storbert tiene una respuesta",
    working: "Storbert está en ello",
    askedIn: "Preguntado en {section}",
  },
  sections: {
    stays: {
      hint: "Puedo buscar alojamiento o cambiar una idea por otra mejor.",
      ask1: "Busca dónde dormir las noches que aún no tienen alojamiento.",
      ask2: "Cambia los alojamientos sin reservar por otros más baratos.",
      ask3: "¿Nuestros alojamientos están cerca de lo que vamos a hacer?",
    },
    schedule: {
      hint: "Puedo llenar un día libre o cambiar algo que ya no encaja.",
      ask1: "Sugiere algunas cosas que hacer en este viaje.",
      ask2: "Puede que llueva: cambia un plan al aire libre por algo bajo techo.",
      ask3: "¿Cómo llegamos del aeropuerto al alojamiento?",
    },
    map: {
      hint: "Puedo sugerir lugares que añadir y qué hacer en cada uno.",
      ask1: "Sugiere un lugar que merezca la pena añadir a este viaje.",
      ask2: "¿Qué merece la pena ver cerca de nuestros alojamientos?",
      ask3: "¿Hay paradas demasiado lejos entre sí?",
    },
    packing: {
      hint: "Puedo añadir cosas a la lista compartida o quitar lo que no haga falta. No veo las maletas de nadie.",
      ask1: "¿Qué debería haber en la lista de equipaje compartida?",
      ask2: "¿Qué necesitamos para el tiempo que hará allí?",
      ask3: "Quita lo que no vamos a necesitar.",
    },
    money: {
      hint: "Puedo completar el presupuesto y buscar dónde ahorrar. Veo totales, no quién pagó.",
      ask1: "¿Qué falta en nuestro presupuesto?",
      ask2: "¿Dónde podemos ahorrar?",
      ask3: "¿Cuánto deberíamos prever para comida?",
    },
    insurance: {
      hint: "Puedo explicar qué cobertura buscar. No puedo leer tus pólizas, así que confirma los detalles con la aseguradora.",
      ask1: "¿Qué debería cubrir nuestro seguro en este viaje?",
      ask2: "¿Nuestras pólizas cubren todas las fechas del viaje?",
      ask3: "¿Cuánto nos costaría más o menos un seguro?",
    },
    todos: {
      hint: "Puedo sugerir qué resolver antes de salir y quitar lo que ya no haga falta.",
      ask1: "¿Qué deberíamos dejar hecho antes de este viaje?",
      ask2: "¿Qué hay que reservar con tiempo?",
      ask3: "Quita los pendientes que ya no necesitamos.",
    },
  },
};

export default storbert;

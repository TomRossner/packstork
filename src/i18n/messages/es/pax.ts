import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const pax: Translation<Messages["pax"]> = {
  more: "Otro consejo de Pax",
  loading: "Un momento…",
  plan: "Planea con Pax",
  meet: {
    title: "Te presentamos a Pax",
    body: "Pax es tu guía de viaje con IA. Planea viajes completos, detecta lo que falta y sugiere cambios. Tú decides qué añadir.",
    planTitle: "Planea un viaje desde cero",
    planBody: "Dile quién va, cuándo y con qué presupuesto. Compara vuelos, alojamientos y formas de moverse.",
    spotTitle: "Detecta lo que falta",
    spotBody: "Una noche sin alojamiento o ningún traslado desde el aeropuerto: él te avisa.",
    askTitle: "Ayuda en cada viaje",
    askBody: "Pídele un alojamiento más barato o una idea para un día de lluvia. Nada cambia hasta que lo añades.",
    honest: "Pax es una IA y puede equivocarse. Comprueba precios y horarios antes de reservar.",
  },
  planner: {
    hello: "Hola, soy Pax, tu guía de viaje con IA. Dime quién va y cuándo, y yo me encargo de buscar.",
    places: "¿No sabes adónde ir? Deja los destinos vacíos y te sugeriré tres.",
    children: "¿Viajas con niños? Añade sus edades y calcularé el precio de cada uno por separado.",
    booking: "Nunca reservo nada. Tú recibes los enlaces y tú decides.",
  },
  ask: {
    hello: "Hola, soy Pax. Puedo ver los lugares, las fechas y las reservas de este viaje. ¿Qué necesitas?",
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
  added: "¡Añadido a tu viaje!",
  next: {
    title: "¿Planeas otro viaje?",
    body: "Dime tus fechas y tu presupuesto, y te sugeriré planes para comparar.",
  },
  empty: {
    button: "Pide ideas a Pax",
    stays: "Busca dónde dormir las noches que aún no tienen alojamiento.",
    schedule: "Sugiere algunas cosas que hacer en este viaje.",
    todos: "¿Qué deberíamos dejar hecho antes de este viaje?",
  },
};

export default pax;

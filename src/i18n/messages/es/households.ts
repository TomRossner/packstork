import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const households: Translation<Messages["households"]> = {
  title: "Parejas y familias",
  trigger: "Saldar cuentas juntos",
  description: "Junta a una pareja o familia y tendrán un solo saldo. La parte de cada persona en cada gasto no cambia.",
  together: "Juntos ahora",
  change: "Cambiar",
  separate: "Saldar por separado",
  separateTitle: "¿Saldar por separado?",
  separateBody: "{names} volverán a tener cada uno su propio saldo. No cambia ningún gasto.",
  who: "¿Quiénes saldan cuentas juntos?",
  whoIn: "¿Quién está con {names}?",
  submit: "Saldar cuentas juntos",
  guestsHint: "Si otro viajero paga la parte de alguien, esa persona va con ese viajero.",
  badge: "Con {names}",
  split: {
    option: "Una parte por pareja o familia",
    asOne: "{names} cuentan como una sola parte.",
    done: "Dividido por familias",
  },
  remind: {
    button: "Recordar a {name}",
    sent: "Recordatorio enviado {when}",
    justNow: "ahora mismo",
  },
  across: {
    title: "En todos tus viajes",
    getBack: "Te deben {amount}",
    owe: "Debes {amount}",
    even: "En paz",
    hint: "Aquí se suman los viajes en la misma moneda. Registra cada pago en su viaje.",
  },
  errors: {
    notOnTrip: "Esa persona no está en este viaje.",
    two: "Elige al menos dos viajeros.",
    gone: "Este grupo ya ha cambiado. Recarga la página.",
    ownOnly: "Solo puedes cambiar tu propia pareja o familia. Un admin puede cambiar las demás.",
    taken: "Alguien que elegiste ya está en otra pareja o familia. Un admin puede cambiarlo.",
    nothingOwed: "Aquí ya no te deben nada.",
    noAccount: "No tiene cuenta, así que no se le puede avisar.",
  },
};

export default households;

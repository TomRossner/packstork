import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const offlineExpenses: Translation<Messages["offlineExpenses"]> = {
  sent: {
    one: "Die offline hinzugefügte Ausgabe ist jetzt in der Reise.",
    other: "Die {count} offline hinzugefügten Ausgaben sind jetzt in der Reise.",
  },
  failed: "{title} ({amount}) wurde nicht hinzugefügt",
  discard: "Entfernen",
  dismiss: "Schließen",
  errors: {
    unreadable: "Ein Teil davon war nicht lesbar. Füge sie in der Reise noch einmal hinzu.",
    notOnTrip: "Du bist nicht mehr auf dieser Reise.",
  },
};

export default offlineExpenses;

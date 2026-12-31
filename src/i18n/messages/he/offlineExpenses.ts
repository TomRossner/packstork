import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const offlineExpenses: Translation<Messages["offlineExpenses"]> = {
  sent: {
    one: "ההוצאה שהוספתם בלי חיבור נמצאת עכשיו בטיול.",
    two: "שתי ההוצאות שהוספתם בלי חיבור נמצאות עכשיו בטיול.",
    other: "{count} ההוצאות שהוספתם בלי חיבור נמצאות עכשיו בטיול.",
  },
  failed: "ההוצאה {title} ({amount}) לא נוספה",
  discard: "הסרה",
  dismiss: "סגירה",
  errors: {
    unreadable: "לא הצלחנו לקרוא חלק מהפרטים. הוסיפו אותה שוב בטיול.",
    notOnTrip: "אתם כבר לא בטיול הזה.",
  },
};

export default offlineExpenses;

import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const bookingImport: Translation<Messages["bookingImport"]> = {
  open: "מילוי מתוך אישור הזמנה",
  openHint: "הוסיפו PDF, תמונה או את המייל, והפרטים ימולאו כדי שתבדקו אותם.",
  byHand: "מילוי ידני",
  file: "אישור הזמנה, PDF או תמונה",
  paste: "או הדביקו את המייל",
  pastePlaceholder: "הדביקו כאן את כל האישור",
  privacy: "בינה מלאכותית קוראת את האישור וממלאת את הפרטים. Packstork לא שומר את הקובץ או את הטקסט.",
  read: "קריאת האישור",
  reading: "קורא…",
  wait: "זה יכול לקחת עד 45 שניות.",
  found: {
    one: "נמצאה הזמנה אחת",
    two: "נמצאו {count} הזמנות",
    other: "נמצאו {count} הזמנות",
  },
  check: "בדקו את הפרטים לפני שמוסיפים.",
  choose: "הוספת {name}",
  done: "סיום",
  missing: "חסרים פרטים. מלאו אותם כדי להוסיף.",
  already: "זה כבר מוזמן בטיול.",
  outside: "התאריכים האלה מחוץ לטיול.",
  replace: "במקום הרעיון {idea}",
  add: {
    one: "הוספת הזמנה אחת",
    two: "הוספת {count} הזמנות",
    other: "הוספת {count} הזמנות",
  },
  adding: "מוסיף…",
  added: "נוסף",
  again: "קריאת אישור נוסף",
  errors: {
    empty: "בחרו קובץ או הדביקו קודם את המייל.",
    failed: "לא הצלחנו לקרוא את האישור. נסו שוב או מלאו ידנית.",
    nothing: "לא נמצאה כאן הזמנה. בדקו שזה האישור המלא, או מלאו ידנית.",
    save: "השמירה לא הצליחה. בדקו את החיבור ונסו שוב.",
    some: "חלק מההזמנות לא נוספו. ראו מה מסומן למעלה.",
  },
};

export default bookingImport;

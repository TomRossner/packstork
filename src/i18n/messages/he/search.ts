import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const search: Translation<Messages["search"]> = {
  open: "חיפוש",
  title: "חיפוש בטיול",
  placeholder: "מספר הזמנה, תוכנית, מסמך…",
  clear: "ניקוי החיפוש",
  hint: "אפשר למצוא כאן כל דבר בטיול: מספרי הזמנה, תוכניות, לינות, מסמכים, הוצאות, משימות, תגובות ומה שאתם אורזים.",
  loading: "הטיול נטען…",
  failed: "הטיול לא נטען. בדקו את החיבור לאינטרנט.",
  noMatch: "אין בטיול שום דבר שתואם ל\"{query}\".",
  count: {
    one: "תוצאה אחת",
    two: "{count} תוצאות",
    other: "{count} תוצאות",
  },
  more: "אלה {count} התוצאות הראשונות. הקלידו עוד כדי לצמצם.",
  comment: "תגובה של {name} על {title}",
  fields: {
    code: "מספר הזמנה",
    seats: "מושבים",
    notes: "הערות",
    who: "מטיילים",
    address: "כתובת",
    phone: "טלפון",
    number: "מספר",
    options: "אפשרויות",
  },
};

export default search;

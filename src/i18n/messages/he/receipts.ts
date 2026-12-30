import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const receipts: Translation<Messages["receipts"]> = {
  label: "קבלה (לא חובה)",
  scan: "סריקת קבלה",
  fill: "מילוי מתוך קבלה",
  fillHint: "הוסיפו צילום או PDF, והפרטים ימולאו כדי שתבדקו אותם. הקבלה נשמרת עם ההוצאה.",
  replace: "החלפת הקבלה",
  open: "קבלה",
  remove: "הסרת הקבלה",
  hint: "צילום או PDF של קבלה ממלאים את ההוצאה.",
  nothing: "לא נמצאו סכום או שם עסק בקבלה. מלאו את ההוצאה ידנית.",
  fields: {
    title: "שם",
    amount: "סכום",
    currency: "מטבע",
    date: "תאריך",
    category: "קטגוריה",
  },
  errors: {
    chooseFile: "בחרו צילום או PDF של קבלה.",
    readFailed: "לא הצלחנו לקרוא את הקבלה. מלאו את ההוצאה ידנית.",
  },
};

export default receipts;

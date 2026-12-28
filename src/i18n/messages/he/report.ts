import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const report: Translation<Messages["report"]> = {
  title: "דיווח על בעיה",
  intro: "ספרו לנו מה השתבש או מה חסר.",
  what: "מה קרה?",
  placeholder: "מה עשיתם, ומה ציפיתם שיקרה",
  note: "אנחנו מקבלים גם את העמוד שבו אתם נמצאים, הדפדפן והשפה. אל תכללו סיסמאות או מספרי מסמכים.",
  send: "שליחה",
  thanksTitle: "תודה",
  thanks: "הדיווח התקבל. אם יש לכם חשבון ונצטרך לדעת יותר, נכתוב לאימייל שלו.",
  errors: {
    empty: "תארו את הבעיה בכמה מילים.",
    tooMany: "שלחתם כמה דיווחים בשעה האחרונה. נסו שוב מאוחר יותר.",
  },
};

export default report;

import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const comments: Translation<Messages["comments"]> = {
  title: "תגובות",
  count: {
    one: "תגובה אחת",
    two: "{count} תגובות",
    other: "{count} תגובות",
  },
  add: "הוספת תגובה",
  placeholder: "כתבו תגובה",
  send: "שליחה",
  delete: "מחיקת התגובה של {name}",
  confirmDelete: "למחוק את התגובה?",
  justNow: "עכשיו",
  errors: {
    empty: "כתבו משהו קודם.",
    long: "עד {max} תווים.",
    gone: "זה כבר לא בטיול.",
    deleted: "התגובה הזו כבר נמחקה.",
    notYours: "רק מי שכתב את התגובה או מנהל יכולים למחוק אותה.",
  },
};

export default comments;

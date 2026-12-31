import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const noticePrefs: Translation<Messages["noticePrefs"]> = {
  title: "התראות",
  hint: "בחרו על מה לשמוע. הזמנות לטיולים תמיד מגיעות.",
  save: "שמירת ההתראות",
  saved: "נשמר",
  groups: {
    legend: "לעדכן אותי על",
    plans: {
      title: "תוכניות והזמנות",
      hint: "שינויים בלו\"ז, בלינה, בטיסות, במסמכים ובביטוח.",
    },
    money: {
      title: "כסף",
      hint: "הוצאות חדשות, תשלומים ומי מתחשבן ביחד.",
    },
    votes: {
      title: "הצבעות ותגובות",
      hint: "הצבעות בקבוצה ועל תוכניות טיול, ותגובות.",
    },
    people: {
      title: "נוסעים",
      hint: "מי שמצטרף, מתווסף או עוזב.",
    },
    reminders: {
      title: "תזכורות בשבילך",
      hint: "המשימות שלך, צ'ק־אין, שינויים של חברת התעופה בטיסות שלך, דברים שצריך להביא וכסף שצריך להחזיר.",
    },
  },
  alerts: {
    legend: "התראות בטלפון ובמחשב",
    now: {
      title: "מיד",
      hint: "התראה בכל פעם שמשהו קורה.",
    },
    daily: {
      title: "פעם ביום",
      hint: "התראה אחת בסביבות 18:00 עם כל מה שחדש. תזכורות והזמנות עדיין מגיעות מיד.",
    },
  },
  mute: {
    title: "טיולים מושתקים",
    hint: "טיול מושתק לא שולח חדשות. תזכורות בשבילך עדיין מגיעות.",
  },
};

export default noticePrefs;

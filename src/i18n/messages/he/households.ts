import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const households: Translation<Messages["households"]> = {
  title: "זוגות ומשפחות",
  trigger: "התחשבנות ביחד",
  description: "חברו זוג או משפחה, ותהיה להם יתרה אחת. החלק של כל אחד בכל הוצאה לא משתנה.",
  together: "ביחד עכשיו",
  change: "שינוי",
  separate: "התחשבנות בנפרד",
  separateTitle: "להתחשבן בנפרד?",
  separateBody: "ל{names} תהיה שוב יתרה נפרדת לכל אחד. אף הוצאה לא משתנה.",
  who: "מי מתחשבנים ביחד?",
  whoIn: "מי עם {names}?",
  submit: "התחשבנות ביחד",
  guestsHint: "מי שמטייל אחר משלם את החלק שלו מצטרף אוטומטית לאותו מטייל.",
  badge: "עם {names}",
  split: {
    option: "חלק אחד לכל זוג או משפחה",
    asOne: "{names} נחשבים כחלק אחד.",
    done: "חלוקה לפי משפחות",
  },
  remind: {
    button: "תזכורת אל {name}",
    sent: "נשלחה תזכורת {when}",
    justNow: "עכשיו",
  },
  across: {
    title: "בכל הטיולים שלכם",
    getBack: "מגיע לכם {amount}",
    owe: "אתם חייבים {amount}",
    even: "מאוזן",
    hint: "כאן מסכמים טיולים באותו מטבע. רשמו כל תשלום בטיול שלו.",
  },
  errors: {
    notOnTrip: "האדם הזה לא בטיול.",
    two: "בחרו לפחות שני מטיילים.",
    gone: "הקבוצה הזאת כבר השתנתה. טענו את הדף מחדש.",
    ownOnly: "אפשר לשנות רק את הזוג או המשפחה שלכם. מנהל יכול לשנות את האחרים.",
    taken: "מישהו שבחרתם כבר נמצא בזוג או במשפחה אחרת. מנהל יכול להעביר אותו.",
    nothingOwed: "כבר לא חייבים לכם כאן כלום.",
    noAccount: "אין שם חשבון, אז אי אפשר לשלוח תזכורת.",
  },
};

export default households;

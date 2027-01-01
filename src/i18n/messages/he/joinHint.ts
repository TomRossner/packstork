import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const joinHint: Translation<Messages["joinHint"]> = {
  title: "ברוכים הבאים אל {trip}",
  intro: "כדאי להתחיל כאן:",
  scheduleTitle: "לראות את התוכנית",
  scheduleBody: "הטיסות, הלינה ומה קורה בכל יום.",
  packingTitle: "לארוז תיק",
  packingBody: "רשימה אישית שרק אתם רואים.",
  moneyTitle: "להוסיף את מה ששילמתם",
  moneyBody: "Packstork מחשב מי חייב למי.",
  close: "הבנתי",
};

export default joinHint;

import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const nav: Translation<Messages["nav"]> = {
  trips: "טיולים",
  closet: "ארון",
  documents: "מסמכים",
  profile: "פרופיל",
  howItWorks: "איך זה עובד",
  /** The private page with usage numbers, only for whoever runs the app. */
  dashboard: "לוח בקרה",
  privacy: "פרטיות",
  terms: "תנאי שימוש",
  tripSections: "חלקי הטיול",
  overview: "דף הטיול",
  map: "מפה",
  weather: "מזג אוויר",
  assistant: "שאלו את Storbert",
  assistantHint: "מדריך הטיולים שלכם, מבוסס AI",
  schedule: "לוח זמנים",
  stays: "לינה",
  votes: "הצבעות",
  money: "כסף",
  tripDocuments: "מסמכים",
  insurance: "ביטוח",
  emergency: "חירום",
  packing: "אריזה",
  todos: "משימות",
  scrollBack: "הצגת הלשוניות הקודמות",
  scrollForward: "הצגת לשוניות נוספות",
  main: "ניווט ראשי",
  account: "החשבון שלך",
  more: "עוד",
  allTrips: "כל הטיולים",
  groupPlan: "תכנון",
  groupEssentials: "הכרחי",
  groupMoney: "כסף",
  groupPaperwork: "מסמכים",
};

export default nav;

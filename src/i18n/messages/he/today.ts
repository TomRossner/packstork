import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const today: Translation<Messages["today"]> = {
  title: "היום",
  dayOf: "יום {day} מתוך {total}",
  next: "הבא בתור: {title} ב־{time}, בעוד {wait}",
  free: "אין תוכניות להיום. תיהנו מיום חופשי.",
  allDay: "כל היום",
  now: "עכשיו",
  tonight: "הלילה",
  nextFlight: "הטיסה הבאה שלך",
  departsIn: "ממריאה בעוד {wait}",
  checkInWith: "צ'ק־אין באתר של {airline}",
  checkInHint: "הצ'ק־אין המקוון בדרך כלל כבר פתוח. הכפתור פותח את אתר חברת התעופה.",
  checkInSoon: "הצ'ק־אין המקוון נפתח בדרך כלל בעוד {wait}",
  checkIn: "צ'ק־אין ב־{name}",
  checkOut: "צ'ק־אאוט מ־{name}",
  airport: "שדה התעופה {code}",
  flight: "הטיסה שלך",
  flights: "הטיסות שלך",
  seats: "מושבים {seats}",
  confirmation: "מספר אישור {code}",
  allTickets: "כרטיסים לכל הטיסות",
  addTicket: "הוספת כרטיס",
  newTab: "נפתח בלשונית חדשה",
  brightness: "הגבירו את בהירות המסך כדי לסרוק.",
  previousTicket: "הכרטיס הקודם",
  nextTicket: "הכרטיס הבא",
  zoom: "הגדלה או הקטנה",
  yourTicket: "הכרטיס שלך",
};

export default today;

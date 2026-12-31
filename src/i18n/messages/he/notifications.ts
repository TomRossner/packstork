import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const notifications: Translation<Messages["notifications"]> = {
  someone: "מטייל/ת",
  someoneLower: "מטייל/ת",
  theTrip: "הטיול",
  joined: {
    title: "מטייל חדש",
    body: "{name} הצטרף/ה ל{trip}.",
  },
  guestAdded: {
    title: "מטייל חדש",
    body: "{name} הוסיף/ה את {guest} אל {trip}.",
  },
  guestLinked: {
    title: "חיברו אתכם אל {guest}",
    body: "{name} חיבר/ה את {guest} לחשבון שלכם. ההוצאות, המושבים והתיקים עברו אליכם.",
  },
  householdSaved: {
    title: "מתחשבנים ביחד",
    body: "{name} חיבר/ה את {people}. עכשיו יש להם יתרה אחת.",
  },
  householdSplit: {
    title: "מתחשבנים בנפרד",
    body: "{name} הפריד/ה את ההתחשבנות של {people}.",
  },
  payReminder: {
    title: "יש לך חוב של {amount} אל {name}",
    body: "תזכורת ידידותית לסגור חשבון על {trip}.",
  },
  pollCreated: {
    title: "הצבעה חדשה",
    body: "{name}: {question}",
  },
  pollDecided: {
    title: "ההצבעה הוכרעה",
    body: "{name} בחר/ה ב{option} עבור ״{question}״",
  },
  commentAdded: {
    title: "תגובה חדשה על {item}",
    body: "{name}: ״{comment}״",
  },
  madeAdmin: {
    title: "קיבלתם תפקיד מנהל",
    body: "מינוי מאת {name} בטיול: {trip}.",
  },
  leftTrip: {
    title: "יציאה מהטיול",
    body: "{name} כבר לא בטיול: {trip}.",
  },
  invited: {
    title: "הזמנה לטיול",
    body: "הוזמנת ל{trip}.",
  },
  planVoted: {
    title: "הצבעה חדשה על התוכניות שלכם",
    body: "{name} הצביע/ה.",
  },
  planVotedComment: {
    title: "הצבעה חדשה על התוכניות שלכם",
    body: "{name} הצביע/ה: ״{comment}״",
  },
  planCommented: {
    title: "תגובה חדשה על התוכניות שלכם",
    body: "{name}: ״{comment}״",
  },
  votersInvited: {
    title: "נבחרה תוכנית",
    body: "{name} בחר/ה תוכנית. אפשר להצטרף ל{trip}.",
  },
  plannedAdded: {
    title: "נוספה עלות מתוכננת",
    body: "{name} הוסיף/ה את {item}.",
  },
  budgetRowAdded: {
    title: "נוספה עלות מתוכננת",
    body: "{name} הוסיף/ה את {item} מגיליון תקציב.",
  },
  budgetImported: {
    title: "גיליון תקציב יובא",
    body: {
      one: "{name} ייבא/ה טבלת תקציב אחת.",
      other: "{name} ייבא/ה {count} טבלאות תקציב.",
    },
  },
  documentAdded: {
    title: "נוסף מסמך",
    body: "{name} הוסיף/ה את {item}.",
  },
  documentUpdated: {
    title: "מסמך עודכן",
    body: "{name} עדכן/ה את {item}.",
  },
  documentRemoved: {
    title: "מסמך הוסר",
    body: "{name} הסיר/ה את {item}.",
  },
  expenseAdded: {
    title: "נוספה הוצאה",
    body: "{name} הוסיף/ה את {item}.",
  },
  expenseUpdated: {
    title: "הוצאה עודכנה",
    body: "{name} עדכן/ה את {item}.",
  },
  expenseRemoved: {
    title: "הוצאה הוסרה",
    body: "{name} הסיר/ה את {item}.",
  },
  expensePaid: {
    title: "הוצאה סומנה כשולמה",
    body: "{name} סימן/ה את {item} כשולם.",
  },
  expenseUnpaid: {
    title: "הוצאה סומנה כלא שולמה",
    body: "{name} סימן/ה את {item} כלא שולם.",
  },
  settlement: {
    title: "נרשם תשלום",
    body: "{name} שילם/ה ל{to}.",
  },
  insuranceAdded: {
    title: "נוסף ביטוח",
    body: "{name} הוסיף/ה את {item}.",
  },
  insuranceUpdated: {
    title: "ביטוח עודכן",
    body: "{name} עדכן/ה את {item}.",
  },
  insuranceRemoved: {
    title: "ביטוח הוסר",
    body: "{name} הסיר/ה את {item}.",
  },
  transportAdded: {
    title: "נוספה תחבורה",
    body: "{name} הוסיף/ה את {item}.",
  },
  transportUpdated: {
    title: "תחבורה עודכנה",
    body: "{name} עדכן/ה את {item}.",
  },
  transportRemoved: {
    title: "תחבורה הוסרה",
    body: "{name} הסיר/ה את {item}.",
  },
  flightAdded: {
    title: "נוספה טיסה",
    body: "{name} הוסיף/ה את {item}.",
  },
  flightsAdded: {
    title: "נוספו טיסות",
    body: "{name} הוסיף/ה את {item}.",
  },
  flightUpdated: {
    title: "טיסה עודכנה",
    body: "{name} עדכן/ה את {item}.",
  },
  flightRemoved: {
    title: "טיסה הוסרה",
    body: "{name} הסיר/ה את {item}.",
  },
  flightChanged: {
    title: "שינוי בטיסה {item}",
    body: "{route}: {changes}.",
  },
  checkIn: {
    title: "הגיע הזמן לצ'ק־אין: {item}",
    body: "{route} יוצאת ב־{when}. הצ'ק־אין המקוון בדרך כלל כבר פתוח.",
  },
  checkInWithCode: {
    title: "הגיע הזמן לצ'ק־אין: {item}",
    body: "{route} יוצאת ב־{when}. מספר אישור: {code}.",
  },
  stayAdded: {
    title: "נוספה לינה",
    body: "{name} הוסיף/ה את {item}.",
  },
  stayUpdated: {
    title: "לינה עודכנה",
    body: "{name} עדכן/ה את {item}.",
  },
  stayRemoved: {
    title: "לינה הוסרה",
    body: "{name} הסיר/ה את {item}.",
  },
  tripDates: {
    title: "תאריכי הטיול השתנו",
    body: "{name} עדכן/ה את התאריכים של {trip}: {when}.",
  },
  destinationAdded: {
    title: "נוסף יעד",
    body: "{name} הוסיף/ה את {item}.",
  },
  destinationUpdated: {
    title: "יעד עודכן",
    body: "{name} עדכן/ה את {item}.",
  },
  destinationRemoved: {
    title: "יעד הוסר",
    body: "{name} הסיר/ה את {item}.",
  },
  planAdded: {
    title: "לוח הזמנים עודכן",
    body: {
      one: "{name} הוסיף/ה את {item}.",
      other: "{name} הוסיף/ה את {item} ב-{count} ימים.",
    },
  },
  planUpdated: {
    title: "לוח הזמנים עודכן",
    body: {
      one: "{name} עדכן/ה את {item}.",
      other: "{name} עדכן/ה את {item} ב-{count} ימים.",
    },
  },
  planRemoved: {
    title: "לוח הזמנים עודכן",
    body: "{name} הסיר/ה את {item}.",
  },
  assistantApplied: {
    title: "הטיול עודכן",
    body: "{name} הוסיף/ה את {item} מההצעות של Storbert.",
  },
  assistantRemoved: {
    title: "הטיול עודכן",
    body: "{name}: הוסר מהטיול בעזרת Storbert: {removed}.",
  },
  assistantSwapped: {
    title: "הטיול עודכן",
    body: "{name}: בעזרת Storbert נוסף {item} והוסר {removed}.",
  },
  taskAdded: {
    title: "נוספה משימה",
    body: "{name} הוסיף/ה את {item}.",
  },
  taskAssigned: {
    title: "משימה חדשה בשבילך",
    body: "{name} נתן/ה לך משימה: {item}.",
  },
  taskDue: {
    title: "{item}",
    body: {
      zero: "תזכורת: {trip} מתחיל היום.",
      one: "תזכורת: {trip} מתחיל מחר.",
      other: "תזכורת: {trip} מתחיל בעוד {count} ימים.",
    },
  },
  taskEarly: {
    title: "{item}",
    body: {
      one: "עד {date}. {trip} מתחיל מחר.",
      other: "עד {date}. {trip} מתחיל בעוד {count} ימים.",
    },
  },
  taskDayOne: {
    title: "עדיין לביצוע: {item}",
    body: "{trip} מתחיל היום.",
  },
  bringAsked: {
    title: "בקשה מ{name}: להביא משהו לטיול",
    body: "בשביל כל הקבוצה: {item}.",
  },
  summary: {
    title: "היום ב{trips}",
    body: {
      one: "התראה חדשה אחת.",
      two: "שתי התראות חדשות.",
      other: "{count} התראות חדשות.",
    },
  },
  summaryPlain: {
    title: "היום ב-Packstork",
    body: {
      one: "התראה חדשה אחת.",
      two: "שתי התראות חדשות.",
      other: "{count} התראות חדשות.",
    },
  },
  bell: {
    label: "התראות",
    labelUnread: "התראות, {count} שלא נקראו",
    fresh: "{count} חדשות",
    close: "סגירת ההתראות",
    settings: "בחירת ההתראות",
    caughtUp: "אין שום דבר חדש",
    caughtUpHint: "הזמנות לטיולים, שינויים ותזכורות יופיעו כאן.",
    new: "חדש",
    earlier: "קודם",
    pushReady: "ההתראות פעילות במכשיר הזה.",
    pushDenied: "ההתראות חסומות בהגדרות הדפדפן.",
    pushUnsupported: "הדפדפן הזה לא יכול להציג התראות.",
    pushOffer: "קבלת התראות במכשיר הזה, גם כש-Packstork סגור.",
    turnOn: "הפעלה",
    turnOff: "כיבוי",
    justNow: "עכשיו",
  },
  passportExpired: {
    title: "חדשו את הדרכון לפני {trip}",
    body: "הוא בתוקף עד {date}, לפני סוף הטיול. החידוש יכול לקחת חודשים, אז כדאי להתחיל בקרוב.",
  },
  passportSoon: {
    title: "בדקו את הדרכון לקראת {trip}",
    body: "הוא בתוקף עד {date}. מדינות רבות דורשות 6 חודשי תוקף אחרי הטיול, והחידוש יכול לקחת חודשים.",
  },
  passportDate: {
    title: "הדרכון שלכם פג ב־{date}",
    body: "החידוש יכול לקחת חודשים, אז כדאי להתחיל לפני הטיול הבא.",
  },
  taskToday: {
    title: "{item}",
    body: "להיום, במהלך {trip}.",
  },
  taskOnTrip: {
    title: "{item}",
    body: "עד {date}, במהלך {trip}.",
  },
};

export default notifications;

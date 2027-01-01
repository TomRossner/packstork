import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const premium: Translation<Messages["premium"]> = {
  title: "Premium",
  intro: "כל מה שצריך כדי לתכנן ולטייל ביחד הוא בחינם. Premium נותן לכם יותר עזרה מ-Storbert ומה-AI.",
  free: "חינם",
  premium: "Premium",
  month: {
    title: "החודש",
    resets: "המכסות מתחדשות ב-{date}.",
    ends: "ה-Premium שלכם מסתיים ב-{date}.",
    used: "נוצלו {used} מתוך {limit}",
  },
  uses: {
    places: "מקומות ש-Storbert מתכנן",
    questions: "שאלות ל-Storbert",
    reads: "קבצים ותמונות שה-AI קורא",
  },
  compare: {
    title: "חינם ו-Premium",
    hint: "רק מי ששואל משתמש במכסה שלו, אז אף אחד אחר בטיול לא צריך Premium.",
    each: "בכל חודש",
    rest: "טיולים, מטיילים, כסף, מסמכים, אריזה, הצבעות, שימוש בלי חיבור ותזכורות",
    included: "כלול",
    places: "כל מקום ש-Storbert מתכנן נספר כאחד. מקומות ושאלות שלא קיבלו תשובה חוזרים למכסה.",
  },
  notForSale: "עדיין אי אפשר לקנות Premium.",
  left: {
    places: {
      one: "אפשר לתכנן עוד מקום אחד החודש.",
      two: "אפשר לתכנן עוד שני מקומות החודש.",
      other: "אפשר לתכנן עוד {count} מקומות החודש.",
    },
    questions: {
      one: "אפשר לשאול עוד שאלה אחת החודש.",
      two: "אפשר לשאול עוד שתי שאלות החודש.",
      other: "אפשר לשאול עוד {count} שאלות החודש.",
    },
  },
  seeLimits: "למכסות שלכם",
  errors: {
    places: "ניצלתם את כל המקומות לתכנון החודש. המכסה מתחדשת ב-{date}.",
    questions: "ניצלתם את כל השאלות ל-Storbert החודש. המכסה מתחדשת ב-{date}.",
    fewerPlaces: {
      one: "בתכנון הזה יש {asked} מקומות, ונשאר לכם מקום אחד החודש. בחרו פחות, או פתחו את Premium בתפריט החשבון.",
      two: "בתכנון הזה יש {asked} מקומות, ונשארו לכם שניים החודש. בחרו פחות, או פתחו את Premium בתפריט החשבון.",
      other: "בתכנון הזה יש {asked} מקומות, ונשארו לכם {count} החודש. בחרו פחות, או פתחו את Premium בתפריט החשבון.",
    },
  },
};

export default premium;

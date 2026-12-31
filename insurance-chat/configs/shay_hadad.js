window.DB_CHAT_CONFIG = {
  id: "shay_hadad",
  displayName: "חשיבה נכונה",
  headerSubtitle: "מוזילים את הוצאות הביטוח",
  avatarText: "חנ",
  repLabel: "סוכן ביטוח מחשיבה נכונה",
  webhookUrl: "https://hook.eu1.make.com/ieke93v3lan5f4ucsybwep0xwlqfl6at",
  pixelId: "1902532517425791",
  theme: {
    brand: "#0F4C3A",
    brandSoft: "#E8F5F0",
    accent: "#1A936F"
  },
  greeting: "היי, כאן חשיבה נכונה, מוזילים את הוצאות הביטוח. בדיקה קצרה של כמה שאלות, ונחזור אליך עם תשובה.",
  startButtonLabel: "בואו נתחיל",
  qualifiedMessage: "תודה {name}, הפרטים התקבלו. {rep} יחזור אליך טלפונית.",
  disqualifiedMessage: "תודה {name}. לפי התשובות, הבדיקה הזו כנראה פחות מתאימה כרגע. אם משהו ישתנה, נשמח לעזור.",
  questions: [
    {
      key: "topic",
      shortLabel: "נושא הבדיקה",
      text: "באיזה נושא ביטוח תרצו שנבדוק?",
      options: ["ביטוח חיים", "ביטוח בריאות", "ביטוח מחלות קשות", "ביטוח דירה", "ביטוח רכב", "ביטוח עובדים זרים"],
      disqualify: ["ביטוח דירה", "ביטוח רכב", "ביטוח עובדים זרים"],
      disqualifyReasonPrefix: "נושא לא רלוונטי"
    },
    {
      key: "age_range",
      shortLabel: "טווח גיל",
      text: "מה טווח הגיל שלך?",
      options: ["עד 30", "31-50", "51-70", "מעל 70"],
      disqualify: ["מעל 70"],
      disqualifyReasonPrefix: "גיל"
    },
    {
      key: "callback_confirm",
      shortLabel: "אישור חזרה",
      text: "האם את/ה מאשר/ת שסוכן ביטוח מחשיבה נכונה יחזור אליך טלפונית?",
      options: ["כן, אשמח שיחזרו אליי", "לא"],
      disqualify: ["לא"],
      disqualifyReasonPrefix: "אישור חזרה"
    }
  ]
};

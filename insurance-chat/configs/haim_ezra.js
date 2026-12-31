window.DB_CHAT_CONFIG = {
  id: "haim_ezra",
  displayName: "חיים עזרא סוכנות לביטוח ופיננסים",
  headerSubtitle: "בדיקת ביטוחים קצרה",
  avatarText: "חע",
  repLabel: "נציג חיים עזרא סוכנות לביטוח ופיננסים",
  webhookUrl: "https://hook.eu1.make.com/ieke93v3lan5f4ucsybwep0xwlqfl6at",
  pixelId: "1902532517425791",
  theme: {
    brand: "#0F2B46",
    brandSoft: "#EBF2F8",
    accent: "#C59B38"
  },
  greeting: "היי, כאן חיים עזרא סוכנות לביטוח ופיננסים. נבדוק יחד בכמה שאלות קצרות אם אפשר לשפר את הביטוחים שלך.",
  startButtonLabel: "בואו נתחיל",
  qualifiedMessage: "תודה {name}, הפרטים התקבלו. {rep} יחזור אליך טלפונית.",
  disqualifiedMessage: "תודה {name}. לפי התשובות, הבדיקה הזו כנראה פחות מתאימה כרגע. אם משהו ישתנה, נשמח לעזור.",
  questions: [
    {
      key: "age_range",
      shortLabel: "טווח גיל",
      text: "מה טווח הגיל שלך?",
      options: ["עד 30", "31-50", "51-65", "66-75", "מעל 75"],
      disqualify: ["מעל 75"],
      disqualifyReasonPrefix: "גיל"
    },
    {
      key: "has_insurance",
      shortLabel: "ביטוח בריאות או חיים קיים",
      text: "יש לך כיום ביטוח בריאות או חיים?",
      options: ["כן", "לא", "לא בטוח/ה"],
      disqualify: []
    },
    {
      key: "callback_confirm",
      shortLabel: "אישור חזרה",
      text: "האם את/ה מאשר/ת שנציג של חיים עזרא סוכנות לביטוח ופיננסים יחזור אליך טלפונית?",
      options: ["כן, אשמח שיחזרו אליי", "לא"],
      disqualify: ["לא"],
      disqualifyReasonPrefix: "אישור חזרה"
    }
  ]
};

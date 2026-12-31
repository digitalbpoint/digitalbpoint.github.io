window.DB_CHAT_CONFIG = {
  id: "oshri_solidari",
  displayName: "קבוצת סולידר סוכנות לביטוח",
  headerSubtitle: "בדיקת תיק וכיסויים",
  avatarText: "קס",
  repLabel: "נציג קבוצת סולידר",
  webhookUrl: "https://hook.eu1.make.com/ieke93v3lan5f4ucsybwep0xwlqfl6at",
  pixelId: "1902532517425791",
  theme: {
    brand: "#1E293B",
    brandSoft: "#EDF2FC",
    accent: "#2563EB"
  },
  greeting: "היי, כאן קבוצת סולידר סוכנות לביטוח. נשאל כמה שאלות קצרות ונציג שלנו יחזור אליך.",
  startButtonLabel: "בואו נתחיל",
  qualifiedMessage: "תודה {name}, הפרטים התקבלו. {rep} יחזור אליך טלפונית.",
  disqualifiedMessage: "תודה {name}. לפי התשובות, הבדיקה הזו כנראה פחות מתאימה כרגע. אם משהו ישתנה, נשמח לעזור.",
  getQuestions: function (answers) {
    const topic = answers.topic || "";
    let policyQuestion = {
      key: "policy_status",
      shortLabel: "מצב פוליסה",
      text: "מה הכי חשוב לך בבדיקת תיק הביטוח?",
      options: [
        "להוזיל תשלום חודשי ולבטל כפילויות",
        "לבדוק שהמשפחה מכוסה כמו שצריך",
        "גם הוזלה וגם בדיקת כיסויים מלאה"
      ],
      disqualify: []
    };
    if (topic === "ביטוח חיים ומשכנתא") {
      policyQuestion = {
        key: "policy_status",
        shortLabel: "מצב פוליסה",
        text: "מה המצב שלך היום בביטוח החיים / המשכנתא?",
        options: [
          "יש לי פוליסה ואני רוצה להוזיל ולייעל",
          "אין לי כרגע ורוצה להקים פוליסה חדשה",
          "לא בטוח מה יש לי ורוצה בדיקה"
        ],
        disqualify: []
      };
    } else if (topic === "ביטוח מחלות קשות") {
      policyQuestion = {
        key: "policy_status",
        shortLabel: "מצב פוליסה",
        text: "מה המצב שלך היום בביטוח מחלות קשות?",
        options: [
          "יש לי פוליסה ואני רוצה להוזיל ולבדוק כיסויים",
          "אין לי ואני רוצה להקים פוליסה חדשה",
          "רוצה בדיקת כפילויות וכיסויים"
        ],
        disqualify: []
      };
    }

    return [
      {
        key: "topic",
        shortLabel: "נושא",
        text: "מה הנושא שמעניין אותך?",
        options: ["ביטוח חיים ומשכנתא", "ביטוח מחלות קשות", "בדיקת תיק ביטוח וכפילויות"],
        disqualify: [],
        autoFromAttribution: true,
        topicMap: {
          haim_mashkanta: "ביטוח חיים ומשכנתא",
          mahalot_kashot: "ביטוח מחלות קשות",
          tik_bituah: "בדיקת תיק ביטוח וכפילויות"
        }
      },
      {
        key: "age_range",
        shortLabel: "טווח גילאים",
        text: "מה טווח הגילאים שלך?",
        options: ["25-35", "36-45", "46-60", "61+"],
        disqualify: ["61+"],
        disqualifyReasonPrefix: "גיל"
      },
      policyQuestion,
      {
        key: "callback_confirm",
        shortLabel: "אישור חזרה",
        text: "האם מאשר שנציג קבוצת סולידר יחזור אליך טלפונית לבדיקה?",
        options: ["כן, מאשר", "לא"],
        disqualify: ["לא"],
        disqualifyReasonPrefix: "אישור חזרה"
      }
    ];
  }
};

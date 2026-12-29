/* ===== הגדרות: המקום היחיד לשנות ===== */
window.LP_CONFIG = {
  // כתובת ה-webhook (HighLevel inbound webhook / Make). שימי לב: הכתובת הזו גלויה לכל מי שפותח את קוד הדף, אז היא לא סוד.
  // אל תכניסי לכאן טוקנים או מפתחות. ריק = שום דבר לא נשלח (מצב בדיקה).
  LEAD_ENDPOINT: "https://hook.eu1.make.com/cjkk57q9n7jsj19v3vtyja8s7sdy2ymr",
  // מזהה הפיקסל של מטא (Dataset). ריק = הפיקסל לא נטען ושום אירוע לא נשלח. בדף אין שום טוקן; CAPI רץ רק בצד שרת.
  PIXEL_ID: "1053617004440939",
  TAG: "landing-page",
  SHOW_PENDING: true,     // false = מסתיר כל מה שמסומן data-approval="pending" (לפרודקשן לפני אישור)
  WHATSAPP_NUMBER: "972533518133",
  WHATSAPP_TEXT: "היי, הגעתי מדף הנחיתה ואשמח לבדוק אם Biodermalift מתאים לי.",
  SOURCE: "lp-biodermalift-screening-v1",
  // תשובות השאלון: false = לא נשלחות למור דן (אין בוורקפלואו שדה הערות). true רק אחרי שממפים שדה בוורקפלואו.
  SEND_QUIZ: true
};
/* ===================================== */
(function () {
  var C = window.LP_CONFIG, D = document, qs = new URLSearchParams(location.search);
  var review = qs.get("review") === "1";
  if (review) { D.body.classList.add("review"); D.getElementById("reviewPanel").hidden = false; }
  else if (!C.SHOW_PENDING) D.body.classList.add("hide-pending");

  var waUrl = "https://wa.me/" + C.WHATSAPP_NUMBER + "?text=" + encodeURIComponent(C.WHATSAPP_TEXT);
  D.querySelectorAll("[data-wa]").forEach(function (a) { a.href = waUrl; a.target = "_blank"; a.rel = "noopener"; });

  // sticky CTA: hidden while hero CTA or form visible
  var sticky = D.getElementById("sticky"), heroVis = true, formVis = false;
  function upd() { sticky.classList.toggle("show", !heroVis && !formVis); }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (e) { heroVis = e[0].isIntersecting; upd(); }).observe(D.querySelector(".hero-cta"));
    new IntersectionObserver(function (e) { formVis = e[0].isIntersecting; upd(); }, { threshold: 0.05 }).observe(D.getElementById("form"));
    var rio = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); rio.unobserve(x.target); } }); }, { rootMargin: "0px 0px -6% 0px" });
    D.querySelectorAll(".rv").forEach(function (el) { rio.observe(el); });
  } else D.querySelectorAll(".rv").forEach(function (el) { el.classList.add("in"); });

  // testimonial videos (load on first tap, with sound)
  var cards = [].slice.call(D.querySelectorAll(".tcard"));
  function setSound() {}
  function anyPlaying() { return cards.some(function (c) { return c.classList.contains("playing"); }); }
  function pauseAll(except) { cards.forEach(function (c) { if (c !== except) { var v = c.querySelector("video"); if (!v.paused) v.pause(); c.classList.remove("playing"); } }); }
  cards.forEach(function (c) {
    var v = c.querySelector("video");
    function toggle() {
      if (!v.getAttribute("src")) v.src = v.dataset.src;
      if (v.paused) { pauseAll(c); v.muted = false; v.play(); c.classList.add("playing"); track("VideoPlay", { video: v.dataset.src || v.getAttribute("src") }); }
      else { v.pause(); c.classList.remove("playing"); }
    }
    c.querySelector(".play").addEventListener("click", toggle);
    v.addEventListener("click", toggle);
    v.addEventListener("ended", function () { c.classList.remove("playing"); });
  });
  var railCards = [].slice.call(D.querySelectorAll("#rail .tcard"));
  var rail = D.getElementById("rail"), dots = D.getElementById("dots"), items = [].slice.call(rail.children);
  items.forEach(function () { dots.appendChild(D.createElement("i")); });
  function setDot() {
    var r = rail.getBoundingClientRect(), best = 0, bd = 1e9;
    items.forEach(function (it, i) { var b = it.getBoundingClientRect(), d = Math.abs(b.right - r.right + 20); if (d < bd) { bd = d; best = i; } });
    [].forEach.call(dots.children, function (d, i) { d.classList.toggle("on", i === best); });
    D.getElementById("count").textContent = (best + 1) + "/" + items.length;
  }
  rail.addEventListener("scroll", function () { requestAnimationFrame(setDot); }, { passive: true }); setDot();
  D.querySelectorAll(".rail-nav button").forEach(function (b) {
    b.addEventListener("click", function () { rail.scrollBy({ left: -Number(b.dataset.dir) * (items[0].offsetWidth + 12) * 2, behavior: "smooth" }); });
  });


  // hero: parallax / tilt (pointer on desktop, scroll everywhere). Off with reduced motion.
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var devWrap = D.getElementById("devWrap"), hero = D.getElementById("hero");
  if (devWrap && !reduce) {
    var px = 0, tx = 0, sy = 0, tick = false;
    function paint() { tick = false; px += (tx - px) * 0.12; devWrap.style.setProperty("--px", px.toFixed(3)); devWrap.style.setProperty("--sy", sy.toFixed(3)); if (Math.abs(tx - px) > 0.004) { tick = true; requestAnimationFrame(paint); } }
    function req() { if (!tick) { tick = true; requestAnimationFrame(paint); } }
    hero.addEventListener("pointermove", function (e) { if (e.pointerType === "touch") return; var r = hero.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - 0.5) * 2; req(); });
    hero.addEventListener("pointerleave", function () { tx = 0; req(); });
    addEventListener("scroll", function () { sy = Math.min(1, Math.max(0, scrollY / (hero.offsetHeight || 700))); req(); }, { passive: true });
    // phones: gentle tilt from gyroscope when available without permission prompts (Android)
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission !== "function") {
      addEventListener("deviceorientation", function (e) { if (e.gamma == null) return; tx = Math.max(-1, Math.min(1, e.gamma / 25)); req(); }, { passive: true });
    }
  }

  // count-up numbers when they enter the screen
  function countUp(el) {
    var end = Number(el.dataset.count), t0 = null, dur = 1400;
    if (reduce) { el.textContent = end; return; }
    function step(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(end * e); if (p < 1) requestAnimationFrame(step); }
    el.textContent = "0"; requestAnimationFrame(step);
  }
  var counters = D.querySelectorAll("[data-count]");
  if ("IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { countUp(x.target); cio.unobserve(x.target); } }); }, { threshold: 0.6 });
    counters.forEach(function (c) { cio.observe(c); });
  }

  // dialogs
  D.querySelectorAll("[data-dialog]").forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); var d = D.getElementById("dlg-" + a.dataset.dialog); if (d.showModal) d.showModal(); else d.setAttribute("open", ""); }); });
  D.querySelectorAll("dialog [data-close]").forEach(function (b) { b.addEventListener("click", function () { b.closest("dialog").close(); }); });

  // Meta Pixel: נטען רק אם הוגדר PIXEL_ID. אין ?notrack=1 = לא נטען (לבדיקות).
  function uuid() { return (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "ev-" + Date.now() + "-" + Math.random().toString(16).slice(2); }
  var pixelOn = !!C.PIXEL_ID && qs.get("notrack") !== "1" && !review;
  if (pixelOn) {
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, D, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", C.PIXEL_ID);
    window.fbq("track", "PageView");
  }
  // tracking hook: Pixel (fbq) / GTM (dataLayer). event_id משותף ל-Pixel ול-CAPI לדה-דופליקציה.
  function track(name, data, eventId) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(Object.assign({ event: name, event_id: eventId || null }, data || {}));
    if (pixelOn && typeof window.fbq === "function") {
      var std = name === "Lead";
      window.fbq(std ? "track" : "trackCustom", name, data || {}, eventId ? { eventID: eventId } : undefined);
    }
  }
  function cookie(k) { var m = D.cookie.match(new RegExp("(?:^|; )" + k + "=([^;]*)")); return m ? decodeURIComponent(m[1]) : ""; }
  D.querySelectorAll("[data-cta]").forEach(function (a) { a.addEventListener("click", function () { track("CTAClick", { cta: a.dataset.cta }); }); });

  // form (4-step medical screening questionnaire)
  var f = D.getElementById("leadForm"), fc = D.getElementById("fcard");
  function bad(el, on) { if (el) el.classList.toggle("bad", on); return on; }
  var steps = [].slice.call(f.querySelectorAll(".step")), cur = 0;
  var prevBtn = D.getElementById("prevBtn"), nextBtn = D.getElementById("nextBtn"), navRow = D.getElementById("navRow");
  var bar = D.getElementById("progBar"), cnt = D.getElementById("stepCount");
  var dotEls = [].slice.call(D.querySelectorAll("#stepDots span"));
  var fromMeta = qs.get("from") === "meta" || qs.get("utm_source") === "fb" || qs.get("utm_source") === "ig";

  if (fromMeta) {
    var mw = D.getElementById("metaWelcome");
    if (mw) mw.hidden = false;
  }
  if (qs.get("name") && f.full_name) f.full_name.value = qs.get("name");
  if (qs.get("phone") && f.phone) f.phone.value = qs.get("phone");

  var QUESTIONS = [
    { name: "q_pregnancy", label: "הריון או הנקה" },
    { name: "q_implants", label: "קוצב לב / שתל אלקטרוני / שתל מתכתי בפנים או בצוואר" },
    { name: "q_meds", label: "רואקוטן בשנה האחרונה / נוגדי קרישה / רגישות לאור" },
    { name: "q_systemic", label: "סוכרת לא מאוזנת / אפילפסיה / מחלת לב / דיכוי חיסוני" },
    { name: "q_skin_active", label: "מצב עור פעיל בפנים (אקזמה, פסוריאזיס, רוזציאה, אקנה דלקתי, פצע פתוח, הרפס)" },
    { name: "q_skin_cancer", label: "סרטן עור בעבר או נגע חשוד במעקב" },
    { name: "q_scarring", label: "נטייה לצלקות קלואידיות או ריפוי איטי" },
    { name: "q_recent", label: "הזרקות / לייזר / פילינג עמוק / ניתוח פנים / שיזוף לאחרונה" }
  ];

  function go(i, focus) {
    cur = Math.max(0, Math.min(steps.length - 1, i));
    steps.forEach(function (st, k) {
      st.classList.toggle("on", k === cur);
      st.setAttribute("aria-hidden", k === cur ? "false" : "true");
    });
    dotEls.forEach(function (d, k) {
      d.classList.toggle("on", k === cur);
      d.classList.toggle("done", k < cur);
    });
    var last = cur === steps.length - 1;
    navRow.classList.toggle("last", last);
    prevBtn.hidden = cur === 0;
    nextBtn.hidden = last;
    bar.style.width = Math.round(((cur + 1) / steps.length) * 100) + "%";
    var title = steps[cur].dataset.title || "";
    cnt.textContent = "שלב " + (cur + 1) + " מתוך " + steps.length + " · " + title;
    if (focus) {
      var target = steps[cur].querySelector(".step-intro, input");
      if (target) { target.setAttribute("tabindex", "-1"); target.focus({ preventScroll: true }); }
      fc.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    }
  }

  function validateStep(idx) {
    var st = steps[idx], ok = true;
    if (idx === 0) {
      var n = f.full_name, p = f.phone;
      if (bad(n.closest(".field"), n.value.trim().length < 2)) ok = false;
      var digits = p.value.replace(/\D/g, "");
      if (bad(p.closest(".field"), !/^(0\d{8,9}|972\d{8,9})$/.test(digits))) ok = false;
    } else if (idx === 1 || idx === 2) {
      st.querySelectorAll("fieldset.sc-q").forEach(function (fs) {
        if (bad(fs, !fs.querySelector("input:checked"))) ok = false;
      });
    } else if (idx === 3) {
      var ageVal = parseInt(f.age.value, 10);
      if (bad(f.age.closest(".field"), isNaN(ageVal) || ageVal < 18 || ageVal > 95)) ok = false;
      var toneFs = st.querySelector("fieldset.tone-q");
      if (bad(toneFs, !toneFs.querySelector("input:checked"))) ok = false;
      var consentErr = D.getElementById("consentErr");
      if (!f.screening_consent.checked) {
        ok = false;
        if (consentErr) consentErr.style.display = "block";
      } else if (consentErr) {
        consentErr.style.display = "none";
      }
    }
    if (!ok) {
      var firstBad = st.querySelector(".bad input, .bad textarea");
      if (firstBad) firstBad.focus();
    }
    return ok;
  }

  nextBtn.addEventListener("click", function () {
    if (validateStep(cur)) {
      track("QuizStep", { step: cur + 1 });
      go(cur + 1, true);
    }
  });
  prevBtn.addEventListener("click", function () { go(cur - 1, true); });

  f.addEventListener("input", function (e) {
    var fld = e.target.closest(".field");
    if (fld) bad(fld, false);
  });
  f.addEventListener("change", function (e) {
    var fs = e.target.closest("fieldset");
    if (fs) bad(fs, false);
    if (e.target.name === "screening_consent") {
      var ce = D.getElementById("consentErr");
      if (ce && e.target.checked) ce.style.display = "none";
    }
  });

  go(0, false);

  function cleanText(s) {
    return String(s || "").replace(/"/g, "״").replace(/\\/g, "/").replace(/\r/g, "").trim();
  }

  f.addEventListener("submit", function (e) {
    e.preventDefault();
    if (cur !== steps.length - 1) { nextBtn.click(); return; }
    if (!validateStep(3)) return;

    var digits = f.phone.value.replace(/\D/g, "");
    var ageNum = parseInt(f.age.value, 10);
    var toneInp = f.querySelector('input[name="skin_tone"]:checked');
    var skinTone = toneInp ? toneInp.value : "";
    var freeNotes = cleanText(f.notes_free ? f.notes_free.value : "");

    var answers = {};
    var summaryLines = [];
    var contraItems = [];

    QUESTIONS.forEach(function (q) {
      var checked = f.querySelector('input[name="' + q.name + '"]:checked');
      var val = checked ? checked.value : "לא נענה";
      answers[q.name] = val;
      summaryLines.push(q.label + ": " + val);
      if (val === "כן") contraItems.push(q.label);
    });

    var hasContra = contraItems.length > 0;
    var contraStatus = hasContra
      ? "לבדיקת קליניקה - סומנו התוויות נגד"
      : "תקין - ללא התוויות נגד";
    var contraDetails = hasContra ? contraItems.join("\n") : "אין התוויות נגד שסומנו";

    summaryLines.push("גיל: " + ageNum);
    summaryLines.push("גוון עור: " + skinTone);
    if (freeNotes) summaryLines.push("הערות נוספות: " + freeNotes);

    var noteHeader = hasContra
      ? "⚠️ שים לב: סומנו " + contraItems.length + " התוויות נגד לבדיקה לפני טיפול!\nהתוויות שסומנו: " + contraItems.join(" | ") + "\n\n"
      : "✅ שאלון התאמה תקין (ללא התוויות נגד שסומנו)\n\n";

    var noteBody = noteHeader
      + "שאלון התאמה מאתר אולסקין (" + (fromMeta ? "הגיעה ממודעת מטא" : "כניסה ישירה לדף הנחיתה") + "):\n"
      + "שם: " + cleanText(f.full_name.value) + "\n"
      + "טלפון: " + digits + "\n"
      + summaryLines.join("\n");

    var eventId = uuid();
    var payload = {
      full_name: cleanText(f.full_name.value),
      phone: digits,
      age: ageNum,
      skin_tone: skinTone,
      has_contraindication: hasContra,
      contraindications_count: contraItems.length,
      contra_status: contraStatus,
      contra_details: contraDetails,
      answers_summary: summaryLines.join("\n"),
      note_body: noteBody,
      answers: answers,
      notes_free: freeNotes,
      from_meta: fromMeta,
      event_id: eventId,
      source: C.SOURCE,
      tag: C.TAG,
      page_url: location.href,
      referrer: D.referrer || "",
      utm: Object.fromEntries(qs.entries()),
      fbp: cookie("_fbp"),
      fbc: cookie("_fbc") || (qs.get("fbclid") ? "fb.1." + Date.now() + "." + qs.get("fbclid") : ""),
      user_agent: navigator.userAgent,
      submitted_at: new Date().toISOString()
    };

    var btn = D.getElementById("submitBtn"), errBox = D.getElementById("formErr");
    errBox.hidden = true;

    var done = function (real) {
      if (real) track("CompleteRegistration", { content_name: "Olskin Screening Questionnaire" }, eventId);
      var okTitle = D.getElementById("okTitle"), okBody = D.getElementById("okBody");
      if (hasContra) {
        if (okTitle) okTitle.textContent = "תודה! השאלון נקלט בתיק האישי שלך.";
        if (okBody) okBody.textContent = "חלק מהתשובות שסימנת דורשות התייחסות מקצועית של אוריאן והצוות לפני התאמת הטיפול, כדי לשמור על הבטיחות שלך. נחזור אלייך בהקדם לבדיקה אישית.";
      } else {
        if (okTitle) okTitle.textContent = "תודה! שאלון ההתאמה נקלט בהצלחה.";
        if (okBody) okBody.textContent = "התשובות נשמרו בתיק האישי שלך. הצוות של אוריאן יעבור על הפרטים ונחזור אלייך בקרוב לתיאום פגישת האבחון בקליניקה בראשון לציון.";
      }
      fc.classList.add("done");
      fc.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    };

    if (!C.LEAD_ENDPOINT || qs.get("nosubmit") === "1") {
      console.info("[LP] מצב בדיקה ללא שליחה. payload:", payload);
      window.__lastLead = payload;
      done(false);
      return;
    }

    btn.disabled = true;
    var ctl = window.AbortController ? new AbortController() : null;
    var to = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);
    fetch(C.LEAD_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: ctl ? ctl.signal : undefined
    })
      .then(function (r) { if (!r.ok) throw new Error("http " + r.status); done(true); })
      .catch(function () {
        errBox.hidden = false;
        btn.disabled = false;
        (window.dataLayer = window.dataLayer || []).push({ event: "LeadError" });
      })
      .finally(function () { clearTimeout(to); });
  });
})();

(function () {
  "use strict";

  // Single switch for all three pages. Change to "live" only after Omer approves launch.
  const mode = "live";

  const cfg = window.DB_CHAT_CONFIG;
  if (!cfg) {
    console.error("DB_CHAT_CONFIG is missing");
    return;
  }

  const root = document.documentElement;
  if (cfg.theme) {
    if (cfg.theme.brand) root.style.setProperty("--brand", cfg.theme.brand);
    if (cfg.theme.brandSoft) root.style.setProperty("--brand-soft", cfg.theme.brandSoft);
    if (cfg.theme.accent) root.style.setProperty("--brand-accent", cfg.theme.accent);
  }

  const params = new URLSearchParams(window.location.search);
  const attribution = {
    utm_source: params.get("utm_source") || "",
    utm_medium: params.get("utm_medium") || "",
    utm_campaign: params.get("utm_campaign") || "",
    utm_content: params.get("utm_content") || "",
    utm_term: params.get("utm_term") || "",
    ad_id: params.get("ad_id") || "",
    fbclid: params.get("fbclid") || "",
    topic: params.get("topic") || "",
  };

  function buildUtmSummary() {
    const parts = [];
    ["ad_id", "utm_source", "utm_medium", "utm_campaign", "utm_content", "fbclid"].forEach((k) => {
      if (attribution[k]) parts.push(k + "=" + attribution[k]);
    });
    return parts.join(" | ");
  }

  function generateEventId() {
    const rand = Math.random().toString(36).slice(2, 10);
    return "db_" + cfg.id + "_" + Date.now() + "_" + rand;
  }

  // Test phone must never load or fire the pixel.
  const TEST_PHONE = "0542639367";
  function isTestPhone() {
    return state.phone === TEST_PHONE;
  }

  // Meta Pixel loader: inactive unless mode is "live", pixelId is set, and the phone is known and is not the test phone.
  let pixelLoaded = false;
  function initPixelIfConfigured() {
    const pid = (cfg.pixelId || "").trim();
    if (mode !== "live" || !pid || pixelLoaded) return;
    if (!state.phone || isTestPhone()) return;
    pixelLoaded = true;
    !(function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = true;
      n.version = "2.0";
      n.queue = [];
      t = b.createElement(e);
      t.async = true;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", pid);
    window.fbq("track", "PageView");
  }

  function firePixelEvent(eventName, extraData, eventId) {
    const pid = (cfg.pixelId || "").trim();
    if (mode !== "live" || !pid || !pixelLoaded || isTestPhone() || typeof window.fbq !== "function") return;
    window.fbq(
      "trackCustom",
      eventName,
      Object.assign({ client: cfg.id, source: "chatbot", ad_id: attribution.ad_id || "" }, extraData || {}),
      { eventID: eventId }
    );
  }

  // Pixel starts only after a real phone is entered, so the test phone never sends PageView.

  const state = {
    eventId: generateEventId(),
    step: "intro",
    qIndex: 0,
    fullName: "",
    phone: "",
    phoneE164: "",
    answers: {},
    answersOrdered: [],
    status: "not_started",
    reason: "",
    finalSent: false,
    dropoffSent: false,
  };

  const messagesEl = document.getElementById("chat-messages");
  const composerEl = document.getElementById("chat-composer");
  const formEl = document.getElementById("composer-form");
  const inputEl = document.getElementById("composer-input");
  const errorEl = document.getElementById("composer-error");
  const progressEl = document.getElementById("chat-progress-bar");
  const headerTitle = document.getElementById("header-title");
  const headerSub = document.getElementById("header-sub");
  const headerAvatar = document.getElementById("header-avatar");

  headerTitle.textContent = cfg.displayName;
  headerSub.textContent = cfg.headerSubtitle || "זמין כעת";
  headerAvatar.textContent = cfg.avatarText || "DB";

  function nowTime() {
    const d = new Date();
    return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  }

  function scrollToBottom() {
    requestAnimationFrame(() => {
      messagesEl.scrollTop = messagesEl.scrollHeight;
    });
  }

  function setProgress(pct) {
    progressEl.style.width = Math.max(8, Math.min(100, pct)) + "%";
  }

  function appendMessage(text, sender) {
    const row = document.createElement("div");
    row.className = "msg-row " + sender;
    const bubble = document.createElement("div");
    bubble.className = "msg-bubble";
    bubble.textContent = text;
    const time = document.createElement("div");
    time.className = "msg-time";
    time.textContent = nowTime();
    row.appendChild(bubble);
    row.appendChild(time);
    messagesEl.appendChild(row);
    scrollToBottom();
    return row;
  }

  function botSay(text, delayMs) {
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wait = reduced ? 40 : (typeof delayMs === "number" ? delayMs : 360);
    return new Promise((resolve) => {
      const row = document.createElement("div");
      row.className = "msg-row bot";
      const bubble = document.createElement("div");
      bubble.className = "msg-bubble typing-bubble";
      bubble.innerHTML = '<span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span>';
      row.appendChild(bubble);
      messagesEl.appendChild(row);
      scrollToBottom();

      setTimeout(() => {
        row.remove();
        appendMessage(text, "bot");
        resolve();
      }, wait);
    });
  }

  function removeChoices() {
    messagesEl.querySelectorAll(".choices-wrap").forEach((el) => el.remove());
  }

  const chevronSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg>';
  const checkSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>';

  function renderChoices(options, onSelect, opts) {
    removeChoices();
    const wrap = document.createElement("div");
    wrap.className = "choices-wrap" + (opts && opts.grid2 ? " grid-2" : "");
    options.forEach((label) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-btn" + (opts && opts.primary ? " primary-cta" : "");
      const span = document.createElement("span");
      span.textContent = label;
      btn.appendChild(span);
      if (!(opts && (opts.primary || opts.grid2))) {
        btn.insertAdjacentHTML("beforeend", chevronSvg);
      }
      btn.addEventListener("click", () => {
        wrap.remove();
        onSelect(label);
      });
      wrap.appendChild(btn);
    });
    messagesEl.appendChild(wrap);
    scrollToBottom();
  }

  function showComposer(placeholder, isTel) {
    errorEl.textContent = "";
    composerEl.classList.remove("hidden");
    inputEl.value = "";
    inputEl.placeholder = placeholder;
    inputEl.type = isTel ? "tel" : "text";
    inputEl.setAttribute("inputmode", isTel ? "tel" : "text");
    inputEl.setAttribute("autocomplete", isTel ? "tel" : "name");
    inputEl.setAttribute("dir", isTel ? "ltr" : "rtl");
    setTimeout(() => inputEl.focus(), 60);
  }

  function hideComposer() {
    composerEl.classList.add("hidden");
    errorEl.textContent = "";
  }

  function normalizePhone(raw) {
    const cleaned = raw.replace(/[\s\-().]/g, "");
    let digits = cleaned;
    if (digits.startsWith("+972")) {
      digits = "0" + digits.slice(4);
    } else if (digits.startsWith("972") && digits.length === 12) {
      digits = "0" + digits.slice(3);
    }
    if (!/^05\d{8}$/.test(digits)) return null;
    return {
      local: digits,
      e164: "972" + digits.slice(1),
    };
  }

  function isSuspiciousSpamName(name) {
    const trimmed = name.trim();
    if (trimmed.length > 42) return true;
    if (/https?:\/\/|www\.|\.com|\.co\.il|@/i.test(trimmed)) return true;
    if (/(מבצע|הלוואה|קזינו|לחץ כאן|רווח מהיר|השקעה מובטחת|וואטסאפ|טלגרם|לפרטים נוספים)/i.test(trimmed)) return true;
    const words = trimmed.split(/\s+/).filter(Boolean);
    if (words.length > 5) return true;
    return false;
  }

  // Normalization for Meta Conversions API. Make hashes these values with SHA-256.
  function normalizeNamePart(value) {
    return String(value || "").trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, "");
  }
  function normalizedIdentity() {
    const parts = state.fullName.trim().split(/\s+/).filter(Boolean);
    return {
      phone: String(state.phoneE164 || "").replace(/\D/g, "").replace(/^0+/, ""),
      fn: normalizeNamePart(parts[0] || ""),
      ln: parts.length > 1 ? normalizeNamePart(parts[parts.length - 1]) : ""
    };
  }

  function getActiveQuestions() {
    if (typeof cfg.getQuestions === "function") {
      return cfg.getQuestions(state.answers, attribution);
    }
    return cfg.questions || [];
  }

  function statusToHebrew(st) {
    if (st === "qualified") return "רלוונטי";
    if (st === "disqualified") return "לא רלוונטי";
    if (st === "incomplete") return "לא הושלם";
    if (st === "review") return "לבדיקה";
    return st;
  }

  function buildPayload(statusOverride) {
    const st = statusOverride || state.status;
    const identity = normalizedIdentity();
    const summary = state.answersOrdered
      .map((item) => item.label + ": " + item.value)
      .join(" | ");
    return {
      event_id: state.eventId,
      client: cfg.id,
      client_label: cfg.displayName,
      full_name: state.fullName,
      phone: state.phone,
      phone_e164: state.phoneE164,
      capi_phone: identity.phone,
      capi_fn: identity.fn,
      capi_ln: identity.ln,
      status: st,
      status_he: statusToHebrew(st),
      disqualify_reason: state.reason || "",
      answers_summary: summary || "לא נענו שאלות סינון",
      answers_json: JSON.stringify(state.answers),
      utm_source: attribution.utm_source,
      utm_medium: attribution.utm_medium,
      utm_campaign: attribution.utm_campaign,
      utm_content: attribution.utm_content,
      ad_id: attribution.ad_id,
      fbclid: attribution.fbclid,
      utm_summary: buildUtmSummary(),
      page_url: window.location.href,
      submitted_at: new Date().toISOString(),
      mode: mode,
      pixel_id: cfg.pixelId || "",
      is_test: isTestPhone() ? "true" : "false",
      capi_enabled: (mode === "live" && !isTestPhone()) ? "live" : "false",
    };
  }

  function sendLead(payload, useBeacon) {
    const url = cfg.webhookUrl;
    if (!url) return Promise.resolve();
    const body = JSON.stringify(payload);
    // Use fetch with keepalive: true (works reliably across CORS & pagehide without sendBeacon Blob CORS preflight block)
    return fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: body,
      keepalive: true,
    }).catch((err) => {
      console.warn("Webhook send warning:", err);
    });
  }

  function sendDropoffIfNeeded() {
    if (state.finalSent || state.dropoffSent || !state.phone) return false;
    state.dropoffSent = true;
    state.status = "incomplete";
    state.reason = "נשירה אחרי השארת טלפון";
    const payload = buildPayload("incomplete");
    sendLead(payload, true);
    return true;
  }

  window.addEventListener("pagehide", () => {
    sendDropoffIfNeeded();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      sendDropoffIfNeeded();
    }
  });

  async function askNextQuestion() {
    const questions = getActiveQuestions();
    const totalSteps = 2 + questions.length;
    if (state.qIndex >= questions.length) {
      await finishFlow("qualified", "");
      return;
    }

    const q = questions[state.qIndex];
    if (q.autoFromAttribution && attribution.topic && q.topicMap && q.topicMap[attribution.topic]) {
      const mappedVal = q.topicMap[attribution.topic];
      state.answers[q.key] = mappedVal;
      state.answersOrdered.push({ key: q.key, label: q.shortLabel || q.key, value: mappedVal });
      state.qIndex += 1;
      await askNextQuestion();
      return;
    }

    setProgress(Math.round(((2 + state.qIndex) / totalSteps) * 90));
    await botSay(q.text);
    const shortOpts = q.options.every((o) => o.length <= 12) && q.options.length >= 4;
    renderChoices(
      q.options,
      async (selected) => {
        appendMessage(selected, "user");
        state.answers[q.key] = selected;
        state.answersOrdered.push({ key: q.key, label: q.shortLabel || q.key, value: selected });

        if (Array.isArray(q.disqualify) && q.disqualify.includes(selected)) {
          const reason = (q.disqualifyReasonPrefix ? q.disqualifyReasonPrefix + ": " : "") + selected;
          await finishFlow("disqualified", reason);
          return;
        }

        state.qIndex += 1;
        await askNextQuestion();
      },
      { grid2: shortOpts }
    );
  }

  async function finishFlow(resultStatus, reason) {
    hideComposer();
    removeChoices();
    setProgress(100);

    let finalStatus = resultStatus;
    let finalReason = reason;
    if (finalStatus === "qualified" && isSuspiciousSpamName(state.fullName)) {
      finalStatus = "review";
      finalReason = "שם חשוד כספאם";
    }

    state.status = finalStatus;
    state.reason = finalReason;
    state.step = "done";
    state.finalSent = true;

    const payload = buildPayload(finalStatus);
    const sendPromise = sendLead(payload, false);

    if (finalStatus === "qualified") {
      const msg = cfg.qualifiedMessage
        .replace(/\{name\}/g, state.fullName)
        .replace(/\{rep\}/g, cfg.repLabel);
      await botSay(msg);
      firePixelEvent("QualifiedLead", {}, state.eventId);
      const card = document.createElement("div");
      card.className = "done-card";
      card.innerHTML = checkSvg + "<span>הפנייה נשלחה בהצלחה.</span>";
      messagesEl.appendChild(card);
    } else if (finalStatus === "review") {
      await botSay("תודה, הפרטים התקבלו. נבדוק אותם ונחזור אליך במידת הצורך.");
    } else {
      const msg = cfg.disqualifiedMessage.replace(/\{name\}/g, state.fullName);
      await botSay(msg);
      firePixelEvent("DisqualifiedLead", { disqualify_reason: finalReason }, state.eventId);
    }

    scrollToBottom();
    await sendPromise;
  }

  formEl.addEventListener("submit", async (e) => {
    e.preventDefault();
    const val = inputEl.value.trim();
    if (!val) return;

    if (state.step === "name") {
      if (val.length < 2) {
        errorEl.textContent = "נא להזין שם מלא (לפחות 2 תווים).";
        return;
      }
      errorEl.textContent = "";
      appendMessage(val, "user");
      state.fullName = val;
      state.step = "phone";
      hideComposer();
      setProgress(32);
      await botSay("מה מספר הטלפון שלך?");
      showComposer("0501234567", true);
    } else if (state.step === "phone") {
      const parsed = normalizePhone(val);
      if (!parsed) {
        errorEl.textContent = "המספר לא תקין. נא להזין מספר נייד ישראלי, למשל 0501234567.";
        return;
      }
      errorEl.textContent = "";
      appendMessage(parsed.local, "user");
      state.phone = parsed.local;
      state.phoneE164 = parsed.e164;
      initPixelIfConfigured();
      state.step = "questions";
      hideComposer();
      setProgress(48);
      await askNextQuestion();
    }
  });

  window.__dbChat = {
    getState: () => Object.assign({}, state),
    triggerDropoff: () => sendDropoffIfNeeded(),
  };

  async function start() {
    setProgress(10);
    await botSay(cfg.greeting, 240);
    renderChoices(
      [cfg.startButtonLabel || "בואו נתחיל"],
      async (label) => {
        appendMessage(label, "user");
        state.step = "name";
        setProgress(20);
        await botSay("איך קוראים לך?");
        showComposer("השם המלא שלך", false);
      },
      { primary: true }
    );
  }

  start();
})();

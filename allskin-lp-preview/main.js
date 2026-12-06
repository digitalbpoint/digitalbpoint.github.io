/* ===== הגדרות: המקום היחיד לשנות ===== */
window.LP_CONFIG = {
  LEAD_ENDPOINT: "",      // TODO: webhook של HighLevel / Make. ריק = שום דבר לא נשלח (מצב בדיקה)
  SHOW_PENDING: true,     // false = מסתיר כל מה שמסומן data-approval="pending" (לפרודקשן לפני אישור)
  WHATSAPP_NUMBER: "972547400315",
  WHATSAPP_TEXT: "היי, הגעתי מדף הנחיתה ואשמח לבדוק אם Biodermalift מתאים לי.",
  SOURCE: "lp-biodermalift-inhouse-v1"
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

  // tracking hook: Pixel (fbq) / GTM (dataLayer). event_id משותף ל-Pixel ול-CAPI לדה-דופליקציה.
  function uuid() { return (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "ev-" + Date.now() + "-" + Math.random().toString(16).slice(2); }
  function track(name, data, eventId) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(Object.assign({ event: name, event_id: eventId || null }, data || {}));
    if (typeof window.fbq === "function") {
      var std = name === "Lead";
      window.fbq(std ? "track" : "trackCustom", name, data || {}, eventId ? { eventID: eventId } : undefined);
    }
  }
  D.querySelectorAll("[data-cta]").forEach(function (a) { a.addEventListener("click", function () { track("CTAClick", { cta: a.dataset.cta }); }); });

  // form
  var f = D.getElementById("leadForm"), fc = D.getElementById("fcard");
  function bad(el, on) { el.classList.toggle("bad", on); return on; }
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    var n = f.full_name, p = f.phone, m = f.email, err = false;
    err = bad(n.closest(".field"), n.value.trim().length < 2) || err;
    var digits = p.value.replace(/\D/g, "");
    err = bad(p.closest(".field"), !/^(0\d{8,9}|972\d{8,9})$/.test(digits)) || err;
    err = bad(m.closest(".field"), m.value.trim() !== "" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m.value.trim())) || err;
    f.querySelectorAll("fieldset.q").forEach(function (fs) { err = bad(fs, !fs.querySelector("input:checked")) || err; });
    if (err) { var first = f.querySelector(".bad input"); if (first) first.focus(); return; }
    var eventId = uuid();
    var payload = {
      full_name: n.value.trim(), phone: digits, email: m.value.trim(),
      q_location: f.q_location.value, q_availability: f.q_availability.value, q_fee: f.q_fee.value,
      marketing_consent: f.marketing_consent.checked, event_id: eventId, source: C.SOURCE,
      page_url: location.href, utm: Object.fromEntries(qs.entries()), submitted_at: new Date().toISOString()
    };
    track("Lead", { content_name: "Biodermalift LP" }, eventId);
    var done = function () { fc.classList.add("done"); fc.scrollIntoView({ behavior: "smooth", block: "center" }); };
    if (C.LEAD_ENDPOINT) {
      fetch(C.LEAD_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), keepalive: true }).catch(function () {}).finally(done);
    } else { console.info("[LP] LEAD_ENDPOINT ריק – לא נשלח כלום. payload:", payload); window.__lastLead = payload; done(); }
  });
})();

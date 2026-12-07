(function () {
  var D = document, reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // sticky CTA: hidden while hero CTA or form is on screen
  var sticky = D.getElementById("sticky"), heroVis = true, formVis = false;
  function upd() { sticky.classList.toggle("show", !heroVis && !formVis); }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (e) { heroVis = e[0].isIntersecting; upd(); }).observe(D.querySelector(".hero-cta"));
    new IntersectionObserver(function (e) { formVis = e[0].isIntersecting; upd(); }, { threshold: 0.05 }).observe(D.getElementById("form"));
    var rio = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); rio.unobserve(x.target); } }); }, { rootMargin: "0px 0px -6% 0px" });
    D.querySelectorAll(".rv").forEach(function (el) { rio.observe(el); });
  } else D.querySelectorAll(".rv").forEach(function (el) { el.classList.add("in"); });

  // hero tilt: pointer on desktop, scroll everywhere, gyro on Android
  var tilt = D.getElementById("tilt"), hero = D.getElementById("hero");
  if (tilt && !reduce) {
    var px = 0, py = 0, tx = 0, ty = 0, sy = 0, tick = false;
    function paint() {
      tick = false; px += (tx - px) * 0.12; py += (ty - py) * 0.12;
      tilt.style.setProperty("--px", px.toFixed(3)); tilt.style.setProperty("--py", py.toFixed(3)); tilt.style.setProperty("--sy", sy.toFixed(3));
      if (Math.abs(tx - px) > 0.004 || Math.abs(ty - py) > 0.004) { tick = true; requestAnimationFrame(paint); }
    }
    function req() { if (!tick) { tick = true; requestAnimationFrame(paint); } }
    hero.addEventListener("pointermove", function (e) { if (e.pointerType === "touch") return; var r = hero.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - 0.5) * -2; ty = ((e.clientY - r.top) / r.height - 0.5) * 2; req(); });
    hero.addEventListener("pointerleave", function () { tx = ty = 0; req(); });
    addEventListener("scroll", function () { sy = Math.min(1, Math.max(0, scrollY / (hero.offsetHeight || 700))); req(); }, { passive: true });
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission !== "function") {
      addEventListener("deviceorientation", function (e) { if (e.gamma == null) return; tx = Math.max(-1, Math.min(1, e.gamma / 25)); req(); }, { passive: true });
    }
  }

  // form iframe: hide skeleton once loaded
  var fw = D.getElementById("frameWrap"), fr = fw && fw.querySelector("iframe");
  if (fr) fr.addEventListener("load", function () { fw.classList.add("loaded"); });

  // tracking hook (dataLayer / Pixel if present). No data is sent by this page itself.
  function track(name, data) {
    window.dataLayer = window.dataLayer || []; window.dataLayer.push(Object.assign({ event: name }, data || {}));
    if (typeof window.fbq === "function") window.fbq("trackCustom", name, data || {});
  }
  D.querySelectorAll("[data-cta]").forEach(function (a) { a.addEventListener("click", function () { track("CTAClick", { cta: a.dataset.cta }); }); });
})();

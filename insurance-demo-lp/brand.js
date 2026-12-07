/* מיתוג לפי פרוספקט: ?agency=&agent=&logo=&c1=&c2=
   כל הערכים עוברים סינון. טקסט נכנס רק דרך textContent. לוגו רק https. צבע רק HEX. */
(function () {
  var D = document, q = new URLSearchParams(location.search);
  function clean(s, max) {
    if (!s) return "";
    s = String(s).replace(/[\u0000-\u001F\u007F<>{}"`\\]/g, "").replace(/\s+/g, " ").trim();
    return s.slice(0, max);
  }
  function hex(s) {
    if (!s) return "";
    s = String(s).trim().replace(/^#/, "");
    if (/^[0-9a-fA-F]{3}$/.test(s)) s = s.replace(/(.)/g, "$1$1");
    return /^[0-9a-fA-F]{6}$/.test(s) ? "#" + s.toLowerCase() : "";
  }
  function httpsUrl(s) {
    if (!s || s.length > 600) return "";
    try { var u = new URL(s); return u.protocol === "https:" && !u.username && !u.password ? u.href : ""; } catch (e) { return ""; }
  }
  var B = {
    agency: clean(q.get("agency"), 40) || "מגן ביטוחים",
    agent: clean(q.get("agent"), 24) || "אלירן",
    logo: httpsUrl(q.get("logo")),
    c1: hex(q.get("c1")),
    c2: hex(q.get("c2"))
  };
  window.BRAND = B;
  var root = D.documentElement;
  if (B.c1) root.style.setProperty("--c1", B.c1);
  if (B.c2) root.style.setProperty("--c2", B.c2);
  // keep brand params on internal links (index <-> roi)
  var keep = new URLSearchParams();
  ["agency", "agent", "logo", "c1", "c2"].forEach(function (k) { if (q.get(k)) keep.set(k, q.get(k)); });
  B.query = keep.toString();

  function apply() {
    D.querySelectorAll("[data-agency]").forEach(function (el) { el.textContent = B.agency; });
    D.querySelectorAll("[data-agent]").forEach(function (el) { el.textContent = B.agent; });
    D.querySelectorAll(".logo-init").forEach(function (el) { el.textContent = Array.from(B.agency)[0] || "מ"; });
    D.title = D.title.replace(/מגן ביטוחים/g, B.agency);
    // small marks (form card) copy the header mark
    var m = D.querySelector(".hdr .mark");
    D.querySelectorAll(".mark--sm").forEach(function (el) { el.innerHTML = ""; if (m) Array.from(m.childNodes).forEach(function (n) { el.appendChild(n.cloneNode(true)); }); });
    if (B.logo) {
      D.querySelectorAll(".logo-img").forEach(function (img) {
        img.addEventListener("load", function () { img.hidden = false; var s = img.parentNode.querySelector(".logo-svg"); if (s) s.style.display = "none"; img.parentNode.classList.add("has-img"); });
        img.addEventListener("error", function () { img.remove(); });
        img.referrerPolicy = "no-referrer";
        img.src = B.logo;
      });
    }
    if (B.query) D.querySelectorAll("a[data-keep]").forEach(function (a) { a.href = a.getAttribute("href").split("?")[0] + "?" + B.query; });
  }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", apply); else apply();
})();

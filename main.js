/* Language switch, LINE links, QR code, tap-to-copy examples. No cookies.
   "Add on LINE" buttons go through the bot's /go/line, which counts the tap by button (no IP, no cookie) and
   sends the person straight on to LINE. The QR code stays a direct link. */
(function () {
  var C = window.MOMMORIST || {};
  var id = (C.lineId || "").trim();
  var addUrl = "https://line.me/R/ti/p/" + encodeURIComponent(id);
  var startUrl = function (text) {
    return "https://line.me/R/oaMessage/" + encodeURIComponent(id) + "/?" + encodeURIComponent(text);
  };

  // ---------- language ----------
  function setLang(lang) {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-set-lang]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-set-lang") === lang));
    });
    document.querySelectorAll("[data-start]").forEach(function (a) {
      a.href = startUrl(lang === "en" ? "Hello" : "สวัสดี");
    });
    try { localStorage.setItem("mm-lang", lang); } catch (e) {}
  }
  var q = new URLSearchParams(location.search).get("lang");
  var saved = null;
  try { saved = localStorage.getItem("mm-lang"); } catch (e) {}
  document.querySelectorAll("[data-set-lang]").forEach(function (b) {
    b.addEventListener("click", function () { setLang(b.getAttribute("data-set-lang")); });
  });

  // ---------- fill values from config.js ----------
  var fill = {
    lineid: id, email: C.email, controller: C.controller, "controller-en": C.controllerEn,
    retention: C.retention, "retention-en": C.retentionEn, date: C.policyDate, "date-en": C.policyDateEn
  };
  document.querySelectorAll("[data-fill]").forEach(function (el) {
    var v = fill[el.getAttribute("data-fill")];
    if (v) el.textContent = v;
    if (v && v.indexOf("[") < 0) el.classList.remove("ph");   // highlighted until filled in config.js
  });
  document.querySelectorAll("[data-mail]").forEach(function (a) { a.href = "mailto:" + (C.email || ""); });
  var botBase = (C.botUrl || "https://mommorist.onrender.com").replace(/\/$/, "");
  document.querySelectorAll("[data-add]").forEach(function (a) {
    var tag = a.getAttribute("data-add") || "web";
    a.href = botBase + "/go/line?from=" + encodeURIComponent(tag);
  });
  setLang(q === "en" || q === "th" ? q : (saved || "th"));

  // ---------- QR (desktop) ----------
  var qr = document.getElementById("qr");
  if (qr && window.QRCode) {
    new QRCode(qr, { text: addUrl, width: 136, height: 136, colorDark: "#4a3f33", colorLight: "#ffffff",
                     correctLevel: QRCode.CorrectLevel.M });
  }

  // ---------- ☕ support box: QR comes from the bot; the section stays hidden if support is off ----------
  var bot = (C.botUrl || "https://mommorist.onrender.com").replace(/\/$/, "");
  var box = document.getElementById("support"), img = document.getElementById("ppqr");
  if (box && img) {
    var show = function (amt, count) {
      var open = amt === "open";   // no amount in the QR: typed in the bank app
      img.src = bot + "/promptpay/" + amt + ".png" + (count ? "?src=web" : "");
      document.getElementById("ppamt").textContent = open ? (document.documentElement.lang === "en" ? "any amount" : "ระบุยอดเองในแอปธนาคาร") : amt;
      document.getElementById("ppunit").hidden = open;
      box.querySelectorAll("[data-amt]").forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-amt") === String(amt) ? "true" : "false");
      });
    };
    img.addEventListener("load", function () {
      box.hidden = false;
      document.querySelectorAll("[data-support-link]").forEach(function (a) { a.hidden = false; });
    }, { once: true });
    box.querySelectorAll("[data-amt]").forEach(function (b) {
      b.addEventListener("click", function () { show(b.getAttribute("data-amt"), true); });
    });
    show(49, false);   // first view isn't counted as a choice
  }

  // ---------- tap an example to copy it ----------
  var toast = document.getElementById("toast");
  var timer;
  document.querySelectorAll("code.cmd").forEach(function (el) {
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", "0");
    var copy = function () {
      var text = el.textContent;
      var done = function () {
        if (!toast) return;
        toast.querySelector(".th").textContent = "คัดลอก '" + text + "' แล้ว นำไปวางในแชทได้เลย";
        toast.querySelector(".en").textContent = "Copied '" + text + "'. Paste it in the chat.";
        toast.classList.add("show");
        clearTimeout(timer);
        timer = setTimeout(function () { toast.classList.remove("show"); }, 1800);
      };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () {});
    };
    el.addEventListener("click", copy);
    el.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); copy(); } });
  });
})();

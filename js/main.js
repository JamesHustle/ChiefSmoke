/* Chief Smoke Shop — site scripts (shared by both themes) */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- 21+ age gate (remembered for 30 days) ---------- */
  var gate = $("#ageGate");
  if (gate) {
    var KEY = "chief_age_ok", ok = false;
    try { ok = Number(localStorage.getItem(KEY) || 0) > Date.now(); } catch (e) {}
    if (!ok) { gate.hidden = false; document.body.classList.add("locked"); }
    $("#ageYes").addEventListener("click", function () {
      try { localStorage.setItem(KEY, String(Date.now() + 30 * 864e5)); } catch (e) {}
      gate.hidden = true; document.body.classList.remove("locked");
    });
  }

  /* ---------- Nav: solid on scroll, mobile toggle, active link ---------- */
  var nav = $("#nav"), toggle = $("#navToggle"), links = $("#navLinks");
  if (nav) {
    var onScroll = function () { nav.classList.toggle("is-scrolled", window.scrollY > 40); };
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  }
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      nav.classList.toggle("menu-open", open);
      toggle.setAttribute("aria-expanded", open);
    });
    $$("a", links).forEach(function (a) {
      a.addEventListener("click", function () {
        links.classList.remove("open"); nav.classList.remove("menu-open"); toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  if ("IntersectionObserver" in window) {
    var navMap = {};
    $$('.nav__links a[href^="#"]').forEach(function (a) { navMap[a.getAttribute("href").slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && navMap[en.target.id]) {
          $$(".nav__links a").forEach(function (a) { a.classList.remove("is-active"); });
          navMap[en.target.id].classList.add("is-active");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$("section[id]").forEach(function (s) { spy.observe(s); });

    var rev = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); rev.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    $$(".reveal").forEach(function (el, i) { el.style.transitionDelay = (i % 3) * 80 + "ms"; rev.observe(el); });
  } else {
    $$(".reveal").forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Directions links built from the address ---------- */
  var addrEl = $("#shopAddress");
  if (addrEl) {
    var addr = encodeURIComponent(addrEl.getAttribute("data-address"));
    var dir = "https://www.google.com/maps/dir/?api=1&destination=" + addr;
    $$(".js-directions").forEach(function (a) { a.href = dir; a.target = "_blank"; a.rel = "noopener"; });
    var frame = $("#mapFrame");
    if (frame) frame.src = "https://maps.google.com/maps?q=" + addr + "&z=16&output=embed";
  }

  /* ---------- Hours: highlight today + live open/closed badge ---------- */
  var toMin = function (t) { var p = t.split(":"); return (+p[0]) * 60 + (+p[1]); };
  var fmt = function (t) {
    var m = toMin(t), h = Math.floor(m / 60) % 24, mm = m % 60, ap = h >= 12 ? "pm" : "am";
    h = h % 12 || 12; return h + (mm ? ":" + String(mm).padStart(2, "0") : "") + ap;
  };
  var rows = {};
  $$("#hours [data-day]").forEach(function (r) { rows[r.getAttribute("data-day")] = r; });
  var now = new Date(), day = now.getDay(), mins = now.getHours() * 60 + now.getMinutes();
  if (rows[day]) rows[day].classList.add("is-today");

  function isOpenAt(d, m) {
    var r = rows[d]; if (!r || !r.dataset.open) return false;
    var o = toMin(r.dataset.open), c = toMin(r.dataset.close);
    if (c <= o) c += 1440;
    return m >= o && m < c;
  }
  var statusEl = $("#openStatus");
  if (statusEl && Object.keys(rows).length) {
    var yday = (day + 6) % 7, open = false, closeAt = null;
    if (isOpenAt(day, mins)) { open = true; closeAt = rows[day].dataset.close; }
    else if (isOpenAt(yday, mins + 1440)) { open = true; closeAt = rows[yday].dataset.close; }
    if (open) {
      statusEl.innerHTML = '<span class="status"><span class="status__dot"></span>Open now · until ' + fmt(closeAt) + "</span>";
    } else {
      var t = rows[day] && toMin(rows[day].dataset.open) > mins ? rows[day] : rows[(day + 1) % 7];
      var when = t === rows[day] ? "today" : "tomorrow";
      statusEl.innerHTML = '<span class="status status--closed"><span class="status__dot"></span>Closed · opens ' + when + " " + fmt(t.dataset.open) + "</span>";
    }
  }

  /* ---------- Gallery lightbox ---------- */
  var lb = $("#lightbox"), lbImg = lb && $("img", lb);
  if (lb) {
    $$(".gallery__item").forEach(function (b) {
      b.addEventListener("click", function () {
        lbImg.src = b.getAttribute("data-full"); lbImg.alt = $("img", b).alt;
        lb.hidden = false; document.body.classList.add("locked");
      });
    });
    var closeLb = function () { lb.hidden = true; document.body.classList.remove("locked"); };
    lb.addEventListener("click", function (e) { if (e.target !== lbImg) closeLb(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !lb.hidden) closeLb(); });
  }

  /* ---------- Contact form (FormSubmit AJAX, with mailto fallback) ---------- */
  var form = $("#contactForm"), note = $("#formNote");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var data = new FormData(form);
      if (data.get("_gotcha")) return;
      if (form.action.indexOf("formsubmit.co") === -1) {
        var to = form.getAttribute("data-fallback-email");
        var body = "Name: " + data.get("name") + "\nPhone: " + (data.get("phone") || "-") + "\nEmail: " + data.get("email") + "\n\n" + data.get("message");
        window.location.href = "mailto:" + to + "?subject=" + encodeURIComponent("Website: " + data.get("topic")) + "&body=" + encodeURIComponent(body);
        return;
      }
      data.delete("_gotcha");
      data.append("_subject", "Chief Smoke website: " + data.get("topic") + " from " + data.get("name"));
      var btn = $("button[type=submit]", form); btn.disabled = true; btn.textContent = "Sending…";
      note.className = "form__note"; note.textContent = "";
      fetch(form.action, { method: "POST", body: data, headers: { Accept: "application/json" } })
        .then(function (r) { if (!r.ok) throw new Error(); return r.json(); })
        .then(function (j) {
          if (j && String(j.success) !== "true") throw new Error();
          form.reset(); note.className = "form__note ok"; note.textContent = "Message sent — we'll hit you back soon.";
        })
        .catch(function () { note.className = "form__note err"; note.textContent = "Something went wrong. Please call us instead."; })
        .finally(function () { btn.disabled = false; btn.textContent = "Send Message"; });
    });
  }

  var y = $("#year"); if (y) y.textContent = new Date().getFullYear();
})();

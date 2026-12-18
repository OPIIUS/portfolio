/* OPIIUS site script: nav, reveal, focus tracking and the enquiry form.
   One script for every page. No dependencies. */
(function () {
  var LOG = "https://script.google.com/macros/s/AKfycbxAkqL5NFjT2qMZZCZNnTkNcxhnct94No6_ZxM3-F89KrJkMcHuC_KjeQ2DfdpSbAs/exec";
  var WA = "918638830682", MAIL = "opiiusservice@gmail.com";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;
  root.classList.add("js");

  /* ---------- small first-party measurement ----------
     Events stay in this browser, and are also sent to the OPIIUS log (no cookies, no IDs).
     The log only counts them; nothing personal is stored with an event. */
  function track(ev, label) {
    var rec = { t: Date.now(), ev: ev, page: location.pathname, label: label || "" };
    try {
      var q = JSON.parse(localStorage.getItem("opiius:ev") || "[]");
      q.push(rec); if (q.length > 300) q = q.slice(-300);
      localStorage.setItem("opiius:ev", JSON.stringify(q));
    } catch (e) {}
    try {
      var body = JSON.stringify({ type: "event", ev: ev, page: location.pathname, label: label || "", src: root.getAttribute("data-page") || "" });
      if (navigator.sendBeacon) navigator.sendBeacon(LOG, new Blob([body], { type: "text/plain;charset=utf-8" }));
      else fetch(LOG, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: body, keepalive: true }).catch(function () {});
    } catch (e) {}
  }
  window.opiiusTrack = track;
  track("page_view");

  /* ---------- nav ---------- */
  var nav = $("#nav"), menu = $(".menu");
  if (nav && menu) {
    menu.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      menu.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$(".nav .links a").forEach(function (a) {
      a.addEventListener("click", function () {
        nav.classList.remove("open"); menu.setAttribute("aria-expanded", "false");
      });
    });
    var onScroll = function () { nav.classList.toggle("up", scrollY > 20); };
    onScroll(); addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- reveal on scroll ---------- */
  var rv = $$(".rv");
  if ("IntersectionObserver" in window && !still) {
    var ro = new IntersectionObserver(function (es) {
      var k = 0;
      es.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.style.setProperty("--d", Math.min(k++, 6) * 0.06 + "s");
          e.target.classList.add("in");
          ro.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    rv.forEach(function (el) { ro.observe(el); });
  } else rv.forEach(function (el) { el.classList.add("in"); });

  /* ---------- year ---------- */
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- click measurement ---------- */
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a,button") : null;
    if (!a) return;
    var href = a.getAttribute("href") || "";
    if (href.indexOf("wa.me/") > -1) track("whatsapp_click", a.getAttribute("data-wa") || location.pathname);
    if (a.hasAttribute("data-demo")) track("demo_click", a.getAttribute("data-demo"));
    var tr = a.getAttribute("data-track");
    if (tr) track("cta_click", tr);
  }, true);

  /* pricing buttons can preselect the plan in the form below */
  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("[data-plan]") : null;
    if (!b) return;
    var sel = $('form.op-form select[name="plan"]');
    if (!sel) return;
    var want = b.getAttribute("data-plan");
    [].slice.call(sel.options).forEach(function (o) { if (o.textContent.trim() === want) sel.value = o.value; });
  }, false);

  /* ---------- enquiry forms ----------
     Each form.op-form carries data-source (page name) and optional data-interest.
     Sends to the OPIIUS request log (Google Apps Script) and keeps the FormSubmit
     email as a backup, exactly like the original home page form. */
  function ref() {
    var d = new Date();
    return "OP-" + String(d.getFullYear()).slice(2) + ("0" + (d.getMonth() + 1)).slice(-2) + ("0" + d.getDate()).slice(-2) + "-" + Math.random().toString(36).slice(2, 7).toUpperCase();
  }
  function phoneOk(v) {
    var d = String(v || "").replace(/\D/g, "");
    if (/^[6-9]\d{9}$/.test(d)) return d;
    if (/^91[6-9]\d{9}$/.test(d)) return d.slice(2);
    if (d.length >= 8 && d.length <= 15) return d;   /* numbers outside India */
    return "";
  }
  function sendLog(rec) {
    var body = JSON.stringify(rec);
    return fetch(LOG, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: body })
      .then(function (r) { return r.json(); })
      .then(function (j) { return { ok: !!j.ok, v: j.v || 1, error: j.error }; })
      .catch(function () {
        return fetch(LOG, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body: body })
          .then(function () { return { ok: true, v: 0 }; }, function () { return { ok: false }; });
      });
  }
  function sendMail(rec, f) {
    var ph = rec.phone ? "+" + rec.phone : "-";
    return fetch("https://formsubmit.co/ajax/" + MAIL, {
      method: "POST", keepalive: true, headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({
        _subject: "New OPIIUS enquiry " + rec.ref + ": " + rec.vehicle, _template: "table", _captcha: "false", _replyto: f.email || undefined,
        "Reference": rec.ref, "Needs": rec.vehicle, "Plan": rec.budget, "When": rec.city, "Name": f.name, "WhatsApp": ph,
        "Business": f.biz || "-", "Email": f.email || "-", "Page": rec.page, "About the project": f.msg
      })
    }).then(function (r) { return r.json(); }).then(function (j) { return String(j.success) === "true"; }, function () { return false; });
  }

  $$("form.op-form").forEach(function (f) {
    var panel = f.closest(".panel") || f.parentNode;
    var done = panel.querySelector(".done");
    var err = f.querySelector(".err");
    var btn = f.querySelector('button[type="submit"]');
    var chips = $$(".chip", f);
    var interest = f.getAttribute("data-interest") || "";
    var source = f.getAttribute("data-source") || location.pathname;
    var started = false;
    var qs = new URLSearchParams(location.search);
    var fromUrl = qs.get("interest");
    if (fromUrl) {
      var m = { rental: "Rental website + manager", website: "Business website", software: "Custom software" }[fromUrl];
      if (m) interest = m;
    }
    function paint() {
      chips.forEach(function (c) { c.setAttribute("aria-pressed", c.getAttribute("data-value") === interest ? "true" : "false"); });
    }
    paint();
    chips.forEach(function (c) {
      c.addEventListener("click", function () {
        interest = c.getAttribute("aria-pressed") === "true" ? "" : c.getAttribute("data-value");
        paint(); if (!started) { started = true; track("form_start", source); }
      });
    });
    f.addEventListener("focusin", function () { if (!started) { started = true; track("form_start", source); } });

    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var val = function (n) { var el = f.querySelector('[name="' + n + '"]'); return el ? el.value.trim() : ""; };
      var name = val("name"), ph = phoneOk(val("phone")), msg = val("msg");
      var setErr = function (text, el, clear) {
        err.textContent = text || "";
        [f.querySelector('[name="name"]'), f.querySelector('[name="phone"]'), f.querySelector('[name="msg"]')].forEach(function (x) { x.removeAttribute("aria-invalid"); });
        if (text && el) { el.setAttribute("aria-invalid", "true"); el.focus(); }
      };
      if (f.querySelector('[name="company_website"]').value) { /* honeypot: quietly drop bots */ showDone(f, panel, done, "OP-BOT", "", "", "", 2); return; }
      if (!interest) { setErr("Pick what you need at the top.", null); return; }
      if (!name) { setErr("Please add your name.", f.querySelector('[name="name"]')); return; }
      if (!ph) { setErr("Please add a WhatsApp number we can reply to (10 digits in India, or with country code).", f.querySelector('[name="phone"]')); return; }
      if (!msg) { setErr("Tell us a little about your business and what you need.", f.querySelector('[name="msg"]')); return; }
      if (btn.disabled) return;
      setErr("", null);
      btn.disabled = true; var old = btn.textContent; btn.textContent = "Sending…";
      track("form_submit", source + " · " + interest);
      var r = ref(), biz = val("biz"), email = val("email"), plan = val("plan"), when = val("when");
      var extra = [biz && "Business: " + biz, email && "Email: " + email].filter(Boolean).join(" · ");
      var rec = {
        type: "project", ref: r, agency: source, agencyName: "OPIIUS studio", vehicle: interest, city: when, budget: plan,
        pickup: (name + " · +" + ph + (extra ? " · " + extra : "")).slice(0, 120),
        name: name, phone: ph, msg: (msg + (extra ? "\n" + extra : "")).slice(0, 500),
        page: source, ua: /Mobi/i.test(navigator.userAgent) ? "mobile" : "desktop"
      };
      var fb = { name: name, biz: biz, email: email, msg: msg };
      sendLog(rec).then(function (res) {
        if (res.ok && res.v >= 5) return [res, "log"];
        var late = new Promise(function (ok) { setTimeout(function () { ok("pending"); }, 8000); });
        return Promise.race([sendMail(rec, fb), late]).then(function (m) { return [res, m]; });
      }).then(function (rs) {
        var res = rs[0];
        if (rs[1] === true) res = { ok: true, v: Math.max(res.v || 0, 2) };
        else if (rs[1] === "pending" && !res.ok) res = { ok: true, v: 1 };
        btn.disabled = false; btn.textContent = old;
        if (!res.ok) {
          err.textContent = res.error === "too many requests" ? "Too many requests from this number. Please try again later." : "Couldn't send from this page. Check your connection and try again, or message OPIIUS on WhatsApp.";
          track("form_submit_fail", source); return;
        }
        var wa = ["Hi OPIIUS, I sent an enquiry on opiius.online.", "", "Need: " + interest, "Plan: " + plan, "When: " + when, "Name: " + name, extra, "", "About it: " + msg, "", "Ref: " + r].filter(function (x, i, a) { return x !== "" || a[i - 1] !== ""; }).join("\n");
        track("form_submit_ok", source + " · " + interest);
        showDone(f, panel, done, r, wa, res.v);
      });
    });
  });

  function showDone(f, panel, done, r, wa, v) {
    if (!done) return;
    f.hidden = true;
    var refEl = done.querySelector(".ref b"); if (refEl) refEl.textContent = r;
    var waBox = done.querySelector(".wa-box");
    if (waBox) waBox.innerHTML = (v < 2 && wa && wa.indexOf("http") < 0) ? '<a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/' + WA + '?text=' + encodeURIComponent(wa) + '">Also send it on WhatsApp</a>' : "";
    done.hidden = false;
    try { panel.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" }); } catch (e) {}
    var again = done.querySelector(".again");
    if (again) again.addEventListener("click", function () {
      f.reset(); f.hidden = false; done.hidden = true;
      var el = f.querySelector(".err"); if (el) el.textContent = "";
    });
  }

  /* retire the old car-rental app cache on phones that installed it */
  if ("serviceWorker" in navigator && navigator.serviceWorker.getRegistrations) navigator.serviceWorker.getRegistrations().then(function (rs) { rs.forEach(function (r) { r.unregister(); }); }).catch(function () {});
  if (window.caches && caches.keys) caches.keys().then(function (ks) { ks.forEach(function (k) { caches.delete(k); }); }).catch(function () {});
})();

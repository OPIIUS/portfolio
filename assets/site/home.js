/* OPIIUS home page: the row of phones, the bracelet, the software tabs. No dependencies. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var track = window.opiiusTrack || function () {};

  /* ---------- phones: drag, arrow keys, tap, or let them move on their own ---------- */
  var hx = $(".hx"), arc = $(".arc");
  if (hx && arc) {
    var ph = $$(".phone", arc), n = ph.length, pos = 0, to = 0, raf = 0, on = 0, timer = 0;
    var paused = still, seen = true, hover = false, used = false;
    var name = $(".now-n b"), kind = $(".now-n span"), can = $(".now-c"), link = $(".now-l"), get = $("[data-kindof]"), pp = $(".pp"), theme = $('meta[name="theme-color"]');
    var wrap = function (d) { d = ((d % n) + n) % n; return d > n / 2 ? d - n : d; };
    var place = function () {
      ph.forEach(function (p, i) {
        var d = wrap(i - pos), a = Math.abs(d);
        p.style.setProperty("--d", d.toFixed(4)); p.style.setProperty("--a", a.toFixed(4));
        p.style.zIndex = 20 - Math.round(a * 2);
        p.style.visibility = a > 4.6 ? "hidden" : "";
      });
      films();
    };
    /* only the phone in the middle plays its recording; its neighbours load quietly, the rest stay still.
       One video at a time keeps the row at full frame rate on phones as well as computers. */
    var vids = ph.map(function (p) { return p.querySelector("video"); });
    var films = function () {
      vids.forEach(function (v, i) {
        if (!v) return;
        var a = Math.abs(wrap(i - pos)), live = seen && !still && !document.hidden;
        if (a < 1.6 && live && !v.src) {
          v.preload = "auto"; v.src = v.getAttribute("data-src");
          v.addEventListener("playing", function () { v.classList.add("on"); });
        }
        if (a < .35 && live) { if (v.paused) { var pr = v.play(); if (pr) pr.catch(function () {}); } }
        else if (!v.paused) {
          v.pause(); v.classList.remove("on");
          setTimeout(function () { if (v.paused) try { v.currentTime = 0; } catch (e) {} }, 650);
        }
      });
    };
    var show = function (i) {
      on = i; var p = ph[i], g = function (k) { return p.getAttribute("data-" + k); };
      hx.style.setProperty("--c", g("c")); if (theme && scrollY < 60) theme.content = g("c");
      name.textContent = g("name"); kind.textContent = g("kind");
      can.innerHTML = ""; g("can").split("|").forEach(function (t) { var li = document.createElement("li"); li.textContent = t; can.appendChild(li); });
      get.setAttribute("data-kindof", g("name")); get.setAttribute("aria-label", "Get one like this for " + g("of"));
      var u = g("url");
      link.href = u || g("msg"); link.textContent = u ? (g("kind").indexOf("Live client") === 0 ? "Visit the site" : "Open the sample") : "Ask about it";
      link.setAttribute("data-demo", g("dm"));
      if (u) link.removeAttribute("data-wa"); else link.setAttribute("data-wa", g("dm"));
      ph.forEach(function (q, k) { q.tabIndex = k === i ? 0 : -1; q.setAttribute("aria-current", k === i ? "true" : "false"); });
    };
    /* glide toward the target at the same speed on 60, 90 and 120 Hz screens */
    var lastT = 0;
    var step = function (t) {
      var gap = to - pos, dt = lastT ? Math.min(64, t - lastT) : 16.7; lastT = t;
      if (Math.abs(gap) < .002) { pos = to; place(); raf = 0; lastT = 0; return; }
      pos += gap * (1 - Math.pow(.89, dt / 16.7)); place(); raf = requestAnimationFrame(step);
    };
    var go = function (t) {
      to = t; var i = ((Math.round(t) % n) + n) % n; if (i !== on) show(i);
      if (still) { pos = to; place(); } else if (!raf) raf = requestAnimationFrame(step);
      wait();
    };
    var wait = function () {
      clearTimeout(timer);
      if (paused || !seen || hover || document.hidden) return;
      timer = setTimeout(function () { go(Math.round(to) + 1); }, 7000);
    };
    var hold = function (v) { paused = v; hx.classList.toggle("paused", v); $(".now-n").setAttribute("aria-live", v ? "polite" : "off"); pp.setAttribute("aria-label", v ? "Play" : "Pause"); wait(); };
    var user = function () { if (!used) { used = true; track("cta_click", "hero_browse"); } if (!paused) hold(true); };
    var x0 = 0, p0 = 0, down = false, moved = false, vx = 0, lx = 0;
    arc.addEventListener("pointerdown", function (e) { if (e.button) return; down = true; moved = false; x0 = lx = e.clientX; p0 = pos; vx = 0; });
    addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - x0;
      if (!moved && Math.abs(dx) < 7) return;
      if (!moved) { moved = true; user(); arc.classList.add("drag"); cancelAnimationFrame(raf); raf = 0; }
      vx = e.clientX - lx; lx = e.clientX;
      pos = p0 - dx / (ph[0].offsetWidth * 1.1); place();
      var i = ((Math.round(pos) % n) + n) % n; if (i !== on) show(i);
    }, { passive: true });
    var up = function () { if (!down) return; down = false; arc.classList.remove("drag"); if (moved) go(Math.round(pos - Math.max(-1, Math.min(1, vx / 14)))); };
    addEventListener("pointerup", up); addEventListener("pointercancel", up);
    arc.addEventListener("dragstart", function (e) { e.preventDefault(); });
    ph.forEach(function (p, i) {
      p.addEventListener("click", function (e) {
        if (moved && e.detail) return;
        var d = wrap(i - Math.round(to)); user();
        if (d) go(Math.round(to) + d); else if (p.getAttribute("data-url")) link.click();
      });
    });
    arc.addEventListener("keydown", function (e) {
      var k = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!k) return;
      e.preventDefault(); user(); go(Math.round(to) + k); ph[on].focus({ preventScroll: true });
    });
    $$("[data-go]").forEach(function (b) { b.addEventListener("click", function () { user(); go(Math.round(to) + +b.getAttribute("data-go")); }); });
    pp.addEventListener("click", function () { hold(!paused); });
    hx.addEventListener("pointerover", function (e) { if (e.pointerType === "mouse") { var h = !!e.target.closest(".arc,.now"); if (h !== hover) { hover = h; wait(); } } });
    hx.addEventListener("pointerleave", function () { hover = false; wait(); });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; wait(); films(); }, { threshold: .15 }).observe(hx);
    document.addEventListener("visibilitychange", function () { wait(); films(); });
    get.addEventListener("click", function () {
      var k = $("#bKind"); if (k) k.value = get.getAttribute("data-kindof");
    });
    place(); show(0); hold(paused);
  }

  /* ---------- bracelet: opens with the scroll, or by hand ---------- */
  var turn = $(".turn");
  if (turn) {
    var cv = $("canvas", turn), cx = cv.getContext("2d"), rg = $("input", turn), F = 30, im = [], hand = false, cur = -1;
    var draw = function (f) {
      f = Math.max(0, Math.min(F - 1, Math.round(f))); rg.value = f; cur = f;
      var i = im[f]; if (i && i.complete && i.naturalWidth) cx.drawImage(i, 0, 0, 560, 560);
    };
    var load = function () {
      for (var k = 0; k < F; k++) (function (k) {
        im[k] = new Image(); im[k].onload = function () { if (k === Math.max(cur, 0)) draw(k); };
        im[k].src = "/assets/home/turn/" + ("0" + k).slice(-2) + ".webp";
      })(k);
      if (!still) addEventListener("scroll", scrub, { passive: true });
    };
    var scrub = function () {
      if (hand) return;
      var r = turn.closest(".story").getBoundingClientRect(), t = (innerHeight * .55 - r.top) / (innerHeight * 1.1);
      draw(Math.max(0, Math.min(1, t)) * (F - 1));
    };
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); load(); } }, { rootMargin: "120px" }); io.observe(turn);
    } else load();
    rg.addEventListener("input", function () { hand = true; draw(+rg.value); });
    var sx = 0, sf = 0, dn = false;
    cv.addEventListener("pointerdown", function (e) { dn = true; hand = true; sx = e.clientX; sf = Math.max(cur, 0); try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener("pointermove", function (e) { if (dn) draw(sf + (e.clientX - sx) / cv.offsetWidth * F * 1.2); });
    ["pointerup", "pointercancel"].forEach(function (v) { cv.addEventListener(v, function () { dn = false; }); });
  }

  /* ---------- software tabs ---------- */
  var tabs = $$('.tabs [role="tab"]');
  var pick = function (t, focus) {
    tabs.forEach(function (b) {
      var me = b === t; b.setAttribute("aria-selected", me ? "true" : "false"); b.tabIndex = me ? 0 : -1;
      document.getElementById(b.getAttribute("aria-controls")).hidden = !me;
    });
    if (focus) t.focus();
    var box = t.parentNode; box.scrollTo({ left: t.offsetLeft - box.offsetLeft - 20, behavior: still ? "auto" : "smooth" });
  };
  tabs.forEach(function (b, i) {
    b.addEventListener("click", function () { pick(b); track("demo_click", "software_tab_" + b.id.slice(2)); });
    b.addEventListener("keydown", function (e) {
      var k = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!k) return;
      e.preventDefault(); pick(tabs[(i + k + tabs.length) % tabs.length], true);
    });
  });
})();

/* OPIIUS home page: hero scenes, website strip, software list. */
(function () {
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var all = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  /* hero: three scenes, nine seconds each. Only the scene on show plays its video. */
  var hx = document.querySelector(".hx");
  if (hx) {
    var scenes = all(".hx-s", hx), tabs = all(".tab", hx), btn = hx.querySelector(".hx-p");
    var on = 0, auto = !still, seen = true, timer = 0;
    var show = function (n) {
      on = n; hx.setAttribute("data-on", n);
      scenes.forEach(function (s, i) {
        s.classList.toggle("on", i === n);
        var v = s.querySelector("video"); if (!v) return;
        if (i === n && auto && seen) { if (!v.src) v.src = v.getAttribute("data-src"); var p = v.play(); if (p) p.catch(function () {}); }
        else v.pause();
      });
      tabs.forEach(function (t, i) { t.setAttribute("aria-pressed", i === n ? "true" : "false"); });
      clearTimeout(timer);
      hx.classList.remove("play");
      if (auto && seen) { void hx.offsetWidth; hx.classList.add("play"); timer = setTimeout(function () { show((on + 1) % scenes.length); }, 9000); }
      btn.setAttribute("aria-label", auto ? "Pause the previews" : "Play the previews");
    };
    tabs.forEach(function (t, i) { t.addEventListener("click", function () { show(i); }); });
    btn.addEventListener("click", function () { auto = !auto; show(on); });
    var vis = function (v) { if (v !== seen) { seen = v; show(on); } };
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { vis(e[e.length - 1].isIntersecting); }).observe(hx);
    show(0);
  }

  /* strip: drifts slowly; touch, drag, wheel, hover, focus or the arrows take over */
  all(".marq").forEach(function (m) {
    var t = m.querySelector(".track"), pos = 0, set = 0, last = 0, hold = 0, over = false, seen = false;
    all(".site", t).forEach(function (c) {
      var d = c.cloneNode(true); d.setAttribute("aria-hidden", "true"); d.setAttribute("tabindex", "-1"); d.setAttribute("data-copy", ""); t.appendChild(d);
    });
    var half = function () { return t.scrollWidth / 2; };
    var pause = function (ms) { hold = performance.now() + ms; };
    var step = function (d) {
      pause(6000);
      var w = t.querySelector(".site").getBoundingClientRect().width + 22;
      if (!still && d < 0 && m.scrollLeft < w) m.scrollLeft += half();
      m.scrollBy({ left: d * w, behavior: still ? "auto" : "smooth" });
    };
    all("[data-step]").forEach(function (b) { b.addEventListener("click", function () { step(+b.getAttribute("data-step")); }); });
    m.addEventListener("scroll", function () {
      if (still || Math.abs(m.scrollLeft - set) < 2) return;
      pos = m.scrollLeft; if (hold < performance.now() + 1500) pause(1500);
    }, { passive: true });
    m.addEventListener("touchstart", function () { pause(5000); }, { passive: true });
    m.addEventListener("wheel", function () { pause(2500); }, { passive: true });
    m.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") over = true; });
    m.addEventListener("pointerleave", function () { over = false; });
    m.addEventListener("focusin", function () { pause(8000); });
    var x0 = 0, s0 = 0, down = false, moved = false;
    m.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse" || e.button) return; down = true; moved = false; x0 = e.clientX; s0 = m.scrollLeft; });
    addEventListener("pointermove", function (e) { if (!down) return; if (Math.abs(e.clientX - x0) > 5) { moved = true; m.classList.add("drag"); } if (moved) { m.scrollLeft = s0 - (e.clientX - x0); pause(2500); } });
    addEventListener("pointerup", function () { down = false; setTimeout(function () { m.classList.remove("drag"); moved = false; }, 0); });
    m.addEventListener("click", function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
    m.addEventListener("dragstart", function (e) { e.preventDefault(); });
    if (still) return;
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; }).observe(m); else seen = true;
    var tick = function (now) {
      var dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
      if (seen && !over && now > hold) { pos += 34 * dt; if (pos >= half()) pos -= half(); m.scrollLeft = pos; set = m.scrollLeft; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  /* software list opens only when asked */
  var sb = document.getElementById("swBtn"), sl = document.getElementById("swList");
  if (sb && sl) sb.addEventListener("click", function () { sl.hidden = !sl.hidden; sb.setAttribute("aria-expanded", String(!sl.hidden)); });
})();

/* OPIIUS home page: the framed showcase in the hero crossfades between sites. */
(function () {
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var show = document.querySelector(".show");
  if (!show) return;
  var imgs = [].slice.call(show.querySelectorAll(".slides img"));
  var picks = [].slice.call(show.querySelectorAll(".picks button"));
  var url = show.querySelector(".url");
  var on = 0, timer = 0, seen = true, hover = false;
  var go = function (n, user) {
    on = n;
    imgs.forEach(function (im, i) { im.classList.toggle("on", i === n); });
    picks.forEach(function (b, i) { b.setAttribute("aria-pressed", i === n ? "true" : "false"); });
    if (url) url.textContent = imgs[n].getAttribute("data-url");
    clearTimeout(timer);
    show.classList.remove("play");
    if (still || user || !seen || hover) return;
    void show.offsetWidth; show.classList.add("play");
    timer = setTimeout(function () { go((on + 1) % imgs.length); }, 6000);
  };
  picks.forEach(function (b, i) { b.addEventListener("click", function () { go(i, true); }); });
  show.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { hover = true; go(on, true); } });
  show.addEventListener("pointerleave", function () { if (hover) { hover = false; go(on); } });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) {
    var v = e[e.length - 1].isIntersecting; if (v !== seen) { seen = v; go(on); }
  }).observe(show);
  go(0);
})();

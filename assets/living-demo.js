/* OPIIUS Living Websites demo — automatic only, no visible controls. */
(function () {
  var demo = document.getElementById("livingDemo");
  if (!demo) return;
  var kicker = document.getElementById("lwKicker");
  var headline = document.getElementById("lwHeadline");
  var sub = document.getElementById("lwSub");
  var engine = new LivingSite({ hemisphere: "north", timezone: "Asia/Kolkata", auto: true, businessType: "salon" });

  var THEMES = {
    spring: { kicker: "Spring at Maison Noir", headline: "Fresh colour, light and new-season care.", sub: "Colour, cuts and care planned around your hair." },
    summer: { kicker: "Summer at Maison Noir", headline: "Sunshine-ready hair, without the frizz.", sub: "Humidity-proof cuts, gloss and spa care." },
    autumn: { kicker: "Autumn at Maison Noir", headline: "Warmth, depth and richer colour.", sub: "Amber tones and nourishing treatments." },
    winter: { kicker: "Winter at Maison Noir", headline: "Calm, cool and elegantly restored.", sub: "Repair, shine and care for hair dried by winter air." },
    christmas: { kicker: "Maison Noir — Festive Season", headline: "Polished for the celebrations ahead.", sub: "Occasion styling and colour with time to enjoy the season." },
    valentines: { kicker: "Maison Noir — Valentine's Day", headline: "A softer, romantic touch.", sub: "Gentle styling and shine for a special evening." },
    newyear: { kicker: "Maison Noir — New Year", headline: "A fresh start, elegantly styled.", sub: "Golden accents for the turn of the year." }
  };
  var cardCopy = {
    spring: ["Gloss, balayage and tone matched to your skin.", "Dry-cut shapes that hold for weeks.", "Spa, steam and scalp care for Indian hair."],
    summer: ["Gloss that survives humidity.", "Light, easy shapes for hot days.", "Cooling spa and scalp rituals."],
    autumn: ["Richer colour with warm depth.", "Nourishing cuts for dry ends.", "Deep-care rituals as weather turns."],
    winter: ["Shine-restoring gloss for dull hair.", "Structured cuts that keep shape.", "Repair and moisture rituals."],
    christmas: ["Festive colour with a polished finish.", "Occasion cuts booked ahead.", "Party-ready styling and care."],
    valentines: ["Soft shine and gentle tone.", "Romantic, relaxed styling.", "Gentle care rituals for two."],
    newyear: ["A polished tone to start the year.", "Sharp shapes for a new season.", "Restorative care after celebrations."]
  };

  function show(theme) {
    var t = THEMES[theme] || THEMES.winter;
    demo.setAttribute("data-theme", theme);
    kicker.textContent = t.kicker;
    headline.textContent = t.headline;
    sub.textContent = t.sub;
    var banner = demo.querySelector(".lw-banner");
    if (banner) banner.hidden = true;
    (cardCopy[theme] || cardCopy.winter).forEach(function (txt, i) {
      var el = document.getElementById("lwCard" + (i + 1));
      if (el) el.textContent = txt;
    });
  }

  engine.init(demo);
  show(engine.current || "winter");
})();

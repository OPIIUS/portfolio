/* OPIIUS Living Websites demo — runs on automatic mode only.
   The engine reads today's date in the configured timezone and applies
   the matching theme. There is no manual switcher on the page. */
(function () {
  var demo = document.getElementById("livingDemo");
  if (!demo) return;
  var kicker = document.getElementById("lwKicker");
  var headline = document.getElementById("lwHeadline");
  var sub = document.getElementById("lwSub");
  var note = document.getElementById("lwNote");
  var banner = demo.querySelector(".lw-banner");
  var engine = new LivingSite({ hemisphere: "north", timezone: "Asia/Kolkata", auto: true, businessType: "salon" });

  var THEMES = {
    spring: { kicker: "Spring at Maison Noir", headline: "Fresh colour, light and new-season care.", sub: "A premium salon in Guwahati. Colour, cuts and care planned around your hair — book in under a minute.", note: "Fresh greens and light backgrounds for new-season care." },
    summer: { kicker: "Summer at Maison Noir", headline: "Sunshine-ready hair, without the frizz.", sub: "Humidity-proof cuts, gloss and spa care built for a Guwahati summer.", note: "Warm sunshine colours and a brighter hero." },
    autumn: { kicker: "Autumn at Maison Noir", headline: "Warmth, depth and richer colour.", sub: "Amber tones and nourishing treatments as the weather turns.", note: "Amber and earth tones replace the summer brightness." },
    winter: { kicker: "Winter at Maison Noir", headline: "Calm, cool and elegantly restored.", sub: "Repair, shine and care for hair dried by winter air.", note: "Cool blues and a quieter, darker-feeling palette." },
    christmas: { kicker: "Maison Noir — Festive Season", headline: "Polished for the celebrations ahead.", sub: "Occasion styling and colour with time to enjoy the season.", note: "Tasteful red, green and gold for the festive window (18–26 Dec)." },
    valentines: { kicker: "Maison Noir — Valentine's Day", headline: "A softer, romantic touch.", sub: "Gentle styling and shine for a special evening.", note: "Romantic pink and rose accents for 10–14 February." },
    newyear: { kicker: "Maison Noir — New Year", headline: "A fresh start, elegantly styled.", sub: "Golden accents for the turn of the year.", note: "Elegant gold accents for the New Year window." }
  };
  var cardCopy = {
    spring: ["Gloss, balayage and tone matched to your skin.", "Dry-cut shapes that hold for weeks.", "Spa, steam and scalp care for Indian hair."],
    summer: ["Gloss that survives humidity and sweat.", "Light, easy shapes for hot days.", "Cooling spa and scalp rituals."],
    autumn: ["Richer colour with warm depth.", "Nourishing cuts for dry ends.", "Deep-care rituals as weather turns."],
    winter: ["Shine-restoring gloss for dull hair.", "Structured cuts that keep shape.", "Repair and moisture rituals."],
    christmas: ["Festive colour with a polished finish.", "Occasion cuts booked ahead.", "Party-ready styling and care."],
    valentines: ["Soft shine and gentle tone.", "Romantic, relaxed styling.", "Gentle care rituals for two."],
    newyear: ["A polished tone to start the year.", "Sharp shapes for a new season.", "Restorative care after celebrations."]
  };

  function show(theme, reason) {
    var t = THEMES[theme] || THEMES.winter;
    demo.setAttribute("data-theme", theme);
    kicker.textContent = t.kicker;
    headline.textContent = t.headline;
    sub.textContent = t.sub;
    if (banner) { banner.hidden = true; banner.textContent = ""; }
    (cardCopy[theme] || cardCopy.winter).forEach(function (txt, i) {
      var el = document.getElementById("lwCard" + (i + 1));
      if (el) el.textContent = txt;
    });
    note.innerHTML = "<b>Now showing: " + theme.charAt(0).toUpperCase() + theme.slice(1) + ".</b> " + t.note + " " + reason;
  }

  engine.init(demo);
  var theme = engine.current || "winter";
  show(theme, "The engine read today's date in Guwahati time and chose this theme by itself. No one edited the page.");
})();

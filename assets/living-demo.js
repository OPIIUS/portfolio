/* OPIIUS Living Websites demo controller — wired to the page buttons. */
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
    spring: { kicker: "Spring at Maison Noir", headline: "Fresh colour, light and new-season care.", sub: "A premium salon in Guwahati. Colour, cuts and care planned around your hair — book in under a minute.", note: "Fresh greens and light backgrounds for new-season care.", banner: "" },
    summer: { kicker: "Summer at Maison Noir", headline: "Sunshine-ready hair, without the frizz.", sub: "Humidity-proof cuts, gloss and spa care built for a Guwahati summer.", note: "Warm sunshine colours and a brighter hero.", banner: "" },
    autumn: { kicker: "Autumn at Maison Noir", headline: "Warmth, depth and richer colour.", sub: "Amber tones and nourishing treatments as the weather turns.", note: "Amber and earth tones replace the summer brightness.", banner: "" },
    winter: { kicker: "Winter at Maison Noir", headline: "Calm, cool and elegantly restored.", sub: "Repair, shine and care for hair dried by winter air.", note: "Cool blues and a quieter, darker-feeling palette.", banner: "" },
    christmas: { kicker: "Maison Noir — Festive Season", headline: "Polished for the celebrations ahead.", sub: "Occasion styling and colour with time to enjoy the season.", note: "Tasteful red, green and gold for the festive window (18–26 Dec).", banner: "" },
    valentines: { kicker: "Maison Noir — Valentine's Day", headline: "A softer, romantic touch.", sub: "Gentle styling and shine for a special evening.", note: "Romantic pink and rose accents for 10–14 February.", banner: "" }
  };
  var cardCopy = {
    spring: ["Gloss, balayage and tone matched to your skin.", "Dry-cut shapes that hold for weeks.", "Spa, steam and scalp care for Indian hair."],
    summer: ["Gloss that survives humidity and sweat.", "Light, easy shapes for hot days.", "Cooling spa and scalp rituals."],
    autumn: ["Richer colour with warm depth.", "Nourishing cuts for dry ends.", "Deep-care rituals as weather turns."],
    winter: ["Shine-restoring gloss for dull hair.", "Structured cuts that keep shape.", "Repair and moisture rituals."],
    christmas: ["Festive colour with a polished finish.", "Occasion cuts booked ahead.", "Party-ready styling and care."],
    valentines: ["Soft shine and gentle tone.", "Romantic, relaxed styling.", "Gentle care rituals for two."]
  };

  function setPressed(btn) {
    document.querySelectorAll("[data-theme-btn], #lwAuto, #lwOff").forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
    if (btn) btn.setAttribute("aria-pressed", "true");
  }
  function show(theme, modeLabel) {
    var t = THEMES[theme] || THEMES.spring;
    demo.setAttribute("data-theme", theme);
    kicker.textContent = t.kicker;
    headline.textContent = t.headline;
    sub.textContent = t.sub;
    banner.hidden = !t.banner;
    banner.textContent = t.banner;
    cardCopy[theme].forEach(function (txt, i) {
      var el = document.getElementById("lwCard" + (i + 1));
      if (el) el.textContent = txt;
    });
    note.innerHTML = "<b>Now showing: " + theme.charAt(0).toUpperCase() + theme.slice(1) + ".</b> " + t.note + (modeLabel ? " " + modeLabel : "");
  }

  document.querySelectorAll("[data-theme-btn]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      setPressed(btn);
      var theme = btn.getAttribute("data-theme-btn");
      engine.preview(theme);
      show(theme, "Preview mode — the salon owner sees this before anything goes live.");
    });
  });
  document.getElementById("lwAuto").addEventListener("click", function () {
    setPressed(this);
    engine.auto();
    var theme = engine.current || "spring";
    show(theme, "Automatic mode chose this theme from today's date (Asia/Kolkata calendar).");
  });
  document.getElementById("lwOff").addEventListener("click", function () {
    setPressed(this);
    engine.disable();
    demo.setAttribute("data-theme", "spring");
    show("spring", "Original design restored — the engine is off.");
  });
  engine.init(demo);
  var initial = engine.current || "spring";
  show(initial, engine.mode === "automatic" ? "Automatic mode picked this from today's date." : "");
  var ab = document.getElementById("lwAuto");
  if (engine.mode === "automatic") setPressed(ab);
})();

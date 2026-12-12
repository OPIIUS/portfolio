/* OPIIUS Living Websites — Seasonal Design Engine
   Reusable engine for client sites. Config first, no content is invented here.
   - Automatic mode picks a theme from a configurable calendar.
   - Manual / Preview modes apply a chosen theme.
   - Disabled mode returns the original design.
   - Occasions never invent offers, dates or claims: campaign text must be
     supplied in config as strings the business owner approved. */
(function (global) {
  "use strict";

  var DEFAULT_CONFIG = {
    hemisphere: "north", // "north" | "south"
    timezone: "Asia/Kolkata",
    auto: true,
    businessType: "salon", // salon | clinic | restaurant | retail | generic
    occasions: {
      christmas: { enabled: true, label: "Festive Season", banner: "" },
      valentines: { enabled: true, label: "Valentine's Day", banner: "" },
      newyear: { enabled: false, label: "New Year", banner: "" }
    }
  };

  function inRange(md, from, to) {
    return from <= to ? (md >= from && md <= to) : (md >= from || md <= to);
  }
  function seasonFor(md, hemisphere) {
    var m = parseInt(md.slice(0, 2), 10);
    var seasons = hemisphere === "south"
      ? { spring: [9, 10, 11], summer: [12, 1, 2], autumn: [3, 4, 5], winter: [6, 7, 8] }
      : { spring: [3, 4, 5], summer: [6, 7, 8], autumn: [9, 10, 11], winter: [12, 1, 2] };
    for (var k in seasons) if (seasons[k].indexOf(m) > -1) return k;
    return "spring";
  }
  function pickTheme(cfg, date) {
    if (!cfg.auto) return null;
    var md;
    try {
      var parts = new Intl.DateTimeFormat("en-US", { month: "2-digit", day: "2-digit", timeZone: cfg.timezone }).formatToParts(date);
      var mm = "", dd = "";
      parts.forEach(function (p) { if (p.type === "month") mm = p.value; if (p.type === "day") dd = p.value; });
      md = mm + "-" + dd;
      if (md.length < 5) throw new Error("bad md");
    } catch (e) {
      var p = function (n) { return (n < 10 ? "0" : "") + n; };
      md = p(date.getMonth() + 1) + "-" + p(date.getDate());
    }
    var oc = cfg.occasions || {};
    if (oc.christmas && oc.christmas.enabled !== false && inRange(md, "12-18", "12-26")) return "christmas";
    if (oc.valentines && oc.valentines.enabled !== false && inRange(md, "02-10", "02-14")) return "valentines";
    if (oc.newyear && oc.newyear.enabled && inRange(md, "12-29", "01-02")) return "newyear";
    return seasonFor(md, cfg.hemisphere);
  }

  function LivingSite(config) {
    this.config = Object.assign({}, DEFAULT_CONFIG, config || {});
    this.config.occasions = Object.assign({}, DEFAULT_CONFIG.occasions, (config || {}).occasions || {});
    this.mode = this.config.auto ? "automatic" : "disabled";
    this.current = null;
    this.listeners = [];
  }
  LivingSite.prototype.onChange = function (fn) { this.listeners.push(fn); };
  LivingSite.prototype.emit = function () {
    var self = this;
    this.listeners.forEach(function (fn) { fn(self.current, self.mode); });
  };
  LivingSite.prototype.apply = function (theme, mode) {
    this.current = theme;
    if (mode) this.mode = mode;
    var root = document.documentElement;
    root.setAttribute("data-living-theme", theme || "");
    root.setAttribute("data-living-mode", this.mode);
    this.emit();
    return theme;
  };
  LivingSite.prototype.auto = function () { return this.apply(pickTheme(this.config, new Date()), "automatic"); };
  LivingSite.prototype.preview = function (theme) { return this.apply(theme, "preview"); };
  LivingSite.prototype.manual = function (theme) { return this.apply(theme, "manual"); };
  LivingSite.prototype.disable = function () { return this.apply(null, "disabled"); };
  LivingSite.prototype.init = function (root) {
    if (this.config.auto) this.auto(); else this.disable();
    var self = this;
    if (root) this.onChange(function (theme) {
      var banner = root.querySelector(".lw-banner");
      if (!banner) return;
      var occ = self.config.occasions[theme];
      var text = occ && occ.banner ? occ.banner : "";
      banner.hidden = !text;
      if (text) banner.textContent = text;
    });
    return this;
  };

  global.LivingSite = LivingSite;
  global.LivingSite.pickTheme = pickTheme;
})(window);

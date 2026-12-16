(function () {
  "use strict";
  var KEY = "shoppingtime_favs";
  function load() {
    try {
      var list = JSON.parse(window.localStorage.getItem(KEY) || "[]");
      return Array.isArray(list) ? list.filter(function (s) { return typeof s === "string"; }) : [];
    } catch (e) { return []; }
  }
  function save(list) {
    try { window.localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch (e) { return false; }
  }
  var favs = load();
  var page = document.body.getAttribute("data-page") || "";
  function all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function isFav(slug) { return favs.indexOf(slug) !== -1; }

  function paint() {
    all(".fav").forEach(function (btn) {
      var on = isFav(btn.getAttribute("data-slug"));
      btn.hidden = false;
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.setAttribute("aria-label", on ? "הסרה מהמועדפים" : "שמירה במועדפים");
      btn.textContent = on ? "❤️" : "🤍";
    });
    if (page === "favorites") {
      var shown = 0;
      all(".card").forEach(function (card) {
        var on = isFav(card.getAttribute("data-slug"));
        card.hidden = !on;
        if (on) { shown += 1; }
      });
      var none = document.getElementById("none");
      if (none) { none.hidden = shown > 0; }
    }
  }

  document.addEventListener("click", function (ev) {
    var btn = ev.target.closest ? ev.target.closest(".fav") : null;
    if (!btn) { return; }
    ev.preventDefault();
    var slug = btn.getAttribute("data-slug");
    if (isFav(slug)) { favs.splice(favs.indexOf(slug), 1); } else { favs.unshift(slug); }
    save(favs);
    paint();
  });

  function norm(s) { return (s || "").toLowerCase().replace(/\s+/g, " ").trim(); }
  function setupFilters() {
    var box = document.querySelector(".controls");
    if (!box) { return; }
    box.hidden = false;
    var q = document.getElementById("q");
    var cat = document.getElementById("cat");
    var niche = "";
    var chips = all(".chips button");
    function apply() {
      var words = norm(q ? q.value : "").split(" ").filter(Boolean);
      var shown = 0;
      all(".card").forEach(function (card) {
        var text = card.getAttribute("data-q") || "";
        var ok = (!niche || card.getAttribute("data-niche") === niche) &&
          (!cat || !cat.value || card.getAttribute("data-cat") === cat.value) &&
          words.every(function (w) { return text.indexOf(w) !== -1; });
        card.hidden = !ok;
        if (ok) { shown += 1; }
      });
      var none = document.getElementById("none");
      if (none) { none.hidden = shown > 0; }
    }
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        niche = chip.getAttribute("data-niche") || "";
        chips.forEach(function (c) { c.setAttribute("aria-pressed", c === chip ? "true" : "false"); });
        apply();
      });
    });
    if (q) { q.addEventListener("input", apply); }
    if (cat) { cat.addEventListener("change", apply); }
    apply();
  }

  paint();
  if (page === "home") { setupFilters(); }
})();

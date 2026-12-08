/* Citseo Consulting — site.js (vanilla JS, no libraries) */
(function () {
  "use strict";

  /* Header scroll state */
  var header = document.querySelector(".site-header");
  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Footer year */
  var yearEl = document.querySelector("[data-year]");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* Mobile menu */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* Dropdowns: click/touch support (hover handled in CSS on desktop) */
  document.querySelectorAll("[data-dropdown-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      var li = btn.closest("li");
      var menu = li ? li.querySelector(".dropdown") : null;
      if (!menu) return;
      // On narrow screens, or touch, toggle explicitly; on wide screens let link navigate if it has a real href
      var isMobile = window.matchMedia("(max-width: 820px)").matches;
      if (isMobile) {
        e.preventDefault();
        var open = menu.classList.toggle("is-open");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
      }
    });
  });
  /* Dropdowns: keep aria-expanded in sync for desktop hover/focus too
     (CSS opens the menu visually; the toggle's state must follow) */
  document.querySelectorAll(".nav-list > li").forEach(function (li) {
    var btn = li.querySelector("[data-dropdown-toggle]");
    if (!btn) return;
    function setExpanded(v) { btn.setAttribute("aria-expanded", v ? "true" : "false"); }
    li.addEventListener("mouseenter", function () { setExpanded(true); });
    li.addEventListener("mouseleave", function () {
      if (!li.querySelector(".dropdown.is-open")) setExpanded(false);
    });
    li.addEventListener("focusin", function () { setExpanded(true); });
    li.addEventListener("focusout", function (e) {
      if (!li.contains(e.relatedTarget) && !li.querySelector(".dropdown.is-open")) setExpanded(false);
    });
  });
  document.addEventListener("click", function (e) {
    if (!e.target.closest(".nav-list > li")) {
      document.querySelectorAll(".dropdown.is-open").forEach(function (m) { m.classList.remove("is-open"); });
    }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      document.querySelectorAll(".dropdown.is-open").forEach(function (m) { m.classList.remove("is-open"); });
      document.querySelectorAll("[data-dropdown-toggle]").forEach(function (b) { b.setAttribute("aria-expanded", "false"); });
      if (nav) nav.classList.remove("is-open");
      if (toggle) toggle.setAttribute("aria-expanded", "false");
    }
  });

  /* Project filtering: by sector AND expertise (both must match when set) */
  var grid = document.querySelector("[data-project-grid]");
  if (grid) {
    var cards = Array.prototype.slice.call(grid.querySelectorAll("[data-sector]"));
    var countEl = document.querySelector("[data-results-count]");
    var state = { sector: "all", expertise: "all" };

    function applyFilter() {
      var visible = 0;
      cards.forEach(function (card) {
        var sectorOk = state.sector === "all" || card.getAttribute("data-sector") === state.sector;
        var expAttr = (card.getAttribute("data-expertise") || "").split(/\s+/).filter(Boolean);
        var expOk = state.expertise === "all" || expAttr.indexOf(state.expertise) !== -1;
        var show = sectorOk && expOk;
        card.classList.toggle("is-hidden", !show);
        if (show) visible++;
      });
      if (countEl) countEl.textContent = "Showing " + visible + " project" + (visible === 1 ? "" : "s");
    }
    document.querySelectorAll("[data-filter-group]").forEach(function (group) {
      var key = group.getAttribute("data-filter-group"); // "sector" or "expertise"
      group.querySelectorAll(".filter-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          group.querySelectorAll(".filter-btn").forEach(function (b) {
            b.classList.remove("is-active"); b.setAttribute("aria-pressed", "false");
          });
          btn.classList.add("is-active"); btn.setAttribute("aria-pressed", "true");
          state[key] = btn.getAttribute("data-filter-value") || "all";
          applyFilter();
        });
      });
    });
    applyFilter();
  }

  /* Smooth anchor scroll (respect reduced motion via CSS; JS offset for sticky header) */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href");
      if (id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var y = target.getBoundingClientRect().top + window.scrollY - 90;
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
      target.setAttribute("tabindex", "-1"); target.focus({ preventScroll: true });
    });
  });

  /* Contact form validation assist */
  var form = document.querySelector("[data-contact-form]");
  if (form) {
    // Show notice from query string
    var params = new URLSearchParams(window.location.search);
    var success = form.querySelector("[data-notice-success]");
    var error = form.querySelector("[data-notice-error]");
    if (params.get("sent") === "1" && success) success.hidden = false;
    if (params.get("error") === "1" && error) error.hidden = false;

    // Pre-select the enquiry type from ?type= (e.g. "Request for Proposal"
    // deep-links on project / expertise / sector pages)
    var typeSel = form.querySelector('select[name="enquiry_type"]');
    var wantedType = params.get("type");
    if (typeSel && wantedType) {
      for (var i = 0; i < typeSel.options.length; i++) {
        if (typeSel.options[i].value === wantedType) { typeSel.selectedIndex = i; break; }
      }
    }

    form.addEventListener("submit", function (e) {
      var valid = true;
      form.querySelectorAll("[required]").forEach(function (field) {
        var wrap = field.closest(".field");
        var bad = !field.value.trim();
        if (field.type === "email" && field.value) {
          bad = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim());
        }
        if (wrap) wrap.classList.toggle("has-error", bad);
        field.setAttribute("aria-invalid", bad ? "true" : "false");
        if (bad) valid = false;
      });
      if (!valid) {
        e.preventDefault();
        var first = form.querySelector(".field.has-error input, .field.has-error select, .field.has-error textarea");
        if (first) first.focus();
      }
    });
    form.querySelectorAll("[required]").forEach(function (field) {
      field.addEventListener("input", function () {
        var wrap = field.closest(".field");
        if (wrap) wrap.classList.remove("has-error");
        field.removeAttribute("aria-invalid");
      });
    });
  }
})();

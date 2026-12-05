/* Language switching, mobile menu, active section in the menu,
   and reveal-on-scroll. Text is set with textContent only. */
(function () {
  "use strict";

  var DICT = window.I18N || {};
  var SUPPORTED = ["kk", "ru", "en"];
  var root = document.documentElement;
  var burger = document.querySelector(".burger");
  var nav = document.getElementById("site-nav");
  var currentLang = "en";

  function t(key) {
    var table = DICT[currentLang] || DICT.en || {};
    return Object.prototype.hasOwnProperty.call(table, key) ? table[key] : (DICT.en || {})[key];
  }

  /* ---------- language ---------- */
  function applyLang(lang, save) {
    if (SUPPORTED.indexOf(lang) === -1) lang = "en";
    currentLang = lang;
    root.lang = lang;

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var v = t(el.getAttribute("data-i18n"));
      if (typeof v === "string") el.textContent = v;
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      var v = t(el.getAttribute("data-i18n-aria"));
      if (typeof v === "string") el.setAttribute("aria-label", v);
    });
    document.querySelectorAll("[data-i18n-content]").forEach(function (el) {
      var v = t(el.getAttribute("data-i18n-content"));
      if (typeof v === "string") el.setAttribute("content", v);
    });

    document.querySelectorAll("[data-lang]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-lang") === lang));
    });
    if (burger) syncBurgerLabel();

    if (save) {
      try { localStorage.setItem("site-lang", lang); } catch (e) { /* storage blocked: still works */ }
      try {
        var url = new URL(location.href);
        if (url.searchParams.has("lang")) {
          url.searchParams.set("lang", lang);
          history.replaceState(null, "", url.toString());
        }
      } catch (e) { /* ignore */ }
    }
    root.classList.remove("i18n-wait");
  }

  document.querySelectorAll("[data-lang]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyLang(btn.getAttribute("data-lang"), true);
    });
  });

  /* ---------- mobile menu ---------- */
  function isOpen() { return burger.getAttribute("aria-expanded") === "true"; }
  function syncBurgerLabel() {
    burger.setAttribute("aria-label", t(isOpen() ? "menu.close" : "menu.open"));
  }
  function setMenu(open) {
    burger.setAttribute("aria-expanded", String(open));
    root.classList.toggle("menu-open", open);
    syncBurgerLabel();
  }
  /* The menu links come before the button in the page, so Tab from the button
     would leave the open menu. Keep focus in the loop: button -> links -> button. */
  function menuLinks() { return Array.prototype.slice.call(nav.querySelectorAll("a")); }
  function trapTab(e) {
    if (e.key !== "Tab" || !isOpen()) return;
    var list = menuLinks();
    if (!list.length) return;
    var first = list[0], last = list[list.length - 1], el = document.activeElement;
    var next = null;
    if (el === burger) next = e.shiftKey ? last : first;
    else if (el === last && !e.shiftKey) next = burger;
    else if (el === first && e.shiftKey) next = burger;
    if (next) { e.preventDefault(); next.focus(); }
  }
  if (burger && nav) {
    burger.addEventListener("click", function () {
      var open = !isOpen();
      setMenu(open);
      if (open && menuLinks().length) menuLinks()[0].focus();
    });
    document.addEventListener("keydown", trapTab);
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && isOpen()) { setMenu(false); burger.focus(); }
    });
    window.matchMedia("(min-width: 900px)").addEventListener("change", function (m) {
      if (m.matches) setMenu(false);
    });
  }

  /* ---------- reveal on scroll + active menu item ---------- */
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  var links = {};
  document.querySelectorAll('.nav a[href^="#"]').forEach(function (a) {
    links[a.getAttribute("href").slice(1)] = a;
  });
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        Object.keys(links).forEach(function (k) { links[k].removeAttribute("aria-current"); });
        var a = links[en.target.id];
        if (a) a.setAttribute("aria-current", "true");
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(links).forEach(function (id) {
      var sec = document.getElementById(id);
      if (sec) spy.observe(sec);
    });
    var hero = document.querySelector(".hero");
    if (hero) spy.observe(hero); /* at the top no menu item is active */
  }

  applyLang(window.SITE_LANG || "en", false);
})();

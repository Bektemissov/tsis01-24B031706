/* Runs in <head> before the page is drawn.
   Picks the language and marks the page, so a Kazakh or Russian visitor
   does not see a flash of English text before main.js translates it. */
(function () {
  var SUPPORTED = ["kk", "ru", "en"];
  var root = document.documentElement;

  function fromUrl() {
    try {
      var v = new URLSearchParams(location.search).get("lang");
      return SUPPORTED.indexOf(v) > -1 ? v : null;
    } catch (e) { return null; }
  }
  function fromStorage() {
    try {
      var v = localStorage.getItem("site-lang");
      return SUPPORTED.indexOf(v) > -1 ? v : null;
    } catch (e) { return null; }
  }
  function fromBrowser() {
    var list = navigator.languages || [navigator.language || ""];
    for (var i = 0; i < list.length; i++) {
      var code = String(list[i]).slice(0, 2).toLowerCase();
      if (SUPPORTED.indexOf(code) > -1) return code;
    }
    return null;
  }

  var lang = fromUrl() || fromStorage() || fromBrowser() || "en";
  window.SITE_LANG = lang;
  root.classList.add("js");
  if (lang !== "en") {
    root.lang = lang;
    root.classList.add("i18n-wait");
  }
})();

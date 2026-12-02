/* ==========================================================================
   Page transitions — shared by every page. Load it in <head>, not deferred,
   so a page that is arrived at starts hidden (no flash before the fade).

   Leaving:  the page fades out, then the browser navigates.
   Arriving: the page fades in.

   No dependencies (Web Animations API). Skipped for reduced motion, for
   new-tab/modifier clicks, downloads, other origins and same-page anchors.
   ========================================================================== */
(function () {
  "use strict";

  var KEY = "smith:transition";
  var OUT_MS = 380;
  var IN_MS = 650;
  var root = document.documentElement;
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Did the previous page hand off to us just now?
  var arriving = false;
  try {
    var stamp = Number(sessionStorage.getItem(KEY));
    arriving = !reduced && stamp > 0 && Date.now() - stamp < 4000;
    sessionStorage.removeItem(KEY);
  } catch (e) {}

  if (arriving) {
    root.classList.add("pt-arriving");
    var style = document.createElement("style");
    style.textContent = "html.pt-arriving body{opacity:0}";
    document.head.appendChild(style);
  }

  var leaving = false;

  function reset() {
    leaving = false;
    document.body.getAnimations().forEach(function (a) { a.cancel(); });
    document.body.style.opacity = "";
    root.classList.remove("pt-arriving");
  }

  function arrive() {
    if (!arriving) return;
    var fade = document.body.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: IN_MS,
      easing: "cubic-bezier(0.25, 0.1, 0.25, 1)",
      fill: "backwards",
    });
    root.classList.remove("pt-arriving"); // the animation now holds opacity until it runs
    fade.onfinish = function () { fade.cancel(); };
  }

  function leave(href) {
    if (leaving) return;
    leaving = true;
    try { sessionStorage.setItem(KEY, String(Date.now())); } catch (e) {}

    var go = function () { window.location.href = href; };
    var fade = document.body.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: OUT_MS,
      easing: "cubic-bezier(0.4, 0, 1, 1)",
      fill: "forwards",
    });
    fade.onfinish = go;
    setTimeout(go, OUT_MS + 400); // safety net
  }

  var pageKey = function (path) { return path.replace(/index\.html$/, ""); };

  function onClick(e) {
    if (reduced || e.defaultPrevented || e.button !== 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || a.hasAttribute("download")) return;
    if (a.target && a.target !== "_self") return;

    var url = new URL(a.getAttribute("href"), window.location.href);
    if (url.origin !== window.location.origin) return;
    if (pageKey(url.pathname) === pageKey(window.location.pathname)) return; // same page: let it scroll

    e.preventDefault();
    leave(url.href);
  }

  function init() {
    arrive();
    document.addEventListener("click", onClick);
    // back/forward cache restores the page as we left it (faded out): show it again
    window.addEventListener("pageshow", function (e) {
      if (e.persisted) reset();
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

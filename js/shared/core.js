/* ==========================================================================
   Smith — shared core
   Smooth scroll, nav themes, mobile menu, anchors and small helpers.
   Exposed on window.Smith.core so page scripts stay plain <script> files
   (works over a server, GitHub Pages, or opened straight from disk).

   The homepage keeps its own self-contained js/main.js; new pages build on
   this module instead.
   ========================================================================== */
(function (Smith) {
  "use strict";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FINE_POINTER = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const MQ = { desktop: "(min-width: 901px)", mobile: "(max-width: 900px)" };
  const isDesktop = () => window.matchMedia(MQ.desktop).matches;

  /* ---------- GSAP + Lenis ---------- */
  let lenis = null;

  function setup() {
    gsap.registerPlugin(ScrollTrigger, SplitText);
    ScrollTrigger.config({ ignoreMobileResize: true });
    gsap.defaults({ ease: "expo.out", duration: 1.1 });
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    if (REDUCED || typeof Lenis === "undefined") return null;
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, touchMultiplier: 1.15 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    return lenis;
  }

  function scrollTo(target) {
    if (lenis) lenis.scrollTo(target, { duration: 1.8, easing: (t) => 1 - Math.pow(1 - t, 4) });
    else (typeof target === "number" ? window.scrollTo(0, target) : target.scrollIntoView());
  }

  /* ---------- Same-page anchors (cross-page links go to transition.js) ---------- */
  function anchors(onNavigate) {
    document.addEventListener("click", (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      e.preventDefault();
      const id = a.getAttribute("href");
      onNavigate && onNavigate();
      if (id === "#" || id === "#top") return scrollTo(0);
      const target = $(id);
      if (target) scrollTo(target);
    });
  }

  /* ---------- Mobile menu ---------- */
  function menu(nav) {
    const btn = $(".nav__menu", nav);
    const panel = $("#mobile-menu");
    if (!btn || !panel) return { close() {} };
    let open = false;

    // Discover opens in place, on pages whose menu has the sub-links
    const toggle = $("[data-menu-toggle]", panel);
    const setDiscover = (on) => {
      if (!toggle) return;
      toggle.setAttribute("aria-expanded", String(on));
      $("#menu-discover", panel).classList.toggle("is-open", on);
    };
    toggle && toggle.addEventListener("click", () => setDiscover(toggle.getAttribute("aria-expanded") !== "true"));
    const items = $$("[data-menu-item]", panel);

    const show = () => {
      open = true;
      panel.hidden = false;
      btn.setAttribute("aria-expanded", "true");
      nav.classList.add("menu-open");
      lenis && lenis.stop();
      gsap.fromTo(panel, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.9, ease: "expo.inOut" });
      gsap.fromTo(items.length ? items : panel.children, { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, stagger: 0.06, delay: 0.35 });
    };
    const close = () => {
      if (!open) return;
      open = false;
      btn.setAttribute("aria-expanded", "false");
      nav.classList.remove("menu-open");
      lenis && lenis.start();
      gsap.to(panel, { clipPath: "inset(0 0 100% 0)", duration: 0.7, ease: "expo.inOut", onComplete: () => { panel.hidden = true; setDiscover(false); } });
    };

    btn.addEventListener("click", () => (open ? close() : show()));
    document.addEventListener("keydown", (e) => e.key === "Escape" && close());
    return { close };
  }

  /* ---------- Discover dropdown ----------
     CSS opens it on hover/keyboard focus; this keeps aria-expanded in step
     and lets a first tap open it on touch screens. */
  function dropdowns() {
    const hover = window.matchMedia("(hover: hover)");
    $$("[data-drop]").forEach((drop) => {
      const btn = $(".nav__drop-btn", drop);
      const set = (open) => {
        drop.classList.toggle("is-open", open);
        btn.setAttribute("aria-expanded", String(open));
      };
      // mouse only: a touch tap also fires enter/leave, which would close it straight away
      drop.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && btn.setAttribute("aria-expanded", "true"));
      drop.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && set(false));
      btn.addEventListener("click", (e) => {
        if (hover.matches || drop.classList.contains("is-open")) return; // follow the link
        e.preventDefault();
        e.stopImmediatePropagation();
        set(true);
      });
      document.addEventListener("click", (e) => !drop.contains(e.target) && set(false));
      document.addEventListener("keydown", (e) => e.key === "Escape" && set(false));
    });
  }

  /* ---------- Nav themes ----------
     Sections declare data-nav-theme:
       "dark"  glass pills, white text   (over imagery)
       "light" white pills, dark text    (over mixed content)
       "plain" no brand fill, grey links (over white)
       any other value is resolved by a function registered with navResolver(). */
  const nav = { el: null, zone: null, resolvers: {} };

  function applyNavTheme(theme) {
    if (!nav.el) return;
    nav.el.classList.toggle("is-light", theme !== "dark");
    nav.el.classList.toggle("is-plain", theme === "plain");
  }
  function resolveZone(zone) {
    const key = zone.dataset.navTheme;
    return nav.resolvers[key] ? nav.resolvers[key]() : key;
  }
  function navResolver(key, fn) {
    nav.resolvers[key] = fn;
  }
  function refreshNav() {
    if (nav.zone) applyNavTheme(resolveZone(nav.zone));
  }
  // Create after pinned sections so the zones measure with pin spacing.
  function navZones(navEl) {
    nav.el = navEl;
    const line = () => navEl.offsetTop + navEl.offsetHeight / 2;
    $$("[data-nav-theme]").forEach((zone) => {
      ScrollTrigger.create({
        trigger: zone,
        start: () => "top " + line(),
        end: () => "bottom " + line(),
        onToggle: (self) => {
          if (!self.isActive) return;
          nav.zone = zone;
          refreshNav();
        },
      });
    });
    const first = $("[data-nav-theme]");
    if (first && !nav.zone) {
      nav.zone = first;
      refreshNav();
    }
  }

  /* ---------- Text reveals ---------- */
  // Line-masked reveal that re-splits on resize and keeps its progress.
  function revealLines(el, opts = {}) {
    if (!el) return;
    SplitText.create(el, {
      type: "lines",
      mask: "lines",
      linesClass: "split-line",
      autoSplit: true,
      onSplit: (self) =>
        gsap.from(self.lines, {
          yPercent: 105,
          duration: opts.duration || 1.2,
          stagger: opts.stagger || 0.09,
          ease: "expo.out",
          scrollTrigger: {
            trigger: opts.trigger || el,
            start: opts.start || "top 82%",
            toggleActions: "play none none reverse",
          },
        }),
    });
  }
  const splitWords = (el) => SplitText.create(el, { type: "words", mask: "words" });

  /* ---------- Media: <img> or <video>, whichever the markup holds ----------
     Videos are muted, inline and looped, and only play while on screen. */
  function media(scope = document) {
    const videos = $$("video[data-media]", scope);
    if (!videos.length) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        const v = en.target;
        if (en.isIntersecting) {
          const p = v.play();
          p && p.catch && p.catch(() => {});
        } else v.pause();
      });
    }, { threshold: 0.01 });
    videos.forEach((v) => {
      v.muted = true;
      v.loop = true;
      v.playsInline = true;
      v.setAttribute("playsinline", "");
      if (!REDUCED) io.observe(v);
    });
  }

  Smith.core = {
    $, $$, clamp01, REDUCED, FINE_POINTER, MQ, isDesktop,
    setup, scrollTo, anchors, menu, dropdowns,
    navZones, navResolver, refreshNav, applyNavTheme,
    revealLines, splitWords, media,
    get lenis() { return lenis; },
  };
})((window.Smith = window.Smith || {}));

/* ==========================================================================
   Products overview — boot
   Load order: GSAP → ScrollTrigger → SplitText → Lenis → shared/core.js →
   shared/sections.js → services/carousel.js → this.
   ========================================================================== */
(function (Smith) {
  "use strict";

  const C = Smith.core;
  const { $, $$, splitWords } = C;
  const nav = $("[data-nav]");
  const NAV_INTRO = ".nav__switch, .nav__links, .nav__cta, .nav__menu";
  const PRELOAD = `${NAV_INTRO}, [data-ph-title], [data-ph-reveal], .ph__media`;

  const menu = C.menu(nav);
  C.anchors(() => menu.close());
  C.dropdowns();

  if (C.REDUCED) {
    document.documentElement.classList.add("is-static");
    nav.classList.add("is-light", "is-plain");
    return;
  }

  /* ---------- 1: hero ---------- */
  function hero() {
    const root = $("[data-ph]");
    if (!root) return null;
    const media = $(".ph__media", root);
    const img = $("[data-ph-img]", root);
    const title = $("[data-ph-title]", root);
    const reveal = $$("[data-ph-reveal]", root);

    // the panels drift up as the page scrolls on
    gsap.to(media, {
      yPercent: -10,
      ease: "none",
      scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true },
    });

    // and lean a touch away from the cursor (desktop pointers only)
    if (C.FINE_POINTER) {
      const toX = gsap.quickTo(img, "x", { duration: 1.8, ease: "power3.out" });
      const toY = gsap.quickTo(img, "y", { duration: 1.8, ease: "power3.out" });
      root.addEventListener("pointermove", (e) => {
        const r = root.getBoundingClientRect();
        toX(((e.clientX - r.left) / r.width - 0.5) * -22);
        toY(((e.clientY - r.top) / r.height - 0.5) * -14);
      });
      root.addEventListener("pointerleave", () => {
        toX(0);
        toY(0);
      });
    }

    return function intro() {
      const words = splitWords(title).words;
      return gsap
        .timeline({ defaults: { ease: "expo.out", duration: 1.4 } })
        .fromTo(media, { autoAlpha: 0, x: 120 }, { autoAlpha: 1, x: 0, duration: 2.2 }, 0)
        .from(words, { yPercent: 110, stagger: 0.04 }, 0.1)
        .fromTo(reveal, { y: 28, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.1 }, 0.45);
    };
  }

  C.setup();
  gsap.set(PRELOAD, { autoAlpha: 0 });

  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    gsap.set(PRELOAD, { clearProps: "opacity,visibility" });

    // pinned sections first, top → bottom
    const intro = hero();
    Smith.sections.compare($("[data-sourcing]"), { refreshPriority: 30 });
    Smith.sections.categoryGrid($("[data-pcats]"));
    Smith.services.carousel();
    Smith.sections.footer($("[data-footer]"));
    C.navZones(nav);

    intro && intro();
    gsap.from(NAV_INTRO, {
      y: -24, autoAlpha: 0, stagger: 0.07, duration: 1.2, delay: 0.2,
      clearProps: "transform,opacity,visibility",
    });

    ScrollTrigger.refresh();
  });
})((window.Smith = window.Smith || {}));

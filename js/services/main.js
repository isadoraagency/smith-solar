/* ==========================================================================
   Services page — boot
   Load order: GSAP → ScrollTrigger → SplitText → Lenis → shared/core.js →
   shared/sections.js → services/hero-steps.js → services/carousel.js → this.
   ========================================================================== */
(function (Smith) {
  "use strict";

  const C = Smith.core;
  const S = Smith.services;
  const nav = C.$("[data-nav]");
  const NAV_INTRO = ".nav__switch, .nav__links, .nav__cta, .nav__menu";
  const PRELOAD = `${NAV_INTRO}, [data-sx-intro] > *, [data-sx-illus] > img, [data-sx-window]`;

  const menu = C.menu(nav);
  C.anchors(() => menu.close());
  C.dropdowns();

  if (C.REDUCED) {
    document.documentElement.classList.add("is-static");
    nav.classList.add("is-light", "is-plain");
    C.media();
    return;
  }

  C.setup();
  gsap.set(PRELOAD, { autoAlpha: 0 });

  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    gsap.set(PRELOAD, { clearProps: "opacity,visibility" });

    // pinned sections first, top → bottom
    const hero = S.heroSteps();
    S.carousel();
    Smith.sections.stats(C.$("[data-stats]"), { refreshPriority: 10 });
    Smith.sections.prefooter(C.$("[data-prefoot]"));
    Smith.sections.footer(C.$("[data-footer]"));
    C.navZones(nav);

    hero && hero.intro();
    gsap.from(NAV_INTRO, {
      y: -24, autoAlpha: 0, stagger: 0.07, duration: 1.2, delay: 0.2,
      clearProps: "transform,opacity,visibility",
    });

    ScrollTrigger.refresh();
  });
})((window.Smith = window.Smith || {}));

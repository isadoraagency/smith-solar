/* ==========================================================================
   Smith — reusable sections (same motion as the homepage)
     Smith.sections.stats(root, { refreshPriority })
     Smith.sections.prefooter(root)
     Smith.sections.footer(root)
     Smith.sections.compare(root, { refreshPriority })
     Smith.sections.cta(root)            (product pages' tile CTA)
     Smith.sections.categoryGrid(root)   (product category cards)
   Each takes its own root element, so a page can hold more than one.
   ========================================================================== */
(function (Smith) {
  "use strict";

  const { $, $$, MQ, splitWords, revealLines } = Smith.core;

  /* ------------------------------------------------------------------------
     Stats: full-bleed image with a headline, then pinned while the image
     squeezes aside and the list slides in.
       [data-count="25"]  counts up to the value
       [data-roll]        rolls in from below (for short labels like "1")
     ------------------------------------------------------------------------ */
  function stats(root, opts = {}) {
    if (!root) return;
    const headline = $("[data-stats-headline]", root);
    const media = $("[data-stats-media]", root);
    const img = $("[data-stats-img]", root);
    const rows = $$("[data-stat]", root);
    const rules = $$(".stat__rule", root);
    const counters = $$("[data-count]", root);
    const rollers = $$("[data-roll]", root);
    // phones: how much of the photo stays, set in CSS as the stage's top padding
    const photo = () => parseFloat(getComputedStyle(media.parentElement).paddingTop) || media.offsetHeight * 0.42;
    const photoScale = () => Math.max(photo() / media.offsetHeight, media.offsetWidth / img.offsetWidth);

    if (headline) {
      gsap.from(splitWords(headline).words, {
        yPercent: 110,
        duration: 1,
        stagger: 0.02,
        scrollTrigger: { trigger: root, start: "top 55%", toggleActions: "play none none reverse" },
      });
    }
    gsap.fromTo(img, { yPercent: -8 }, {
      yPercent: 0,
      ease: "none",
      scrollTrigger: { trigger: root, start: "top bottom", end: "top top", scrub: true },
    });

    const build = (desktop) => {
      const counts = counters.map(() => ({ v: 0 }));
      const writeCounts = () => counters.forEach((el, i) => (el.textContent = Math.round(counts[i].v)));
      writeCounts();

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: () => "+=" + window.innerHeight * 1.6,
          pin: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          refreshPriority: opts.refreshPriority ?? 10,
        },
      });

      if (headline) tl.to(headline, { autoAlpha: 0, y: -40, duration: 0.18, ease: "power1.in" }, 0.02);
      tl.fromTo(
        media,
        desktop ? { "--cut": 0 } : { clipPath: "inset(0px 0px 0px 0px)" },
        desktop
          ? { "--cut": 55.2, duration: 0.6, ease: "power2.inOut" }
          : { clipPath: () => `inset(0px 0px ${Math.max(0, media.offsetHeight - photo())}px 0px)`, duration: 0.6, ease: "power2.inOut" },
        0.06,
      )
        .fromTo(img, { scale: 1.12, x: 0, y: 0 }, {
          scale: () => (desktop ? 1 : photoScale()),
          x: () => (desktop ? -window.innerWidth * 0.16 : 0),
          y: () => (desktop ? 0 : photo() - img.offsetHeight * photoScale()), // ends on the panels, not the sky
          duration: 0.6,
          ease: "power2.inOut",
        }, 0.06)
        .from(rows, {
          x: desktop ? 80 : 0,
          y: desktop ? 0 : 40,
          autoAlpha: 0,
          stagger: 0.06,
          duration: 0.3,
          ease: "power3.out",
        }, 0.38)
        .from(rules, { scaleX: 0, stagger: 0.06, duration: 0.32, ease: "power2.out" }, 0.42);

      counts.forEach((c, i) => {
        tl.to(c, {
          v: Number(counters[i].dataset.count),
          duration: 0.34,
          ease: "power2.out",
          onUpdate: writeCounts,
        }, 0.4 + i * 0.06);
      });
      if (rollers.length) {
        tl.from(rollers, { yPercent: 110, stagger: 0.06, duration: 0.3, ease: "power3.out" }, 0.44);
      }
      tl.to({}, { duration: 0.12 });
    };

    gsap.matchMedia().add({ desktop: MQ.desktop, mobile: MQ.mobile }, (ctx) => {
      build(ctx.conditions.desktop);
      return () => counters.forEach((el) => (el.textContent = el.dataset.count));
    });
  }

  /* ------------------------------------------------------------------------
     Pre-footer: cards tip up into place (scrubbed)
     ------------------------------------------------------------------------ */
  function prefooter(root) {
    if (!root) return;
    const cards = $$("[data-flip]", root);
    gsap.set(cards, { transformPerspective: 1600, transformOrigin: "50% 100%" });
    cards.forEach((card, i) => {
      gsap.fromTo(card,
        { rotationX: 34, rotationZ: i ? 3 : -3, z: -180, y: 110, opacity: 0 },
        {
          rotationX: 0, rotationZ: 0, z: 0, y: 0, opacity: 1,
          ease: "power2.out",
          scrollTrigger: { trigger: card, start: "top 102%", end: `top ${58 - i * 6}%`, scrub: 0.8 },
        });
    });
    gsap.from($$(".dots-col i", root), {
      scale: 0, duration: 0.8, stagger: 0.1, ease: "back.out(3)",
      scrollTrigger: { trigger: root, start: "top 70%", toggleActions: "play none none reverse" },
    });
  }

  /* ------------------------------------------------------------------------
     Footer: curtain parallax + staggered reveals
     ------------------------------------------------------------------------ */
  function footer(root) {
    if (!root) return;
    gsap.fromTo($(".footer__inner", root), { yPercent: -14 }, {
      yPercent: 0, ease: "none",
      scrollTrigger: { trigger: root, start: "top bottom", end: "top 25%", scrub: true },
    });
    revealLines($(".footer__top h2", root), { start: "top 85%" });

    const st = { trigger: root, start: "top 65%", toggleActions: "play none none reverse" };
    gsap.from($("[data-foot-rule]", root), { scaleX: 0, duration: 1.6, ease: "expo.inOut", scrollTrigger: st });
    gsap.from($$("[data-foot-fade]", root), { y: 36, autoAlpha: 0, stagger: 0.08, duration: 1.2, delay: 0.15, scrollTrigger: st });
    gsap.from($$(".footer__social li", root), {
      scale: 0.4, autoAlpha: 0, stagger: 0.05, duration: 0.9, delay: 0.45, ease: "back.out(2.2)", scrollTrigger: st,
    });
  }

  /* ------------------------------------------------------------------------
     Compare (homepage "sourcing" section): heading reveal, cards rise, then
     on desktop the section pins while the white card slides away and the
     blue card opens to full width, revealing its photo.
     ------------------------------------------------------------------------ */
  function compare(root, opts = {}) {
    if (!root) return;
    const row = $(".compare", root);
    const st = (start) => ({ trigger: row, start, toggleActions: "play none none reverse" });
    revealLines($(".sourcing__title", root));

    const wire = $("[data-wire]", root);
    if (wire) {
      gsap.fromTo(wire, { yPercent: -14, xPercent: 4, rotation: -2 }, {
        yPercent: 16, xPercent: -3, rotation: 1, ease: "none",
        scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: true },
      });
    }

    gsap.from(row, { autoAlpha: 0, duration: 1, ease: "power2.out", scrollTrigger: st("top 85%") });
    gsap.from($$("[data-compare]", root), {
      y: 90, rotationX: 8, transformPerspective: 1600, transformOrigin: "50% 100%",
      duration: 1.4, stagger: 0.14, scrollTrigger: st("top 85%"),
    });
    gsap.from($$(".dots-col i", root), { scale: 0, duration: 0.8, stagger: 0.1, ease: "back.out(3)", scrollTrigger: st("top 80%") });

    gsap.matchMedia().add(MQ.desktop, () => {
      const white = $(".compare__card--light", root);
      const blue = $(".compare__card--blue", root);
      const body = $(".compare__body", blue);
      const media = $(".compare__media", blue);
      const img = $("[data-compare-img]", root);
      const midDots = $(".compare > .dots-col--mid", root);
      const endDots = $(".compare > .dots-col--end", root);
      const R = 22;
      const startX = () => blue.offsetWidth / 2 + 19; // left edge of the blue card's starting slot

      gsap
        .timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: {
            trigger: root,
            start: () => (root.offsetHeight <= window.innerHeight ? "bottom bottom" : "top top"),
            end: () => "+=" + window.innerHeight * 0.85,
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            refreshPriority: opts.refreshPriority ?? 15,
          },
        })
        .fromTo(blue, { clipPath: () => `inset(0px 0px 0px ${startX()}px round ${R}px)` }, { clipPath: `inset(0px 0px 0px 0px round ${R}px)`, duration: 1 }, 0)
        .fromTo(body, { x: startX }, { x: 0, duration: 1 }, 0)
        .fromTo(midDots, { x: 0 }, { x: () => -startX(), duration: 1 }, 0)
        .fromTo(white,
          { x: 0, scale: 1, opacity: 1, transformOrigin: "0% 50%" },
          { x: () => -white.offsetWidth * 0.45, scale: 0.84, opacity: 0, duration: 0.9 }, 0)
        .fromTo(media, { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.85 }, 0.15)
        .fromTo(img, { xPercent: 22, scale: 1.2 }, { xPercent: 0, scale: 1.03, duration: 1, ease: "power1.out" }, 0)
        .fromTo(endDots, { autoAlpha: 0, x: -14 }, { autoAlpha: 1, x: 0, duration: 0.2, ease: "power2.out" }, 0.8)
        .to({}, { duration: 0.15 }); // short hold on the final layout before unpinning
    });
  }

  /* ------------------------------------------------------------------------
     Tile CTA (product pages): the card rises, the tile-shaped photo wipes up
     and drifts inside its mask. Root holds [data-pcta-card], [data-pcta-media]
     and [data-pcta-img].
     ------------------------------------------------------------------------ */
  function cta(root) {
    if (!root) return;
    const card = $("[data-pcta-card]", root);
    const st = { trigger: root, start: "top 80%", toggleActions: "play none none reverse" };
    gsap.from(card, { y: 60, autoAlpha: 0, duration: 1.3, scrollTrigger: st });
    gsap.from(card.children, { y: 24, autoAlpha: 0, stagger: 0.08, duration: 1.1, delay: 0.15, scrollTrigger: st });
    gsap.from($("[data-pcta-media]", root), { clipPath: "inset(100% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut", delay: 0.1, scrollTrigger: st });
    gsap.fromTo($("[data-pcta-img]", root), { yPercent: -7, scale: 1.14 }, {
      yPercent: 7,
      scale: 1.14,
      ease: "none",
      scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: true },
    });
  }

  /* ------------------------------------------------------------------------
     Category grid (product pages): title reveal, cards rise in as they arrive
     ------------------------------------------------------------------------ */
  function categoryGrid(root) {
    if (!root) return;
    revealLines($(".pcats__title", root), { start: "top 88%" });
    const cards = $$("[data-pcat]", root);
    gsap.set(cards, { y: 70, autoAlpha: 0 });
    ScrollTrigger.batch(cards, {
      start: "top 92%",
      once: true,
      onEnter: (batch) =>
        gsap.to(batch, { y: 0, autoAlpha: 1, stagger: 0.09, duration: 1.2, ease: "expo.out", overwrite: true }),
    });
  }

  Smith.sections = { stats, prefooter, footer, compare, cta, categoryGrid };
})((window.Smith = window.Smith || {}));

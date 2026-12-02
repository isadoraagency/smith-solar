/* ==========================================================================
   Smith — reusable sections (same motion as the homepage)
     Smith.sections.stats(root, { refreshPriority })
     Smith.sections.prefooter(root)
     Smith.sections.footer(root)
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
        desktop ? { "--cut": 0 } : { clipPath: "inset(0% 0% 0% 0%)" },
        desktop
          ? { "--cut": 55.2, duration: 0.6, ease: "power2.inOut" }
          : { clipPath: "inset(0% 0% 58% 0%)", duration: 0.6, ease: "power2.inOut" },
        0.06,
      )
        .fromTo(img, { scale: 1.12, x: 0 }, {
          scale: 1,
          x: () => (desktop ? -window.innerWidth * 0.16 : 0),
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

  Smith.sections = { stats, prefooter, footer };
})((window.Smith = window.Smith || {}));

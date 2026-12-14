/* ==========================================================================
   Services — hero → steps (one pinned stage)

   1. A parallelogram window shows the first slide beside the hero title.
      On scroll the title and illustrations drift away (staggered), the
      window travels to the centre and grows until it fills the screen —
      the same geometry as the homepage loader.
   2. The headline reveals over the full image, then hands over to the steps.
   3. Step 1 has its own image (slide 2): it slides in over the hero image
      as the headline leaves. Each next step's image slides in from the
      right with a parallax drift, its copy swaps in and its progress line
      fills. The stage unpins once the last image is fully in.

   Slide order: [0] hero + headline, then one slide per step.

   Slides accept <img data-media> or <video data-media>.
   ========================================================================== */
(function (Smith) {
  "use strict";

  const { $, $$, isDesktop, splitWords, media, navResolver, refreshNav } = Smith.core;

  /* ---------- geometry (shared with the loader) ---------- */
  const fx = (n) => n.toFixed(1);
  const toward = (P, Q, r) => {
    const dx = Q[0] - P[0], dy = Q[1] - P[1], L = Math.hypot(dx, dy) || 1;
    return [P[0] + (dx / L) * r, P[1] + (dy / L) * r];
  };
  // Rounded parallelogram centred on (cx, cy); the top edge is shifted right by `off`.
  function parallelogram(cx, cy, w, h, off, r) {
    const TR = [cx + (w + off) / 2, cy - h / 2];
    const TL = [TR[0] - w, TR[1]];
    const BL = [cx - (w + off) / 2, cy + h / 2];
    const BR = [BL[0] + w, BL[1]];
    const pts = [TL, TR, BR, BL];
    let d = "";
    pts.forEach((P, i) => {
      const a = toward(P, pts[(i + 3) % 4], r);
      const b = toward(P, pts[(i + 1) % 4], r);
      d += `${i ? "L" : "M"}${fx(a[0])} ${fx(a[1])}Q${fx(P[0])} ${fx(P[1])} ${fx(b[0])} ${fx(b[1])}`;
    });
    return d + "Z";
  }

  /* ---------- timeline map (in "units"; one unit ≈ 0.7 × viewport height of scroll) ---------- */
  const UNIT = 0.7;
  const T = {
    move: 0.4,      // window starts travelling (after the illustrations have gone)
    cover: 1.4,     // window fills the screen
    headIn: 1.4,    // headline reveals
    headOut: 2.0,   // headline leaves
    plan: 2.1,      // step 1 image slides in over the hero image
    stepsIn: 2.35,  // steps bar + first copy arrive
    first: 2.65,    // first progress line starts filling
    each: 1.0,      // length of every following step
  };

  function heroSteps() {
    const root = $("[data-sx]");
    if (!root) return null;

    const win = $("[data-sx-window]", root);
    const slides = $$("[data-slide]", root);
    const slideMedia = slides.map((s) => $("[data-media]", s));
    const introItems = $$("[data-sx-intro] > *", root);
    const illus = $$("[data-sx-illus]", root);
    const shade = $(".sx__shade", root);
    const headline = $("[data-sx-headline]", root);
    const copies = $$("[data-step-copy]", root);
    const steps = $$("[data-step]", root);
    const stepText = steps.map((s) => $(".sx__step-txt", s));
    const lines = steps.map((s) => $(".sx__line b", s));
    const n = slides.length - 1; // number of steps (slides[0] belongs to the hero)

    media(root);

    /* ----- shape state + drawing ----- */
    const shape = { cx: 0, cy: 0, s: 1, grow: 1, k: 1 };
    let W = 0, H = 0, g = null;

    const measure = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      const desk = isDesktop();
      const h = desk ? Math.min(H * 0.56, W * 0.34) : Math.min(H * 0.3, (W - 32) / 1.36);
      g = {
        h, w: h * 0.78, off: h * 0.57, r: Math.max(8, h * 0.045),
        cx: desk ? W * 0.696 : W * 0.5,
        cy: desk ? H * 0.52 : H - h / 2 - Math.max(48, H * 0.08),
      };
      // scale at which the parallelogram, centred, covers the whole viewport
      g.cover = Math.max(H / g.h, (W + (g.off / g.h) * H) / g.w) * 1.12;
    };

    const draw = () => {
      const s = shape.s * shape.grow * shape.k;
      if (s >= g.cover * 0.999) {
        win.style.clipPath = "none";
        return;
      }
      const h = g.h * s;
      win.style.clipPath = `path('${parallelogram(shape.cx, shape.cy, g.w * s, h, g.off * s, Math.min(g.r * s, h * 0.2))}')`;
    };

    measure();
    Object.assign(shape, { cx: g.cx, cy: g.cy });
    draw();
    ScrollTrigger.addEventListener("refreshInit", measure);

    /* ----- headline split (hidden until the image is full) ----- */
    const headWords = splitWords(headline).words;
    gsap.set(headline, { visibility: "visible" });

    const lastStart = T.first + 0.75 + (n - 2) * T.each;
    const total = lastStart + 0.75 + 0.35;

    // the window blends with the drawing only while the drawing is there
    let blended = true;
    const blend = () => {
      const on = tl.time() < T.cover;
      if (on !== blended) win.style.mixBlendMode = (blended = on) ? "" : "normal";
    };

    const tl = gsap.timeline({
      defaults: { ease: "none" },
      onUpdate: () => {
        draw();
        refreshNav();
        blend();
      },
      scrollTrigger: {
        trigger: root,
        start: "top top",
        end: () => "+=" + total * UNIT * window.innerHeight,
        pin: true,
        scrub: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        refreshPriority: 30,
      },
    });

    /* 1 — title lifts away and the illustrations stagger + fade down;
           only then does the window travel to the centre and grow */
    tl.to(introItems, { y: -60, autoAlpha: 0, stagger: 0.05, duration: 0.32, ease: "power2.in" }, 0)
      .to(illus, { y: (i) => H * (0.22 + i * 0.08), autoAlpha: 0, stagger: 0.1, duration: 0.3, ease: "power2.in" }, 0)
      .fromTo(shape,
        { cx: () => g.cx, cy: () => g.cy, s: 1 },
        { cx: () => W / 2, cy: () => H / 2, s: 1.15, duration: 0.5, ease: "power2.inOut" }, T.move)
      .fromTo(shape, { grow: 1 }, { grow: () => g.cover / 1.15, duration: 0.6, ease: "power2.in" }, T.move + 0.4)
      .fromTo(slideMedia[0], { scale: 1.3 }, { scale: 1, duration: T.cover, ease: "power1.out" }, 0)
      .fromTo(shade, { opacity: 0 }, { opacity: 1, duration: 0.3 }, T.cover - 0.15);

    /* 2 — headline over the full image */
    tl.fromTo(headWords, { yPercent: 110 }, { yPercent: 0, stagger: 0.02, duration: 0.3, ease: "power3.out" }, T.headIn)
      .to(headWords, { yPercent: -110, stagger: 0.015, duration: 0.3, ease: "power2.in" }, T.headOut);

    /* 3 — steps */
    gsap.set(stepText, { opacity: (i) => (i === 0 ? 1 : 0.5) });
    tl.fromTo(steps, { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.05, duration: 0.3, ease: "power2.out" }, T.stepsIn)
      .fromTo(copies[0] || {}, { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.3, ease: "power2.out" }, T.stepsIn + 0.05)
      .fromTo(lines[0] || {}, { scaleX: 0 }, { scaleX: 1, duration: 0.7 }, T.first);

    // slide s enters over slide s − 1 (clip wipe + parallax)
    const slideIn = (s, t0) =>
      tl.fromTo(slides[s], { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.75, ease: "power2.inOut" }, t0)
        .fromTo(slideMedia[s], { xPercent: 30 }, { xPercent: 0, duration: 0.75, ease: "power2.inOut" }, t0)
        .to(slideMedia[s - 1], { xPercent: -12, duration: 0.75, ease: "power2.inOut" }, t0);

    if (slides[1]) slideIn(1, T.plan); // step 1 "Plan" — its own image

    for (let i = 1; i < n; i++) {
      const t0 = T.first + 0.75 + (i - 1) * T.each;
      slideIn(i + 1, t0);
      if (copies[i]) {
        tl.to(copies[i - 1], { y: -24, autoAlpha: 0, duration: 0.25, ease: "power2.in" }, t0)
          .fromTo(copies[i], { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.3, ease: "power2.out" }, t0 + 0.35);
      }
      if (steps[i]) {
        tl.to(stepText[i - 1], { opacity: 0.5, duration: 0.2 }, t0 + 0.3)
          .to(stepText[i], { opacity: 1, duration: 0.2 }, t0 + 0.3)
          .fromTo(lines[i], { scaleX: 0 }, { scaleX: 1, duration: 0.8 }, t0 + 0.1);
      }
    }
    tl.to({}, { duration: 0.35 }, lastStart + 0.75); // hold on the last image before unpinning

    // nav: "plain" over the white hero, glass once the image fills the screen
    navResolver("stage", () => (tl.time() < T.cover - 0.05 ? "plain" : "dark"));

    /* ----- load-in (plays once, at the top of the page) ----- */
    function intro() {
      const title = $(".sx__title", root);
      const lede = $(".sx__lede", root);
      const pill = $(".sx__pill", root);
      const words = [...splitWords(title).words, ...splitWords(lede).words];
      return gsap
        .timeline({ defaults: { ease: "expo.out", duration: 1.4 } })
        .fromTo(win, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, ease: "power2.out" }, 0)
        .fromTo(shape, { k: 0.62 }, { k: 1, duration: 1.8, onUpdate: draw }, 0)
        .fromTo(slides[0], { scale: 1.25 }, { scale: 1, duration: 2, clearProps: "transform" }, 0)
        .from(words, { yPercent: 110, stagger: 0.025 }, 0.15)
        .from(pill, { clipPath: "inset(0 100% 0 0 round 999px)", duration: 1.2 }, 0.3)
        .from(illus.map((el) => el.firstElementChild), { y: 90, autoAlpha: 0, stagger: 0.14, duration: 1.8 }, 0.1);
    }

    return { intro, timeline: tl };
  }

  Smith.services = Smith.services || {};
  Smith.services.heroSteps = heroSteps;
})((window.Smith = window.Smith || {}));

/* ==========================================================================
   Services — 3D card carousel (pinned)

   Starts with the first card centred. On scroll the row slides left: each
   card swings in from the right on rotateY and settles flat in the centre,
   the outgoing card swings away on the other side. Unpins once the last
   card is centred.

   Optional button per card, set in the markup:
     <article class="svc-card cx__card" data-button="Sell inventory" data-button-href="#contact">
   ========================================================================== */
(function (Smith) {
  "use strict";

  const { $, $$, clamp01, revealLines } = Smith.core;

  const SWING = 32;    // max rotateY (deg) for cards off-centre
  const DEPTH = 160;   // how far off-centre cards sink back (px per slot)
  const HOLD = 0.12;   // extra scroll after the last card lands (fraction of the run)

  function addButtons(cards) {
    cards.forEach((card) => {
      const label = card.dataset.button;
      if (!label) return;
      const a = document.createElement("a");
      a.className = "svc-card__link";
      a.href = card.dataset.buttonHref || "#";
      a.innerHTML =
        '<span class="svc-card__link-txt"></span>' +
        '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>';
      a.firstChild.textContent = label;
      $(".svc-card__body", card).appendChild(a);
    });
  }

  function carousel() {
    const root = $("[data-cx]");
    if (!root) return;
    const track = $("[data-cx-track]", root);
    const cards = $$(".cx__card", track);
    if (!cards.length) return;

    addButtons(cards);
    revealLines($(".cx__title", root), { start: "top 80%" });
    // background illustration (optional) drifts slowly downward through the pinned run
    const wire = $(".cx__wire", root);
    if (wire) {
      gsap.fromTo(wire, { yPercent: -8 }, {
        yPercent: 12,
        ease: "none",
        scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: true },
      });
    }

    /* ----- geometry ----- */
    let lefts = [], cw = 0, slot = 1, W = 0;
    const measure = () => {
      W = window.innerWidth;
      lefts = cards.map((c) => c.offsetLeft);
      cw = cards[0].offsetWidth;
      slot = cards.length > 1 ? lefts[1] - lefts[0] : cw;
    };
    const run = () => (cards.length - 1) * slot;

    const setters = cards.map((c) => ({
      ry: gsap.quickSetter(c, "rotationY", "deg"),
      z: gsap.quickSetter(c, "z", "px"),
      o: gsap.quickSetter(c, "opacity"),
    }));
    gsap.set(cards, { transformPerspective: 1500 });

    const update = () => {
      const x = gsap.getProperty(track, "x");
      cards.forEach((card, i) => {
        const d = (x + lefts[i] + cw / 2 - W / 2) / slot; // slots from centre (+ right, − left)
        const ad = Math.abs(d);
        const st = setters[i];
        card.style.transformOrigin = d >= 0 ? "0% 50%" : "100% 50%"; // hinge on the edge facing centre
        st.ry(-Math.sign(d) * SWING * Math.min(ad, 1));
        st.z(-DEPTH * Math.min(ad, 2));
        st.o(d >= 0 ? clamp01(1 - (ad - 1.15) / 0.7) : clamp01(1 - (ad - 0.35) / 0.65));
        card.style.setProperty("--dots", clamp01(1 - ad * 5).toFixed(3));
      });
    };

    measure();
    update();
    ScrollTrigger.addEventListener("refreshInit", measure);

    gsap
      .timeline({
        onUpdate: update,
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: () => "+=" + (cards.length - 1) * window.innerHeight * 0.55 * (1 + HOLD),
          pin: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          refreshPriority: 20,
        },
      })
      .fromTo(track, { x: 0 }, { x: () => -run(), duration: 1, ease: "none" })
      .to({}, { duration: HOLD });
  }

  Smith.services = Smith.services || {};
  Smith.services.carousel = carousel;
})((window.Smith = window.Smith || {}));

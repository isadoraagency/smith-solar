/* ==========================================================================
   Product detail — boot
   product.html?id=<part number>  (data in js/products/data.js; without an id
   the page shows the AMPS-440N-108BB from the design)
   ========================================================================== */
(function (Smith) {
  "use strict";

  const C = Smith.core;
  const P = Smith.products;
  const { $, $$, splitWords, revealLines } = C;
  const nav = $("[data-nav]");
  const NAV_INTRO = ".nav__switch, .nav__links, .nav__cta, .nav__menu";

  const menu = C.menu(nav);
  C.anchors(() => menu.close());
  C.dropdowns();

  const id = new URLSearchParams(location.search).get("id");
  const { cat, row } = P.findProduct(id) || P.findProduct("AMPS-440N-108BB");
  const d = P.detail(cat, row);

  const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
  const stock = (lead, label) => `<span class="stock stock--${lead}"><i></i>${esc(label || P.LEAD[lead])}</span>`;
  const ARROW = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8h10M8.5 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /></svg>';
  const YES = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="m2.5 7.5 3 3 6-7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /></svg>';
  const NO = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="m3 3 8 8M11 3l-8 8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" /></svg>';
  const yesno = (v) => (v === undefined ? "—" : `<span class="yesno yesno--${v ? "yes" : "no"}">${v ? YES : NO}${v ? "Yes" : "No"}</span>`);

  /* ---------- fill ---------- */
  function fill() {
    document.title = `${row.part} | ${cat.name} | Smith Solar`;
    const catLink = $("[data-pd-cat]");
    catLink.textContent = cat.name;
    catLink.href = `product-category.html?c=${cat.slug}`;
    $("[data-pd-part]").textContent = row.part;
    $("[data-pd-brand]").textContent = row.manufacturer;
    $("[data-pd-title]").textContent = row.part;
    $("[data-pd-desc]").textContent = d.description;

    // spec card (fields we don't know are left out)
    const fields = [
      ["Component type", esc(d.type), true],
      [d.ratingLabel, esc(d.rating)],
      ["Inventory location", esc(d.locations.join(", ") || "—")],
      ["FEOC", esc(d.feoc)],
      ["Domestic content", esc(d.domestic)],
      ["Lead time", stock(d.lead, d.leadLabel)],
    ].filter(([, v]) => v);
    $("[data-pd-spec]").innerHTML = fields
      .map(([k, v, wide]) => `<div${wide ? ' class="pspec__wide"' : ""}><dt>${esc(k)}</dt><dd>${v}</dd></div>`)
      .join("");

    $("[data-pd-inventory]").innerHTML = d.inventory
      .map((i) => `<tr><td>${esc(i.place)}</td><td>${stock(i.lead, i.leadLabel)}</td><td>${yesno(i.feoc)}</td><td>${yesno(i.domestic)}</td></tr>`)
      .join("");

    // rows run down two columns side by side (first half left, rest right)
    const card = (title, rows) =>
      `<div class="pds__card"><h3>${esc(title)}</h3><dl style="--rows:${Math.ceil(rows.length / 2)}">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl></div>`;
    $("[data-pd-specs]").innerHTML =
      (d.general.length ? card("General", d.general) : "") + card("Technical Specifications", d.technical);

    $("[data-pd-related]").innerHTML = d.related
      .map((r) => {
        const second = r.cable ? ["Cable length", `${r.cable} mm`] : [(cat.columns.find((c) => c.key === "spec") || {}).label, r.spec || "—"];
        const url = P.url(r);
        return `<li data-rcard><article class="rcard">
          <span class="pill pill--blue pill--sm rcard__brand">${esc(r.manufacturer)}</span>
          <h3 class="rcard__title"><a href="${url}">${esc(r.part)}</a></h3>
          <dl class="rcard__specs">
            <div><dt>${esc(d.ratingLabel)}</dt><dd>${esc(P.ratingOf(cat, r.rating))}</dd></div>
            <div><dt>${esc(second[0])}</dt><dd>${esc(second[1])}</dd></div>
          </dl>
          <div class="rcard__foot">${stock(r.lead, r.leadLabel)}<a class="rcard__link" href="${url}" tabindex="-1">View Product${ARROW}</a></div>
        </article></li>`;
      })
      .join("");
    if (!d.related.length) $("[data-pdr]").hidden = true;
  }

  fill();

  // the datasheet link is a placeholder: no "#" jump to the top
  $$("[data-placeholder]").forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
    }));

  if (C.REDUCED) {
    document.documentElement.classList.add("is-static");
    nav.classList.add("is-light");
    return;
  }

  /* ---------- hero ---------- */
  function hero() {
    const root = $("[data-pdh]");
    const art = $("[data-pdh-art]", root);
    const spec = $("[data-pd-spec]", root);

    gsap.to(art, {
      yPercent: 14,
      ease: "none",
      scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true },
    });

    // the spec card leans a little towards the cursor
    if (C.FINE_POINTER) {
      gsap.set(spec, { transformPerspective: 1000 });
      const rx = gsap.quickTo(spec, "rotationX", { duration: 1.2, ease: "power3.out" });
      const ry = gsap.quickTo(spec, "rotationY", { duration: 1.2, ease: "power3.out" });
      root.addEventListener("pointermove", (e) => {
        const r = spec.getBoundingClientRect();
        rx(((e.clientY - (r.top + r.height / 2)) / window.innerHeight) * -8);
        ry(((e.clientX - (r.left + r.width / 2)) / window.innerWidth) * 10);
      });
      root.addEventListener("pointerleave", () => {
        rx(0);
        ry(0);
      });
    }

    return () => {
      const words = splitWords($("[data-pd-title]", root)).words;
      return gsap
        .timeline({ defaults: { ease: "expo.out", duration: 1.4 } })
        .fromTo(art, { autoAlpha: 0, x: 80 }, { autoAlpha: 1, x: 0, duration: 2.2 }, 0)
        .fromTo($$("[data-pdh-reveal]", root), { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.08 }, 0.15)
        .from(words, { yPercent: 110, stagger: 0.04 }, 0.25)
        .fromTo(spec, { y: 60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.6 }, 0.3)
        .from(spec.children, { y: 16, autoAlpha: 0, stagger: 0.06, duration: 1 }, 0.6);
    };
  }

  /* ---------- sections ---------- */
  function sections() {
    // titles: masked line reveal
    $$(".pdi [data-split-lines], .pdr [data-split-lines]").forEach((el) => revealLines(el, { start: "top 86%" }));

    // inventory rows settle in
    const rows = $$("[data-pd-inventory] tr");
    gsap.from(rows, {
      y: 16, autoAlpha: 0, stagger: 0.06, duration: 0.9, ease: "power3.out",
      scrollTrigger: { trigger: ".pdi-table", start: "top 85%", toggleActions: "play none none reverse" },
    });

    // specification cards rise, their rows follow (each card as it comes in;
    // long lists keep the same overall pace)
    $$(".pds__card").forEach((card) => {
      const st = { trigger: card, start: "top 85%", toggleActions: "play none none reverse" };
      const rows = $$("dl div", card);
      gsap.from(card, { y: 50, autoAlpha: 0, duration: 1.2, scrollTrigger: st });
      gsap.from(rows, { autoAlpha: 0, x: -10, stagger: Math.min(0.04, 0.6 / rows.length), duration: 0.8, delay: 0.25, scrollTrigger: st });
    });

    // related: the drawing drifts, the cards come up one by one
    const rel = $("[data-pdr]");
    if (rel && !rel.hidden) {
      gsap.fromTo($("[data-pdr-wire]", rel), { yPercent: -10 }, {
        yPercent: 10,
        ease: "none",
        scrollTrigger: { trigger: rel, start: "top bottom", end: "bottom top", scrub: true },
      });
      gsap.from($$("[data-rcard]", rel), {
        y: 70, autoAlpha: 0, stagger: 0.1, duration: 1.2,
        scrollTrigger: { trigger: rel, start: "top 70%", toggleActions: "play none none reverse" },
      });
    }

    Smith.sections.categoryGrid($("[data-pcats]"));
  }

  /* ---------- boot ---------- */
  C.setup();
  const intro = hero();
  const PRELOAD = `${NAV_INTRO}, [data-pdh-reveal], [data-pd-title], [data-pd-spec], [data-pdh-art]`;
  gsap.set(PRELOAD, { autoAlpha: 0 });

  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    gsap.set(PRELOAD, { clearProps: "opacity,visibility" });
    sections();
    Smith.sections.footer($("[data-footer]"));
    C.navZones(nav);

    intro();
    gsap.from(NAV_INTRO, {
      y: -24, autoAlpha: 0, stagger: 0.07, duration: 1.2, delay: 0.2,
      clearProps: "transform,opacity,visibility",
    });
    ScrollTrigger.refresh();
  });
})((window.Smith = window.Smith || {}));

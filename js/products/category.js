/* ==========================================================================
   Product category — boot
   product-category.html?c=<slug>[&q=<search>]  (data in js/products/data.js)

   Filters: the top bar holds the search, a few quick dropdowns (each pick
   becomes a chip) and "More filters", which opens a modal with the same
   search and dropdowns plus one collapsible group per filter in the
   category's `filters.side` list, so it grows with the catalogue. Changes
   apply as they're made; the modal's button shows the result count.
   Several values in one filter are OR'd, different filters are AND'd. The
   top bar sticks under the nav while the inventory scrolls.
   Results sort, then show 8 at a time.
   A category with no listed products shows the "we can source it" state.
   ========================================================================== */
(function (Smith) {
  "use strict";

  const C = Smith.core;
  const P = Smith.products;
  const { $, $$, splitWords, isDesktop } = C;
  const nav = $("[data-nav]");
  const PAGE = 8;
  const NAV_INTRO = ".nav__switch, .nav__links, .nav__cta, .nav__menu";

  const menu = C.menu(nav);
  C.anchors(() => menu.close());
  C.dropdowns();

  /* ---------- which category ---------- */
  const params = new URLSearchParams(location.search);
  const query = (params.get("q") || "").trim();
  const textOf = (row) => `${row.part} ${row.manufacturer} ${row.spec}`.toLowerCase();
  const hits = (row, q) => q.toLowerCase().split(/\s+/).every((t) => textOf(row).includes(t));
  // no ?c= but a search from the overview → the first category that has a match
  const cat =
    P.find(params.get("c")) ||
    (query && P.categories.find((c) => c.rows.some((r) => hits(r, query)))) ||
    P.categories[0];

  const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
  const ratingOf = (v) => (cat.unit ? `${v} ${cat.unit}` : String(v));
  const ICON_X = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="m3 3 6 6M9 3 3 9" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" /></svg>';
  const ICON_SEARCH = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" stroke-width="1.5" /><path d="m12.7 12.7 4.3 4.3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" /></svg>';
  const ICON_DL = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5v8M4.5 7.5 8 11l3.5-3.5M3 13.5h10" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" /></svg>';
  const ICON_CHEV = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" /></svg>';
  const ICON_TICK = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="m3 7.4 2.6 2.6L11 4.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /></svg>';

  /* ---------- elements ---------- */
  const inv = $("[data-inv]");
  const form = $("[data-filters]");
  const modal = $("[data-modal]");
  const dialog = $("[data-modal-dialog]");
  const moreBtn = $("[data-modal-open]");
  const showLabel = $("[data-show-label]");
  // the search, dropdowns and chips appear in the top bar and again in the modal
  const qInputs = $$("[data-q]");
  const selectsBoxes = $$("[data-selects]");
  const chipsBoxes = $$("[data-chips]");
  const chipLists = $$("[data-chip-list]");
  const groupsBox = $("[data-groups]");
  const main = $("[data-inv-main]");
  const sortSel = $("[data-sort]");
  const tbody = $("[data-rows]");
  const countEl = $("[data-count]");
  const loadBtn = $("[data-load-more]");

  const state = { q: query, filters: {}, ranges: {}, sort: "relevance", shown: PAGE };
  const barFilters = cat.filters.bar || [];
  const sideFilters = cat.filters.side || [];
  const allFilters = [...barFilters, ...sideFilters];
  const filterOf = (key) => allFilters.find((f) => f.key === key) || { key, label: key };
  const labelOf = (key) => filterOf(key).label;

  const empty = !cat.rows.length;

  /* ---------- values ---------- */
  // what a value reads as in a dropdown / checkbox
  function display(key, v) {
    if (key === "lead") return P.LEAD[v] || v;
    if (key === "rating") return ratingOf(v);
    const f = filterOf(key);
    return f.unit ? `${v} ${f.unit}` : String(v);
  }
  // what it reads as on a chip ("Wattage: 590", as in the design)
  const chipValue = (key, v) => (key === "rating" ? String(v) : display(key, v));

  // values found in this category's rows (a fixed `options` list keeps its order)
  function optionsFor(f) {
    const vals = new Set();
    cat.rows.forEach((r) => [].concat(r[f.key]).forEach((v) => v !== undefined && v !== "" && vals.add(v)));
    if (f.options) return f.options.filter((v) => vals.has(v));
    const list = [...vals];
    if (f.key === "lead") return ["in", "eta", "out"].filter((v) => vals.has(v));
    if (f.key === "rating") return list.sort((a, b) => b - a);
    return list.sort((a, b) => (typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b))));
  }

  // range filters read the first number in a value ("1722 × 1134 × 30 mm" → 1722)
  const numOf = (v) => parseFloat(String(v).replace(/,/g, ""));
  const bounds = {}; // key → [min, max] found in this category's rows
  const rangeActive = (key) => {
    const r = state.ranges[key];
    return !!r && (r[0] > bounds[key][0] || r[1] < bounds[key][1]);
  };

  /* ---------- fill the page for this category ---------- */
  function fillHero() {
    document.title = `${cat.name} | Smith Solar Products`;
    $("[data-cat-name]").textContent = cat.name;
    $("[data-cat-title]").textContent = cat.name;
    $("[data-cat-desc]").textContent = cat.description;
    const img = $("[data-chero-img]");
    if (img.getAttribute("src") !== cat.hero) img.src = cat.hero;
  }

  function fill() {
    $("[data-inv-label]").textContent = cat.inventory;
    qInputs.forEach((i) => {
      i.placeholder = `Search within ${cat.name}`;
      i.value = state.q;
    });
    $("[data-thead]").innerHTML = cat.columns.map((c) => `<th scope="col">${esc(c.label)}</th>`).join("");

    const rating = labelOf("rating");
    $('[data-sort] option[value="power-desc"]').textContent = `${rating} (high–low)`;
    $('[data-sort] option[value="power-asc"]').textContent = `${rating} (low–high)`;

    selectsBoxes.forEach((b) => (b.innerHTML = barFilters.map(selectHTML).join("")));
    // first group full width, the rest in two columns (left, right, left …)
    const groups = sideFilters.map(groupHTML).filter(Boolean);
    const cols = [[], []];
    groups.slice(1).forEach((g, i) => cols[i % 2].push(g));
    groupsBox.innerHTML = (groups[0] || "") +
      (groups.length > 1 ? `<div class="inv-groups__cols">${cols.map((c) => `<div class="inv-groups__col">${c.join("")}</div>`).join("")}</div>` : "");
    moreBtn.hidden = !groups.length;
  }

  function selectHTML(f) {
    const opts = optionsFor(f);
    return `<span class="inv-select"><select data-filter="${f.key}" aria-label="Filter by ${esc(f.label)}"${opts.length ? "" : " disabled"}>
      <option value="">${esc(f.label)}</option>${opts.map((v) => `<option value="${esc(v)}">${esc(display(f.key, v))}</option>`).join("")}
    </select></span>`;
  }

  // one modal group (an accordion); a filter with no values in this category is left out.
  // `search` groups get a type-ahead instead of a checkbox list (picks become chips).
  function groupHTML(f) {
    const opts = optionsFor(f);
    if (!opts.length) return "";
    const id = `inv-g-${f.key}`;
    const open = !!f.open;
    const body = f.range
      ? rangeHTML(f, opts)
      : f.search
      ? `<div class="inv-find" data-find="${f.key}">
          <label class="inv-search">
            ${ICON_SEARCH}
            <span class="sr-only">Find a ${esc(f.label.toLowerCase())}</span>
            <input type="search" placeholder="Start typing a ${esc(f.label.toLowerCase())}" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="${id}-list" data-find-q />
          </label>
          <ul class="inv-find__list" id="${id}-list" role="listbox" data-find-list hidden></ul>
        </div>`
      : `<ul class="inv-group__list">${opts
          .map((v) => `<li><label class="inv-check">
              <input type="checkbox" value="${esc(v)}" data-check="${f.key}" />
              <span class="inv-check__box" aria-hidden="true">${ICON_TICK}</span>
              <span class="inv-check__label">${esc(display(f.key, v))}</span>
            </label></li>`)
          .join("")}</ul>`;
    return `<div class="inv-group${open ? " is-open" : ""}" data-group="${f.key}">
      <h3 class="inv-group__h">
        <button type="button" class="inv-group__head" aria-expanded="${open}" aria-controls="${id}" data-group-head>
          <span class="inv-group__label">${esc(f.label)}</span>
          ${ICON_CHEV}
        </button>
      </h3>
      <div class="inv-group__body" id="${id}"${open ? "" : " hidden"}>${body}</div>
    </div>`;
  }

  // min/max slider: two range thumbs on one track, plus number fields
  function rangeHTML(f, opts) {
    const nums = opts.map(numOf).filter(Number.isFinite);
    const lo = Math.min(...nums), hi = Math.max(...nums);
    bounds[f.key] = [lo, hi];
    const { label = "value", unit = "" } = f.range;
    // one length in the category: nothing to slide between, so say so instead
    if (lo === hi) {
      return `<div class="inv-range" data-range="${f.key}">
        <p class="inv-range__note">Every listed product is ${lo}${unit ? ` ${esc(unit)}` : ""} in ${esc(label)}.</p>
      </div>`;
    }
    const off = "";
    const field = (end, v) => `<label class="inv-range__field">
        <span class="inv-range__name">${end === "lo" ? "Min." : "Max."} ${esc(label)}</span>
        <input type="number" inputmode="numeric" min="${lo}" max="${hi}" value="${v}" data-range-num="${end}"${off} />
        ${unit ? `<span class="inv-range__unit">${esc(unit)}</span>` : ""}
      </label>`;
    return `<div class="inv-range" data-range="${f.key}" style="--lo:0%;--hi:100%">
        <div class="inv-range__track">
          <input type="range" min="${lo}" max="${hi}" step="1" value="${lo}" aria-label="Minimum ${esc(label)}" data-range-thumb="lo"${off} />
          <input type="range" min="${lo}" max="${hi}" step="1" value="${hi}" aria-label="Maximum ${esc(label)}" data-range-thumb="hi"${off} />
        </div>
        <div class="inv-range__fields">${field("lo", lo)}${field("hi", hi)}</div>
      </div>`;
  }

  // the slider shows the state's range (or the full span when there is none)
  function syncRange(box) {
    const key = box.dataset.range;
    const [min, max] = bounds[key];
    const [lo, hi] = state.ranges[key] || [min, max];
    if (min === max) return; // single value: no slider to sync
    const pct = (v) => (max === min ? 0 : ((v - min) / (max - min)) * 100);
    box.style.setProperty("--lo", `${pct(lo)}%`);
    box.style.setProperty("--hi", `${max === min ? 100 : pct(hi)}%`);
    $('[data-range-thumb="lo"]', box).value = lo;
    $('[data-range-thumb="hi"]', box).value = hi;
    $$("[data-range-num]", box).forEach((n) => n !== document.activeElement && (n.value = n.dataset.rangeNum === "lo" ? lo : hi));
  }

  // type-ahead matches: values containing the text, not already picked
  function findHTML(key, text) {
    const t = text.trim().toLowerCase();
    if (!t) return "";
    const picked = state.filters[key];
    return optionsFor(filterOf(key))
      .filter((v) => String(v).toLowerCase().includes(t) && !(picked && picked.has(String(v))))
      .map((v) => `<li><button type="button" role="option" value="${esc(v)}" data-find-pick="${key}">${esc(display(key, v))}</button></li>`)
      .join("");
  }

  // nothing listed: swap the inventory for the sourcing card + CTA
  function fillEmpty() {
    $("[data-chero]").classList.add("chero--empty");
    inv.hidden = true;
    $("[data-empty]").hidden = false;
    $("[data-empty-name]").textContent = cat.phrase || cat.name;
    $("[data-empty-links]").innerHTML = P.categories
      .filter((c) => c !== cat)
      .map((c) => `<li><a href="product-category.html?c=${c.slug}">${esc(c.name)}</a></li>`)
      .join("");
  }

  /* ---------- filter + sort ---------- */
  function matches(row) {
    for (const [key, set] of Object.entries(state.filters)) {
      if (!set.size) continue;
      const vals = [].concat(row[key]).map(String);
      if (!vals.some((v) => set.has(v))) return false;
    }
    for (const [key, [lo, hi]] of Object.entries(state.ranges)) {
      if (!rangeActive(key)) continue;
      const v = numOf(row[key]);
      if (!(v >= lo && v <= hi)) return false;
    }
    return !state.q || hits(row, state.q);
  }
  const AVAIL = { in: 0, eta: 1, out: 2 };
  function sorted(list) {
    const l = [...list];
    const q = state.q.toLowerCase();
    switch (state.sort) {
      case "part": return l.sort((a, b) => a.part.localeCompare(b.part));
      case "power-desc": return l.sort((a, b) => b.rating - a.rating);
      case "power-asc": return l.sort((a, b) => a.rating - b.rating);
      case "availability": return l.sort((a, b) => AVAIL[a.lead] - AVAIL[b.lead]);
      default: // relevance: part numbers that start with the search come first
        return q ? l.sort((a, b) => b.part.toLowerCase().startsWith(q) - a.part.toLowerCase().startsWith(q)) : l;
    }
  }

  /* ---------- render ---------- */
  function cell(col, row) {
    switch (col.type) {
      case "part":
        return `<th scope="row"><a href="${P.url(row)}" class="inv-part">${esc(row.part)}</a><span class="inv-maker">${esc(row.manufacturer)}</span></th>`;
      case "rating": return `<td class="inv-num">${esc(ratingOf(row.rating))}</td>`;
      case "lead": return `<td><span class="stock stock--${row.lead}"><i></i>${esc(row.leadLabel || P.LEAD[row.lead])}</span></td>`;
      case "location": return `<td>${row.location && row.location.length ? esc(row.location.join("/")) : "—"}</td>`;
      case "sheet": return `<td><a href="#" class="inv-dl">${ICON_DL}<span>Download</span></a></td>`;
      default: return `<td>${esc(row[col.key])}</td>`;
    }
  }
  const rowHTML = (row) => `<tr>${cat.columns.map((c) => cell(c, row)).join("")}</tr>`;
  function emptyHTML() {
    const span = cat.columns.length;
    return `<tr class="inv-empty"><td colspan="${span}"><p><strong>No products match these filters.</strong>
      Try removing a filter, or ask a specialist to source it.</p>
      <button type="button" class="btn btn--outline-dark" data-clear><span class="btn__label" data-label="Clear all filters">Clear all filters</span></button></td></tr>`;
  }

  let animate = false;
  function render(fromIndex = 0) {
    const list = sorted(cat.rows.filter(matches));
    const visible = list.slice(0, state.shown);
    tbody.innerHTML = visible.length ? visible.map(rowHTML).join("") : emptyHTML();
    const n = list.length;
    countEl.textContent = n > visible.length
      ? `${visible.length} of ${n} products shown`
      : `${n} product${n === 1 ? "" : "s"} shown`;
    showLabel.textContent = `Show ${n} result${n === 1 ? "" : "s"}`;
    loadBtn.hidden = n <= state.shown;
    if (animate) {
      gsap.from($$("tr", tbody).slice(fromIndex), {
        y: 14, autoAlpha: 0, duration: 0.55, stagger: 0.035, ease: "power3.out", clearProps: "transform,opacity,visibility",
      });
      refreshSoon();
    }
  }

  function renderChips() {
    const chips = [];
    if (state.q) chips.push(["q", state.q, `Search: ${state.q}`]);
    Object.entries(state.filters).forEach(([key, set]) =>
      set.forEach((v) => chips.push([key, v, `${labelOf(key)}: ${chipValue(key, v)}`])));
    Object.entries(state.ranges).forEach(([key, [lo, hi]]) => {
      if (!rangeActive(key)) return;
      const { label = labelOf(key), unit = "" } = filterOf(key).range;
      const name = label.charAt(0).toUpperCase() + label.slice(1);
      chips.push([key, "range", `${name}: ${lo}–${hi}${unit ? ` ${unit}` : ""}`]);
    });
    const html = chips
      .map(([k, v, t]) => `<li><button type="button" class="inv-chip" data-chip="${esc(k)}" data-value="${esc(v)}" aria-label="Remove ${esc(t)}"><span>${esc(t)}</span>${ICON_X}</button></li>`)
      .join("");
    chipLists.forEach((l) => (l.innerHTML = html));
    chipsBoxes.forEach((b) => (b.hidden = !chips.length));
  }

  // modal ticks and search boxes follow the state (chips and "Clear all" change it too)
  function syncChecks() {
    $$("[data-check]", groupsBox).forEach((box) => {
      const set = state.filters[box.dataset.check];
      box.checked = !!set && set.has(box.value);
    });
    qInputs.forEach((i) => i !== document.activeElement && (i.value = state.q));
    $$("[data-range]", groupsBox).forEach(syncRange);
  }

  // filters changed while reading further down: bring the results up under the bar
  function toResults() {
    if (!animate || !C.lenis || !isDesktop()) return;
    const bar = form.getBoundingClientRect();
    if (main.getBoundingClientRect().top < bar.bottom - 1) {
      C.lenis.scrollTo(main, { offset: -(bar.bottom + 20), duration: 1, easing: (t) => 1 - Math.pow(1 - t, 3) });
    }
  }

  const update = () => {
    state.shown = PAGE;
    renderChips();
    syncChecks();
    render();
    toResults();
  };

  // page height changes (rows, groups): let the nav zones and footer re-measure
  let refreshTimer = 0;
  function refreshSoon() {
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => window.ScrollTrigger && ScrollTrigger.refresh(), 450);
  }

  /* ---------- events ---------- */
  form.addEventListener("submit", (e) => e.preventDefault());

  // product sheets are placeholders (href="#") for now: keep them from
  // triggering the smooth "#" → top-of-page scroll
  tbody.addEventListener("click", (e) => {
    if (e.target.closest('a[href="#"]')) {
      e.preventDefault();
      e.stopPropagation();
    }
  });

  const pick = (key, value) => {
    (state.filters[key] = state.filters[key] || new Set()).add(String(value));
    update();
  };

  // dropdowns (top bar and modal): the select resets, the choice lives on as a chip
  [form, modal].forEach((box) => box.addEventListener("change", (e) => {
    const sel = e.target.closest("[data-filter]");
    if (!sel || !sel.value) return;
    const key = sel.dataset.filter;
    const v = sel.value;
    sel.value = "";
    pick(key, v);
  }));

  // modal checkboxes
  groupsBox.addEventListener("change", (e) => {
    const box = e.target.closest("[data-check]");
    if (!box) return;
    const key = box.dataset.check;
    const set = (state.filters[key] = state.filters[key] || new Set());
    box.checked ? set.add(box.value) : set.delete(box.value);
    update();
  });

  // range sliders: thumbs can't cross; the number fields follow (and set) them
  function setRange(box, end, value) {
    const key = box.dataset.range;
    const [min, max] = bounds[key];
    const cur = state.ranges[key] || [min, max];
    let v = Math.round(Number(value));
    if (!Number.isFinite(v)) v = end === "lo" ? cur[0] : cur[1];
    v = Math.min(max, Math.max(min, v));
    const next = end === "lo" ? [Math.min(v, cur[1]), cur[1]] : [cur[0], Math.max(v, cur[0])];
    state.ranges[key] = next; // the full span counts as no filter (rangeActive)
    update();
  }
  groupsBox.addEventListener("input", (e) => {
    const thumb = e.target.closest("[data-range-thumb]");
    if (thumb) setRange(thumb.closest("[data-range]"), thumb.dataset.rangeThumb, thumb.value);
  });
  groupsBox.addEventListener("change", (e) => {
    const num = e.target.closest("[data-range-num]");
    if (num) {
      setRange(num.closest("[data-range]"), num.dataset.rangeNum, num.value);
      syncRange(num.closest("[data-range]"));
    }
  });

  // type-ahead groups: matches list under the field; a pick becomes a chip
  function showFinds(find) {
    const input = $("[data-find-q]", find);
    const list = $("[data-find-list]", find);
    list.innerHTML = findHTML(find.dataset.find, input.value);
    list.hidden = !list.children.length;
    input.setAttribute("aria-expanded", String(!list.hidden));
  }
  groupsBox.addEventListener("input", (e) => {
    const find = e.target.closest("[data-find]");
    if (find && e.target.matches("[data-find-q]")) showFinds(find);
  });
  groupsBox.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || !e.target.matches("[data-find-q]")) return;
    e.preventDefault();
    const first = $("[data-find-pick]", e.target.closest("[data-find]"));
    first && first.click();
  });

  // fold / unfold a panel (height eases; reduced motion just toggles)
  function fold(panel, open, done) {
    if (C.REDUCED) {
      panel.hidden = !open;
      done && done();
      return;
    }
    gsap.killTweensOf(panel);
    if (open) {
      panel.hidden = false;
      gsap.fromTo(panel, { height: 0, autoAlpha: 0 }, {
        height: "auto", autoAlpha: 1, duration: 0.55, ease: "expo.out",
        clearProps: "height,opacity,visibility", onComplete: done,
      });
    } else {
      gsap.to(panel, {
        height: 0, autoAlpha: 0, duration: 0.35, ease: "power2.in",
        onComplete: () => {
          panel.hidden = true;
          gsap.set(panel, { clearProps: "height,opacity,visibility" });
          done && done();
        },
      });
    }
  }

  groupsBox.addEventListener("click", (e) => {
    const found = e.target.closest("[data-find-pick]");
    if (found) {
      const find = found.closest("[data-find]");
      $("[data-find-q]", find).value = "";
      pick(found.dataset.findPick, found.value);
      showFinds(find);
      $("[data-find-q]", find).focus();
      return;
    }
    const head = e.target.closest("[data-group-head]");
    if (head) {
      const group = head.closest("[data-group]");
      const open = head.getAttribute("aria-expanded") !== "true";
      head.setAttribute("aria-expanded", String(open));
      group.classList.toggle("is-open", open);
      fold($(".inv-group__body", group), open);
    }
  });

  /* ---------- filters modal ---------- */
  let opener = null;
  const focusables = () => $$('button:not([hidden]), input, select:not([disabled]), [href]', dialog).filter((el) => el.offsetParent);
  function openModal() {
    opener = document.activeElement;
    modal.hidden = false;
    document.documentElement.classList.add("is-modal");
    C.lenis && C.lenis.stop();
    if (!C.REDUCED) {
      gsap.fromTo(modal, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, ease: "power2.out" });
      gsap.fromTo(dialog, { y: 28, scale: 0.98 }, { y: 0, scale: 1, duration: 0.6, ease: "expo.out", clearProps: "transform" });
    }
    const first = $("[data-q]", dialog);
    first && first.focus({ preventScroll: true });
  }
  function closeModal() {
    if (modal.hidden) return;
    const done = () => {
      modal.hidden = true;
      document.documentElement.classList.remove("is-modal");
      C.lenis && C.lenis.start();
      opener && opener.focus({ preventScroll: true });
    };
    if (C.REDUCED) return done();
    gsap.to(modal, { autoAlpha: 0, duration: 0.25, ease: "power2.in", onComplete: () => {
      gsap.set(modal, { clearProps: "opacity,visibility" });
      done();
    } });
  }
  moreBtn.addEventListener("click", openModal);
  modal.addEventListener("click", (e) => e.target.closest("[data-modal-close]") && closeModal());
  // on the document: a removed chip drops focus to the page, and Esc should still close
  document.addEventListener("keydown", (e) => {
    if (modal.hidden) return;
    if (e.key === "Escape") return closeModal();
    if (e.key !== "Tab") return;
    // keep Tab inside the dialog
    const els = focusables();
    const first = els[0], last = els[els.length - 1];
    const inside = dialog.contains(document.activeElement);
    if (!inside || (e.shiftKey && document.activeElement === first)) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  let timer = 0;
  qInputs.forEach((input) => input.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      state.q = input.value.trim();
      update();
    }, 180);
  }));

  const clearAll = () => {
    state.filters = {};
    state.ranges = {};
    state.q = "";
    qInputs.forEach((i) => (i.value = ""));
    update();
  };
  document.addEventListener("click", (e) => {
    const chip = e.target.closest("[data-chip]");
    if (chip) {
      const { chip: key, value } = chip.dataset;
      if (key === "q") {
        state.q = "";
        qInputs.forEach((i) => (i.value = ""));
      } else if (value === "range") state.ranges[key] = [...bounds[key]];
      else state.filters[key] && state.filters[key].delete(value);
      update();
      return;
    }
    if (e.target.closest("[data-clear]")) clearAll();
  });

  sortSel.addEventListener("change", () => {
    state.sort = sortSel.value;
    render();
  });

  loadBtn.addEventListener("click", () => {
    const from = state.shown;
    state.shown += PAGE;
    render(from);
  });

  /* ---------- sticky filter bar ----------
     CSS keeps it under the nav (--inv-stick); it lifts a little once stuck. */
  function stickyBar() {
    const place = () => inv.style.setProperty("--inv-stick", `${Math.round(nav.offsetTop + nav.offsetHeight + 12)}px`);
    place();
    window.addEventListener("resize", place);
    let ticking = false;
    let leaving = false;
    const check = () => {
      ticking = false;
      const css = getComputedStyle(form);
      const top = parseFloat(css.top) || 0;
      const y = form.getBoundingClientRect().top;
      const stuck = css.position === "sticky" && y <= top + 0.5 && window.scrollY > 0;
      form.classList.toggle("is-stuck", stuck);
      // the inventory has ended and pushes the bar up: let it fade as it goes under the nav
      const away = stuck && y < top - 2;
      if (away !== leaving && animate && !C.REDUCED) {
        leaving = away;
        gsap.to(form, { autoAlpha: away ? 0 : 1, duration: away ? 0.3 : 0.45, ease: "power2.out", overwrite: "auto" });
      }
    };
    window.addEventListener("scroll", () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(check);
      }
    }, { passive: true });
    check();
  }

  /* ---------- hero: photo zoomed around its subject; the frame sits beside the heading (CSS) ---------- */
  function hero() {
    const root = $("[data-chero]");
    const media = $(".chero__media", root);
    const img = $("[data-chero-img]", root);
    const frame = $("[data-chero-frame]", root);
    const [fx, fy] = cat.focus || [0.5, 0.5];

    // cover the hero, zoomed around the subject
    const place = () => {
      const W = root.offsetWidth, H = root.offsetHeight;
      const nw = img.naturalWidth, nh = img.naturalHeight;
      if (!nw || !nh) return;
      const s = Math.max(W / nw, H / nh) * (isDesktop() ? cat.zoom || 1 : 1);
      const w = nw * s, h = nh * s;
      const x = Math.min(0, Math.max(W - w, W * 0.775 - fx * w));
      const y = Math.min(0, Math.max(H - h, H * (empty ? 0.45 : 0.505) - fy * h));
      Object.assign(img.style, { width: `${w}px`, height: `${h}px`, left: `${x}px`, top: `${y}px`, transformOrigin: `${fx * 100}% ${fy * 100}%` });
    };
    const ready = img.complete && img.naturalWidth ? Promise.resolve() : new Promise((r) => img.addEventListener("load", r, { once: true }));
    ready.then(place);
    window.addEventListener("resize", place);

    if (C.REDUCED) return null;

    // photo and frame drift together as the inventory scrolls up over them
    gsap.to([media, frame], {
      y: () => root.offsetHeight * 0.14,
      ease: "none",
      scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true, invalidateOnRefresh: true },
    });

    const title = $("[data-cat-title]", root);
    const reveal = $$("[data-chero-reveal]", root);
    return () => {
      const words = splitWords(title).words;
      const tl = gsap
        .timeline({ defaults: { ease: "expo.out", duration: 1.4 } })
        .fromTo(img, { scale: 1.12 }, { scale: 1, duration: 2.6 }, 0)
        .from(words, { yPercent: 110, stagger: 0.05 }, 0.15)
        .fromTo(reveal, { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.1 }, 0.3)
        // the frame (outline + corner dots) grows gently into place
        .fromTo(frame, { scale: 0.82, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 2 }, 0.4);
      if (empty) {
        return tl
          .fromTo(emptyCard, { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.3 }, 0.45)
          .add(emptyIntro(), 0.75);
      }
      return tl
        .fromTo(form, { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.3, clearProps: "transform,opacity,visibility" }, 0.45)
        .fromTo($(".inv-head", main), { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.2, clearProps: "transform" }, 0.6);
    };
  }

  /* ---------- empty state motion ---------- */
  const emptyCard = $("[data-empty-card]");
  function emptyIntro() {
    return gsap
      .timeline({ defaults: { ease: "expo.out", duration: 1.2 } })
      .from($$(".cempty__text > *, .cempty__label", emptyCard), { y: 22, autoAlpha: 0, stagger: 0.07 }, 0)
      .from($$(".cempty__links li", emptyCard), { y: 14, autoAlpha: 0, stagger: 0.05, duration: 0.9 }, 0.3)
      .from($("[data-empty-icon]"), { scale: 0.6, rotation: -25, autoAlpha: 0, duration: 1.6 }, 0.1);
  }

  /* ---------- boot ---------- */
  fillHero();
  if (empty) {
    fillEmpty();
  } else {
    fill();
    renderChips();
    syncChecks();
    render();
    stickyBar();
  }
  const intro = hero();

  if (C.REDUCED) {
    document.documentElement.classList.add("is-static");
    return;
  }

  C.setup();
  const PRELOAD = `${NAV_INTRO}, [data-cat-title], [data-chero-reveal], [data-filters], .inv-head, [data-empty-card], [data-chero-frame]`;
  gsap.set(PRELOAD, { autoAlpha: 0 });

  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    gsap.set(PRELOAD, { clearProps: "opacity,visibility" });
    if (empty) {
      gsap.from(".cempty__dots i", {
        scale: 0, stagger: 0.1, duration: 0.8, ease: "back.out(3)",
        scrollTrigger: { trigger: ".cempty__dots", start: "top 90%", toggleActions: "play none none reverse" },
      });
      Smith.sections.cta($("[data-empty] [data-pcta]"));
    }
    Smith.sections.footer($("[data-footer]"));
    C.navZones(nav);

    intro && intro();
    gsap.from(NAV_INTRO, {
      y: -24, autoAlpha: 0, stagger: 0.07, duration: 1.2, delay: 0.2,
      clearProps: "transform,opacity,visibility",
    });
    // table rows settle in beside the filters
    if (!empty) {
      gsap.from($$("tr", tbody), { y: 14, autoAlpha: 0, duration: 0.7, stagger: 0.04, delay: 0.75, ease: "power3.out", clearProps: "transform,opacity,visibility" });
    }
    animate = true;
    ScrollTrigger.refresh();
  });
})((window.Smith = window.Smith || {}));

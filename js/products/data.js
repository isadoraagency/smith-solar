/* ==========================================================================
   Products — catalogue data
   product-category.html?c=<slug>   one category (table, or empty state)
   product.html?id=<part number>    one product (detail page)

   Swap this file for an API response later: the pages only need the same
   shape.
   rows:
     lead: "in" | "out" | "eta"    (leadLabel overrides the pill text)
     location: [] of state codes   (empty → shown as "—")
     cable: cable length in mm     (optional)
     compliance: [] of labels      (optional; "Compliance" filter)
     dims: dimensions text         (optional; "Dimensions" filter)
     detail: {…}                   (optional; full detail-page content.
                                    Without it the page is built from the row.)
   A category with no rows shows the "we can source it" empty state.
   ========================================================================== */
(function (Smith) {
  "use strict";

  const DESC = "[ 1–2 sentences explaining the component family — kept short so inventory stays immediately visible. ]";
  const PLACES = { CA: "California", LA: "Louisiana", TX: "Texas", NJ: "New Jersey" };

  // columns shared by every category; `rating` is the category's main spec.
  // The part column also carries the manufacturer (second line).
  const columns = (ratingLabel, specLabel) => [
    { key: "part", label: "Product / Manufacturer", type: "part" },
    { key: "rating", label: ratingLabel, type: "rating" },
    { key: "spec", label: specLabel },
    { key: "lead", label: "Lead time", type: "lead" },
    { key: "location", label: "Location", type: "location" },
    { key: "sheet", label: "Product sheet", type: "sheet" },
  ];
  // bar:  dropdowns in the top filter bar (keep it short: 3 fit beside the search)
  // side: groups in the "More filters" modal. The first runs full width; the
  //       rest fill two columns, left then right. Add as many as the
  //       catalogue needs; each lists the values found in the rows (or a fixed
  //       `options` order), `open` starts it expanded, `unit` labels values,
  //       `search` swaps the checkboxes for a type-ahead (long lists),
  //       `range` for a min/max slider over the first number in each value.
  const filters = (ratingLabel, specLabel, extra = []) => ({
    bar: [
      { key: "location", label: "Location" },
      { key: "lead", label: "Lead time" },
      { key: "rating", label: ratingLabel },
    ],
    side: [
      { key: "manufacturer", label: "Manufacturer", open: true, search: true },
      { key: "spec", label: specLabel, open: true },
      { key: "compliance", label: "Compliance", open: true, options: ["FEOC", "Domestic-Lite", "Domestic Content", "Tier 1"] },
      ...extra,
    ],
  });

  const categories = [
    {
      slug: "solar-modules",
      name: "Solar Modules",
      phrase: "solar modules", // "We can source … for your project."
      item: "Solar Module", // one product, e.g. the detail page's component type
      inventory: "Module inventory",
      description: DESC,
      hero: "assets/img/products/hero-modules.webp",
      focus: [0.705, 0.7], // the subject in the photo (0–1), framed by the yellow tile
      zoom: 1.15,
      unit: "W",
      columns: columns("Wattage", "Connector type"),
      filters: filters("Wattage", "Connector type", [
        { key: "dims", label: "Dimensions", range: { label: "length", unit: "mm" } },
        { key: "cable", label: "Cable length", unit: "mm" },
      ]),
      // detail-page sentence for rows without their own description
      describe: (r) =>
        `The ${r.part} is a ${r.rating}W solar module from ${r.manufacturer}` +
        (r.spec ? `, built with ${r.spec} connectors${r.cable ? ` and ${r.cable} mm cables` : ""}` : r.cable ? ` with ${r.cable} mm cables` : "") +
        ".",
      // compliance values are placeholders until the real catalogue is wired in
      rows: [
        { part: "AMPS-590N-144SW", manufacturer: "AMPS", rating: 590, spec: "Staubli MC4-EVO2", lead: "in", location: ["CA"], compliance: ["FEOC", "Domestic Content", "Tier 1"], dims: "2278 × 1134 × 35 mm" },
        {
          part: "AMPS-440N-108BB", manufacturer: "AMPS", rating: 440, spec: "Staubli MC4-EVO2", cable: 1200, lead: "in", location: ["CA"],
          compliance: ["FEOC", "Domestic-Lite", "Tier 1"], dims: "1722 × 1134 × 30 mm",
          detail: {
            type: "Bifacial Solar Panel",
            description: "The AMPS-440N-108BB is a 440W bifacial solar module from AMPS, built with Staubli MC4-EVO2 connectors and 1200 mm cables.",
            feoc: "Yes",
            domestic: "Mixed",
            inventory: [
              { location: "CA", lead: "in", feoc: true, domestic: true },
              { location: "CA", lead: "out", feoc: true, domestic: false },
              { location: "CA", lead: "in", feoc: true, domestic: true },
            ],
            // dummy datasheet values (placeholders until the real catalogue is wired in)
            general: [
              ["Quantity (kW)", "9,504"],
              ["Pieces per pallet", "36"],
              ["Minimum order", "Container"],
              ["Country of origin", "US Assembly"],
              ["Pallets per container", "20"],
              ["Pieces per container", "720"],
              ["Pallet weight", "905 kg"],
              ["Product warranty", "25 years"],
              ["Performance warranty", "30 years"],
              ["Certifications", "UL 61730, IEC 61215"],
            ],
            technical: [
              ["Wattage", "440 W"],
              ["Connector Type", "Staubli MC4 EVO2"],
              ["Cable length", "1200 mm"],
              ["Dimensions", "1722 × 1134 × 30 mm"],
              ["Weight", "24.5 kg"],
              ["Cell type", "N-type TOPCon"],
              ["Number of cells", "108 (half-cut)"],
              ["Module efficiency", "22.5%"],
              ["Bifaciality", "80 ± 5%"],
              ["Power tolerance", "0 to +5 W"],
              ["Open-circuit voltage (Voc)", "38.9 V"],
              ["Short-circuit current (Isc)", "14.26 A"],
              ["Voltage at Pmax (Vmp)", "32.6 V"],
              ["Current at Pmax (Imp)", "13.50 A"],
              ["Max. system voltage", "1500 V DC"],
              ["Max. series fuse rating", "30 A"],
              ["Temp. coefficient of Pmax", "−0.30 %/°C"],
              ["Temp. coefficient of Voc", "−0.25 %/°C"],
              ["Temp. coefficient of Isc", "+0.046 %/°C"],
              ["Operating temperature", "−40 to +85 °C"],
              ["Front glass", "2.0 mm heat-strengthened"],
              ["Back glass", "2.0 mm heat-strengthened"],
              ["Frame", "Anodized aluminium alloy"],
              ["Junction box", "IP68, 3 bypass diodes"],
              ["Mechanical load", "5400 Pa front / 2400 Pa rear"],
              ["Fire rating", "Type 29"],
            ],
            related: ["SRP-440-BTD-BG BOB", "TM7G54M-Full Black", "SPDG440-N108M10"],
          },
        },
        { part: "AMPS-410P-54BB", manufacturer: "AMPS", rating: 410, spec: "Staubli MC4-EVO2", lead: "out", location: ["CA"], compliance: ["FEOC", "Tier 1"], dims: "1708 × 1134 × 30 mm" },
        { part: "STS-335M3B-60", manufacturer: "AMPS", rating: 335, spec: "Staubli MC4-EVO2", lead: "in", location: ["CA"], compliance: ["FEOC", "Domestic Content"], dims: "1755 × 1038 × 35 mm" },
        { part: "CHSM66M(DG)/F-BH", manufacturer: "Astronergy", rating: 620, spec: "Staubli MC4", lead: "out", location: ["LA"], compliance: ["Tier 1"], dims: "2382 × 1134 × 30 mm" },
        { part: "CHSM66RN(DG)/F-BH", manufacturer: "Astronergy", rating: 620, spec: "Staubli MC4-EVO2", lead: "eta", leadLabel: "ETA Oct–Dec", location: ["LA", "TX", "NJ"], compliance: ["Domestic-Lite", "Tier 1"], dims: "2384 × 1134 × 30 mm" },
        { part: "GSD7S72T-590WT", manufacturer: "Gstar", rating: 590, spec: "Staubli MC4-EVO2", lead: "in", location: [], compliance: ["Tier 1"], dims: "2278 × 1134 × 30 mm" },
        { part: "GSP7G72M(H)550WT", manufacturer: "Gstar", rating: 590, spec: "Staubli MC4-EVO2", lead: "in", location: [], compliance: ["Tier 1"], dims: "2279 × 1134 × 35 mm" },
        // related products on the AMPS-440N-108BB detail page
        { part: "SRP-440-BTD-BG BOB", manufacturer: "Seraphim", rating: 440, spec: "", cable: 1200, lead: "in", location: [], compliance: ["Tier 1"], dims: "1762 × 1134 × 30 mm" },
        { part: "TM7G54M-Full Black", manufacturer: "Talesun", rating: 440, spec: "", cable: 1200, lead: "in", location: [], compliance: ["Tier 1"], dims: "1722 × 1134 × 30 mm" },
        { part: "SPDG440-N108M10", manufacturer: "Sunpro", rating: 440, spec: "", cable: 1300, lead: "in", location: [], dims: "1730 × 1134 × 30 mm" },
      ],
    },
    {
      slug: "inverters",
      name: "Inverters",
      phrase: "inverters",
      item: "Inverter",
      inventory: "Inverter inventory",
      description: DESC,
      hero: "assets/img/products/cat-inverters.webp",
      focus: [0.62, 0.42],
      zoom: 1.15,
      unit: "kW",
      columns: columns("Power", "Type"),
      filters: filters("Power", "Type"),
      rows: [],
    },
    {
      slug: "energy-storage",
      name: "Energy Storage",
      phrase: "energy storage",
      item: "Energy Storage System",
      inventory: "Storage inventory",
      description: DESC,
      hero: "assets/img/products/cat-storage.webp",
      focus: [0.5, 0.55],
      zoom: 1.1,
      unit: "kWh",
      columns: columns("Capacity", "Chemistry"),
      filters: filters("Capacity", "Chemistry"),
      rows: [],
    },
    {
      slug: "racking-mounting",
      name: "Racking & Mounting",
      phrase: "racking & mounting",
      item: "Racking System",
      inventory: "Racking inventory",
      description: DESC,
      hero: "assets/img/products/cat-racking.webp",
      focus: [0.62, 0.5],
      zoom: 1.1,
      unit: "",
      columns: columns("Rating", "System"),
      filters: filters("Rating", "System"),
      rows: [],
    },
    {
      slug: "balance-of-system",
      name: "Balance of System",
      phrase: "balance-of-system equipment",
      item: "BOS Component",
      inventory: "BOS inventory",
      description: DESC,
      hero: "assets/img/products/cat-bos.webp",
      focus: [0.4, 0.45],
      zoom: 1.1,
      unit: "",
      columns: columns("Rating", "Type"),
      filters: filters("Rating", "Type"),
      rows: [],
    },
    {
      slug: "electrical-equipment",
      name: "Electrical Equipment",
      phrase: "electrical equipment",
      item: "Electrical Component",
      inventory: "Electrical inventory",
      description: DESC,
      hero: "assets/img/products/cat-electrical.webp",
      focus: [0.45, 0.4],
      zoom: 1.1,
      unit: "kVA",
      columns: columns("Rating", "Type"),
      filters: filters("Rating", "Type"),
      rows: [],
    },
  ];

  const LEAD = { in: "In Stock", out: "Out of Stock", eta: "Incoming" };
  const ratingOf = (cat, v) => (cat.unit ? `${v} ${cat.unit}` : String(v));
  const labelOf = (cat, key) => (cat.columns.find((c) => c.key === key) || {}).label;

  function findProduct(id) {
    if (!id) return null;
    for (const cat of categories) {
      const row = cat.rows.find((r) => r.part === id);
      if (row) return { cat, row };
    }
    return null;
  }

  // Everything the detail page shows, from the row's own `detail` where it
  // has one and from the row itself otherwise (fields we don't know are left out).
  function detail(cat, row) {
    const d = row.detail || {};
    const technical = d.technical || [
      [labelOf(cat, "rating"), ratingOf(cat, row.rating)],
      [labelOf(cat, "spec"), row.spec],
      ["Cable length", row.cable ? `${row.cable} mm` : ""],
    ].filter(([, v]) => v);
    const inventory = d.inventory || (row.location.length ? row.location : [""]).map((loc) => ({ location: loc, lead: row.lead, leadLabel: row.leadLabel }));
    // related: the row's own list, else the closest ratings in the category
    const related = d.related
      ? d.related.map((id) => cat.rows.find((r) => r.part === id)).filter(Boolean)
      : cat.rows
          .filter((r) => r !== row)
          .sort((a, b) => Math.abs(a.rating - row.rating) - Math.abs(b.rating - row.rating))
          .slice(0, 3);
    return {
      type: d.type || cat.item,
      description: d.description || (cat.describe ? cat.describe(row) : ""),
      rating: ratingOf(cat, row.rating),
      ratingLabel: labelOf(cat, "rating"),
      locations: row.location.map((c) => PLACES[c] || c),
      lead: row.lead,
      leadLabel: row.leadLabel || LEAD[row.lead],
      feoc: d.feoc || "",
      domestic: d.domestic || "",
      inventory: inventory.map((i) => ({ ...i, place: PLACES[i.location] || i.location || "—" })),
      general: d.general || [],
      technical,
      related,
    };
  }

  Smith.products = {
    categories,
    LEAD,
    PLACES,
    find: (slug) => categories.find((c) => c.slug === slug) || null,
    findProduct,
    detail,
    ratingOf,
    url: (row) => `product.html?id=${encodeURIComponent(row.part)}`,
  };
})((window.Smith = window.Smith || {}));

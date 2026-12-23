# Smith Solar Design System

Source of truth: Figma file **Smith Solar 2026 (Main File)**, page **Solar Design System** (`node-id=3835-16035`), plus the desktop (1440) and mobile (375) screens for each page. Values were read from Figma on 24 December 2026.

Use this file to restyle the coded prototype so that it matches Figma, **without changing its content or its animations**.

| Page | File | Stylesheets loaded | Figma desktop | Figma mobile |
|---|---|---|---|---|
| Home | `index.html` | `style.css`, `home-mobile.css` | `5005:1457` | `5005:1978` |
| Services | `services.html` | `style.css`, `services.css` | `5005:4880` | `5050:1297` |
| Product Overview | `products.html` | `style.css`, `services.css`, `products.css` | `5005:6039` | `5019:907` |
| Product Category | `product-category.html` | `style.css`, `services.css`, `products.css` | `5005:9649` | `5067:1830` |
| Category, no stock | same file, empty state | same | `5005:9568` | `5067:2384` |
| Category, filters open | same file, modal | same | `5005:9851` | `5070:3014` |
| Product Detail | `product.html` | `style.css`, `services.css`, `products.css` | `5005:13711` | `5115:1702` |

**Contents**
1. [Rules: what may and may not change](#1-rules)
2. [Setup: fonts, tokens, scaling](#2-setup)
3. [Colour](#3-colour)
4. [Typography](#4-typography)
5. [Spacing, radius, layout](#5-spacing-radius-layout)
6. [Overlays and effects](#6-overlays-and-effects)
7. [Accessibility](#7-accessibility)
8. [Components](#8-components)
9. [Nav behaviour on scroll](#9-nav-behaviour-on-scroll)
10. [Page specs](#10-page-specs)
11. [Current → target map](#11-current--target-map)
12. [Open decisions and known gaps](#12-open-decisions-and-known-gaps)
13. [Order of work and checks](#13-order-of-work-and-checks)

---

## 1. Rules

### May change
CSS only: colour, background colour, border, radius, font family/size/weight/line-height/letter-spacing, padding, gap, static width/height, box-shadow, and the font `<link>` tags in `<head>`.

### Must not change
- **Content:** copy, headings, labels, links, images, videos, element order. If Figma's words differ from the prototype's, keep the prototype's.
- **JavaScript:** nothing in `js/`. Section 12 lists the few items that would need it; leave those until someone approves them.
- **Hooks:** every `data-*` attribute and `id`, and every class name in the HTML. Restyle existing classes; don't rename or remove them.
- **State classes set by JS:** `.is-light` `.is-plain` `.menu-open` `.is-open` `.is-active` `.is-after` `.is-stuck` `.is-modal` `.is-static` `.is-loading` `.is-drawn`.
- **Animation properties on animated elements** (one exception: the wireframe strength on `.sx__illus img`, section 11): `transform`, `transform-origin`, `perspective`, `will-change`, `clip-path`, `opacity`, `visibility`, `backface-visibility`, `mix-blend-mode`, `transition`, `@keyframes`. When a transition has to cover a new property, add to it; don't replace it.
- **Pinned stages:** elements such as `.hero__stage`, `.statement__stage`, `.stats__stage`, `.sx__stage` and `.cx__stage` keep their viewport height, `overflow: hidden` and `position: relative`. Figma draws them 756–900px tall because it shows one still frame. **Match the content inside the stage, not the stage's height.**
- **`prefers-reduced-motion`** and `html.is-static` rules.

### Numbers shared by CSS and JS
Changing one of these in CSS alone breaks an animation.

| CSS | JS that relies on it |
|---|---|
| `.stats__panel` width 55.2% | cut line at 55.2 |
| `.compare` centre gutter 38px, `.compare__body` width `calc(50% - 19px)` | card split start (`offsetWidth / 2 + 19`) |
| Blue compare card radius 22px | constant `R = 22` in `main.js` and `shared/sections.js` |
| `.compare__media` width 46% | card reveal |
| `.hero__video` scale 1.06 | hero timeline |
| Mobile stats photo 300px | `PHOTO = 300` |
| `.cats__list` line height 40px, `.is-after` offset 38px | category line and dot |
| `--dots` `--bgy` `--mx` `--my` `--inv-stick` `--lo` `--hi` `--rows` | set at runtime; never set them yourself |

The nav's height, the carousel card's width and gap, and section background colours are measured at runtime, so those can change safely.

### Generated markup
`js/products/category.js` and `product.js` build the table rows, chips, filter groups, status badges, spec cards and product cards. Style them through their classes (`.inv-*`, `.stock`, `.yesno`, `.pds__card`, `.rcard`); don't edit the templates.

### Button labels
`.btn__label` has a rolling hover effect that uses `text-shadow` and `overflow: hidden`. Labels must stay on one line. Don't remove `data-label` or `--roll`.

---

## 2. Setup

### 2.1 Fonts

| Family | Weights | Used for | Status in the prototype |
|---|---|---|---|
| Gilroy | Medium 500 | Headings, links, card text | Present |
| Gilroy | Regular 400 | Body text (`p1`–`p5`, lead, stat) | **Missing.** Only `Gilroy-Medium` is in `assets/fonts` |
| Geist Mono | 400, 500 | Buttons, nav, pills, stats | Only on Home, only ≤900px, weight 400 only |
| JetBrains Mono | 400, 500 | Labels, table headers, data | Present |

On all five pages, load Geist Mono at every width:

```html
<link href="https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400;500&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
```

The current `@font-face` declares Gilroy Medium for weights 400–700, so body text renders too heavy. Once a licensed `Gilroy-Regular.woff2` is in `assets/fonts`, use this:

```css
@font-face { font-family: "Gilroy"; src: url("../assets/fonts/Gilroy-Regular.woff2") format("woff2"); font-weight: 400; font-display: swap; }
@font-face { font-family: "Gilroy"; src: url("../assets/fonts/Gilroy-Medium.woff2") format("woff2"), url("../assets/fonts/Gilroy-Medium.ttf") format("truetype"); font-weight: 500 700; font-display: swap; }
```

Until then, keep the existing declaration. Body text can't match Figma exactly without the Regular file.

### 2.2 Tokens

Paste this block into `css/style.css` **directly after the existing `:root { … }` block**, so it overrides the old values. It keeps every variable name the prototype already uses and points it at the Figma value.

```css
:root {
  /* brand */
  --solar-yellow: #ffd001;
  --solar-yellow-hover: #e6bb00;
  --solar-blue: #2c8bff;          /* Power Blue: black text only */
  --solar-blue-dark: #0b63ce;     /* links, white text on blue */
  --solar-blue-light: #b9caeb;
  --solar-cobalt: #00253e;

  /* surfaces */
  --solar-page: #ffffff;
  --solar-subtle: #f8f8f8;
  --solar-muted: #f0f1eb;
  --solar-stone: #f4f4f2;
  --solar-sand: #d5d5c9;
  --solar-dark: #181818;
  --solar-dark-warm: #15120f;

  /* text */
  --solar-text: #00253e;
  --solar-text-black: #000000;
  --solar-text-body: rgba(25, 33, 52, 0.7);
  --solar-text-muted: #5f5b55;
  --solar-text-subtle: #5d6276;
  --solar-text-inverse: #ffffff;
  --solar-link: #0b63ce;

  /* borders */
  --solar-border: #d5d5c9;
  --solar-border-strong: #00253e;
  --solar-border-accent: #b9caeb;
  --solar-gridline: #5f5f5f;

  /* status */
  --solar-in-stock: #137a4d;
  --solar-low-stock: #8a6100;
  --solar-out-of-stock: #c2341f;

  /* actions */
  --solar-action-fg: #181818;
  --solar-outline-hover: rgba(0, 37, 62, 0.06);
  --solar-inverse-hover: rgba(255, 255, 255, 0.12);
  --solar-disabled-bg: #d9d9d9;
  --solar-disabled-fg: #5f5b55;
  --solar-disabled-border: #d5d5c9;
  --solar-disabled-inverse-fg: #afb3bd;
  --solar-focus: #2c8bff;

  /* nav */
  --solar-nav-solid: #ffffff;
  --solar-nav-glass: rgba(255, 255, 255, 0.09);
  --solar-nav-plain-dark: rgba(12, 12, 12, 0.08);

  /* overlays */
  --solar-overlay-text: rgba(0, 0, 0, 0.6);
  --solar-overlay-heading: rgba(0, 0, 0, 0.45);
  --solar-overlay-card: rgba(0, 0, 0, 0.8);
  --solar-scrim: rgba(0, 18, 31, 0.55);

  /* spacing */
  --space-4: 4px;   --space-8: 8px;   --space-12: 12px; --space-16: 16px;
  --space-24: 24px; --space-32: 32px; --space-48: 48px; --space-64: 64px;
  --space-80: 80px; --space-96: 96px; --space-128: 128px;

  /* radius */
  --radius-2: 2px;   --radius-4: 4px;   --radius-8: 8px; --radius-16: 16px;
  --radius-24: 24px; --radius-32: 32px; --radius-pill: 999px;

  /* layout */
  --layout-section-y: 64px;
  --layout-grid-gap: 24px;
  --layout-stack-md: 16px;
  --layout-stack-lg: 32px;
  --layout-card-pad: 32px;
  --tap: 48px;

  /* type: size / line height */
  --h1: 56px; --h1-lh: 62px;   --h2: 48px; --h2-lh: 54px;
  --h3: 40px; --h3-lh: 46px;   --h4: 32px; --h4-lh: 40px;
  --h5: 24px; --h5-lh: 30px;   --h6: 20px; --h6-lh: 26px;
  --p1: 20px; --p1-lh: 30px;   --p2: 18px; --p2-lh: 27px;
  --p3: 16px; --p3-lh: 24px;   --p4: 14px; --p4-lh: 20px;
  --p5: 12px; --p5-lh: 16px;
  --label-lg: 14px; --label-lg-lh: 20px;
  --btn-legacy: 16px; --btn-legacy-lh: 20px;
  --link: 18px; --link-lh: 24px;

  /* families */
  --f-display: "Gilroy", system-ui, sans-serif;
  --f-mono: "JetBrains Mono", ui-monospace, Menlo, monospace;
  --f-label: "Geist Mono", "JetBrains Mono", ui-monospace, Menlo, monospace;

  /* existing prototype names, pointed at the values above */
  --yellow: var(--solar-yellow);
  --yellow-deep: var(--solar-yellow-hover);
  --blue: var(--solar-blue);
  --blue-deep: var(--solar-blue-dark);
  --ink: var(--solar-dark);
  --ink-2: var(--solar-text-muted);
  --paper: var(--solar-subtle);
  --paper-2: var(--solar-muted);
  --white: #ffffff;
  --grey: var(--solar-muted);
  --radius: 16px;
  --gutter: clamp(24px, 3.334vw, 48px);
  --nav-top: clamp(16px, 2.084vw, 30px);
}

@media (max-width: 900px) {
  :root {
    --layout-section-y: 48px;
    --layout-grid-gap: 16px;
    --layout-stack-md: 12px;
    --layout-stack-lg: 24px;
    --layout-card-pad: 24px;

    --h1: 40px; --h1-lh: 46px;   --h2: 32px; --h2-lh: 38px;
    --h3: 28px; --h3-lh: 34px;   --h4: 24px; --h4-lh: 30px;
    --h5: 20px; --h5-lh: 26px;   --h6: 18px; --h6-lh: 24px;
    --p1: 18px; --p1-lh: 27px;   --p2: 16px; --p2-lh: 24px;
    --label-lg: 12px; --label-lg-lh: 16px;
    --btn-legacy: 14px; --btn-legacy-lh: 18px;
    --link: 16px; --link-lh: 22px;
  }
}
```

Leave `--ease-out`, `--ease-io` and `--tile-mask` as they are.

`css/home-mobile.css` already defines `--space-*`, `--radius-*` and several colours for Home. Its values agree with these, so nothing there needs redoing.

### 2.3 Scaling between breakpoints

Figma only defines 1440 and 375. The prototype is fluid.

- **At 1440px wide, every value must equal the desktop spec. At 375px, it must equal the mobile spec.**
- Mobile values apply at ≤900px, which is the prototype's existing JS breakpoint. Don't move it.
- For large headings between 901 and 1440, use `clamp(min, desktopPx / 14.4 * 1vw, desktopPx)`. Example for 56px: `clamp(40px, 3.889vw, 56px)`.
- Set line height as a ratio on fluid text (62 / 56 = 1.107).
- Above 1440, sizes stay at the desktop value and content stays centred.
- Body text, labels, buttons, radii and borders don't scale.

---

## 3. Colour

### 3.1 Roles

| Role | Value | Figma token | Use |
|---|---|---|---|
| Accent primary | `#ffd001` | `accent/primary` | Primary buttons, service cards, category tiles, table headers |
| Accent secondary | `#2c8bff` | `accent/secondary`, `surface/infoStrong` | Pills, blue cards, Product Detail hero, icon strokes |
| Page | `#ffffff` | `surface/page` | Default background |
| Subtle | `#f8f8f8` | `surface/subtle` | Statement section, light compare card, category page body |
| Muted | `#f0f1eb` | `surface/muted` | CTA section, category grid, spec cards, badges, chips |
| Sand | `#d5d5c9` | `surface/sand` | Beige CTA banner |
| Dark | `#181818` | `surface/dark` | Footer, sourcing section, dark cards, mobile menu |
| Text primary | `#00253e` | `text/primary` | Headings in panels and forms, nav on white, labels |
| Text black | `#000000` | `text/black` | Page headings, text on Power Blue |
| Text body | `rgba(25,33,52,.7)` | `text/body` | Paragraphs on light backgrounds, spec labels |
| Text muted | `#5f5b55` | `text/muted` | Copy on yellow and white cards |
| Text subtle | `#5d6276` | `text/subtle` | Counts, manufacturer names, form hints |
| Text inverse | `#ffffff` | `text/inverse` | Text on dark surfaces and photos |
| Link | `#0b63ce` | `text/link` | Links in tables, "Clear all" |
| Border | `#d5d5c9` | `border/default` | Cards, tables, dividers, chips |
| Border strong | `#00253e` | `border/strong` | Search field, outline button |
| Border accent | `#b9caeb` | `border/accent` | Open filter accordion |
| Gridline | `#5f5f5f` | `border/gridline` | Dashed dividers, footer rule |

### 3.2 Actions

| Style | Background | Text | Border | Hover | Disabled |
|---|---|---|---|---|---|
| Primary | `#ffd001` | `#181818` | none | bg `#e6bb00` | bg `#d9d9d9`, text `#5f5b55` |
| Outline | none | `#00253e` | 1px `#00253e` | bg `rgba(0,37,62,.06)` | border `#d5d5c9`, text `#5f5b55` |
| Outline inverse | none | `#ffffff` | 1px `#ffffff` | bg `rgba(255,255,255,.12)` | border `#d5d5c9`, text `#afb3bd` |
| White | `#ffffff` | `#181818` | none | bg `#f0f1eb` | same as Primary |
| Link on light | none | `#000000` | underline | text `#0b63ce` | – |
| Link on dark | none | `#ffffff` | underline | text `#ffd001` | – |

### 3.3 Status

| Status | Text and dot | Badge background |
|---|---|---|
| In stock | `#137a4d` | `#f0f1eb` |
| Low stock / ETA | `#8a6100` | `#f0f1eb` |
| Out of stock | `#c2341f` | `#f0f1eb` |
| Any status on a black bar | `#ffffff` | the status colour, solid |

---

## 4. Typography

### 4.1 Styles

The same style is used on desktop and mobile; only its size changes. **Don't pick a smaller style for mobile.**

| Style | Font | Desktop | Mobile | Tracking |
|---|---|---|---|---|
| `solar/display` | Gilroy Medium | 72/76 | see note | −1% |
| `solar/h1` | Gilroy Medium | 52/58 | see note | −1% |
| `solar/h2` | Gilroy Medium | 46/52 | see note | −1% |
| `solar/h3` | Gilroy Medium | 42/48 | see note | −1% |
| `solar/h4` | Gilroy Medium | 38/44 | see note | −1% |
| `sm/h1` | Gilroy Medium | 56/62 | 40/46 | −1% |
| `sm/h2` | Gilroy Medium | 48/54 | 32/38 | −1% |
| `sm/h3` | Gilroy Medium | 40/46 | 28/34 | −0.5% |
| `sm/h4` | Gilroy Medium | 32/40 | 24/30 | 0 |
| `sm/h5` | Gilroy Medium | 24/30 | 20/26 | 0 |
| `sm/h6` | Gilroy Medium | 20/26 | 18/24 | 0 |
| `sm/lead` | Gilroy Regular | 24/32 | 20/28 | 0 |
| `sm/p1` | Gilroy Regular | 20/30 | 18/27 | 0 |
| `sm/p2` | Gilroy Regular | 18/27 | 16/24 | 0 |
| `sm/p3` | Gilroy Regular | 16/24 | 16/24 | 0 |
| `sm/p4` | Gilroy Regular | 14/20 | 14/20 | 0 |
| `sm/p5` | Gilroy Regular | 12/16 | 12/16 | 0 |
| `sm/p1–p5-medium` | Gilroy Medium | as above | as above | 0 |
| `sm/stat` | Gilroy Regular | 56/64 | 40/44 | −1% |
| `sm/link` | Gilroy Medium | 18/24 | 16/22 | 0 |
| `sm/link-sm` | Gilroy Medium | 14/20 | 14/20 | 0 |
| `sm/label` | JetBrains Regular, caps | 12/16 | 12/16 | +8% |
| `sm/label-lg` | JetBrains Regular, caps | 14/20 | 12/16 | +6% |
| `sm/eyebrow` | JetBrains Medium, caps | 12/16 | 12/16 | +8% |
| `sm/button` (legacy) | JetBrains Medium, caps | 16/20 | 14/18 | +4% |
| `sm/data` | JetBrains Regular | 16/22 | 12/16 | 0 |
| `solar/stat-mono` | Geist Mono Medium | 68/72 | 40/44 | −2% |
| `solar/label-mono` | Geist Mono Regular, caps | 14/20 | 14/20 | +4% |
| `solar/label-mono-sm` | Geist Mono Regular, caps | 12/16 | 12/16 | +4% |
| Nav item | Geist Mono Regular, caps | 16/20 | – | +4% |
| `solar/link` | Gilroy Medium, underlined | 18 | 16/22 | 0 |
| `solar/link-sm` | Gilroy Medium, underlined | 14 | 14 | 0 |
| `solar/link-mono` | JetBrains Medium, underlined | 18 | – | 0 |
| `solar/link-sm-mono` | JetBrains Regular, underlined | 14/18 | – | 0 |

**Note:** the `solar/` headings have no mobile size in Figma. On mobile screens Figma uses an `sm/` style instead, and section 10 gives the exact one each time. `stat-mono` has no mobile size either; 40/44 is what the mobile Home screen uses.

### 4.2 Style per class

| Class | Desktop | Mobile |
|---|---|---|
| `.display-xl` | `solar/display` 72/76 | 32/38 |
| `.display-lg` | `sm/h1` 56/62 | 28/34 |
| `.display-md` | `sm/h2` 48/54 (exceptions in section 10) | 24/30 |
| `.display-sm` | `sm/h3` 40/46 | 28/34 |
| `.btn` | `solar/label-mono` 14/20 | 14/20 |
| `.pill` | `solar/label-mono` 14/20 | 14/20 |
| `.nav__links a` | Geist Mono 16/20 | – |
| `.nav__switch-item` | `sm/label` 12/16 | 12/16 |
| `.stat__num` | `solar/stat-mono` 68/72 | 40/44 |
| `.stat__label` | `sm/h5` 24/30 | 16/24 |
| `.compare__title`, `.svc-card__title` | `sm/h4` 32/40 | per component |
| `.compare__copy`, `.svc-card__copy` | `sm/p2` 18/27 | per component |
| `.pcats__title` | `sm/h4` 32/40 | 24/30 |
| `.psec__title`, `.pcta__title` | `sm/h3` 40/46 | `h3` 28/34, banner title `h5` 20/26 |

---

## 5. Spacing, radius, layout

**Spacing scale:** 0, 4, 8, 12, 16, 24, 32, 48, 64, 80, 96, 128.
**Radius scale:** 2, 4, 8, 16, 24, 32, pill (999).

| Radius | Used on |
|---|---|
| 4 | Search field, checkboxes, tile images, number fields |
| 8 | Buttons, nav, selects, filter panel, table, category tiles, modal |
| 16 | CTA cards, product cards, spec cards, facts bar, mobile cards |
| 24 | Compare cards, CTA banner, sourcing card, trust cards |
| 32 | Service cards, chips |
| pill | Pills, badges, filter chips |

| Layout | Desktop | Mobile |
|---|---|---|
| Viewport | 1440 | 375 |
| Side margin | 48 | 24 |
| Content width | 1344 | 327 |
| Product pages: side margin / width | 120 / 1200 | 24 / 327 |
| Section padding, top and bottom | 64 | 48 |
| Grid gap | 24 | 16 |
| Stack gap, medium / large | 16 / 32 | 12 / 24 |
| Card padding | 32 | 24 |
| Columns | 12 | 4 |

The nav sits at 64px from each side on desktop, not 48. The footer uses 96.

**Dashed divider:** 1px line, 1px dash, 5px gap, `#5f5f5f`.

```css
background: repeating-linear-gradient(90deg, #5f5f5f 0 1px, transparent 1px 6px); height: 1px;
```

**Corner dots:** 6 × 6px squares, radius 1.3, `#2c8bff` or `#00253e` depending on the section. 3px on mobile service cards.

**Tile mask:** the four-lobe shape used for images and icons. Use the existing `--tile-mask` variable.

---

## 6. Overlays and effects

| Name | Value | Use |
|---|---|---|
| Text overlay | `rgba(0,0,0,.6)` | Any photo with text on it |
| Heading overlay | `rgba(0,0,0,.45)` | Photos with only large headings (24px and up) |
| Card overlay | `rgba(0,0,0,.8)` | Photo inside the "Discuss a Solar Project" card |
| Gradient bottom / top / left | black `.75` at the named edge → `.6` at 60% → `0` at 100% | Text at one edge of a photo |
| Services stage | `rgba(0,0,0,.4)`, plus diagonal gradient below | Pinned steps photo |
| Modal scrim | `rgba(0,18,31,.55)` | Behind the filter dialog |
| Nav shadow | `0 6px 24px -14px rgba(0,0,0,.25)` | Solid nav |
| Nav glass | `backdrop-filter: blur(14px)` | Glass nav |
| Sticky bar shadow | `0 -4px 16px rgba(0,18,31,.12)` | Mobile filter bar |
| Focus ring, fields | `0 0 0 4px rgba(44,139,255,.22)` | Focused inputs |

Services stage gradient: black at one end, clear from 33% to 64%, black at the other end, top to bottom with a slight tilt:

```css
background: linear-gradient(180deg, #000 0%, transparent 33%, transparent 64%, #000 100%);
```

The current blue-tinted overlays (`rgba(8,26,58,…)`, `rgba(20,55,100,…)`, `rgba(30,84,150,…)`, `#24486e`) become neutral black.

---

## 7. Accessibility

- **Tap targets are at least 48px tall** on desktop and mobile: buttons, links, logo, nav items, chips, checkboxes, accordion headers, icons. When the visible shape is smaller, extend the hit area:

```css
.tap { position: relative; }
.tap::after { content: ""; position: absolute; inset: 50% 0 auto; height: 48px; transform: translateY(-50%); }
```

  Check that the element doesn't already use `::after` or `overflow: hidden`.
- **Text on Power Blue is black.** White on `#2c8bff` is only 3.36:1. If white text is unavoidable, use `#0b63ce`.
- **Focus** is always visible: 2px `#2c8bff` outline with a 2px offset (3px on the Electronics/Solar switch).

| Pair | Ratio | Result at 4.5:1 |
|---|---|---|
| Black on `#2c8bff` | 6.24 | Pass |
| White on `#2c8bff` | 3.36 | **Fail** |
| White on `#0b63ce` | 5.69 | Pass |
| `#181818` on `#ffd001` | 12.07 | Pass |
| `#5f5b55` on `#ffd001` | 4.58 | Pass |
| `#5f5b55` on `#f0f1eb` | 5.94 | Pass |
| Body text on `#d5d5c9` | 4.92 | Pass |
| `#137a4d` / `#8a6100` / `#c2341f` on `#f0f1eb` | 4.72 / 4.88 / 4.86 | Pass |
| White on `#137a4d` | 5.36 | Pass |
| `#2c8bff` on `#f8f8f8` | 3.17 | Large text only (stats) |

---

## 8. Components

Sizes are width × height. "Pad" is top/right/bottom/left, or vertical/horizontal.

### 8.1 Button — `.btn`
Figma: `Solar/Button`

| Size | Height | Pad | Text |
|---|---|---|---|
| Small | 48 | 16/16 | `label-mono-sm` 12/16 |
| Medium (default) | 52 | 16/24 | `label-mono` 14/20 |
| Large | 52 | 16/32 | `label-mono` 14/20 |
| Footer | 66 desktop, 55 mobile | centred | 14/20 |

Radius 8, gap 8, icon 16. Colours are in 3.2. In the prototype `.btn--sm`, `.btn--lg` and `.btn--xl` have no styles, so every button is the same size today. Use Medium for all of them, Large for the nav button, and the Footer size for `.footer__ctas .btn`.

```css
.btn { min-height: 52px; padding: 15px 23px; border: 1px solid transparent; border-radius: 8px;
  font-family: var(--f-label); font-size: 14px; line-height: 20px; font-weight: 400; letter-spacing: .04em; }
.btn--yellow { background: var(--solar-yellow); color: var(--solar-action-fg); }
.btn--yellow:hover { background: var(--solar-yellow-hover); }
.btn--ghost, .btn--outline-light { border-color: #fff; color: #fff; }
.btn--ghost:hover, .btn--outline-light:hover { background: var(--solar-inverse-hover); color: #fff; }
.btn--outline-dark { border-color: var(--solar-cobalt); color: var(--solar-cobalt); }
.btn--outline-dark:hover { background: var(--solar-outline-hover); color: var(--solar-cobalt); }
.btn--white { background: #fff; color: var(--solar-action-fg); }
.btn--white:hover { background: var(--solar-muted); color: var(--solar-action-fg); }
```

The 15/23 padding plus the 1px border gives Figma's 16/24. The label's hover colour comes from `text-shadow`, so check the roll still shows the right colour after each change.

**Legacy button (`sm-btn`).** Some Figma screens still use an older button: 50px high, JetBrains Mono Medium 16/20 (14/18 mobile), pad 12/24, black text. It appears on the Overview hero, "Load More", "Show results" and the CTA banners. Section 12 explains the choice.

### 8.2 Icon button
Circle. Small 48, Medium 56. Icon 24. Same colour styles as Button. Close buttons use the 48 size with no fill.

### 8.3 Link — `.u-link`, `.svc-card__link`, `.rcard__link`
Underlined text with an arrow. Large 18 (16/22 mobile) with a 16 icon; small 14 with a 14 icon. Gap 8, growing to 12 on hover. Arrow stroke 1.6. Pad 16/0 so the target reaches 48. The tail arrow is part of the component; if the prototype has none, don't add one.

### 8.4 Pill — `.pill`
36 high, pad 8/24, pill radius, `label-mono` 14/20.

| Class | Background | Text |
|---|---|---|
| `.pill--blue` | `#2c8bff` | `#000000` |
| `.pill--white` | `#ffffff` | `#00253e` |
| `.pill--grey` | `#f0f1eb` | `#00253e` |
| `.pdh__brand` (yellow) | `#ffd001` | `#000000`, 40 high |

### 8.5 Status badge — `.stock`

| | Height | Pad | Gap | Dot | Text |
|---|---|---|---|---|---|
| In stock, Low stock | 28 | 4/12 | 8 | 7 | 14/20 |
| Out of stock | 24 | 4/8 | 4 | 6 | 12/16 |

Background `#f0f1eb`, no border, pill radius. `.stock--in` green, `.stock--eta` amber, `.stock--out` red.

### 8.6 Chips
- **Category chip** (`.cempty__links a`): 54 high, pad 16, radius 32, white, 1px `#d5d5c9`, `label-lg` black. Hover `#f0f1eb`. Selected `#181818` with white text.
- **Applied filter** (`.inv-chip`): 48 high, pad 0/16/0/8, pill, `#f0f1eb`, 1px `#d5d5c9`, `eyebrow` 12/16 in `#00253e`, close icon 14.

### 8.7 Nav — `.nav`

| | Desktop | Mobile |
|---|---|---|
| Bar | 1440 × 112, pad 30/64 | 375 × 64 |
| Logo | 140 × 48 | 101 × 34 in a 48 target, 24 from the left |
| Brand gap | 16 | – |
| Menu | 366 × 52, centred, radius 8, no gap or padding | Menu button 48 × 48, 10 from the right, icon 24 |
| Button | 226 × 52, Primary Large | in the menu |

**Nav item** (`.nav__links a`): 52 high, pad 16, gap 8, radius 8, Geist Mono 16/20 caps +4%, chevron 16. Hover `#ffd001` with dark text. Active white with dark text.

**Electronics/Solar switch** (`.nav__switch`): 217 × 48, pad 4, gap 4, radius 8, 1px border. Options 38 high, pad 8/12, radius 4, `sm/label`; the Solar one has an 18px sun icon with an 8 gap.

| On | Border | Selected option | Other option |
|---|---|---|---|
| Dark hero or photo | `#ffffff` | white, text `#00253e` | white text |
| Light section and black nav | `#000000` | `#000000`, white text | black text |

Hover on the other option: white at 12% on dark, `#1d1d1d` at 12% on light.

Backgrounds are in section 9.

**Discover panel** (`.nav__drop-panel`): from the open menu on the desktop Home screen (`5005:1575`). Centred on the menu, 366 wide, 7 below it, white, radius 8, pad 16, gap 8. Rows (`.nav__drop-item`): 52 high, pad 16, radius 8, `#00253e`, white Geist Mono 14/20 caps, arrow 12.7 on the right. While it's open, "Discover" has a `#ffd001` background and black text. Keep the prototype's open/close animation, and resize its hover bridge (`::before`) if the gap changes.

### 8.8 Mobile menu — `.mobile-menu`
Background `#181818`, top bar 64 with a white logo and a close icon. Content pad 24, gap 32: the switch, then links in `sm/h2` 32/38 white, each row 70 high (pad 16/0). Discover always shows a 24 chevron on the right, 8 from the edge: white and pointing down when closed. When open: title and chevron `#ffd001`, chevron up, sub-links Gilroy Medium 16/22, 48 high, indented 16. "Talk to an Expert" is a full-width Primary button at the bottom, pad 24.

Home (`home-mobile.css`) and Services (`services-mobile.css`) have it. Reuse the same markup and styles for the product pages; `core.js` already handles it.

### 8.9 Service card — `.svc-card`

| | Services (desktop) | Overview trust, `.cx--trust` (desktop) | Services (mobile) | Overview trust (mobile) |
|---|---|---|---|---|
| Card | 698 × 307 | 698 × 307 | 300 wide | 335 wide |
| Radius | 32 | 24 | 8 | 8 |
| Pad | 24/48/24/24 | 27/45/25/25 | 12 | 16 |
| Gap | 24 | 22 | 12 | 12 |
| Tile | 255, photo | 255, icon 110 on white | 80, photo | 80, icon 42 |
| Title | `h4` 32/40 `#15120f` | `h4` | `h6` 18/24 | `h6` 18/24 |
| Copy | `p2` 18/27 `#5f5b55` | `p3` 16/24 | `p3` 16/24 | `p3` 16/24 |

Background `#ffd001`, no shadow. Desktop text column 351 wide, 32 between title and copy. Corner dots 6px `#00253e`, about 14 outside the card (frame 726 × 331). On mobile they're 3px, 4 from the card.

### 8.10 Compare card — `.compare__card`

| | Desktop | Mobile |
|---|---|---|
| Size | 637 × 463 | 327 wide |
| Pad | 48 | 24 |
| Radius | 24 (blue card stays 22, see section 1) | 16 |
| Title | `h4` 32/40 | `h3` 28/34 |
| Copy | `p2` 18/27, max 414 | 16/22 |

Light card: `#f8f8f8`, blue pill, title `#15120f`, copy black. Blue card: `#2c8bff`, white pill, **all text black**. 32 between pill and title. Pill and text at the top, visual at the bottom.

### 8.11 CTA card — `.cta-card`

| | Desktop | Mobile |
|---|---|---|
| Size | 637 × 446 (Home), 653 × 446 (Services) | 327 × min 300 |
| Pad | 32/48 | 24 |
| Radius | 16 | 16 |
| Title | `h3` 40/46 | 28/34 |
| Copy | `p3` 16/24, max 411 | 16/24 |

Title to copy 16. Full-width Primary button at the bottom. `.cta-card--blue`: `#2c8bff`, black text. `.cta-card--dark`: `#00253e` with the photo and `rgba(0,0,0,.8)`, white text.

### 8.12 CTA banner — `.pcta`

| | Desktop | Mobile |
|---|---|---|
| Row | 1200 × 364, gap 16 | stacked, gap 16 |
| Card | 820 wide, pad 48, radius 24 | 327 wide, pad 28/16, radius 16, gap 24 |
| Title | `h3` 40/46 | `h5` 20/26 |
| Copy | `p2` 18/27 | `p3` 16/24 |
| Image | 364 × 364, tile mask, `rgba(0,0,0,.2)` | 327 × 193, tile mask |

Title and copy at the top, button at the bottom (`justify-content: space-between`).

| Tone | Used on | Card | Title | Copy |
|---|---|---|---|---|
| Beige | Overview, Category | `#d5d5c9` | `#000000` | `rgba(25,33,52,.7)` |
| Dark, `.pcta__card--dark` | Product Detail | `#181818` | `#ffffff` | `#ffffff` |

### 8.13 Category tile — `.pcat`, `.pcat-sm`

| | Large | Compact | Large on mobile |
|---|---|---|---|
| Size | 592 × 346 | 592 × 139 (327 × 139 mobile) | 335 × 222 |
| Pad / gap | 8 / 8 | 8 / 16 | 8 / 8 |
| Image | 576 × 251, radius 4 | 123 square, tile mask | 319 × 150, radius 5 |
| Icon | 71 white tile, blue glyph 36 | none | 48 |
| Name | `h5` 24/30 black | `h5` | `h6` 18/24 |
| Arrow | 31, stroke 1.6 | 31 | 24, stroke 1.2 |

Background `#ffd001`, radius 8, arrow `#00253e`. The bottom bar has a 16 gap and 16 right padding (12 and 8 on mobile).

### 8.14 Product card — `.rcard`
389 × 270 (327 × 286 mobile), pad 24, gap 16, white, 1px `#d5d5c9`, radius 16. Blue pill, 12, name in `h5` black. Divider. Two equal columns with label (`p4`, body colour) above value (`p4`, black), gap 8. Divider. Status badge on the left, "View Product" link on the right.

### 8.15 Stat row and feature row — `.stat`, `.stat--detail`

| | Stat (Home) | Feature (Services) |
|---|---|---|
| Row | 609 wide | 611 wide |
| Left | Number, `stat-mono` 68/72 `#2c8bff` | Title `h5` 24/30 black, copy Gilroy Medium 16/24 `#5f5b55`, gap 8, max 371 |
| Right | Label, `h5` 24/30 black, 252 wide | Icon 82, stroke 1.4 `#2c8bff` |
| Gap to divider | 24 | 26 |
| Mobile | Number 40/44 `#0b63ce`, label Medium 16/24 `#00253e`, gap 12 | Icon 64, gap 16 |

Dashed divider between rows.

### 8.16 Process step — `.sx__step`
299 wide, gap 24, 2px white line on top (inactive `rgba(255,255,255,.3)`), pad 16/0/8, gap 12. Number `sm/label` 12/16; name `h5` 24/30. White text.

### 8.17 Inventory table (Category) — `.inv-table`
Wrapper 1200 wide, white, 1px `#d5d5c9`, radius 8.
- **Header:** 40 high, `#ffd001`, `sm/label` 12/16 `#00253e`, pad 12/16.
- **Rows:** 68 high, pad 12/16, column gap 12, 1px divider. Columns: product 240, wattage 84, connector 164, location 145, lead time 86, data sheet 104; the rest is spread between.
- **Part** (`.inv-part`): Gilroy Medium 14/20 `#0b63ce`. **Maker** (`.inv-maker`): 14/20 `#5d6276`.
- **Numbers** (`.inv-num`): JetBrains 14/20 +6%. Other cells 14/20.
- **Mobile row:** 124 high, pad 16, gap 12. Line 1: part and maker, badge on the right. Line 2: three columns (gap 12) with `sm/label` `#5d6276` above the value in `#00253e`, gap 4.

### 8.18 Inventory table (Product Detail) — `.pdi-table`
Four equal columns, white, 1px `#d5d5c9`, radius 16. Header 48 high, `#ffd001`, `sm/label` black. Rows 60 high, pad 16/24, gap 16, `p3` 16/24 black.
**Yes/No** (`.yesno`): icon 16, gap 8, green tick `#137a4d` or a cross, `p3`.
**Mobile row:** pad 16, gap 12: location and badge, then label/value lines.

### 8.19 Spec card — `.pds__card`
Two cards, gap 16, `#f0f1eb`, radius 16, pad 24 (16 mobile), gap 12. Heading `h6` 20/26, one divider, then two columns of 560 with a 32 gap (one column on mobile).
Each row: label left (`p4`, body colour), value right (`p4`, black), 20 high, with 12 above and below a 1px `#d5d5c9` divider. The last row in a column has no divider.

### 8.20 Facts bar (Product Detail) — `.pspec`
1200 × 102, black, radius 16, pad 24, gap 24, five equal cells. Label `sm/label` white, value `h5` white, gap 8. The status is a solid `#137a4d` badge, 28 high, white text. Mobile: two columns, pad 24/16, gap 16.

### 8.21 Search field — `.ph__input`, `.inv-search`
52 high, pad 0/16, gap 12, white, 1px `#00253e`, radius 4, icon 20, text `p3`, placeholder `rgba(25,33,52,.7)`.

### 8.22 Select — `.inv-select select`, `.inv-sort`
52 high, pad 0/16, white, 1px `#5d6276`, radius 8, `p3`, chevron 16. Empty `#5d6276`, filled `#00253e`.

| State | Look |
|---|---|
| Hover | border `#00253e` |
| Focus | 2px `#2c8bff` and the focus ring |
| Error | 2px `#c2341f`, message `p4` |
| Disabled | `#f0f1eb`, border `#d5d5c9` |

Options are 48 high; hover and selected `#f0f1eb`.

### 8.23 Filter panel — `.inv-filters`
1200 wide, 146 high with chips, pad 16, gap 12, white, 1px `#d5d5c9`, radius 8. Row 1: search (flexible), Location 170, Lead Time 168, Wattage 156, "More Filters" 164 × 52 (`.inv-more`, 1px `#00253e`, radius 8). Row 2: applied chips and "Clear all" (`.inv-clear`, Gilroy Medium 14/20 `#0b63ce`). Keep the sticky behaviour and the `.is-stuck` shadow.

### 8.24 Filter modal — `.inv-modal`

| | Desktop | Mobile |
|---|---|---|
| Dialog | 1200 × 830, radius 8, 97 from the top | Full-width sheet, 87 from the top |
| Header | 65, pad 8/12/8/24, title `h5` `#00253e`, close 48 | 65, same |
| Body | pad 24/24/0, gap 16 | pad 16/24/24, gap 12 |
| Footer | 85, pad 16/24 | 83, pad 16/24 |
| "Show results" | 212 × 52 | 191 × 50 |

Dividers 1px `#d5d5c9`. Scrim `rgba(0,18,31,.55)`.

**Accordion** (`.inv-group`): 1px `#d5d5c9`, radius 8. Header 48, pad 12/16, `#f0f1eb`, `p3` `#00253e`. Open: border `#b9caeb`, header `rgba(11,99,206,.1)`, label `#0b63ce`. Groups are 8 apart, columns 12 apart.
**Options** (`.inv-check`): 32 row, 16 between rows (48 pitch), 2 columns with a 12 gap (1 on mobile), pad 8/16. Box 20, radius 4, 1.5px `#5d6276`; checked `#00253e` with a white 16 tick; `p3`.
**Range** (`.inv-range`): pad 16, gap 16. Track 4 `#d5d5c9`, active part `#0b63ce`, handles 20 `#0b63ce`. Fields 48 high, pad 12, 1px `#d5d5c9`, radius 4, gap 12; name and unit `p4` `#5d6276`, value JetBrains 16/22 `#00253e`.

### 8.25 Sourcing card (no stock) — `.cempty__card`
1200 × 400, `#2c8bff`, radius 24, pad 48, `space-between`. Title `h3` 40/46, copy `p3` 16/24, gap 16, max 668. Icon tile 196 on the right. "Browse other categories:" `sm/label`, 16, then chips with a 16 gap. Text black (see section 12). Mobile: 327 wide, pad 24/16, radius 16, chips wrap.

### 8.26 Breadcrumb — `.crumbs`, `.pcrumbs`
Gap 8, `sm/label` 12/16, "›" between. Parent underlined, current plain. White on the Category photo; black on the Product Detail blue. 48 target.

### 8.27 Footer — `.footer`

| | Desktop | Mobile |
|---|---|---|
| Section | `#181818`, pad 80/96, gap 64, about 674 high | pad 48/24, gap 32 |
| Heading | `solar/h2` 46/52 white | 24/30 |
| Buttons | 253 and 255 × 66, gap 14 | full width × 55, gap 14 |
| Rule | 1px `#5f5f5f`, dashed | same |
| Logo | 132 × 50, 20 to address | 24 to address |
| Address | `p3` underlined, gap 12 | `p3` |
| Column label | `label-lg` 14/20, 50% opacity | 12/16 |
| Legal links | JetBrains 14/18 underlined, gap 12, 310 wide | Gilroy Medium 14/20 |
| Social | 52 circles `#ffd001`, gap 20 | 48 circles, gap 8 |
| Bottom line | Geist Mono 14/20 white | JetBrains 12/16, gap 8 |

Columns start at 96, 577 and about 932. Yellow social circles turn white on hover (keep as is).

### 8.28 Mobile sticky filter bar
375 × 88, fixed to the bottom, white, 1px `#d5d5c9` on top, shadow from section 6, pad 12/16/24. Contains a 52px Primary "Filters" button with a 16 icon. **The prototype has no such bar**, so adding it needs HTML and JS. See section 12.

---

## 9. Nav behaviour on scroll

The nav's position, size and yellow button never change. Only its background and text colour do.

| Background | When | Look | Prototype state |
|---|---|---|---|
| **None** | Hero and pure white sections | No fill behind the logo. Menu pill `rgba(255,255,255,.09)` with white text, or `rgba(12,12,12,.08)` with black text | default, or `.is-plain` |
| **Solid** | Content sections and footer | White pills, black text, nav shadow. Brand pill radius 8, extends 12 left, 4 right, 2 above and below | `.is-light` |
| **Glass** | Photo, video and dark sections | Menu pill `rgba(255,255,255,.09)` with a 14px blur, white text, no fill behind the logo | default |

**Hero colour:** Home, Overview and Category are white. Services and Product Detail are black.

| Page | Order while scrolling down |
|---|---|
| Home | None (white) → Solid → Glass on the category photos → Solid |
| Services | None (black) → Glass on the steps photo → None (black) → Solid from the benefits to the footer |
| Overview | None (white) → Solid on categories → None (black) → Solid on the footer |
| Category | None (white) → Solid |
| Product Detail | None (black) → Solid on inventory → Glass on related products → Solid |

Changes fade over 0.6s with `cubic-bezier(.16,1,.3,1)`, when a section passes the vertical middle of the nav. The prototype already does this through `data-nav-theme`; restyle the states and leave the logic alone.

On mobile: logo pill 125 × 48 at 12 from the left, menu button 48 × 48, same three backgrounds.

---

## 10. Page specs

Positions are x, y from the section's top-left at 1440 or 375. Section heights describe the still frame; pinned stages keep their own height (section 1).

### 10.1 Home, desktop

| Section | Height | Background | Details |
|---|---|---|---|
| Hero `.hero` | 859 | video, `rgba(0,0,0,.6)` | Title at 64,169, 627 wide, 72/76 white. Pill 24 below. Scroll prompt at 64,725 with a 23 icon. Aside at 952,591, 354 wide, `p2`; two 210 × 52 buttons 48 below, gap 12 |
| Hero outro `.hero__outro` | 900 | photo, `.6` | Text at 730,129, 646 wide, 56/62 white. Button 48 below |
| Statement `.statement` | 866 | `#f8f8f8` | Text at x 200, 1039 wide, **40/46** `#181818` |
| Sourcing `.sourcing` | 867 | `#181818` | Pad 80/64, gap 32. Title 48/54 white, 659 wide. Cards 637 × 463 with a dot column between. Button centred, 256 wide |
| Stats `.stats` | 864 | white | Photo 619 wide with `.6`. List at x 731, 609 wide, gap 24 |
| Categories `.cats` | 762 | photo, `.6` | List at 932,64: Geist Mono 14/20, pad 4, gap 12. Title at 63,519, 585 wide, 40/46. Outline inverse button 32 below |
| CTA `.prefoot` | 574 | `#f0f1eb` | Pad 64. Cards 637 × 446, gap 16 each side of `#00253e` dots |
| Footer | 674 | `#181818` | See 8.27 |

### 10.2 Home, mobile
Already built in `home-mobile.css`. Use it as the pattern for the other pages.

| Section | Height | Details |
|---|---|---|
| Hero | 698 | Pad 96/24/48, title 32/38, full-width buttons |
| Outro | 633 | Pad 64/24, title 28/34 |
| Statement | 632 | White, 28/34 `#00253e` |
| Sourcing | 1392 | Pad 48/24, gap 32, title 24/30, cards stacked |
| Stats | 895 | Photo 300, list pad 48/24, gap 12 |
| Categories | 728 | List at 47,36, gap 8. Title at y 520 |
| CTA | 726 | Pad 48/24, gap 12, cards 327 × 300 |

### 10.3 Services, desktop

| Section | Height | Background | Details |
|---|---|---|---|
| Hero `.sx__intro` | 756 | white | Pill at 48,229. Title at 50,297, 608 wide, 48/54 black. Copy at 50,500, 371 wide, Gilroy **Medium** 18/24 `#5f5b55`. Slanted image at 671,150, 663 × 483. Wireframes at 20% (right) and 10% (left) |
| Steps `.sx__stage` | 866 | photo, stage gradient | Copy at 94,105, 521 wide, `p1` white. Steps from x 87, y 691, 299 wide, gap 24 |
| Carousel `.cx` | 866 | white, wireframe | Title at 70,89, 693 wide, 40/46. Cards at y 304, 904 from one to the next |
| Benefits `.stats--detail` | 864 | white | Photo 619 with `.4`. List at x 736, 611 wide |
| CTA `.prefoot` | 556 | `#f0f1eb` | Pad 48. Cards 653 × 446 |
| Footer | 674 | `#181818` | See 8.27 |

The hero image is shaped by JS. Don't position it with CSS.

### 10.4 Services, mobile

| Section | Height | Details |
|---|---|---|
| Hero | 676 | Pad 96/24/48, gap 24, title 32/38, image 327 × 238 |
| Steps | 640 | Pad 64/24/48, copy 18/27, 4 steps 70 wide, gap 16 |
| Carousel | 567 | Pad 64/0/80, gap 32, first card at x 24, 314 wide with dots, gap 16 |
| Benefits | 1090 | Photo 300 in Figma. The prototype shrinks it to 28% of the screen (150 to 300) so more of the list shows; set by the top padding of `.stats__stage`. List pad 48/24, gap 24 |
| CTA | 726 | Pad 48/24, gap 12 |

### 10.5 Product Overview, desktop

| Section | Height | Background | Details |
|---|---|---|---|
| Hero `.ph` | 618 | `#181818`, wireframe | Title at 120,196, 704 wide, 56/62 white. 24 below: search 505 × 52 and button 113, gap 8. 24 below: two outline inverse buttons, gap 12. Tile image at 881,114, 439 square |
| Categories `.pcats` | 1254 | `#f0f1eb` | Pad 64/120. Title 32/40 black, 16, then a 2 × 3 grid of large tiles, gap 16 |
| Trust `.cx--trust` | 636 | white | Title at 118,64, 693 wide, 40/46. Cards at y 229, 818 from one to the next |
| CTA `.pcta` | 428 | white | Beige banner, pad 0/120/64 |
| Footer | 674 | `#181818` | See 8.27 |

The prototype also has a "Sourcing" compare section here that isn't in the Figma screen. Keep it, and style it like 8.10.

### 10.6 Product Overview, mobile
Hero 754 high, pad 104/20/48, title 32/40, image 335 × 228. Categories pad 48/20, title 24/30, tiles 335 × 222, gap 12. Trust pad 48/20, gap 24, cards 335. Mobile CTA banner.

This screen uses 20px side margins and hand-picked type sizes, unlike the other mobile screens. Use 24px margins and the standard mobile type sizes so the pages agree.

### 10.7 Product Category, desktop

| Part | Position | Details |
|---|---|---|
| Hero `.chero` | 0–645 | Photo with a `.6` black gradient. Breadcrumb at 120,255. Title at 120,296, 48/54 white. Copy at 120,362, 16/24 white, 554 wide |
| Yellow frame `.chero__frame` | about 983,165 | 323 square, 4px `#ffd001` line, 6px dots outside the corners |
| Filter panel | 120,575 | 1200 × 146, overlaps the bottom of the photo |
| Catalog `.inv-main` | from 721 | Pad 24/120/48, gap 16. "Inventory" `h5` `#00253e`, count 14/20 `#5d6276`. Sort 152 × 52 on the right |
| Table | below | See 8.17 |
| Load more | below | 144 wide, centred |

The hero photo's size and position are set by JS from each category's focus point. Don't override them.

### 10.8 Category, no stock (desktop)
Page background `#f8f8f8`. Hero 635 high as seen, with the blue card at 120,515 (1200 × 400). Three 6px `#2c8bff` dots at y 935, left, centre and right. Beige CTA banner at y 960, 64 below it. Footer.

### 10.9 Category, mobile
- **Stock:** hero 569, pad 96/24/0, gap 24, title 32/38. Full-width 52 search. Catalog pad 24/24/48, gap 16, sort 126 × 48. List radius 8, rows 124. Full-width "Load more".
- **No stock:** blue card 327 wide, pad 24/16, radius 16, title 28/34. Dots row, then the mobile CTA banner.

### 10.10 Product Detail, desktop

| Section | Height | Background | Details |
|---|---|---|---|
| Hero `.pdh` | 593 with nav | `#2c8bff`, last 111 white | Breadcrumb at y 120. Yellow brand pill at y 188, 40 high. Title at y 244, 56/62. Copy at y 322, 20/30, 630 wide. All text black. Line art at 30%. Facts bar at 120,542, 1200 × 102, half over the white |
| Inventory `.pdi` | 427 | white | Pad 64/120. Title 40/46, 24, table |
| CTA `.pdd` | 364 | white | Dark banner |
| Specs `.pds` | 857 | white | Pad 64/120. Title 40/46 with the datasheet link on the right |
| Related `.pdr` | 468 | `#181818`, wireframe | Pad 64/120. Title white, 24, three cards, gap 16 |
| Categories `.pcats--compact` | 601 | white | Pad 48/120. Title 32/40, 16, compact tiles, gap 16 |
| Footer | about 754 | `#181818` | Legal links have a 32 gap here |

### 10.11 Product Detail, mobile
Nav 64 (black). Hero pad 16/24, title 32/38, copy 18/27, all black. Facts bar in two columns. Inventory pad 64/24. Mobile dark CTA banner. Spec cards pad 16. Related pad 64/24, cards 327 × 286, gap 16. Categories pad 48/24, tiles 327 × 139, gap 16.

---

## 11. Current → target map

Only what differs. "Current" is the prototype on 24 December 2026.

### Shared — `css/style.css`

| Selector | Property | Current | Target |
|---|---|---|---|
| `:root` | yellow / blue | `#ffd100` / `#2f8cff` | `#ffd001` / `#2c8bff` |
| `:root` | ink / paper / paper-2 | `#0e0f10` / `#f7f7f7` / `#f0f0ec` | `#181818` / `#f8f8f8` / `#f0f1eb` |
| `.display-xl` | size, tracking | max 82, −1.5% | max 72, line 76, −1% |
| `.display-lg` | size | max 60 | max 56, line 62 |
| `.display-md` | size | max 48, 1.16 | max 48, line 54 |
| `.display-sm` | size | max 40, 1.12 | max 40, line 46 |
| `.pill`, `.pill--sm` | height, font | 38, JetBrains 14/13, 2% | 36, Geist Mono 14/20, 4% |
| `.pill--blue` | text | white | `#000000` |
| `.btn` | pad, font | 12/24, JetBrains 16 | 52 high, Geist Mono 14/20 |
| `.btn--yellow:hover` | background | `#ffdc3d` | `#e6bb00` |
| `.btn--ghost`, `.btn--outline-light` hover | background, text | white, dark | `rgba(255,255,255,.12)`, white |
| `.btn--outline-dark` hover | background, text | ink, yellow | `rgba(0,37,62,.06)`, `#00253e` |
| `.btn--white` hover | background, text | ink, white | `#f0f1eb`, `#181818` |
| `.nav` | side position | gutter (48) | 64 at 1440, top 30 |
| `.nav__brand` | radius | 11 | 8 |
| `.nav__brand .logo` | `--logo-w` | 120 | 140 |
| `.nav__switch` | pad, gap | 3, 2 | 4, 4 (48 high) |
| `.nav__switch-item` | height, radius, tracking | 32, 5, 4% | 38, 4, 8% |
| `.nav__links` | gap, pad, radius, background | 4, 4, 10, white .14 | 0, 0, 8, white .09 |
| `.nav__links a` | height, pad, font | 32, 14, JetBrains 14 | 52, 16, Geist Mono 16/20 |
| `.nav__chev` | size | 12 | 16 |
| `.nav__menu` | size, radius | 46, 9 | 48, 8 (re-centre the two lines, which use fixed `top` values) |
| `.nav__drop-panel` | width, radius | 330, 12 | 366, 8 |
| `.nav__drop-item` | pad, background | 24/16, `#062236` | 16 (52 high), `#00253e` |
| `.hero__shade` | background | blue gradients | `rgba(0,0,0,.6)` |
| `.hero__ctas` | gap | 14 | 12 |
| `.statement__text` | size, colour | `.display-md`, ink-2 | 40/46, `#181818` |
| `.svc-card` | size, radius, shadow | 700 wide, 18, shadow | 698 × 307, 32, none |
| `.sourcing` | padding | about 100/110 | 80/64 |
| `.compare__card` | radius, padding | 22, varies | 24 (blue stays 22), 48 |
| `.compare__card--blue` | text | white | black |
| `.stat__num` | font | JetBrains 400, −4% | Geist Mono 500, 68/72, −2% |
| `.stat__label` | size, colour | smaller, ink | 24/30, black |
| `.stat__rule` | style | dotted | 1px dash, 5px gap, `#5f5f5f` |
| `.cats__tint` | background | blue multiply | `rgba(0,0,0,.6)` |
| `.cats__item` | font | JetBrains 13.5 | Geist Mono 14/20 |
| `.cta-card` | radius, pad, height | 14, about 44, 380+ | 16, 32/48, 446 |
| `.cta-card--blue` | text | white | black |
| `.cta-card--dark` | overlay | varies | `rgba(0,0,0,.8)` |
| `.footer__inner` | padding | 110 top | 80/96 |
| `.footer__ctas` buttons | height | varies | 66 |
| `.footer__label` | opacity | .55 | .5, JetBrains 14/20 |
| `.footer__bottom` | font | JetBrains 13.5 | Geist Mono 14/20 |

### Services — `css/services.css`

| Selector | Property | Current | Target |
|---|---|---|---|
| `.sx__title` | line height | 1.1 | 54px at 48 |
| `.sx__lede` | size, colour | 16/1.38 | Medium 18/24, `#5f5b55`, max 371 |
| `.sx__illus img` | opacity | .55 | .2 for the right one, .1 for the left. The intro fades in to whatever CSS sets, so this is safe; don't set opacity on `.sx__illus` itself |
| `.sx__copy` | size | max 21 | 20/30, 521 wide |
| `.sx__steps` | gap | 20 | 24 |
| `.sx__num` | size | 11 | 12/16 |
| `.sx__label` | size | 28 | 24/30 |
| `.sx__shade` | background only | blue `.62` / `.2` | stage gradient over `rgba(0,0,0,.4)`, section 6. Leave its `opacity: 0`; JS fades it in |
| `.cx__title` | size | 38 | 40/46 |
| `.cx .svc-card` | size, radius, pad | 650 × 300 | 698 × 307, 32, 24/48/24/24 |
| `.svc-card__title` / `__copy` | size | 29 / smaller | 32/40, 18/27 |
| `.svc-card__link` | size | 17 | 18/24, underlined |
| `.stat__icon` | size | 62 | 82 |
| `.stat__desc` | weight, colour | ink `.72` | Medium 16/24, `#5f5b55` |

### Product pages — `css/products.css`

| Selector | Property | Current | Target |
|---|---|---|---|
| `.ph` | min height | up to 680 | 618 |
| `.ph__title` | line height | 1.08 | 62px at 56 |
| `.ph__input:focus-within` | ring | yellow | `rgba(44,139,255,.22)` |
| `.pcat` | size | fluid | 592 × 346, image 576 × 251 |
| `.pcat__glyph`, `.pcat__arrow` | size | 30, 24 | 36, 31 |
| `.pcat__name`, `.pcat-sm__name` | size | max 21 | 24/30 |
| `.pcat-sm__arrow` | size | 24 | 31 |
| `.pcat:hover`, `.pcat-sm:hover` | background | `#ffdc3d` | `#e6bb00` |
| `.pcats__title` | line height | 1.2 | 40px at 32 |
| `.pcta__card` | radius, colour, alignment | 19, `#d6d6cc`, centred | 24, `#d5d5c9`, top and bottom |
| `.pcta__card--dark` | colour | `#1b1b1b`, copy white `.72` | `#181818`, copy white |
| `.pcta__title` | line height | 1.18 | 46px at 40 |
| `.pcta__copy` | size, colour | max 17, `.68` ink | 18/27, `rgba(25,33,52,.7)` |
| `.pcta__grid` | second column | 365 | 364 |
| `.chero` | height | up to 700 | 645 |
| `.chero__frame i`, `.cempty__dots i` | shape | circles | 6px squares, radius 1.3 |
| `.chero__shade` | background | blue gradients | black gradient `.6` |
| `.inv-filters` | radius, border, shadow | 10, `#e6e6e2`, shadow | 8, `#d5d5c9`, none until stuck |
| `.inv-more` | size | pad 0/20 | 164 wide, pad 0/12 |
| `.inv-filters__selects .inv-select` | width | 164 each | Location 170, Lead Time 168, Wattage 156 |
| `.inv-chip` | height | 28 | 48 |
| `.inv-head__title` | size | 20 | 24/30, `#00253e` |
| `.inv-sort .inv-select` | width | 224 | 152 |
| `.inv-table` header | height | 44 | 40 |
| `.inv-table` rows | height | 53 | 68 |
| `.inv-table-wrap` | border | `#e3e3df` | `#d5d5c9` |
| `.inv-maker` | size | 13 | 14/20, `#5d6276` |
| `.stock` | style | 22 high, tinted, bordered | 28 or 24 high, `#f0f1eb`, no border |
| `.stock--in` / `--eta` / `--out` | text | `#1f7a3a` / `#946200` / `#c0362c` | `#137a4d` / `#8a6100` / `#c2341f` |
| `.inv-modal__close` | size | 32 | 48 |
| `.inv-group__list` | gap | 4/12 | 16/12 |
| `.inv-range` handle, track | size, colour | 28 `#2c63d6`, 6 | 20 `#0b63ce`, 4. The 28 also appears in the track height and in `calc(100% + 28px)`; change them together or the handles drift |
| `.inv-range__field` | height | 56 | 48 |
| `.cempty__card` | radius, text | 20, white | 24, black |
| `.cempty__links a` | height, font, hover | 44, 13, yellow | 54, 14/20, `#f0f1eb` |
| `.cempty__links` | gap | 12 | 16 |
| `.pdh`, `.pcrumbs` | text | white | black |
| `.pspec .stock--out` | background | `#d53b2d` | `#c2341f` |
| `.pdi-table td` | height, font | 59, 15 | 60, 16/24 |
| `.pds__card dl div` | padding, lines | 14/0, line above every row | 12/0, `#d5d5c9` lines between rows only |
| `.pds__grid`, `.pdr__grid` | gap | 17 | 16 |
| `.pdr` | background | `#1b1b1b` | `#181818`, including its fade gradients |
| `.rcard` | radius, border | 12, none | 16, `#d5d5c9` |
| `.rcard__title` | size | max 22 | 24/30 |
| `.rcard__specs` | dividers | `#e6e6e2` | `#d5d5c9` |
| Focus rings | colour | `rgba(47,140,255,…)` | `rgba(44,139,255,.22)` |

### Mobile, all pages except Home
There's no equivalent of `home-mobile.css` yet. Nav, menu, buttons, pills, CTA cards and footer can be shared: move those rules into a common mobile file rather than copying them five times. Then add the page specifics from section 10.

Load it after the other stylesheets, and keep everything inside `@media (max-width: 900px)`.

---

## 12. Open decisions and known gaps

Don't settle these silently. Each needs an answer from the design team or a change outside CSS.

| # | Item | Until decided |
|---|---|---|
| 1 | **Gilroy Regular is missing.** Figma uses it for all body text | Keep Medium |
| 2 | **Two button fonts.** Figma still has older JetBrains Mono buttons on the Overview hero, "Load More", "Show results" and the CTA banners; the design system button is Geist Mono | Use Geist Mono everywhere |
| 3 | **Sourcing card text is white** in the current Figma screens, on desktop and mobile. On Power Blue that's 3.36:1, and the agreed rule is black | Use black |
| 4 | **Product Detail nav.** Decided: black. Done on desktop by setting `data-nav-theme="plain"` on the hero in `product.html` | Mobile stays white until that page's mobile version is restyled |
| 5 | **Home nav over the category photos.** Figma says Glass; the prototype stays Solid | Leave, needs an attribute or JS change |
| 6 | **Services nav when scrolling back up** stays dark over the photos. This is a bug in the nav logic | Leave, needs a JS fix |
| 7 | **Blue compare card radius** is 24 in Figma, but the animation uses 22 | Keep 22, or change `R` in both JS files |
| 8 | **Mobile sticky filter bar** exists in Figma only | Don't add |
| 9 | **`solar/` headings have no mobile size** in Figma | Use the `sm/` sizes in section 10 |
| 10 | **Overview mobile** uses 20px margins and different type | Use 24px and the standard sizes |
| 11 | **Footer height varies:** legal links are 12 apart on most pages, 32 on Product Detail | Use 12, with 48px tap areas where they fit |
| 12 | **Breadcrumb on Category** was a tab row in an earlier Figma version | Use the breadcrumb |
| 13 | **Blue in HTML:** `#2f8cff` is written into SVGs and the theme colour in all five HTML files | Leave, or approve replacing it with `#2c8bff` |

---

## 13. Order of work and checks

### Order
1. Copy the project folder as a backup. It isn't under version control.
2. Fonts and tokens (section 2). Check every page still loads and animates.
3. Shared components in `style.css`: type, buttons, pills, nav, footer.
4. Desktop pages one at a time: Home, Services, Overview, Category, Product Detail.
5. Mobile: shared rules first, then each page.
6. Accessibility pass.

### Prompt for an AI coding tool
> Read `DESIGN-SYSTEM.md`. Restyle `[page]` to match its spec at 1440px and 375px. Change CSS only. Follow every rule in section 1: no changes to copy, HTML structure, class names, `data-*` attributes, IDs or JavaScript, and no changes to animation properties. Use the tokens, not raw values. For anything in section 12, use the "Until decided" column. When finished, list what you changed and anything that couldn't match.

### Checks after each page
- [ ] At 1440 and 375, compare a screenshot with the Figma frame, section by section
- [ ] Measured sizes match: heading size and line height, section padding, card size, radius
- [ ] Also look at 1100, 901, 900 and 600 for broken layouts
- [ ] Text, links and images are identical to before
- [ ] Every animation still runs: hero, pinned sections, card split, stats, category list, carousel, page transitions
- [ ] No pinned section jumps or overlaps when scrolling down **and** back up
- [ ] Nav changes background at the right sections
- [ ] Hover, focus, selected and disabled states match section 8
- [ ] Filters, search, sort, chips, modal and "Load more" still work
- [ ] The page works with reduced motion turned on
- [ ] Interactive elements are at least 48px tall
- [ ] No console errors, no sideways scrolling on mobile

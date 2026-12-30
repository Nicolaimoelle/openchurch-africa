# 8.5+ Rating UX Rulebook & Playbook — OpenChurch Worldwide & Pater Noster

**Standard:** Danish Master Shell / Bang & Olufsen / Porsche Architectural Restraint — *fewer things on screen at once, each crafted to feel calm, dignified, fast on 2G/3G, and effortless on a `390×780` phone.*

**Hard Ship Gate:** Every page (`/`, `/new`, `/c/:slug`, `?lite=1`) must be verified in a real browser at **`390×780` (mobile-first)** and **`1440×900` (desktop)** and score **overall ≥ 8.5 / 10** with **no single dimension below 8.0 / 10**.

---

## 1. The 10 Non-Negotiable UX Laws

1. **One Primary Intent Per Screen:**
   - `/` finds or launches a free church website; `/new` confirms & creates it in 20 seconds; `/c/:slug` welcomes visitors and members with dignity. Never expose internal `/admin` links in public hero CTAs.
2. **Strict `390×780` First-Viewport Budget:**
   - Sticky top headers MUST be a **single row `≤ 64px` tall** (`flex-wrap: nowrap`) on a `390px` phone — never wrapping 3–4 buttons into a `200px+` stack.
3. **Solid Opaque Sticky Bars & Safe Dock Clearance:**
   - Sticky headers (`.hd`, `.site-header`) and the mobile bottom dock (`.md`) MUST use **100% opaque surface fills** with crisp hairline borders so underlying headings and text never bleed through.
   - Anchor jumps (`scroll-margin-top ≥ 88px`) and page bottoms (`padding-bottom ≥ 108px` on mobile) must never leave tabs or buttons hidden under the dock.
4. **Zero Duplicate Pills or Competing CTAs Above the Fold:**
   - Show the live local-time service status once cleanly in the top bar (`.ub #sunday-countdown`) and inside the structured Hero Key-Facts row (`#hero-pulse`) — never as a second floating biscuit pill above `<h1>`.
   - On mobile `/c/:slug`, let the fixed bottom dock (`.md`) own `Call/Find Us`, `WhatsApp`, `Prayer`, and `Visit` so the top sticky bar displays the church name & city cleanly without text collisions.
5. **Zero Dashed Placeholders or Empty Section Clutter:**
   - **Banned:** `border: dashed` empty photo slots (`Photo Slot 01/02/03`) on public visitor pages. When `photos.length === 0`, omit the public gallery section completely (pastors upload photos inside `/manage/:slug`). When `sermons.length === 0`, omit the empty Sermons panel so newly claimed churches look complete and dignified immediately.
6. **Zero `opacity: 0` Scroll-Hiding:**
   - Public church sections render at `opacity: 1` immediately so fast scrolling and anchor jumps (`#visit`, `#prayer`) never flash blank space.
7. **Smart Pre-Fill Progressive Disclosure on `/new`:**
   - When a pastor arrives pre-filled from `"Get Free Website →"` (`?name=...&city=...&country=...`), open at the top of `/new` with a clear confirmation banner and collapse `#claim-finder` into a quiet `<details>` toggle (*"Looking for a different church? Search directory"*).
   - Lock 2-column form labels to a consistent single-line baseline and group optional enrichment fields cleanly so claiming takes 15–20 seconds.
8. **Responsive CSS Cascade Discipline:**
   - Mobile `@media (max-width: 980px)` and `@media (max-width: 680px)` rules MUST appear **after** all conditional CSS modules (`CSS_CANDLES`, `CSS_PHOTOS`, `CSS_GIVING_QR`, `CSS_CUSTOM_BLOCKS`) so 2-column grids like `#prayer .sng` always collapse cleanly to `1fr` with `0px` horizontal overflow at `390px`.
9. **Hard Truth, Data Purity & Safety Rules:**
   - Never fabricate service times, pastor names, or giving numbers (`OPEN_CHURCH_GLOBAL_PLAYBOOK.md`). Exclude Tier-1 persecution-risk countries from public pickers, redact protected Tier-1 draft locations, and serve only verified deduplicated Christian places of worship in the directory.
10. **Dual-Phone Weight & Zero-Error Floor:**
    - Modern Smartphone HTML **`≤ 45 KB`** (0 external Google Fonts, inline SVG `<symbol>` sprite), Old Nokia / 2G Lite **`≤ 4 KB`** (`0 KB` JS, `0` images), `0px` horizontal overflow, and `0` console/favicon `404` errors.

---

## 2. 8-Dimension `8.5 / 10` Ship-Gate Checklist

1. **First-3-Second Calm & Fold (`390×780`)** — single-row `≤ 64px` header; hero CTAs visible without scrolling past stacked nav bars.
2. **Intent Separation & IA** — zero `/admin` hero buttons; curated live church showcase; focused 20-second `/new` flow.
3. **Opaque Chrome & Overlap Safety** — `100%` opaque header & mobile dock; zero text bleed-through or dock occlusion on `#visit`.
4. **Typography & Baseline Rhythm** — zero colliding header subtitles; 2-column inputs baseline-locked; non-truncating selects/placeholders.
5. **Progressive Disclosure** — pre-filled `/new` collapses `#claim-finder`; optional fields grouped cleanly; single-row horizontal country chip rail.
6. **Visual Dignity** — zero `dashed` empty photo slots; zero duplicate biscuit pills; zero `opacity: 0` hidden sections.
7. **Data & Safety Purity** — purified church leads shard; zero fabricated times/giving; persecution-risk safety enforced.
8. **Technical & Responsive Craft** — `0px` horizontal overflow on `#prayer` and all sections; `0` console/404 errors; `≤ 45 KB` Modern / `≤ 4 KB` Lite; all Vitest suites green.

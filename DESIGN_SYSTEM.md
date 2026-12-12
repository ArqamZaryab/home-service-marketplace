# TRIONN-Inspired Monochrome Editorial Design System (Home Service Marketplace)

## 1. Exact Color Palette (Strict Neutral Contrast — No Drop Shadows)
- **Canvas Primary:** `#0C0C0C` (Deep Charcoal)
- **Canvas Deep / Header:** `#040508` (Near Black)
- **Elevated Tonal Surface:** `#141414` / `#1A1A1A` (No harsh drop shadows; use tonal layering + 1px `#434343`/30 hairlines)
- **Strong Headings & Primary CTA Fill:** `#FFFFFF` (Pure White, with `#000000` ink on white buttons)
- **Primary Body Text:** `#D8D8D8` (Silver)
- **Secondary Text / Hairlines / Borders:** `#434343` (Graphite)
- **Semantic Marketplace Dots ONLY:** Subtle 6px status dots (`#22C55E` Available, `#F59E0B` Busy, `#EF4444` Unavailable) — keep the rest of the UI 100% monochrome.

## 2. Typography Scale (Google Fonts)
- **Display / Headlines:** `Familjen Grotesk` (weight 400–600)
  - Hero H1: `clamp(3rem, 7vw, 5.625rem)` (90px desktop / 46px mobile), line-height `0.9`, tracking `-0.06em`
  - Section H2: `clamp(2rem, 5vw, 4.5rem)`, line-height `0.95`, tracking `-0.06em`
  - Sub-headings H3: `1.5rem–2rem`, line-height `1.05`, tracking `-0.04em`
- **Body / UI:** `Inter` (clean fallback for Neue Haas), `14.5px–16px`, weight 400
- **Metadata / Badges / KPIs / Timestamps:** `Martian Mono`, `12px–13px`, tracking `-0.04em`, uppercase

## 3. Surfaces & Geometry
- **Border Radius:** Crisp `7px` (`rounded-[7px]`) on cards/inputs, full pill (`rounded-full`) on primary CTAs and filter tabs.
- **Anti-Box Rule:** Never use heavy shadows or traditional white boxed cards. Use flat tonal `#141414` surfaces with `1px solid rgba(255,255,255,0.08)` hairlines that brighten to `rgba(255,255,255,0.28)` on hover.

## 4. Motion & Animation Rules (Snappy, Never Sluggish)
- **Interface Transitions:** Fast and decisive (`0.3s` to `0.5s`, cubic-bezier `[0.19, 1, 0.22, 1]`).
- **Signature TRIONN Interactions:**
  1. **Scroll Text Reveal:** Oversized headlines unmask line-by-line on scroll.
  2. **Infinite Kinetic Marquee:** Continuous horizontal ticker (`PLUMBING ✦ ELECTRICAL ✦ CARPENTRY ✦ PAINTING ✦ CLEANING ✦ REPAIRS`).
  3. **Minimal Slide-Out Navigation Panel:** Clean full-height dark overlay drawer for navigation.
  4. **Floating Frameless Showcase Cards:** Edge-to-edge editorial rows/cards with smooth image/avatar scale (`1.04`) and magnetic CTA hover.
  5. **Interactive Hover Lines:** Horizontal 1px graphite divider lines that illuminate and subtly flex/expand when hovered across list items (Categories, Providers, Requests).

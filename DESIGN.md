# Bi·lingual Subjects — Design Context

## Product intent

A single bilingual subject atlas for secondary-school learners and teachers. The page's one job is to make cross-disciplinary terminology easy to browse, search, hear, and save without jumping between separate subject pages.

## Visual direction

**Concept:** Saturn learning console. This page is the destination behind the existing “Bi-lingual Subjects / Saturn” planet on Teacher Shirley's space-themed home screen. It should feel like opening one focused learning console, not entering another marketing landing page.

**Signature:** Saturn appears once as the first-level destination identity. Inside the page, the subject switcher is a compact, flat index strip with editorial colour rules and subject codes—never another set of planets. Selecting a subject changes the catalogue in place; it never opens a separate subject page.

**Palette:**

- Deep space `#070B25`
- Orbit navy `#0D1235`
- Console panel `#141A3A`
- Interface cyan `#4EE6F4`
- Saturn amber `#F3B43F` (the Bi-lingual Subjects planet identity, not a general action colour)
- Reading surface `#F4F6FB`
- Discipline accents: aqua `#87D9CE`, violet `#9286E8`, orange `#FF895E`, rose `#E491A8`, blue `#70AEE8`, gold `#E2B54B`, green `#69AD80`

**Typography:** Bricolage Grotesque for controls and English display text; Noto Serif TC for Chinese display text and meanings. Both have intentional fallbacks for offline rendering.

**Layout:** Compact 150px mission strip → flat subject index → searchable catalogue. The two deep-dive tools live beside search as small utilities, not a separate promotional section. Mobile turns the subject index into a horizontal scroller and keeps content immediately below it.

## Interaction contract

- Search covers English terms, Chinese meanings, category labels, and both example sentences.
- Search is IME-safe, debounced, clearable, and reflected in the URL.
- Subject selection, saved-only state, and search state are restorable from the URL.
- Favourites persist locally in the browser.
- Term pronunciation uses the browser's English speech synthesis.
- Results use explicit “Show more” pagination rather than infinite scrolling.
- Loading, error, empty, and no-result states preserve the content panel's footprint.
- Motion is transform/opacity only and respects reduced-motion preferences.

## Runtime token ownership

All normative visual tokens live in `:root` in `styles.css`; this document describes intent and stable values. Subject colours are declared once in `SUBJECTS` in `app.js` because they are also data used by rendering.

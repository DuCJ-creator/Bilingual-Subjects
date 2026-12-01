# Bi·lingual Subjects — Design Context

## Product intent

A single Saturn portal for secondary-school learners and teachers. Its job is to keep eight complete bilingual subject studios under one URL while preserving each studio's original visual identity, subject-specific tools, search, flashcards, audio, and saved items.

## Visual direction

**Concept:** Saturn learning portal. This page is the destination behind the existing “Bi-lingual Subjects / Saturn” planet on Teacher Shirley's space-themed home screen. Saturn owns only the first-level portal identity; each selected discipline opens into its own established design world.

**Signature:** Saturn appears once as the first-level destination identity. Inside the page, a compact flat index strip switches a single content stage among eight original subject studios—DNA and taxonomy for Biology, laboratory and periodic-table tools for Chemistry, concept branches for Mathematics, the literary atelier for Language Arts, and the corresponding native worlds for the other disciplines.

**Palette:**

- Deep space `#070B25`
- Orbit navy `#0D1235`
- Console panel `#141A3A`
- Interface cyan `#4EE6F4`
- Saturn amber `#F3B43F` (the Bi-lingual Subjects planet identity, not a general action colour)
- Reading surface `#F4F6FB`
- Discipline accents: aqua `#87D9CE`, violet `#9286E8`, orange `#FF895E`, rose `#E491A8`, blue `#70AEE8`, gold `#E2B54B`, green `#69AD80`

**Typography:** Bricolage Grotesque for controls and English display text; Noto Serif TC for Chinese display text and meanings. Both have intentional fallbacks for offline rendering.

**Layout:** Compact mission strip → flat subject index → one seamless subject stage. The selected studio is shown within the same portal and URL; mobile turns the subject index into a horizontal scroller and keeps the active studio immediately below it.

## Interaction contract

- Subject selection is reflected in the portal URL and supports browser Back/Forward.
- Arrow keys, Home, and End move through the subject tablist using the expected tab keyboard model.
- The active studio loads in the same content stage; users never need to open eight separate browser pages.
- Each original studio continues to own its subject-specific search, favourites, flashcards, audio, category navigation, and specialist tools.
- Loading and error states preserve the subject stage's footprint and provide a bounded retry.
- The same-origin stage expands to the active studio's content height so the portal keeps one document-scrolling experience.
- Motion respects reduced-motion preferences.

## Runtime token ownership

Portal-level visual tokens live in `:root` in `styles.css`; this document describes intent and stable values. Subject index colours are declared once in `SUBJECTS` in `app.js` because they are navigation data. Each preserved subject HTML file owns its established internal design tokens and interactions.

# Remotion Slide Master

Shared Design System for presentations — define slide masters, design tokens, and deck structures, then export CSS + JSON for use in reveal.js, Remotion, or any HTML-based presentation tool.

## Setup

```bash
pnpm install
pnpm dev
```

Open `http://localhost:5173`

## Screens

### Master (`#/master`)
Design token editor with real-time slide preview.
- Edit colors, typography, spacing, radius tokens
- Configure header/footer frames (tag, title, subtitle, borders)
- Select and preview 4 layouts (Header/Body/Footer, Title Only, Two Column, Blank Canvas)
- Per-layout token overrides with cascade (global → layout default → user override)

### Deck (`#/deck`)
Slide deck authoring with structure preview.
- Add/delete/reorder slides
- Select layout per slide
- Fill content slots (fixed text) and prompt slots (AI generation instructions)
- Real-time preview with placeholder display

## Export

### Master Export (top nav → Export)
- **All Layouts** — Full CSS with layout variants + token overrides
- **Current** — Resolved CSS for selected layout
- **Variables** — CSS custom properties only

### Deck Export (top nav → Export on Deck screen)
- **Integrated** — master config + CSS + slides (content/prompts separated) + markdown guide
- **Master Only** — master config + CSS
- **Deck Only** — slides + validation issues

## Consumer Usage

```html
<style>/* Exported CSS from Master */</style>

<div class="layout-header-body-footer">
  <div class="slide">
    <div class="slide-header">
      <span class="badge">TAG</span>
      <h1>Title</h1>
    </div>
    <div class="slide-body">
      <p>Content</p>
    </div>
    <div class="slide-footer">
      <p>Left</p>
      <p>Right</p>
    </div>
  </div>
</div>
```

Available layout classes: `layout-header-body-footer`, `layout-title-only`, `layout-two-column`, `layout-blank-canvas`

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start dev server (Vite) |
| `pnpm build` | Production build |
| `pnpm test` | Run tests (Vitest) |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | TypeScript check |

## Tech Stack

React 19 · Vite 8 · TypeScript 5.8 · Zod · Vitest · ESLint · Prettier · Husky

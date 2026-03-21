# Slide Master

Shared Design System for presentations — define slide masters, design tokens, and deck structures, then export CSS + JSON for use in reveal.js, Remotion, or any HTML-based presentation tool.

## Project Structure

```
slide-master/
├── studio/              # React app (design token + deck editor)
│   ├── src/
│   ├── e2e/
│   └── index.html
├── reveal-skills/       # Claude Code skills for reveal.js output
│   ├── studio/          # Open Studio editor
│   ├── scaffold/        # Generate reveal.js HTML + CSS
│   ├── fill/            # Fill AI placeholders with content
│   ├── enhance/         # Add charts, animations, transitions
│   ├── check/           # Detect slide overflow
│   ├── review/          # Screenshot & visual review
│   └── edit/            # Browser text editing server
├── references/          # Shared CSS overrides
├── .claude-plugin/      # Plugin manifest
└── (build configs)      # vite, vitest, playwright, tsconfig, eslint
```

## Setup

```bash
cd studio
pnpm install
pnpm dev        # Start dev server (Vite)
pnpm build      # Production build → dist/
pnpm test       # Run tests (Vitest)
pnpm lint       # ESLint
pnpm typecheck  # TypeScript check
```

Open `http://localhost:5173`

## Studio

### Master (`#/master`)
Design token editor with real-time slide preview.
- Edit colors, typography, spacing, radius tokens
- Configure header/footer frames (tag, title, subtitle, borders)
- Select and preview 4 layouts (Header/Body/Footer, Title Only, Two Column, Blank Canvas)
- Per-layout token overrides with cascade (global -> layout default -> user override)

### Deck (`#/deck`)
Slide deck authoring with structure preview.
- Add/delete/reorder slides
- Select layout per slide
- Fill content slots (fixed text) and prompt slots (AI generation instructions)
- Real-time preview with placeholder display

### Save
Project file format: `{ master, deck, css }` — CSS is auto-generated on save.
Chrome/Edge only (File System Access API).

---

## Skill Workflow

```
/slide-master:studio     → Studio editor open
         |
  Save project file (.json)
         |
/slide-master:scaffold   → HTML + CSS scaffold generation
         |
/slide-master:fill       → Fill AI placeholders with content
         |
/slide-master:enhance    → Charts, animations, transitions
         |
/slide-master:check      → Overflow detection
         |
/slide-master:review     → Screenshot review
         |
/slide-master:edit       → Browser text editing
```

### `/slide-master:scaffold`

```
/slide-master:scaffold slide-project.json 출력은 ./presentation/
```

Generates `index.html` + `styles.css` from the project file.
- content fields -> direct HTML
- prompt fields -> `<!-- AI: prompt -->` comment placeholders
- narration -> `<aside class="notes">`

### `/slide-master:fill`

Replaces `<!-- AI: ... -->` placeholders with actual HTML content.

Available CSS classes: `.card`, `.badge`, `.slide-grid-2`, `.slide-grid-3`, `.text-lg`~`.text-3xl`, `.text-muted`, `.text-center`, `.font-bold`, `.footnote`

### `/slide-master:enhance`

```
/slide-master:enhance <instructions>
```

| Feature | Description |
|---------|-------------|
| Fragment | Progressive reveal (fade-in, fade-up, highlight-*) |
| Auto-Animate | Smooth transitions via data-id matching |
| Transition | Per-slide effects (fade, slide, zoom) |
| Background | Solid, gradient, or image |
| Chart.js | bar, line, pie, doughnut, radar, scatter |
| Speaker Notes | Press S for speaker view |
| Code Highlight | Syntax highlighting with line stepping |

### `/slide-master:check`

Puppeteer-based overflow detection. Reports per-slide measurements.

### `/slide-master:review`

Screenshot all slides via decktape. Visual validation checklist.

### `/slide-master:edit`

Browser-based text editor. Click to edit, Save to persist, Ctrl+C to stop.

---

## Presentation Controls

| Key | Action |
|-----|--------|
| `<-` `->` | Navigate slides |
| `Space` | Next (including fragments) |
| `S` | Speaker view |
| `F` | Fullscreen |
| `Esc` | Slide overview |

## Tech Stack

React 19 . Vite 8 . TypeScript 5.8 . Zod . Vitest . Playwright . ESLint . Prettier . Husky

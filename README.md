# Slide Master

Shared Design System for presentations — define slide masters, design tokens, and deck structures, then export to reveal.js, Remotion, or any HTML-based presentation tool.

## Repositories

| Repo | Description | Install |
|------|-------------|---------|
| **slide-master** (this) | Master repo with submodules | `git clone --recurse-submodules` |
| **slide-master-studio** | React editor for design tokens + decks | `cd studio && pnpm dev` |
| **slide-master-reveal** | Claude Code plugin for reveal.js | `/plugin marketplace add bhcha/slide-master-reveal` |

## Quick Start

```bash
git clone --recurse-submodules <repo-url>
cd slide-master

# Studio development
cd studio && pnpm install && pnpm dev

# Sync studio build to reveal plugin
./scripts/sync-studio-dist.sh

# Test reveal plugin locally
cd reveal-skill && claude --plugin-dir .
```

## Workflow

```
Studio editor → Save project file (.json)
    ↓
/slide-master-reveal:scaffold → HTML + CSS
    ↓
/slide-master-reveal:fill → AI content
    ↓
/slide-master-reveal:enhance → Charts, animations
    ↓
/slide-master-reveal:check → Overflow detection
    ↓
/slide-master-reveal:review → Screenshot review
```

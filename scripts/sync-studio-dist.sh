#!/bin/bash
# Build studio and copy dist to reveal-skill plugin
set -e

cd "$(dirname "$0")/../studio"
pnpm build
rm -rf ../reveal-skill/skills/studio/dist/
cp -r dist/ ../reveal-skill/skills/studio/dist/
echo "✓ Studio dist synced to reveal-skill/skills/studio/dist/"

import React from 'react'

import type { SlideTokens } from '@/features/design-token/model'
import { ShowcaseSlideBody } from '@/features/slide-master/ui/ShowcaseSlideBody'
import type {
  BlankCanvasSlots,
  HeaderBodyFooterSlots,
  LayoutDefinition,
  TitleOnlySlots,
  TwoColumnSlots,
} from './types'

import { BlankCanvasLayout } from '../ui/BlankCanvas/BlankCanvasLayout'
import { HeaderBodyFooterLayout } from '../ui/HeaderBodyFooter/HeaderBodyFooterLayout'
import { TitleOnlyLayout } from '../ui/TitleOnly/TitleOnlyLayout'
import { TwoColumnLayout } from '../ui/TwoColumn/TwoColumnLayout'

const v = (name: string) => `var(${name})`

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const registry = new Map<string, LayoutDefinition<any>>()

export function registerLayout<TSlots>(layout: LayoutDefinition<TSlots>) {
  registry.set(layout.id, layout)
}

export function getLayout<TSlots>(id: string): LayoutDefinition<TSlots> | undefined {
  return registry.get(id) as LayoutDefinition<TSlots> | undefined
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getAllLayouts(): LayoutDefinition<any>[] {
  return [...registry.values()]
}

// --- Helper for preview text nodes ---
function previewText(text: string, token: { color: string; fontFamily: string; fontSize: number; fontWeight: number; letterSpacing?: string; lineHeight?: number }): React.ReactNode {
  return React.createElement('p', {
    style: { color: token.color, fontFamily: token.fontFamily, fontSize: token.fontSize, fontWeight: token.fontWeight, letterSpacing: token.letterSpacing, lineHeight: token.lineHeight, margin: 0 },
  }, text)
}

// --- Register built-in layouts ---

registerLayout<HeaderBodyFooterSlots>({
  Component: HeaderBodyFooterLayout,
  buildPreviewSlots: (tokens: SlideTokens, frame, narrationBar, _tag, header, footer) => ({
    body: React.createElement(ShowcaseSlideBody, { tokens }),
    footer,
    footerBorderTop: frame.footer?.borderTop,
    header,
    headerBorderBottom: frame.header?.borderBottom,
    narrationBar,
  }),
  buildSlideSlots: ({ footer, frame, header, narrationBar, placeholderColor, slots, textNode, tokens, wrapPlaceholder }) => ({
    body: textNode(slots.bodyPrompt, 'Body content', {
      color: tokens.colors.text,
      fontFamily: tokens.typography.body.fontFamily,
      fontSize: tokens.typography.body.fontSize,
      fontWeight: tokens.typography.body.fontWeight,
    }),
    footer: wrapPlaceholder(footer, ['footerLeft', 'footerRight']),
    footerBorderTop: frame.footer?.borderTop,
    header: wrapPlaceholder(header, ['headerTag', 'headerTitle', 'headerSubtitle']),
    headerBorderBottom: frame.header?.borderBottom,
    narrationBar,
  }),
  exportCssVariant: () => '',
  exportHtmlExample: () => [
    '<div class="layout-header-body-footer">',
    '  <div class="slide">',
    '    <div class="slide-header">',
    '      <span class="badge">TAG</span>',
    '      <h1>Title</h1>',
    '      <p>Subtitle</p>',
    '    </div>',
    '    <div class="slide-body">',
    '      <p>Body content</p>',
    '    </div>',
    '    <div class="slide-footer">',
    '      <p>Left</p>',
    '      <p>Right</p>',
    '    </div>',
    '  </div>',
    '</div>',
  ].join('\n'),
  features: { footer: true, header: true, narrationBar: true },
  id: 'header-body-footer',
  label: 'Header / Body / Footer',
  slotSchema: [
    { key: 'headerTag', label: 'Header Tag', type: 'content' },
    { key: 'headerTitle', label: 'Header Title', type: 'content' },
    { key: 'headerSubtitle', label: 'Header Subtitle', type: 'content' },
    { key: 'bodyPrompt', label: 'Body', multiline: true, type: 'prompt' },
    { key: 'footerLeft', label: 'Footer Left', type: 'content' },
    { key: 'footerRight', label: 'Footer Right', type: 'content' },
    { key: 'narration', label: 'Narration', multiline: true, type: 'content' },
  ],
})

registerLayout<TitleOnlySlots>({
  Component: TitleOnlyLayout,
  buildPreviewSlots: (tokens: SlideTokens, _frame, narrationBar, tag) => ({
    narrationBar,
    subtitle: previewText('Subtitle text here', { ...tokens.typography.subheading, color: tokens.colors.textSecondary }),
    tag,
    title: previewText('Title Slide', { ...tokens.typography.heading, color: tokens.colors.text }),
  }),
  buildSlideSlots: ({ narrationBar, placeholderColor, slots, tag, textNode, tokens, wrapPlaceholder }) => ({
    narrationBar,
    subtitle: textNode(slots.subtitle, 'Subtitle', {
      color: tokens.colors.textSecondary,
      fontFamily: tokens.typography.subheading.fontFamily,
      fontSize: tokens.typography.subheading.fontSize,
      fontWeight: tokens.typography.subheading.fontWeight,
    }),
    tag: wrapPlaceholder(tag, ['headerTag']),
    title: textNode(slots.title, 'Title', {
      color: tokens.colors.text,
      fontFamily: tokens.typography.heading.fontFamily,
      fontSize: tokens.typography.heading.fontSize,
      fontWeight: tokens.typography.heading.fontWeight,
    }),
  }),
  defaultTokenOverrides: {
    typography: { heading: { fontSize: 72 } },
  },
  exportCssVariant: () => [
    `.layout-title-only .slide {`,
    `  grid-template-rows: 1fr;`,
    `}`,
    ``,
    `.layout-title-only .slide-body {`,
    `  align-content: center;`,
    `  justify-items: center;`,
    `  text-align: center;`,
    `}`,
  ].join('\n'),
  exportHtmlExample: () => [
    '<div class="layout-title-only">',
    '  <div class="slide">',
    '    <div class="slide-body">',
    '      <span class="badge">TAG</span>',
    '      <h1>Title</h1>',
    '      <p>Subtitle</p>',
    '    </div>',
    '  </div>',
    '</div>',
  ].join('\n'),
  features: { narrationBar: true },
  id: 'title-only',
  label: 'Title Only',
  slotSchema: [
    { key: 'headerTag', label: 'Tag', type: 'content' },
    { key: 'title', label: 'Title', type: 'content' },
    { key: 'subtitle', label: 'Subtitle', type: 'content' },
    { key: 'narration', label: 'Narration', multiline: true, type: 'content' },
  ],
})

registerLayout<TwoColumnSlots>({
  Component: TwoColumnLayout,
  buildPreviewSlots: (tokens: SlideTokens, frame, narrationBar, _tag, header, footer) => ({
    footer,
    footerBorderTop: frame.footer?.borderTop,
    header,
    headerBorderBottom: frame.header?.borderBottom,
    left: React.createElement(ShowcaseSlideBody, { tokens }),
    narrationBar,
    right: previewText('Right Column', { ...tokens.typography.body, color: tokens.colors.textMuted }),
  }),
  buildSlideSlots: ({ footer, frame, header, narrationBar, slots, textNode, tokens, wrapPlaceholder }) => ({
    footer: wrapPlaceholder(footer, ['footerLeft', 'footerRight']),
    footerBorderTop: frame.footer?.borderTop,
    header: wrapPlaceholder(header, ['headerTag', 'headerTitle', 'headerSubtitle']),
    headerBorderBottom: frame.header?.borderBottom,
    left: textNode(slots.leftPrompt, 'Left Column', {
      color: tokens.colors.text,
      fontFamily: tokens.typography.body.fontFamily,
      fontSize: tokens.typography.body.fontSize,
      fontWeight: tokens.typography.body.fontWeight,
    }),
    narrationBar,
    right: textNode(slots.rightPrompt, 'Right Column', {
      color: tokens.colors.text,
      fontFamily: tokens.typography.body.fontFamily,
      fontSize: tokens.typography.body.fontSize,
      fontWeight: tokens.typography.body.fontWeight,
    }),
  }),
  exportCssVariant: () => [
    `.layout-two-column .slide-body {`,
    `  display: grid;`,
    `  grid-template-columns: 1fr 1fr;`,
    `  gap: ${v('--slide-spacing-section-gap')};`,
    `}`,
  ].join('\n'),
  exportHtmlExample: () => [
    '<div class="layout-two-column">',
    '  <div class="slide">',
    '    <div class="slide-header">...</div>',
    '    <div class="slide-body">',
    '      <div>Left column</div>',
    '      <div>Right column</div>',
    '    </div>',
    '    <div class="slide-footer">...</div>',
    '  </div>',
    '</div>',
  ].join('\n'),
  features: { footer: true, header: true, narrationBar: true },
  id: 'two-column',
  label: 'Two Column',
  slotSchema: [
    { key: 'headerTag', label: 'Header Tag', type: 'content' },
    { key: 'headerTitle', label: 'Header Title', type: 'content' },
    { key: 'headerSubtitle', label: 'Header Subtitle', type: 'content' },
    { key: 'leftPrompt', label: 'Left Column', multiline: true, type: 'prompt' },
    { key: 'rightPrompt', label: 'Right Column', multiline: true, type: 'prompt' },
    { key: 'footerLeft', label: 'Footer Left', type: 'content' },
    { key: 'footerRight', label: 'Footer Right', type: 'content' },
    { key: 'narration', label: 'Narration', multiline: true, type: 'content' },
  ],
})

registerLayout<BlankCanvasSlots>({
  Component: BlankCanvasLayout,
  buildPreviewSlots: (tokens: SlideTokens, _frame, narrationBar) => ({
    content: React.createElement(ShowcaseSlideBody, { tokens }),
    narrationBar,
  }),
  buildSlideSlots: ({ narrationBar, slots, textNode, tokens }) => ({
    content: textNode(slots.contentPrompt, 'Content', {
      color: tokens.colors.text,
      fontFamily: tokens.typography.body.fontFamily,
      fontSize: tokens.typography.body.fontSize,
      fontWeight: tokens.typography.body.fontWeight,
    }),
    narrationBar,
  }),
  defaultTokenOverrides: {
    spacing: { pageX: 0, pageY: 0 },
  },
  exportCssVariant: () => [
    `.layout-blank-canvas .slide {`,
    `  grid-template-rows: 1fr;`,
    `  padding: 0;`,
    `}`,
    ``,
    `.layout-blank-canvas .slide-body {`,
    `  height: 100%;`,
    `  padding: ${v('--slide-spacing-page-x')};`,
    `}`,
    ``,
    `.layout-blank-canvas .slide-header,`,
    `.layout-blank-canvas .slide-footer {`,
    `  display: none;`,
    `}`,
  ].join('\n'),
  exportHtmlExample: () => [
    '<div class="layout-blank-canvas">',
    '  <div class="slide">',
    '    <div class="slide-body">Full content area</div>',
    '  </div>',
    '</div>',
  ].join('\n'),
  features: { narrationBar: true },
  id: 'blank-canvas',
  label: 'Blank Canvas',
  slotSchema: [
    { key: 'contentPrompt', label: 'Content', multiline: true, type: 'prompt' },
    { key: 'narration', label: 'Narration', multiline: true, type: 'content' },
  ],
})

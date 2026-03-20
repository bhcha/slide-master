import type { LayoutDefinition } from './types'
import type {
  BlankCanvasSlots,
  HeaderBodyFooterSlots,
  TitleOnlySlots,
  TwoColumnSlots,
} from './types'

import { BlankCanvasLayout } from '../ui/BlankCanvas/BlankCanvasLayout'
import { HeaderBodyFooterLayout } from '../ui/HeaderBodyFooter/HeaderBodyFooterLayout'
import { TitleOnlyLayout } from '../ui/TitleOnly/TitleOnlyLayout'
import { TwoColumnLayout } from '../ui/TwoColumn/TwoColumnLayout'

const v = (name: string) => `var(${name})`

const placeholderFor = (
  slots: Array<{ key: string; placeholder?: string }>,
  slotKey: string,
  fallback: string
) => slots.find((slot) => slot.key === slotKey)?.placeholder ?? fallback

export const builtInLayouts = [
  {
    Component: HeaderBodyFooterLayout,
    buildSlideSlots: ({ footer, frame, header, narrationBar, placeholderFor, slots, textNode, tokens, wrapPlaceholder }) => ({
      body: textNode(slots.bodyPrompt, placeholderFor('bodyPrompt', 'Body content'), {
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
    previewSlots: {
      bodyPrompt: 'Body content',
      footerLeft: 'Slide Master',
      footerRight: 'Token Showcase',
      headerTag: 'Preview',
      headerTitle: 'Slide Master Preview',
      headerSubtitle: 'Resolved tokens and frame',
    },
    shortLabel: 'Header',
    slotSchema: [
      { frameBinding: 'header.tag', key: 'headerTag', label: 'Header Tag', placeholder: 'Tag', type: 'content' },
      { frameBinding: 'header.title', key: 'headerTitle', label: 'Header Title', placeholder: 'Title', type: 'content' },
      { frameBinding: 'header.subtitle', key: 'headerSubtitle', label: 'Header Subtitle', placeholder: 'Subtitle', type: 'content' },
      { key: 'bodyPrompt', label: 'Body', multiline: true, placeholder: 'Body content', type: 'prompt' },
      { frameBinding: 'footer.left', key: 'footerLeft', label: 'Footer Left', placeholder: 'Footer Left', type: 'content' },
      { frameBinding: 'footer.right', key: 'footerRight', label: 'Footer Right', placeholder: 'Footer Right', type: 'content' },
      { frameBinding: 'narrationBar', group: 'narration', key: 'narration', label: 'Narration', multiline: true, placeholder: 'Narration', type: 'content' },
    ],
  } as LayoutDefinition<HeaderBodyFooterSlots>,
  {
    Component: TitleOnlyLayout,
    buildSlideSlots: ({ frame, narrationBar, placeholderFor, slots, tag, textNode, tokens, wrapPlaceholder }) => ({
      align: frame.header?.align ?? 'center',
      narrationBar,
      subtitle: 'subtitle' in slots
        ? textNode(slots.subtitle, placeholderFor('subtitle', 'Subtitle'), {
            color: tokens.colors.textSecondary,
            fontFamily: tokens.typography.subheading.fontFamily,
            fontSize: tokens.typography.subheading.fontSize,
            fontWeight: tokens.typography.subheading.fontWeight,
          })
        : null,
      tag: wrapPlaceholder(tag, ['headerTag']),
      title: 'title' in slots
        ? textNode(slots.title, placeholderFor('title', 'Title'), {
            color: tokens.colors.text,
            fontFamily: tokens.typography.heading.fontFamily,
            fontSize: tokens.typography.heading.fontSize,
            fontWeight: tokens.typography.heading.fontWeight,
          })
        : null,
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
    features: { header: true, headerBorder: false, narrationBar: true },
    id: 'title-only',
    label: 'Title Only',
    previewSlots: {
      headerTag: 'Preview',
      subtitle: 'Subtitle text here',
      title: 'Title Slide',
    },
    shortLabel: 'Title',
    slotSchema: [
      { frameBinding: 'header.tag', key: 'headerTag', label: 'Tag', placeholder: 'Tag', type: 'content' },
      { frameBinding: 'header.title', key: 'title', label: 'Title', placeholder: 'Title', type: 'content' },
      { frameBinding: 'header.subtitle', key: 'subtitle', label: 'Subtitle', placeholder: 'Subtitle', type: 'content' },
      { frameBinding: 'narrationBar', group: 'narration', key: 'narration', label: 'Narration', multiline: true, placeholder: 'Narration', type: 'content' },
    ],
  } as LayoutDefinition<TitleOnlySlots>,
  {
    Component: TwoColumnLayout,
    buildSlideSlots: ({ footer, frame, header, narrationBar, placeholderFor, slots, textNode, tokens, wrapPlaceholder }) => ({
      footer: wrapPlaceholder(footer, ['footerLeft', 'footerRight']),
      footerBorderTop: frame.footer?.borderTop,
      header: wrapPlaceholder(header, ['headerTag', 'headerTitle', 'headerSubtitle']),
      headerBorderBottom: frame.header?.borderBottom,
      left: textNode(slots.leftPrompt, placeholderFor('leftPrompt', 'Left Column'), {
        color: tokens.colors.text,
        fontFamily: tokens.typography.body.fontFamily,
        fontSize: tokens.typography.body.fontSize,
        fontWeight: tokens.typography.body.fontWeight,
      }),
      narrationBar,
      right: textNode(slots.rightPrompt, placeholderFor('rightPrompt', 'Right Column'), {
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
    previewSlots: {
      footerLeft: 'Slide Master',
      footerRight: 'Two Column',
      headerTag: 'Preview',
      headerTitle: 'Two Column Layout',
      headerSubtitle: 'Resolved tokens and frame',
      leftPrompt: 'Left Column',
      rightPrompt: 'Right Column',
    },
    shortLabel: 'Two Col',
    slotSchema: [
      { frameBinding: 'header.tag', key: 'headerTag', label: 'Header Tag', placeholder: 'Tag', type: 'content' },
      { frameBinding: 'header.title', key: 'headerTitle', label: 'Header Title', placeholder: 'Title', type: 'content' },
      { frameBinding: 'header.subtitle', key: 'headerSubtitle', label: 'Header Subtitle', placeholder: 'Subtitle', type: 'content' },
      { key: 'leftPrompt', label: 'Left Column', multiline: true, placeholder: 'Left Column', type: 'prompt' },
      { key: 'rightPrompt', label: 'Right Column', multiline: true, placeholder: 'Right Column', type: 'prompt' },
      { frameBinding: 'footer.left', key: 'footerLeft', label: 'Footer Left', placeholder: 'Footer Left', type: 'content' },
      { frameBinding: 'footer.right', key: 'footerRight', label: 'Footer Right', placeholder: 'Footer Right', type: 'content' },
      { frameBinding: 'narrationBar', group: 'narration', key: 'narration', label: 'Narration', multiline: true, placeholder: 'Narration', type: 'content' },
    ],
  } as LayoutDefinition<TwoColumnSlots>,
  {
    Component: BlankCanvasLayout,
    buildSlideSlots: ({ narrationBar, placeholderFor, slots, textNode, tokens }) => ({
      content: textNode(slots.contentPrompt, placeholderFor('contentPrompt', 'Content'), {
        color: tokens.colors.text,
        fontFamily: tokens.typography.body.fontFamily,
        fontSize: tokens.typography.body.fontSize,
        fontWeight: tokens.typography.body.fontWeight,
      }),
      narrationBar,
    }),
    defaultTokenOverrides: {
      spacing: { pageX: 72, pageY: 48 },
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
    previewSlots: {
      contentPrompt: 'Content',
    },
    shortLabel: 'Blank',
    slotSchema: [
      { key: 'contentPrompt', label: 'Content', multiline: true, placeholder: 'Content', type: 'prompt' },
      { frameBinding: 'narrationBar', group: 'narration', key: 'narration', label: 'Narration', multiline: true, placeholder: 'Narration', type: 'content' },
    ],
  } as LayoutDefinition<BlankCanvasSlots>,
] as Array<LayoutDefinition<any>>

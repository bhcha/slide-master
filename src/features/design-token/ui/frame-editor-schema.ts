import type { LayoutFeatures } from '@/features/layout-registry/model/types'
import type { FrameAlign, FrameConfig, FrameItemVariant } from '@/features/slide-master/model/types'

type FrameEditorPath = string[]

type FrameToggleField = {
  getChecked?: (frame: FrameConfig) => boolean
  getValue?: (frame: FrameConfig, checked: boolean) => boolean | { text: string; variant?: FrameItemVariant } | { text: string } | undefined
  indent?: number
  kind: 'toggle'
  label: string
  path: FrameEditorPath
  visibleWhen?: (frame: FrameConfig) => boolean
}

type FrameSegmentField = {
  indent?: number
  kind: 'segment'
  label: string
  getValue?: (frame: FrameConfig) => string
  options: ReadonlyArray<{ label: string; value: string }>
  path: FrameEditorPath
  visibleWhen?: (frame: FrameConfig) => boolean
}

type FrameSubsectionField = {
  kind: 'subsection'
  label: string
}

export type FrameEditorField =
  | FrameSegmentField
  | FrameSubsectionField
  | FrameToggleField

export type FrameEditorSection = {
  fields: FrameEditorField[]
  isVisible: (features: LayoutFeatures) => boolean
  title: string
}

const HEADER_ALIGN_OPTIONS: ReadonlyArray<{ label: string; value: FrameAlign }> = [
  { label: 'Center', value: 'center' },
  { label: 'Left', value: 'left' },
]

const FOOTER_ALIGN_OPTIONS: ReadonlyArray<{ label: string; value: FrameAlign }> = [
  { label: 'Between', value: 'left' },
  { label: 'Center', value: 'center' },
]

const TAG_VARIANT_OPTIONS: ReadonlyArray<{ label: string; value: FrameItemVariant }> = [
  { label: 'Badge', value: 'badge' },
  { label: 'Text', value: 'text' },
]

export const FRAME_EDITOR_SECTIONS: FrameEditorSection[] = [
  {
    fields: [
      {
        kind: 'segment',
        label: 'Align',
        getValue: (frame) => frame.header?.align ?? 'center',
        options: HEADER_ALIGN_OPTIONS,
        path: ['header', 'align'],
      },
      {
        kind: 'subsection',
        label: 'Visibility',
      },
      {
        kind: 'toggle',
        getChecked: (frame) => frame.header?.borderBottom !== false,
        getValue: (_, checked) => checked,
        label: 'Border',
        path: ['header', 'borderBottom'],
      },
      {
        getChecked: (frame) => !!frame.header?.tag,
        getValue: (frame, checked) => (checked ? { text: '', variant: frame.header?.tag?.variant ?? 'badge' } : undefined),
        kind: 'toggle',
        label: 'Tag',
        path: ['header', 'tag'],
      },
      {
        indent: 16,
        kind: 'segment',
        label: 'Style',
        getValue: (frame) => frame.header?.tag?.variant ?? 'badge',
        options: TAG_VARIANT_OPTIONS,
        path: ['header', 'tag', 'variant'],
        visibleWhen: (frame) => !!frame.header?.tag,
      },
      {
        getChecked: (frame) => !!frame.header?.title,
        getValue: (_, checked) => (checked ? { text: '' } : undefined),
        kind: 'toggle',
        label: 'Title',
        path: ['header', 'title'],
      },
      {
        getChecked: (frame) => !!frame.header?.subtitle,
        getValue: (_, checked) => (checked ? { text: '' } : undefined),
        kind: 'toggle',
        label: 'Subtitle',
        path: ['header', 'subtitle'],
      },
    ],
    isVisible: (features) => !!features.header,
    title: 'Header',
  },
  {
    fields: [
      {
        kind: 'segment',
        label: 'Align',
        getValue: (frame) => frame.footer?.align ?? 'left',
        options: FOOTER_ALIGN_OPTIONS,
        path: ['footer', 'align'],
      },
      {
        kind: 'subsection',
        label: 'Visibility',
      },
      {
        kind: 'toggle',
        getChecked: (frame) => frame.footer?.borderTop !== false,
        getValue: (_, checked) => checked,
        label: 'Border',
        path: ['footer', 'borderTop'],
      },
      {
        getChecked: (frame) => !!frame.footer?.left,
        getValue: (_, checked) => (checked ? { text: '' } : undefined),
        kind: 'toggle',
        label: 'Left',
        path: ['footer', 'left'],
      },
      {
        getChecked: (frame) => !!frame.footer?.right,
        getValue: (_, checked) => (checked ? { text: '' } : undefined),
        kind: 'toggle',
        label: 'Right',
        path: ['footer', 'right'],
      },
    ],
    isVisible: (features) => !!features.footer,
    title: 'Footer',
  },
  {
    fields: [
      {
        kind: 'subsection',
        label: 'Visibility',
      },
      {
        getChecked: (frame) => !!frame.narrationBar,
        getValue: (_, checked) => (checked ? { text: '' } : undefined),
        kind: 'toggle',
        label: 'Narration Bar',
        path: ['narrationBar'],
      },
    ],
    isVisible: (features) => !!features.narrationBar,
    title: 'Narration Bar',
  },
]

export function getVisibleFrameEditorSections(features: LayoutFeatures, frame: FrameConfig): FrameEditorSection[] {
  return FRAME_EDITOR_SECTIONS
    .filter((section) => section.isVisible(features))
    .map((section) => ({
      ...section,
      fields: section.fields.filter((field) => field.kind === 'subsection' || !field.visibleWhen || field.visibleWhen(frame)),
    }))
}

function getFrameEditorField(path: FrameEditorPath): FrameSegmentField | FrameToggleField | undefined {
  const pathKey = path.join('.')
  for (const section of FRAME_EDITOR_SECTIONS) {
    for (const field of section.fields) {
      if (field.kind !== 'subsection' && field.path.join('.') === pathKey) {
        return field
      }
    }
  }
  return undefined
}

export function getFrameEditorToggleChecked(frame: FrameConfig, path: FrameEditorPath): boolean {
  const field = getFrameEditorField(path)
  return field?.kind === 'toggle' && field.getChecked ? field.getChecked(frame) : false
}

export function getFrameEditorSegmentValue(frame: FrameConfig, path: FrameEditorPath): string {
  const field = getFrameEditorField(path)
  return field?.kind === 'segment' && field.getValue ? field.getValue(frame) : ''
}

export function getFrameEditorToggleValue(frame: FrameConfig, path: FrameEditorPath, checked: boolean): boolean | { text: string; variant?: FrameItemVariant } | { text: string } | undefined {
  const field = getFrameEditorField(path)
  return field?.kind === 'toggle' && field.getValue ? field.getValue(frame, checked) : checked
}

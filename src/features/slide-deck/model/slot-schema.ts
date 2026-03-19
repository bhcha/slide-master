export type SlotType = 'content' | 'prompt'

export type SlotFieldDef = {
  key: string
  label: string
  multiline?: boolean
  type: SlotType
}

export const layoutSlotSchema: Record<string, SlotFieldDef[]> = {
  'blank-canvas': [
    { key: 'contentPrompt', label: 'Content', multiline: true, type: 'prompt' },
    { key: 'narration', label: 'Narration', multiline: true, type: 'content' },
  ],
  'header-body-footer': [
    { key: 'headerTag', label: 'Header Tag', type: 'content' },
    { key: 'headerTitle', label: 'Header Title', type: 'content' },
    { key: 'headerSubtitle', label: 'Header Subtitle', type: 'content' },
    { key: 'bodyPrompt', label: 'Body', multiline: true, type: 'prompt' },
    { key: 'footerLeft', label: 'Footer Left', type: 'content' },
    { key: 'footerRight', label: 'Footer Right', type: 'content' },
    { key: 'narration', label: 'Narration', multiline: true, type: 'content' },
  ],
  'title-only': [
    { key: 'headerTag', label: 'Tag', type: 'content' },
    { key: 'title', label: 'Title', type: 'content' },
    { key: 'subtitle', label: 'Subtitle', type: 'content' },
    { key: 'narration', label: 'Narration', multiline: true, type: 'content' },
  ],
  'two-column': [
    { key: 'headerTag', label: 'Header Tag', type: 'content' },
    { key: 'headerTitle', label: 'Header Title', type: 'content' },
    { key: 'headerSubtitle', label: 'Header Subtitle', type: 'content' },
    { key: 'leftPrompt', label: 'Left Column', multiline: true, type: 'prompt' },
    { key: 'rightPrompt', label: 'Right Column', multiline: true, type: 'prompt' },
    { key: 'footerLeft', label: 'Footer Left', type: 'content' },
    { key: 'footerRight', label: 'Footer Right', type: 'content' },
    { key: 'narration', label: 'Narration', multiline: true, type: 'content' },
  ],
}

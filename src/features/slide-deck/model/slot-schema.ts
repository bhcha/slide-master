export type SlotFieldDef = {
  key: string
  label: string
  multiline?: boolean
}

export const layoutSlotSchema: Record<string, SlotFieldDef[]> = {
  'blank-canvas': [
    { key: 'contentPrompt', label: 'Content', multiline: true },
    { key: 'narration', label: 'Narration', multiline: true },
  ],
  'header-body-footer': [
    { key: 'headerTag', label: 'Header Tag' },
    { key: 'headerTitle', label: 'Header Title' },
    { key: 'headerSubtitle', label: 'Header Subtitle' },
    { key: 'bodyPrompt', label: 'Body', multiline: true },
    { key: 'footerLeft', label: 'Footer Left' },
    { key: 'footerRight', label: 'Footer Right' },
    { key: 'narration', label: 'Narration', multiline: true },
  ],
  'title-only': [
    { key: 'title', label: 'Title' },
    { key: 'subtitle', label: 'Subtitle' },
    { key: 'narration', label: 'Narration', multiline: true },
  ],
  'two-column': [
    { key: 'headerTag', label: 'Header Tag' },
    { key: 'headerTitle', label: 'Header Title' },
    { key: 'headerSubtitle', label: 'Header Subtitle' },
    { key: 'leftPrompt', label: 'Left Column', multiline: true },
    { key: 'rightPrompt', label: 'Right Column', multiline: true },
    { key: 'footerLeft', label: 'Footer Left' },
    { key: 'footerRight', label: 'Footer Right' },
    { key: 'narration', label: 'Narration', multiline: true },
  ],
}

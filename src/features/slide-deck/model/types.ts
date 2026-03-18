export type SlideEntry = {
  id: string
  layoutId: string
  slots: Record<string, string>
}

export type DeckConfig = {
  slides: SlideEntry[]
}

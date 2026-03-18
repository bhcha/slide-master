import { textSlideDefinitionSchema } from '@/features/design-token/model/schema'
import type { TextSlideDefinition } from './types'

type CreateTextSlideOptions = {
  body: string
  footer?: string
  header?: string
  id: string
  title: string
}

export const createTextSlide = ({
  body,
  footer,
  header,
  id,
  title,
}: CreateTextSlideOptions): TextSlideDefinition => {
  const slide: TextSlideDefinition = {
    content: {
      body,
      title,
    },
    frame: {
      footer: footer ? { text: footer } : undefined,
      header: header ? { text: header } : undefined,
    },
    id,
    layoutId: 'header-body-footer',
    type: 'text',
  }

  return textSlideDefinitionSchema.parse(slide) as TextSlideDefinition
}

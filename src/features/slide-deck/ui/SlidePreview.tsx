import type { MasterConfig } from '@/features/slide-master/model/types'
import { ResolvedSlidePreview } from '@/features/slide-master/ui/ResolvedSlidePreview'
import type { SlideEntry } from '../model/types'

type SlidePreviewProps = {
  masterConfig: MasterConfig
  slide: SlideEntry | undefined
}

export function SlidePreview({ masterConfig, slide }: SlidePreviewProps) {
  return <ResolvedSlidePreview masterConfig={masterConfig} slide={slide} />
}

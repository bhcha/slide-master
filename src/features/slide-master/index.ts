export { createSlideMaster } from './model/create-slide-master'
export { createSlideTheme } from './model/create-slide-theme'
export type { SlideThemeOverrides } from './model/create-slide-theme'
export { createTextSlide } from './model/create-text-slide'
export type {
  BaseSlideDefinition,
  FooterFrame,
  FrameAlign,
  FrameConfig,
  FrameItem,
  FrameItemVariant,
  FrameText,
  HeaderBodyFooterFrame,
  HeaderFrame,
  SlideDefinition,
  SlideMaster,
  SubtitleBar,
  TextSlideDefinition,
} from './model/types'
export { SlideMasterProvider, useSlideMaster } from './ui/SlideMasterProvider'
export { SlideRenderer } from './ui/SlideRenderer'

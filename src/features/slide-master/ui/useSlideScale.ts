'use client'

import { type RefObject, useEffect, useState } from 'react'

export function useSlideScale(
  containerRef: RefObject<HTMLElement | null>,
  slideWidth: number,
  slideHeight: number
): number {
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const update = () => {
      const padding = 48
      const availableW = container.clientWidth - padding
      const availableH = container.clientHeight - padding
      const scaleX = availableW / slideWidth
      const scaleY = availableH / slideHeight
      setScale(Math.min(scaleX, scaleY, 1))
    }

    update()

    const observer = new ResizeObserver(update)
    observer.observe(container)
    return () => observer.disconnect()
  }, [containerRef, slideWidth, slideHeight])

  return scale
}

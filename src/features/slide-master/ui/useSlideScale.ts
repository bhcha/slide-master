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
      const availableW = container.clientWidth
      const availableH = container.clientHeight
      const scaleX = availableW / slideWidth
      const scaleY = availableH / slideHeight
      setScale(Math.min(scaleX, scaleY))
    }

    update()

    const observer = new ResizeObserver(update)
    observer.observe(container)
    return () => observer.disconnect()
  }, [containerRef, slideWidth, slideHeight])

  return scale
}

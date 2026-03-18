import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import './globals.css'

export const metadata: Metadata = {
  title: 'Remotion Slide Master',
  description: 'Slide master system with reusable design tokens',
}

type RootLayoutProps = {
  children: ReactNode
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang='ko'>
      <body>{children}</body>
    </html>
  )
}


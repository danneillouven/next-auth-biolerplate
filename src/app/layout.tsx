import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Providers } from '@/app/providers'
import './globals.css'
export const metadata: Metadata = {
  title: 'Account Management',
  description: 'Authentication, users, roles, and permissions',
}
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers>
          <Suspense
            fallback={
              <p role="status" className="p-6">
                Loading...
              </p>
            }
          >
            {children}
          </Suspense>
        </Providers>
      </body>
    </html>
  )
}

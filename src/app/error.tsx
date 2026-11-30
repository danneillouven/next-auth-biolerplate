'use client'
import { Button } from '@/components/ui/button'
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4">
      <h1>Unable to load this page</h1>
      <p>The service may be temporarily unavailable.</p>
      <Button onClick={reset}>Retry</Button>
    </main>
  )
}

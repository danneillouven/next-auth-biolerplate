'use client'
import Link from 'next/link'
import { usePathname, useSearchParams, useRouter } from 'next/navigation'
import type { ComponentProps } from 'react'
export function AppLink({
  href,
  ...props
}: ComponentProps<'a'> & { href: string }) {
  return <Link href={href} {...props} />
}
export function useNavigation() {
  const pathname = usePathname()
  const params = useSearchParams()
  const router = useRouter()
  return {
    pathname,
    search: params.toString(),
    go: (href: string, replace = false) => {
      const destination = new URL(href, window.location.origin)
      if(destination.origin === window.location.origin && destination.pathname === pathname){
        if(replace)window.history.replaceState(null,'',href)
        else window.history.pushState(null,'',href)
      }else{
        replace ? router.replace(href) : router.push(href)
        router.refresh()
      }
    },
  }
}

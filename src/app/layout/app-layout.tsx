'use client'
import type { CSSProperties, ReactNode } from 'react'
import { useTheme } from 'next-themes'
import { LogOut, Moon, ShieldCheck, Sun, Users, KeyRound } from 'lucide-react'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { AppLink, useNavigation } from '@/app/navigation'
import { useAuthStore } from '@/store/auth.store'
import { logout } from '@/api/endpoints/auth.api'
import { Button } from '@/components/ui/button'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { can } from '@/lib/permissions'
import { getApiErrorMessage } from '@/lib/admin-page-helpers'
export function AppLayout({ children }: { children: ReactNode }) {
  const user = useAuthStore((s) => s.user)
  const navigation = useNavigation()
  const { theme, setTheme } = useTheme()
  const signout = useMutation({
    mutationFn: logout,
    onSuccess: () => navigation.go('/login', true),
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })
  const links = [
    { href: '/users', title: 'Users', permission: 'users.read', icon: Users },
    {
      href: '/permissions',
      title: 'Permissions',
      permission: 'permissions.read',
      icon: ShieldCheck,
    },
  ]
  const title =
    links.find((link) => navigation.pathname.startsWith(link.href))?.title ??
    (navigation.pathname === '/change-password' ? 'Change password' : 'Account')
  return (
    <SidebarProvider
      style={
        { '--sidebar-width': 'calc(var(--spacing) * 72)' } as CSSProperties
      }
    >
      <Sidebar variant="inset">
        <SidebarHeader className="border-b border-sidebar-border p-4">
          <AppLink href="/" className="flex items-center gap-3 font-semibold">
            <ShieldCheck className="size-7" />
            Account management
          </AppLink>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Administration</SidebarGroupLabel>
            <SidebarMenu>
              {!user?.changePassword &&
                links
                  .filter((link) => can(user, link.permission))
                  .map((link) => (
                    <SidebarMenuItem key={link.href}>
                      <SidebarMenuButton
                        asChild
                        isActive={navigation.pathname.startsWith(link.href)}
                      >
                        <AppLink href={link.href}>
                          <link.icon />
                          <span>{link.title}</span>
                        </AppLink>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={navigation.pathname === '/change-password'}
                >
                  <AppLink href="/change-password">
                    <KeyRound />
                    <span>Change password</span>
                  </AppLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="border-t border-sidebar-border p-4">
          <p className="truncate text-sm font-medium">
            {[user?.firstName, user?.middleName, user?.lastName]
              .filter(Boolean)
              .join(' ') || user?.email}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {user?.email}
          </p>
          <Button
            variant="ghost"
            className="justify-start"
            disabled={signout.isPending}
            onClick={() => signout.mutate()}
          >
            <LogOut />
            {signout.isPending ? 'Signing out...' : 'Log out'}
          </Button>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="h-svh overflow-hidden md:h-[calc(100svh-1rem)]">
        <div className="flex h-full flex-col overflow-y-auto">
          <header className="sticky top-0 z-20 flex h-(--header-height) shrink-0 items-center gap-3 border-b border-border/60 bg-background/95 px-4 backdrop-blur sm:px-6">
            <SidebarTrigger />
            <span className="h-4 w-px bg-border" />
            <h1 className="min-w-0 flex-1 truncate text-sm font-medium">
              {title}
            </h1>
            <Button
              size="icon"
              variant="ghost"
              aria-label="Toggle theme"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            >
              {theme === 'dark' ? <Sun /> : <Moon />}
            </Button>
          </header>
          <div className="flex-1 pb-2 md:pb-0">{children}</div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

"use client"

import * as React from "react"
import * as AvatarPrimitive from "@radix-ui/react-avatar"

import { cn } from "@/lib/utils"

function Avatar({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Root>) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      className={cn(
        "relative flex size-8 shrink-0 overflow-hidden rounded-full",
        className
      )}
      {...props}
    />
  )
}

function AvatarImage({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Image>) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn("aspect-square size-full", className)}
      {...props}
    />
  )
}

// One neutral tone for every fallback; applied after caller classes/styles so it always wins.
const FALLBACK_TONE = "bg-muted bg-none text-foreground/85 font-bold"

function AvatarFallback({
  className,
  style,
  children,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Fallback>) {
  const { backgroundColor: _backgroundColor, background: _background, ...restStyle } = style ?? {}

  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        "relative isolate flex size-full items-center justify-center overflow-hidden rounded-full",
        className,
        FALLBACK_TONE
      )}
      style={restStyle}
      {...props}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute -top-[22%] -left-[22%] -z-10 size-[62%] rounded-full bg-foreground/[0.045] animate-in fade-in-0 zoom-in-75 duration-700"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute -right-[18%] -bottom-[26%] -z-10 h-[62%] w-[95%] rounded-[60%_40%_0_0/70%_55%_0_0] bg-foreground/[0.055] animate-in fade-in-0 slide-in-from-bottom-2 duration-700"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-[30%] -left-[20%] -z-10 h-[45%] w-[70%] rounded-[50%_60%_0_0/60%_70%_0_0] bg-foreground/[0.035] animate-in fade-in-0 slide-in-from-bottom-1 duration-700"
      />
      {children}
    </AvatarPrimitive.Fallback>
  )
}

export { Avatar, AvatarImage, AvatarFallback }

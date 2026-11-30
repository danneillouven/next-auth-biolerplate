import * as React from "react"
import * as DialogPrimitive from "@radix-ui/react-dialog"
import { XIcon } from "lucide-react"

import { useIsMobile } from "@/hooks/use-mobile"
import { DialogRoot, useDialogClosingContent } from "@/components/ui/dialog-root"
import {
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import { staggerChildren } from "@/components/entity-view-styles"

const DialogContentContext = React.createContext({
  showCloseButton: true,
  isSheet: false,
})

/** Mobile dialogs render as sheets unless the content opts into `mobileLayout="dialog"`. */
function useIsDialogSheet() {
  return React.useContext(DialogContentContext).isSheet
}

function Dialog({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogRoot data-slot="dialog" {...props} />
}

function DialogTrigger({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn(
        "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-foreground/20 backdrop-blur-[3px] duration-200 dark:bg-background/70 motion-reduce:animate-none",
        className
      )}
      {...props}
    />
  )
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  mobileLayout = "sheet",
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  showCloseButton?: boolean
  /** "dialog" keeps short confirmations (two actions) centered on mobile instead of a sheet. */
  mobileLayout?: "sheet" | "dialog"
}) {
  const isMobile = useIsMobile()
  const content = useDialogClosingContent(children)
  const isSheet = isMobile && mobileLayout === "sheet"

  if (isSheet) {
    return (
      <SheetContent
        side="bottom"
        showCloseButton={false}
        className={cn("w-full! max-w-none! gap-0 bg-card [&>:not([data-slot])]:mx-4", className)}
        {...props}
      >
        <DialogContentContext.Provider value={{ showCloseButton, isSheet }}>
          {content}
        </DialogContentContext.Provider>
      </SheetContent>
    )
  }

  return (
    <DialogPortal data-slot="dialog-portal">
      <DialogOverlay className={cn(isMobile && "backdrop-blur-none")} />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        className={cn(
          "bg-card text-card-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=open]:slide-in-from-bottom-2 ease-out fixed top-[50%] left-[50%] z-50 flex min-h-40 max-h-[90vh] w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] flex-col overflow-hidden rounded-2xl border border-border/70 shadow-2xl shadow-black/10 duration-200 outline-none motion-reduce:animate-none sm:max-w-lg [&>:not([data-slot])]:mx-6",
          className
        )}
        {...props}
      >
        <DialogContentContext.Provider value={{ showCloseButton, isSheet }}>
          {content}
        </DialogContentContext.Provider>
      </DialogPrimitive.Content>
    </DialogPortal>
  )
}

function DialogHeader({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const { showCloseButton, isSheet } = React.useContext(DialogContentContext)

  if (isSheet) {
    return (
      <SheetHeader className="sticky top-0 z-10 shrink-0 border-b bg-inherit px-4 py-3" {...props}>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
          <div className={cn("min-w-0 space-y-1 text-left", className)}>
            {children}
          </div>
          {showCloseButton && (
            <SheetClose className="hover:bg-accent hover:text-accent-foreground -mr-1.5 inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-opacity hover:opacity-100 disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4">
              <XIcon />
              <span className="sr-only">Close</span>
            </SheetClose>
          )}
        </div>
      </SheetHeader>
    )
  }

  return (
    <div
      data-slot="dialog-header"
      className="sticky top-0 z-10 shrink-0 border-b border-border/60 bg-inherit px-6 py-4"
      {...props}
    >
      <div className="flex items-start gap-4">
        <div
          className={cn("min-w-0 flex-1 space-y-1 text-left", className)}
        >
          {children}
        </div>
        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            className="hover:bg-accent hover:text-accent-foreground -mt-1 -mr-2 inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-opacity hover:opacity-100 disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
          >
            <XIcon />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>
        )}
      </div>
    </div>
  )
}

const DialogBody = React.forwardRef<HTMLDivElement, React.ComponentProps<"div">>(
  ({ className, ...props }, ref) => {
    const isSheet = useIsDialogSheet()

    return (
      <div
        ref={ref}
        data-slot="dialog-body"
        className={cn(
          "min-h-0 flex-1 overflow-y-auto empty:hidden [&_[data-slot=field-group]]:gap-5",
          staggerChildren,
          isSheet ? "px-4 py-4" : "px-6 py-5",
          className
        )}
        {...props}
      />
    )
  }
)

DialogBody.displayName = "DialogBody"

function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  const isSheet = useIsDialogSheet()

  if (isSheet) {
    return (
      <SheetFooter
        data-slot="dialog-footer"
        className={cn("shrink-0 border-t bg-inherit pb-[max(1rem,env(safe-area-inset-bottom))]", className)}
        {...props}
      />
    )
  }

  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "sticky bottom-0 z-10 flex shrink-0 flex-row gap-2 border-t border-border/60 bg-muted/30 px-6 py-3 max-sm:*:flex-1 sm:justify-end",
        className
      )}
      {...props}
    />
  )
}

function DialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  const isSheet = useIsDialogSheet()

  if (isSheet) {
    return (
      <SheetTitle
        data-slot="dialog-title"
        className={cn("text-[17px] leading-tight font-semibold tracking-tight text-foreground", className)}
        {...props}
      />
    )
  }

  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("text-[17px] leading-tight font-semibold tracking-tight text-foreground", className)}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  const isSheet = useIsDialogSheet()

  if (isSheet) {
    return (
      <SheetDescription
        data-slot="dialog-description"
        className={cn("text-muted-foreground text-sm leading-snug", className)}
        {...props}
      />
    )
  }

  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn("text-muted-foreground text-sm leading-snug", className)}
      {...props}
    />
  )
}

function DialogSection({
  title,
  action,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"section">, "title"> & {
  title?: React.ReactNode
  action?: React.ReactNode
}) {
  return (
    <section
      data-slot="dialog-section"
      className={cn("space-y-3 border-t border-border/60 pt-5 first:border-t-0 first:pt-0", className)}
      {...props}
    >
      {(title || action) && (
        <div className="flex items-center justify-between gap-3">
          {title && <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{title}</h3>}
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

function DetailList({ className, ...props }: React.ComponentProps<"dl">) {
  return (
    <dl
      data-slot="detail-list"
      className={cn("grid gap-x-6 gap-y-4 sm:grid-cols-2", className)}
      {...props}
    />
  )
}

function DetailItem({
  label,
  className,
  valueClassName,
  children,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  label: React.ReactNode
  valueClassName?: string
  children?: React.ReactNode
}) {
  return (
    <div data-slot="detail-item" className={cn("min-w-0 space-y-1", className)} {...props}>
      <dt className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">{label}</dt>
      <dd className={cn("text-sm font-medium break-words text-foreground", valueClassName)}>
        {children}
      </dd>
    </div>
  )
}

function DialogMedia({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-media"
      className={cn(
        "flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary/10 text-sm font-semibold text-primary animate-in zoom-in-75 fade-in-0 duration-300 [&_svg:not([class*='size-'])]:size-5",
        className
      )}
      {...props}
    />
  )
}

export {
  DetailItem,
  DetailList,
  DialogMedia,
  DialogSection,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogBody,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}

function DialogBodySkeleton({ rows = 4, className }: { rows?: number; className?: string }) {
  return (
    <div
      data-slot="dialog-body-skeleton"
      aria-busy="true"
      aria-label="Loading"
      className={cn("grid gap-x-6 gap-y-5 animate-in fade-in-0 duration-300 sm:grid-cols-2", className)}
    >
      {Array.from({ length: rows * 2 }, (_, index) => (
        <div key={index} className="space-y-2">
          <div className="h-3 w-24 animate-pulse rounded-sm bg-muted motion-reduce:animate-none" />
          <div className="h-9 w-full animate-pulse rounded-md bg-muted motion-reduce:animate-none" />
        </div>
      ))}
    </div>
  )
}

export { DialogBodySkeleton }

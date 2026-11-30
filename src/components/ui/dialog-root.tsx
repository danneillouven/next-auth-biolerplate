import * as React from "react"
import * as DialogPrimitive from "@radix-ui/react-dialog"

const DialogOpenContext = React.createContext(true)

function DialogRoot({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Root>) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const open = controlledOpen ?? uncontrolledOpen

  return (
    <DialogPrimitive.Root
      {...props}
      open={open}
      onOpenChange={(nextOpen) => {
        if (controlledOpen === undefined) setUncontrolledOpen(nextOpen)
        onOpenChange?.(nextOpen)
      }}
    >
      <DialogOpenContext.Provider value={open}>
        {children}
      </DialogOpenContext.Provider>
    </DialogPrimitive.Root>
  )
}

function useDialogClosingContent(children: React.ReactNode) {
  const open = React.useContext(DialogOpenContext)
  const [lastOpenContent, setLastOpenContent] = React.useState({ children })

  // Screens can clear selected records and forms as soon as open becomes false.
  // Keep the last open render until Radix finishes its exit animation and unmounts.
  if (open && lastOpenContent.children !== children) {
    setLastOpenContent({ children })
  }

  return open ? children : lastOpenContent.children
}

export { DialogRoot, useDialogClosingContent }

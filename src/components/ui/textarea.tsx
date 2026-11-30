import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:bg-input/30 flex field-sizing-content min-h-20 w-full rounded-lg border bg-card px-4 py-3 text-base shadow-xs transition-[color,box-shadow,border-color] duration-200 outline-none hover:border-foreground/20 focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        "group-data-[invalid=true]/field:border-destructive group-data-[invalid=true]/field:ring-destructive/20 dark:group-data-[invalid=true]/field:ring-destructive/40",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }

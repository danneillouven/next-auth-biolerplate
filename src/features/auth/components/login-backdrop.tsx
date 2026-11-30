/** Soft background shapes echo the avatar fallback motif. */
export function LoginBackdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <span className="absolute -top-[18%] -left-[12%] size-[55vmax] rounded-full bg-foreground/[0.035] animate-in fade-in-0 zoom-in-90 duration-1000" />
      <span className="absolute -right-[15%] -bottom-[30%] h-[60vmax] w-[80vmax] rounded-[60%_40%_0_0/70%_55%_0_0] bg-foreground/[0.045] animate-in fade-in-0 slide-in-from-bottom-4 duration-1000" />
      <span className="absolute -bottom-[35%] -left-[20%] h-[45vmax] w-[60vmax] rounded-[50%_60%_0_0/60%_70%_0_0] bg-foreground/[0.03] animate-in fade-in-0 slide-in-from-bottom-2 duration-1000" />
    </div>
  )
}

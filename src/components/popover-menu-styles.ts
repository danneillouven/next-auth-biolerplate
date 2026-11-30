// Shared class names for action menus rendered inside a Popover, so they match DropdownMenu.

// Literal classes so Tailwind can detect them; staggers the first few items.
const stagger =
	'[&>*:nth-child(2)]:delay-[25ms] [&>*:nth-child(3)]:delay-[50ms] [&>*:nth-child(4)]:delay-[75ms] [&>*:nth-child(5)]:delay-[100ms] [&>*:nth-child(6)]:delay-[125ms] [&>*:nth-child(7)]:delay-[150ms]';

export const popoverMenu = {
	content: 'p-1.5',
	list: `flex flex-col gap-0.5 *:animate-in *:fade-in-0 *:slide-in-from-top-1 *:duration-200 *:fill-mode-both ${stagger}`,
	item: 'h-8 w-full justify-start gap-2.5 rounded-lg px-2.5 text-[13px] font-normal transition-colors duration-150 hover:bg-accent/70 [&_svg]:size-4 [&_svg]:text-muted-foreground [&_svg]:transition-colors hover:[&_svg]:text-foreground',
	danger: 'text-destructive hover:bg-destructive/10 hover:text-destructive [&_svg]:text-destructive/70 hover:[&_svg]:text-destructive',
	separator: 'my-1 bg-border/60',
	trigger: 'transition-colors data-[state=open]:bg-accent data-[state=open]:text-foreground',
} as const;

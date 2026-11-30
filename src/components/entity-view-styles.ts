// Shared class names for the content of entity list cards, grid tiles, and tables.
// Keeps every admin "all" view on the same quiet, typographic visual language.

const PRICE = 'text-emerald-600 dark:text-emerald-400';

export const entityTable = {
	wrapper: 'overflow-x-auto rounded-xl border border-border/70 bg-card',
	table: 'min-w-max w-full table-auto text-sm',
	head: 'border-b border-border/70 bg-muted/30',
	th: 'px-5 py-3 text-left text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground whitespace-nowrap',
	thRight: 'px-5 py-3 text-right text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground whitespace-nowrap',
	body: 'divide-y divide-border/60',
	row: 'transition-colors hover:bg-muted/40',
	clickableRow: 'cursor-pointer transition-colors hover:bg-muted/40',
	td: 'px-5 py-3.5 align-middle whitespace-nowrap',
	tdRight: 'px-5 py-3.5 align-middle text-right whitespace-nowrap tabular-nums',
	primary: 'max-w-72 truncate font-medium text-foreground',
	secondary: 'max-w-72 truncate text-xs text-muted-foreground',
	price: `px-5 py-3.5 align-middle text-right whitespace-nowrap tabular-nums font-semibold ${PRICE}`,
	muted: 'max-w-56 truncate text-muted-foreground',
} as const;

export const entityGrid = {
	media: 'aspect-[4/3] rounded-lg',
	initials: 'rounded-none text-2xl tracking-tight',
	content: 'px-2 pt-3 pb-1.5',
	title: 'truncate text-sm font-semibold leading-5 text-foreground',
	meta: 'mt-0.5 truncate text-xs leading-4 text-muted-foreground',
	footer: 'mt-3 flex items-end justify-between gap-2 border-t border-border/60 pt-2.5',
	label: 'truncate text-[11px] uppercase tracking-[0.08em] text-muted-foreground',
	value: 'shrink-0 text-sm font-semibold tabular-nums text-foreground',
	price: `shrink-0 text-sm font-semibold tabular-nums ${PRICE}`,
} as const;

// Below `sm`, list rows stack the trailing value under the title so the name keeps its width.
export const entityList = {
	card: 'flex flex-row items-start gap-4 border border-border bg-card p-4 sm:items-center',
	body: 'flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:gap-4',
	avatar: 'size-10 shrink-0',
	initials: 'rounded-lg bg-muted/70 text-xs font-medium tracking-wide text-muted-foreground',
	title: 'truncate text-sm font-semibold text-foreground',
	meta: 'mt-0.5 truncate text-xs text-muted-foreground',
	value: 'shrink-0 text-sm font-semibold tabular-nums text-foreground sm:text-right',
	price: `shrink-0 text-sm font-semibold tabular-nums sm:text-right ${PRICE}`,
	valueGroup: 'flex shrink-0 items-baseline gap-1.5 sm:block sm:text-right',
	valueLabel: 'text-[11px] font-normal uppercase tracking-[0.08em] text-muted-foreground',
} as const;

// Staggered entrance for direct children (tw-animate-css); later children share the last delay.
export const staggerChildren =
	'*:animate-in *:fade-in-0 *:slide-in-from-bottom-1 *:duration-300 *:ease-out *:fill-mode-both [&>*:nth-child(2)]:delay-[30ms] [&>*:nth-child(3)]:delay-[60ms] [&>*:nth-child(4)]:delay-[90ms] [&>*:nth-child(5)]:delay-[120ms] [&>*:nth-child(6)]:delay-[150ms] [&>*:nth-child(7)]:delay-[180ms] [&>*:nth-child(8)]:delay-[210ms] [&>*:nth-child(n+9)]:delay-[240ms]';

export const pressable = 'transition-transform duration-150 active:scale-[0.97]';

export const priceText = PRICE;
export const qtyText = 'text-sky-600 dark:text-sky-400';

export const joinMeta = (...parts: Array<string | null | undefined | false>) =>
	parts.filter(Boolean).join(' · ');

import { CircleCheck, CircleX } from 'lucide-react';

import { cn } from '@/lib/utils';

const toneClassName = {
	on: 'border-emerald-600/25 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/30 dark:text-emerald-400',
	off: 'border-red-600/25 bg-red-500/10 text-red-700 dark:border-red-400/30 dark:text-red-400',
};

/** Green "Active" / red "Inactive" badge shown beside a record's name. */
export function StatusBadge({ active, className }: { active: boolean; className?: string }) {
	return (
		<span
			className={cn(
				'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium',
				toneClassName[active ? 'on' : 'off'],
				className,
			)}
		>
			<span className={cn('size-1.5 rounded-full', active ? 'bg-emerald-500' : 'bg-red-500')} />
			{active ? 'Active' : 'Inactive'}
		</span>
	);
}

/** "POS" badge whose icon and color say whether the record is available in POS. */
export function PosBadge({ active, className }: { active: boolean; className?: string }) {
	const Icon = active ? CircleCheck : CircleX;
	return (
		<span
			title={active ? 'Available in POS' : 'Hidden from POS'}
			className={cn(
				'inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold',
				toneClassName[active ? 'on' : 'off'],
				className,
			)}
		>
			<Icon className="size-3.5" aria-hidden />
			POS
			<span className="sr-only">{active ? 'on' : 'off'}</span>
		</span>
	);
}

import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

interface PageToolbarProps {
	actions: ReactNode;
	className?: string;
	search: ReactNode;
}

/** Below `sm`, search takes its own row and the actions spread out underneath. */
export function PageToolbar({
	actions,
	className,
	search,
}: PageToolbarProps) {
	return (
		<div className={cn('mb-8 flex flex-col gap-3 animate-in fade-in-0 slide-in-from-top-1 duration-300 sm:flex-row sm:items-center sm:justify-between', className)}>
			<div className="w-full sm:max-w-md sm:min-w-32 sm:flex-1">
				{search}
			</div>
			<div className="flex shrink-0 flex-nowrap items-center justify-between gap-2 sm:ml-auto">
				{actions}
			</div>
		</div>
	);
}

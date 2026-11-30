import { LayoutGrid, List, Plus, Search, Table as TableIcon } from 'lucide-react';

import { Skeleton } from '@/components/ui/skeleton';
import type { ViewMode } from '@/lib/admin-page-helpers';
import { cn } from '@/lib/utils';

type PageToolbarSkeletonProps = {
	viewMode?: ViewMode;
	/** Show the view-mode toggle buttons. */
	showViewModes?: boolean;
	/** Show the trailing create button. */
	showCreate?: boolean;
	/** Extra trailing icon buttons (e.g. filters). */
	extraActions?: number;
	className?: string;
};

const viewModeIcons = [
	['list', List],
	['grid', LayoutGrid],
	['table', TableIcon],
] as const;

/** Placeholder matching PageToolbar + SearchInput + CrudViewModeActions. */
export function PageToolbarSkeleton({
	viewMode = 'list',
	showViewModes = true,
	showCreate = true,
	extraActions = 0,
	className,
}: PageToolbarSkeletonProps) {
	const viewModeItems = viewModeIcons.map(([mode, Icon]) => (
		<span
			key={mode}
			className={cn(
				'flex size-10 items-center justify-center rounded-md border',
				mode === viewMode
					? 'border-primary bg-primary/90 text-primary-foreground'
					: 'border-border bg-card text-muted-foreground/50 shadow-xs',
				'max-sm:size-8.5',
				mode !== viewMode && 'max-sm:border-transparent max-sm:bg-transparent max-sm:shadow-none',
			)}
			aria-hidden
		>
			<Icon className="size-4" />
		</span>
	));

	return (
		<div className={cn('mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between', className)}>
			<div className="relative flex h-10 w-full items-center rounded-md border border-border bg-card px-3 shadow-xs sm:max-w-md sm:min-w-32 sm:flex-1">
				<Skeleton className="h-3.5 w-16" />
				<Search className="absolute right-3 size-4 text-muted-foreground/50" aria-hidden />
			</div>
			<div className="flex shrink-0 items-center justify-between gap-2 sm:ml-auto">
				{showViewModes && (
					<div className="flex items-center gap-0.5 rounded-md border border-border bg-card p-0.5 shadow-xs sm:contents">
						{viewModeItems}
					</div>
				)}
				{Array.from({ length: extraActions }).map((_, index) => (
					<span key={index} className="size-10 rounded-md border border-border bg-card shadow-xs" aria-hidden />
				))}
				{showCreate && (
					<span className="flex size-10 items-center justify-center rounded-md bg-primary/90 text-primary-foreground" aria-hidden>
						<Plus className="size-4" />
					</span>
				)}
			</div>
		</div>
	);
}

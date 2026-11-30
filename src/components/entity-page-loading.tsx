import { entityGrid, entityList, entityTable, staggerChildren } from '@/components/entity-view-styles';
import { PageToolbarSkeleton } from '@/components/page-toolbar-skeleton';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { ViewMode } from '@/lib/admin-page-helpers';
import { cn } from '@/lib/utils';
import { getRememberedViewMode } from '@/lib/view-mode-preferences';

export interface EntityPageLoadingProps {
	count?: number;
	showHeader?: boolean;
	showStats?: boolean;
	/** Kept for compatibility; list cards are now always rendered for the list view. */
	showList?: boolean;
	actionWidthClassName?: string;
	/** View to mirror. Falls back to the remembered view for `viewModeKey`, then list. */
	viewMode?: ViewMode;
	viewModeKey?: string;
	/** Number of table columns after the name column. */
	tableColumns?: number;
	/** Tab bar rendered under the toolbar (number of tabs). */
	tabs?: number;
	className?: string;
}

/** Mirrors the populated list / grid / table views so content swaps in without layout shift. */
export function EntityPageLoading({
	count = 6,
	showHeader = false,
	showStats = true,
	actionWidthClassName = 'w-16',
	viewMode,
	viewModeKey,
	tableColumns = 3,
	tabs = 0,
	className,
}: EntityPageLoadingProps) {
	const resolvedViewMode = viewMode ?? (viewModeKey ? getRememberedViewMode(viewModeKey) : null) ?? 'list';
	const rows = Array.from({ length: count });

	return (
		<div className={cn('space-y-4 animate-in fade-in-0 duration-300', className)} aria-busy="true" aria-label="Loading">
			{showHeader && <PageToolbarSkeleton viewMode={resolvedViewMode} className="mb-4" />}
			{tabs > 0 && (
				<div className="mb-2 flex h-10 w-full gap-0.5 rounded-xl border border-border bg-card p-1 shadow-xs">
					<Skeleton className="flex-1 rounded-lg bg-primary/25" />
					{Array.from({ length: tabs - 1 }).map((_, index) => <Skeleton key={index} className="flex-1 rounded-lg bg-transparent" />)}
				</div>
			)}

			{showStats && <Skeleton className="h-3.5 w-40" />}

			{resolvedViewMode === 'grid' && (
				<div className={cn('grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5', staggerChildren)}>
					{rows.map((_, index) => (
						<Card key={index} className="border border-border bg-card p-2">
							<Skeleton className={cn('w-full', entityGrid.media)} />
							<div className={entityGrid.content}>
								<Skeleton className="h-3.5 w-3/4" />
								<Skeleton className="mt-1.5 h-3 w-1/2" />
								<div className={entityGrid.footer}>
									<Skeleton className="h-2.5 w-12" />
									<Skeleton className="h-3.5 w-14" />
								</div>
							</div>
						</Card>
					))}
				</div>
			)}

			{resolvedViewMode === 'list' && (
				<div className={cn('space-y-3', staggerChildren)}>
					{rows.map((_, index) => (
						<Card key={index} className={entityList.card}>
							<Skeleton className="size-10 shrink-0 rounded-lg" />
							<div className={entityList.body}>
								<div className="min-w-0 flex-1 space-y-1.5">
									<Skeleton className="h-3.5 w-40 max-w-full sm:w-48" />
									<Skeleton className="h-3 w-56 max-w-full" />
								</div>
								<Skeleton className={cn('h-4 shrink-0', actionWidthClassName)} />
							</div>
							<Skeleton className="size-8 shrink-0 rounded-md" />
						</Card>
					))}
				</div>
			)}

			{resolvedViewMode === 'table' && (
				<div className={entityTable.wrapper}>
					<table className={entityTable.table}>
						<thead className={entityTable.head}>
							<tr>
								<th className={entityTable.th}><Skeleton className="h-2.5 w-16" /></th>
								{Array.from({ length: tableColumns }).map((_, column) => (
									<th key={column} className={entityTable.thRight}><Skeleton className="ml-auto h-2.5 w-12" /></th>
								))}
								<th className={entityTable.thRight} />
							</tr>
						</thead>
						<tbody className={cn(entityTable.body, staggerChildren)}>
							{rows.map((_, index) => (
								<tr key={index}>
									<td className={entityTable.td}>
										<div className="flex items-center gap-3">
											<Skeleton className="size-8 shrink-0 rounded-full" />
											<div className="space-y-1.5">
												<Skeleton className="h-3.5 w-40" />
												<Skeleton className="h-3 w-24" />
											</div>
										</div>
									</td>
									{Array.from({ length: tableColumns }).map((_, column) => (
										<td key={column} className={entityTable.tdRight}><Skeleton className="ml-auto h-3.5 w-16" /></td>
									))}
									<td className={`${entityTable.tdRight} w-0`}><Skeleton className="ml-auto size-8 rounded-md" /></td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}
		</div>
	);
}

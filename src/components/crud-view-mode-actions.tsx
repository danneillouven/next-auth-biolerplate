import { LayoutGrid, List, Plus, Table as TableIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import type { ViewMode } from '@/lib/admin-page-helpers';

const viewModes = [
	['list', 'List view', List],
	['grid', 'Grid view', LayoutGrid],
	['table', 'Table view', TableIcon],
] as const;

interface ViewModeButtonsProps {
	viewMode: ViewMode;
	onViewModeChange: (viewMode: ViewMode) => void;
}

/** Separate icon buttons from `sm` up; one segmented control below it. */
export function ViewModeButtons({ viewMode, onViewModeChange }: ViewModeButtonsProps) {
	return (
		<div className="flex items-center gap-0.5 rounded-md border border-border bg-card p-0.5 shadow-xs sm:contents">
			{viewModes.map(([mode, label, Icon]) => {
				const isActive = viewMode === mode;

				return (
					<Button
						key={mode}
						type="button"
						variant={isActive ? 'default' : 'outline'}
						size="icon"
						aria-label={label}
						aria-pressed={isActive}
						onClick={() => onViewModeChange(mode)}
						className={cn(
							'max-sm:size-8.5',
							!isActive && 'max-sm:border-transparent max-sm:bg-transparent max-sm:text-muted-foreground max-sm:shadow-none',
						)}
					>
						<Icon className="h-4 w-4" />
					</Button>
				);
			})}
		</div>
	);
}

interface CrudViewModeActionsProps extends ViewModeButtonsProps {
	onCreate: () => void;
	createAriaLabel: string;
	createDisabled?: boolean;
	showCreate?: boolean;
}

export function CrudViewModeActions({
	viewMode,
	onViewModeChange,
	onCreate,
	createAriaLabel,
	createDisabled = false,
	showCreate = true,
}: CrudViewModeActionsProps) {
	return (
		<>
			<ViewModeButtons viewMode={viewMode} onViewModeChange={onViewModeChange} />
			{showCreate && <Button
				size="icon"
				onClick={onCreate}
				variant="outline"
				aria-label={createAriaLabel}
				disabled={createDisabled}
			>
				<Plus className="h-4 w-4" />
			</Button>}
		</>
	);
}

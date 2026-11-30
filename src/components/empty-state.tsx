import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Inbox } from 'lucide-react';

interface EmptyStateProps {
	title: string;
	description?: string;
	className?: string;
	compact?: boolean;
	searchQuery?: string;
}

export function EmptyState({
	title,
	description,
	className,
	compact = false,
	searchQuery,
}: EmptyStateProps) {
	return (
		<Card
			className={cn(
				'border-2 border-dashed border-border bg-card p-10 animate-in fade-in-0 zoom-in-95 duration-300',
				compact && 'px-4 py-6',
				className,
			)}
		>
			<div
				className={cn(
					'flex h-full flex-col items-center justify-center text-center',
					compact ? 'space-y-1.5' : 'space-y-3',
				)}
			>
				<div
					className={cn(
						'flex items-center justify-center rounded-full bg-muted',
						compact ? 'p-1.5' : 'p-3',
					)}
				>
					<Inbox
						className={cn(
							'text-muted-foreground',
							compact ? 'h-4 w-4' : 'h-6 w-6',
						)}
					/>
				</div>

				<p className={cn(
					'font-medium text-foreground',
					compact && 'text-sm leading-tight',
				)}
				>
					{title}
				</p>

				{(searchQuery || description) && (
					<p
						className={cn(
							'max-w-sm text-sm text-muted-foreground',
							compact && 'line-clamp-2 text-xs leading-tight',
						)}
					>
						{searchQuery ? `No matches for "${searchQuery}".` : description}
					</p>
				)}
			</div>
		</Card>
	);
}

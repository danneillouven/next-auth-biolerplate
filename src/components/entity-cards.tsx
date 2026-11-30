import type { KeyboardEventHandler, ReactNode } from 'react';

import { entityList } from '@/components/entity-view-styles';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

type EntityCardBaseProps = {
	cardClassName?: string;
	className?: string;
	onClick?: () => void;
	onKeyDown?: KeyboardEventHandler<HTMLDivElement>;
};

type EntityCardShellProps = EntityCardBaseProps & {
	children: ReactNode;
};

type EntityListCardProps = EntityCardBaseProps & {
	actions?: ReactNode;
	content: ReactNode;
	contentClassName?: string;
	media: ReactNode;
};

type EntityGridCardProps = EntityCardBaseProps & {
	content: ReactNode;
	contentClassName?: string;
	media: ReactNode;
	mediaClassName?: string;
	overlay?: ReactNode;
};

function EntityCardShell({
	cardClassName,
	children,
	className,
	onClick,
	onKeyDown,
}: EntityCardShellProps) {
	return (
		<div
			role={onClick ? 'button' : undefined}
			tabIndex={onClick ? 0 : undefined}
			onClick={onClick}
			onKeyDown={onKeyDown}
			className={className}
		>
			<Card className={cardClassName}>{children}</Card>
		</div>
	);
}

export function EntityListCard({
	actions,
	cardClassName,
	className,
	content,
	contentClassName,
	media,
	onClick,
	onKeyDown,
}: EntityListCardProps) {
	const resolvedClassName = className ?? (
		onClick
			? 'group w-full cursor-pointer text-left transition-all duration-200 hover:scale-102 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2'
			: 'group w-full text-left'
	);

	return (
		<EntityCardShell
			cardClassName={cn(entityList.card, cardClassName)}
			className={resolvedClassName}
			onClick={onClick}
			onKeyDown={onKeyDown}
		>
			{media}
			<div className={cn(entityList.body, contentClassName)}>{content}</div>
			{actions}
		</EntityCardShell>
	);
}

export function EntityGridCard({
	cardClassName,
	className,
	content,
	contentClassName,
	media,
	mediaClassName,
	onClick,
	onKeyDown,
	overlay,
}: EntityGridCardProps) {
	const resolvedClassName = className ?? (
		onClick
			? 'group w-full cursor-pointer text-left transition-all duration-200 hover:scale-102 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2'
			: 'group w-full text-left'
	);

	return (
		<EntityCardShell
			cardClassName={cn(
				'border border-border bg-card p-2 transition-shadow hover:shadow-md',
				cardClassName,
			)}
			className={resolvedClassName}
			onClick={onClick}
			onKeyDown={onKeyDown}
		>
			<div
				className={cn(
					'relative aspect-square overflow-hidden rounded-xl bg-muted',
					mediaClassName,
				)}
			>
				{media}
				{overlay}
			</div>
			<div className={cn('px-3 -mt-1 pb-3 text-left', contentClassName)}>
				{content}
			</div>
		</EntityCardShell>
	);
}

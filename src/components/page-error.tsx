import { Card } from '@/components/ui/card';
import { AlertCircle } from 'lucide-react';

interface PageErrorProps {
	title?: string;
	message?: string;
}

export function PageError({
	title = "Unable to load data.",
	message = "An unexpected error occurred while fetching the data."
}: PageErrorProps) {
	return (
		<Card className="border-2 border-dashed border-destructive/30 bg-destructive/5 p-10 animate-in fade-in-0 zoom-in-95 duration-300">
			<div className="flex flex-col items-center justify-center text-center">
				<div className="flex items-center justify-center rounded-full bg-destructive/10 p-3">
					<AlertCircle className="h-6 w-6 text-destructive" />
				</div>

				<p className="font-medium text-foreground">{title}</p>

				<div className="max-w-sm space-y-3">
					<p className="text-sm text-muted-foreground">
						{message}
					</p>
					<p className="text-xs text-muted-foreground">
						Try refreshing the page.
					</p>
				</div>
			</div>
		</Card>
	);
}

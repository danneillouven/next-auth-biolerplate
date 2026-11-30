import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';

interface UserDeleteDialogProps {
	open: boolean;
	isPending: boolean;
	onClose: () => void;
	onConfirm: () => Promise<void> | void;
}

export function UserDeleteDialog({
	open,
	isPending,
	onClose,
	onConfirm,
}: UserDeleteDialogProps) {
	return (
		<Dialog
			open={open}
			onOpenChange={(nextOpen) => {
				if (!nextOpen) {
					onClose();
				}
			}}
		>
			<DialogContent mobileLayout="dialog" className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle>Confirm Deletion</DialogTitle>
					<DialogDescription>
						Are you sure you want to delete this user? This action cannot be undone.
					</DialogDescription>
				</DialogHeader>
				<DialogFooter>
					<Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
						Cancel
					</Button>
					<Button
						type="button"
						variant="destructive"
						onClick={() => void onConfirm()}
						disabled={isPending}
					>
						{isPending ? 'Deleting...' : 'Delete'}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

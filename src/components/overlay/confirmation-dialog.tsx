import {useCallback} from "react";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog.tsx";
import {useOverlay} from "@/lib/context-providers/overlay-provider.tsx";

type ConfirmationDialogProps = {
    title: string,
    description: string,
    onConfirm: () => void,
    // onCancel: () => void,
    confirmText?: string,
    cancelText?: string,
    // confirmColor?: string,
    // cancelColor?: string,
    // confirmVariant?: 'default' | 'destructive',
    // cancelVariant?: 'default' | 'destructive',
}

export default function ConfirmationDialog({
                                               title,
                                               description,
                                               onConfirm,
                                               confirmText = "Yes",
                                               cancelText = "Cancel"
                                           }: ConfirmationDialogProps) {
    const {deleteConfirmation, setDeleteConfirmation} = useOverlay();

    const handleOpenChange = useCallback((next: boolean) => {
        setDeleteConfirmation(next);
    }, [setDeleteConfirmation]);

    return (
        <AlertDialog open={deleteConfirmation} onOpenChange={handleOpenChange}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>{title}</AlertDialogTitle>
                    <AlertDialogDescription>
                        {description}
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>{cancelText}</AlertDialogCancel>
                    <AlertDialogAction onClick={onConfirm}>{confirmText}</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}

import { useEffect, useState, useCallback } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

const STORAGE_NOTICE_KEY = "digipin-storage-notice-shown";

/**
 * StorageNoticeDialog
 * - Shows an AlertDialog informing the user that data is stored locally (IndexedDB)
 * - Auto-opens only once per browser (tracked in localStorage)
 * - Provides a header button to open the notice any time afterward
 */
export default function StorageNoticeDialog() {
  const [open, setOpen] = useState(false);

  // Auto open on the first visit only
  useEffect(() => {
    try {
      const shown = localStorage.getItem(STORAGE_NOTICE_KEY);
      if (shown !== "true") {
        // Defer to the next tick to avoid hydration issues
        setTimeout(() => setOpen(true), 0);
      }
    } catch {
      // If localStorage is unavailable, still try to open once
      setTimeout(() => setOpen(true), 0);
    }
  }, []);

  const handleOpenChange = useCallback((next: boolean) => {
    setOpen(next);
    if (!next) {
      try {
        localStorage.setItem(STORAGE_NOTICE_KEY, "true");
      } catch {
        // ignore write errors
      }
    }
  }, []);

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      {/* Manual trigger button to reopen the notice */}
      <AlertDialogTrigger asChild>
        <Button variant="outline" size="sm">Storage Notice</Button>
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>About your data storage</AlertDialogTitle>
          <AlertDialogDescription>
            Your Digipins are stored locally in your browser. This is generally persistent, but keep in mind:
            <ul className="list-disc pl-5 mt-2 space-y-1 text-left">
              <li>If you clear your browser data, your saved Digipins will be deleted.</li>
              <li>The browser or operating system may automatically delete site data if the device is low on storage.</li>
            </ul>
            To keep your data safe, we recommend taking a backup regularly using the Export feature.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Close</AlertDialogCancel>
          <AlertDialogAction>Understood</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

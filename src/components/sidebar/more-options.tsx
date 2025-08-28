import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu.tsx";
import {Button} from "@/components/ui/button.tsx";
import {Ellipsis, Trash2, Star, Map, StarOff} from "lucide-react";
import {Separator} from "@/components/ui/separator.tsx";
import {useDigipinStorage} from "@/lib/context-providers/digipin-storage-provider.tsx";
import ConfirmationDialog from "@/components/overlay/confirmation-dialog.tsx";
import {useOverlay} from "@/lib/context-providers/overlay-provider.tsx";

type MoreOptionProps = {
    latitude: number | null,
    longitude: number | null,
    pin?: string | null,
    favourite?: boolean | null,
    showSavedPinActions?: boolean | null,
}
function MoreOptions({pin, latitude, longitude, favourite, showSavedPinActions}: MoreOptionProps) {
    const {toggleFavourite, removeHard} = useDigipinStorage();
    const {setDeleteConfirmation} = useOverlay();
    const openInGoogleMaps = () => {
        const googleURL = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
        window.open(googleURL, '_blank', 'noopener,noreferrer');
    };

    const openInAppleMaps = () => {
        const appleURL = `https://maps.apple.com/?ll=${latitude},${longitude}&q=Location`;
        window.open(appleURL, '_blank', 'noopener,noreferrer');
    };

    const toggleFavouritePin = async () => {
        if (!pin || !latitude || !longitude) {
            return;
        }
        await toggleFavourite(pin);
    }

    const deletePin = async () => {
        if (!pin || !latitude || !longitude) {
            return;
        }
        await removeHard(pin);
    }

    const confirmDelete = async () => {
        setDeleteConfirmation(true);
    }

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm"><Ellipsis color="#0d75fc" /></Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={openInGoogleMaps}>
                        <Map color="#0d75fc" /> Open in Google Maps
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={openInAppleMaps}>
                        <Map color="#0d75fc" /> Open in Apple Maps
                    </DropdownMenuItem>
                    {showSavedPinActions && <>
                        <Separator orientation="horizontal" className="mr-2 h-4" />
                        <DropdownMenuItem onClick={toggleFavouritePin}>
                            {!favourite && <><Star color="#ff9900"/> Mark as Favourite</>}
                            {favourite && <><StarOff color="#ff9900"/> Remove from Favourites</>}
                        </DropdownMenuItem>
                        <Separator orientation="horizontal" className="mr-2 h-4" />
                        <DropdownMenuItem variant="destructive" onClick={confirmDelete}>
                            <Trash2 /> Delete
                        </DropdownMenuItem>
                    </>}
                </DropdownMenuContent>
            </DropdownMenu>
            <ConfirmationDialog
                title="Delete Digipin"
                description="Are you sure you want to delete this digipin?"
                onConfirm={deletePin}
            />
        </>
    )
}

export default MoreOptions;
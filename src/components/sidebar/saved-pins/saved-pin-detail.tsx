import {type DigipinRecord, useDigipinStorage} from "@/lib/context-providers/digipin-storage-provider.tsx";
import {Separator} from "@/components/ui/separator.tsx";
import CopyOptions from "@/components/sidebar/copy-options.tsx";
import {Button} from "@/components/ui/button.tsx";
import {CornerUpRight, QrCode, Star, StarOff, Trash2} from "lucide-react";
import MoreOptions from "@/components/sidebar/more-options.tsx";
import {useAppState} from "@/lib/context-providers/state-provider.tsx";
import QRDialog from "@/components/qr/qr-dialog.tsx";
import ConfirmationDialog from "@/components/overlay/confirmation-dialog.tsx";
import {useOverlay} from "@/lib/context-providers/overlay-provider.tsx";
import {cn} from "@/lib/utils/utils.ts";

function SavedPinDetail({pin}: { pin: DigipinRecord }) {
    const {map} = useAppState();
    const {toggleFavourite, removeHard} = useDigipinStorage();
    const {setDeleteConfirmation} = useOverlay();

    const navigateToLocation = (): void => {
        map?.moveCamera({
            center: {
                lat: pin.latitude,
                lng: pin.longitude
            },
            zoom: 19
        })
    }

    const toggleFavouritePin = async () => {
        await toggleFavourite(pin.id);
    }

    const deletePin = async () => {
        await removeHard(pin.id);
    }

    const confirmDelete = async () => {
        setDeleteConfirmation(true);
    }

    return (
        <div className="px-3 py-2 text-sm space-y-1">
            <div className="py-1">
                <span className="text-muted-foreground">Coordinates: </span>
                <span>
                    {pin.latitude.toFixed(6)}, {pin.longitude.toFixed(6)}
                </span>
            </div>
            <Separator orientation="horizontal" className="mr-2 h-4"/>
            <div className="flex justify-around py-1">
                <CopyOptions digipin={pin.id} address={pin.address} latitude={pin.latitude}
                             longitude={pin.longitude}/>
                <QRDialog pin={pin.id}>
                    <QrCode color="#0d75fc"/>
                </QRDialog>
                <Button variant="outline" size="sm" onClick={navigateToLocation}><CornerUpRight
                    color="#0d75fc"/></Button>
                <Button variant={"outline"} size="sm" onClick={toggleFavouritePin}>
                    <Star color="#0d75fc" className={cn(
                        "h-[1.2rem] w-[1.2rem] scale-100 rotate-0 transition-all",
                        pin.favourite ?"scale-0 -rotate-90" : ""
                    )} />
                    <StarOff color="#0d75fc" className={cn(
                        "absolute h-[1.2rem] w-[1.2rem] scale-0 rotate-90 transition-all",
                        pin.favourite ?"scale-100 rotate-0" : ""
                    )} />
                </Button>
                <MoreOptions latitude={pin.latitude} longitude={pin.longitude}/>
                <Button variant="outline" size="sm" onClick={confirmDelete}>
                    <Trash2 color="#ff5500" />
                </Button>
            </div>
            <ConfirmationDialog
                title="Delete Digipin"
                description="Are you sure you want to delete this digipin?"
                onConfirm={deletePin}
            />
        </div>
    )
}

export default SavedPinDetail;
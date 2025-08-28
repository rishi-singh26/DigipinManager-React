import type {DigipinRecord} from "@/lib/context-providers/digipin-storage-provider.tsx";
import {Separator} from "@/components/ui/separator.tsx";
import CopyOptions from "@/components/sidebar/copy-options.tsx";
import {Button} from "@/components/ui/button.tsx";
import {CornerUpRight, QrCode, Volume2} from "lucide-react";
import MoreOptions from "@/components/sidebar/more-options.tsx";
import {useAppState} from "@/lib/context-providers/state-provider.tsx";
import QRDialog from "@/components/qr/qr-dialog.tsx";

function SavedPinDetail({pin}: { pin: DigipinRecord }) {
    const {map} = useAppState()

    const navigateToLocation = (): void => {
        map?.moveCamera({
            center: {
                lat: pin.latitude,
                lng: pin.longitude
            },
            zoom: 19
        })
    }
    return (
        <div className="px-3 py-2 text-sm space-y-1">
            <Separator orientation="horizontal" className="mr-2 h-4"/>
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
                <Button variant="outline" size="sm"><Volume2 color="#0d75fc"/></Button>
                <QRDialog pin={pin.id}>
                    <QrCode color="#0d75fc"/>
                </QRDialog>
                <Button variant="outline" size="sm" onClick={navigateToLocation}><CornerUpRight
                    color="#0d75fc"/></Button>
                <MoreOptions pin={pin.id} latitude={pin.latitude} longitude={pin.longitude} showSavedPinActions={true}
                             favourite={pin.favourite}/>
            </div>
        </div>
    )
}

export default SavedPinDetail;
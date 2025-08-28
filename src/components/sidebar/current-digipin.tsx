import {Separator} from "@/components/ui/separator.tsx";
import {useAppState} from "@/lib/context-providers/state-provider.tsx";
import {Button} from "@/components/ui/button.tsx";
import {Volume2, QrCode, Pin} from "lucide-react";
import {useDigipinStorage} from "@/lib/context-providers/digipin-storage-provider.tsx";
import CopyOptions from "@/components/sidebar/copy-options.tsx";
import MoreOptions from "@/components/sidebar/more-options.tsx";
import QRDialog from "@/components/qr/qr-dialog.tsx";

function  CurrentDigipin() {
    const {digipin, address, latitude, longitude} = useAppState();
    const {add} = useDigipinStorage();

    const handleAddDigipin = async (): Promise<void> => {
        try {
            if (!digipin || !address || !latitude || !longitude) {
                return;
            }
            await add({ id: digipin, address: address, latitude: latitude, longitude: longitude });
        } catch (e) {
            console.error("Failed to save digipin", e);
        }
    }

    if (!digipin || !address || !latitude || !longitude) {
        return <></>;
    }
    return (
        <div className="px-3 py-2 text-sm space-y-1">
            <div className="font-mono text-lg font-bold py-1">{digipin}</div>
            <Separator orientation="horizontal" className="mr-2 h-4" />
            <div className="text-muted-foreground py-1">{address}</div>
            <Separator orientation="horizontal" className="mr-2 h-4" />
            <div className="py-1">
                <span className="text-muted-foreground">Coordinates: </span>
                <span>
                    {latitude?.toFixed(6)}, {longitude?.toFixed(6)}
                </span>
            </div>
            <Separator orientation="horizontal" className="mr-2 h-4" />
            <div className="flex justify-around py-1">
                <CopyOptions digipin={digipin} address={address} latitude={latitude} longitude={longitude} />
                <Button variant="outline" size="sm"><Volume2 color="#0d75fc" /></Button>
                <QRDialog pin={digipin}>
                    <QrCode color="#0d75fc" />
                </QRDialog>
                <Button variant="outline" size="sm" onClick={handleAddDigipin}><Pin color="#0d75fc" /></Button>
                <MoreOptions latitude={latitude} longitude={longitude} />
            </div>
        </div>
    )
}

export default CurrentDigipin;
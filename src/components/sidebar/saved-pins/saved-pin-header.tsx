import type {DigipinRecord} from "@/lib/context-providers/digipin-storage-provider.tsx";
import {DateUtils} from "@/lib/utils/date-util.ts";

function SavedPinHeader({pin}: {pin: DigipinRecord}) {
    return (
        <div className="flex-col items-start justify-center w-full">
            <div className="flex justify-between items-center text-start w-full">
                <p className="text-lg font-mono font-bold">{pin.id}</p>
                <p className="text-sm text-muted-foreground">{DateUtils.formatISORelativeString(pin.createdAt)}</p>
            </div>
            <p className="text-sm text-muted-foreground text-start">{pin.address}</p>
        </div>
    )
}

export default SavedPinHeader;
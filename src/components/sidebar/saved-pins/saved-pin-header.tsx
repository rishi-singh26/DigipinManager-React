import type {DigipinRecord} from "@/lib/context-providers/digipin-storage-provider.tsx";
import {DateUtils} from "@/lib/utils/date-util.ts";
import {Star} from "lucide-react";

function SavedPinHeader({pin}: {pin: DigipinRecord}) {
    return (
        <div className="flex-col items-start justify-center w-full">
            <div className="flex justify-between items-center text-start w-full">
                <div className="flex justify-start items-center">
                    {pin.favourite && <Star className="mr-1" color={"#ff9900"} size={17}/>}
                    <p className="text-lg font-mono font-bold">{pin.id}</p>
                </div>
                <p className="text-sm text-muted-foreground">{DateUtils.formatISORelativeString(pin.createdAt)}</p>
            </div>
            <p className="text-sm text-muted-foreground text-start">{pin.address}</p>
        </div>
    )
}

export default SavedPinHeader;
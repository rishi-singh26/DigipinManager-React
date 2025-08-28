import {useClipboard} from "@/hooks/use-clipboard.ts";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu.tsx";
import {Button} from "@/components/ui/button.tsx";
import {Copy} from "lucide-react";
import {Separator} from "@/components/ui/separator.tsx";

type CopyOptionProps = {
    digipin: string, address: string, latitude: number | null, longitude: number | null,
}
function CopyOptions({digipin, address, latitude, longitude}: CopyOptionProps) {
    const { copyTextToClipboard } = useClipboard()
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm"><Copy color="#0d75fc" /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => copyTextToClipboard(`${latitude}, ${longitude}`)}>
                    <Copy color="#0d75fc" /> Copy Coordinates
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => copyTextToClipboard(address)}>
                    <Copy color="#0d75fc" /> Copy Address
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => copyTextToClipboard(digipin)}>
                    <Copy color="#0d75fc" /> Copy DIGIPIN
                </DropdownMenuItem>
                <Separator orientation="horizontal" className="mr-2 h-4" />
                <DropdownMenuItem onClick={() => {
                    copyTextToClipboard(`DIGIPIN: ${digipin}
Address: ${address}
Coordinate: ${latitude}, ${longitude}`
                    )
                }}>
                    <Copy color="#ff9900" /> Copy All Three
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

export default CopyOptions;
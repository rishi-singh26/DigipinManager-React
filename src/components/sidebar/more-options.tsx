import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu.tsx";
import {Button} from "@/components/ui/button.tsx";
import {Ellipsis, Map} from "lucide-react";

type MoreOptionProps = {
    latitude: number | null,
    longitude: number | null,
}
function MoreOptions({latitude, longitude}: MoreOptionProps) {
    const openInGoogleMaps = () => {
        const googleURL = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
        window.open(googleURL, '_blank', 'noopener,noreferrer');
    };

    const openInAppleMaps = () => {
        const appleURL = `https://maps.apple.com/?ll=${latitude},${longitude}&q=Location`;
        window.open(appleURL, '_blank', 'noopener,noreferrer');
    };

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
                </DropdownMenuContent>
            </DropdownMenu>
        </>
    )
}

export default MoreOptions;
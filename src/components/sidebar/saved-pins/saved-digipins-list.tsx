import {Collapsible, CollapsibleContent, CollapsibleTrigger} from "@/components/ui/collapsible.tsx";
import {SidebarGroup, SidebarGroupContent} from "@/components/ui/sidebar.tsx";
import {cn} from "@/lib/utils/utils.ts";
import {ChevronRight} from "lucide-react";
import {useDigipinStorage} from "@/lib/context-providers/digipin-storage-provider.tsx";
import SavedPinDetail from "@/components/sidebar/saved-pins/saved-pin-detail.tsx";
import SavedPinHeader from "@/components/sidebar/saved-pins/saved-pin-header.tsx";

function SavedDigipinsList() {
    const {digipins, favouriteDigipins, showOnlyFavourites, loading, error} = useDigipinStorage();

    const digipinsToBeShown = showOnlyFavourites ? favouriteDigipins : [...favouriteDigipins, ...digipins];

    return (
        <>
            {/* Render a collapsible group for each stored digipin */}
            {loading && (
                <div className="px-3 py-2 text-sm text-muted-foreground">Loading digipins…</div>
            )}
            {!loading && error && (
                <div className="px-3 py-2 text-sm text-red-500">{error}</div>
            )}
            {!loading && !error && !showOnlyFavourites && digipinsToBeShown.length === 0 && (
                <div className="px-3 py-2 text-sm text-muted-foreground text-center">No digipins yet.<br/>Click on the
                    map to add
                    one.</div>
            )}
            {!loading && !error && digipinsToBeShown.map((pin) => (
                <Collapsible
                    key={pin.id}
                    title={pin.id}
                    className="group/collapsible"
                >
                    <SidebarGroup className="py-1">
                        <CollapsibleTrigger
                            className={cn(
                                "flex justify-between items-center w-full py-2 ps-3 pe-1",
                                "hover:bg-sidebar-accent group-data-[state=open]/collapsible:bg-sidebar-accent",
                                "group-data-[state=closed]/collapsible:rounded-b-md rounded-t-md",
                                "hover:text-sidebar-accent-foreground ring ring-sidebar-border"
                            )}
                        >
                            <SavedPinHeader pin={pin} />
                            <ChevronRight
                                size={18}
                                className="transition-transform group-data-[state=open]/collapsible:rotate-90 ml-2"/>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                            <SidebarGroupContent className="bg-sidebar-accent rounded-b-md ring ring-sidebar-border">
                                <SavedPinDetail pin={pin}/>
                            </SidebarGroupContent>
                        </CollapsibleContent>
                    </SidebarGroup>
                </Collapsible>
            ))}
        </>
    );
}

export default SavedDigipinsList;


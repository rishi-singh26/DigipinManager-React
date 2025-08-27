import * as React from "react"
import {ChevronRight} from "lucide-react"

import {SearchForm} from "@/components/search-form"
import {VersionSwitcher} from "@/components/version-switcher"
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupContent,
    SidebarHeader,
    SidebarRail,
} from "@/components/ui/sidebar"
import {useDigipinStorage} from "@/lib/context-providers/digipin-storage-provider.tsx"
import {cn} from "@/lib/utils/utils.ts";
import {DateUtils} from "@/lib/utils/date-util.ts";

// This is sample data for versions only.
const data = {
    versions: ["1.0.1", "1.1.0-alpha", "2.0.0-beta1"],
}

export function AppSidebar({...props}: React.ComponentProps<typeof Sidebar>) {
    const {digipins, loading, error} = useDigipinStorage();

    return (
        <Sidebar {...props}>
            <SidebarHeader>
                <VersionSwitcher
                    versions={data.versions}
                    defaultVersion={data.versions[0]}
                />
                <SearchForm/>
            </SidebarHeader>
            <SidebarContent className="gap-0">
                {/* Render a collapsible group for each stored digipin */}
                {loading && (
                    <div className="px-3 py-2 text-sm text-muted-foreground">Loading digipins…</div>
                )}
                {!loading && error && (
                    <div className="px-3 py-2 text-sm text-red-500">{error}</div>
                )}
                {!loading && !error && digipins.length === 0 && (
                    <div className="px-3 py-2 text-sm text-muted-foreground">No digipins yet. Click on the map to add
                        one.</div>
                )}
                {!loading && !error && digipins.map((pin) => (
                    <Collapsible
                        key={pin.id}
                        title={pin.id}
                        className="group/collapsible"
                    >
                        <SidebarGroup className="py-1">
                            <CollapsibleTrigger
                                className={cn(
                            "flex justify-between items-center w-full p-2",
                                "hover:bg-sidebar-accent group-data-[state=open]/collapsible:bg-sidebar-accent",
                                "group-data-[state=closed]/collapsible:rounded-b-md rounded-t-md",
                                "hover:text-sidebar-accent-foreground text-md"
                                )}
                            >
                                <div className="flex-col items-start text-start">
                                    <p className="font-mono">{pin.id}</p>
                                    <p className="text-sm text-muted-foreground">{DateUtils.formatISORelativeString(pin.createdAt)}</p>
                                </div>
                                <ChevronRight
                                    size={18}
                                    className="transition-transform group-data-[state=open]/collapsible:rotate-90"/>
                            </CollapsibleTrigger>
                            <CollapsibleContent>
                                <SidebarGroupContent className="bg-sidebar-accent rounded-b-md">
                                    <div className="px-3 py-2 text-sm space-y-1">
                                        <div>
                                            <span className="text-muted-foreground">Address: </span>
                                            <span>{pin.address || "—"}</span>
                                        </div>
                                        <div>
                                            <span className="text-muted-foreground">Coordinates: </span>
                                            <span>
                                                {pin.latitude.toFixed(6)}, {pin.longitude.toFixed(6)}
                                            </span>
                                        </div>
                                    </div>
                                </SidebarGroupContent>
                            </CollapsibleContent>
                        </SidebarGroup>
                    </Collapsible>
                ))}
            </SidebarContent>
            <SidebarRail/>
        </Sidebar>
    )
}

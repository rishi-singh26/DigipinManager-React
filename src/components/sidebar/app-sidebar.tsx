import * as React from "react"

import {SearchForm} from "@/components/sidebar/search-form.tsx"
import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupContent,
    SidebarHeader,
    SidebarRail,
} from "@/components/ui/sidebar.tsx"
import CurrentDigipin from "@/components/sidebar/current-digipin.tsx";
import SavedDigipinsList from "@/components/sidebar/saved-pins/saved-digipins-list.tsx";
import {GalleryVerticalEnd} from "lucide-react";

export function AppSidebar({...props}: React.ComponentProps<typeof Sidebar>) {
    return (
        <Sidebar {...props}>
            <SidebarHeader>
                <div className="flex gap-2 items-center p-2">
                    <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
                        <GalleryVerticalEnd className="size-4" />
                    </div>
                    <div className="flex flex-col gap-0.5 leading-none">
                        <span className="font-medium text-md">Digipin Manager</span>
                        <span className="text-muted-foreground">v1.0.0</span>
                    </div>
                </div>
                <SearchForm/>
                <SidebarGroup className="flex justify-between items-center w-full px-2 py-1">
                    <SidebarGroupContent className="bg-sidebar-accent rounded-md text-sidebar-accent-foreground text-md">
                        <CurrentDigipin />
                    </SidebarGroupContent>
                </SidebarGroup>
                <p className="text-sm text-muted-foreground self-start ps-4">PINNED ITEMS</p>
            </SidebarHeader>
            <SidebarContent className="gap-0">
                <SavedDigipinsList />
            </SidebarContent>
            <SidebarRail/>
        </Sidebar>
    )
}

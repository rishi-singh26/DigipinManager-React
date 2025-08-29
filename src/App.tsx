import { AppSidebar } from "@/components/sidebar/app-sidebar.tsx"
import { Separator } from "@/components/ui/separator"
import {
    SidebarInset,
    SidebarProvider,
    SidebarTrigger,
} from "@/components/ui/sidebar"
import {AppOptions} from "@/components/app-options.tsx";
import MapView from "@/components/map-view.tsx"
import StorageNoticeDialog from "@/components/storage/storage-notice-dialog";

export default function Page() {
    return (
        <SidebarProvider>
            <AppSidebar />
            <SidebarInset>
                <header className="bg-background sticky top-0 flex justify-between h-16 shrink-0 items-center gap-2 border-b px-4">
                    <div className="flex items-center">
                        <SidebarTrigger className="-ml-1" />
                        <Separator orientation="vertical" className="mr-2 h-4" />
                    </div>
                    <div className="flex items-center gap-2">
                        <StorageNoticeDialog />
                        <AppOptions />
                    </div>
                </header>
                <div className="flex items-center justify-center w-full h-full">
                    <MapView />
                </div>
            </SidebarInset>
        </SidebarProvider>
    )
}

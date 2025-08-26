import { AppSidebar } from "@/components/app-sidebar"
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import {
    SidebarInset,
    SidebarProvider,
    SidebarTrigger,
} from "@/components/ui/sidebar"
import { ThemeProvider } from "@/components/theaming/theme-provider.tsx"
import {ModeToggle} from "@/components/theaming/mode-toggle.tsx";
import MapView from "@/components/map-view.tsx"

export default function Page() {
    return (
        <ThemeProvider defaultTheme="dark" storageKey="digipin-theme">
            <SidebarProvider>
                <AppSidebar />
                <SidebarInset>
                    <header className="bg-background sticky top-0 flex justify-between h-16 shrink-0 items-center gap-2 border-b px-4">
                        <div className="flex items-center">
                            <SidebarTrigger className="-ml-1" />
                            <Separator orientation="vertical" className="mr-2 h-4" />
                            <Breadcrumb>
                                <BreadcrumbList>
                                    <BreadcrumbItem className="hidden md:block">
                                        <BreadcrumbLink href="#">
                                            Building Your Application
                                        </BreadcrumbLink>
                                    </BreadcrumbItem>
                                    <BreadcrumbSeparator className="hidden md:block" />
                                    <BreadcrumbItem>
                                        <BreadcrumbPage>Data Fetching</BreadcrumbPage>
                                    </BreadcrumbItem>
                                </BreadcrumbList>
                            </Breadcrumb>
                        </div>
                        <ModeToggle />
                    </header>
                    <div className="flex items-center justify-center w-full h-full">
                        <MapView />
                    </div>
                </SidebarInset>
            </SidebarProvider>
        </ThemeProvider>
    )
}

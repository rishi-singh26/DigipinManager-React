import {Button} from "@/components/ui/button.tsx"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu.tsx"
import {useTheme} from "@/lib/context-providers/theme-provider.tsx"
import {Separator} from "@/components/ui/separator.tsx";
import {
    Check,
    Moon,
    Sun,
    SunMoon,
    CircleEllipsis,
    Download,
    Share,
    RefreshCcw,
    CircleQuestionMark,
    BookOpenText,
    ShieldUser,
    Handshake,
    ClipboardList,
    MessageSquareText,
    Code,
    Scale,
} from "lucide-react"

export function AppOptions() {
    const {theme, setTheme} = useTheme()

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon">
                    <CircleEllipsis/>
                    <span className="sr-only">More Options</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setTheme("light")}>
                    <Sun/> Light {theme === "light" && <Check className="ml-auto"/>}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("dark")}>
                    <Moon/> Dark {theme === "dark" && <Check className="ml-auto"/>}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("system")}>
                    <SunMoon/> System {theme === "system" && <Check className="ml-auto"/>}
                </DropdownMenuItem>
                <Separator orientation="horizontal" className="mr-2 h-4"/>
                <DropdownMenuItem onClick={() => setTheme("light")}>
                    <RefreshCcw/> Convert Coordinates to DIGIPIN
                </DropdownMenuItem>
                <Separator orientation="horizontal" className="mr-2 h-4"/>
                <DropdownMenuItem onClick={() => setTheme("dark")}>
                    <Download/> Import
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("system")}>
                    <Share/> Export
                </DropdownMenuItem>
                <Separator orientation="horizontal" className="mr-2 h-4"/>
                <DropdownMenuItem onClick={() => setTheme("system")}>
                    <ShieldUser/> Privacy Policy
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("system")}>
                    <Handshake/> Terms of Service
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("system")}>
                    <ClipboardList/> Acknowledgements
                </DropdownMenuItem>
                <Separator orientation="horizontal" className="mr-2 h-4"/>
                <DropdownMenuItem onClick={() => setTheme("system")}>
                    <MessageSquareText/> Help, Feedback, and Support
                </DropdownMenuItem>
                <Separator orientation="horizontal" className="mr-2 h-4"/>
                <DropdownMenuItem onClick={() => setTheme("system")}>
                    <Code/> Open Source Code
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("system")}>
                    <Scale/> MIT License
                </DropdownMenuItem>
                <Separator orientation="horizontal" className="mr-2 h-4"/>
                <DropdownMenuItem onClick={() => setTheme("system")}>
                    <CircleQuestionMark/> How DIGIPIN works?
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("system")}>
                    <BookOpenText/> Learn More
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
import React, {useState, useCallback, useRef} from "react";
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {Button} from "@/components/ui/button";
import QRCode from "react-qr-code";
import {cn} from "@/lib/utils/utils.ts";

type QRDialogProps = {
    children: React.ReactNode,
    pin: string,
}

type SaveFormat = 'png' | 'svg';

export default function QRDialog({children, pin}: QRDialogProps) {
    const [open, setOpen] = useState(false);
    const qrContainerRef = useRef<HTMLDivElement | null>(null);

    const handleOpenChange = useCallback((next: boolean) => {
        setOpen(next);
    }, []);

    // Helpers to avoid duplication between save/copy paths
    const getClonedSvg = useCallback((): SVGSVGElement | null => {
        const container = qrContainerRef.current;
        if (!container) return null;
        const svg = container.querySelector('svg');
        if (!svg) return null;
        const clonedSvg = svg.cloneNode(true) as SVGSVGElement;
        if (!clonedSvg.getAttribute('xmlns')) {
            clonedSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
        }
        if (!clonedSvg.getAttribute('xmlns:xlink')) {
            clonedSvg.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
        }
        return clonedSvg;
    }, []);

    const serializeSvg = (svg: SVGSVGElement): string => {
        const serializer = new XMLSerializer();
        return serializer.serializeToString(svg);
    };

    const getSvgDimensions = (svg: SVGSVGElement): { width: number; height: number } => {
        const viewBox = svg.getAttribute('viewBox');
        let width = parseInt(svg.getAttribute('width') || '0', 10);
        let height = parseInt(svg.getAttribute('height') || '0', 10);
        if ((!width || !height) && viewBox) {
            const parts = viewBox.split(' ').map(Number);
            if (parts.length === 4) {
                width = parts[2];
                height = parts[3];
            }
        }
        if (!width || !height) {
            width = 256;
            height = 256;
        }
        return {width, height};
    };

    const svgToPngBlob = useCallback((svg: SVGSVGElement, scale = 2, background = '#ffffff'): Promise<Blob> => {
        return new Promise((resolve, reject) => {
            try {
                const {width, height} = getSvgDimensions(svg);
                const source = serializeSvg(svg);
                const svgDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`;

                const img = new Image();
                const canvas = document.createElement('canvas');
                canvas.width = width * scale;
                canvas.height = height * scale;
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    reject(new Error('Canvas 2D context unavailable'));
                    return;
                }
                ctx.fillStyle = background;
                ctx.fillRect(0, 0, canvas.width, canvas.height);

                img.onload = () => {
                    try {
                        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                        canvas.toBlob((blob) => {
                            if (blob) resolve(blob);
                            else reject(new Error('Failed to create PNG blob'));
                        }, 'image/png');
                    } catch (e) {
                        reject(e as Error);
                    }
                };
                img.onerror = () => reject(new Error('Failed to load SVG image'));
                img.src = svgDataUrl;
            } catch (e) {
                reject(e as Error);
            }
        });
    }, []);

    // const blobToDataURL = (blob: Blob): Promise<string> => {
    //     return new Promise((resolve, reject) => {
    //         const reader = new FileReader();
    //         reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    //         reader.onerror = reject;
    //         reader.readAsDataURL(blob);
    //     });
    // };

    const handleSave = useCallback(async (format: SaveFormat) => {
        try {
            const clonedSvg = getClonedSvg();
            if (!clonedSvg) return;

            if (format === 'svg') {
                const source = serializeSvg(clonedSvg);
                const blob = new Blob([source], {type: 'image/svg+xml;charset=utf-8'});
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${pin}.svg`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
                return;
            }

            // PNG branch via shared renderer
            const blob = await svgToPngBlob(clonedSvg, 2, '#ffffff');
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${pin}.png`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } catch {
            // Silently fail; optionally could add a toast in the future
        } finally {
            // Close the dialog after attempting save
            // setOpen(false);
        }
    }, [getClonedSvg, svgToPngBlob, pin]);

    // const [copied, setCopied] = useState(false);
    //
    // const handleCopy = useCallback(() => {
    //     (async () => {
    //         try {
    //             const clonedSvg = getClonedSvg();
    //             if (!clonedSvg) return;
    //
    //             const blob = await svgToPngBlob(clonedSvg, 2, '#ffffff');
    //
    //             if (
    //                 navigator.clipboard &&
    //                 'write' in navigator.clipboard &&
    //                 typeof window.ClipboardItem !== 'undefined'
    //             ) {
    //                 const item = new ClipboardItem({ 'image/png': blob });
    //                 await navigator.clipboard.write([item]);
    //                 setCopied(true);
    //                 window.setTimeout(() => setCopied(false), 1500);
    //             } else if (navigator.clipboard && 'writeText' in navigator.clipboard) {
    //                 // Fallback: copy data URL as text (not ideal but better than nothing)
    //                 const dataUrl = await blobToDataURL(blob);
    //                 await navigator.clipboard.writeText(dataUrl);
    //                 setCopied(true);
    //                 window.setTimeout(() => setCopied(false), 1500);
    //             } else {
    //                 // As a last resort, do nothing silently or consider showing a message
    //             }
    //         } catch {
    //             // ignore
    //         }
    //     })();
    // }, [getClonedSvg, svgToPngBlob]);

    return (
        <AlertDialog open={open} onOpenChange={handleOpenChange}>
            {/* Manual trigger button to open the QR dialog */}
            <AlertDialogTrigger asChild>
                <Button variant="outline" size="sm">{children}</Button>
            </AlertDialogTrigger>

            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle className="self-center">{pin}</AlertDialogTitle>
                    <AlertDialogDescription>
                        <div className="flex justify-center min-w-full">
                            <div ref={qrContainerRef} className="bg-white rounded-lg p-4 w-min ring">
                                <QRCode bgColor={"white"} fgColor={"black"} value={pin} title={pin}/>
                            </div>
                        </div>
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <div
                    data-slot="alert-dialog-footer"
                    className={cn(
                        "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end w-full",
                    )}
                >
                    <AlertDialogCancel className="sm:mr-auto">Close</AlertDialogCancel>
                    {/*<Button onClick={handleCopy}>*/}
                    {/*    {copied ? (*/}
                    {/*        <span className="flex items-center"><Check className="mr-2 h-4 w-4" />Copied</span>*/}
                    {/*    ) : (*/}
                    {/*        <span className="flex items-center"><Copy className="mr-2 h-4 w-4" />Copy QR</span>*/}
                    {/*    )}*/}
                    {/*</Button>*/}
                    <Button onClick={() => handleSave('svg')}>Save as .svg</Button>
                    <Button onClick={() => handleSave('png')}>Save as .png</Button>
                </div>
            </AlertDialogContent>
        </AlertDialog>
    );
}

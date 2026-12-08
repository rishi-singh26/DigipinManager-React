import { useRef } from 'react'
import QRCode from 'react-qr-code'
import { Modal, ModalClose } from '@/components/ui/modal'
import { Button } from '@/components/ui/button'
import { useToast } from '@/context/toast'

const SIZE = 1024 // exported PNG edge, px

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function serialise(svg: SVGSVGElement): string {
  const clone = svg.cloneNode(true) as SVGSVGElement
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  clone.removeAttribute('style') // on-screen sizing must not leak into the exported file
  clone.setAttribute('width', String(SIZE))
  clone.setAttribute('height', String(SIZE))
  return new XMLSerializer().serializeToString(clone)
}

function svgToPng(source: string): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = SIZE
      const ctx = canvas.getContext('2d')
      if (!ctx) return reject(new Error('Canvas unavailable'))
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, SIZE, SIZE)
      ctx.drawImage(img, 0, 0, SIZE, SIZE)
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG export failed'))), 'image/png')
    }
    img.onerror = () => reject(new Error('Could not render QR code'))
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`
  })
}

interface Props {
  pin: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Controlled so it can be opened from inside a dropdown/list without unmounting with its trigger. */
export function QrDialog({ pin, open, onOpenChange }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const toast = useToast()

  const save = async (format: 'svg' | 'png') => {
    const svg = box.current?.querySelector('svg')
    if (!svg) return
    try {
      const source = serialise(svg)
      if (format === 'svg') download(new Blob([source], { type: 'image/svg+xml;charset=utf-8' }), `${pin}.svg`)
      else download(await svgToPng(source), `${pin}.png`)
    } catch {
      toast.show('Could not save the QR code', 'error')
    }
  }

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={`QR code for ${pin}`}
      hideTitle
      className="w-[320px] p-7"
    >
      <div className="flex flex-col items-center gap-[18px]">
        <div ref={box} className="w-[200px] rounded-[14px] bg-white p-3 shadow-ring" role="img" aria-label="QR code">
          <QRCode value={pin} bgColor="#ffffff" fgColor="#000000" size={176} style={{ display: 'block', height: 'auto', width: '100%' }} />
        </div>
        <div className="font-mono text-[17px] font-semibold text-fg">{pin}</div>
        <div className="grid w-full grid-cols-2 gap-2.5">
          <Button variant="secondary" onClick={() => save('svg')}>
            Save .svg
          </Button>
          <Button variant="secondary" onClick={() => save('png')}>
            Save .png
          </Button>
          <ModalClose asChild>
            <Button variant="primary" className="col-span-2">
              Done
            </Button>
          </ModalClose>
        </div>
      </div>
    </Modal>
  )
}

import { useEffect, useRef } from 'react'

type Props = {
  value: string
  onChange: (dataUrl: string) => void
  className?: string
}

export function ImzaCanvas({ value, onChange, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const ciz = useRef(false)

  useEffect(() => {
    const c = ref.current
    if (!c) return
    const ctx = c.getContext('2d')
    if (!ctx) return
    if (!value) {
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, c.width, c.height)
      return
    }
    const im = new Image()
    im.onload = () => {
      ctx.clearRect(0, 0, c.width, c.height)
      ctx.drawImage(im, 0, 0, c.width, c.height)
    }
    im.src = value
  }, [value])

  function nokta(
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>,
  ): { x: number; y: number } | null {
    const c = ref.current
    if (!c) return null
    const r = c.getBoundingClientRect()
    const scaleX = c.width / r.width
    const scaleY = c.height / r.height
    if ('touches' in e && e.touches[0]) {
      return {
        x: (e.touches[0].clientX - r.left) * scaleX,
        y: (e.touches[0].clientY - r.top) * scaleY,
      }
    }
    if ('clientX' in e) {
      return {
        x: (e.clientX - r.left) * scaleX,
        y: (e.clientY - r.top) * scaleY,
      }
    }
    return null
  }

  function basla(
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>,
  ) {
    e.preventDefault()
    ciz.current = true
    const c = ref.current
    const p = nokta(e)
    if (!c || !p) return
    const ctx = c.getContext('2d')
    if (!ctx) return
    ctx.strokeStyle = '#1a1a1e'
    ctx.lineWidth = 2
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(p.x, p.y)
  }

  function hareket(
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>,
  ) {
    if (!ciz.current) return
    e.preventDefault()
    const c = ref.current
    const p = nokta(e)
    if (!c || !p) return
    const ctx = c.getContext('2d')
    if (!ctx) return
    ctx.lineTo(p.x, p.y)
    ctx.stroke()
  }

  function bitir() {
    if (!ciz.current) return
    ciz.current = false
    const c = ref.current
    if (c) onChange(c.toDataURL('image/png'))
  }

  function temizle() {
    const c = ref.current
    if (!c) return
    const ctx = c.getContext('2d')
    if (!ctx) return
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, c.width, c.height)
    onChange('')
  }

  return (
    <div className={`space-y-2 ${className ?? ''}`}>
      <canvas
        ref={ref}
        width={400}
        height={120}
        className="max-w-full touch-none cursor-crosshair rounded-lg border border-crm-border bg-white"
        onMouseDown={basla}
        onMouseMove={hareket}
        onMouseUp={bitir}
        onMouseLeave={bitir}
        onTouchStart={basla}
        onTouchMove={hareket}
        onTouchEnd={bitir}
      />
      <button
        type="button"
        className="text-xs font-medium text-crm-muted hover:text-crm-text"
        onClick={temizle}
      >
        İmzayı temizle
      </button>
    </div>
  )
}

// Уменьшает содержимое, если окно ниже телефона. Не увеличивает больше 100%.

import { useLayoutEffect, useRef, useState, type ReactNode } from "react"

export function FitToHeight({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  const [size, setSize] = useState({ w: 0, h: 0 })

  useLayoutEffect(() => {
    const o = outer.current, i = inner.current
    if (!o || !i) return
    const fit = () => {
      const w = i.offsetWidth, h = i.offsetHeight
      setSize({ w, h })
      setScale(Math.min(1, o.clientHeight / h))
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(o)
    return () => ro.disconnect()
  }, [])

  return (
    <div ref={outer} className="h-full shrink-0" style={{ width: size.w ? size.w * scale : undefined }}>
      <div ref={inner} className="w-fit origin-top-left" style={{ transform: `scale(${scale})` }}>
        {children}
      </div>
    </div>
  )
}

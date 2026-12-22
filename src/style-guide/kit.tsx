// Детали страницы Style Guide: раздел, карточка цвета, уменьшенный экран телефона, живые размеры шрифта.
// Цвета и размеры страница не хранит у себя: читает из CSS при открытии (getComputedStyle),
// поэтому правка в brand.css сразу видна здесь.

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"
import { cn } from "cn"
import { PHONE_H, PHONE_W } from "@/components/phone/phone-frame"

// ---------- цвет: разбор и контраст ----------

type RGB = [number, number, number]

let canvasCtx: CanvasRenderingContext2D | null = null
/** Цвет CSS (любая запись, в том числе color(srgb …) и oklch) поверх непрозрачного фона → RGB. */
export function composite(color: string, over = "#ffffff"): RGB {
  if (!canvasCtx) {
    const c = document.createElement("canvas")
    c.width = c.height = 1
    canvasCtx = c.getContext("2d", { willReadFrequently: true })!
  }
  const ctx = canvasCtx
  ctx.clearRect(0, 0, 1, 1)
  ctx.fillStyle = over
  ctx.fillRect(0, 0, 1, 1)
  ctx.fillStyle = color
  ctx.fillRect(0, 0, 1, 1)
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data
  return [r!, g!, b!]
}

export const hex = ([r, g, b]: RGB) => "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase()

const lum = (rgb: RGB) => {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}
/** Контраст по WCAG 2: от 1 до 21. */
export const contrast = (a: RGB, b: RGB) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
  return (x! + 0.05) / (y! + 0.05)
}

// ---------- раздел ----------

export function Section({ id, title, lead, children }: { id: string; title: string; lead?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 pt-16">
      <h2 className="font-serif text-[32px] leading-tight font-bold">{title}</h2>
      {lead && <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-muted-foreground">{lead}</p>}
      <div className="mt-5 border-t pt-6">{children}</div>
    </section>
  )
}

export function Sub({ title, lead, children, className }: { title: string; lead?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cn("mt-10 first:mt-0", className)}>
      <h3 className="text-lg font-bold">{title}</h3>
      {lead && <p className="mt-1 max-w-3xl text-sm text-muted-foreground">{lead}</p>}
      <div className="mt-4">{children}</div>
    </div>
  )
}

/** Подпись под образцом: имя компонента и файл. */
export function Caption({ name, file, children }: { name: string; file?: string; children?: ReactNode }) {
  return (
    <div className="mt-3 text-xs leading-relaxed">
      <div className="font-mono font-semibold">{name}</div>
      {file && <div className="font-mono text-muted-foreground">{file}</div>}
      {children && <div className="mt-1 text-muted-foreground">{children}</div>}
    </div>
  )
}

/** Строка «подпись слева — образцы справа», как в таблице. */
export function Row({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[180px_1fr] items-center gap-6 border-b py-4 last:border-b-0">
      <div className="text-sm text-muted-foreground">{label}</div>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </div>
  )
}

// ---------- карточка цвета ----------

export type ContrastKind = "text" | "ui" | "fill"

/**
 * Образец цвета из переменной CSS. Цвет и фон, к которому меряем контраст, страница берёт
 * у самих элементов (getComputedStyle), поэтому внутри .surface-wine переменные — тёмной карточки.
 * kind: text — нужно ≥ 4.5; ui — рамки и значки, ≥ 3; fill — заливка, порога нет, число справочно.
 */
export function Swatch({
  token,
  name,
  note,
  on = "--background",
  kind = "fill",
  value,
}: {
  token: string
  name: string
  note: ReactNode
  on?: string
  kind?: ContrastKind
  /** Цвет не из переменной, а значением (константы из кода). */
  value?: string
}) {
  const swatch = useRef<HTMLDivElement>(null)
  const probe = useRef<HTMLSpanElement>(null)
  const [info, setInfo] = useState<{ hex: string; ratio: number | null; onHex: string } | null>(null)

  useLayoutEffect(() => {
    if (!swatch.current || !probe.current) return
    const page = getComputedStyle(document.body).backgroundColor
    const onRGB = composite(getComputedStyle(probe.current).backgroundColor, hex(composite(page)))
    const rgb = composite(getComputedStyle(swatch.current).backgroundColor, hex(onRGB))
    setInfo({ hex: hex(rgb), ratio: token === on ? null : contrast(rgb, onRGB), onHex: hex(onRGB) })
  }, [token, on, value])

  const need = kind === "text" ? 4.5 : kind === "ui" ? 3 : null
  const pass = info?.ratio != null && need != null ? info.ratio >= need : null
  const bg: CSSProperties = { background: value ?? `var(${token})` }

  return (
    <div className="overflow-hidden rounded-md border bg-card text-card-foreground">
      <div ref={swatch} className="h-16 border-b" style={bg} />
      <span ref={probe} hidden style={{ background: `var(${on})` }} />
      <div className="space-y-0.5 p-3 text-xs">
        <div className="text-sm font-semibold">{name}</div>
        <div className="font-mono text-muted-foreground">
          {value ? "" : `${token} · `}
          {info?.hex ?? "…"}
        </div>
        <div className="text-muted-foreground">{note}</div>
        {info?.ratio != null && (
          <div className={cn("pt-1 font-mono", pass === false && "text-destructive")}>
            {info.ratio.toFixed(2)}:1 on {info.onHex}
            {need != null && (pass ? ` · ≥ ${need} ✓` : ` · below ${need}`)}
          </div>
        )}
      </div>
    </div>
  )
}

// ---------- уменьшенный экран телефона ----------

/** Экран 390×844 в уменьшенном виде. Внутри — настоящие размеры, уменьшение — transform. */
export function Mini({ scale = 0.6, children, className }: { scale?: number; children: ReactNode; className?: string }) {
  return (
    <div
      className={cn("relative overflow-hidden rounded-[26px] bg-background shadow-lg ring-1 ring-black/10", className)}
      style={{ width: PHONE_W * scale, height: PHONE_H * scale }}
    >
      <div className="absolute top-0 left-0 origin-top-left" style={{ width: PHONE_W, height: PHONE_H, transform: `scale(${scale})` }}>
        {children}
      </div>
    </div>
  )
}

// ---------- живые размеры шрифта ----------

/** Образец текста; слева — шрифт, размер, начертание и высота строки, прочитанные у самого образца. */
export function TypeRow({ name, classes, children }: { name: string; classes: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [spec, setSpec] = useState("…")
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const read = () => {
      const s = getComputedStyle(el)
      const family = s.fontFamily.split(",")[0]!.replace(/"/g, "").trim()
      const lh = s.lineHeight === "normal" ? "normal" : `${Math.round(parseFloat(s.lineHeight))}`
      setSpec(`${family} · ${parseFloat(s.fontSize)} / ${lh} · ${s.fontWeight}`)
    }
    read()
    document.fonts?.ready.then(read)
  }, [classes])
  return (
    <div className="grid grid-cols-[220px_1fr] items-baseline gap-6 border-b py-4 last:border-b-0">
      <div className="text-xs leading-relaxed">
        <div className="font-semibold">{name}</div>
        <div className="font-mono text-muted-foreground">{spec}</div>
        <div className="font-mono text-[11px] text-muted-foreground">{classes}</div>
      </div>
      <div ref={ref} className={classes}>
        {children}
      </div>
    </div>
  )
}

/** Скругление или тень: подпись с размером, прочитанным у образца. */
export function ShapeTile({ label, note, className, style, read }: { label: string; note: string; className: string; style?: CSSProperties; read: "radius" | "none" }) {
  const ref = useRef<HTMLDivElement>(null)
  const [px, setPx] = useState("")
  useLayoutEffect(() => {
    if (read !== "radius" || !ref.current) return
    const r = parseFloat(getComputedStyle(ref.current).borderTopLeftRadius)
    setPx(r > 500 ? "full" : `${Math.round(r * 10) / 10} px`)
  }, [read, className])
  return (
    <div className="w-[120px]">
      <div ref={ref} className={cn("h-20 w-full", className)} style={style} />
      <div className="mt-2 text-xs">
        <div className="font-semibold">
          {label}
          {px && <span className="font-mono font-normal text-muted-foreground"> · {px}</span>}
        </div>
        <div className="text-muted-foreground">{note}</div>
      </div>
    </div>
  )
}

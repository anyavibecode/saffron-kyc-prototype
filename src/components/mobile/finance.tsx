// Общие блоки денежных экранов: сумма, мини-график, структура вложений, заголовок раздела.
// Вынесены из главной Emily (src/flows/emily/screens-home.tsx) без изменения вида:
// ими пользуются главные экраны всех ролей и страница Style Guide.

import { useId, type ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

/**
 * Палитра диаграмм — по порядку сегментов, проверена скриптом палитры (dataviz, светлый фон #F7F7F7):
 * светлота и насыщенность в норме; соседние различимы при дальтонизме (ΔE ≥ 20) и обычном зрении (≥ 30).
 * Бордовый #8A2F3B (брендбук), шафран, синий — холодный цвет для различимости, красно-оранжевый.
 * Шафран на светлом 2.2:1 — поэтому у каждого сегмента подпись с процентом в легенде.
 * Зелёный не берём: он занят под статус «успех».
 */
export const CHART_PALETTE = [
  { name: "Wine", hex: "#8A2F3B" },
  { name: "Saffron", hex: "#F39200" },
  { name: "Blue", hex: "#3F78B0" },
  { name: "Vermilion", hex: "#E94E1B" },
] as const

/** Подпись, сумма и прибыль — одна группа: близко друг к другу, отдельно от графика. */
export function AmountSummary({
  label,
  currency,
  amount,
  change,
  changeNote,
}: {
  label: ReactNode
  currency: string
  amount: string
  change: ReactNode
  changeNote: ReactNode
}) {
  return (
    <div>
      <div className="text-sm text-muted-foreground">{label}</div>
      <div className="mt-1.5 font-serif text-4xl leading-none font-bold">
        {/* Валюта мельче суммы и обычным начертанием: читается вторым. */}
        <span className="mr-1.5 text-xl font-normal">{currency}</span>
        {amount}
      </div>
      <div className="mt-2 text-sm">
        <span className="font-semibold text-brand-success">{change}</span>{" "}
        <span className="text-muted-foreground">{changeNote}</span>
      </div>
    </div>
  )
}

/** Мини-график стоимости: линия 60 %, заливка — градиент сверху вниз, 14 % → 0. Цвет — текущий цвет текста. */
export function Sparkline({ data }: { data: readonly number[] }) {
  const w = 300, h = 56
  const max = Math.max(...data), min = Math.min(...data)
  const pts = data.map((v, i) => [(i / (data.length - 1)) * w, h - ((v - min) / (max - min)) * (h - 6) - 3] as const)
  const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ")
  // Только буквы и цифры: двоеточия и «» из useId ломают ссылку url(#…) в некоторых браузерах.
  const fillId = "spark" + useId().replace(/[^a-zA-Z0-9]/g, "")
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-14 w-full text-foreground" preserveAspectRatio="none" aria-hidden="true">
      {/* Заливка — градиент сверху вниз, 14 % → 0: внизу не обрывается. Линия 60 %. */}
      <defs>
        <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.14" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,${h} ${line} ${w},${h}`} fill={`url(#${fillId})`} />
      <polyline points={line} fill="none" className="stroke-foreground/60" strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

/** Структура вложений: полоса из сегментов и легенда с процентами. Цвета — CHART_PALETTE по порядку. */
export function AllocationBar({ items }: { items: readonly { label: string; pct: number }[] }) {
  const color = (i: number) => CHART_PALETTE[i % CHART_PALETTE.length]!.hex
  return (
    <>
      <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-full">
        {items.map((a, i) => (
          <span key={a.label} style={{ width: `${a.pct}%`, backgroundColor: color(i) }} />
        ))}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
        {items.map((a, i) => (
          <span key={a.label} className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm" style={{ backgroundColor: color(i) }} />
            {a.label} {a.pct}%
          </span>
        ))}
      </div>
    </>
  )
}

/** Заголовок раздела на главной: мелкие заглавные, справа — необязательная ссылка. */
export function SectionTitle({ children, action }: { children: string; action?: string }) {
  return (
    <div className="mt-6 mb-2 flex items-center justify-between">
      <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">{children}</h2>
      {action && (
        <Button variant="link" className="h-auto p-0 text-sm">
          {action}
        </Button>
      )}
    </div>
  )
}

export type Holding = { name: string; meta: string; value: string; change: string }

/** Фонды инвестора: название, класс и паи, стоимость и доходность. */
export function Holdings({ items }: { items: readonly Holding[] }) {
  return (
    <>
      {items.map((h, i) => (
        <div key={h.name}>
          {i > 0 && <Separator />}
          <div className="flex items-start justify-between py-3">
            <div>
              <div className="font-semibold">{h.name}</div>
              <div className="text-xs text-muted-foreground">{h.meta}</div>
            </div>
            <div className="text-right">
              <div className="font-semibold">{h.value}</div>
              <div className="text-xs text-brand-success">{h.change}</div>
            </div>
          </div>
        </div>
      ))}
    </>
  )
}

/** Строка операции в «Recent activity». */
export function ActivityRow({ title, meta, amount }: { title: string; meta: string; amount: string }) {
  return (
    <div className="flex items-start justify-between py-2">
      <div>
        <div className="font-semibold">{title}</div>
        <div className="text-xs text-muted-foreground">{meta}</div>
      </div>
      <div className="font-semibold">{amount}</div>
    </div>
  )
}

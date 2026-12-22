// Служебная панель: листание экранов стрелками и миниатюрами, сброс, имитация решения офицера,
// что лежит в общем хранилище. В продукт не входит.
// Стоит внизу справа, вплотную к нижнему краю окна (скругление только сверху). По умолчанию свёрнута —
// видна строка «Prototype controls» с шевроном; по нажатию выезжает вверх.
// Открыта или свёрнута — одно состояние на все роли. Устройство стоит по центру поля (App.tsx: обёртка роли — relative).
// Миниатюры — public/thumbs/<роль>/<ScreenId>.jpg, 80 px по ширине, 6 в ряд, сжатые скриншоты экранов
// без служебных данных. У Omar миниатюр нет — список названий.

import { useEffect, useRef, useSyncExternalStore } from "react"
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, ChevronUpIcon, RotateCcwIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { usePrototypeStore } from "./store"

/** Ширина панели. */
export const PANEL_W = 288
/** Высота свёрнутой панели. Десктоп Omar оставляет под неё место снизу (OfficerFlow, FitToBox). */
export const PANEL_BAR_H = 48
/** Насколько панель заходит ниже обёртки роли: до края окна (отступ <main> в App.tsx — p-6). */
const PAGE_PAD = 24

// Открыта ли панель — общее для всех ролей: переключили роль — панель в том же положении.
let open = false
const listeners = new Set<() => void>()
const setOpen = (v: boolean) => {
  open = v
  listeners.forEach((l) => l())
}
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}
const usePanelOpen = () => useSyncExternalStore(subscribe, () => open)

export function PrototypePanel({
  screens,
  current,
  onJump,
  approveLabel,
  canApprove,
  onApprove,
  thumbs,
}: {
  screens: Record<string, string>
  current: string
  onJump: (id: string) => void
  approveLabel: string
  canApprove: boolean
  onApprove: () => void
  /** Папка миниатюр, например "/thumbs/layla". Нет — вместо миниатюр список названий. */
  thumbs?: string
}) {
  const { submissions, reset } = usePrototypeStore()
  const isOpen = usePanelOpen()
  const ids = Object.keys(screens)
  const i = ids.indexOf(current)
  const prev = ids[i - 1]
  const next = ids[i + 1]

  // Текущий экран всегда виден в списке: листнули стрелкой, прошли флоу или открыли панель — список докручивается.
  const list = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!isOpen) return
    list.current?.querySelector<HTMLElement>('[aria-current="true"]')?.scrollIntoView({ block: "nearest" })
  }, [current, isOpen])

  return (
    // pointer-events-auto: открытая шторка отключает клики по странице, а панель должна работать.
    <aside
      data-prototype-panel
      aria-label="Prototype controls"
      className="pointer-events-auto absolute right-0 z-20 flex flex-col rounded-t-xl border border-b-0 bg-card text-sm shadow-lg"
      style={{ width: PANEL_W, bottom: -PAGE_PAD, maxHeight: `calc(100% + ${PAGE_PAD}px)` }}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls="prototype-controls-body"
        onClick={() => setOpen(!isOpen)}
        // Нажимается вся строка, а затемнение при наведении и обводка фокуса (только с клавиатуры) — кругом вокруг шеврона.
        className="group flex shrink-0 items-center justify-between gap-2 rounded-t-xl pr-2 pl-4 text-left outline-none"
        style={{ height: PANEL_BAR_H }}
      >
        <span>
          <span className="font-semibold">Prototype controls</span>
          <span className="ml-2 text-xs text-muted-foreground">Not part of the app</span>
        </span>
        <span className="grid size-8 shrink-0 place-items-center rounded-full transition-colors group-hover:bg-muted group-focus-visible:ring-2 group-focus-visible:ring-ring">
          {isOpen ? <ChevronDownIcon className="size-4" aria-hidden /> : <ChevronUpIcon className="size-4" aria-hidden />}
        </span>
      </button>

      {/* Выезжает вверх: высота от 0 до содержимого (не больше места в окне), свёрнутая — не в порядке Tab. */}
      <div
        id="prototype-controls-body"
        inert={!isOpen}
        className={cn(
          "flex min-h-0 flex-col gap-3 overflow-hidden px-4 transition-[max-height,opacity,padding] duration-300 ease-out",
          isOpen ? "max-h-[100vh] pb-4 opacity-100" : "max-h-0 pb-0 opacity-0",
        )}
      >
        <div className="shrink-0 space-y-1">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" aria-label="Previous screen" disabled={!prev} onClick={() => prev && onJump(prev)}>
              <ChevronLeftIcon />
            </Button>
            <div className="flex-1 text-center font-medium tabular-nums" aria-live="polite">
              Screen {i + 1} of {ids.length}
            </div>
            <Button variant="outline" size="icon" aria-label="Next screen" disabled={!next} onClick={() => next && onJump(next)}>
              <ChevronRightIcon />
            </Button>
          </div>
          <p className="truncate text-center text-xs text-muted-foreground">{screens[current]}</p>
        </div>

        <div ref={list} className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1 py-1">
          {thumbs ? (
            // 6 в ряд, без подписей: название — во всплывающей подсказке и для экранного диктора.
            <div className="grid grid-cols-6 gap-1.5">
              {ids.map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-current={id === current}
                  aria-label={screens[id]}
                  title={screens[id]}
                  onClick={() => onJump(id)}
                  className="group min-w-0 rounded-[5px]"
                >
                  <img
                    src={`${thumbs}/${id}.jpg`}
                    alt=""
                    loading="lazy"
                    width={38}
                    height={82}
                    className={cn(
                      "aspect-[390/844] w-full rounded-[5px] bg-muted object-cover ring-1 ring-border transition-shadow",
                      id === current ? "ring-2 ring-primary ring-offset-1 ring-offset-card" : "group-hover:ring-input",
                    )}
                  />
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-0.5">
              {ids.map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-current={id === current}
                  onClick={() => onJump(id)}
                  className={cn(
                    "w-full truncate rounded-md px-2 py-1.5 text-left",
                    id === current ? "bg-primary font-semibold text-primary-foreground" : "hover:bg-muted",
                  )}
                >
                  {screens[id]}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Всё, кроме миниатюр, не сжимается: при нехватке высоты ниже становится только сетка, она прокручивается. */}
        <div className="shrink-0 space-y-2">
          <Button variant="outline" className="w-full" disabled={!canApprove} onClick={onApprove}>
            {approveLabel}
          </Button>
          <Button variant="ghost" className="w-full" onClick={reset}>
            <RotateCcwIcon /> Start over
          </Button>
        </div>

        <Separator className="shrink-0" />
        <div className="max-h-40 shrink-0 space-y-2 overflow-y-auto">
          <div className="font-medium">Sent to the fund</div>
          {submissions.length === 0 && <p className="text-muted-foreground">Nothing yet. The officer will see what's sent here.</p>}
          {submissions.map((s) => (
            <div key={s.id} className="flex items-start justify-between gap-2">
              <div>
                <div className="font-medium">{s.personName}</div>
                <div className="text-xs text-muted-foreground">
                  {s.company ?? s.jurisdiction} · {s.reference}
                </div>
              </div>
              <Badge variant={s.status === "approved" ? "default" : "secondary"}>{s.status === "approved" ? "Approved" : "In review"}</Badge>
            </div>
          ))}
        </div>
      </div>
    </aside>
  )
}

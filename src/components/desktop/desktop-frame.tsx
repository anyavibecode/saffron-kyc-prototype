// Рамка десктопа для консоли офицера: окно ноутбука 1440×900, как в вайрфрейме.
// Экран — контейнер для порталов: окна и подсказки открываются внутри рамки,
// а не на всё окно браузера. transform делает экран точкой отсчёта для position: fixed.

import { createContext, useContext, useState, type ReactNode } from "react"

const DesktopScreenContext = createContext<HTMLElement | null>(null)

/** Элемент экрана десктопа — для container у порталов Radix. */
export function useDesktopScreen() {
  return useContext(DesktopScreenContext)
}

export const DESKTOP_W = 1440
export const DESKTOP_H = 900

export function DesktopFrame({ children }: { children: ReactNode }) {
  const [screen, setScreen] = useState<HTMLDivElement | null>(null)
  return (
    <div className="overflow-hidden rounded-xl bg-neutral-200 shadow-2xl ring-1 ring-black/10">
      <div className="flex h-9 items-center gap-1.5 px-3">
        <span className="size-3 rounded-full bg-neutral-400" />
        <span className="size-3 rounded-full bg-neutral-400" />
        <span className="size-3 rounded-full bg-neutral-400" />
      </div>
      <div
        ref={setScreen}
        className="relative overflow-hidden bg-background [transform:translateZ(0)]"
        style={{ width: DESKTOP_W, height: DESKTOP_H }}
      >
        <DesktopScreenContext.Provider value={screen}>{children}</DesktopScreenContext.Provider>
      </div>
    </div>
  )
}

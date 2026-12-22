// Рамка десктопа для консоли офицера: окно браузера 1280×800.

import type { ReactNode } from "react"

export const DESKTOP_W = 1280
export const DESKTOP_H = 800

export function DesktopFrame({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl bg-neutral-200 shadow-2xl ring-1 ring-black/10">
      <div className="flex h-9 items-center gap-1.5 px-3">
        <span className="size-3 rounded-full bg-neutral-400" />
        <span className="size-3 rounded-full bg-neutral-400" />
        <span className="size-3 rounded-full bg-neutral-400" />
      </div>
      <div className="relative overflow-hidden bg-background [transform:translateZ(0)]" style={{ width: DESKTOP_W, height: DESKTOP_H }}>
        {children}
      </div>
    </div>
  )
}

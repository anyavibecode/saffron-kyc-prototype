// Рамка телефона 390×844, как в вайрфреймах.
// Экран — контейнер для порталов: шторки и диалоги открываются внутри телефона,
// а не на всё окно браузера. transform делает экран точкой отсчёта для position: fixed.

import { createContext, useContext, useState, type ReactNode } from "react"

const PhoneScreenContext = createContext<HTMLElement | null>(null)

/** Элемент экрана телефона — для container у порталов Radix. */
export function usePhoneScreen() {
  return useContext(PhoneScreenContext)
}

export const PHONE_W = 390
export const PHONE_H = 844

export function PhoneFrame({ children }: { children: ReactNode }) {
  const [screen, setScreen] = useState<HTMLDivElement | null>(null)
  return (
    <div className="relative rounded-[56px] bg-neutral-900 p-3 shadow-2xl ring-1 ring-black/10">
      <div
        ref={setScreen}
        className="relative overflow-hidden rounded-[44px] bg-background [transform:translateZ(0)]"
        style={{ width: PHONE_W, height: PHONE_H }}
      >
        <PhoneScreenContext.Provider value={screen}>{children}</PhoneScreenContext.Provider>
      </div>
      {/* Край рамки поверх экрана. На скруглении светлый фон экрана просвечивает тонкой линией
          вокруг тёмных экранов (узор на главной, заставка). Полоса начинается на 1 px снаружи экрана
          и заходит на 2 px внутрь, поэтому край экрана закрыт целиком, и на углах тоже. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[11px] z-10 rounded-[45px] border-[3px] border-neutral-900"
      />
    </div>
  )
}

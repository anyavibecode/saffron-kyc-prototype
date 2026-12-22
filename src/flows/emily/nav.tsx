// Экраны флоу Emily и переходы между ними.
// SCREENS — все 23 экрана флоу. Шторки (BenSum*) и выход (BenExit) — тоже экраны,
// в прототипе они открываются поверх экрана под ними.

import { createContext, useContext } from "react"
import type { EmilyData } from "./data"

export const SCREENS = {
  Loader: "00 Loader",
  Main: "01 Sign in",
  Code: "B1 Email code",
  BenHome: "B2 Home · invited",
  BenChecklist: "B3 Checklist · 6 steps",
  BenExit: "Exit · leave verification",
  BenIDChoose: "B4 Photo ID · upload or photo",
  BenIDFront: "B5 Photo ID · license front",
  BenIDBack: "B6 Photo ID · license back",
  BenIDReview: "B7 Photo ID · check details",
  BenSelfie: "B8 Selfie",
  BenAddress: "B9 Proof of address · upload",
  BenAddressReview: "B10 Proof of address · check",
  BenTax: "B11 Social Security number",
  BenPEP: "B12 Public roles (PEP)",
  BenReview: "B13 Review & sign",
  BenSumIdentity: "B13a Review · Identity (sheet)",
  BenSumAddress: "B13b Review · Address (sheet)",
  BenSumSSN: "B13c Review · SSN (sheet)",
  BenSumPEP: "B13d Review · Public roles (sheet)",
  BenSubmitted: "B14 Submitted",
  BenHomeDone: "B15 Home · your part is done",
  BenHomeActive: "B16 Home · company verified",
} as const

export type ScreenId = keyof typeof SCREENS
export type SheetId = "BenSumIdentity" | "BenSumAddress" | "BenSumSSN" | "BenSumPEP"
/** Экраны, которые занимают весь телефон. */
export type PageId = Exclude<ScreenId, SheetId | "BenExit">

export const SHEET_IDS: SheetId[] = ["BenSumIdentity", "BenSumAddress", "BenSumSSN", "BenSumPEP"]
export const isSheet = (id: ScreenId): id is SheetId => (SHEET_IDS as ScreenId[]).includes(id)

export type EmilyNav = {
  screen: PageId
  data: EmilyData
  update: (patch: Partial<EmilyData> | ((d: EmilyData) => Partial<EmilyData>)) => void
  /** Отметить шаг 1–6 законченным. */
  complete: (step: number) => void
  go: (id: ScreenId) => void
  back: () => void
  /** Правка пришла из шторки на экране проверки: после «Confirm» вернуться на проверку. */
  fromReview: boolean
  /** Перейти на следующий экран шага, с учётом fromReview. */
  next: (id: ScreenId) => void
  /** Открыть экран правки из шторки проверки. */
  editFromReview: (id: ScreenId) => void
  /** Отправка в общее хранилище прототипа. */
  submit: () => void
  approved: boolean
}

export const EmilyNavContext = createContext<EmilyNav | null>(null)

export function useEmily() {
  const nav = useContext(EmilyNavContext)
  if (!nav) throw new Error("useEmily: нет EmilyNavContext")
  return nav
}

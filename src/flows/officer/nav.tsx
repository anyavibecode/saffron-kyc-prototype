// Экраны консоли офицера и переходы. SCREENS — 6 экранов вайрфрейма по порядку flow.json, подписи — его title.
// W2b и W2c — один экран (заявка Hudson): вид зависит от того, снято ли совпадение. W2d — окно поверх W2c.

import { createContext, useContext } from "react"
import type { OfficerCase } from "@/prototype/store"
import type { QueueRow, QueueStatus } from "./data"

export const SCREENS = {
  Main: "W1 Application queue",
  Review: "W2 Application details · Layla",
  Request: "W3 Request a document",
  ReviewCompany: "W2b Application details · company",
  ReviewCompanyCleared: "W2c Company · false positive cleared",
  ReviewCompanyApprove: "W2d Company · approve",
} as const

export type ScreenId = keyof typeof SCREENS
/** Экраны, которые занимают всю консоль. */
export type PageId = "Main" | "Review" | "Request" | "Company"

export type OfficerNav = {
  page: PageId
  go: (p: PageId) => void
  /** Открыть заявку из очереди: New → In review. */
  open: (reference: string) => void
  rows: QueueRow[]
  statusOf: (reference: string) => QueueStatus
  caseOf: (reference: string) => OfficerCase
  updateCase: (reference: string, patch: Partial<OfficerCase> | ((c: OfficerCase) => Partial<OfficerCase>)) => void
  /** Окно одобрения (W2d). */
  approveOpen: boolean
  setApproveOpen: (v: boolean) => void
  /** Окно заметки о ложном совпадении. */
  falsePositiveOpen: boolean
  setFalsePositiveOpen: (v: boolean) => void
  approve: (reference: string) => void
  /** Сколько заявок со статусом New — счётчик у пункта Applications. */
  newCount: number
}

export const OfficerNavContext = createContext<OfficerNav | null>(null)

export function useOfficer() {
  const nav = useContext(OfficerNavContext)
  if (!nav) throw new Error("useOfficer: нет OfficerNavContext")
  return nav
}

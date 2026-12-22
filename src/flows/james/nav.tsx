// Экраны флоу James и переходы между ними.
// SCREENS — все 25 экранов вайрфрейма, по порядку flow.json; подписи — его title.
// Шторки (RepAddPerson, RepSum*) и выход (RepExit) — тоже экраны, открываются поверх экрана под ними.

import { createContext, useContext } from "react"
import type { useKycFlow } from "@/prototype/useKycFlow"
import type { useCompanyCase } from "@/prototype/company"
import type { JamesData, OwnerId } from "./data"

export const SCREENS = {
  Loader: "00 Loader",
  Main: "01 Sign in",
  CodeRep: "R1 Email code",
  RepHome: "R2 Home · company verification needed",
  RepChecklist: "R3 Checklist · 5 steps",
  RepExit: "Exit · leave verification",
  RepDocs: "R4 Company documents",
  RepCompany: "R5 Company details",
  RepCompanyEdit: "R5a Edit company details",
  RepOwners: "R6 Beneficial owners",
  RepAddPerson: "R6a Send invites (sheet)",
  RepOwnersSent: "R6b Beneficial owners · invites sent",
  RepQualify: "R7 Qualification · total assets",
  RepQualifyOwners: "R7a Qualification · all owners accredited",
  RepQualifyReg: "R7b Qualification · regulated",
  RepQualifyOther: "R7c Qualification · other",
  RepReview: "R8 Review & sign",
  RepSumDocs: "R8a Review · Company documents (sheet)",
  RepSumCompany: "R8b Review · Company details (sheet)",
  RepSumOwners: "R8c Review · Beneficial owners (sheet)",
  RepSumQualify: "R8d Review · Company qualification (sheet)",
  RepSubmitted: "R9 Submitted · owners still verifying",
  RepHomeWaiting: "R10 Home · waiting for owners",
  RepHomeReview: "R11 Home · company in review",
  RepHomeActive: "R12 Home · company verified",
} as const

export type ScreenId = keyof typeof SCREENS
export type ReviewSheetId = "RepSumDocs" | "RepSumCompany" | "RepSumOwners" | "RepSumQualify"
export type SheetId = ReviewSheetId | "RepAddPerson"
export type ExitId = "RepExit"
/** Экраны, которые занимают весь телефон. */
export type PageId = Exclude<ScreenId, SheetId | ExitId>

/** Над какими экранами открывается шторка; первый — по умолчанию (прыжок из служебной панели). */
export const SHEET_HOSTS: Record<SheetId, readonly PageId[]> = {
  RepAddPerson: ["RepOwners", "RepOwnersSent"],
  RepSumDocs: ["RepReview"],
  RepSumCompany: ["RepReview"],
  RepSumOwners: ["RepReview"],
  RepSumQualify: ["RepReview"],
}

export const ROOTS: PageId[] = ["Loader", "Main", "RepHome", "RepSubmitted", "RepHomeWaiting", "RepHomeReview", "RepHomeActive"]

export type JamesNav = ReturnType<typeof useKycFlow<PageId, SheetId, ExitId, JamesData>> & {
  submit: () => void
  approved: boolean
  /** Дело компании в общем хранилище: прошла ли Emily, можно ли одобрить. */
  company: ReturnType<typeof useCompanyCase>
}

export const JamesNavContext = createContext<JamesNav | null>(null)

export function useJames() {
  const nav = useContext(JamesNavContext)
  if (!nav) throw new Error("useJames: нет JamesNavContext")
  return nav
}

/** Прошёл ли владелец проверку: Emily — по общему хранилищу, у Michael своего флоу нет. */
export function useOwnerVerified() {
  const { company } = useJames()
  return (id: OwnerId) => id === "michael" || company.emilyVerifiedAt !== null
}

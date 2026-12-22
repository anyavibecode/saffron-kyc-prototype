// Экраны флоу Layla и переходы между ними.
// SCREENS — все 31 экран вайрфрейма, по порядку flow.json; подписи — его title.
// Шторки (TaxPicker, Sum*) и выход (ExitModal) — тоже экраны, открываются поверх экрана под ними.

import { createContext, useContext } from "react"
import type { useKycFlow } from "@/prototype/useKycFlow"
import type { LaylaData } from "./data"

export const SCREENS = {
  Loader: "00 Loader",
  Main: "01 Sign in",
  UAEPass: "01a UAE PASS · login request",
  Home: "01b Home · verification needed",
  Checklist: "02 Checklist · 9 steps",
  ExitModal: "Exit · leave verification",
  PassportCapture: "03 Passport · capture",
  CaptureError: "04 Passport · capture error",
  PassportReview: "05 Passport · check details",
  PassportEdit: "05a Passport · edit details",
  Selfie: "08 Selfie",
  AddressUpload: "09 Address · upload",
  AddressReview: "10 Address · check details",
  AddressEdit: "10a Address · edit details",
  Tax: "11 Tax residency · empty",
  TaxPicker: "11a Tax · add country (sheet)",
  Tax2: "11b Tax · countries added",
  InvestorStatus: "12 Investor status",
  SourceOfFunds: "13 Source of funds",
  PEP: "14 Public roles",
  PEP2: "14a Public roles · answered Yes",
  ReviewSign: "15 Review & sign",
  SumIdentity: "15a Review · Identity (sheet)",
  SumAddress: "15b Review · Address (sheet)",
  SumTax: "15c Review · Tax residency (sheet)",
  SumInvestor: "15d Review · Investor status (sheet)",
  SumFunds: "15e Review · Source of funds (sheet)",
  SumPEP: "15f Review · Public roles (sheet)",
  Submitted: "16 Submitted",
  HomeReview: "17 Home · application in review",
  HomeActive: "18 Home · verified investor",
} as const

export type ScreenId = keyof typeof SCREENS
export type ReviewSheetId = "SumIdentity" | "SumAddress" | "SumTax" | "SumInvestor" | "SumFunds" | "SumPEP"
export type SheetId = ReviewSheetId | "TaxPicker"
export type ExitId = "ExitModal"
/** Экраны, которые занимают весь телефон. */
export type PageId = Exclude<ScreenId, SheetId | ExitId>

/** Над какими экранами открывается шторка; первый — по умолчанию (прыжок из служебной панели). */
export const SHEET_HOSTS: Record<SheetId, readonly PageId[]> = {
  TaxPicker: ["Tax", "Tax2"],
  SumIdentity: ["ReviewSign"],
  SumAddress: ["ReviewSign"],
  SumTax: ["ReviewSign"],
  SumInvestor: ["ReviewSign"],
  SumFunds: ["ReviewSign"],
  SumPEP: ["ReviewSign"],
}

export const ROOTS: PageId[] = ["Loader", "Main", "Home", "Submitted", "HomeReview", "HomeActive"]

export type LaylaNav = ReturnType<typeof useKycFlow<PageId, SheetId, ExitId, LaylaData>> & {
  submit: () => void
  approved: boolean
}

export const LaylaNavContext = createContext<LaylaNav | null>(null)

export function useLayla() {
  const nav = useContext(LaylaNavContext)
  if (!nav) throw new Error("useLayla: нет LaylaNavContext")
  return nav
}

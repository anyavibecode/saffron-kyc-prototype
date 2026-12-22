// Данные консоли офицера. Единый источник — src/data/mock-data.json (копия из
// пакета макетов консоли офицера, mock-data/). В экраны значения руками не вбиваем.
// То, чего в mock-data.json нет, но есть в вайрфрейме (flow.json): время загрузки документов,
// подписи миниатюр, строки таблиц — в блоке FROM_WIREFRAME, с пометкой.

import MOCK from "@/data/mock-data.json"
import { addBusinessDays, fmtDay, fmtDayTime, money, usd } from "./format"

/** Сегодня в сценарии — 22 Dec 2026 (SCREENS.md). В meta у mock-data.json 21-е: берём SCREENS.md, как в вайрфрейме. */
export const TODAY = "2026-12-22"

export const OFFICER = MOCK.officers[0]!
// «[Fund name] · KYC» вайрфрейма заменён логотипом SaffronLogo в боковой панели (blocks.tsx, ConsoleShell).

export type QueueStatus = keyof typeof MOCK.statuses
export const STATUS_LABEL = MOCK.statuses
export const ACTIVE_ORDER: QueueStatus[] = ["new", "in_review", "waiting_for_client"]
export const isArchive = (s: QueueStatus) => s === "approved" || s === "rejected"

export const PERSONS = MOCK.persons
export const HUDSON_CO = MOCK.companies.hudson_ridge

const app = (type: "individual" | "company") => MOCK.applications.find((a) => a.type === type)!
export const LAYLA_APP = app("individual")
export const HUDSON_APP = app("company")
export const LAYLA_REF = LAYLA_APP.reference
export const HUDSON_REF = HUDSON_APP.reference

const screeningOf = (subject: string) => MOCK.screening.results.find((r) => r.subject === subject)!
export const MICHAEL_SCREENING = screeningOf("michael")
export const MICHAEL_MATCH = MICHAEL_SCREENING.match!
export const SCREENING_RUN = MOCK.screening.run_at

/** Город из «Abu Dhabi, UAE». */
export const city = (jurisdiction: string) => jurisdiction.split(",")[0]!.trim()
export const typeLabel = (t: string) => (t === "company" ? "Company" : "Individual")

/** «Due» — 2 рабочих дня после входа в очередь (SCREENS.md). */
export function dueOf(enteredIso: string) {
  return addBusinessDays(enteredIso, 2)
}

/** Ответить на запрос — 5 рабочих дней (W3). */
export const REPLY_DAYS = 5

// ---------- Курс для стоимости доли Layla ----------
/** Дирхам привязан к доллару: 3.6725 AED за 1 USD. Округление до сотен, как в вайрфрейме. */
export const AED_PER_USD = 3.6725
export const aedToUsd = (aed: number) => Math.round(aed / AED_PER_USD / 100) * 100

// ---------- Документы для просмотрщика ----------

export type ViewerDoc = {
  id: string
  /** Подпись миниатюры. */
  thumb: string
  /** Заголовок над просмотром. */
  title: string
  /** «passport_photo.jpg · Uploaded 21 Dec, 14:52 · page 1 of 4» */
  meta: string
  src: string
  /** Карточка (паспорт, ID, права) — 360 px; лист A4 — 560 px. */
  shape: "card" | "a4"
  alt: string
}

/** Файл в public/mock-docs/ по пути specimen из mock-data.json. */
const PUBLIC_NAME: Record<string, string> = {
  // Эти два уже лежали в прототипе под именами флоу Layla — те же файлы байт в байт.
  "documents/passport.svg": "passport-layla.svg",
  "documents/tenancy-contract.svg": "tenancy-contract-layla.svg",
}
const publicSrc = (specimen: string) => `/mock-docs/${PUBLIC_NAME[specimen] ?? specimen.replace("documents/", "")}`

type MockDoc = { id: string; type: string; specimen: string; pages: number; file_name_in_app: string }

function viewerDoc(d: MockDoc, w: { thumb: string; title?: string; at: string; received?: boolean }, shape: ViewerDoc["shape"]): ViewerDoc {
  const page = d.pages > 1 ? ` · page 1 of ${d.pages}` : ""
  const file = w.received ? `From UAE PASS · Received ${w.at}` : `${d.file_name_in_app} · Uploaded ${w.at}`
  const title = w.title ?? d.type
  return { id: d.id, thumb: w.thumb, title, meta: `${file}${page}`, src: publicSrc(d.specimen), shape, alt: `${title}, fictional sample` }
}

const docById = (list: readonly MockDoc[], id: string) => list.find((d) => d.id === id)!

/** Из вайрфрейма (flow.json): в mock-data.json нет времени загрузки и подписей миниатюр. */
const FROM_WIREFRAME = {
  laylaDocs: {
    passport: { thumb: "Passport", at: "21 Dec, 14:52" },
    emirates_id_front: { thumb: "EID front", at: "21 Dec, 14:41", received: true, title: "Emirates ID · front" },
    emirates_id_back: { thumb: "EID back", at: "21 Dec, 14:41", received: true, title: "Emirates ID · back" },
    tenancy_contract: { thumb: "Tenancy contract", at: "21 Dec, 14:58" },
    portfolio_statement: { thumb: "Broker statement", at: "21 Dec, 15:06" },
    company_valuation: { thumb: "Company shares valuation", at: "21 Dec, 15:07" },
    salary_certificate: { thumb: "Salary certificate", at: "21 Dec, 15:12" },
    investment_statement: { thumb: "Investment statement", at: "21 Dec, 15:13", title: "Investment statement" },
  },
  hudsonDocs: {
    articles_of_association: { thumb: "Articles", at: "21 Dec, 15:31" },
    ein_letter: { thumb: "EIN letter", at: "21 Dec, 15:33" },
    shareholder_register: { thumb: "Register", at: "21 Dec, 15:32" },
    license_front: { thumb: "Emily ID front", at: "22 Dec, 10:21", title: "Emily Ross · driver's license front" },
    license_back: { thumb: "Emily ID back", at: "22 Dec, 10:22", title: "Emily Ross · driver's license back" },
    utility_bill: { thumb: "Emily bill", at: "22 Dec, 10:31", title: "Emily Ross · electricity bill" },
    james_license: { thumb: "James ID", at: "21 Dec, 15:58", title: "James Carter · driver's license" },
    board_resolution: { thumb: "Resolution", at: "21 Dec, 15:55" },
    financial_statements: { thumb: "Financials", at: "21 Dec, 15:44" },
  },
  layla: {
    selfieTaken: "21 Dec, 14:55",
    companyStake: "20% of Reem Trading LLC",
    valuationAt: "2026-09-30",
    employerSince: "2019-03-01",
    investmentIncome: { kind: "Dividends", usd: 49630, period: "Sep – Nov 2026" },
    declarationsShort: "True and complete · own behalf · data processing · Professional Client terms",
  },
  hudson: {
    emilySelfieTaken: "22 Dec, 10:25",
    declarationsShort: "Authorised to act · true and complete · own behalf · Professional Client terms · Form W-9",
  },
  /** Пример заметки о ложном совпадении (W2c) — для прыжка из служебной панели и образца в поле. */
  falsePositive: {
    note: "Name only. Date of birth (22 May 1981 vs 30 Jan 1965) and nationality differ from the list entry.",
    at: "2026-12-22T16:35",
  },
}
export const WIRE = FROM_WIREFRAME

const L = PERSONS.layla
const ld = FROM_WIREFRAME.laylaDocs
export const LAYLA_DOCS: ViewerDoc[] = [
  viewerDoc(docById(L.documents, "passport"), ld.passport, "card"),
  viewerDoc(docById(L.documents, "emirates_id_front"), ld.emirates_id_front, "card"),
  viewerDoc(docById(L.documents, "emirates_id_back"), ld.emirates_id_back, "card"),
  viewerDoc(docById(L.documents, "tenancy_contract"), ld.tenancy_contract, "a4"),
  viewerDoc(docById(L.documents, "portfolio_statement"), ld.portfolio_statement, "a4"),
  viewerDoc(docById(L.documents, "company_valuation"), ld.company_valuation, "a4"),
  viewerDoc(docById(L.documents, "salary_certificate"), ld.salary_certificate, "a4"),
  viewerDoc(docById(L.documents, "investment_statement"), ld.investment_statement, "a4"),
]

const E = PERSONS.emily
const J = PERSONS.james
const hd = FROM_WIREFRAME.hudsonDocs
const jamesLicense: MockDoc = {
  id: "james_license",
  type: J.signatory_id.type,
  specimen: J.signatory_id.specimen,
  pages: 1,
  file_name_in_app: J.signatory_id.file,
}
export const HUDSON_DOCS: ViewerDoc[] = [
  viewerDoc(docById(HUDSON_CO.documents, "articles_of_association"), hd.articles_of_association, "a4"),
  viewerDoc(docById(HUDSON_CO.documents, "ein_letter"), hd.ein_letter, "a4"),
  viewerDoc(docById(HUDSON_CO.documents, "shareholder_register"), hd.shareholder_register, "a4"),
  viewerDoc(docById(E.documents, "license_front"), hd.license_front, "card"),
  viewerDoc(docById(E.documents, "license_back"), hd.license_back, "card"),
  viewerDoc(docById(E.documents, "utility_bill"), hd.utility_bill, "a4"),
  viewerDoc(jamesLicense, hd.james_license, "card"),
  viewerDoc(docById(HUDSON_CO.documents, "board_resolution"), hd.board_resolution, "a4"),
  viewerDoc(docById(HUDSON_CO.documents, "financial_statements"), hd.financial_statements, "a4"),
]

// ---------- Очередь ----------

export type QueueRow = {
  reference: string
  applicant: string
  type: "individual" | "company"
  place: string
  status: QueueStatus
  flags: { text: string; tone: "danger" | "warning" }[]
  /** Вход в очередь (ISO). */
  submitted: string
  next: { text: string; dueToday?: boolean }
  /** Куда ведёт строка. В вайрфрейме открываются только Layla и Hudson. */
  opens?: "Review" | "ReviewCompany"
  decided?: string
}

/** В таблице флаг короче, чем в данных (вайрфрейм W1). */
const FLAG_SHORT: Record<string, string> = { "Data edited after OCR": "Edited after OCR" }

export function nextFor(status: QueueStatus, entered: string, extra: { request?: string; requestSent?: string; decided?: string }) {
  if (status === "waiting_for_client") return { text: `${extra.request} requested ${fmtDay(extra.requestSent!)}` }
  if (status === "approved") return { text: `Approved ${fmtDay(extra.decided!)}` }
  if (status === "rejected") return { text: `Rejected ${fmtDay(extra.decided!)}` }
  const due = dueOf(entered)
  return due === TODAY ? { text: "Due today", dueToday: true } : { text: `Due ${fmtDay(due)}` }
}

/** Заявки из mock-data.json, у которых нет своего флоу: только строки очереди. */
export const OTHER_ROWS: QueueRow[] = MOCK.queue_other_applications.items.map((a) => {
  const status = a.status as QueueStatus
  return {
    reference: a.reference,
    applicant: a.applicant,
    type: a.type as QueueRow["type"],
    place: city(a.jurisdiction),
    status,
    flags: a.flags.map((f) => ({ text: FLAG_SHORT[f] ?? f, tone: "warning" as const })),
    submitted: a.submitted_at,
    next: nextFor(status, a.submitted_at, { request: a.open_request, requestSent: a.open_request_sent, decided: a.decided_at }),
    decided: a.decided_at,
  }
})

/** Архив до прототипа: одобрено и отклонено. 1,417 + 83 = 1,500. */
export const ARCHIVE_TOTAL = MOCK.queue_totals.approved + MOCK.queue_totals.rejected
export const PAGE_SIZE = 11

/** Время ISO для сортировки: дата без времени — полночь UTC. */
export const instant = (iso: string) => Date.parse(iso.length === 10 ? `${iso}T00:00:00Z` : iso)

/** Порядок W1: активные (New → In review → Waiting), внутри — старые первыми; потом архив, новые первыми. */
export function sortQueue(rows: QueueRow[]) {
  const active = rows.filter((r) => !isArchive(r.status))
  const archive = rows.filter((r) => isArchive(r.status))
  active.sort((a, b) => ACTIVE_ORDER.indexOf(a.status) - ACTIVE_ORDER.indexOf(b.status) || instant(a.submitted) - instant(b.submitted))
  archive.sort((a, b) => instant(b.decided ?? b.submitted) - instant(a.decided ?? a.submitted))
  return [...active, ...archive]
}

// ---------- Строки для экранов ----------

export const LAYLA_AMOUNT = LAYLA_APP.after_approval.invested_usd
export const HUDSON_AMOUNT = HUDSON_APP.after_approval.invested_usd

export const LAYLA_META = [
  LAYLA_REF,
  "Individual",
  LAYLA_APP.jurisdiction,
  usd(LAYLA_AMOUNT),
  `Submitted ${fmtDayTime(LAYLA_APP.submitted_at)}`,
  `Due ${fmtDay(dueOf(LAYLA_APP.submitted_at))}`,
].join(" · ")

export const HUDSON_META = [
  HUDSON_REF,
  "Company",
  city(HUDSON_APP.jurisdiction),
  usd(HUDSON_AMOUNT),
  `In queue since ${fmtDay(HUDSON_APP.submitted_at)}`,
  `Due ${fmtDay(dueOf(HUDSON_APP.submitted_at))}`,
].join(" · ")

/** Чистые активы Layla по документам: брокерский счёт + доля в компании в долларах. */
export function laylaAssets() {
  const broker = docById(L.documents, "portfolio_statement") as MockDoc & { total_usd: number; as_of: string }
  const stake = docById(L.documents, "company_valuation") as MockDoc & { stake_value_aed: number }
  const stakeUsd = aedToUsd(stake.stake_value_aed)
  return { broker, stakeAed: stake.stake_value_aed, stakeUsd, total: broker.total_usd + stakeUsd }
}

export const PROFESSIONAL_THRESHOLD_USD = 1_000_000

export { money, usd }

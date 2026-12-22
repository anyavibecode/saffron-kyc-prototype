// Данные флоу James Carter, финансовый директор Hudson Ridge Capital LLC (Нью-Йорк).
// Тексты и значения — из вайрфреймов (inbox/kyc-ny-company-representative-handoff.zip, flow.json).
// Все люди, компании, номера и документы выдуманные.

export const JAMES = {
  firstName: "James",
  fullName: "James Carter",
  initials: "JC",
  email: "james.carter@example.com",
  position: "Chief Financial Officer",
  positionShort: "CFO",
  company: "Hudson Ridge Capital LLC",
  reference: "KYC-2026-05177",
  jurisdiction: "New York, US",
  /** Фото с Unsplash (Unsplash License): человек на нём не связан с выдуманным James. */
  avatar: "/avatars/james-avatar.jpg",
}

export type DocKey = "articles" | "register" | "resolution" | "ein"

/** Четыре документа компании. why — почему нужен, пока его нет. */
export const COMPANY_DOCS: { key: DocKey; title: string; file: string; pages: string; why?: string }[] = [
  { key: "articles", title: "Articles of association", file: "articles_of_association.pdf", pages: "32 pages" },
  { key: "register", title: "Shareholder register", file: "shareholder_register_2026.pdf", pages: "1 page" },
  {
    key: "resolution",
    title: "Board resolution",
    file: "board_resolution.pdf",
    pages: "2 pages",
    why: "Names you as the signatory for this investment",
  },
  { key: "ein", title: "EIN letter from the IRS", file: "irs_ein_letter.pdf", pages: "1 page" },
]

export type Company = {
  legalName: string
  type: string
  state: string
  incorporated: string
  street: string
  city: string
  zip: string
  ein: string
  taxClass: string
  director: string
}

export type OwnerId = "emily" | "michael"

/**
 * Владельцы с 25 % и больше — из реестра акционеров.
 * Прошла ли Emily — из общего хранилища (prototype/company.ts); у Michael своего флоу нет, он всегда прошёл.
 */
export const OWNERS: { id: OwnerId; name: string; firstName: string; initials: string; share: number; sample: string }[] = [
  { id: "emily", name: "Emily Ross", firstName: "Emily", initials: "ER", share: 60, sample: "emily.ross@example.com" },
  { id: "michael", name: "Michael Chen", firstName: "Michael", initials: "MC", share: 30, sample: "m.chen@example.com" },
]

export type Basis = "assets" | "owners" | "regulated" | "other"

export const BASES: { value: Basis; title: string; desc: string }[] = [
  { value: "assets", title: "Total assets over USD 5 million", desc: "Not formed just to invest in this fund" },
  { value: "owners", title: "All owners are accredited investors", desc: "Every owner, including those under 25%" },
  { value: "regulated", title: "Regulated institution", desc: "Bank, broker-dealer, registered adviser or insurance company" },
  { value: "other", title: "Other", desc: "Tell us how the company qualifies" },
]

export type JamesData = {
  /** Номера шагов 1–5, которые закончены. */
  done: number[]
  /** Какие документы компании загружены. */
  docs: Record<DocKey, boolean>
  company: Company
  /** «Our office is at the registered address». */
  officeSame: boolean
  officeAddress: string
  emails: Record<OwnerId, string>
  /** Когда отправили приглашения владельцам: «Invite sent 21 Dec» на главной. */
  invitedAt: Date | null
  basis: Basis
  /** financial_statements_2025.pdf на месте. */
  statements: boolean
  /** Дополнительные файлы к варианту «Other». */
  otherFile: boolean
  regulator: string
  regNumber: string
  otherText: string
  /** drivers_license.jpg — фото документа James как подписанта. */
  signatoryId: boolean
  declarations: [boolean, boolean, boolean, boolean, boolean]
  signature: string | null
  signatureReset: boolean
  submittedAt: Date | null
}

export const initialJamesData = (): JamesData => ({
  done: [],
  docs: { articles: true, register: true, resolution: false, ein: true },
  company: {
    legalName: "Hudson Ridge Capital LLC",
    type: "LLC",
    state: "New York",
    incorporated: "12 Apr 2016",
    street: "350 Example Avenue, Suite 1200",
    city: "New York",
    zip: "10001",
    ein: "12-3456789",
    taxClass: "LLC · Partnership",
    director: "Emily Ross",
  },
  officeSame: true,
  officeAddress: "",
  emails: { emily: "", michael: "" },
  invitedAt: null,
  basis: "assets",
  statements: true,
  otherFile: false,
  regulator: "SEC",
  regNumber: "",
  otherText: "",
  signatoryId: true,
  declarations: [false, false, false, false, false],
  signature: null,
  signatureReset: false,
  submittedAt: null,
})

/** Образцы для автозаполнения по клику. Выдуманные. */
export const JAMES_SAMPLES = {
  officeAddress: "500 Example Street, Floor 8, New York, NY 10017",
  regNumber: "801-123456",
  otherText: "The company is a family office with more than USD 25 million in investments.",
}

export const COMPANY_TYPES = ["LLC", "Corporation", "Limited partnership"]
export const STATES = ["New York", "Delaware", "New Jersey"]
const STATE_CODES: Record<string, string> = { "New York": "NY", Delaware: "DE", "New Jersey": "NJ" }
export const TAX_CLASSES = ["LLC · Partnership", "LLC · C corporation", "LLC · S corporation"]
export const REGULATORS = ["SEC", "FINRA"]

export const registeredAddress = (c: Company) => `${c.street}, ${c.city}, ${STATE_CODES[c.state] ?? c.state} ${c.zip}`

export const COMPANY_ROWS: { key: keyof Company | "address"; label: string }[] = [
  { key: "legalName", label: "Legal name" },
  { key: "type", label: "Company type" },
  { key: "state", label: "State" },
  { key: "incorporated", label: "Date of incorporation" },
  { key: "address", label: "Registered address" },
  { key: "ein", label: "EIN" },
  { key: "taxClass", label: "Tax classification" },
  { key: "director", label: "Director" },
]

/** Шаги проверки: номер, название, минуты, первый экран шага. Всего 12 минут, как на главной. */
export const STEPS = [
  { n: 1, title: "Company documents", min: 2, screen: "RepDocs" },
  { n: 2, title: "Company details", min: 2, screen: "RepCompany" },
  { n: 3, title: "Beneficial owners", min: 2, screen: "RepOwners" },
  { n: 4, title: "Company qualification", min: 3, screen: "RepQualify" },
  { n: 5, title: "Review & sign", min: 3, screen: "RepReview" },
] as const

export const TOTAL_STEPS = STEPS.length

export const isEmail = (v: string) => /.+@.+\..+/.test(v)

/** Данные, под которыми стоит подпись. Изменились после подписи — подпись сбрасываем. */
export function signedFields(d: JamesData) {
  return JSON.stringify([d.docs, d.company, d.officeSame, d.officeAddress, d.emails, d.basis, d.statements, d.regulator, d.regNumber, d.otherText, d.signatoryId])
}

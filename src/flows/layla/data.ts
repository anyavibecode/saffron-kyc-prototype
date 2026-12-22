// Данные флоу Layla Ahmed Al Mansoori: физлицо из Абу-Даби, вход через UAE PASS.
// Тексты и значения — из вайрфреймов (inbox/kyc-abudhabi-individual-handoff.zip, flow.json).
// Все люди, номера и документы выдуманные (документы — public/mock-docs/*-layla.*).

import type { PepRole, YesNo } from "@/components/mobile/forms"

export const LAYLA = {
  firstName: "Layla",
  /** Так на главной: «Layla Al Mansoori». */
  shortName: "Layla Al Mansoori",
  fullName: "Layla Ahmed Al Mansoori",
  initials: "LA",
  email: "layla.almansoori@example.com",
  reference: "KYC-2026-04812",
  jurisdiction: "Abu Dhabi, UAE",
  /** Фото с Unsplash (Unsplash License): человек на нём не связан с выдуманной Layla. */
  avatar: "/avatars/layla-avatar.jpg",
  selfie: "/avatars/layla-selfie.jpg",
}

/** Данные Emirates ID из UAE PASS: только для просмотра. */
export const EMIRATES_ID = {
  number: "784-1988-•••••••-1",
  name: "Layla Ahmed Al Mansoori",
  nationality: "United Arab Emirates",
  dob: "14 Mar 1988",
  expiry: "09 Jan 2029",
}

export type Passport = {
  surname: string
  givenNames: string
  number: string
  nationality: string
  dob: string
  sex: string
  placeOfBirth: string
  issued: string
  expiry: string
}

export const PASSPORT_ROWS: { key: keyof Passport; label: string }[] = [
  { key: "surname", label: "Surname" },
  { key: "givenNames", label: "Given names" },
  { key: "number", label: "Passport number" },
  { key: "nationality", label: "Nationality" },
  { key: "dob", label: "Date of birth" },
  { key: "sex", label: "Sex" },
  { key: "placeOfBirth", label: "Place of birth" },
  { key: "issued", label: "Date of issue" },
  { key: "expiry", label: "Date of expiry" },
]

export type Address = { apt: string; building: string; area: string; city: string; poBox: string }

export const ADDRESS_ROWS: { key: keyof Address; label: string }[] = [
  { key: "apt", label: "Apartment / villa" },
  { key: "building", label: "Building" },
  { key: "area", label: "Area" },
  { key: "city", label: "City" },
  { key: "poBox", label: "P.O. Box" },
]

/**
 * Страны для поиска в шторке и списков выбора.
 * tin — выдаёт ли страна налоговые номера физлицам (в продукте — по справочнику OECD).
 * В прототипе точно по вайрфрейму только ОАЭ (номера нет) и Великобритания (номер и подсказка);
 * у остальных стран поле номера без подсказки формата.
 */
export const COUNTRIES: { name: string; tin: boolean; tinHint?: string }[] = [
  { name: "Bahrain", tin: true },
  { name: "Canada", tin: true },
  { name: "Egypt", tin: true },
  { name: "France", tin: true },
  { name: "Germany", tin: true },
  { name: "India", tin: true },
  { name: "Jordan", tin: true },
  { name: "Kuwait", tin: true },
  { name: "Lebanon", tin: true },
  { name: "Oman", tin: true },
  { name: "Pakistan", tin: true },
  { name: "Qatar", tin: true },
  { name: "Saudi Arabia", tin: true },
  { name: "Singapore", tin: true },
  { name: "Switzerland", tin: true },
  { name: "Tunisia", tin: true },
  { name: "United Arab Emirates", tin: false },
  { name: "United Kingdom", tin: true, tinHint: "Your 10-digit UTR or National Insurance number" },
  { name: "United States", tin: true },
]
export const COUNTRY_NAMES = COUNTRIES.map((c) => c.name)
export const UAE = "United Arab Emirates"
export const countryInfo = (name: string) => COUNTRIES.find((c) => c.name === name)

export type TaxCountry = { name: string; tin: string }

// ---------- Статус инвестора ----------
/** Файлы «Proof of assets»: загрузка добавляет следующий. Третий — выдуманный, в вайрфрейме их два. */
export const ASSET_FILES = [
  { name: "portfolio_statement.pdf", desc: "Broker statement · 4 pages" },
  { name: "company_valuation.pdf", desc: "Company shares · 12 pages" },
  { name: "bank_statement_nov2026.pdf", desc: "Bank statement · 3 pages" },
]

export const YEARS = [
  { value: "<1", label: "< 1 yr", summary: "Less than 1 year" },
  { value: "1-3", label: "1–3", summary: "1–3 years" },
  { value: "3-5", label: "3–5", summary: "3–5 years" },
  { value: "5+", label: "5+ yrs", summary: "5+ years" },
] as const
export type Years = (typeof YEARS)[number]["value"]

export const TRADES = [
  { value: "few", title: "A few times a year" },
  { value: "month", title: "Every month" },
  { value: "week", title: "Every week or more" },
] as const
export type Trades = (typeof TRADES)[number]["value"]

export const INVESTED_IN = ["Shares", "Bonds", "Funds / ETFs", "Private equity", "Hedge funds", "Derivatives", "Real estate", "Crypto assets"]

/** Размер сделки: в вайрфрейме только «USD 10,000–50,000», остальные диапазоны выдуманные. */
export const TRADE_SIZES = ["Under USD 10,000", "USD 10,000–50,000", "USD 50,000–250,000", "Over USD 250,000"]

export const DECISIONS = [
  { value: "own", title: "On my own" },
  { value: "adviser", title: "With an adviser" },
  { value: "managed", title: "An adviser manages my portfolio" },
] as const
export type Decisions = (typeof DECISIONS)[number]["value"]

export const QUALIFICATIONS = ["CFA", "CAIA", "FRM", "ACCA", "CPA / CA", "CISI", "Other", "None"]

// ---------- Источник средств ----------
export const EMPLOYMENT = [
  { value: "employed", label: "Employed" },
  { value: "owner", label: "Business owner" },
  { value: "none", label: "Not working" },
] as const
export type Employment = (typeof EMPLOYMENT)[number]["value"]

/** Доход: в вайрфрейме только «AED 500,000 – 1,000,000», остальные диапазоны выдуманные. */
export const INCOMES = ["Under AED 250,000", "AED 250,000 – 500,000", "AED 500,000 – 1,000,000", "Over AED 1,000,000"]

export const SOURCES = ["Salary", "Business income", "Sale of property", "Investments", "Inheritance or gift", "Other"]

/**
 * Какие документы нужны к каждому источнику. В вайрфрейме — первые два (зарплата, инвестиции),
 * остальные названия выдуманные. file/desc — что появляется после загрузки.
 */
export const SOURCE_DOCS: Record<string, { title: string; file: string; desc: string }> = {
  Salary: { title: "Salary certificate", file: "salary_certificate.pdf", desc: "Salary certificate · 1 page" },
  Investments: { title: "Investment statement, last 3 months", file: "investment_statement.pdf", desc: "Investment statement · 3 pages" },
  "Business income": { title: "Company financial statements", file: "company_financials.pdf", desc: "Financial statements · 14 pages" },
  "Sale of property": { title: "Sale agreement", file: "sale_agreement.pdf", desc: "Sale agreement · 6 pages" },
  "Inheritance or gift": { title: "Will, gift deed or bank transfer", file: "gift_deed.pdf", desc: "Gift deed · 2 pages" },
  Other: { title: "A document that shows where the money comes from", file: "supporting_document.pdf", desc: "Supporting document · 2 pages" },
}

export const CURRENCIES = ["USD", "AED", "EUR", "GBP"]

// ---------- Публичные должности ----------
export type PepPerson = PepRole & { name: string; relationship: string }
export const RELATIONSHIPS = ["Spouse", "Child", "Child's spouse", "Parent", "Close associate"]
export const emptyPerson = (): PepPerson => ({ name: "", relationship: "", position: "", country: UAE, from: "", to: "", current: false })

export type LaylaData = {
  /** Номера шагов 1–9, которые закончены. Шаг 1 (Emirates ID) пришёл из UAE PASS. */
  done: number[]
  /** Первая съёмка паспорта даёт ошибку (блик), вторая — проходит: так в демо видно оба экрана. */
  captureFailed: boolean
  passport: Passport
  address: Address
  tax: TaxCountry[]
  taxPromise: boolean
  /** Какие файлы из ASSET_FILES загружены (номера по порядку загрузки). */
  assetFiles: number[]
  years: Years | ""
  trades: Trades | ""
  investedIn: string[]
  tradeSize: string
  decisions: Decisions | ""
  financeRole: YesNo | ""
  financeCompany: string
  financeTitle: string
  quals: string[]
  qualOther: string
  employment: Employment | ""
  employer: string
  jobTitle: string
  income: string
  sources: string[]
  currency: string
  amount: string
  notes: string
  /** Какие документы к источникам загружены (ключ — источник). */
  sourceDocs: Record<string, boolean>
  pepSelf: YesNo
  pepSelfDetails: PepRole
  pepFamily: YesNo
  pepPeople: PepPerson[]
  declarations: [boolean, boolean, boolean, boolean]
  signature: string | null
  signatureReset: boolean
  submittedAt: Date | null
}

export const initialLaylaData = (): LaylaData => ({
  done: [1],
  captureFailed: false,
  passport: {
    surname: "AL MANSOORI",
    givenNames: "LAYLA AHMED",
    number: "U12345678",
    nationality: UAE,
    dob: "14 Mar 1988",
    sex: "F",
    placeOfBirth: "Abu Dhabi",
    issued: "02 May 2022",
    expiry: "01 May 2032",
  },
  address: { apt: "Apt 1204", building: "Sky Tower", area: "Al Reem Island", city: "Abu Dhabi", poBox: "" },
  // Налоговое резидентство не угадываем: пусто, пока Layla не добавит страну.
  tax: [],
  taxPromise: false,
  assetFiles: [],
  years: "",
  trades: "",
  investedIn: [],
  tradeSize: "",
  decisions: "",
  financeRole: "",
  financeCompany: "",
  financeTitle: "",
  quals: [],
  qualOther: "",
  employment: "",
  // Из Emirates ID через UAE PASS.
  employer: "Falcon Capital LLC",
  jobTitle: "Investment Manager",
  income: "",
  sources: [],
  currency: "USD",
  amount: "",
  notes: "",
  sourceDocs: {},
  pepSelf: "no",
  pepSelfDetails: { position: "", country: UAE, from: "", to: "", current: false },
  pepFamily: "no",
  pepPeople: [emptyPerson()],
  declarations: [false, false, false, false],
  signature: null,
  signatureReset: false,
  submittedAt: null,
})

/** Образцы для автозаполнения по клику. Выдуманные. */
export const LAYLA_SAMPLES = {
  tin: "1234567890",
  financeCompany: "Falcon Capital LLC",
  financeTitle: "Portfolio analyst",
  qualOther: "Chartered Wealth Manager",
  income: "AED 500,000 – 1,000,000",
  tradeSize: "USD 10,000–50,000",
  amount: "250,000",
  notes: "Savings from salary and dividends",
  pepSelf: { position: "Member of the Federal National Council", country: UAE, from: "Jan 2015", to: "Dec 2019" },
  pepFamily: { name: "Ahmed Al Mansoori", relationship: "Parent", position: "Ambassador", country: UAE, from: "Jun 2008", to: "May 2014" },
}

/** Шаги проверки: номер, название, минуты, первый экран шага. Минуты — из списка шагов вайрфрейма. */
export const STEPS = [
  { n: 1, title: "Emirates ID", min: 1, screen: "Checklist" },
  { n: 2, title: "Passport", min: 1, screen: "PassportCapture" },
  { n: 3, title: "Selfie", min: 1, screen: "Selfie" },
  { n: 4, title: "Proof of address", min: 2, screen: "AddressUpload" },
  { n: 5, title: "Tax residency (CRS)", min: 3, screen: "Tax" },
  { n: 6, title: "Investor status", min: 2, screen: "InvestorStatus" },
  { n: 7, title: "Source of funds", min: 4, screen: "SourceOfFunds" },
  { n: 8, title: "PEP & declarations", min: 1, screen: "PEP" },
  { n: 9, title: "Review & sign", min: 2, screen: "ReviewSign" },
] as const

export const TOTAL_STEPS = STEPS.length

// ---------- Проверки шагов: Continue и Done в шторке недоступны, пока не всё заполнено ----------
export function taxValid(d: LaylaData) {
  return d.tax.length > 0 && d.taxPromise && d.tax.every((t) => countryInfo(t.name)?.tin === false || t.tin.trim() !== "")
}

export function investorValid(d: LaylaData) {
  const financeOk = d.financeRole === "no" || (d.financeRole === "yes" && d.financeCompany.trim() !== "" && d.financeTitle.trim() !== "")
  const qualOk = d.quals.length > 0 && (!d.quals.includes("Other") || d.qualOther.trim() !== "")
  return Boolean(d.assetFiles.length > 0 && d.years && d.trades && d.investedIn.length && d.tradeSize && d.decisions && financeOk && qualOk)
}

export function fundsValid(d: LaylaData) {
  const jobOk = d.employment === "none" || (d.employment !== "" && d.employer.trim() !== "" && d.jobTitle.trim() !== "")
  return Boolean(jobOk && d.income && d.sources.length && d.currency && d.amount.trim())
}

export function pepValid(d: LaylaData) {
  const self = d.pepSelfDetails
  const selfOk = d.pepSelf === "no" || Boolean(self.position && self.country && self.from)
  const famOk = d.pepFamily === "no" || d.pepPeople.every((p) => p.name && p.relationship && p.position && p.from)
  return selfOk && famOk
}

/** Данные, под которыми стоит подпись. Изменились после подписи — подпись сбрасываем. */
export function signedFields(d: LaylaData) {
  const { done: _d, captureFailed: _c, declarations: _x, signature: _s, signatureReset: _r, submittedAt: _t, ...rest } = d
  return JSON.stringify(rest)
}

// ---------- Сводки для «Review and sign» и шторок ----------
const lower = (s: string, i: number) => (i === 0 ? s : s.charAt(0).toLowerCase() + s.slice(1))
/** «Salary, investments»: первое слово с заглавной, остальные — строчные, как в вайрфрейме. */
export const listSentence = (items: readonly string[]) => items.map(lower).join(", ")

export const taxSummary = (d: LaylaData) => {
  if (!d.tax.length) return "No country added"
  if (d.tax.length === 1 && d.tax[0]!.name === UAE) return `${UAE} · no TIN needed`
  return d.tax.map((t) => t.name).join(", ")
}

export const fundsSummary = (d: LaylaData) => {
  const amount = d.amount ? `${d.currency} ${d.amount}` : "amount not given"
  return d.sources.length ? `${listSentence(d.sources)} · ${amount}` : "Not answered yet"
}

export const pepSummary = (d: LaylaData) =>
  d.pepSelf === "no" && d.pepFamily === "no" ? "Not a PEP" : d.pepSelf === "yes" ? "PEP · own role" : "PEP · family or associate"

export const formatToday = (d = new Date()) => d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
export const formatTime = (d: Date) => d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })

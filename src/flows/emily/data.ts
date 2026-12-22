// Данные флоу Emily. Все люди, номера и документы выдуманные (документы — public/mock-docs/).

export const EMILY = {
  firstName: "Emily",
  fullName: "Emily Ross",
  initials: "ER",
  email: "emily.ross@example.com",
  company: "Hudson Ridge Capital LLC",
  representative: "James Carter",
  reference: "KYC-2026-05177",
  jurisdiction: "New York, US",
  /** Фото с Unsplash (Unsplash License): человек на нём не связан с выдуманной Emily. */
  avatar: "/avatars/emily-avatar.jpg",
  selfie: "/avatars/emily-selfie.jpg",
}

export type License = {
  lastName: string
  firstName: string
  number: string
  issuedBy: string
  dob: string
  sex: string
  address: string
  issued: string
  expiry: string
}

export type Address = {
  street: string
  apt: string
  city: string
  state: string
  zip: string
}

export type YesNo = "no" | "yes"

export type PepSelf = { position: string; country: string; from: string; to: string; current: boolean }
export type PepFamily = PepSelf & { name: string; relationship: string }

export type EmilyData = {
  /** Номера шагов 1–6, которые закончены. Автосохранение: после выхода продолжаем с того же места. */
  done: number[]
  license: License
  address: Address
  ssn: string
  pepSelf: YesNo
  pepSelfDetails: PepSelf
  pepFamily: YesNo
  pepFamilyDetails: PepFamily
  declarations: [boolean, boolean, boolean]
  /** Картинка подписи (data URL). null — не подписано. Хранится в данных, чтобы не пропадать при возврате на экран. */
  signature: string | null
  /** Подпись сброшена, потому что после неё поменяли данные. Показываем подсказку «подпишите заново». */
  signatureReset: boolean
  submittedAt: Date | null
}

export const initialEmilyData = (): EmilyData => ({
  done: [],
  license: {
    lastName: "ROSS",
    firstName: "EMILY",
    number: "123 456 789",
    issuedBy: "New York State",
    dob: "09 Jul 1979",
    sex: "F",
    address: "41 Example Street, Apt 3B, Brooklyn, NY 11201",
    issued: "15 Mar 2023",
    expiry: "09 Jul 2031",
  },
  address: { street: "41 Example Street", apt: "Apt 3B", city: "Brooklyn", state: "New York", zip: "11201" },
  ssn: "",
  pepSelf: "no",
  pepSelfDetails: { position: "", country: "United States", from: "", to: "", current: false },
  pepFamily: "no",
  pepFamilyDetails: { name: "", relationship: "", position: "", country: "United States", from: "", to: "", current: false },
  declarations: [false, false, false],
  signature: null,
  signatureReset: false,
  submittedAt: null,
})

export const LICENSE_ROWS: { key: keyof License; label: string }[] = [
  { key: "lastName", label: "Last name" },
  { key: "firstName", label: "First name" },
  { key: "number", label: "License number" },
  { key: "issuedBy", label: "Issued by" },
  { key: "dob", label: "Date of birth" },
  { key: "sex", label: "Sex" },
  { key: "address", label: "Address" },
  { key: "issued", label: "Date of issue" },
  { key: "expiry", label: "Date of expiry" },
]

export const ADDRESS_ROWS: { key: keyof Address; label: string }[] = [
  { key: "street", label: "Street" },
  { key: "apt", label: "Apt / unit" },
  { key: "city", label: "City" },
  { key: "state", label: "State" },
  { key: "zip", label: "ZIP code" },
]

/** Шаги проверки: номер, название, минуты, первый экран шага. */
export const STEPS = [
  { n: 1, title: "Photo ID", min: 1, screen: "BenIDChoose" },
  { n: 2, title: "Selfie", min: 1, screen: "BenSelfie" },
  { n: 3, title: "Proof of address", min: 2, screen: "BenAddress" },
  { n: 4, title: "Social Security number", min: 1, screen: "BenTax" },
  { n: 5, title: "Public roles", min: 1, screen: "BenPEP" },
  { n: 6, title: "Review & sign", min: 2, screen: "BenReview" },
] as const

export const TOTAL_STEPS = STEPS.length

export const formatSsnMasked = (ssn: string) => (ssn.length >= 4 ? `•••-••-${ssn.slice(-4)}` : "•••-••-••••")

export const formatToday = (d = new Date()) =>
  d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })

export const formatTime = (d: Date) => d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })

export const COUNTRIES = ["United States", "United Arab Emirates", "United Kingdom", "Canada", "Germany", "France", "Other"]
export const RELATIONSHIPS = ["Spouse", "Child", "Child's spouse", "Parent", "Close associate"]

// Форма «Public roles» заполнена: на «Yes» нужны все поля, на «No» — ничего.
export function pepValid(data: EmilyData) {
  const self = data.pepSelfDetails
  const fam = data.pepFamilyDetails
  const selfOk = data.pepSelf === "no" || Boolean(self.position && self.country && self.from)
  const famOk = data.pepFamily === "no" || Boolean(fam.name && fam.relationship && fam.position && fam.from)
  return selfOk && famOk
}

/** Данные, под которыми стоит подпись. Изменились после подписи — подпись сбрасываем. */
export function signedFields(d: EmilyData) {
  return JSON.stringify([d.license, d.address, d.ssn, d.pepSelf, d.pepSelfDetails, d.pepFamily, d.pepFamilyDetails])
}

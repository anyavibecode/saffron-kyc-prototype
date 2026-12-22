// Персонажи прототипа. Порядок — порядок чипсов в шапке (так идёт сценарий).
// ready: false — флоу ещё не собран, чипс виден, но не нажимается.

export type PersonaId = "layla" | "james" | "emily" | "officer"

export type Persona = {
  id: PersonaId
  name: string
  fullName?: string
  role: string
  place: string
  device: "phone" | "desktop"
  ready: boolean
}

export const PERSONAS: Persona[] = [
  { id: "layla", name: "Layla", role: "Individual investor", place: "Abu Dhabi", device: "phone", ready: false },
  { id: "james", name: "James", role: "Company representative", place: "New York", device: "phone", ready: false },
  { id: "emily", name: "Emily", role: "Beneficial owner", place: "New York", device: "phone", ready: true },
  // Имени офицера в материалах нет — выдуманное (решение человека 2026-12-22), меняется здесь.
  { id: "officer", name: "Omar", fullName: "Omar Haddad", role: "KYC officer", place: "Saffron Capital", device: "desktop", ready: false },
]

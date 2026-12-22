// Общее хранилище прототипа: то, что один персонаж отправил, видят другие.
// Живёт в памяти страницы. Перезагрузка вкладки — всё с начала.

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react"
import type { PersonaId } from "./personas"

export type SubmissionStatus = "in_review" | "approved"

/** Одна отправка в фонд: её покажет список офицера. */
export type Submission = {
  id: string
  from: PersonaId
  personName: string
  /** Компания, если человек проходит проверку за компанию. */
  company?: string
  /** Номер заявки, который видит инвестор. */
  reference: string
  kind: "individual" | "company" | "beneficial_owner"
  jurisdiction: string
  submittedAt: Date
  status: SubmissionStatus
  /** Снимок данных формы на момент отправки. */
  payload: unknown
}

/**
 * Работа офицера над заявкой — то, чего инвестор не видит.
 * Статус для очереди офицера считается из этого и из отправок: New → In review (открыл) →
 * Waiting for client (запросил документ) → Approved (одобрил, `approve`).
 */
export type OfficerCase = {
  /** Офицер открыл заявку: New → In review. */
  opened?: boolean
  /** Запрос документа клиенту: In review → Waiting for client. */
  request?: { document: string; period: string; message: string; replyBy: string; sentAt: string }
  /** Отметки «Checked» по разделам: номер раздела → отмечен ли. Нет записи — как в вайрфрейме. */
  checked?: Record<number, boolean>
  /** Категория клиента, которую выбрал офицер. */
  category?: "Professional Client" | "Retail Client"
  /** Совпадение по санкциям снято как ложное: заметка в журнал и время. */
  cleared?: { note: string; at: string }
  /** День одобрения (ISO), для строки архива. */
  approvedOn?: string
}

type Store = {
  submissions: Submission[]
  submit: (s: Omit<Submission, "id" | "submittedAt" | "status">) => void
  /** Решение офицера: заявка одобрена у всех, кто отправлял под этим номером. */
  approve: (reference: string) => void
  /** Работа офицера по номеру заявки. */
  cases: Record<string, OfficerCase>
  updateCase: (reference: string, patch: Partial<OfficerCase> | ((c: OfficerCase) => Partial<OfficerCase>)) => void
  /** Сколько раз сбросили прототип: флоу пересоздаются с нуля. */
  resetKey: number
  reset: () => void
}

const StoreContext = createContext<Store | null>(null)

export function PrototypeStoreProvider({ children }: { children: ReactNode }) {
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [cases, setCases] = useState<Record<string, OfficerCase>>({})
  const [resetKey, setResetKey] = useState(0)

  const submit = useCallback<Store["submit"]>((s) => {
    setSubmissions((list) => [
      ...list,
      { ...s, id: `${s.from}-${Date.now()}`, submittedAt: new Date(), status: "in_review" },
    ])
  }, [])

  const approve = useCallback((reference: string) => {
    setSubmissions((list) => list.map((s) => (s.reference === reference ? { ...s, status: "approved" } : s)))
  }, [])

  const updateCase = useCallback<Store["updateCase"]>((reference, patch) => {
    setCases((all) => {
      const c = all[reference] ?? {}
      return { ...all, [reference]: { ...c, ...(typeof patch === "function" ? patch(c) : patch) } }
    })
  }, [])

  const reset = useCallback(() => {
    setSubmissions([])
    setCases({})
    setResetKey((k) => k + 1)
  }, [])

  const value = useMemo(
    () => ({ submissions, submit, approve, cases, updateCase, resetKey, reset }),
    [submissions, submit, approve, cases, updateCase, resetKey, reset],
  )
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function usePrototypeStore() {
  const store = useContext(StoreContext)
  if (!store) throw new Error("usePrototypeStore: нет PrototypeStoreProvider")
  return store
}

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

type Store = {
  submissions: Submission[]
  submit: (s: Omit<Submission, "id" | "submittedAt" | "status">) => void
  /** Решение офицера. Пока офицера нет — вызывается служебной кнопкой прототипа. */
  approve: (reference: string) => void
  /** Сколько раз сбросили прототип: флоу пересоздаются с нуля. */
  resetKey: number
  reset: () => void
}

const StoreContext = createContext<Store | null>(null)

export function PrototypeStoreProvider({ children }: { children: ReactNode }) {
  const [submissions, setSubmissions] = useState<Submission[]>([])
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

  const reset = useCallback(() => {
    setSubmissions([])
    setResetKey((k) => k + 1)
  }, [])

  const value = useMemo(
    () => ({ submissions, submit, approve, resetKey, reset }),
    [submissions, submit, approve, resetKey, reset],
  )
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function usePrototypeStore() {
  const store = useContext(StoreContext)
  if (!store) throw new Error("usePrototypeStore: нет PrototypeStoreProvider")
  return store
}

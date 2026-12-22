// Очередь офицера из общего хранилища: кто отправил, статус каждой заявки, строки очереди, счётчик New.
// Один расчёт на консоль Omar и на счётчик его чипса в шапке прототипа (App.tsx).
// Логика перенесена из OfficerFlow.tsx без изменений.

import { useCallback, useMemo } from "react"
import { useCompanyCase } from "@/prototype/company"
import { usePrototypeStore, type OfficerCase } from "@/prototype/store"
import {
  HUDSON_APP,
  HUDSON_CO,
  HUDSON_REF,
  LAYLA_APP,
  LAYLA_REF,
  OTHER_ROWS,
  PERSONS,
  city,
  nextFor,
  sortQueue,
  type QueueRow,
  type QueueStatus,
} from "./data"

const EMPTY: OfficerCase = {}

export function useOfficerQueue() {
  const store = usePrototypeStore()

  // Кто уже отправил. Компания попадает в очередь, только когда отправил James и прошли все владельцы.
  const layla = store.submissions.find((s) => s.reference === LAYLA_REF)
  const hudson = useCompanyCase(HUDSON_REF)
  const laylaIn = Boolean(layla)
  const hudsonIn = Boolean(hudson.companySubmittedAt) && hudson.allOwnersVerified

  const statusOf = useCallback(
    (ref: string): QueueStatus => {
      const c = store.cases[ref] ?? EMPTY
      if (store.submissions.some((s) => s.reference === ref && s.status === "approved")) return "approved"
      if (c.request) return "waiting_for_client"
      if (c.opened) return "in_review"
      return "new"
    },
    [store.cases, store.submissions],
  )

  const rows = useMemo(() => {
    const list: QueueRow[] = [...OTHER_ROWS]
    const own = (ref: string, app: typeof LAYLA_APP | typeof HUDSON_APP, applicant: string, opens: QueueRow["opens"], flags: QueueRow["flags"]): QueueRow => {
      const status = statusOf(ref)
      const c = store.cases[ref] ?? EMPTY
      return {
        reference: ref,
        applicant,
        type: app.type as QueueRow["type"],
        place: city(app.jurisdiction),
        status,
        flags: status === "approved" ? [] : flags,
        submitted: app.submitted_at,
        next: nextFor(status, app.submitted_at, { request: c.request?.document, requestSent: c.request?.sentAt, decided: c.approvedOn }),
        opens,
        decided: c.approvedOn,
      }
    }
    if (laylaIn) list.push(own(LAYLA_REF, LAYLA_APP, PERSONS.layla.full_name, "Review", []))
    if (hudsonIn) {
      const cleared = Boolean(store.cases[HUDSON_REF]?.cleared)
      list.push(own(HUDSON_REF, HUDSON_APP, HUDSON_CO.legal_name, "ReviewCompany", cleared ? [] : [{ text: "Possible sanctions match", tone: "danger" }]))
    }
    return sortQueue(list)
  }, [laylaIn, hudsonIn, statusOf, store.cases])

  const newCount = rows.filter((r) => r.status === "new").length

  return { hudson, laylaIn, hudsonIn, statusOf, rows, newCount }
}

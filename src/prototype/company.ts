// Дело компании в общем хранилище: заявка представителя (James) и проверка владельцев (Emily).
// Связывает роли: James видит, прошла ли Emily, а одобрить компанию можно, только когда
// отправлена заявка компании и прошли все владельцы.
// Michael Chen (30 %) в прототипе своего флоу не имеет — он всегда «Verified», как в вайрфрейме.

import { usePrototypeStore } from "./store"

export function useCompanyCase(reference: string) {
  const { submissions } = usePrototypeStore()
  const company = submissions.find((s) => s.reference === reference && s.kind === "company")
  const emily = submissions.find((s) => s.reference === reference && s.from === "emily")
  const emilyVerifiedAt = emily ? emily.submittedAt : null
  const ownersVerified = emily ? 2 : 1
  const allOwnersVerified = ownersVerified === 2
  const approved = submissions.some((s) => s.reference === reference && s.status === "approved")
  return {
    companySubmittedAt: company ? company.submittedAt : null,
    emilyVerifiedAt,
    ownersVerified,
    allOwnersVerified,
    approved,
    /** Офицер может одобрить: заявка компании отправлена, владельцы прошли, решения ещё нет. */
    canApprove: Boolean(company) && allOwnersVerified && !approved,
  }
}

export const formatDay = (d: Date) => d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" })
export const formatClock = (d: Date) => d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })

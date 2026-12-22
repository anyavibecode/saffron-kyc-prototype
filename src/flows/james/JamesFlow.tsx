// Флоу James Carter, финансовый директор Hudson Ridge Capital LLC (Нью-Йорк): проверка компании.
// Переходы — общий useKycFlow; экраны — по вайрфреймам, на компонентах Emily.

import { useCallback, useEffect, useMemo } from "react"
import { usePrototypeStore } from "@/prototype/store"
import { useKycFlow } from "@/prototype/useKycFlow"
import { useCompanyCase } from "@/prototype/company"
import { PhoneFrame } from "@/components/phone/phone-frame"
import { PrototypePanel } from "@/prototype/PrototypePanel"
import { FitToHeight } from "@/prototype/FitToHeight"
import { JAMES, initialJamesData } from "./data"
import { JamesNavContext, ROOTS, SCREENS, SHEET_HOSTS, type JamesNav, type PageId, type ScreenId } from "./nav"
import { RepChecklist, RepExit, RepHome, Welcome } from "./screens-start"
import { InviteSheet, RepCompany, RepCompanyEdit, RepDocs, RepOwners, RepQualify } from "./screens-company"
import { RepReview } from "./screens-review"
import { RepHomeActive, RepHomeReview, RepHomeWaiting, RepSubmitted } from "./screens-home"

export function JamesFlow() {
  const store = usePrototypeStore()
  const flow = useKycFlow({
    // Анимированная заставка — только у Layla, первой роли сценария.
    // James начинает сразу со входа: узор в конечном кадре, панель поднята. Loader доступен стрелками.
    first: "Main" as PageId,
    roots: ROOTS,
    review: "RepReview",
    exit: "RepExit",
    sheetHosts: SHEET_HOSTS,
    initial: initialJamesData,
  })
  const { data, update, restart, setStack } = flow

  // Дело компании: заявка James и проверка Emily под одним номером. Решение офицера видят оба.
  const company = useCompanyCase(JAMES.reference)
  const approved = company.approved

  const submit = useCallback(() => {
    const snapshot = { ...data, submittedAt: new Date(), done: [1, 2, 3, 4, 5] }
    update(snapshot)
    store.submit({
      from: "james",
      personName: JAMES.fullName,
      company: JAMES.company,
      reference: JAMES.reference,
      kind: "company",
      jurisdiction: JAMES.jurisdiction,
      payload: snapshot,
    })
    restart("RepSubmitted")
  }, [data, update, store, restart])

  // Emily прошла — главная «ждём владельцев» сменяется на «компания на проверке».
  // Компания одобрена — главная превращается в кабинет компании.
  // Только в момент события: стрелки служебной панели показывают любой экран как есть.
  useEffect(() => {
    if (company.allOwnersVerified) setStack((s) => (s[s.length - 1] === "RepHomeWaiting" ? ["RepHomeReview"] : s))
  }, [company.allOwnersVerified, setStack])
  useEffect(() => {
    if (approved) setStack((s) => (s[s.length - 1] === "RepHomeWaiting" || s[s.length - 1] === "RepHomeReview" ? ["RepHomeActive"] : s))
  }, [approved, setStack])

  const nav = useMemo<JamesNav>(() => ({ ...flow, submit, approved, company }), [flow, submit, approved, company])

  return (
    <JamesNavContext.Provider value={nav}>
      <div className="flex h-full items-start justify-center gap-8">
        <FitToHeight>
          <PhoneFrame>
            <Page screen={flow.screen} />
            <InviteSheet />
            <RepExit />
          </PhoneFrame>
        </FitToHeight>
        <PrototypePanel
          screens={SCREENS}
          current={flow.current}
          onJump={(id) => flow.go(id as ScreenId)}
          approveLabel={`Officer approves ${JAMES.company.replace(/ LLC$/, "")}`}
          canApprove={company.canApprove}
          onApprove={() => store.approve(JAMES.reference)}
          thumbs="/thumbs/james"
        />
      </div>
    </JamesNavContext.Provider>
  )
}

function Page({ screen }: { screen: PageId }) {
  switch (screen) {
    // Один и тот же компонент: заставка не перезапускается, панель входа выезжает поверх.
    case "Loader": return <Welcome stage="splash" />
    case "Main": return <Welcome stage="form" />
    case "CodeRep": return <Welcome stage="code" />
    case "RepHome": return <RepHome />
    case "RepChecklist": return <RepChecklist />
    case "RepDocs": return <RepDocs />
    case "RepCompany": return <RepCompany />
    case "RepCompanyEdit": return <RepCompanyEdit />
    case "RepOwners": return <RepOwners sent={false} />
    case "RepOwnersSent": return <RepOwners sent />
    case "RepQualify": return <RepQualify basis="assets" />
    case "RepQualifyOwners": return <RepQualify basis="owners" />
    case "RepQualifyReg": return <RepQualify basis="regulated" />
    case "RepQualifyOther": return <RepQualify basis="other" />
    case "RepReview": return <RepReview />
    case "RepSubmitted": return <RepSubmitted />
    case "RepHomeWaiting": return <RepHomeWaiting />
    case "RepHomeReview": return <RepHomeReview />
    case "RepHomeActive": return <RepHomeActive />
    default: {
      const never: never = screen
      return never
    }
  }
}

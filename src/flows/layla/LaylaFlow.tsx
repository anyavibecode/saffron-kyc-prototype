// Флоу Layla Ahmed Al Mansoori: физлицо из Абу-Даби, вход через UAE PASS, проверка KYC.
// Переходы — общий useKycFlow; экраны — по вайрфреймам, на компонентах Emily.
// Связь с офицером — через общее хранилище: отправка создаёт заявку KYC-2026-04812, одобрение открывает кабинет.

import { useCallback, useEffect, useMemo } from "react"
import { usePrototypeStore } from "@/prototype/store"
import { useKycFlow } from "@/prototype/useKycFlow"
import { PhoneFrame } from "@/components/phone/phone-frame"
import { PrototypePanel } from "@/prototype/PrototypePanel"
import { FitToHeight } from "@/prototype/FitToHeight"
import { LAYLA, UAE, initialLaylaData } from "./data"
import { LaylaNavContext, ROOTS, SCREENS, SHEET_HOSTS, type LaylaNav, type PageId, type ScreenId } from "./nav"
import { Checklist, Exit, Home, UAEPass, Welcome } from "./screens-start"
import { AddressEdit, AddressReview, AddressUpload, CaptureError, PassportCapture, PassportEdit, PassportReview, Selfie } from "./screens-id"
import { InvestorStatus, PEP, SourceOfFunds, Tax, TaxPickerSheet } from "./screens-data"
import { ReviewSign } from "./screens-review"
import { HomeActive, HomeReview, Submitted } from "./screens-home"

export function LaylaFlow() {
  const store = usePrototypeStore()
  const flow = useKycFlow({
    first: "Loader" as PageId,
    roots: ROOTS,
    review: "ReviewSign",
    exit: "ExitModal",
    sheetHosts: SHEET_HOSTS,
    initial: initialLaylaData,
  })
  const { data, update, restart, setStack } = flow

  const mine = store.submissions.find((s) => s.reference === LAYLA.reference)
  const approved = mine?.status === "approved"

  const submit = useCallback(() => {
    const snapshot = { ...data, submittedAt: new Date(), done: [1, 2, 3, 4, 5, 6, 7, 8, 9] }
    update(snapshot)
    store.submit({
      from: "layla",
      personName: LAYLA.fullName,
      reference: LAYLA.reference,
      kind: "individual",
      jurisdiction: LAYLA.jurisdiction,
      payload: snapshot,
    })
    restart("Submitted")
  }, [data, update, store, restart])

  // Офицер одобрил — главная «на проверке» превращается в кабинет инвестора.
  // Только в момент события: стрелки служебной панели показывают любой экран как есть.
  useEffect(() => {
    if (approved) setStack((s) => (s[s.length - 1] === "HomeReview" ? ["HomeActive"] : s))
  }, [approved, setStack])

  /**
   * Прыжок из служебной панели. У пар «пусто / заполнено» один экран, вид зависит от данных:
   * Tax — стран нет, Tax2 — ОАЭ и Великобритания (как в вайрфрейме, обе формы номера);
   * PEP — оба ответа No, PEP2 — оба Yes.
   */
  const jump = useCallback(
    (id: ScreenId) => {
      if (id === "Tax") update({ tax: [] })
      if (id === "Tax2") update((d) => (d.tax.length ? {} : { tax: [{ name: UAE, tin: "" }, { name: "United Kingdom", tin: "" }] }))
      if (id === "PEP") update({ pepSelf: "no", pepFamily: "no" })
      if (id === "PEP2") update({ pepSelf: "yes", pepFamily: "yes" })
      flow.go(id)
    },
    [flow, update],
  )

  const nav = useMemo<LaylaNav>(() => ({ ...flow, submit, approved }), [flow, submit, approved])

  return (
    <LaylaNavContext.Provider value={nav}>
      <div className="flex h-full items-start justify-center gap-8">
        <FitToHeight>
          <PhoneFrame>
            <Page screen={flow.screen} />
            <TaxPickerSheet />
            <Exit />
          </PhoneFrame>
        </FitToHeight>
        <PrototypePanel
          screens={SCREENS}
          current={flow.current}
          onJump={(id) => jump(id as ScreenId)}
          approveLabel={`Officer approves ${LAYLA.firstName}`}
          canApprove={Boolean(mine) && !approved}
          onApprove={() => store.approve(LAYLA.reference)}
          thumbs="/thumbs/layla"
        />
      </div>
    </LaylaNavContext.Provider>
  )
}

function Page({ screen }: { screen: PageId }) {
  switch (screen) {
    // Один и тот же компонент: заставка не перезапускается, панель входа выезжает поверх.
    case "Loader": return <Welcome stage="splash" />
    case "Main": return <Welcome stage="form" />
    case "UAEPass": return <UAEPass />
    case "Home": return <Home />
    case "Checklist": return <Checklist />
    case "PassportCapture": return <PassportCapture />
    case "CaptureError": return <CaptureError />
    case "PassportReview": return <PassportReview />
    case "PassportEdit": return <PassportEdit />
    case "Selfie": return <Selfie />
    case "AddressUpload": return <AddressUpload />
    case "AddressReview": return <AddressReview />
    case "AddressEdit": return <AddressEdit />
    // Tax и Tax2 — один экран: пустой, пока нет стран.
    case "Tax":
    case "Tax2": return <Tax />
    case "InvestorStatus": return <InvestorStatus />
    case "SourceOfFunds": return <SourceOfFunds />
    // PEP и PEP2 — один экран: поля открываются под ответом «Yes».
    case "PEP":
    case "PEP2": return <PEP />
    case "ReviewSign": return <ReviewSign />
    case "Submitted": return <Submitted />
    case "HomeReview": return <HomeReview />
    case "HomeActive": return <HomeActive />
    default: {
      const never: never = screen
      return never
    }
  }
}

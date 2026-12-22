// Флоу Emily Ross, бенефициар 60% Hudson Ridge Capital LLC (Нью-Йорк).

import { useCallback, useEffect, useMemo, useState } from "react"
import { usePrototypeStore } from "@/prototype/store"
import { useCompanyCase } from "@/prototype/company"
import { PhoneFrame } from "@/components/phone/phone-frame"
import { PrototypePanel } from "@/prototype/PrototypePanel"
import { FitToHeight } from "@/prototype/FitToHeight"
import { EMILY, initialEmilyData, type EmilyData } from "./data"
import { EmilyNavContext, SCREENS, isSheet, type EmilyNav, type PageId, type ScreenId, type SheetId } from "./nav"
import { BenChecklist, BenExit, BenHome, Welcome } from "./screens-start"
import { BenIDBack, BenIDChoose, BenIDFront, BenIDReview, BenSelfie } from "./screens-id"
import { BenAddress, BenAddressReview, BenPEP, BenTax } from "./screens-data"
import { BenReview } from "./screens-review"
import { BenHomeActive, BenHomeDone, BenSubmitted } from "./screens-home"

/** С этих экранов «назад» не ведёт: история начинается заново. */
const ROOTS: PageId[] = ["Loader", "Main", "BenHome", "BenSubmitted", "BenHomeDone", "BenHomeActive"]

export function EmilyFlow() {
  const store = usePrototypeStore()
  // Анимированная заставка — только у Layla, первой роли сценария.
  // Emily начинает сразу со входа: узор в конечном кадре, панель поднята. Loader доступен стрелками.
  const [stack, setStack] = useState<PageId[]>(["Main"])
  const [sheet, setSheet] = useState<SheetId | null>(null)
  const [exitOpen, setExitOpen] = useState(false)
  const [fromReview, setFromReview] = useState(false)
  const [data, setData] = useState<EmilyData>(initialEmilyData)

  const screen = stack[stack.length - 1] ?? "Loader"
  const submission = store.submissions.find((s) => s.from === "emily" && s.reference === EMILY.reference)
  const approved = submission?.status === "approved"
  // Компанию одобряют, когда отправлена заявка компании (James) и прошли все владельцы.
  const company = useCompanyCase(EMILY.reference)

  const go = useCallback((id: ScreenId) => {
    if (id === "BenExit") {
      setExitOpen(true)
      return
    }
    setExitOpen(false)
    if (isSheet(id)) {
      setStack((s) => (s[s.length - 1] === "BenReview" ? s : [...s, "BenReview"]))
      setSheet(id)
      return
    }
    setSheet(null)
    if (ROOTS.includes(id)) setFromReview(false)
    // Тот же экран уже сверху (например, под закрытой шторкой) — второй раз в историю не кладём.
    setStack((s) => (ROOTS.includes(id) ? [id] : s[s.length - 1] === id ? s : [...s, id]))
  }, [])

  const back = useCallback(() => {
    setStack((s) => (s.length > 1 ? s.slice(0, -1) : s))
  }, [])

  const update = useCallback<EmilyNav["update"]>((patch) => {
    setData((d) => ({ ...d, ...(typeof patch === "function" ? patch(d) : patch) }))
  }, [])

  const complete = useCallback((step: number) => {
    setData((d) => (d.done.includes(step) ? d : { ...d, done: [...d.done, step].sort((a, b) => a - b) }))
  }, [])

  const next = useCallback(
    (id: ScreenId) => {
      if (!fromReview) return go(id)
      // Правка из шторки проверки: возвращаемся на «Review and sign».
      setFromReview(false)
      setStack((s) => {
        const i = s.lastIndexOf("BenReview")
        return i >= 0 ? s.slice(0, i + 1) : [...s, "BenReview"]
      })
    },
    [fromReview, go],
  )

  const editFromReview = useCallback((id: ScreenId) => {
    setSheet(null)
    // Документ переснимают — старая подпись под ним больше не годится.
    setData((d) => (d.signature ? { ...d, signature: null, signatureReset: true } : d))
    setFromReview(true)
    if (!isSheet(id) && id !== "BenExit") setStack((s) => [...s, id])
  }, [])

  const submit = useCallback(() => {
    const submittedAt = new Date()
    const snapshot: EmilyData = { ...data, submittedAt, done: [1, 2, 3, 4, 5, 6] }
    setData(snapshot)
    store.submit({
      from: "emily",
      personName: EMILY.fullName,
      company: EMILY.company,
      reference: EMILY.reference,
      kind: "beneficial_owner",
      jurisdiction: EMILY.jurisdiction,
      payload: snapshot,
    })
    setStack(["BenSubmitted"])
  }, [data, store])

  // Компания одобрена — главная Emily превращается в кабинет компании.
  // Только в момент одобрения: стрелки служебной панели показывают любой экран как есть.
  useEffect(() => {
    if (approved) setStack((s) => (s[s.length - 1] === "BenHomeDone" ? ["BenHomeActive"] : s))
  }, [approved])

  const nav = useMemo<EmilyNav>(
    () => ({ screen, data, update, complete, go, back, fromReview, next, editFromReview, submit, approved }),
    [screen, data, update, complete, go, back, fromReview, next, editFromReview, submit, approved],
  )

  const current: ScreenId = exitOpen ? "BenExit" : (sheet ?? screen)

  return (
    <EmilyNavContext.Provider value={nav}>
      <div className="flex h-full items-start justify-center gap-8">
        <FitToHeight>
          <PhoneFrame>
            <Page screen={screen} sheet={sheet} onSheet={setSheet} />
            <BenExit open={exitOpen} onOpenChange={setExitOpen} />
          </PhoneFrame>
        </FitToHeight>
        <PrototypePanel
          screens={SCREENS}
          current={current}
          onJump={(id) => go(id as ScreenId)}
          approveLabel={`Officer approves ${EMILY.company.replace(/ LLC$/, "")}`}
          canApprove={company.canApprove}
          onApprove={() => store.approve(EMILY.reference)}
          thumbs="/thumbs/emily"
        />
      </div>
    </EmilyNavContext.Provider>
  )
}

function Page({ screen, sheet, onSheet }: { screen: PageId; sheet: SheetId | null; onSheet: (s: SheetId | null) => void }) {
  switch (screen) {
    // Один и тот же компонент: заставка не перезапускается, панель входа выезжает поверх.
    case "Loader": return <Welcome stage="splash" />
    case "Main": return <Welcome stage="form" />
    case "Code": return <Welcome stage="code" />
    case "BenHome": return <BenHome />
    case "BenChecklist": return <BenChecklist />
    case "BenIDChoose": return <BenIDChoose />
    case "BenIDFront": return <BenIDFront />
    case "BenIDBack": return <BenIDBack />
    case "BenIDReview": return <BenIDReview />
    case "BenSelfie": return <BenSelfie />
    case "BenAddress": return <BenAddress />
    case "BenAddressReview": return <BenAddressReview />
    case "BenTax": return <BenTax />
    case "BenPEP": return <BenPEP />
    case "BenReview": return <BenReview sheet={sheet} onSheet={onSheet} />
    case "BenSubmitted": return <BenSubmitted />
    case "BenHomeDone": return <BenHomeDone />
    case "BenHomeActive": return <BenHomeActive />
    default: {
      const never: never = screen
      return never
    }
  }
}

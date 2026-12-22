// Консоль офицера Omar Haddad (десктоп 1440×900) по вайрфрейму консоли офицера.
// Связь с инвесторами — через общее хранилище: отправка Layla, James и Emily создаёт строку в очереди,
// решение офицера видят их телефоны.

import { useCallback, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { DesktopFrame } from "@/components/desktop/desktop-frame"
import { PANEL_BAR_H, PrototypePanel } from "@/prototype/PrototypePanel"
import { usePrototypeStore, type OfficerCase } from "@/prototype/store"
import { HUDSON_APP, HUDSON_CO, HUDSON_REF, LAYLA_APP, LAYLA_REF, PERSONS, TODAY, WIRE } from "./data"
import { useOfficerQueue } from "./queue"
import { ConsoleShell } from "./blocks"
import { OfficerNavContext, SCREENS, type OfficerNav, type PageId, type ScreenId } from "./nav"
import { Queue } from "./screens-queue"
import { ReviewCompany, ReviewLayla } from "./screens-review"
import { RequestDocument } from "./screens-request"

const EMPTY: OfficerCase = {}

export function OfficerFlow() {
  const store = usePrototypeStore()
  const [page, setPage] = useState<PageId>("Main")
  const [approveOpen, setApproveOpen] = useState(false)
  const [falsePositiveOpen, setFalsePositiveOpen] = useState(false)

  const go = useCallback((p: PageId) => {
    setApproveOpen(false)
    setFalsePositiveOpen(false)
    setPage(p)
  }, [])

  // Кто отправил, статусы, строки очереди и счётчик New — общий расчёт с чипсом Omar в шапке (queue.ts).
  const { hudson, laylaIn, hudsonIn, statusOf, rows, newCount } = useOfficerQueue()
  const inQueue = useCallback((ref: string) => (ref === LAYLA_REF ? laylaIn : ref === HUDSON_REF ? hudsonIn : false), [laylaIn, hudsonIn])

  const caseOf = useCallback((ref: string) => store.cases[ref] ?? EMPTY, [store.cases])

  const open = useCallback(
    (ref: string) => {
      // Открыл — значит взял в работу: New → In review. Остальные статусы не трогаем.
      if (statusOf(ref) === "new") store.updateCase(ref, { opened: true })
      go(ref === LAYLA_REF ? "Review" : "Company")
    },
    [statusOf, store, go],
  )

  const approve = useCallback(
    (ref: string) => {
      // Стрелки служебной панели открывают экраны и неотправленных заявок: одобрить можно только заявку из очереди.
      if (!inQueue(ref)) return
      store.approve(ref)
      store.updateCase(ref, { approvedOn: TODAY })
      go("Main")
    },
    [store, go, inQueue],
  )

  /** Служебная кнопка: отправить заявки Layla, James и Emily, как будто их флоу пройдены. */
  const missing = [!laylaIn && "layla", !hudson.companySubmittedAt && "james", !hudson.emilyVerifiedAt && "emily"].filter(Boolean) as string[]
  const fillQueue = () => {
    const L = PERSONS.layla, J = PERSONS.james, E = PERSONS.emily
    if (missing.includes("layla"))
      store.submit({ from: "layla", personName: L.full_name, reference: LAYLA_REF, kind: "individual", jurisdiction: LAYLA_APP.jurisdiction, payload: null })
    if (missing.includes("james"))
      store.submit({ from: "james", personName: J.full_name, company: HUDSON_CO.legal_name, reference: HUDSON_REF, kind: "company", jurisdiction: HUDSON_APP.jurisdiction, payload: null })
    if (missing.includes("emily"))
      store.submit({ from: "emily", personName: E.full_name, company: HUDSON_CO.legal_name, reference: HUDSON_REF, kind: "beneficial_owner", jurisdiction: HUDSON_APP.jurisdiction, payload: null })
  }

  const hudsonCleared = Boolean(store.cases[HUDSON_REF]?.cleared)
  const current: ScreenId =
    page === "Main" ? "Main" : page === "Review" ? "Review" : page === "Request" ? "Request" : approveOpen ? "ReviewCompanyApprove" : hudsonCleared ? "ReviewCompanyCleared" : "ReviewCompany"

  /** Стрелки служебной панели: экран как в вайрфрейме, статусы в очереди не меняются. */
  const jump = (id: ScreenId) => {
    const clearedAsWire = { cleared: { ...WIRE.falsePositive }, checked: { ...store.cases[HUDSON_REF]?.checked, 3: true } }
    if (id === "ReviewCompany") {
      store.updateCase(HUDSON_REF, (c) => ({ cleared: undefined, checked: { ...c.checked, 3: false } }))
      go("Company")
    } else if (id === "ReviewCompanyCleared") {
      store.updateCase(HUDSON_REF, clearedAsWire)
      go("Company")
    } else if (id === "ReviewCompanyApprove") {
      store.updateCase(HUDSON_REF, clearedAsWire)
      go("Company")
      setApproveOpen(true)
    } else go(id)
  }

  const nav = useMemo<OfficerNav>(
    () => ({
      page,
      go,
      open,
      rows,
      statusOf,
      caseOf,
      updateCase: store.updateCase,
      approveOpen,
      setApproveOpen,
      falsePositiveOpen,
      setFalsePositiveOpen,
      approve,
      inQueue,
      newCount,
    }),
    [page, go, open, rows, statusOf, caseOf, store.updateCase, approveOpen, falsePositiveOpen, approve, inQueue, newCount],
  )

  return (
    <OfficerNavContext.Provider value={nav}>
      <div className="flex h-full items-start justify-center gap-8">
        <FitToBox>
          <DesktopFrame>
            <ConsoleShell newCount={newCount} onApplications={() => go("Main")}>
              <Page page={page} />
            </ConsoleShell>
          </DesktopFrame>
        </FitToBox>
        <PrototypePanel
          screens={SCREENS}
          current={current}
          onJump={(id) => jump(id as ScreenId)}
          approveLabel="Fill queue with sample data"
          canApprove={missing.length > 0}
          onApprove={fillQueue}
        />
      </div>
    </OfficerNavContext.Provider>
  )
}

function Page({ page }: { page: PageId }) {
  // key: другой экран — прокрутка с начала.
  switch (page) {
    case "Main": return <Queue key="Main" />
    case "Review": return <ReviewLayla key="Review" />
    case "Request": return <RequestDocument key="Request" />
    case "Company": return <ReviewCompany key="Company" />
  }
}

/**
 * Уменьшает десктоп под свободное место по ширине и высоте. Не увеличивает больше 100 %.
 * FitToHeight телефонов смотрит только на высоту: телефон узкий, а десктоп в окно ноутбука по ширине не помещается.
 */
function FitToBox({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [left, setLeft] = useState(0)

  useLayoutEffect(() => {
    const o = outer.current, i = inner.current
    if (!o || !i) return
    const fit = () => {
      const w = i.offsetWidth, h = i.offsetHeight
      const W = o.clientWidth, H = o.clientHeight
      // Роль скрыта (hidden): размеров нет — оставляем прошлые, пересчитаем, когда покажут.
      if (!w || !W) return
      // Служебная панель свёрнута в строку внизу справа и заходит в поле на PANEL_BAR_H − 24 px (24 — отступ поля):
      // снизу оставляем это место и ещё 8 px. Десктоп — по центру, больше 100 % не растёт.
      // Раскрытая панель выезжает поверх десктопа — как выдвижная шторка.
      const free = H - (PANEL_BAR_H - 24) - 8
      const k = Math.min(1, W / w, free / h)
      setSize({ w, h })
      setScale(k)
      setLeft((W - w * k) / 2)
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(o)
    return () => ro.disconnect()
  }, [])

  return (
    <div ref={outer} className="h-full min-w-0 flex-1">
      <div style={{ marginLeft: left, width: size.w ? size.w * scale : undefined, height: size.h ? size.h * scale : undefined }}>
        <div ref={inner} className="w-fit origin-top-left" style={{ transform: `scale(${scale})` }}>
          {children}
        </div>
      </div>
    </div>
  )
}

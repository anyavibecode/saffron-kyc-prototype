// Оболочка прототипа: сверху чипсы персонажей, под ними — устройство выбранного персонажа.
// Действия одного персонажа видны другим через общее хранилище (src/prototype/store.tsx).

import { useState, type ComponentType } from "react"
import { ArrowUpRightIcon } from "lucide-react"
import { SaffronLogo } from "@/components/brand/SaffronLogo"
import { Separator } from "@/components/ui/separator"
import { PERSONAS, type PersonaId } from "@/prototype/personas"
import { PersonaChips } from "@/prototype/PersonaChips"
import { PrototypeStoreProvider, usePrototypeStore } from "@/prototype/store"
import { EmilyFlow } from "@/flows/emily/EmilyFlow"
import { JamesFlow } from "@/flows/james/JamesFlow"
import { LaylaFlow } from "@/flows/layla/LaylaFlow"
import { OfficerFlow } from "@/flows/officer/OfficerFlow"
import { useOfficerQueue } from "@/flows/officer/queue"

const FLOWS: Record<PersonaId, ComponentType> = {
  layla: LaylaFlow,
  james: JamesFlow,
  emily: EmilyFlow,
  officer: OfficerFlow,
}

export default function App() {
  return (
    <PrototypeStoreProvider>
      <Shell />
    </PrototypeStoreProvider>
  )
}

function Shell() {
  // По умолчанию — Layla: с неё начинается сценарий (чипс 1).
  const [persona, setPersona] = useState<PersonaId>("layla")
  const { resetKey, submissions } = usePrototypeStore()
  const { newCount } = useOfficerQueue()

  // Счётчик у инвесторов: события, которые роль ещё не видела. Видела — значит, открыли вкладку роли.
  // - одобрение своей заявки офицером (одобрение компании видят и James, и Emily: у обоих отправка с этим номером);
  // - James: Emily прошла проверку (владельцы компании подтверждены);
  // - Emily: James отправил заявку компании.
  const updates = (id: PersonaId) =>
    submissions.filter(
      (s) =>
        (s.from === id && s.status === "approved") ||
        (id === "james" && s.from === "emily") ||
        (id === "emily" && s.from === "james" && s.kind === "company"),
    ).length
  const [seen, setSeen] = useState<{ key: number; by: Partial<Record<PersonaId, number>> }>({ key: resetKey, by: {} })
  const seenBy = seen.key === resetKey ? seen.by : {}
  if (seen.key !== resetKey || (seenBy[persona] ?? 0) !== updates(persona)) {
    setSeen({ key: resetKey, by: { ...seenBy, [persona]: updates(persona) } })
  }
  const unseen = (id: PersonaId) => Math.max(0, updates(id) - (seenBy[id] ?? 0))

  // Флоу роли появляется при первом открытии и дальше остаётся на странице (скрыт атрибутом hidden):
  // при переключении роли экран и введённые данные не теряются, а переходы по решению офицера
  // срабатывают и у скрытых ролей. Start over (новый resetKey) пересоздаёт флоу,
  // на странице остаётся только текущая роль.
  const [opened, setOpened] = useState<{ key: number; ids: PersonaId[] }>({ key: resetKey, ids: [persona] })
  const ids = opened.key === resetKey ? opened.ids : [persona]
  if (opened.key !== resetKey || !ids.includes(persona)) {
    setOpened({ key: resetKey, ids: ids.includes(persona) ? ids : [...ids, persona] })
  }

  // Фон под устройствами — #BBB2B3.
  return (
    <div className="flex h-svh flex-col bg-[#BBB2B3]">
      {/* Шапка: слева логотип и «Prototype», по центру чипсы персонажей, справа ссылка на Style Guide.
          Style Guide открывается в новой вкладке: прототип здесь остаётся на своём экране. */}
      <header className="grid shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-6 border-b bg-background px-6 py-3">
        <div className="flex items-center gap-3">
          <SaffronLogo />
          <Separator orientation="vertical" className="data-[orientation=vertical]:h-8" />
          <span className="text-sm text-muted-foreground">Prototype</span>
        </div>
        {/* Счётчик Omar — то же число, что у Applications в его боковой панели (пропадает, когда он открыл заявку).
            У инвесторов — непросмотренное решение офицера (пропадает, когда открыли вкладку роли). */}
        <PersonaChips
          value={persona}
          onChange={setPersona}
          badges={{ layla: unseen("layla"), james: unseen("james"), emily: unseen("emily"), officer: newCount }}
        />
        <a
          href="/style-guide.html"
          target="_blank"
          rel="noopener"
          className="inline-flex items-center gap-1 justify-self-end text-sm font-medium underline-offset-4 hover:underline"
        >
          Style Guide
          <ArrowUpRightIcon className="size-4" />
        </a>
      </header>

      <main className="min-h-0 flex-1 p-6">
        {PERSONAS.filter((p) => ids.includes(p.id)).map((p) => {
          const Flow = FLOWS[p.id]
          return (
            <div key={p.id} hidden={p.id !== persona} className="relative h-full">
              <Flow key={resetKey} />
            </div>
          )
        })}
      </main>
    </div>
  )
}

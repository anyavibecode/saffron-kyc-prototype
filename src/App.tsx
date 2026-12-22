// Оболочка прототипа: сверху чипсы персонажей, под ними — устройство выбранного персонажа.
// Действия одного персонажа видны другим через общее хранилище (src/prototype/store.tsx).

import { useState } from "react"
import { ArrowUpRightIcon } from "lucide-react"
import { SaffronLogo } from "@/components/brand/SaffronLogo"
import { Separator } from "@/components/ui/separator"
import { DesktopFrame } from "@/components/desktop/desktop-frame"
import { PhoneFrame } from "@/components/phone/phone-frame"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { FitToHeight } from "@/prototype/FitToHeight"
import { PERSONAS, type PersonaId } from "@/prototype/personas"
import { PersonaChips } from "@/prototype/PersonaChips"
import { PrototypeStoreProvider, usePrototypeStore } from "@/prototype/store"
import { EmilyFlow } from "@/flows/emily/EmilyFlow"
import { JamesFlow } from "@/flows/james/JamesFlow"
import { LaylaFlow } from "@/flows/layla/LaylaFlow"
import { OfficerFlow } from "@/flows/officer/OfficerFlow"

export default function App() {
  return (
    <PrototypeStoreProvider>
      <Shell />
    </PrototypeStoreProvider>
  )
}

function Shell() {
  const [persona, setPersona] = useState<PersonaId>("emily")
  const { resetKey } = usePrototypeStore()
  const active = PERSONAS.find((p) => p.id === persona)

  return (
    <div className="flex h-svh flex-col bg-muted/50">
      {/* Шапка: слева логотип и «Prototype», по центру чипсы персонажей, справа ссылка на Style Guide.
          Style Guide открывается в новой вкладке: прототип здесь остаётся на своём экране. */}
      <header className="grid shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-6 border-b bg-background px-6 py-3">
        <div className="flex items-center gap-3">
          <SaffronLogo />
          <Separator orientation="vertical" className="data-[orientation=vertical]:h-8" />
          <span className="text-sm text-muted-foreground">Prototype</span>
        </div>
        <PersonaChips value={persona} onChange={setPersona} />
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
        {persona === "emily" ? (
          <EmilyFlow key={resetKey} />
        ) : persona === "james" ? (
          <JamesFlow key={resetKey} />
        ) : persona === "layla" ? (
          <LaylaFlow key={resetKey} />
        ) : persona === "officer" ? (
          <OfficerFlow key={resetKey} />
        ) : (
          // Флоу ещё не собран: пустое устройство.
          <div className="flex h-full justify-center">
            <FitToHeight>
              {active?.device === "desktop" ? (
                <DesktopFrame>
                  <NotReady />
                </DesktopFrame>
              ) : (
                <PhoneFrame>
                  <NotReady />
                </PhoneFrame>
              )}
            </FitToHeight>
          </div>
        )}
      </main>
    </div>
  )
}

function NotReady() {
  return (
    <Empty className="h-full">
      <EmptyHeader>
        <EmptyTitle>Flow not built yet</EmptyTitle>
        <EmptyDescription>This persona's screens come in a later step.</EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}

// Оболочка прототипа: сверху чипсы персонажей, под ними — устройство выбранного персонажа.
// Действия одного персонажа видны другим через общее хранилище (src/prototype/store.tsx).

import { useState } from "react"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { DesktopFrame } from "@/components/desktop/desktop-frame"
import { PhoneFrame } from "@/components/phone/phone-frame"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { FitToHeight } from "@/prototype/FitToHeight"
import { PERSONAS, type PersonaId } from "@/prototype/personas"
import { PrototypeStoreProvider, usePrototypeStore } from "@/prototype/store"
import { EmilyFlow } from "@/flows/emily/EmilyFlow"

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
      <header className="flex shrink-0 items-center gap-6 border-b bg-background px-6 py-3">
        <div className="leading-tight">
          <div className="font-semibold">Saffron Capital</div>
          <div className="text-xs text-muted-foreground">KYC prototype</div>
        </div>
        <ToggleGroup
          type="single"
          variant="outline"
          spacing={2}
          value={persona}
          onValueChange={(v) => v && setPersona(v as PersonaId)}
          aria-label="Persona"
        >
          {PERSONAS.map((p) => (
            <ToggleGroupItem
              key={p.id}
              value={p.id}
              disabled={!p.ready}
              className="h-auto flex-col items-start gap-0 rounded-full px-4 py-1.5 text-left"
            >
              <span className="text-sm font-semibold">{p.name}</span>
              <span className="text-xs font-normal text-muted-foreground">
                {p.role} · {p.place}
              </span>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </header>

      <main className="min-h-0 flex-1 p-6">
        {persona === "emily" ? (
          <EmilyFlow key={resetKey} />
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

// Чипсы персонажей в шапке прототипа. Персонаж без готового флоу — неактивен.
// Номер перед именем — порядок сценария. badges — счётчик справа от текста: у Omar — новые заявки,
// у инвесторов — решение офицера, которое роль ещё не видела (App.tsx).
// Тот же компонент показывает страница Style Guide.

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { PERSONAS, type PersonaId } from "@/prototype/personas"

export function PersonaChips({
  value,
  onChange,
  badges,
}: {
  value: PersonaId
  onChange: (id: PersonaId) => void
  badges?: Partial<Record<PersonaId, number>>
}) {
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      spacing={2}
      value={value}
      onValueChange={(v) => v && onChange(v as PersonaId)}
      aria-label="Persona"
    >
      {PERSONAS.map((p, i) => {
        const badge = badges?.[p.id] ?? 0
        return (
          <ToggleGroupItem
            key={p.id}
            value={p.id}
            disabled={!p.ready}
            className="h-auto items-center gap-2.5 rounded-full py-1.5 pr-3 pl-1.5 text-left"
          >
            {/* Номер — в круге, как в списке шагов (components/mobile/kyc.tsx, StepList), но бордовый. */}
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-wine text-xs font-bold text-white tabular-nums">
              {i + 1}
            </span>
            <span className="flex flex-col items-start">
              <span className="text-sm font-semibold">{p.name}</span>
              <span className="text-xs font-normal text-muted-foreground">
                {p.role} · {p.place}
              </span>
            </span>
            {/* Место под счётчик есть у каждого чипса: появился счётчик — ширина чипса и шапки не меняется.
                Кружок — как у Applications в боковой панели консоли (flows/officer/blocks.tsx). */}
            <span className="grid size-5 shrink-0 place-items-center">
              {badge > 0 && (
                <span
                  className="grid size-5 place-items-center rounded-full bg-brand-vermilion text-xs font-bold text-white"
                  aria-label={`${badge} new`}
                >
                  {badge}
                </span>
              )}
            </span>
          </ToggleGroupItem>
        )
      })}
    </ToggleGroup>
  )
}

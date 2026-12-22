// Чипсы персонажей в шапке прототипа. Персонаж без готового флоу — неактивен.
// Тот же компонент показывает страница Style Guide.

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { PERSONAS, type PersonaId } from "@/prototype/personas"

export function PersonaChips({ value, onChange }: { value: PersonaId; onChange: (id: PersonaId) => void }) {
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      spacing={2}
      value={value}
      onValueChange={(v) => v && onChange(v as PersonaId)}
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
  )
}

// Поля форм флоу проверки для всех ролей: переключатели, чипсы, поля с подписью,
// вопрос «публичная должность» с полями под «Yes».
// YesNoToggle, PepQuestion, TextField, SelectField, RoleFields перенесены из флоу Emily
// (src/flows/emily/screens-data.tsx) без изменения разметки.

import type { ReactNode } from "react"
import { cn } from "cn"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Separator } from "@/components/ui/separator"
import { Toggle } from "@/components/ui/toggle"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { fillOnClick } from "@/prototype/autofill"

export type YesNo = "no" | "yes"

/** Выбор одного из коротких вариантов в ряд (сегменты). Пустое value — ещё не выбрано. */
export function Segmented<V extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: V | ""
  options: readonly { value: V; label: string }[]
  onChange: (v: V) => void
  /** Подпись для экранного чтеца. */
  label?: string
}) {
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      value={value}
      onValueChange={(v) => v && onChange(v as V)}
      className="w-full"
      aria-label={label}
    >
      {options.map((o) => (
        <ToggleGroupItem key={o.value} value={o.value} className="h-12 flex-1 whitespace-normal leading-tight">
          {o.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}

const YES_NO = [
  { value: "no", label: "No" },
  { value: "yes", label: "Yes" },
] as const

export function YesNoToggle({ value, onChange, label }: { value: YesNo | ""; onChange: (v: YesNo) => void; label?: string }) {
  return <Segmented value={value} options={YES_NO} onChange={onChange} label={label} />
}

/** Чипсы с выбором нескольких вариантов. exclusive — вариант, который снимает остальные («None»). */
export function ChipsMulti({
  options,
  value,
  onChange,
  exclusive,
  label,
}: {
  options: readonly string[]
  value: readonly string[]
  onChange: (v: string[]) => void
  exclusive?: string
  label?: string
}) {
  const toggle = (o: string, on: boolean) => {
    if (!on) return onChange(value.filter((x) => x !== o))
    if (o === exclusive) return onChange([o])
    // Порядок — как в списке вариантов, чтобы сводка читалась одинаково.
    const next = new Set([...value.filter((x) => x !== exclusive), o])
    onChange(options.filter((x) => next.has(x)))
  }
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <Toggle
          key={o}
          variant="outline"
          pressed={value.includes(o)}
          onPressedChange={(on) => toggle(o, on)}
          className="h-10 rounded-full px-4 data-[state=on]:border-primary data-[state=on]:bg-primary/10 data-[state=on]:text-primary"
        >
          {o}
        </Toggle>
      ))}
    </div>
  )
}

/** Подпись поля и справа — откуда значение («From MRZ», «From contract»). */
export function SourceLabel({ htmlFor, children, source }: { htmlFor: string; children: ReactNode; source?: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <FieldLabel htmlFor={htmlFor}>{children}</FieldLabel>
      {source && (
        <Badge variant="secondary" className="font-medium">
          {source}
        </Badge>
      )}
    </div>
  )
}

/** Вопрос с ответом на отдельной строке над вариантами. */
export function Question({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("space-y-2.5", className)}>
      <div className="text-sm font-semibold">{title}</div>
      {children}
    </div>
  )
}

type FieldProps = { id: string; label: string; value: string; onChange: (v: string) => void; sample: string }

export function TextField({ id, label, value, onChange, sample, placeholder }: FieldProps & { placeholder?: string }) {
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        {...fillOnClick(value, sample, onChange)}
        className="h-12"
      />
    </Field>
  )
}

export function SelectField({ id, label, value, options, onChange, sample }: FieldProps & { options: readonly string[] }) {
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <NativeSelect
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        {...fillOnClick(value, sample, onChange)}
        className="h-12 w-full"
      >
        <NativeSelectOption value="">Choose</NativeSelectOption>
        {options.map((o) => (
          <NativeSelectOption key={o} value={o}>
            {o}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </Field>
  )
}

/** Должность, страна, период — общая часть для «я» и «родственник». */
export type PepRole = { position: string; country: string; from: string; to: string; current: boolean }
export type RoleSample = { position: string; country: string; from: string; to: string }

export function RoleFields({
  prefix,
  value,
  onChange,
  stillLabel,
  sample,
  countries,
}: {
  prefix: string
  value: PepRole
  onChange: (patch: Partial<PepRole>) => void
  stillLabel: string
  sample: RoleSample
  countries: readonly string[]
}) {
  return (
    <>
      <TextField id={`${prefix}-pos`} label="Position" value={value.position} sample={sample.position} onChange={(v) => onChange({ position: v })} />
      <SelectField id={`${prefix}-country`} label="Country" value={value.country} sample={sample.country} options={countries} onChange={(v) => onChange({ country: v })} />
      <div className="grid grid-cols-2 gap-3">
        <TextField id={`${prefix}-from`} label="From" placeholder="MM YYYY" value={value.from} sample={sample.from} onChange={(v) => onChange({ from: v })} />
        {!value.current && (
          <TextField id={`${prefix}-to`} label="To" placeholder="MM YYYY" value={value.to} sample={sample.to} onChange={(v) => onChange({ to: v })} />
        )}
      </div>
      <div className="flex items-center gap-2.5">
        <Checkbox id={`${prefix}-current`} checked={value.current} onCheckedChange={(c) => onChange({ current: c === true })} />
        <Label htmlFor={`${prefix}-current`} className="font-normal">
          {stillLabel}
        </Label>
      </div>
    </>
  )
}

/** Карточка вопроса «публичная должность»: вопрос, пояснение, No / Yes; на «Yes» — поля. */
export function PepQuestion({
  question,
  hint,
  value,
  onChange,
  children,
}: {
  question: string
  hint: string
  value: YesNo
  onChange: (v: YesNo) => void
  children: ReactNode
}) {
  return (
    <Card className="gap-4">
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <h2 className="leading-snug font-semibold">{question}</h2>
          <p className="text-sm text-muted-foreground">{hint}</p>
        </div>
        <YesNoToggle value={value} onChange={onChange} />
        {value === "yes" && (
          <>
            <Separator />
            <div className="space-y-4">{children}</div>
          </>
        )}
      </CardContent>
    </Card>
  )
}

export const PEP_SELF_QUESTION = "Do you hold, or have you ever held, a prominent public position?"
export const PEP_SELF_HINT =
  "For example: head of state or minister, member of parliament, senior judge, ambassador, senior military officer, senior official of a political party, executive of a state-owned company or an international organisation."
export const PEP_FAMILY_QUESTION = "Does a family member or close associate hold, or have they held, such a position?"
export const PEP_FAMILY_HINT =
  "Family means a spouse, children and their spouses, or parents. A close associate is someone you own a business with or have close business ties to."

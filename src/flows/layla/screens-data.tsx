// Шаги 5–8: Tax / Tax2 и шторка TaxPicker, InvestorStatus, SourceOfFunds, PEP / PEP2.
// Формы шагов (TaxForm, InvestorForm, FundsForm, PepForm) — общие для экранов шагов и шторок проверки.

import { useState, type ReactNode } from "react"
import { CheckIcon, InfoIcon, LandmarkIcon, PlusIcon, SearchIcon, UploadIcon } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Separator } from "@/components/ui/separator"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { useLater } from "@/hooks/use-later"
import { cn } from "cn"
import { PhoneSheet } from "@/components/phone/phone-sheet"
import { FileRow, RadioCards, Screen, ScreenTitle, StatusBadge, UploadBox } from "@/components/mobile/blocks"
import {
  ChipsMulti,
  PEP_FAMILY_HINT,
  PEP_FAMILY_QUESTION,
  PEP_SELF_HINT,
  PEP_SELF_QUESTION,
  PepQuestion,
  Question,
  RoleFields,
  Segmented,
  SelectField,
  SourceLabel,
  TextField,
  YesNoToggle,
} from "@/components/mobile/forms"
import { fillOnClick } from "@/prototype/autofill"
import {
  ASSET_FILES,
  COUNTRIES,
  COUNTRY_NAMES,
  CURRENCIES,
  DECISIONS,
  EMPLOYMENT,
  INCOMES,
  INVESTED_IN,
  LAYLA_SAMPLES,
  QUALIFICATIONS,
  RELATIONSHIPS,
  SOURCES,
  SOURCE_DOCS,
  TRADES,
  TRADE_SIZES,
  YEARS,
  countryInfo,
  emptyPerson,
  fundsValid,
  investorValid,
  pepValid,
  taxValid,
  type PepPerson,
} from "./data"
import { useLayla } from "./nav"
import { useStepBar } from "./screens-start"

// ---------- 11 Tax, 11b Tax2: шаг 5 ----------
export function Tax() {
  const { go, replace, data, complete, next } = useLayla()
  const bar = useStepBar("Tax residency", 5)
  const empty = data.tax.length === 0
  return (
    <Screen
      header={bar}
      footer={
        <Button
          size="xl"
          className="w-full"
          disabled={!taxValid(data)}
          onClick={() => {
            complete(5)
            next("InvestorStatus")
          }}
        >
          Continue
        </Button>
      }
    >
      <ScreenTitle
        title="Where are you tax resident?"
        lead="We're required to report this under CRS. Add every country where you're tax resident."
      />
      {empty ? (
        // Ничего не подставляем: налоговое резидентство нельзя угадать.
        <button
          type="button"
          onClick={() => go("TaxPicker")}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-5 font-semibold transition-colors outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <PlusIcon className="size-4" /> Add country of residence
        </button>
      ) : (
        // Убрали последнюю страну — снова пустой экран, не удлиняя историю.
        <TaxForm onAdd={() => go("TaxPicker")} onEmptied={() => replace("Tax")} />
      )}
    </Screen>
  )
}

/** Карточки стран, «Add another country» и обещание сообщить об изменениях. Шаг 5 и шторка проверки. */
export function TaxForm({ onAdd, onEmptied }: { onAdd: () => void; onEmptied?: () => void }) {
  const { data, update } = useLayla()
  const setTin = (name: string, tin: string) => update((d) => ({ tax: d.tax.map((t) => (t.name === name ? { ...t, tin } : t)) }))
  return (
    <div className="space-y-4">
      {data.tax.map((t) => {
        const info = countryInfo(t.name)
        const id = `tin-${t.name.replace(/\W/g, "")}`
        return (
          <Card key={t.name} className="gap-3 py-4">
            <CardContent className="space-y-3 px-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-semibold">{t.name}</h2>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-muted-foreground"
                  onClick={() => {
                    if (data.tax.length === 1) onEmptied?.()
                    update((d) => ({ tax: d.tax.filter((x) => x.name !== t.name) }))
                  }}
                >
                  Remove
                </Button>
              </div>
              {info?.tin === false ? (
                <Alert className="border-brand-success/30 bg-brand-success/10 text-brand-success">
                  <CheckIcon />
                  <AlertDescription className="text-brand-success">
                    The UAE doesn't issue tax ID numbers to individuals, so you don't need one.
                  </AlertDescription>
                </Alert>
              ) : (
                <Field>
                  <FieldLabel htmlFor={id}>Tax ID number (TIN)</FieldLabel>
                  <Input
                    id={id}
                    className="h-12"
                    placeholder={info?.tinHint ? "e.g. 1234567890" : undefined}
                    value={t.tin}
                    onChange={(e) => setTin(t.name, e.target.value)}
                    {...fillOnClick(t.tin, LAYLA_SAMPLES.tin, (v) => setTin(t.name, v))}
                  />
                  {info?.tinHint && <FieldDescription>{info.tinHint}</FieldDescription>}
                  {/* Что дальше без номера — в вайрфреймах не нарисовано: ссылка никуда не ведёт. */}
                  <Button variant="link" className="h-auto self-start p-0">
                    I can't get a TIN for this country
                  </Button>
                </Field>
              )}
            </CardContent>
          </Card>
        )
      })}
      <Button variant="ghost" className="-ml-3 font-semibold" onClick={onAdd}>
        <PlusIcon /> Add another country
      </Button>
      <div className="flex items-start gap-3">
        <Checkbox id="tax-promise" className="mt-0.5" checked={data.taxPromise} onCheckedChange={(c) => update({ taxPromise: c === true })} />
        <Label htmlFor="tax-promise" className="leading-snug font-normal">
          I'll tell the fund within 30 days if my tax residency changes
        </Label>
      </div>
    </div>
  )
}

/** Название страны: совпадение с поиском — жирным. */
function Highlight({ text, query }: { text: string; query: string }) {
  const i = query ? text.toLowerCase().indexOf(query.toLowerCase()) : -1
  if (i < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, i)}
      <b className="font-semibold">{text.slice(i, i + query.length)}</b>
      {text.slice(i + query.length)}
    </>
  )
}

/** Поиск страны: уже добавленные — серым с «Added», выбранная — с галочкой, «Add country» внизу. */
export function CountryPicker({ onAdd, className }: { onAdd: (name: string) => void; className?: string }) {
  const { data } = useLayla()
  const [query, setQuery] = useState("")
  const [picked, setPicked] = useState<string | null>(null)
  const added = data.tax.map((t) => t.name)
  const results = COUNTRIES.filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase()))
  return (
    <div className={cn("flex min-h-0 flex-1 flex-col", className)}>
      <InputGroup className="h-12">
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        <InputGroupInput
          aria-label="Search countries"
          placeholder="Search countries"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setPicked(null)
          }}
        />
      </InputGroup>
      <ul className="-mx-2 mt-3 min-h-0 flex-1 overflow-y-auto">
        {results.map((c) => {
          const isAdded = added.includes(c.name)
          const isPicked = picked === c.name
          return (
            <li key={c.name}>
              <button
                type="button"
                disabled={isAdded}
                onClick={() => setPicked(c.name)}
                className={cn(
                  "flex w-full items-center justify-between gap-3 rounded-lg px-3 py-3 text-left",
                  isAdded ? "text-muted-foreground" : "hover:bg-accent",
                  isPicked && "bg-muted",
                )}
              >
                <span>
                  <Highlight text={c.name} query={query.trim()} />
                </span>
                {isAdded && <span className="text-xs">Added</span>}
                {isPicked && <CheckIcon className="size-4" />}
              </button>
            </li>
          )
        })}
        {results.length === 0 && <li className="px-3 py-3 text-sm text-muted-foreground">No countries match "{query}"</li>}
      </ul>
      <div className="-mx-5 mt-2 border-t px-5 pt-3">
        <Button size="xl" className="w-full" disabled={!picked} onClick={() => picked && onAdd(picked)}>
          Add country
        </Button>
      </div>
    </div>
  )
}

/** Добавить страну в данные. */
export function useAddCountry() {
  const { update } = useLayla()
  return (name: string) => update((d) => (d.tax.some((t) => t.name === name) ? {} : { tax: [...d.tax, { name, tin: "" }] }))
}

// ---------- 11a TaxPicker: шторка поиска страны ----------
// Без ✕: закрывается смахиванием вниз или нажатием на затемнение.
export function TaxPickerSheet() {
  const { sheet, setSheet, replace } = useLayla()
  const add = useAddCountry()
  const open = sheet === "TaxPicker"
  return (
    <PhoneSheet open={open} onOpenChange={(o) => !o && setSheet(null)} title="Add country of residence" className="h-[85%]">
      {open && (
        <div className="flex min-h-0 flex-1 flex-col px-5 pt-3 pb-8">
          <h2 className="mb-4 font-serif text-2xl font-bold">Add country of residence</h2>
          <CountryPicker
            onAdd={(name) => {
              add(name)
              replace("Tax2")
            }}
          />
        </div>
      )}
    </PhoneSheet>
  )
}

// ---------- 12 InvestorStatus: шаг 6 ----------
export function InvestorStatus() {
  const { data, complete, next } = useLayla()
  const bar = useStepBar("Investor status", 6)
  return (
    <Screen
      header={bar}
      footer={
        <Button
          size="xl"
          className="w-full"
          disabled={!investorValid(data)}
          onClick={() => {
            complete(6)
            next("SourceOfFunds")
          }}
        >
          Continue
        </Button>
      }
    >
      <ScreenTitle
        title="Show you qualify as a Professional Client"
        lead="This fund is open only to Professional Clients under ADGM rules."
      />
      <Alert className="bg-muted/60">
        <InfoIcon />
        <AlertDescription>
          You qualify with net assets of at least USD 1 million, not counting your main home, and enough investment
          experience.
        </AlertDescription>
      </Alert>
      <InvestorForm />
    </Screen>
  )
}

function SectionHead({ title, lead }: { title: string; lead: string }) {
  return (
    <div className="mt-7 mb-4">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-0.5 text-sm text-muted-foreground">{lead}</p>
    </div>
  )
}

/** Доказательства активов и опыт инвестирования. Шаг 6 и шторка проверки. */
export function InvestorForm() {
  const { data, update } = useLayla()
  const left = ASSET_FILES.map((_, i) => i).filter((i) => !data.assetFiles.includes(i))
  return (
    <>
      <SectionHead
        title="Proof of assets"
        lead="Bank or broker balance statements from the last 3 months, documents for other assets such as property or company shares, or a letter from your accountant."
      />
      {/* Подключение банка ещё не спроектировано: только кнопка. */}
      <Button size="xl" className="w-full">
        <LandmarkIcon /> Connect your bank
      </Button>
      <p className="mt-2 text-center text-xs text-muted-foreground">
        UAE banks via Open Finance. We only see balances, and you can connect several banks.
      </p>
      <div className="my-5 flex items-center gap-3 text-xs font-semibold tracking-wider text-muted-foreground">
        <Separator className="flex-1" />
        OR UPLOAD DOCUMENTS
        <Separator className="flex-1" />
      </div>
      <div className="space-y-2">
        {data.assetFiles.map((i) => (
          <FileRow
            key={i}
            state="file"
            title={ASSET_FILES[i]!.name}
            meta={ASSET_FILES[i]!.desc}
            onRemove={() => update((d) => ({ assetFiles: d.assetFiles.filter((x) => x !== i) }))}
          />
        ))}
      </div>
      {left.length > 0 && (
        <UploadBox
          className={data.assetFiles.length ? "mt-2" : "mt-0"}
          caption="Add as many files as you need, up to 10 MB each"
          onDone={() => update((d) => ({ assetFiles: [...d.assetFiles, left[0]!] }))}
        />
      )}

      <SectionHead title="Investment experience" lead="Tell us how you invest." />
      <div className="space-y-6">
        <Question title="How long have you been investing?">
          <Segmented label="Years investing" value={data.years} options={YEARS} onChange={(v) => update({ years: v })} />
        </Question>
        <Question title="How often do you trade?">
          <RadioCards name="Trading frequency" value={data.trades} options={TRADES} onChange={(v) => update({ trades: v })} />
        </Question>
        <Question title="What have you invested in?">
          <ChipsMulti label="Invested in" options={INVESTED_IN} value={data.investedIn} onChange={(v) => update({ investedIn: v })} />
        </Question>
        <div>
          <SelectField
            id="trade-size"
            label="What's your typical trade size?"
            value={data.tradeSize}
            options={TRADE_SIZES}
            sample={LAYLA_SAMPLES.tradeSize}
            onChange={(v) => update({ tradeSize: v })}
          />
        </div>
        <Question title="How do you make investment decisions?">
          <RadioCards name="Investment decisions" value={data.decisions} options={DECISIONS} onChange={(v) => update({ decisions: v })} />
        </Question>
        <Question title="Have you worked in a professional role in finance?">
          <YesNoToggle label="Worked in finance" value={data.financeRole} onChange={(v) => update({ financeRole: v })} />
          {data.financeRole === "yes" && (
            <div className="space-y-4 pt-2">
              <TextField
                id="fin-company"
                label="Company"
                value={data.financeCompany}
                sample={LAYLA_SAMPLES.financeCompany}
                onChange={(v) => update({ financeCompany: v })}
              />
              <TextField
                id="fin-role"
                label="Role"
                value={data.financeTitle}
                sample={LAYLA_SAMPLES.financeTitle}
                onChange={(v) => update({ financeTitle: v })}
              />
            </div>
          )}
        </Question>
        <Question title="Do you have a financial qualification?">
          <ChipsMulti label="Qualifications" options={QUALIFICATIONS} exclusive="None" value={data.quals} onChange={(v) => update({ quals: v })} />
          {data.quals.includes("Other") && (
            <div className="pt-2">
              <TextField
                id="qual-other"
                label="Which qualification?"
                value={data.qualOther}
                sample={LAYLA_SAMPLES.qualOther}
                onChange={(v) => update({ qualOther: v })}
              />
            </div>
          )}
        </Question>
      </div>
    </>
  )
}

// ---------- 13 SourceOfFunds: шаг 7 ----------
export function SourceOfFunds() {
  const { data, complete, next } = useLayla()
  const bar = useStepBar("Source of funds", 7)
  return (
    <Screen
      header={bar}
      footer={
        <Button
          size="xl"
          className="w-full"
          disabled={!fundsValid(data)}
          onClick={() => {
            complete(7)
            next("PEP")
          }}
        >
          Continue
        </Button>
      }
    >
      <ScreenTitle title="Where does the money come from?" lead="Tell us about your income and the money you'll invest." />
      <FundsForm />
    </Screen>
  )
}

/** Документ, которого ещё нет: строка «Needed», нажатие — загрузка. */
function NeededDocRow({ title, onUpload }: { title: string; onUpload: () => void }) {
  const [busy, setBusy] = useState(false)
  const later = useLater()
  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => {
        setBusy(true)
        later(onUpload, 1200)
      }}
      className="flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      {busy ? <Spinner className="size-5 shrink-0" /> : <UploadIcon className="size-5 shrink-0 text-muted-foreground" />}
      <span className="min-w-0 flex-1 font-medium leading-snug">{busy ? "Reading your document…" : title}</span>
      {!busy && <StatusBadge tone="warning">Needed</StatusBadge>}
    </button>
  )
}

/** Работа, доход, источник денег, сумма, документы. Шаг 7 и шторка проверки. */
export function FundsForm() {
  const { data, update } = useLayla()
  return (
    <div className="space-y-6">
      <Question title="Employment status">
        <Segmented label="Employment status" value={data.employment} options={EMPLOYMENT} onChange={(v) => update({ employment: v })} />
      </Question>
      {data.employment !== "none" && (
        <>
          <Field>
            <SourceLabel htmlFor="employer" source="From Emirates ID">Employer</SourceLabel>
            <Input id="employer" className="h-12" value={data.employer} onChange={(e) => update({ employer: e.target.value })} />
          </Field>
          <Field>
            <SourceLabel htmlFor="job-title" source="From Emirates ID">Job title</SourceLabel>
            <Input id="job-title" className="h-12" value={data.jobTitle} onChange={(e) => update({ jobTitle: e.target.value })} />
          </Field>
        </>
      )}
      <SelectField
        id="income"
        label="Annual income"
        value={data.income}
        options={INCOMES}
        sample={LAYLA_SAMPLES.income}
        onChange={(v) => update({ income: v })}
      />
      <Question title="Source of the money you'll invest">
        <ChipsMulti label="Source of the money" options={SOURCES} value={data.sources} onChange={(v) => update({ sources: v })} />
      </Question>
      <div className="grid grid-cols-[112px_1fr] gap-3">
        <Field>
          <FieldLabel htmlFor="currency">Currency</FieldLabel>
          <NativeSelect id="currency" value={data.currency} onChange={(e) => update({ currency: e.target.value })} className="h-12 w-full">
            {CURRENCIES.map((c) => (
              <NativeSelectOption key={c} value={c}>
                {c}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
        <Field>
          <FieldLabel htmlFor="amount">Amount to invest</FieldLabel>
          <Input
            id="amount"
            inputMode="numeric"
            className="h-12"
            value={data.amount}
            onChange={(e) => update({ amount: e.target.value })}
            {...fillOnClick(data.amount, LAYLA_SAMPLES.amount, (v) => update({ amount: v }))}
          />
        </Field>
      </div>
      <Field>
        <FieldLabel htmlFor="notes">Anything to add?</FieldLabel>
        <Textarea
          id="notes"
          rows={3}
          placeholder="E.g. savings from salary and dividends since 2015"
          value={data.notes}
          onChange={(e) => update({ notes: e.target.value })}
          {...fillOnClick(data.notes, LAYLA_SAMPLES.notes, (v) => update({ notes: v }))}
        />
      </Field>
      {data.sources.length > 0 && (
        <Question title="Supporting documents">
          <div className="space-y-2">
            {data.sources.map((s) => {
              const doc = SOURCE_DOCS[s]!
              return data.sourceDocs[s] ? (
                <FileRow
                  key={s}
                  state="file"
                  title={doc.file}
                  meta={doc.desc}
                  onRemove={() => update((d) => ({ sourceDocs: { ...d.sourceDocs, [s]: false } }))}
                />
              ) : (
                <NeededDocRow key={s} title={doc.title} onUpload={() => update((d) => ({ sourceDocs: { ...d.sourceDocs, [s]: true } }))} />
              )
            })}
          </div>
        </Question>
      )}
    </div>
  )
}

// ---------- 14 PEP, 14a PEP2: шаг 8 ----------
export function PEP() {
  const { data, complete, next, replace } = useLayla()
  const bar = useStepBar("Public roles", 8)
  return (
    <Screen
      header={bar}
      footer={
        <Button
          size="xl"
          className="w-full"
          disabled={!pepValid(data)}
          onClick={() => {
            complete(8)
            next("ReviewSign")
          }}
        >
          Continue
        </Button>
      }
    >
      <ScreenTitle
        title="Do you hold a public role?"
        lead="We ask everyone. A yes doesn't stop your application, it means we'll ask a few more questions."
      />
      {/* Ответ «Yes» — это экран PEP2 вайрфрейма; один экран, история не удлиняется. */}
      <PepForm onAnswered={(anyYes) => replace(anyYes ? "PEP2" : "PEP")} />
    </Screen>
  )
}

function PersonFields({ index, person, onChange }: { index: number; person: PepPerson; onChange: (p: Partial<PepPerson>) => void }) {
  const s = LAYLA_SAMPLES.pepFamily
  return (
    <>
      <TextField id={`fam${index}-name`} label="Full name of the person" value={person.name} sample={s.name} onChange={(v) => onChange({ name: v })} />
      <SelectField
        id={`fam${index}-rel`}
        label="Relationship to you"
        value={person.relationship}
        sample={s.relationship}
        options={RELATIONSHIPS}
        onChange={(v) => onChange({ relationship: v })}
      />
      <RoleFields prefix={`fam${index}`} value={person} onChange={onChange} stillLabel="They still hold this position" sample={s} countries={COUNTRY_NAMES} />
    </>
  )
}

/** Два вопроса про публичные должности. Шаг 8 и шторка проверки. */
export function PepForm({ onAnswered }: { onAnswered?: (anyYes: boolean) => void }) {
  const { data, update } = useLayla()
  const setPerson = (i: number, p: Partial<PepPerson>) =>
    update((d) => ({ pepPeople: d.pepPeople.map((x, k) => (k === i ? { ...x, ...p } : x)) }))
  return (
    <div className="space-y-4">
      <PepQuestion
        question={PEP_SELF_QUESTION}
        hint={PEP_SELF_HINT}
        value={data.pepSelf}
        onChange={(v) => {
          update({ pepSelf: v })
          onAnswered?.(v === "yes" || data.pepFamily === "yes")
        }}
      >
        <RoleFields
          prefix="self"
          value={data.pepSelfDetails}
          onChange={(p) => update((d) => ({ pepSelfDetails: { ...d.pepSelfDetails, ...p } }))}
          stillLabel="I still hold this position"
          sample={LAYLA_SAMPLES.pepSelf}
          countries={COUNTRY_NAMES}
        />
      </PepQuestion>
      <PepQuestion
        question={PEP_FAMILY_QUESTION}
        hint={PEP_FAMILY_HINT}
        value={data.pepFamily}
        onChange={(v) => {
          update({ pepFamily: v })
          onAnswered?.(v === "yes" || data.pepSelf === "yes")
        }}
      >
        {data.pepPeople.map((p, i) => (
          <PersonBlock
            key={i}
            first={i === 0}
            onRemove={() => update((d) => ({ pepPeople: d.pepPeople.filter((_, k) => k !== i) }))}
          >
            <PersonFields index={i} person={p} onChange={(x) => setPerson(i, x)} />
          </PersonBlock>
        ))}
        <Button variant="ghost" className="-ml-3 self-start font-semibold" onClick={() => update((d) => ({ pepPeople: [...d.pepPeople, emptyPerson()] }))}>
          <PlusIcon /> Add another person
        </Button>
      </PepQuestion>
    </div>
  )
}

/** Второй и следующие люди — с чертой сверху и «Remove». */
function PersonBlock({ first, onRemove, children }: { first: boolean; onRemove: () => void; children: ReactNode }) {
  if (first) return <>{children}</>
  return (
    <>
      <Separator />
      <div className="flex items-center justify-between">
        <Badge variant="secondary">Another person</Badge>
        <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={onRemove}>
          Remove
        </Button>
      </div>
      {children}
    </>
  )
}

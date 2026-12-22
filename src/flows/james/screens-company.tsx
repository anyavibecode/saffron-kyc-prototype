// Шаги 1–4: RepDocs, RepCompany ⇄ RepCompanyEdit, RepOwners → RepAddPerson (шторка) → RepOwnersSent,
// RepQualify и три его варианта (один экран, доказательства меняются с выбранным основанием).

import { useState, type ReactNode } from "react"
import { InfoIcon } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { PhoneSheet } from "@/components/phone/phone-sheet"
import { DetailsCard, FileRow, RadioCards, Screen, ScreenTitle, StatusBadge, StepTopBar, UploadBox } from "@/components/mobile/blocks"
import { fillOnClick } from "@/prototype/autofill"
import {
  BASES,
  COMPANY_DOCS,
  COMPANY_ROWS,
  COMPANY_TYPES,
  JAMES,
  JAMES_SAMPLES,
  OWNERS,
  REGULATORS,
  STATES,
  TAX_CLASSES,
  isEmail,
  registeredAddress,
  type Basis,
  type Company,
} from "./data"
import { useJames, type PageId } from "./nav"
import { useStepBar } from "./screens-start"

// ---------- R4 RepDocs: шаг 1 ----------
export function RepDocs() {
  const { data, complete, next } = useJames()
  const bar = useStepBar("Company documents", 1, "Company")
  const uploaded = COMPANY_DOCS.filter((d) => data.docs[d.key]).length
  return (
    <Screen
      header={bar}
      footer={
        <Button
          size="xl"
          className="w-full"
          onClick={() => {
            complete(1)
            next("RepCompany")
          }}
        >
          Continue
        </Button>
      }
    >
      <ScreenTitle
        title="Upload company documents"
        lead="Every company sends the same four documents. We read them and fill in the next steps for you."
      />
      <div className="space-y-2">
        <div className="text-sm text-muted-foreground">
          {uploaded} of {COMPANY_DOCS.length} uploaded
        </div>
        <Progress value={(uploaded / COMPANY_DOCS.length) * 100} />
      </div>
      <DocsEditor />
      <p className="mt-4 text-sm text-muted-foreground">You can add a missing document later, before you sign.</p>
    </Screen>
  )
}

/** Четыре документа компании (✕ — убрать) и загрузка. Шаг 1 и шторка проверки в режиме правки. */
export function DocsEditor() {
  const { data, update } = useJames()
  return (
    <>
      <div className="mt-4 space-y-2">
        {COMPANY_DOCS.map((d) =>
          data.docs[d.key] ? (
            <FileRow
              key={d.key}
              state="done"
              title={d.title}
              meta={`${d.file} · ${d.pages}`}
              onRemove={() => update((x) => ({ docs: { ...x.docs, [d.key]: false } }))}
            />
          ) : (
            <FileRow key={d.key} state="needed" title={d.title} meta={d.why ?? "Not uploaded yet"} />
          ),
        )}
      </div>
      {/* Тип документа не выбирают: система узнаёт каждый файл. В прототипе загружается первый недостающий. */}
      <UploadBox
        caption="Add several files at once. We recognise each document."
        onDone={() =>
          update((x) => {
            const missing = COMPANY_DOCS.find((d) => !x.docs[d.key])
            return missing ? { docs: { ...x.docs, [missing.key]: true } } : {}
          })
        }
      />
    </>
  )
}

// ---------- R5 RepCompany: шаг 2 ----------
export function RepCompany() {
  const { go, data, update, complete, next } = useJames()
  const bar = useStepBar("Company details", 2, "Company")
  const values = Object.fromEntries(
    COMPANY_ROWS.map((r) => [r.key, r.key === "address" ? registeredAddress(data.company) : data.company[r.key]]),
  ) as Record<(typeof COMPANY_ROWS)[number]["key"], string>
  return (
    <Screen
      header={bar}
      footer={
        <Button
          size="xl"
          className="w-full"
          disabled={!data.officeSame && !data.officeAddress}
          onClick={() => {
            complete(2)
            next("RepOwners")
          }}
        >
          Confirm details
        </Button>
      }
    >
      <ScreenTitle
        title="Check the company details"
        lead="We read these from your documents and checked them against the New York state registry. If something is wrong, tap Edit."
      />
      <div className="mb-4 flex flex-wrap gap-2">
        <StatusBadge tone="success">Matches state registry</StatusBadge>
        <StatusBadge>Status: Active</StatusBadge>
      </div>
      <DetailsCard title="Details" rows={COMPANY_ROWS} values={values} onEdit={() => go("RepCompanyEdit")} />
      <div className="mt-5 flex items-center gap-3">
        <Checkbox id="office-same" checked={data.officeSame} onCheckedChange={(c) => update({ officeSame: c === true })} />
        <Label htmlFor="office-same" className="font-normal">
          Our office is at the registered address
        </Label>
      </div>
      {!data.officeSame && (
        <Field className="mt-4">
          <FieldLabel htmlFor="office-address">Office address</FieldLabel>
          <Input
            id="office-address"
            className="h-12"
            value={data.officeAddress}
            onChange={(e) => update({ officeAddress: e.target.value })}
            {...fillOnClick(data.officeAddress, JAMES_SAMPLES.officeAddress, (v) => update({ officeAddress: v }))}
          />
        </Field>
      )}
    </Screen>
  )
}

// ---------- R5a RepCompanyEdit ----------
/** Подпись поля и справа — откуда значение («From articles»). */
function SourceLabel({ htmlFor, children, source }: { htmlFor: string; children: ReactNode; source?: string }) {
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

function SelectBox({ id, value, options, onChange }: { id: string; value: string; options: readonly string[]; onChange: (v: string) => void }) {
  return (
    <NativeSelect id={id} value={value} onChange={(e) => onChange(e.target.value)} className="h-12 w-full">
      {options.map((o) => (
        <NativeSelectOption key={o} value={o}>
          {o}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  )
}

export function RepCompanyEdit() {
  const { data, update, back, next, fromReview } = useJames()
  // Правка — в черновике: «Cancel» ничего не меняет.
  const [draft, setDraft] = useState<Company>(data.company)
  const set = (k: keyof Company) => (v: string) => setDraft((d) => ({ ...d, [k]: v }))
  const done = () => (fromReview ? next("RepCompany") : back())
  return (
    <Screen
      header={<StepTopBar title="Edit company details" onBack={back} />}
      footer={
        <>
          <Button
            size="xl"
            className="w-full"
            onClick={() => {
              update({ company: draft })
              done()
            }}
          >
            Save changes
          </Button>
          <Button size="xl" variant="ghost" className="w-full" onClick={done}>
            Cancel
          </Button>
        </>
      }
    >
      <div className="mt-5 space-y-5">
        <Field>
          <SourceLabel htmlFor="c-name" source="From articles">Legal name</SourceLabel>
          <Input id="c-name" className="h-12" value={draft.legalName} onChange={(e) => set("legalName")(e.target.value)} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field>
            <SourceLabel htmlFor="c-type">Company type</SourceLabel>
            <SelectBox id="c-type" value={draft.type} options={COMPANY_TYPES} onChange={set("type")} />
          </Field>
          <Field>
            <SourceLabel htmlFor="c-state">State</SourceLabel>
            <SelectBox id="c-state" value={draft.state} options={STATES} onChange={set("state")} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field>
            <SourceLabel htmlFor="c-date">Date of incorporation</SourceLabel>
            <Input id="c-date" className="h-12" value={draft.incorporated} onChange={(e) => set("incorporated")(e.target.value)} />
          </Field>
          <Field>
            <SourceLabel htmlFor="c-ein" source="From IRS letter">EIN</SourceLabel>
            <Input id="c-ein" className="h-12" value={draft.ein} onChange={(e) => set("ein")(e.target.value)} />
          </Field>
        </div>
        <Field>
          <SourceLabel htmlFor="c-tax">Tax classification</SourceLabel>
          <SelectBox id="c-tax" value={draft.taxClass} options={TAX_CLASSES} onChange={set("taxClass")} />
          <FieldDescription>
            How the LLC is taxed: partnership, C corporation or S corporation. Goes into the company's Form W-9.
          </FieldDescription>
        </Field>
        <div className="pt-1">
          <h2 className="text-lg font-semibold">Registered address</h2>
          <p className="text-sm text-muted-foreground">The address on file with the state.</p>
        </div>
        <Field>
          <SourceLabel htmlFor="c-street" source="From articles">Street</SourceLabel>
          <Input id="c-street" className="h-12" value={draft.street} onChange={(e) => set("street")(e.target.value)} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field>
            <SourceLabel htmlFor="c-city">City</SourceLabel>
            <Input id="c-city" className="h-12" value={draft.city} onChange={(e) => set("city")(e.target.value)} />
          </Field>
          <Field>
            <SourceLabel htmlFor="c-zip">ZIP</SourceLabel>
            <Input id="c-zip" className="h-12" value={draft.zip} onChange={(e) => set("zip")(e.target.value)} />
          </Field>
        </div>
        <Field>
          <SourceLabel htmlFor="c-director" source="From articles">Director</SourceLabel>
          <SelectBox id="c-director" value={draft.director} options={OWNERS.map((o) => o.name)} onChange={set("director")} />
        </Field>
      </div>
    </Screen>
  )
}

// ---------- R6 RepOwners, R6b RepOwnersSent: шаг 3 ----------
function PersonRow({ initials, name, sub, right, badge }: { initials: string; name: string; sub: string; right: string; badge: ReactNode }) {
  return (
    <div className="flex items-center gap-3 py-3">
      <Avatar className="size-10">
        <AvatarFallback className="text-sm font-semibold">{initials}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1 leading-snug">
        <div className="font-semibold">{name}</div>
        <div className="text-xs text-muted-foreground">{sub}</div>
      </div>
      <div className="flex flex-col items-end gap-1">
        <span className="font-semibold">{right}</span>
        {badge}
      </div>
    </div>
  )
}

export function RepOwners({ sent }: { sent: boolean }) {
  const { go, data, complete, next, company } = useJames()
  const bar = useStepBar("Beneficial owners", 3, "People")
  const emilyDone = company.emilyVerifiedAt !== null
  const emily = OWNERS[0]!
  return (
    <Screen
      header={bar}
      footer={
        <Button
          size="xl"
          className="w-full"
          onClick={() => {
            complete(3)
            next("RepQualify")
          }}
        >
          Continue
        </Button>
      }
    >
      <ScreenTitle
        title="Beneficial owners"
        lead="We found everyone with 25% or more in your shareholder register. Send each of them an invite to verify on their own phone."
      />
      <div className="space-y-4">
        <Card className="gap-0 py-4">
          <CardHeader className="px-4">
            <CardTitle className="text-sm">Shareholders with 25% or more</CardTitle>
            <CardDescription className="text-xs">From your shareholder register</CardDescription>
          </CardHeader>
          <CardContent className="px-4">
            {OWNERS.map((o, i) => (
              <div key={o.id}>
                {i > 0 && <Separator />}
                <PersonRow
                  initials={o.initials}
                  name={o.name}
                  sub={sent ? data.emails[o.id] || o.sample : ""}
                  right={`${o.share}%`}
                  badge={
                    // Emily уже прошла проверку в своём флоу — показываем это и здесь.
                    o.id === "emily" && emilyDone ? (
                      <StatusBadge tone="success">Verified</StatusBadge>
                    ) : sent ? (
                      <StatusBadge tone="warning">Invite sent</StatusBadge>
                    ) : null
                  }
                />
              </div>
            ))}
            <Separator />
            {sent ? (
              <Button variant="link" className="mt-3 h-auto p-0" onClick={() => go("RepAddPerson")}>
                Edit emails or resend
              </Button>
            ) : (
              <Button variant="outline" size="xl" className="mt-3 w-full" onClick={() => go("RepAddPerson")}>
                Send invites
              </Button>
            )}
          </CardContent>
        </Card>
        <Card className="gap-0 py-4">
          <CardHeader className="px-4">
            <CardTitle className="text-sm">Director and signatory</CardTitle>
          </CardHeader>
          <CardContent className="px-4">
            <PersonRow
              initials={emily.initials}
              name={emily.name}
              sub="Director"
              right={`${emily.share}%`}
              badge={<StatusBadge>Same person</StatusBadge>}
            />
            <Separator />
            <PersonRow
              initials={JAMES.initials}
              name={`${JAMES.fullName} (you)`}
              sub={`${JAMES.position} · signs for the company`}
              right="—"
              badge={<StatusBadge>Signs at the end</StatusBadge>}
            />
          </CardContent>
        </Card>
        {sent && (
          <Alert className="bg-muted/60">
            <InfoIcon />
            <AlertDescription>
              Owners verify on their own phones while you finish the rest. You'll see who has finished before you sign.
            </AlertDescription>
          </Alert>
        )}
      </div>
    </Screen>
  )
}

/** R6a RepAddPerson: шторка «Send invites» над списком владельцев. Без ✕: закрывается жестом или по тёмному фону. */
export function InviteSheet() {
  const { sheet, setSheet, data, update, replace, screen } = useJames()
  const valid = OWNERS.every((o) => isEmail(data.emails[o.id]))
  const send = () => {
    update({ invitedAt: new Date() })
    setSheet(null)
    if (screen !== "RepOwnersSent") replace("RepOwnersSent")
  }
  return (
    <PhoneSheet open={sheet === "RepAddPerson"} onOpenChange={(o) => !o && setSheet(null)} title="Send invites">
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-3 pb-8">
        <h2 className="mb-4 font-serif text-2xl font-bold">Send invites</h2>
        <OwnerEmailFields />
        <p className="mt-3 text-xs text-muted-foreground">Each owner gets an email with a link to verify on their own phone.</p>
        <Button
          size="xl"
          className="mt-4 w-full"
          disabled={!valid}
          onClick={send}
        >
          Send invites
        </Button>
      </div>
    </PhoneSheet>
  )
}

/** Карточка на каждого владельца: имя, доля, почта. Шторка приглашений и шторка проверки в режиме правки. */
export function OwnerEmailFields() {
  const { data, update } = useJames()
  return (
    <div className="space-y-3">
      {OWNERS.map((o) => (
        <Card key={o.id} className="gap-3 py-4">
          <CardContent className="space-y-3 px-4">
            <div className="flex items-center gap-3">
              <Avatar className="size-10">
                <AvatarFallback className="text-sm font-semibold">{o.initials}</AvatarFallback>
              </Avatar>
              <span className="flex-1 font-semibold">{o.name}</span>
              <span className="font-semibold">{o.share}%</span>
            </div>
            <Field>
              <FieldLabel htmlFor={`email-${o.id}`}>Email for {o.firstName}</FieldLabel>
              <Input
                id={`email-${o.id}`}
                type="email"
                className="h-12"
                value={data.emails[o.id]}
                onChange={(e) => update((d) => ({ emails: { ...d.emails, [o.id]: e.target.value } }))}
                {...fillOnClick(data.emails[o.id], o.sample, (v) => update((d) => ({ emails: { ...d.emails, [o.id]: v } })))}
              />
            </Field>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

// ---------- R7 RepQualify и варианты: шаг 4 ----------
export const BASIS_SCREEN: Record<Basis, PageId> = {
  assets: "RepQualify",
  owners: "RepQualifyOwners",
  regulated: "RepQualifyReg",
  other: "RepQualifyOther",
}

export function RepQualify({ basis }: { basis: Basis }) {
  const { update, replace, complete, next } = useJames()
  const bar = useStepBar("Company qualification", 4, "Qualification")
  return (
    <Screen
      header={bar}
      footer={
        <Button
          size="xl"
          className="w-full"
          onClick={() => {
            update({ basis })
            complete(4)
            next("RepReview")
          }}
        >
          Continue
        </Button>
      }
    >
      <ScreenTitle
        title="How does the company qualify?"
        lead="The fund is open only to qualified investors. Choose the basis that applies."
      />
      <RadioCards
        name="Basis"
        value={basis}
        options={BASES}
        onChange={(v) => {
          update({ basis: v })
          // Один экран: меняется только блок «Evidence». Варианты не удлиняют историю.
          replace(BASIS_SCREEN[v])
        }}
      />

      <QualifyEvidence basis={basis} />
    </Screen>
  )
}

/** Блок «Evidence»: меняется с выбранным основанием. Шаг 4 и шторка проверки в режиме правки. */
export function QualifyEvidence({ basis }: { basis: Basis }) {
  const { data, update } = useJames()
  return (
    <>
        <h2 className="mt-7 font-semibold">Evidence</h2>
        {basis === "assets" && (
          <>
            <p className="mt-1 text-sm text-muted-foreground">
              Latest audited or reviewed financial statements, or a letter from the company's accountant.
            </p>
            {data.statements && (
              <div className="mt-4">
                <FileRow
                  state="file"
                  title="financial_statements_2025.pdf"
                  meta="Audited · 28 pages"
                  onRemove={() => update({ statements: false })}
                />
              </div>
            )}
            <UploadBox caption="Add as many files as you need, up to 10 MB each" onDone={() => update({ statements: true })} />
          </>
        )}
        {basis === "owners" && (
          <>
            <p className="mt-1 text-sm text-muted-foreground">
              Owners don't prove their own status in the app, so we need one letter that covers all of them.
            </p>
            <div className="mt-4">
              <FileRow state="needed" title="Letter from your accountant or lawyer" meta="Confirms that every owner is an accredited investor" />
            </div>
          </>
        )}
        {basis === "regulated" && (
          <>
            <p className="mt-1 text-sm text-muted-foreground">No documents needed. We check the number in the regulator's public register.</p>
            <div className="mt-4 space-y-4">
              <Field>
                <FieldLabel htmlFor="regulator">Regulator</FieldLabel>
                <SelectBox id="regulator" value={data.regulator} options={REGULATORS} onChange={(v) => update({ regulator: v })} />
              </Field>
              <Field>
                <FieldLabel htmlFor="reg-number">Registration number</FieldLabel>
                <Input
                  id="reg-number"
                  className="h-12"
                  value={data.regNumber}
                  onChange={(e) => update({ regNumber: e.target.value })}
                  {...fillOnClick(data.regNumber, JAMES_SAMPLES.regNumber, (v) => update({ regNumber: v }))}
                />
              </Field>
            </div>
          </>
        )}
        {basis === "other" && (
          <>
            <p className="mt-1 text-sm text-muted-foreground">Our team reviews it and may ask for documents.</p>
            <Field className="mt-4">
              <FieldLabel htmlFor="other-text">How does the company qualify?</FieldLabel>
              <Textarea
                id="other-text"
                className="min-h-28"
                value={data.otherText}
                onChange={(e) => update({ otherText: e.target.value })}
                {...fillOnClick(data.otherText, JAMES_SAMPLES.otherText, (v) => update({ otherText: v }))}
              />
            </Field>
            {data.otherFile && (
              <div className="mt-4">
                <FileRow state="file" title="supporting_document.pdf" meta="PDF · 3 pages" onRemove={() => update({ otherFile: false })} />
              </div>
            )}
            <UploadBox caption="Optional. Add anything that supports it." onDone={() => update({ otherFile: true })} />
          </>
        )}
    </>
  )
}

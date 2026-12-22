// Шаг 5: RepReview и шторки RepSumDocs, RepSumCompany, RepSumOwners, RepSumQualify.
// Правка — прямо в шторке, как у Emily: Edit превращает строки в поля, Done — обратно.
// Прошла ли Emily — из общего хранилища: роли связаны.

import { useEffect, useRef, useState } from "react"
import { CheckIcon, PencilIcon, TriangleAlertIcon } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { PhoneSheet } from "@/components/phone/phone-sheet"
import { DetailsCard, FileLink, FileRow, KeyValue, RadioCards, Screen, ScreenTitle, SimpleCard, StatusBadge, UploadBox } from "@/components/mobile/blocks"
import { Declarations, ReviewRows, ReviewSheetBody, SignaturePad } from "@/components/mobile/kyc"
import { fillOnClick } from "@/prototype/autofill"
import { BASES, COMPANY_DOCS, JAMES, JAMES_SAMPLES, OWNERS, STEPS, isEmail, registeredAddress, signedFields, type Company, type JamesData } from "./data"
import { useJames, useOwnerVerified, type ReviewSheetId } from "./nav"
import { useStepBar } from "./screens-start"
import { DocsEditor, OwnerEmailFields, QualifyEvidence } from "./screens-company"

/** Дата подписи — как в вайрфрейме, «21 Dec 2026». */
const today = () => new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })

const basisTitle = (d: JamesData) => BASES.find((b) => b.value === d.basis)?.title ?? ""

// ---------- R8 RepReview ----------
export function RepReview() {
  const { data, update, submit, sheet, go, company } = useJames()
  const bar = useStepBar("Review & sign", 5)
  const uploaded = COMPANY_DOCS.filter((d) => data.docs[d.key]).length
  const rows: { id: ReviewSheetId; title: string; value: string }[] = [
    { id: "RepSumDocs", title: "Company documents", value: `${uploaded} of ${COMPANY_DOCS.length} uploaded` },
    { id: "RepSumCompany", title: "Company details", value: `${data.company.legalName} · EIN ${data.company.ein}` },
    { id: "RepSumOwners", title: "Beneficial owners", value: `${OWNERS.length} owners · ${company.ownersVerified} of ${OWNERS.length} verified` },
    { id: "RepSumQualify", title: "Company qualification", value: basisTitle(data) },
  ]
  const declarations = [
    `I'm authorised to act for ${JAMES.company}`,
    "The information given is true and complete",
    "The company invests on its own behalf, not for someone else",
    "I understand the fund will treat the company as a Professional Client, and some protections for retail clients won't apply",
    "I certify the company's Form W-9: name, address, EIN and tax classification are correct",
  ]
  // Шаги 1–4 пройдены по флоу. Прыжок стрелками служебной панели шаги не отмечает — отправить так нельзя.
  const stepsOk = STEPS.filter((s) => s.screen !== "RepReview").every((s) => data.done.includes(s.n))
  const ready = stepsOk && data.declarations.every(Boolean) && data.signature !== null && data.signatoryId
  return (
    <Screen
      header={bar}
      footer={
        <Button size="xl" className="w-full" disabled={!ready} onClick={submit}>
          Submit for the company
        </Button>
      }
    >
      <ScreenTitle title="Review and sign" />
      <ReviewRows rows={rows} onOpen={go} />

      {!company.allOwnersVerified && (
        <Alert className="mt-4 border-brand-saffron/40 bg-brand-saffron/15">
          <TriangleAlertIcon />
          <AlertDescription className="text-foreground">
            Emily Ross hasn't finished yet. You can submit now; the review starts when she's done.
          </AlertDescription>
        </Alert>
      )}

      <div className="mt-6">
        <div className="text-sm font-semibold">Your ID as the signatory</div>
        <p className="mt-1 text-sm text-muted-foreground">
          The fund needs a photo ID of the person who signs for the company. No selfie needed.
        </p>
        {data.signatoryId ? (
          <div className="mt-3">
            <FileRow
              state="file"
              title="drivers_license.jpg"
              meta={`${JAMES.fullName} · name matches`}
              onRemove={() => update((d) => ({ signatoryId: false, ...(d.signature ? { signature: null, signatureReset: true } : {}) }))}
            />
          </div>
        ) : (
          <UploadBox className="mt-3" onDone={() => update({ signatoryId: true })} />
        )}
      </div>

      <Declarations
        items={declarations}
        values={data.declarations}
        onChange={(i, checked) =>
          update((d) => {
            const next = [...d.declarations] as JamesData["declarations"]
            next[i] = checked
            return { declarations: next }
          })
        }
      />
      {/* Предпросмотр W-9 в вайрфреймах не нарисован: ссылка никуда не ведёт. */}
      <Button variant="link" className="mt-3 h-auto p-0">
        Preview Form W-9
      </Button>

      <div className="mt-6 mb-2 text-sm font-semibold">Sign for the company</div>
      <SignaturePad
        signature={data.signature}
        onChange={(s) => update({ signature: s, signatureReset: false })}
        signer={JAMES.fullName}
        caption={`${JAMES.fullName}, ${JAMES.positionShort} · ${JAMES.company}`}
        date={today()}
      />
      {data.signatureReset && !data.signature && (
        <p role="status" className="mt-2 text-sm text-brand-error">
          Your details changed. Please sign again.
        </p>
      )}
      {!stepsOk && (
        <p className="mt-3 text-sm text-muted-foreground">Some steps aren't finished yet. Go back to the checklist and finish them.</p>
      )}

      <ReviewSheets sheet={sheet} />
    </Screen>
  )
}

// ---------- R8a–R8d шторки проверки ----------
const SHEET_TITLES: Record<ReviewSheetId, string> = {
  RepSumDocs: "Company documents",
  RepSumCompany: "Company details",
  RepSumOwners: "Beneficial owners",
  RepSumQualify: "Company qualification",
}

const COMPANY_EDIT_ROWS: { key: keyof Company; label: string }[] = [
  { key: "legalName", label: "Legal name" },
  { key: "type", label: "Company type" },
  { key: "state", label: "State" },
  { key: "incorporated", label: "Date of incorporation" },
  { key: "director", label: "Director" },
]
const ADDRESS_EDIT_ROWS: { key: keyof Company; label: string }[] = [
  { key: "street", label: "Street" },
  { key: "city", label: "City" },
  { key: "zip", label: "ZIP" },
  { key: "ein", label: "EIN" },
  { key: "taxClass", label: "Tax classification" },
]

/** Можно ли закончить правку шторки: обязательные поля заполнены. */
function sheetValid(id: ReviewSheetId, d: JamesData) {
  if (id === "RepSumCompany") return d.officeSame || d.officeAddress.trim() !== ""
  if (id === "RepSumOwners") return OWNERS.every((o) => isEmail(d.emails[o.id]))
  if (id === "RepSumQualify") {
    if (d.basis === "regulated") return d.regNumber.trim() !== ""
    if (d.basis === "other") return d.otherText.trim() !== ""
  }
  return true
}

function ReviewSheets({ sheet }: { sheet: string | null }) {
  const { data, update, setSheet } = useJames()
  const verified = useOwnerVerified()
  const [editing, setEditing] = useState(false)
  const open = sheet !== null && sheet in SHEET_TITLES ? (sheet as ReviewSheetId) : null
  const setCompany = (k: keyof Company, v: string) => update((d) => ({ company: { ...d.company, [k]: v } }))

  // Данные на момент открытия шторки. Поменялись — подпись под ними больше не годится.
  const before = useRef<string | null>(null)
  const dropSignatureIfChanged = () => {
    if (before.current !== null && signedFields(data) !== before.current) {
      update((d) => (d.signature ? { signature: null, signatureReset: true } : {}))
    }
    before.current = signedFields(data)
  }
  // Новая шторка открывается в режиме просмотра.
  useEffect(() => {
    setEditing(false)
    before.current = open ? signedFields(data) : null
    // Снимок — только при смене шторки, не при каждой правке.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])
  const toggle = () => {
    if (editing) dropSignatureIfChanged()
    setEditing((e) => !e)
  }

  return (
    <PhoneSheet
      size="full"
      open={open !== null}
      onOpenChange={(o) => {
        if (o) return
        dropSignatureIfChanged()
        setSheet(null)
      }}
      title={open ? SHEET_TITLES[open] : "Review"}
    >
      {open && (
        <ReviewSheetBody
          title={SHEET_TITLES[open]}
          action={
            <Button variant="ghost" size="sm" onClick={toggle} disabled={editing && !sheetValid(open, data)}>
              {editing ? <CheckIcon /> : <PencilIcon />}
              {editing ? "Done" : "Edit"}
            </Button>
          }
        >
          {open === "RepSumDocs" &&
            (editing ? (
              <div className="-mt-4">
                <DocsEditor />
              </div>
            ) : (
              <SimpleCard title="Documents">
                {COMPANY_DOCS.filter((d) => data.docs[d.key]).map((d, i) => (
                  <div key={d.key}>
                    {i > 0 && <Separator />}
                    <FileLink name={d.file} desc={`${d.title} · ${d.pages}`} />
                  </div>
                ))}
              </SimpleCard>
            ))}

          {open === "RepSumCompany" &&
            (editing ? (
              <>
                <DetailsCard<keyof Company>
                  title="Company"
                  rows={COMPANY_EDIT_ROWS}
                  values={data.company}
                  editing
                  onChange={setCompany}
                />
                <DetailsCard<keyof Company>
                  title="Address and tax"
                  rows={ADDRESS_EDIT_ROWS}
                  values={data.company}
                  editing
                  onChange={setCompany}
                />
                <div className="flex items-center gap-3">
                  <Checkbox id="office-same-sheet" checked={data.officeSame} onCheckedChange={(c) => update({ officeSame: c === true })} />
                  <Label htmlFor="office-same-sheet" className="font-normal">
                    Our office is at the registered address
                  </Label>
                </div>
                {!data.officeSame && (
                  <Field>
                    <FieldLabel htmlFor="office-address-sheet">Office address</FieldLabel>
                    <Input
                      id="office-address-sheet"
                      className="h-12"
                      value={data.officeAddress}
                      onChange={(e) => update({ officeAddress: e.target.value })}
                      {...fillOnClick(data.officeAddress, JAMES_SAMPLES.officeAddress, (v) => update({ officeAddress: v }))}
                    />
                  </Field>
                )}
              </>
            ) : (
              <>
                <SimpleCard title="Company" action={<StatusBadge tone="success">Matches state registry</StatusBadge>}>
                  <KeyValue label="Legal name" value={data.company.legalName} />
                  <Separator />
                  <KeyValue label="Company type" value={data.company.type} />
                  <Separator />
                  <KeyValue label="State" value={data.company.state} />
                  <Separator />
                  <KeyValue label="Date of incorporation" value={data.company.incorporated} />
                  <Separator />
                  <KeyValue label="Status" value="Active" />
                </SimpleCard>
                <SimpleCard title="Address and tax">
                  <KeyValue label="Registered address" value={registeredAddress(data.company)} />
                  <Separator />
                  <KeyValue label="Office address" value={data.officeSame ? "Same as registered" : data.officeAddress} />
                  <Separator />
                  <KeyValue label="EIN" value={data.company.ein} />
                  <Separator />
                  <KeyValue label="Tax classification" value={data.company.taxClass} />
                </SimpleCard>
              </>
            ))}

          {open === "RepSumOwners" &&
            (editing ? (
              <OwnerEmailFields />
            ) : (
              <>
                <SimpleCard title="Shareholders with 25% or more">
                  {OWNERS.map((o, i) => (
                    <div key={o.id}>
                      {i > 0 && <Separator />}
                      <KeyValue
                        label={`${o.name} · ${o.share}%`}
                        value={
                          verified(o.id) ? (
                            <StatusBadge tone="success">Verified</StatusBadge>
                          ) : (
                            <StatusBadge tone="warning">Not finished</StatusBadge>
                          )
                        }
                      />
                    </div>
                  ))}
                </SimpleCard>
                <SimpleCard title="Director and signatory">
                  <KeyValue label="Director" value={data.company.director} />
                  <Separator />
                  <KeyValue label="Signatory" value={`${JAMES.fullName} (you), ${JAMES.positionShort}`} />
                </SimpleCard>
              </>
            ))}

          {open === "RepSumQualify" &&
            (editing ? (
              <div>
                <RadioCards name="Basis" value={data.basis} options={BASES} onChange={(v) => update({ basis: v })} />
                <QualifyEvidence basis={data.basis} />
              </div>
            ) : (
              <>
                <SimpleCard title="Basis">
                  <KeyValue label="How the company qualifies" value={basisTitle(data)} />
                </SimpleCard>
                <SimpleCard title="Evidence">
                  {data.basis === "assets" &&
                    (data.statements ? (
                      <FileLink name="financial_statements_2025.pdf" desc="Financial statements · audited · 28 pages" />
                    ) : (
                      <KeyValue label="Financial statements" value="Not uploaded" />
                    ))}
                  {data.basis === "owners" && <KeyValue label="Letter from your accountant or lawyer" value="Needed" />}
                  {data.basis === "regulated" && (
                    <>
                      <KeyValue label="Regulator" value={data.regulator} />
                      <Separator />
                      <KeyValue label="Registration number" value={data.regNumber || "—"} />
                    </>
                  )}
                  {data.basis === "other" && <KeyValue label="How the company qualifies" value={data.otherText || "—"} />}
                </SimpleCard>
              </>
            ))}
        </ReviewSheetBody>
      )}
    </PhoneSheet>
  )
}

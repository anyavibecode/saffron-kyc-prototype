// Шаг 6: BenReview и шторки BenSumIdentity, BenSumAddress, BenSumSSN, BenSumPEP.
// Правка данных — прямо в шторке: Edit превращает строки в поля.
// Фото документов в шторке не переснять — для них ссылка «Retake photo» на шаг съёмки.

import { useEffect, useRef, useState, type ReactNode } from "react"
import { CheckIcon, PencilIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { PhoneSheet } from "@/components/phone/phone-sheet"
import { DetailsCard, FileLink, KeyValue, Screen, ScreenTitle, SimpleCard } from "@/components/mobile/blocks"
import { Declarations, ReviewRows, ReviewSheetBody, SignaturePad } from "@/components/mobile/kyc"
import { ADDRESS_ROWS, EMILY, LICENSE_ROWS, formatSsnMasked, formatToday, pepValid, signedFields, STEPS, type Address, type EmilyData, type License } from "./data"
import { useEmily, type SheetId } from "./nav"
import { useStepBar } from "./screens-id"
import { PepForm, SsnField } from "./screens-data"

const pepSummary = (d: EmilyData) =>
  d.pepSelf === "no" && d.pepFamily === "no" ? "Not a PEP" : d.pepSelf === "yes" ? "PEP · own role" : "PEP · family or associate"

// ---------- B13 BenReview ----------
export function BenReview({ sheet, onSheet }: { sheet: SheetId | null; onSheet: (s: SheetId | null) => void }) {
  const { data, update, submit } = useEmily()
  const bar = useStepBar("Review & sign", 6)
  const rows: { id: SheetId; title: string; value: string }[] = [
    { id: "BenSumIdentity", title: "Identity", value: "Driver's license, selfie" },
    { id: "BenSumAddress", title: "Address", value: `${data.address.street}, ${data.address.apt}, ${data.address.city}` },
    { id: "BenSumSSN", title: "Social Security number", value: `SSN ${formatSsnMasked(data.ssn)}` },
    { id: "BenSumPEP", title: "Public roles", value: pepSummary(data) },
  ]
  const declarations = [
    `I'm a beneficial owner of ${EMILY.company} with 25% or more`,
    "The information I've given is true and complete",
    "I agree to the processing of my personal data for KYC",
  ]
  // Данные могли поправить в шторке: проверяем их ещё раз.
  // Шаги 1–5 пройдены по флоу. Прыжок стрелками служебной панели шаги не отмечает — отправить так нельзя.
  const stepsOk = STEPS.filter((s) => s.screen !== "BenReview").every((s) => data.done.includes(s.n))
  const ready = stepsOk && data.declarations.every(Boolean) && data.signature !== null && data.ssn.length === 9 && pepValid(data)
  return (
    <Screen
      header={bar}
      footer={
        <Button size="xl" className="w-full" disabled={!ready} onClick={submit}>
          Submit
        </Button>
      }
    >
      <ScreenTitle title="Review and sign" />
      <ReviewRows rows={rows} onOpen={onSheet} />

      <Declarations
        items={declarations}
        values={data.declarations}
        onChange={(i, checked) =>
          update((d) => {
            const next = [...d.declarations] as EmilyData["declarations"]
            next[i] = checked
            return { declarations: next }
          })
        }
      />

      <div className="mt-6 mb-2 text-sm font-semibold">Sign with your finger</div>
      <SignaturePad
        signature={data.signature}
        onChange={(s) => update({ signature: s, signatureReset: false })}
        signer={EMILY.fullName}
        caption={EMILY.fullName}
        date={formatToday()}
      />
      {data.signatureReset && !data.signature && (
        <p role="status" className="mt-2 text-sm text-brand-error">Your details changed. Please sign again.</p>
      )}
      {!stepsOk && (
        <p className="mt-3 text-sm text-muted-foreground">Some steps aren't finished yet. Go back to the checklist and finish them.</p>
      )}

      <ReviewSheets sheet={sheet} onSheet={onSheet} />
    </Screen>
  )
}

// ---------- B13a–B13d шторки проверки ----------
/** Шапка шторки: заголовок и Edit / Done. Done недоступна, пока данные неполные. */
function SheetBody({
  title,
  editing,
  onToggle,
  canFinish = true,
  children,
}: {
  title: string
  editing: boolean
  onToggle: () => void
  canFinish?: boolean
  children: ReactNode
}) {
  return (
    <ReviewSheetBody
      title={title}
      action={
        <Button variant="ghost" size="sm" onClick={onToggle} disabled={editing && !canFinish}>
          {editing ? <CheckIcon /> : <PencilIcon />}
          {editing ? "Done" : "Edit"}
        </Button>
      }
    >
      {children}
    </ReviewSheetBody>
  )
}

function ReviewSheets({ sheet, onSheet }: { sheet: SheetId | null; onSheet: (s: SheetId | null) => void }) {
  const { data, update, editFromReview } = useEmily()
  const [editing, setEditing] = useState(false)
  const licenseNoAddress = LICENSE_ROWS.filter((r) => r.key !== "address")
  const titles: Record<SheetId, string> = {
    BenSumIdentity: "Identity",
    BenSumAddress: "Address",
    BenSumSSN: "Social Security number",
    BenSumPEP: "Public roles",
  }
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
    before.current = sheet ? signedFields(data) : null
    // Снимок — только при смене шторки, не при каждой правке.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sheet])
  const toggle = () => {
    if (editing) dropSignatureIfChanged()
    setEditing((e) => !e)
  }

  return (
    <PhoneSheet
      size="full"
      open={sheet !== null}
      onOpenChange={(o) => {
        if (o) return
        dropSignatureIfChanged()
        onSheet(null)
      }} title={sheet ? titles[sheet] : "Review"}>
      {sheet === "BenSumIdentity" && (
        <SheetBody title="Identity" editing={editing} onToggle={toggle}>
          <DetailsCard<keyof License>
            title="Driver's license"
            badge={<Badge variant="outline" className="border-brand-success/30 bg-brand-success/10 text-brand-success">Read from barcode</Badge>}
            rows={licenseNoAddress}
            values={data.license}
            editing={editing}
            onChange={(k, v) => update((d) => ({ license: { ...d.license, [k]: v } }))}
          />
          <SimpleCard
            title="Documents"
            action={
              <Button variant="link" size="sm" className="h-auto p-0" onClick={() => editFromReview("BenIDFront")}>
                Retake photo
              </Button>
            }
          >
            <FileLink name="drivers_license_front.jpg" desc="Driver's license · front" />
            <Separator />
            <FileLink name="drivers_license_back.jpg" desc="Driver's license · back" />
          </SimpleCard>
          <SimpleCard title="Selfie">
            <KeyValue label="Face check" value="Matches license photo" />
          </SimpleCard>
        </SheetBody>
      )}
      {sheet === "BenSumAddress" && (
        <SheetBody title="Address" editing={editing} onToggle={toggle}>
          <DetailsCard<keyof Address>
            title="Address"
            rows={ADDRESS_ROWS}
            values={data.address}
            editing={editing}
            onChange={(k, v) => update((d) => ({ address: { ...d.address, [k]: v } }))}
          />
          <SimpleCard title="Document">
            <FileLink name="utility_bill_dec2026.pdf" desc="Electricity bill · issued 02 Dec 2026" />
          </SimpleCard>
        </SheetBody>
      )}
      {sheet === "BenSumSSN" && (
        <SheetBody title="Social Security number" editing={editing} onToggle={toggle} canFinish={data.ssn.length === 9}>
          <SimpleCard title="Tax ID">
            {editing ? (
              <div className="py-2">
                <SsnField id="ssn-sheet" />
              </div>
            ) : (
              <KeyValue label="Social Security number" value={formatSsnMasked(data.ssn)} />
            )}
          </SimpleCard>
        </SheetBody>
      )}
      {sheet === "BenSumPEP" && (
        <SheetBody title="Public roles" editing={editing} onToggle={toggle} canFinish={pepValid(data)}>
          {editing ? (
            <PepForm />
          ) : (
            <SimpleCard title="Public roles">
              <KeyValue label="Prominent public position" value={data.pepSelf === "yes" ? data.pepSelfDetails.position || "Yes" : "No"} />
              <Separator />
              <KeyValue
                label="Family member or close associate"
                value={data.pepFamily === "yes" ? `${data.pepFamilyDetails.name} · ${data.pepFamilyDetails.relationship}` : "No"}
              />
            </SimpleCard>
          )}
        </SheetBody>
      )}
    </PhoneSheet>
  )
}

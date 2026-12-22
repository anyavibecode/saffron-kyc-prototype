// Шаг 9: ReviewSign и шесть шторок SumIdentity, SumAddress, SumTax, SumInvestor, SumFunds, SumPEP.
// Правка — прямо в шторке, как у Emily и James: Edit превращает таблицы в поля шага, Done — обратно
// (решение человека 2026-12-22). На экран шага шторка не уводит. Подпись сбрасывается, если данные поменялись.

import { useEffect, useRef, useState } from "react"
import { CheckIcon, ChevronLeftIcon, PencilIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { PhoneSheet } from "@/components/phone/phone-sheet"
import { FileLink, KeyValue, Screen, ScreenTitle, SimpleCard, StatusBadge } from "@/components/mobile/blocks"
import { Declarations, ReviewRows, ReviewSheetBody, SignaturePad } from "@/components/mobile/kyc"
import {
  ADDRESS_ROWS,
  ASSET_FILES,
  DECISIONS,
  EMIRATES_ID,
  EMPLOYMENT,
  LAYLA,
  PASSPORT_ROWS,
  SOURCE_DOCS,
  TRADES,
  YEARS,
  countryInfo,
  formatToday,
  fundsSummary,
  fundsValid,
  investorValid,
  listSentence,
  pepSummary,
  pepValid,
  signedFields,
  taxSummary,
  taxValid,
  type LaylaData,
} from "./data"
import { useLayla, type ReviewSheetId } from "./nav"
import { useStepBar } from "./screens-start"
import { AddressFields, PassportFields, addressValid, addressValues } from "./screens-id"
import { CountryPicker, FundsForm, InvestorForm, PepForm, TaxForm, useAddCountry } from "./screens-data"

const passportValid = (d: LaylaData) => Object.values(d.passport).every((v) => v.trim() !== "")
const docsCount = (n: number) => `${n} document${n === 1 ? "" : "s"}`

// ---------- 15 ReviewSign ----------
export function ReviewSign() {
  const { data, update, submit, sheet, go } = useLayla()
  const bar = useStepBar("Review & sign", 9)
  const a = data.address
  const rows: { id: ReviewSheetId; title: string; value: string }[] = [
    { id: "SumIdentity", title: "Identity", value: "Passport, selfie · Emirates ID from UAE PASS" },
    { id: "SumAddress", title: "Address", value: `${a.apt}, ${a.building}, ${a.area}` },
    { id: "SumTax", title: "Tax residency", value: taxSummary(data) },
    { id: "SumInvestor", title: "Investor status", value: `Professional Client · ${docsCount(data.assetFiles.length)}` },
    { id: "SumFunds", title: "Source of funds", value: fundsSummary(data) },
    { id: "SumPEP", title: "Public roles", value: pepSummary(data) },
  ]
  const declarations = [
    "The information I've given is true and complete",
    "I'm acting on my own behalf, not for someone else",
    "I agree to the processing of my personal data for KYC",
    "I understand the fund will treat me as a Professional Client, and some protections for retail clients won't apply to me",
  ]
  // Данные могли поправить в шторке или пропустить прыжком из служебной панели: проверяем все шаги.
  const stepsOk =
    passportValid(data) && addressValid(data.address) && taxValid(data) && investorValid(data) && fundsValid(data) && pepValid(data)
  const ready = stepsOk && data.declarations.every(Boolean) && data.signature !== null
  return (
    <Screen
      header={bar}
      footer={
        <Button size="xl" className="w-full" disabled={!ready} onClick={submit}>
          Submit application
        </Button>
      }
    >
      <ScreenTitle title="Review and sign" />
      <ReviewRows rows={rows} onOpen={go} />

      <Declarations
        items={declarations}
        values={data.declarations}
        onChange={(i, checked) =>
          update((d) => {
            const next = [...d.declarations] as LaylaData["declarations"]
            next[i] = checked
            return { declarations: next }
          })
        }
      />

      <div className="mt-6 mb-2 text-sm font-semibold">Sign with your finger</div>
      <SignaturePad
        signature={data.signature}
        onChange={(s) => update({ signature: s, signatureReset: false })}
        signer={LAYLA.fullName}
        caption={LAYLA.fullName}
        date={formatToday()}
      />
      {data.signatureReset && !data.signature && (
        <p role="status" className="mt-2 text-sm text-brand-error">
          Your details changed. Please sign again.
        </p>
      )}
      {!stepsOk && (
        <p className="mt-3 text-sm text-muted-foreground">Some steps aren't finished yet. Open a section above and tap Edit.</p>
      )}

      <ReviewSheets sheet={sheet} />
    </Screen>
  )
}

// ---------- 15a–15f шторки проверки ----------
const SHEET_TITLES: Record<ReviewSheetId, string> = {
  SumIdentity: "Identity",
  SumAddress: "Address",
  SumTax: "Tax residency",
  SumInvestor: "Investor status",
  SumFunds: "Source of funds",
  SumPEP: "Public roles",
}

/** Можно ли закончить правку шторки: обязательное заполнено. */
function sheetValid(id: ReviewSheetId, d: LaylaData) {
  switch (id) {
    case "SumIdentity": return passportValid(d)
    case "SumAddress": return addressValid(d.address)
    case "SumTax": return taxValid(d)
    case "SumInvestor": return investorValid(d)
    case "SumFunds": return fundsValid(d)
    case "SumPEP": return pepValid(d)
  }
}

/** Строки «название — значение» с чертами между ними. */
function Rows({ rows }: { rows: { label: string; value: React.ReactNode }[] }) {
  return (
    <>
      {rows.map((r, i) => (
        <div key={r.label}>
          {i > 0 && <Separator />}
          <KeyValue label={r.label} value={r.value || "—"} />
        </div>
      ))}
    </>
  )
}

function ReviewSheets({ sheet }: { sheet: string | null }) {
  const { data, update, setSheet } = useLayla()
  const addCountry = useAddCountry()
  const [editing, setEditing] = useState(false)
  // В шторке налогов «Add another country» показывает поиск страны прямо в шторке.
  const [picking, setPicking] = useState(false)
  const open = sheet !== null && sheet in SHEET_TITLES ? (sheet as ReviewSheetId) : null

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
    setPicking(false)
    before.current = open ? signedFields(data) : null
    // Снимок — только при смене шторки, не при каждой правке.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])
  const toggle = () => {
    if (editing) dropSignatureIfChanged()
    setPicking(false)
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
          title={picking ? "Add country of residence" : SHEET_TITLES[open]}
          action={
            picking ? (
              <Button variant="ghost" size="sm" onClick={() => setPicking(false)}>
                <ChevronLeftIcon /> Back
              </Button>
            ) : (
              <Button variant="ghost" size="sm" onClick={toggle} disabled={editing && !sheetValid(open, data)}>
                {editing ? <CheckIcon /> : <PencilIcon />}
                {editing ? "Done" : "Edit"}
              </Button>
            )
          }
        >
          {open === "SumIdentity" && <IdentityBody editing={editing} />}

          {open === "SumAddress" && (
            <>
              {editing ? (
                <AddressFields
                  idPrefix="sheet-a"
                  value={data.address}
                  onChange={(k, v) => update((d) => ({ address: { ...d.address, [k]: v } }))}
                />
              ) : (
                <SimpleCard title="Address">
                  <Rows rows={ADDRESS_ROWS.map((r) => ({ label: r.label, value: addressValues(data.address)[r.key] }))} />
                </SimpleCard>
              )}
              <SimpleCard title="Document">
                <FileLink name="tenancy_contract.pdf" desc="Tenancy contract 2026/AD/123456 · valid to 31 Aug 2027" />
              </SimpleCard>
            </>
          )}

          {open === "SumTax" &&
            (picking ? (
              <CountryPicker
                className="min-h-[420px]"
                onAdd={(name) => {
                  addCountry(name)
                  setPicking(false)
                }}
              />
            ) : editing ? (
              <TaxForm onAdd={() => setPicking(true)} />
            ) : (
              <>
                <SimpleCard title="Countries of tax residence">
                  <Rows
                    rows={data.tax.map((t) => ({
                      label: t.name,
                      value: countryInfo(t.name)?.tin === false ? "No TIN needed" : t.tin ? `TIN ${t.tin}` : "TIN missing",
                    }))}
                  />
                  {data.tax.length === 0 && <KeyValue label="Countries" value="None added" />}
                </SimpleCard>
                <SimpleCard title="Declaration">
                  <KeyValue label="Will report changes within 30 days" value={data.taxPromise ? "Yes" : "No"} />
                </SimpleCard>
              </>
            ))}

          {open === "SumInvestor" && (editing ? <InvestorForm /> : <InvestorBody />)}

          {open === "SumFunds" && (editing ? <FundsForm /> : <FundsBody />)}

          {open === "SumPEP" &&
            (editing ? (
              <PepForm />
            ) : (
              <SimpleCard title="Public roles">
                <Rows
                  rows={[
                    { label: "Prominent public position", value: data.pepSelf === "yes" ? data.pepSelfDetails.position || "Yes" : "No" },
                    {
                      label: "Family member or close associate",
                      value:
                        data.pepFamily === "yes"
                          ? data.pepPeople.map((p) => [p.name, p.relationship].filter(Boolean).join(" · ") || "Yes").join("; ")
                          : "No",
                    },
                  ]}
                />
              </SimpleCard>
            ))}
        </ReviewSheetBody>
      )}
    </PhoneSheet>
  )
}

/** Паспорт (правится), Emirates ID из UAE PASS и селфи (не правятся). */
function IdentityBody({ editing }: { editing: boolean }) {
  const { data, update } = useLayla()
  return (
    <>
      {editing ? (
        <PassportFields
          idPrefix="sheet-p"
          value={data.passport}
          onChange={(k, v) => update((d) => ({ passport: { ...d.passport, [k]: v } }))}
        />
      ) : (
        <SimpleCard title="Passport">
          <Rows rows={PASSPORT_ROWS.map((r) => ({ label: r.label, value: data.passport[r.key] }))} />
        </SimpleCard>
      )}
      <SimpleCard title="Emirates ID" action={<StatusBadge tone="success">From UAE PASS</StatusBadge>}>
        <Rows
          rows={[
            { label: "ID number", value: EMIRATES_ID.number },
            { label: "Name", value: EMIRATES_ID.name },
            { label: "Nationality", value: EMIRATES_ID.nationality },
            { label: "Date of birth", value: EMIRATES_ID.dob },
            { label: "Expiry date", value: EMIRATES_ID.expiry },
          ]}
        />
      </SimpleCard>
      <SimpleCard title="Selfie">
        <KeyValue label="Face check" value="Matches passport photo" />
      </SimpleCard>
    </>
  )
}

function InvestorBody() {
  const { data } = useLayla()
  const quals = data.quals.map((q) => (q === "Other" && data.qualOther ? data.qualOther : q)).join(", ")
  return (
    <>
      <SimpleCard title="Proof of assets">
        {data.assetFiles.length ? (
          data.assetFiles.map((i, k) => (
            <div key={i}>
              {k > 0 && <Separator />}
              <FileLink name={ASSET_FILES[i]!.name} desc={ASSET_FILES[i]!.desc} />
            </div>
          ))
        ) : (
          <KeyValue label="Documents" value="None uploaded" />
        )}
      </SimpleCard>
      <SimpleCard title="Investment experience">
        <Rows
          rows={[
            { label: "Investing for", value: YEARS.find((y) => y.value === data.years)?.summary },
            { label: "Trades", value: TRADES.find((t) => t.value === data.trades)?.title },
            { label: "Invested in", value: listSentence(data.investedIn) },
            { label: "Typical trade size", value: data.tradeSize },
            { label: "Decisions", value: DECISIONS.find((x) => x.value === data.decisions)?.title },
            {
              label: "Worked in finance",
              value: data.financeRole === "yes" ? `Yes · ${data.financeTitle}, ${data.financeCompany}` : data.financeRole === "no" ? "No" : "",
            },
            { label: "Qualification", value: quals },
          ]}
        />
      </SimpleCard>
    </>
  )
}

function FundsBody() {
  const { data } = useLayla()
  const working = data.employment !== "none"
  return (
    <>
      <SimpleCard title="Income">
        <Rows
          rows={[
            { label: "Employment status", value: EMPLOYMENT.find((e) => e.value === data.employment)?.label },
            ...(working
              ? [
                  { label: "Employer", value: data.employer },
                  { label: "Job title", value: data.jobTitle },
                ]
              : []),
            { label: "Annual income", value: data.income },
          ]}
        />
      </SimpleCard>
      <SimpleCard title="This investment">
        <Rows
          rows={[
            { label: "Source of money", value: listSentence(data.sources) },
            { label: "Amount", value: data.amount ? `${data.currency} ${data.amount}` : "" },
            { label: "Notes", value: data.notes },
          ]}
        />
      </SimpleCard>
      <SimpleCard title="Supporting documents">
        {data.sources.length ? (
          data.sources.map((s, k) => {
            const doc = SOURCE_DOCS[s]!
            return (
              <div key={s}>
                {k > 0 && <Separator />}
                {data.sourceDocs[s] ? (
                  <FileLink name={doc.file} desc={doc.desc} />
                ) : (
                  <KeyValue label={doc.title} value={<StatusBadge tone="warning">Needed</StatusBadge>} />
                )}
              </div>
            )
          })
        ) : (
          <KeyValue label="Documents" value="None yet" />
        )}
      </SimpleCard>
    </>
  )
}

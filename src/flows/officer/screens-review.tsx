// W2 заявка Layla, W2b и W2c заявка Hudson Ridge. Одна раскладка: шапка, проверка по спискам,
// прогресс, слева 6 разделов, справа просмотрщик документов (закреплён при прокрутке).

import { useState, type ReactNode } from "react"
import { Button } from "@/components/ui/button"
import {
  CaseHeader,
  CategoryPicker,
  Callout,
  CompareTable,
  DocViewer,
  ScreeningCard,
  SectionCard,
  SectionsProgress,
  SelfTable,
  type Category,
  type CompareRow,
  type ScreeningCell,
} from "./blocks"
import {
  HUDSON_APP,
  HUDSON_CO,
  HUDSON_DOCS,
  HUDSON_META,
  HUDSON_REF,
  LAYLA_APP,
  LAYLA_DOCS,
  LAYLA_META,
  LAYLA_REF,
  MICHAEL_MATCH,
  OFFICER,
  PERSONS,
  PROFESSIONAL_THRESHOLD_USD,
  SCREENING_RUN,
  TODAY,
  WIRE,
  laylaAssets,
  money,
  usd,
} from "./data"
import { fmtDate, fmtDay, fmtDayTime, fmtTime } from "./format"
import { useOfficer } from "./nav"
import { ApproveDialog, FalsePositiveDialog } from "./dialogs"

const SECTIONS = 6

/** Отметки по умолчанию — как в вайрфрейме: все, кроме раздела, где нужна информация. */
const DEFAULT_CHECKED: Record<string, Record<number, boolean>> = {
  [LAYLA_REF]: { 1: true, 2: true, 3: true, 4: true, 5: false, 6: true },
  [HUDSON_REF]: { 1: true, 2: true, 3: false, 4: true, 5: true, 6: true },
}

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)
const upperFirst = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const STATE_CODE: Record<string, string> = { "New York": "NY", "New Jersey": "NJ" }

/** Общая логика экрана заявки: отметки разделов, категория, выбранный документ. */
function useCaseScreen(reference: string, firstDoc: string) {
  const nav = useOfficer()
  const c = nav.caseOf(reference)
  const checked = { ...DEFAULT_CHECKED[reference], ...c.checked }
  const count = Array.from({ length: SECTIONS }, (_, i) => checked[i + 1]).filter(Boolean).length
  const [doc, setDoc] = useState(firstDoc)
  return {
    nav,
    c,
    status: nav.statusOf(reference),
    /** Заявка в очереди. Неотправленную (открыта стрелками служебной панели) не одобрить. */
    submitted: nav.inQueue(reference),
    isChecked: (n: number) => Boolean(checked[n]),
    setChecked: (n: number, v: boolean) => nav.updateCase(reference, (cc) => ({ checked: { ...cc.checked, [n]: v } })),
    count,
    allChecked: count === SECTIONS,
    category: (c.category ?? "Professional Client") as Category,
    setCategory: (v: Category) => nav.updateCase(reference, { category: v }),
    doc,
    setDoc,
  }
}

function Layout({ header, screening, progress, sections, viewer }: { header: ReactNode; screening: ReactNode; progress: ReactNode; sections: ReactNode; viewer: ReactNode }) {
  return (
    <div className="space-y-4 px-8 py-6">
      {header}
      {screening}
      {progress}
      <div className="grid grid-cols-[minmax(0,1fr)_460px] items-start gap-4">
        <div className="space-y-4">{sections}</div>
        {viewer}
      </div>
    </div>
  )
}

const clear = (label: string, note: string): ScreeningCell => ({ label, tone: "success", icon: "check", value: "Clear", note })

// ---------- W2 Layla ----------

export function ReviewLayla() {
  const s = useCaseScreen(LAYLA_REF, "passport")
  const { nav } = s
  const L = PERSONS.layla
  const W = WIRE.layla
  const assets = laylaAssets()
  const tenancy = L.documents.find((d) => d.id === "tenancy_contract")!
  const salary = L.documents.find((d) => d.id === "salary_certificate")!
  const amount = L.source_of_funds.amount
  const [, country] = LAYLA_APP.jurisdiction.split(", ")
  const a = L.address
  const validToday = tenancy.valid_from! <= TODAY && TODAY <= tenancy.valid_to!
  const exp = L.investor_status.experience
  const open = (id: string) => s.setDoc(id)
  const section = (n: number) => ({ n, checked: s.isChecked(n), onChecked: (v: boolean) => s.setChecked(n, v), onOpenDoc: open })

  const identity: CompareRow[] = [
    { field: "Full name", app: L.full_name, doc: `${L.passport.given_names} ${L.passport.surname}`, result: "ok" },
    { field: "Date of birth", app: fmtDate(L.passport.date_of_birth), doc: fmtDate(L.passport.date_of_birth), result: "ok" },
    { field: "Nationality", app: L.passport.nationality, doc: L.passport.country_code, result: "ok" },
    { field: "Passport no.", app: L.passport.number, doc: L.passport.number, docNote: `Expires ${fmtDate(L.passport.date_of_expiry)}`, result: "ok" },
    {
      field: "Emirates ID",
      app: L.emirates_id.id_number,
      doc: L.emirates_id.id_number,
      docNote: `${L.emirates_id.source} · expires ${fmtDate(L.emirates_id.expiry_date)}`,
      result: "ok",
    },
    { field: "Selfie", app: `Taken ${W.selfieTaken}`, doc: `Face match with ${L.selfie.compared_with}: ${L.selfie.score_pct}%`, result: "ok" },
  ]
  const address: CompareRow[] = [
    { field: "Address", app: [a.apartment, a.building, a.area, a.city, country].join(", "), doc: [a.apartment, a.building, a.area, a.city].join(", "), result: "ok" },
    { field: "Tenant", app: L.full_name, doc: L.full_name, docNote: "Same as passport", result: "ok" },
    {
      field: "Valid",
      app: "Not asked",
      doc: `${fmtDate(tenancy.valid_from!)} – ${fmtDate(tenancy.valid_to!)}`,
      docNote: validToday ? "Valid today" : "Expired",
      result: validToday ? "ok" : "warn",
    },
  ]
  const investor: CompareRow[] = [
    { field: "Broker statement", app: "Shares, bonds, funds", doc: usd(assets.broker.total_usd), docNote: `At ${fmtDate(assets.broker.as_of)}`, result: "ok" },
    {
      field: "Company stake",
      app: W.companyStake,
      doc: `AED ${money(assets.stakeAed)} ≈ ${usd(assets.stakeUsd)}`,
      docNote: `Valuation at ${fmtDate(W.valuationAt)}`,
      result: "ok",
    },
    {
      field: "Net assets",
      app: usd(L.investor_status.net_assets_estimate_usd),
      doc: usd(assets.total),
      docNote: `Threshold ${usd(PROFESSIONAL_THRESHOLD_USD)}`,
      result: assets.total >= PROFESSIONAL_THRESHOLD_USD ? "ok" : "warn",
    },
    {
      field: "Experience",
      app: `${exp.investing_for} · ${lowerFirst(exp.trade_frequency)} · ${exp.typical_trade_size} a trade`,
      doc: "Self-declared",
      docNote: `${exp.invested_in.map((x, i) => (i === 0 ? x : lowerFirst(x))).join(", ")} · decides on her own`,
      result: "na",
    },
  ]
  const funds: CompareRow[] = [
    {
      field: "Employer",
      app: `${L.source_of_funds.employer} · ${L.source_of_funds.job_title}`,
      doc: `${L.source_of_funds.employer} · since ${fmtDate(W.employerSince)}`,
      result: "ok",
    },
    {
      field: "Income",
      app: `${L.source_of_funds.annual_income} a year`,
      doc: `AED ${money(salary.monthly_total_aed!)} a month = AED ${money(salary.monthly_total_aed! * 12)} a year`,
      result: "ok",
    },
    { field: "Investment income", app: W.investmentIncome.kind, doc: `${usd(W.investmentIncome.usd)} in ${W.investmentIncome.period}`, result: "ok" },
    { field: "Savings", app: usd(amount), doc: "Not shown in any document", result: "warn" },
  ]

  return (
    <Layout
      header={
        <CaseHeader
          name={L.full_name}
          status={s.status}
          meta={LAYLA_META}
          onBack={() => nav.go("Main")}
          onRequest={() => nav.go("Request")}
          canApprove={s.allChecked && s.submitted}
          notSubmitted={!s.submitted}
          onApprove={() => nav.setApproveOpen(true)}
        />
      }
      screening={
        <ScreeningCard
          lines={[`Automatic, ${fmtDayTime(SCREENING_RUN.layla)}`, "Ongoing monitoring on"]}
          cells={[
            clear("Sanctions", "OFAC, UN, EU, UK, UAE lists"),
            clear("PEP", "No match"),
            clear("Adverse media", "No match"),
            { label: "Face match", tone: "success", icon: "check", value: "Passed", note: `Selfie vs passport: ${L.selfie.score_pct}%` },
          ]}
        />
      }
      progress={<SectionsProgress checked={s.count} total={SECTIONS} />}
      viewer={<DocViewer docs={LAYLA_DOCS} current={s.doc} onSelect={s.setDoc} />}
      sections={
        <>
          <SectionCard
            {...section(1)}
            title="Identity"
            tag="Matches"
            summary="Passport read from the machine-readable zone (MRZ), not edited by the client. Emirates ID received from UAE PASS."
            links={[
              { label: "Passport", docId: "passport" },
              { label: "Emirates ID front", docId: "emirates_id_front" },
              { label: "Emirates ID back", docId: "emirates_id_back" },
            ]}
          >
            <CompareTable rows={identity} />
          </SectionCard>
          <SectionCard
            {...section(2)}
            title="Address"
            tag="Matches"
            summary={`Proof of address: tenancy contract no. ${tenancy.number}.`}
            links={[{ label: "Tenancy contract", docId: "tenancy_contract" }]}
          >
            <CompareTable rows={address} />
          </SectionCard>
          <SectionCard {...section(3)} title="Tax residency" tag="Self-certified" summary="No documents needed.">
            <SelfTable
              rows={L.tax.residencies.flatMap((r) => [
                { field: "Country", value: r.country },
                { field: "TIN", value: r.tin ?? "Not provided", note: r.tin ? undefined : r.tin_reason },
              ])}
            />
          </SectionCard>
          <SectionCard
            {...section(4)}
            title="Investor status"
            tag="Matches"
            summary={`Proposed category: ${L.investor_status.category}. You decide.`}
            links={[
              { label: "Broker statement", docId: "portfolio_statement" },
              { label: "Company shares valuation", docId: "company_valuation" },
            ]}
          >
            <CompareTable rows={investor} />
            <CategoryPicker name="layla-category" value={s.category} onChange={s.setCategory} />
          </SectionCard>
          <SectionCard
            {...section(5)}
            title="Source of funds"
            tag="Needs info"
            summary={`Investing ${usd(amount)} from savings: salary and dividends.`}
            links={[
              { label: "Salary certificate", docId: "salary_certificate" },
              { label: "Investment statement", docId: "investment_statement" },
            ]}
          >
            <CompareTable rows={funds} />
            <Callout tone="warning" title={`Ask where the ${usd(amount)} is held now`}>
              <p>The documents prove income, but not the savings. A bank statement for the account that will send the money closes this.</p>
              <button type="button" className="font-medium underline underline-offset-2" onClick={() => nav.go("Request")}>
                Request bank statement
              </button>
            </Callout>
          </SectionCard>
          <SectionCard
            {...section(6)}
            title="PEP and declarations"
            tag="Self-certified"
            summary={`Signed ${fmtDate(L.signed_at)}, ${fmtTime(L.signed_at)}. No documents needed.`}
          >
            <SelfTable
              rows={[
                { field: "Public role", value: L.pep.is_pep ? "Yes" : "No" },
                { field: "Family or close associate", value: L.pep.family_or_associate_pep ? "Yes" : "No" },
                { field: "Declarations", value: `${L.declarations.length} of ${L.declarations.length} accepted`, note: W.declarationsShort },
              ]}
            />
          </SectionCard>
          <ApproveDialog
            reference={LAYLA_REF}
            title={`Approve ${L.full_name}?`}
            meta={`${LAYLA_REF} · ${usd(LAYLA_APP.after_approval.invested_usd)}`}
            lines={[
              <>
                {s.count} of {SECTIONS} sections checked
              </>,
              <>
                Category: <b>{s.category}</b>
              </>,
              <>Screening: no matches</>,
              <>Ongoing monitoring stays on for {L.short_name}</>,
            ]}
            consequence={`${L.short_name} gets a notification and can invest.`}
          />
        </>
      }
    />
  )
}

// ---------- W2b, W2c Hudson Ridge ----------

export function ReviewCompany() {
  const s = useCaseScreen(HUDSON_REF, "articles_of_association")
  const { nav, c } = s
  const H = HUDSON_CO
  const E = PERSONS.emily
  const M = PERSONS.michael
  const J = PERSONS.james
  const cleared = c.cleared
  const open = (id: string) => s.setDoc(id)
  const section = (n: number) => ({ n, checked: s.isChecked(n), onChecked: (v: boolean) => s.setChecked(n, v), onOpenDoc: open })
  const share = (p: string) => H.shareholders.find((x) => "person" in x && x.person === p)!
  const others = H.shareholders.find((x) => !("person" in x))!
  const register = H.documents.find((d) => d.id === "shareholder_register")!
  const ein = H.documents.find((d) => d.id === "ein_letter")!
  const resolution = H.documents.find((d) => d.id === "board_resolution")!
  const bill = E.documents.find((d) => d.id === "utility_bill")!
  const q = H.qualification

  const company: CompareRow[] = [
    { field: "Legal name", app: H.legal_name, doc: H.legal_name, result: "ok" },
    { field: "Type", app: `${H.type} · ${H.state}`, doc: `Limited liability company, ${H.state}`, result: "ok" },
    { field: "Formed", app: fmtDate(H.date_of_incorporation), doc: fmtDate(H.date_of_incorporation), result: "ok" },
    { field: "Registered address", app: H.registered_address, doc: H.registered_address, result: "ok" },
    { field: "EIN", app: H.ein, doc: H.ein, docNote: `IRS notice, ${fmtDate(ein.notice_date!)}`, result: "ok" },
    { field: "Tax classification", app: H.tax_classification, doc: "Form W-9 certified by James at signing", result: "na" },
  ]
  const owners: CompareRow[] = [
    {
      field: E.full_name,
      app: `${E.ownership_pct}%${E.is_director ? " · director" : ""}`,
      doc: `${money(share("emily").units)} units · ${share("emily").pct}%`,
      docNote: `Member since ${fmtDate(share("emily").since!)}`,
      result: "ok",
    },
    {
      field: M.full_name,
      app: `${M.ownership_pct}%`,
      doc: `${money(share("michael").units)} units · ${share("michael").pct}%`,
      docNote: `Member since ${fmtDate(share("michael").since!)}`,
      result: "ok",
    },
    {
      field: "Other members",
      app: `${others.pct}%`,
      doc: `Five members, ${money(others.units)} units`,
      docNote: "Each under 25%, no verification needed",
      result: "ok",
    },
  ]
  const emilyRows: CompareRow[] = [
    { field: "Full name", app: E.full_name, doc: E.full_name.toUpperCase(), docNote: "Driver's license, read from the barcode", result: "ok" },
    { field: "Date of birth", app: fmtDate(E.id_document.date_of_birth), doc: fmtDate(E.id_document.date_of_birth), result: "ok" },
    {
      field: "Address",
      app: E.id_document.address,
      doc: "Same on license and electricity bill",
      docNote: `Bill dated ${fmtDate(bill.issued!)}`,
      result: "ok",
    },
    {
      field: "License no.",
      app: E.id_document.number,
      doc: E.id_document.number,
      docNote: `${E.id_document.issued_by} · expires ${fmtDate(E.id_document.date_of_expiry)}`,
      result: "ok",
    },
    { field: "SSN", app: E.ssn.masked, doc: "Matches name and date of birth", docNote: "SSN check", result: "ok" },
    { field: "Selfie", app: `Taken ${WIRE.hudson.emilySelfieTaken}`, doc: `Face match with ${E.selfie.compared_with}: ${E.selfie.score_pct}%`, result: "ok" },
  ]
  const mAddress = `${M.address.street}, ${M.address.city}, ${STATE_CODE[M.address.state] ?? M.address.state} ${M.address.zip}`
  const michaelRows: CompareRow[] = [
    { field: "Full name", app: M.full_name, doc: M.full_name.toUpperCase(), docNote: M.id_document.type, result: "ok" },
    { field: "Date of birth", app: fmtDate(M.id_document.date_of_birth), doc: fmtDate(M.id_document.date_of_birth), result: "ok" },
    { field: "Address", app: mAddress, doc: mAddress, docNote: "Bank statement", result: "ok" },
    { field: "Passport no.", app: M.id_document.number, doc: M.id_document.number, docNote: `Expires ${fmtDate(M.id_document.date_of_expiry)}`, result: "ok" },
    { field: "SSN", app: M.ssn.masked, doc: "Matches name and date of birth", docNote: "SSN check", result: "ok" },
    cleared
      ? { field: "Sanctions", app: "—", doc: "False positive", docNote: `Cleared by ${OFFICER.full_name}`, result: "ok" }
      : { field: "Sanctions", app: "—", doc: "Possible match", docNote: "See below", result: "warn" },
  ]
  const nationality = upperFirst(MICHAEL_MATCH.nationality)
  const compare = [
    { field: "Name", owner: M.full_name, entry: MICHAEL_MATCH.name },
    { field: "Date of birth", owner: fmtDate(M.id_document.date_of_birth), entry: fmtDate(MICHAEL_MATCH.date_of_birth) },
    { field: "Nationality", owner: M.citizenship, entry: nationality },
  ]

  const matchBox = cleared ? (
    <Callout tone="success" title="Sanctions match cleared: false positive">
      <p>
        {OFFICER.full_name}, {fmtDayTime(cleared.at)}. Note: “{cleared.note}” Saved to the audit log.
      </p>
      <button
        type="button"
        className="font-medium underline underline-offset-2"
        onClick={() => nav.updateCase(HUDSON_REF, (cc) => ({ cleared: undefined, checked: { ...cc.checked, 3: false } }))}
      >
        Undo
      </button>
    </Callout>
  ) : (
    <Callout tone="danger" title={`Possible sanctions match: ${M.full_name}`}>
      <p>
        Same name as a sanctions list entry. Match score {Math.round(MICHAEL_MATCH.score * 100)}%. Date of birth and nationality differ, so it looks like a false
        positive. Your decision is saved with a note.
      </p>
      <table className="w-full rounded-md bg-card text-sm">
        <thead>
          <tr className="text-left text-xs text-muted-foreground">
            <th className="px-2 py-1 font-normal">
              <span className="sr-only">Field</span>
            </th>
            <th className="px-2 py-1 font-medium">{M.full_name}, owner</th>
            <th className="px-2 py-1 font-medium">List entry</th>
            <th className="px-2 py-1">
              <span className="sr-only">Result</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {compare.map((r) => {
            const same = r.owner === r.entry
            return (
              <tr key={r.field} className="border-t">
                <th scope="row" className="px-2 py-1 text-left font-normal text-muted-foreground">
                  {r.field}
                </th>
                <td className="px-2 py-1">{r.owner}</td>
                <td className="px-2 py-1">{r.entry}</td>
                <td className={same ? "px-2 py-1 font-medium text-brand-success" : "px-2 py-1 font-medium text-destructive"}>{same ? "Same" : "Differs"}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={() => nav.setFalsePositiveOpen(true)}>
          Mark as false positive
        </Button>
        {/* Передача старшему в этом круге не нарисована (SCREENS.md, Not in scope). */}
        <Button variant="outline" size="sm" className="text-destructive hover:text-destructive" title="Escalate flow is not designed yet">
          Escalate to compliance lead
        </Button>
      </div>
    </Callout>
  )

  return (
    <Layout
      header={
        <CaseHeader
          name={H.legal_name}
          status={s.status}
          meta={HUDSON_META}
          onBack={() => nav.go("Main")}
          canApprove={s.allChecked && s.submitted}
          notSubmitted={!s.submitted}
          onApprove={() => nav.setApproveOpen(true)}
        />
      }
      screening={
        <ScreeningCard
          lines={["Company, 2 owners, signatory", `Automatic, ${fmtDayTime(SCREENING_RUN.hudson_ridge)}`]}
          cells={[
            cleared
              ? { label: "Sanctions", tone: "success", icon: "check", value: "Cleared", note: `1 false positive · ${M.full_name}` }
              : { label: "Sanctions", tone: "danger", icon: "alert", value: "1 possible match", note: `${M.full_name} · see section 3` },
            clear("PEP", "No match"),
            clear("Adverse media", "No match"),
            {
              label: "Face match",
              tone: "success",
              icon: "check",
              value: "Passed",
              note: `${E.full_name.split(" ")[0]} ${E.selfie.score_pct}% · ${M.full_name.split(" ")[0]} ${M.selfie.score_pct}%`,
            },
          ]}
        />
      }
      progress={<SectionsProgress checked={s.count} total={SECTIONS} />}
      viewer={<DocViewer docs={HUDSON_DOCS} current={s.doc} onSelect={s.setDoc} />}
      sections={
        <>
          <SectionCard
            {...section(1)}
            title="Company"
            tag="Matches"
            summary={`${H.state} state registry: ${H.status}, details match.`}
            links={[
              { label: "Articles of association", docId: "articles_of_association" },
              { label: "EIN letter", docId: "ein_letter" },
            ]}
          >
            <CompareTable rows={company} />
          </SectionCard>
          <SectionCard
            {...section(2)}
            title="Ownership and control"
            tag="Matches"
            summary={`Shareholder register at ${fmtDate(register.as_of!)}. Owners with 25% or more must verify.`}
            links={[{ label: "Shareholder register", docId: "shareholder_register" }]}
          >
            <CompareTable rows={owners} />
          </SectionCard>
          <SectionCard
            {...section(3)}
            title="Beneficial owners"
            tag={cleared ? "Matches" : "Needs info"}
            summary={`Both owners verified in their own app. ${E.full_name.split(" ")[0]} on ${fmtDay(E.verified_at)}, ${M.full_name.split(" ")[0]} on ${fmtDay(M.verified_at)}.`}
            links={[
              { label: "Emily's license", docId: "license_front" },
              { label: "Emily's bill", docId: "utility_bill" },
              { label: "Michael's passport" },
              { label: "Michael's bank statement" },
            ]}
            // Пока совпадение не разобрано, раздел отметить нельзя: иначе компанию можно одобрить с открытым совпадением.
            checkDisabled={!cleared}
          >
            <CompareTable
              groups={[
                {
                  title: (
                    <>
                      <b>{E.full_name}</b>
                      <span className="text-xs text-muted-foreground">
                        {" "}
                        · {E.ownership_pct}% · director · verified {fmtDay(E.verified_at)}
                      </span>
                    </>
                  ),
                  rows: emilyRows,
                },
                {
                  title: (
                    <>
                      <b>{M.full_name}</b>
                      <span className="text-xs text-muted-foreground">
                        {" "}
                        · {M.ownership_pct}% · verified {fmtDay(M.verified_at)}
                      </span>
                    </>
                  ),
                  rows: michaelRows,
                  after: matchBox,
                },
              ]}
            />
          </SectionCard>
          <SectionCard
            {...section(4)}
            title="Signatory"
            tag="Matches"
            summary={`${J.full_name}, CFO. Represents the company, not an owner, so no selfie.`}
            links={[
              { label: "James's license", docId: "james_license" },
              { label: "Board resolution", docId: "board_resolution" },
            ]}
          >
            <CompareTable
              rows={[
                { field: "Full name", app: J.full_name, doc: J.full_name.toUpperCase(), docNote: "Driver's license", result: "ok" },
                { field: "Date of birth", app: fmtDate(J.signatory_id.date_of_birth), doc: fmtDate(J.signatory_id.date_of_birth), result: "ok" },
                {
                  field: "License no.",
                  app: J.signatory_id.number,
                  doc: J.signatory_id.number,
                  docNote: `Expires ${fmtDate(J.signatory_id.date_of_expiry)}`,
                  result: "ok",
                },
                {
                  field: "Authority",
                  app: "Signs for the company",
                  doc: `Board resolution of ${fmtDate(resolution.date!)} names ${J.full_name} as signatory`,
                  result: "ok",
                },
              ]}
            />
          </SectionCard>
          <SectionCard
            {...section(5)}
            title="Company qualification"
            tag="Matches"
            summary={`Basis: ${lowerFirst(q.basis)}. You decide the category.`}
            links={[{ label: "Financial statements 2025", docId: "financial_statements" }]}
          >
            <CompareTable
              rows={[
                { field: "Total assets", app: "Over USD 5,000,000", doc: usd(q.total_assets_usd), docNote: "Audited, financial year 2025", result: "ok" },
                { field: "Members' equity", app: "—", doc: usd(q.members_equity_usd), result: "na" },
                {
                  field: "Purpose",
                  app: "Not formed to invest in this fund",
                  doc: `Formed ${fmtDate(H.date_of_incorporation)}`,
                  docNote: "Ten years before this application",
                  result: q.not_formed_to_invest_in_this_fund ? "ok" : "warn",
                },
              ]}
            />
            <CategoryPicker name="hudson-category" value={s.category} onChange={s.setCategory} />
          </SectionCard>
          <SectionCard
            {...section(6)}
            title="Declarations, W-9 and PEP"
            tag="Self-certified"
            summary={`Signed by ${J.full_name}, CFO, ${fmtDate(J.signed_at)}, ${fmtTime(J.signed_at)} New York time.`}
          >
            <SelfTable
              rows={[
                { field: "Declarations", value: `${J.declarations.length} of ${J.declarations.length} accepted`, note: WIRE.hudson.declarationsShort },
                { field: "Form W-9", value: "Certified in the app", note: "Name, address, EIN and tax classification" },
                {
                  field: "Public roles",
                  value: E.pep.is_pep || M.pep.is_pep ? "Yes" : "None",
                  note: `${E.full_name}, ${M.full_name}: no public role, no family or close associate with one`,
                },
              ]}
            />
          </SectionCard>
          <FalsePositiveDialog
            onSave={(note) =>
              nav.updateCase(HUDSON_REF, (cc) => ({
                cleared: { note, at: `${TODAY}T${new Date().toTimeString().slice(0, 5)}` },
                checked: { ...cc.checked, 3: true },
              }))
            }
          />
          <ApproveDialog
            reference={HUDSON_REF}
            title={`Approve ${H.legal_name}?`}
            meta={`${HUDSON_REF} · ${usd(HUDSON_APP.after_approval.invested_usd)}`}
            lines={[
              <>
                {s.count} of {SECTIONS} sections checked
              </>,
              <>
                Category: <b>{s.category}</b>
              </>,
              <>Screening: 1 false positive cleared, {M.full_name}</>,
              <>Ongoing monitoring stays on for the company and 3 people</>,
            ]}
            consequence={`${J.full_name} gets a notification, and the company can invest. ${E.full_name} and ${M.full_name} see the company as verified.`}
          />
        </>
      }
    />
  )
}

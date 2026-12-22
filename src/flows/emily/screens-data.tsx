// Шаги 3–5: BenAddress, BenAddressReview, BenTax, BenPEP.

import { LockIcon } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { DetailsCard, DocOptions, DocThumb, Screen, ScreenTitle, UploadBox } from "@/components/mobile/blocks"
import { PepQuestion, RoleFields, SelectField, TextField } from "@/components/mobile/forms"
import { ADDRESS_ROWS, COUNTRIES, RELATIONSHIPS, pepValid, type Address, type PepFamily, type PepSelf } from "./data"
import { useEmily } from "./nav"
import { useStepBar } from "./screens-id"
import { SAMPLES, fillOnClick } from "@/prototype/autofill"

// ---------- B9 BenAddress ----------
export function BenAddress() {
  const { go } = useEmily()
  const bar = useStepBar("Proof of address", 3)
  return (
    <Screen
      header={bar}
      footer={
        <Button size="xl" variant="outline" className="w-full" onClick={() => go("BenAddressReview")}>
          Take a photo
        </Button>
      }
    >
      <ScreenTitle
        title="Upload proof of address"
        lead="It must be in your name and show your home address in the US. You can upload either of these:"
      />
      <DocOptions
        options={[
          { title: "Utility bill", desc: "Electricity, gas, water or internet, issued in the last 3 months" },
          { title: "Bank statement", desc: "From a US bank, issued in the last 3 months" },
        ]}
      />
      <UploadBox onDone={() => go("BenAddressReview")} />
      <p className="mt-4 text-sm text-muted-foreground">We'll recognise the document type automatically.</p>
    </Screen>
  )
}

// ---------- B10 BenAddressReview ----------
export function BenAddressReview() {
  const { go, next, data, update, complete } = useEmily()
  const bar = useStepBar("Proof of address", 3)
  return (
    <Screen
      header={bar}
      footer={
        <Button
          size="xl"
          className="w-full"
          onClick={() => {
            complete(3)
            next("BenTax")
          }}
        >
          Confirm address
        </Button>
      }
    >
      <ScreenTitle title="Check your address" lead="We read these from your document. If something is wrong, tap Edit." />
      <div className="mb-5 flex items-center gap-4">
        <DocThumb src="/mock-docs/us-utility-bill-emily.svg" alt="Utility bill" />
        <div className="flex flex-col items-start gap-1">
          <div className="text-sm font-semibold">Electricity bill · account ••4821</div>
          <div className="text-xs text-muted-foreground">Issued 02 Dec 2026</div>
          <Badge variant="outline" className="border-brand-success/30 bg-brand-success/10 text-brand-success">
            Name matches license
          </Badge>
          <Button variant="link" className="h-auto p-0" onClick={() => go("BenAddress")}>
            Upload another document
          </Button>
        </div>
      </div>
      <DetailsCard<keyof Address>
        title="Details"
        rows={ADDRESS_ROWS}
        values={data.address}
        onChange={(k, v) => update((d) => ({ address: { ...d.address, [k]: v } }))}
      />
    </Screen>
  )
}

// ---------- B11 BenTax: Social Security number ----------
const formatSsnInput = (digits: string) =>
  [digits.slice(0, 3), digits.slice(3, 5), digits.slice(5, 9)].filter(Boolean).join("-")

export function BenTax() {
  const { next, data, complete } = useEmily()
  const bar = useStepBar("Social Security number", 4)
  const valid = data.ssn.length === 9
  return (
    <Screen
      header={bar}
      footer={
        <Button
          size="xl"
          className="w-full"
          disabled={!valid}
          onClick={() => {
            complete(4)
            next("BenPEP")
          }}
        >
          Continue
        </Button>
      }
    >
      <ScreenTitle
        title="Your Social Security number"
        lead="US rules require us to check the identity of everyone who owns 25% or more of a company. We don't run a credit check."
      />
      <SsnField id="ssn" />
      <Alert className="mt-5 bg-muted/60">
        <LockIcon />
        <AlertDescription>It's encrypted and only the fund's compliance team can see it.</AlertDescription>
      </Alert>
    </Screen>
  )
}

/** Поле SSN: шаг 4 и шторка проверки. */
export function SsnField({ id }: { id: string }) {
  const { data, update } = useEmily()
  return (
    <Field>
      <FieldLabel htmlFor={id}>Social Security number</FieldLabel>
      <Input
        id={id}
        inputMode="numeric"
        autoComplete="off"
        placeholder="000-00-0000"
        value={formatSsnInput(data.ssn)}
        onChange={(e) => update({ ssn: e.target.value.replace(/\D/g, "").slice(0, 9) })}
        {...fillOnClick(data.ssn, SAMPLES.ssn, (v) => update({ ssn: v }))}
        className="h-12 font-mono tracking-wider"
      />
      <FieldDescription>9 digits</FieldDescription>
    </Field>
  )
}

// ---------- B12 BenPEP: публичные должности ----------
export function BenPEP() {
  const { next, data, complete } = useEmily()
  const bar = useStepBar("Public roles", 5)
  return (
    <Screen
      header={bar}
      footer={
        <Button
          size="xl"
          className="w-full"
          disabled={!pepValid(data)}
          onClick={() => {
            complete(5)
            next("BenReview")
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
      <PepForm />
    </Screen>
  )
}

/** Два вопроса про публичные должности: шаг 5 и шторка проверки. */
export function PepForm() {
  const { data, update } = useEmily()
  const self = data.pepSelfDetails
  const fam = data.pepFamilyDetails
  const setSelf = (p: Partial<PepSelf>) => update((d) => ({ pepSelfDetails: { ...d.pepSelfDetails, ...p } }))
  const setFam = (p: Partial<PepFamily>) => update((d) => ({ pepFamilyDetails: { ...d.pepFamilyDetails, ...p } }))
  return (
      <div className="space-y-4">
        <PepQuestion
          question="Do you hold, or have you ever held, a prominent public position?"
          hint="For example: head of state or minister, member of parliament, senior judge, ambassador, senior military officer, senior official of a political party, executive of a state-owned company or an international organisation."
          value={data.pepSelf}
          onChange={(v) => update({ pepSelf: v })}
        >
          <RoleFields prefix="self" value={self} onChange={setSelf} stillLabel="I still hold this position" sample={SAMPLES.pepSelf} countries={COUNTRIES} />
        </PepQuestion>
        <PepQuestion
          question="Does a family member or close associate hold, or have they held, such a position?"
          hint="Family means a spouse, children and their spouses, or parents. A close associate is someone you own a business with or have close business ties to."
          value={data.pepFamily}
          onChange={(v) => update({ pepFamily: v })}
        >
          <TextField id="fam-name" label="Full name of the person" value={fam.name} sample={SAMPLES.pepFamily.name} onChange={(v) => setFam({ name: v })} />
          <SelectField id="fam-rel" label="Relationship to you" value={fam.relationship} sample={SAMPLES.pepFamily.relationship} options={RELATIONSHIPS} onChange={(v) => setFam({ relationship: v })} />
          <RoleFields prefix="fam" value={fam} onChange={setFam} stillLabel="They still hold this position" sample={SAMPLES.pepFamily} countries={COUNTRIES} />
        </PepQuestion>
      </div>
  )
}

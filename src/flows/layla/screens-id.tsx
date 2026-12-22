// Шаги 2–4: PassportCapture → CaptureError, PassportReview ⇄ PassportEdit, Selfie,
// AddressUpload, AddressReview ⇄ AddressEdit.
// Поля паспорта и адреса (PassportFields, AddressFields) — общие для экранов правки и шторок проверки.

import { useState } from "react"
import { InfoIcon, TriangleAlertIcon } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { DetailsCard, DocOptions, DocThumb, Screen, ScreenTitle, StepTopBar, UploadBox } from "@/components/mobile/blocks"
import { DocCamera, SelfieCamera } from "@/components/mobile/camera"
import { SourceLabel } from "@/components/mobile/forms"
import { ADDRESS_ROWS, COUNTRY_NAMES, LAYLA, PASSPORT_ROWS, type Address, type Passport } from "./data"
import { useLayla } from "./nav"
import { useStepBar } from "./screens-start"

const PASSPORT_IMG = "/mock-docs/passport-layla.svg"
const GLARE_IMG = "/mock-docs/passport-glare-layla.jpg"
const TENANCY_IMG = "/mock-docs/tenancy-contract-layla.svg"

/** Зелёная метка «прочитано из документа». */
function ReadBadge({ children }: { children: string }) {
  return (
    <Badge variant="outline" className="border-brand-success/30 bg-brand-success/10 text-brand-success">
      {children}
    </Badge>
  )
}

// ---------- 03 PassportCapture ----------
export function PassportCapture() {
  const { go, replace, data, update } = useLayla()
  const bar = useStepBar("Passport", 2, "Identity", true)
  return (
    <DocCamera
      bar={bar}
      heading="Place the photo page in the frame"
      label="MRZ lines here"
      image={PASSPORT_IMG}
      aspect="aspect-[125/88]"
      onShoot={() => {
        // Демо: первая съёмка — с бликом (экран ошибки), следующая проходит.
        if (!data.captureFailed) {
          update({ captureFailed: true })
          replace("CaptureError")
        } else go("PassportReview")
      }}
      onUpload={() => go("PassportReview")}
    />
  )
}

// ---------- 04 CaptureError ----------
/** Признак снимка: зелёный — в порядке, красный — мешает. */
function CheckChip({ ok, children }: { ok: boolean; children: string }) {
  return (
    <Badge
      variant="outline"
      className={
        ok
          ? "border-brand-success/30 bg-brand-success/10 text-brand-success"
          : "border-brand-error/30 bg-brand-error/10 text-brand-error"
      }
    >
      {children}
    </Badge>
  )
}

export function CaptureError() {
  const { go, replace, update } = useLayla()
  const bar = useStepBar("Passport", 2, "Identity", true)
  return (
    <div className="flex h-full flex-col bg-brand-ink text-white">
      {bar}
      <div className="flex flex-1 items-center px-5">
        <div className="relative aspect-[125/88] w-full overflow-hidden rounded-2xl border-2 border-brand-error">
          <img src={GLARE_IMG} alt="Passport photo with glare" className="absolute inset-0 size-full object-cover" />
        </div>
      </div>
      <div className="rounded-t-[28px] bg-background px-5 pt-6 pb-8 text-foreground">
        <h1 className="flex items-center gap-2 text-lg font-semibold">
          <TriangleAlertIcon className="size-5 shrink-0 text-brand-error" />
          We couldn't read your passport
        </h1>
        <p className="mt-2 text-[15px] text-muted-foreground">
          Glare is covering the name and dates. Tilt the passport slightly or move away from the lamp, then try again.
        </p>
        <div className="mt-3 flex gap-2">
          <CheckChip ok={false}>Glare</CheckChip>
          <CheckChip ok>Corners OK</CheckChip>
          <CheckChip ok>In focus</CheckChip>
        </div>
        <div className="mt-5 flex flex-col gap-2">
          <Button
            size="xl"
            className="w-full"
            onClick={() => {
              // Следующая съёмка проходит.
              update({ captureFailed: true })
              replace("PassportCapture")
            }}
          >
            Retake photo
          </Button>
          <Button size="xl" variant="ghost" className="w-full" onClick={() => go("PassportReview")}>
            Upload a file instead
          </Button>
        </div>
      </div>
    </div>
  )
}

// ---------- 05 PassportReview ----------
export function PassportReview() {
  const { go, next, data, complete } = useLayla()
  const bar = useStepBar("Passport", 2, "Identity")
  return (
    <Screen
      header={bar}
      footer={
        <Button
          size="xl"
          className="w-full"
          onClick={() => {
            complete(2)
            next("Selfie")
          }}
        >
          Confirm details
        </Button>
      }
    >
      <ScreenTitle title="Check your passport details" lead="We read these from your photo. If something is wrong, tap Edit." />
      <div className="mb-5 flex items-center gap-4">
        <DocThumb src={PASSPORT_IMG} alt="Passport photo" />
        <div className="flex flex-col items-start gap-2">
          <ReadBadge>Read from MRZ</ReadBadge>
          <Button variant="link" className="h-auto p-0" onClick={() => go("PassportCapture")}>
            Retake photo
          </Button>
        </div>
      </div>
      {/* Одна кнопка Edit в шапке таблицы — отдельный экран правки, как в вайрфрейме. */}
      <DetailsCard<keyof Passport> title="Details" rows={PASSPORT_ROWS} values={data.passport} onEdit={() => go("PassportEdit")} />
    </Screen>
  )
}

// ---------- 05a PassportEdit ----------
const SEXES = ["F", "M", "X"]

function TextInput({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  return <Input id={id} className="h-12" value={value} onChange={(e) => onChange(e.target.value)} />
}

function Select({ id, value, options, onChange }: { id: string; value: string; options: readonly string[]; onChange: (v: string) => void }) {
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

/** Все девять полей паспорта. Экран правки (черновик) и шторка проверки (сразу в данные). */
export function PassportFields({ value, onChange, idPrefix = "p" }: { value: Passport; onChange: (k: keyof Passport, v: string) => void; idPrefix?: string }) {
  const id = (k: string) => `${idPrefix}-${k}`
  const set = (k: keyof Passport) => (v: string) => onChange(k, v)
  return (
    <div className="space-y-5">
      <Field>
        <SourceLabel htmlFor={id("surname")} source="From MRZ">Surname</SourceLabel>
        <TextInput id={id("surname")} value={value.surname} onChange={set("surname")} />
      </Field>
      <Field>
        <SourceLabel htmlFor={id("given")} source="From MRZ">Given names</SourceLabel>
        <TextInput id={id("given")} value={value.givenNames} onChange={set("givenNames")} />
      </Field>
      <Field>
        <SourceLabel htmlFor={id("number")} source="From MRZ">Passport number</SourceLabel>
        <TextInput id={id("number")} value={value.number} onChange={set("number")} />
      </Field>
      <Field>
        <SourceLabel htmlFor={id("nationality")}>Nationality</SourceLabel>
        <Select id={id("nationality")} value={value.nationality} options={COUNTRY_NAMES} onChange={set("nationality")} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field>
          <SourceLabel htmlFor={id("dob")} source="From MRZ">Date of birth</SourceLabel>
          <TextInput id={id("dob")} value={value.dob} onChange={set("dob")} />
        </Field>
        <Field>
          <SourceLabel htmlFor={id("sex")}>Sex</SourceLabel>
          <Select id={id("sex")} value={value.sex} options={SEXES} onChange={set("sex")} />
        </Field>
      </div>
      <Field>
        <SourceLabel htmlFor={id("pob")}>Place of birth</SourceLabel>
        <TextInput id={id("pob")} value={value.placeOfBirth} onChange={set("placeOfBirth")} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field>
          <SourceLabel htmlFor={id("issued")}>Date of issue</SourceLabel>
          <TextInput id={id("issued")} value={value.issued} onChange={set("issued")} />
        </Field>
        <Field>
          <SourceLabel htmlFor={id("expiry")} source="From MRZ">Date of expiry</SourceLabel>
          <TextInput id={id("expiry")} value={value.expiry} onChange={set("expiry")} />
        </Field>
      </div>
      <Alert className="bg-muted/60">
        <InfoIcon />
        <AlertDescription>Change only what is wrong. An officer will compare your changes with the passport photo.</AlertDescription>
      </Alert>
    </div>
  )
}

/** Экран правки: черновик, «Save changes» сохраняет, «Cancel» — ничего не меняет. */
function EditScreen({ title, onSave, children }: { title: string; onSave: () => void; children: React.ReactNode }) {
  const { back } = useLayla()
  return (
    <Screen
      header={<StepTopBar title={title} onBack={back} />}
      footer={
        <>
          <Button
            size="xl"
            className="w-full"
            onClick={() => {
              onSave()
              back()
            }}
          >
            Save changes
          </Button>
          <Button size="xl" variant="ghost" className="w-full" onClick={back}>
            Cancel
          </Button>
        </>
      }
    >
      <div className="mt-5">{children}</div>
    </Screen>
  )
}

export function PassportEdit() {
  const { data, update } = useLayla()
  const [draft, setDraft] = useState<Passport>(data.passport)
  return (
    <EditScreen title="Edit passport details" onSave={() => update({ passport: draft })}>
      <PassportFields value={draft} onChange={(k, v) => setDraft((d) => ({ ...d, [k]: v }))} />
    </EditScreen>
  )
}

// ---------- 08 Selfie ----------
export function Selfie() {
  const { next, complete } = useLayla()
  const bar = useStepBar("Selfie", 3, "Identity", true)
  return (
    <SelfieCamera
      bar={bar}
      // «Изображение с камеры»: фото Layla в овале. На макетные документы её лицо не ставим.
      photo={LAYLA.selfie}
      hint={
        <>
          We compare it with your passport photo.
          <br />
          Remove glasses and hats.
        </>
      }
      onDone={() => {
        complete(3)
        next("AddressUpload")
      }}
    />
  )
}

// ---------- 09 AddressUpload ----------
export function AddressUpload() {
  const { go } = useLayla()
  const bar = useStepBar("Proof of address", 4)
  return (
    <Screen
      header={bar}
      footer={
        <Button size="xl" variant="outline" className="w-full" onClick={() => go("AddressReview")}>
          Take a photo
        </Button>
      }
    >
      <ScreenTitle
        title="Upload proof of address"
        lead="It must be in your name and show your Abu Dhabi address. You can upload either of these:"
      />
      <DocOptions
        options={[
          { title: "Tenancy contract", desc: "Registered in Tawtheeq, currently valid" },
          { title: "Utility bill", desc: "Electricity or water, issued in the last 3 months" },
        ]}
      />
      <UploadBox onDone={() => go("AddressReview")} />
      <p className="mt-4 text-sm text-muted-foreground">We'll recognise the document type automatically.</p>
    </Screen>
  )
}

// ---------- 10 AddressReview ----------
/** Пустой P.O. Box — прочерк, как в вайрфрейме. */
export const addressValues = (a: Address): Record<keyof Address, string> => ({ ...a, poBox: a.poBox || "—" })

export function AddressReview() {
  const { go, next, data, complete } = useLayla()
  const bar = useStepBar("Proof of address", 4)
  return (
    <Screen
      header={bar}
      footer={
        <Button
          size="xl"
          className="w-full"
          onClick={() => {
            complete(4)
            next("Tax")
          }}
        >
          Confirm address
        </Button>
      }
    >
      <ScreenTitle title="Check your address" lead="We read these from your document. If something is wrong, tap Edit." />
      <div className="mb-5 flex items-center gap-4">
        <DocThumb src={TENANCY_IMG} alt="Tenancy contract" />
        <div className="flex flex-col items-start gap-1">
          <div className="text-sm font-semibold">Tenancy contract 2026/AD/123456</div>
          <div className="text-xs text-muted-foreground">Valid 01 Sep 2026 – 31 Aug 2027</div>
          <ReadBadge>Name matches passport</ReadBadge>
          <Button variant="link" className="h-auto p-0" onClick={() => go("AddressUpload")}>
            Upload another document
          </Button>
        </div>
      </div>
      <DetailsCard<keyof Address> title="Details" rows={ADDRESS_ROWS} values={addressValues(data.address)} onEdit={() => go("AddressEdit")} />
    </Screen>
  )
}

// ---------- 10a AddressEdit ----------
/** Поля адреса. Экран правки (черновик) и шторка проверки (сразу в данные). */
export function AddressFields({ value, onChange, idPrefix = "a" }: { value: Address; onChange: (k: keyof Address, v: string) => void; idPrefix?: string }) {
  const id = (k: string) => `${idPrefix}-${k}`
  const set = (k: keyof Address) => (v: string) => onChange(k, v)
  return (
    <div className="space-y-5">
      <Field>
        <SourceLabel htmlFor={id("apt")} source="From contract">Apartment / villa</SourceLabel>
        <TextInput id={id("apt")} value={value.apt} onChange={set("apt")} />
      </Field>
      <Field>
        <SourceLabel htmlFor={id("building")} source="From contract">Building</SourceLabel>
        <TextInput id={id("building")} value={value.building} onChange={set("building")} />
      </Field>
      <Field>
        <SourceLabel htmlFor={id("area")} source="From contract">Area</SourceLabel>
        <TextInput id={id("area")} value={value.area} onChange={set("area")} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field>
          <SourceLabel htmlFor={id("city")}>City</SourceLabel>
          <TextInput id={id("city")} value={value.city} onChange={set("city")} />
        </Field>
        <Field>
          <SourceLabel htmlFor={id("pobox")}>
            P.O. Box <span className="font-normal text-muted-foreground">(optional)</span>
          </SourceLabel>
          <TextInput id={id("pobox")} value={value.poBox} onChange={set("poBox")} />
        </Field>
      </div>
    </div>
  )
}

export function AddressEdit() {
  const { data, update } = useLayla()
  const [draft, setDraft] = useState<Address>(data.address)
  return (
    <EditScreen title="Edit address" onSave={() => update({ address: draft })}>
      <AddressFields value={draft} onChange={(k, v) => setDraft((d) => ({ ...d, [k]: v }))} />
    </EditScreen>
  )
}

/** Обязательные поля адреса заполнены (P.O. Box — необязательный). */
export const addressValid = (a: Address) => Boolean(a.apt.trim() && a.building.trim() && a.area.trim() && a.city.trim())

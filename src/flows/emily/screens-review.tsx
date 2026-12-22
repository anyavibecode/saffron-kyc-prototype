// Шаг 6: BenReview и шторки BenSumIdentity, BenSumAddress, BenSumSSN, BenSumPEP.
// Правка данных — прямо в шторке: Edit превращает строки в поля.
// Фото документов в шторке не переснять — для них ссылка «Retake photo» на шаг съёмки.

import { useEffect, useRef, useState, type ReactNode } from "react"
import { CheckIcon, ChevronRightIcon, EraserIcon, FileIcon, PencilIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { PhoneSheet } from "@/components/phone/phone-sheet"
import { DetailsCard, KeyValue, Screen, ScreenTitle } from "@/components/mobile/blocks"
import { ADDRESS_ROWS, EMILY, LICENSE_ROWS, formatSsnMasked, formatToday, pepValid, signedFields, type Address, type EmilyData, type License } from "./data"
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
  const ready = data.declarations.every(Boolean) && data.signature !== null && data.ssn.length === 9 && pepValid(data)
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
      <Card className="py-2">
        <CardContent className="px-4">
          {rows.map((r, i) => (
            <div key={r.id}>
              {i > 0 && <Separator />}
              <button type="button" onClick={() => onSheet(r.id)} className="flex w-full items-center gap-3 py-3.5 text-left">
                <span className="flex-1">
                  <span className="block font-semibold">{r.title}</span>
                  <span className="block text-sm text-muted-foreground">{r.value}</span>
                </span>
                <ChevronRightIcon className="size-4 text-muted-foreground" />
              </button>
            </div>
          ))}
        </CardContent>
      </Card>

      <h2 className="mt-6 mb-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Declarations</h2>
      <div className="space-y-4">
        {declarations.map((text, i) => (
          <div key={text} className="flex items-start gap-3">
            <Checkbox
              id={`decl-${i}`}
              className="mt-0.5"
              checked={data.declarations[i]}
              onCheckedChange={(c) =>
                update((d) => {
                  const next = [...d.declarations] as EmilyData["declarations"]
                  next[i] = c === true
                  return { declarations: next }
                })
              }
            />
            <Label htmlFor={`decl-${i}`} className="leading-snug font-normal">
              {text}
            </Label>
          </div>
        ))}
      </div>

      <div className="mt-6 mb-2 text-sm font-semibold">Sign with your finger</div>
      <SignaturePad signature={data.signature} onChange={(s) => update({ signature: s, signatureReset: false })} />
      {data.signatureReset && !data.signature && (
        <p role="status" className="mt-2 text-sm text-brand-error">Your details changed. Please sign again.</p>
      )}

      <ReviewSheets sheet={sheet} onSheet={onSheet} />
    </Screen>
  )
}

// ---------- Подпись пальцем ----------
// Картинка подписи хранится в данных флоу: при возврате на экран холст рисует её заново.
function SignaturePad({ signature, onChange }: { signature: string | null; onChange: (s: string | null) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)

  // Подготовка холста и восстановление сохранённой подписи — один раз при появлении.
  useEffect(() => {
    const c = canvas.current
    if (!c) return
    const ratio = window.devicePixelRatio || 1
    c.width = c.offsetWidth * ratio
    c.height = c.offsetHeight * ratio
    const ctx = c.getContext("2d")
    if (!ctx) return
    ctx.scale(ratio, ratio)
    ctx.lineWidth = 2
    ctx.lineCap = "round"
    ctx.lineJoin = "round"
    ctx.strokeStyle = getComputedStyle(c).color
    if (signature) {
      const img = new Image()
      img.onload = () => ctx.drawImage(img, 0, 0, c.offsetWidth, c.offsetHeight)
      img.src = signature
    }
    // Только при появлении: дальше холст рисуется руками, а не из данных.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Подпись сбросили снаружи (поменяли данные в шторке) — чистим холст.
  useEffect(() => {
    const c = canvas.current
    if (!signature && c) c.getContext("2d")?.clearRect(0, 0, c.width, c.height)
  }, [signature])

  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    // Телефон может быть уменьшен под окно: переводим координаты экрана в координаты холста.
    const k = e.currentTarget.offsetWidth / r.width
    return [(e.clientX - r.left) * k, (e.clientY - r.top) * k] as const
  }

  const save = () => {
    if (canvas.current) onChange(canvas.current.toDataURL("image/png"))
  }

  const clear = () => {
    const c = canvas.current
    c?.getContext("2d")?.clearRect(0, 0, c.width, c.height)
    onChange(null)
  }

  return (
    <div className="relative rounded-xl border bg-muted/50">
      <canvas
        ref={canvas}
        className="block h-28 w-full touch-none text-foreground"
        onPointerDown={(e) => {
          if (!signature) {
            // Прототип: первый клик по пустому полю ставит готовую подпись.
            const c = e.currentTarget
            const ctx = c.getContext("2d")
            if (ctx) {
              ctx.save()
              ctx.fillStyle = getComputedStyle(c).color
              ctx.font = `italic 38px "Snell Roundhand", "Brush Script MT", "Segoe Script", cursive`
              ctx.textBaseline = "alphabetic"
              ctx.fillText(EMILY.fullName, 24, c.offsetHeight - 26)
              ctx.restore()
            }
            save()
            return
          }
          drawing.current = true
          e.currentTarget.setPointerCapture(e.pointerId)
          const ctx = e.currentTarget.getContext("2d")
          const [x, y] = point(e)
          ctx?.beginPath()
          ctx?.moveTo(x, y)
        }}
        onPointerMove={(e) => {
          if (!drawing.current) return
          const ctx = e.currentTarget.getContext("2d")
          const [x, y] = point(e)
          ctx?.lineTo(x, y)
          ctx?.stroke()
        }}
        onPointerUp={() => {
          if (drawing.current) save()
          drawing.current = false
        }}
      />
      <div className="mx-3 border-t border-foreground/40" />
      <div className="flex items-center justify-between px-3 py-2 text-xs text-muted-foreground">
        <span>{EMILY.fullName}</span>
        <span>{formatToday()}</span>
      </div>
      {signature && (
        <Button variant="ghost" size="icon-sm" className="absolute top-1.5 right-1.5" onClick={clear} aria-label="Clear signature">
          <EraserIcon />
        </Button>
      )}
    </div>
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
    <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-2 pb-8">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-serif text-2xl font-bold">{title}</h2>
        <Button variant="ghost" size="sm" onClick={onToggle} disabled={editing && !canFinish}>
          {editing ? <CheckIcon /> : <PencilIcon />}
          {editing ? "Done" : "Edit"}
        </Button>
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  )
}

function FileLink({ name, desc }: { name: string; desc: string }) {
  return (
    <a href="#" onClick={(e) => e.preventDefault()} className="flex items-start gap-3 py-3">
      <FileIcon className="mt-0.5 size-4 text-muted-foreground" />
      <span>
        <span className="block text-sm font-medium underline underline-offset-2">{name}</span>
        <span className="block text-xs text-muted-foreground">{desc}</span>
      </span>
    </a>
  )
}

function SimpleCard({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <Card className="gap-0 py-4">
      <CardHeader className="px-4">
        <CardTitle className="text-sm">{title}</CardTitle>
        {action && <CardAction>{action}</CardAction>}
      </CardHeader>
      <CardContent className="px-4">{children}</CardContent>
    </Card>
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

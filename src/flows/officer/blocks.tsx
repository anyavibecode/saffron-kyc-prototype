// Блоки консоли офицера по вайрфрейму (SCREENS.md).
// Вид — по мобильным флоу (эталон): бордовая боковая панель с узором, светлая панель контента, карточки с тенью.
// Тексты, поля и переходы — по вайрфрейму.

import { useState, type ReactNode } from "react"
import { SaffronLogo } from "@/components/brand/SaffronLogo"
import { SaffronSplash } from "@/components/splash/SaffronSplash"
import { AlertTriangleIcon, CheckIcon, ChevronLeftIcon, ExternalLinkIcon, MinusIcon, RotateCwIcon, ZoomInIcon, ZoomOutIcon } from "lucide-react"
import { Tooltip as TooltipPrimitive } from "radix-ui"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { useDesktopScreen } from "@/components/desktop/desktop-frame"
import { OFFICER, STATUS_LABEL, type QueueStatus, type ViewerDoc } from "./data"

// ---------- Метки ----------

export type TagTone = "neutral" | "success" | "warning" | "danger" | "new"

/** Метка статуса или результата. Цвет никогда не один: всегда текст, у флагов — значок (SCREENS.md, доступность). */
export function Tag({ tone = "neutral", icon, children }: { tone?: TagTone; icon?: "check" | "alert"; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 w-fit shrink-0 items-center gap-1 rounded-full px-2 text-xs font-medium whitespace-nowrap",
        tone === "neutral" && "bg-secondary text-secondary-foreground",
        tone === "success" && "bg-brand-success/10 text-brand-success",
        tone === "warning" && "bg-brand-saffron/15 text-brand-ink",
        tone === "danger" && "bg-destructive/10 text-destructive",
        tone === "new" && "bg-brand-vermilion text-white",
      )}
    >
      {icon === "check" && <CheckIcon className="size-3" aria-hidden />}
      {icon === "alert" && <AlertTriangleIcon className="size-3" aria-hidden />}
      {children}
    </span>
  )
}

const STATUS_TONE: Record<QueueStatus, TagTone> = {
  new: "new",
  in_review: "neutral",
  waiting_for_client: "warning",
  approved: "success",
  rejected: "danger",
}

export function StatusTag({ status }: { status: QueueStatus }) {
  return <Tag tone={STATUS_TONE[status]}>{STATUS_LABEL[status]}</Tag>
}

// ---------- Каркас ----------

/** Фон панели контента: между светло-серым и белым бренда (#EEEEEE). Карточки на нём — белые бренда (#F7F7F7). */
const CONTENT_BG = "bg-[color-mix(in_srgb,var(--brand-grey)_50%,var(--brand-white))]"

/** Карточка консоли: без рамки, мягкая тень цвета тёмно-бордового заставки. */
export const CONSOLE_CARD = "rounded-2xl bg-card shadow-[0_1px_2px_rgb(19_10_12/0.05),0_6px_20px_-4px_rgb(19_10_12/0.08)]"

/**
 * Каркас консоли: тёмная боковая панель слева, контент — светлая панель со скруглением слева, прокручивается.
 * Боковая панель — как шапка главной в телефоне: узор заставки в фоновом (тусклом) состоянии сходит в бордовый
 * градиент; логотип светлым, как на заставке. Узор и градиент лежат и под скруглёнными углами панели контента.
 */
export function ConsoleShell({ newCount, onApplications, children }: { newCount: number; onApplications: () => void; children: ReactNode }) {
  return (
    // Тёмный фон — только под боковой панелью и скруглёнными углами контента (280 px), не под всем экраном:
    // иначе при уменьшении он проступал полоской по верхнему краю панели контента.
    <div className="relative flex h-full">
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-[280px] overflow-hidden bg-[#130A0C]">
        {/* Узор на всю высоту. Сверху его накрывает полупрозрачный градиент: узор чуть проступает,
            книзу градиент сходит на нет и узор виден как под шапкой главной в телефоне. */}
        <SaffronSplash wordmark={false} className="ss-static" />
        <div className="absolute inset-0 bg-[radial-gradient(120%_55%_at_0%_0%,rgb(118_37_48/0.85)_0%,rgb(74_24_32/0.8)_40%,transparent_80%),linear-gradient(to_bottom,rgb(42_15_19/0.85)_0%,rgb(42_15_19/0.6)_40%,transparent_75%)]" />
      </div>

      <aside className="surface-wine relative flex w-[240px] shrink-0 flex-col bg-transparent px-4 pt-8 pb-6 text-foreground">
        <div className="flex justify-center px-2">
          <SaffronLogo size={24} tone="dark" />
        </div>
        <nav className="mt-10 space-y-1" aria-label="Main">
          <button
            type="button"
            onClick={onApplications}
            aria-current="page"
            className="flex h-11 w-full items-center justify-between rounded-full bg-[color-mix(in_srgb,var(--brand-white)_14%,transparent)] px-4 text-sm font-bold shadow-[inset_0_1px_0_rgb(247_247_247/0.08)]"
          >
            Applications
            {newCount > 0 && (
              <span className="grid size-5 place-items-center rounded-full bg-brand-vermilion text-xs font-bold text-white" aria-label={`${newCount} new`}>
                {newCount}
              </span>
            )}
          </button>
          {/* Остальные разделы — заглушки: приглушены, не нажимаются, без счётчиков (SCREENS.md). */}
          {["Clients", "Client requests", "Deals"].map((item) => (
            <button key={item} type="button" disabled className="flex h-11 w-full items-center px-4 text-sm text-muted-foreground/70">
              {item}
            </button>
          ))}
        </nav>
        <div className="mt-auto">
          <Separator className="mb-4 bg-[color-mix(in_srgb,var(--brand-white)_15%,transparent)]" />
          <div className="flex items-center gap-3 px-2">
            <Avatar className="size-10">
              <AvatarImage src="/avatars/omar-avatar.jpg" alt="" />
              <AvatarFallback>{OFFICER.initials}</AvatarFallback>
            </Avatar>
            <div className="leading-tight">
              <div className="text-sm font-bold">{OFFICER.full_name}</div>
              <div className="text-xs text-muted-foreground">{OFFICER.role}</div>
            </div>
          </div>
        </div>
      </aside>
      <main className={cn("relative min-w-0 flex-1 overflow-y-auto rounded-l-[28px]", CONTENT_BG)}>{children}</main>
    </div>
  )
}

export function BackLink({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="inline-flex items-center gap-1 text-sm font-medium hover:underline">
      <ChevronLeftIcon className="size-4" aria-hidden />
      Applications
    </button>
  )
}

/** Подсказка, которая открывается внутри рамки десктопа. */
export function Hint({ text, children }: { text: string; children: ReactNode }) {
  const screen = useDesktopScreen()
  return (
    <TooltipPrimitive.Provider delayDuration={0}>
      <TooltipPrimitive.Root>
        <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal container={screen}>
          <TooltipPrimitive.Content sideOffset={6} className="z-50 rounded-md bg-foreground px-3 py-1.5 text-xs text-background">
            {text}
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  )
}

/** Шапка заявки: назад, имя, статус, строка данных, кнопки. Approve неактивна, пока не отмечены все разделы. */
export function CaseHeader({
  name,
  status,
  meta,
  onBack,
  onRequest,
  canApprove,
  notSubmitted,
  onApprove,
}: {
  name: string
  status: QueueStatus
  meta: string
  onBack: () => void
  onRequest?: () => void
  canApprove: boolean
  /** Заявку ещё не отправили (экран открыт стрелками служебной панели): одобрить нельзя. */
  notSubmitted?: boolean
  onApprove: () => void
}) {
  const approved = status === "approved"
  return (
    <header className="flex items-start justify-between gap-6">
      <div className="space-y-2">
        <BackLink onClick={onBack} />
        <div className="flex items-center gap-3">
          <h1 className="font-serif text-4xl font-bold">{name}</h1>
          <StatusTag status={status} />
        </div>
        <p className="text-sm text-muted-foreground">{meta}</p>
      </div>
      <div className="flex shrink-0 items-center gap-2 pt-7">
        <Button variant="outline" size="lg" onClick={onRequest} disabled={approved}>
          Request document
        </Button>
        {/* Отказ в этом круге не нарисован (SCREENS.md, Not in scope). */}
        <Button variant="outline" size="lg" className="text-destructive hover:text-destructive" disabled={approved} title="Reject flow is not designed yet">
          Reject
        </Button>
        {canApprove || approved ? (
          <Button size="lg" onClick={onApprove} disabled={approved}>
            Approve
          </Button>
        ) : (
          <Hint text={notSubmitted ? "Not submitted yet" : "Check all sections first"}>
            {/* У неактивной кнопки нет событий мыши: подсказку держит обёртка, до неё можно дойти клавишей Tab. */}
            <span tabIndex={0} className="rounded-md">
              <Button size="lg" disabled aria-disabled>
                Approve
              </Button>
            </span>
          </Hint>
        )}
      </div>
    </header>
  )
}

// ---------- Проверка по спискам и прогресс ----------

export type ScreeningCell = { label: string; tone: TagTone; icon: "check" | "alert"; value: string; note: string }

export function ScreeningCard({ lines, cells }: { lines: string[]; cells: ScreeningCell[] }) {
  return (
    <section className={cn("grid grid-cols-[1.3fr_repeat(4,1fr)] divide-x", CONSOLE_CARD)} aria-label="Screening">
      <div className="p-4">
        <div className="font-bold">Screening</div>
        {lines.map((l) => (
          <div key={l} className="text-xs text-muted-foreground">
            {l}
          </div>
        ))}
      </div>
      {cells.map((c) => (
        <div key={c.label} className="space-y-1 p-4">
          <div className="text-xs font-medium text-muted-foreground">{c.label}</div>
          <Tag tone={c.tone} icon={c.icon}>
            {c.value}
          </Tag>
          <div className="text-xs text-muted-foreground">{c.note}</div>
        </div>
      ))}
    </section>
  )
}

export function SectionsProgress({ checked, total }: { checked: number; total: number }) {
  const all = checked === total
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="font-bold">
        {checked} of {total} sections checked
      </span>
      <Progress value={(checked / total) * 100} className="h-1.5 w-48" aria-label="Sections checked" />
      <span className="text-muted-foreground">{all ? "Ready to approve" : "Approve unlocks when every section is checked"}</span>
    </div>
  )
}

// ---------- Раздел заявки ----------

export type SectionTag = "Matches" | "Needs info" | "Self-certified"

export type DocLink = { label: string; docId?: string }

/** Карточка раздела: номер и название, итог, строка-пояснение, ссылки на документы, отметка «Checked». */
export function SectionCard({
  n,
  title,
  tag,
  summary,
  links,
  checked,
  onChecked,
  checkDisabled,
  onOpenDoc,
  children,
}: {
  n: number
  title: string
  tag: SectionTag
  summary: string
  links?: DocLink[]
  checked: boolean
  onChecked: (v: boolean) => void
  checkDisabled?: boolean
  onOpenDoc: (id: string) => void
  children: ReactNode
}) {
  const id = `section-${n}-checked`
  return (
    <section className={cn("space-y-3 p-5", CONSOLE_CARD)} aria-labelledby={`section-${n}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h2 id={`section-${n}`} className="text-xl font-bold">
              {n}. {title}
            </h2>
            {tag === "Matches" && (
              <Tag tone="success" icon="check">
                Matches
              </Tag>
            )}
            {tag === "Needs info" && (
              <Tag tone="warning" icon="alert">
                Needs info
              </Tag>
            )}
            {tag === "Self-certified" && <Tag>Self-certified</Tag>}
          </div>
          <p className="text-sm text-muted-foreground">{summary}</p>
          {links && links.length > 0 && (
            <p className="text-sm">
              {links.map((l, i) => (
                <span key={l.label}>
                  {i > 0 && <span className="text-muted-foreground"> · </span>}
                  {l.docId ? (
                    <button type="button" className="underline underline-offset-2" onClick={() => onOpenDoc(l.docId!)}>
                      {l.label}
                    </button>
                  ) : (
                    // Документа без образца (у Michael Chen) — простая ссылка без просмотра (SCREENS.md).
                    <span className="underline underline-offset-2">{l.label}</span>
                  )}
                </span>
              ))}
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Checkbox id={id} checked={checked} onCheckedChange={(v) => onChecked(v === true)} disabled={checkDisabled} />
          <Label htmlFor={id}>Checked</Label>
        </div>
      </div>
      {children}
    </section>
  )
}

export type Result = "ok" | "warn" | "na"

export type CompareRow = {
  field: string
  app: ReactNode
  doc: ReactNode
  docNote?: ReactNode
  result: Result
}

function ResultIcon({ result }: { result: Result }) {
  if (result === "ok") return <CheckIcon className="size-4 text-brand-success" aria-label="Matches" />
  if (result === "warn") return <AlertTriangleIcon className="size-4 text-brand-saffron" aria-label="Check" />
  return <MinusIcon className="size-4 text-muted-foreground" aria-label="Not applicable" />
}

/** Таблица сверки: поле · In application · On document (+ пояснение) · итог. Группы — подзаголовки (владельцы компании). */
export function CompareTable({ rows, groups }: { rows?: CompareRow[]; groups?: { title: ReactNode; rows: CompareRow[]; after?: ReactNode }[] }) {
  const list = groups ?? [{ title: null, rows: rows ?? [] }]
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="text-left text-xs text-muted-foreground">
          <th className="w-[24%] py-1 font-normal">
            <span className="sr-only">Field</span>
          </th>
          <th className="w-[34%] py-1 font-medium">In application</th>
          <th className="py-1 font-medium">On document</th>
          <th className="w-8 py-1">
            <span className="sr-only">Result</span>
          </th>
        </tr>
      </thead>
      {list.map((g, gi) => (
        <tbody key={gi} className="border-t">
          {g.title && (
            <tr>
              <th colSpan={4} scope="colgroup" className="pt-3 pb-1 text-left font-normal">
                {g.title}
              </th>
            </tr>
          )}
          {g.rows.map((r) => (
            <tr key={r.field} className="border-t align-top">
              <th scope="row" className="py-3 pr-3 pl-3 text-left font-normal text-muted-foreground">
                {r.field}
              </th>
              <td className="py-3 pr-3">{r.app}</td>
              <td className="py-3 pr-3">
                {r.doc}
                {r.docNote && <div className="text-xs text-muted-foreground">{r.docNote}</div>}
              </td>
              <td className="py-3">
                <ResultIcon result={r.result} />
              </td>
            </tr>
          ))}
          {g.after && (
            <tr>
              <td colSpan={4} className="pb-2">
                {g.after}
              </td>
            </tr>
          )}
        </tbody>
      ))}
    </table>
  )
}

/** Раздел со слов клиента: поле · что сказал клиент (+ пояснение). */
export function SelfTable({ rows }: { rows: { field: string; value: ReactNode; note?: ReactNode }[] }) {
  return (
    <table className="w-full text-sm">
      <tbody>
        {rows.map((r) => (
          <tr key={r.field} className="border-t align-top">
            <th scope="row" className="w-[24%] py-3 pr-3 pl-3 text-left font-normal text-muted-foreground">
              {r.field}
            </th>
            <td className="py-3">
              {r.value}
              {r.note && <div className="text-xs text-muted-foreground">{r.note}</div>}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export const CATEGORIES = ["Professional Client", "Retail Client"] as const
export type Category = (typeof CATEGORIES)[number]

/** Выбор категории клиента — решает офицер. */
export function CategoryPicker({ name, value, onChange }: { name: string; value: Category; onChange: (v: Category) => void }) {
  return (
    <div className="flex items-center gap-6 rounded-lg bg-muted/60 px-3 py-3 text-sm">
      <span className="font-bold" id={`${name}-label`}>
        Category
      </span>
      <RadioGroup
        aria-labelledby={`${name}-label`}
        value={value}
        onValueChange={(v) => onChange(v as Category)}
        className="flex gap-6"
      >
        {CATEGORIES.map((c) => (
          <div key={c} className="flex items-center gap-2">
            <RadioGroupItem value={c} id={`${name}-${c}`} />
            <Label htmlFor={`${name}-${c}`} className="font-normal">
              {c}
            </Label>
          </div>
        ))}
      </RadioGroup>
    </div>
  )
}

// ---------- Просмотрщик документов ----------

/** Просмотр документов заявки: миниатюры, заголовок, файл, инструменты, большой просмотр. Закреплён при прокрутке. */
export function DocViewer({ docs, current, onSelect }: { docs: ViewerDoc[]; current: string; onSelect: (id: string) => void }) {
  const doc = docs.find((d) => d.id === current) ?? docs[0]!
  const [zoom, setZoom] = useState(1)
  const [turn, setTurn] = useState(0)
  const [shownId, setShownId] = useState(doc.id)
  // Другой документ — масштаб и поворот с начала.
  if (shownId !== doc.id) {
    setShownId(doc.id)
    setZoom(1)
    setTurn(0)
  }
  return (
    <aside className={cn("sticky top-6 space-y-3 p-4", CONSOLE_CARD)} aria-label="Documents">
      <div className="grid grid-cols-4 gap-2">
        {docs.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => onSelect(d.id)}
            aria-pressed={d.id === doc.id}
            className={cn("space-y-1 rounded-md border p-1 text-center", d.id === doc.id && "ring-2 ring-foreground")}
          >
            <img src={d.src} alt="" className="h-12 w-full rounded-sm bg-muted object-cover object-top" />
            <div className="truncate text-[11px] text-muted-foreground">{d.thumb}</div>
          </button>
        ))}
      </div>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="font-bold">{doc.title}</div>
          <div className="text-xs text-muted-foreground">{doc.meta}</div>
        </div>
        <div className="flex shrink-0 gap-1">
          <Button variant="outline" size="icon-sm" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))}>
            <ZoomOutIcon />
          </Button>
          <Button variant="outline" size="icon-sm" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(2, z + 0.25))}>
            <ZoomInIcon />
          </Button>
          <Button variant="outline" size="icon-sm" aria-label="Rotate" onClick={() => setTurn((t) => (t + 90) % 360)}>
            <RotateCwIcon />
          </Button>
          <Button variant="outline" size="icon-sm" aria-label="Open in new tab" asChild>
            <a href={doc.src} target="_blank" rel="noopener">
              <ExternalLinkIcon />
            </a>
          </Button>
        </div>
      </div>
      <div className={cn("grid place-items-center overflow-auto rounded-lg bg-muted p-4", doc.shape === "card" ? "h-[360px]" : "h-[560px]")}>
        <img
          src={doc.src}
          alt={doc.alt}
          className="max-h-full max-w-full shadow-sm transition-transform"
          style={{ transform: `scale(${zoom}) rotate(${turn}deg)` }}
        />
      </div>
    </aside>
  )
}

/** Прямоугольник-предупреждение внутри раздела. */
export function Callout({ tone, title, children }: { tone: "warning" | "danger" | "success"; title: string; children: ReactNode }) {
  return (
    <div
      role={tone === "danger" ? "alert" : undefined}
      className={cn(
        "flex gap-3 rounded-lg border p-3 text-sm",
        tone === "warning" && "border-brand-saffron/40 bg-brand-saffron/10",
        tone === "danger" && "border-destructive/30 bg-destructive/5",
        tone === "success" && "border-brand-success/30 bg-brand-success/5",
      )}
    >
      {tone === "success" ? (
        <CheckIcon className="mt-0.5 size-4 shrink-0 text-brand-success" aria-hidden />
      ) : (
        <AlertTriangleIcon className={cn("mt-0.5 size-4 shrink-0", tone === "danger" ? "text-destructive" : "text-brand-saffron")} aria-hidden />
      )}
      <div className="min-w-0 flex-1 space-y-2">
        <div className="font-bold">{title}</div>
        {children}
      </div>
    </div>
  )
}

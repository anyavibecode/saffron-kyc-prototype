// Блоки консоли офицера по вайрфрейму (inbox/kyc-officer-console-handoff.zip, SCREENS.md).
// Вид не доводим (решение человека 2026-12-22): shadcn и тема прототипа, без бордовой панели брендбука.

import { useState, type ReactNode } from "react"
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
import { FUND_PLACEHOLDER, OFFICER, STATUS_LABEL, type QueueStatus, type ViewerDoc } from "./data"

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

/** Каркас консоли: боковая панель слева, контент справа прокручивается. */
export function ConsoleShell({ newCount, onApplications, children }: { newCount: number; onApplications: () => void; children: ReactNode }) {
  return (
    <div className="flex h-full">
      <aside className="flex w-[220px] shrink-0 flex-col border-r bg-muted/40 px-3 py-6">
        <div className="px-3 text-lg font-bold">{FUND_PLACEHOLDER}</div>
        <nav className="mt-6 space-y-1" aria-label="Main">
          <button
            type="button"
            onClick={onApplications}
            aria-current="page"
            className="flex h-10 w-full items-center justify-between rounded-md bg-secondary px-3 text-sm font-bold"
          >
            Applications
            {newCount > 0 && (
              <span className="grid size-5 place-items-center rounded-full bg-brand-vermilion text-xs font-bold text-white" aria-label={`${newCount} new`}>
                {newCount}
              </span>
            )}
          </button>
          {/* Остальные разделы — заглушки: серые, не нажимаются, без счётчиков (SCREENS.md). */}
          {["Clients", "Client requests", "Deals"].map((item) => (
            <button key={item} type="button" disabled className="flex h-10 w-full items-center px-3 text-sm text-muted-foreground/70">
              {item}
            </button>
          ))}
        </nav>
        <div className="mt-auto">
          <Separator className="mb-4" />
          <div className="flex items-center gap-3 px-2">
            <Avatar className="size-9">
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
      <main className="min-w-0 flex-1 overflow-y-auto">{children}</main>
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
  onApprove,
}: {
  name: string
  status: QueueStatus
  meta: string
  onBack: () => void
  onRequest?: () => void
  canApprove: boolean
  onApprove: () => void
}) {
  const approved = status === "approved"
  return (
    <header className="flex items-start justify-between gap-6">
      <div className="space-y-2">
        <BackLink onClick={onBack} />
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold">{name}</h1>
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
          <Hint text="Check all sections first">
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
    <section className="grid grid-cols-[1.3fr_repeat(4,1fr)] divide-x rounded-xl border bg-card" aria-label="Screening">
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
    <section className="space-y-3 rounded-xl border bg-card p-4" aria-labelledby={`section-${n}`}>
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
    <aside className="sticky top-6 space-y-3 rounded-xl border bg-card p-4" aria-label="Documents">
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

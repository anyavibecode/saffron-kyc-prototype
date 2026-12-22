// Общие блоки мобильных экранов KYC, собранные из компонентов shadcn.
// Пригодятся и для флоу Layla и James.

import { useState, type ComponentProps, type ReactNode } from "react"
import {
  CheckIcon,
  ChevronLeftIcon,
  FileIcon,
  FileTextIcon,
  FolderIcon,
  HouseIcon,
  LockIcon,
  PencilIcon,
  UploadIcon,
  UserIcon,
  WalletIcon,
  XIcon,
} from "lucide-react"
import { cn } from "cn"
import { useLater } from "@/hooks/use-later"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { Spinner } from "@/components/ui/spinner"
import { SaffronSplash } from "@/components/splash/SaffronSplash"

/** Каркас экрана: шапка, прокручиваемое тело, нижняя панель с кнопками. */
export function Screen({
  header,
  footer,
  children,
  dark = false,
  className,
}: {
  header?: ReactNode
  footer?: ReactNode
  children: ReactNode
  dark?: boolean
  className?: string
}) {
  return (
    <div className={cn("flex h-full flex-col", dark ? "bg-brand-ink text-white" : "bg-background")}>
      {header}
      <div className={cn("min-h-0 flex-1 overflow-y-auto px-5 pb-6", className)}>{children}</div>
      {footer && (
        <div className={cn("flex flex-col gap-2 px-5 pt-3 pb-8", !dark && "border-t")}>{footer}</div>
      )}
    </div>
  )
}

/** Шапка шага: назад, название, «Step N of 6», ✕, полоса прогресса. */
export function StepTopBar({
  title,
  subtitle,
  progress,
  onBack,
  onClose,
  dark = false,
}: {
  title: string
  subtitle?: string
  progress?: number
  onBack?: () => void
  onClose?: () => void
  dark?: boolean
}) {
  return (
    <div className="shrink-0 px-3 pt-12">
      <div className="grid grid-cols-[40px_1fr_40px] items-center">
        {onBack ? (
          <Button variant="ghost" size="icon" onClick={onBack} aria-label="Back" className={cn(dark && "text-white hover:bg-white/10 hover:text-white")}>
            <ChevronLeftIcon className="size-5" />
          </Button>
        ) : (
          <span />
        )}
        <div className="text-center leading-tight">
          <div className="text-sm font-semibold">{title}</div>
          {subtitle && <div className={cn("text-xs", dark ? "text-white/70" : "text-muted-foreground")}>{subtitle}</div>}
        </div>
        {onClose ? (
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close" className={cn(dark && "text-white hover:bg-white/10 hover:text-white")}>
            <XIcon className="size-5" />
          </Button>
        ) : (
          <span />
        )}
      </div>
      {progress !== undefined && (
        <Progress value={progress} className={cn("mx-2 mt-2 h-1 w-auto", dark && "bg-white/20")} />
      )}
    </div>
  )
}

export function ScreenTitle({ title, lead, className }: { title: ReactNode; lead?: ReactNode; className?: string }) {
  return (
    <div className={cn("mt-5 mb-5 space-y-2", className)}>
      <h1 className="font-serif text-[28px] leading-tight font-bold">{title}</h1>
      {lead && <p className="text-[15px] leading-relaxed text-muted-foreground">{lead}</p>}
    </div>
  )
}

/** Таблица «название — значение» с одной кнопкой Edit. Edit переключает строки в поля ввода. */
export function DetailsCard<K extends string>({
  title,
  badge,
  rows,
  values,
  onChange,
  onEdit,
  editing: editingProp,
}: {
  title: string
  badge?: ReactNode
  rows: { key: K; label: string }[]
  values: Record<K, string>
  /** Правка прямо в таблице. */
  onChange?: (key: K, value: string) => void
  /** Или правка на другом экране. */
  onEdit?: () => void
  /** Режим правки задаёт снаружи (например, кнопка Edit в шапке шторки). Тогда своей кнопки нет. */
  editing?: boolean
}) {
  const [ownEditing, setEditing] = useState(false)
  const controlled = editingProp !== undefined
  const editing = controlled ? editingProp : ownEditing
  const canEdit = !controlled && Boolean(onChange || onEdit)
  return (
    <Card className="gap-0 py-4">
      <CardHeader className="px-4">
        <CardTitle className="text-sm">{title}</CardTitle>
        {(badge || canEdit) && (
          <CardAction>
            {badge ??
              (canEdit && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => (onEdit ? onEdit() : setEditing((e) => !e))}
                >
                  {editing ? <CheckIcon /> : <PencilIcon />}
                  {editing ? "Done" : "Edit"}
                </Button>
              ))}
          </CardAction>
        )}
      </CardHeader>
      <CardContent className="px-4">
        {rows.map((r, i) => (
          <div key={r.key}>
            {/* Линии — только в просмотре: у полей ввода свои рамки. */}
            {i > 0 && !(editing && onChange) && <Separator />}
            {editing && onChange ? (
              <label className="flex flex-col gap-1.5 py-2.5">
                <span className="text-xs text-muted-foreground">{r.label}</span>
                <Input className="h-12" value={values[r.key]} onChange={(e) => onChange(r.key, e.target.value)} />
              </label>
            ) : (
              <KeyValue label={r.label} value={values[r.key]} />
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

export function KeyValue({ label, value }: { label: ReactNode; value: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3 text-sm">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span className="text-right font-medium">{value}</span>
    </div>
  )
}

/** Варианты документов: A ИЛИ B. Пользователь не выбирает тип — система распознаёт сама. */
export function DocOptions({ options }: { options: { title: string; desc: string }[] }) {
  return (
    <div className="rounded-xl bg-muted p-4">
      {options.map((o, i) => (
        <div key={o.title}>
          {i > 0 && (
            <div className="my-3 flex items-center gap-3 text-xs font-semibold text-muted-foreground">
              <Separator className="flex-1" />
              OR
              <Separator className="flex-1" />
            </div>
          )}
          <div className="flex items-start gap-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-background">
              <FileTextIcon className="size-4" />
            </span>
            <div>
              <div className="font-medium">{o.title}</div>
              <div className="text-sm text-muted-foreground">{o.desc}</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

/** Загрузка файла. В прототипе файл не выбирается: короткая имитация чтения документа. */
export function UploadBox({
  onDone,
  caption = "All pages, up to 10 MB",
  className,
}: {
  onDone: () => void
  /** Подпись под «Upload PDF or photo»: у каждого шага своя, по вайрфрейму. */
  caption?: string
  className?: string
}) {
  const [busy, setBusy] = useState(false)
  const later = useLater()
  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => {
        setBusy(true)
        later(onDone, 1200)
      }}
      className={cn(
        "mt-5 flex w-full flex-col items-center gap-2 rounded-xl border border-dashed px-4 py-8 text-center transition-colors outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50",
        className,
      )}
    >
      {busy ? <Spinner className="size-5" /> : <UploadIcon className="size-5" />}
      <span className="font-semibold">{busy ? "Reading your document…" : "Upload PDF or photo"}</span>
      <span className="text-xs text-muted-foreground">{caption}</span>
    </button>
  )
}

/** Миниатюра документа. */
export function DocThumb({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-muted p-1.5">
      <img src={src} alt={alt} className="max-h-full max-w-full rounded-md object-contain" />
    </div>
  )
}

export type TimelineState = "done" | "current" | "todo"

/** Вертикальная шкала этапов: пройдено, сейчас, впереди. */
export function Timeline({
  items,
}: {
  /** children — то, что стоит под этапом (например, список владельцев у James). */
  items: { title: string; desc: string; state: TimelineState; children?: ReactNode }[]
}) {
  return (
    <ol className="space-y-0">
      {items.map((it, i) => (
        <li key={it.title} className="relative flex gap-3.5 pb-4 last:pb-0">
          {/* Отметки 26 px (были 19): бордовые на тёмной карточке мелкими почти не видны. Линия — по центру отметки. */}
          {i < items.length - 1 && <span className="absolute top-[26px] bottom-0 left-[12.5px] w-px bg-border" />}
          <span
            className={cn(
              "relative z-10 flex size-[26px] shrink-0 items-center justify-center rounded-full border-2",
              it.state === "done" && "border-primary bg-primary text-primary-foreground",
              it.state === "current" && "border-primary bg-background",
              it.state === "todo" && "border-border bg-background",
            )}
          >
            {it.state === "done" && <CheckIcon className="size-4" strokeWidth={2.5} />}
            {it.state === "current" && <span className="size-3 rounded-full bg-primary" />}
          </span>
          <div className="min-w-0 flex-1 pt-[3px] leading-snug">
            <div className={cn("text-sm font-semibold", it.state === "todo" && "text-muted-foreground")}>{it.title}</div>
            <div className="text-xs text-muted-foreground">{it.desc}</div>
            {it.children}
          </div>
        </li>
      ))}
    </ol>
  )
}

/**
 * Каркас главных экранов (экраны для просмотра, без ввода данных).
 * Сверху — узор заставки Saffron, он сходит в фон экрана; на нём приветствие и серая карточка.
 * Узор прокручивается вместе с содержимым. Нижнее меню — как было.
 * Экраны флоу (ввод данных, «You're done») остаются на светлом фоне — так главные отличаются от флоу.
 */
export function HomeScreen({ header, children }: { header: ReactNode; children: ReactNode }) {
  return (
    <div className="flex h-full flex-col">
      <div className="relative min-h-0 flex-1 overflow-y-auto">
        <HomeBackdrop />
        <div className="relative">{header}</div>
        <div className="relative px-5 pb-6">{children}</div>
      </div>
      <TabBar />
    </div>
  )
}

/** Узор под шапкой: тёмный до 140 px, к 380 px сходит в фон. Итерация 1 — в светлый фон. */
function HomeBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-[380px] [mask-image:linear-gradient(to_bottom,black_140px,transparent)]"
    >
      <SaffronSplash wordmark={false} className="ss-static" />
    </div>
  )
}

/** Карточка главной поверх узора: одна и та же на всех главных экранах. Тёмная, цвета внутри — инверсия (.surface-wine в brand.css). */
export const HOME_CARD = "surface-wine home-card border-0 bg-card"

/** Приветствие на главной, светлым текстом поверх узора. */
export function HomeHeader({ initials, name, photo }: { initials: string; name: string; photo?: string }) {
  return (
    <div className="flex shrink-0 items-center gap-3 px-5 pt-14 pb-5 text-brand-white">
      <Avatar className="size-12">
        {photo && <AvatarImage src={photo} alt="" />}
        <AvatarFallback>{initials}</AvatarFallback>
      </Avatar>
      <div className="leading-tight">
        <div className="text-sm text-brand-white/75">Good afternoon</div>
        <div className="text-lg font-semibold">{name}</div>
      </div>
    </div>
  )
}

/** Нижнее меню приложения. Работает только Home. */
export function TabBar() {
  const tabs = [
    { label: "Home", icon: HouseIcon, active: true },
    { label: "Investments", icon: WalletIcon, active: false },
    { label: "Documents", icon: FolderIcon, active: false },
    { label: "Profile", icon: UserIcon, active: false },
  ]
  return (
    <nav className="grid shrink-0 grid-cols-4 border-t px-2 pt-2 pb-7">
      {tabs.map((t) => (
        <button
          key={t.label}
          type="button"
          className={cn(
            "flex flex-col items-center gap-1 py-1 text-[11px]",
            t.active ? "font-semibold text-foreground" : "text-muted-foreground",
          )}
        >
          <t.icon className="size-5" />
          {t.label}
        </button>
      ))}
    </nav>
  )
}

export function StatusBadge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "warning" | "success" }) {
  return (
    <Badge
      variant={tone === "neutral" ? "secondary" : "outline"}
      className={cn(
        tone === "warning" && "border-brand-saffron/40 bg-brand-saffron/15 text-brand-ink",
        tone === "success" && "border-brand-success/30 bg-brand-success/10 text-brand-success",
      )}
    >
      {children}
    </Badge>
  )
}

/** Кнопка спуска камеры, как на iPhone: серое кольцо, внутри белый круг. */
export function ShutterButton({ className, ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn(
        "group grid size-[72px] shrink-0 place-items-center rounded-full border-4 border-white/40 p-1 disabled:opacity-60",
        className,
      )}
      {...props}
    >
      <span className="size-full rounded-full bg-white transition-transform group-active:scale-90" />
    </button>
  )
}

/** Карточка с заголовком и необязательным действием справа (шторки проверки). */
export function SimpleCard({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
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

/** Имя файла ссылкой (цвет ссылки, подчёркнуто): в шторках проверки файл открывается для просмотра. */
export function FileLink({ name, desc }: { name: string; desc: string }) {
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

/**
 * Строка файла на шаге загрузки: значок, название, «файл · страницы», справа ✕ или «Needed».
 * state: done — документ узнан (зелёная галочка); file — просто файл (значок файла); needed — документа ещё нет.
 */
export function FileRow({
  title,
  meta,
  state,
  onRemove,
}: {
  title: string
  meta: string
  state: "done" | "file" | "needed"
  onRemove?: () => void
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border px-4 py-3">
      {state === "done" && (
        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-success/10 text-brand-success">
          <CheckIcon className="size-3.5" strokeWidth={2.5} />
        </span>
      )}
      {state === "file" && <FileIcon className="size-5 shrink-0 text-muted-foreground" />}
      {state === "needed" && <UploadIcon className="size-5 shrink-0 text-muted-foreground" />}
      <div className="min-w-0 flex-1 leading-snug">
        <div className="font-medium">{title}</div>
        <div className="text-xs text-muted-foreground">{meta}</div>
      </div>
      {state === "needed" ? (
        <StatusBadge tone="warning">Needed</StatusBadge>
      ) : (
        onRemove && (
          <Button variant="ghost" size="icon-sm" onClick={onRemove} aria-label={`Remove ${title}`}>
            <XIcon />
          </Button>
        )
      )}
    </div>
  )
}

/** Выбор одного варианта карточками: название и пояснение. Выбранная карточка — с рамкой цвета primary. */
export function RadioCards<V extends string>({
  name,
  value,
  onChange,
  options,
}: {
  name: string
  value: V
  onChange: (v: V) => void
  /** desc — пояснение под названием, если есть. */
  options: readonly { value: V; title: string; desc?: string }[]
}) {
  return (
    <RadioGroup value={value} onValueChange={(v) => onChange(v as V)} aria-label={name} className="gap-2">
      {options.map((o) => (
        <label
          key={o.value}
          className={cn(
            "flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3.5 transition-colors",
            value === o.value ? "border-primary ring-1 ring-primary" : "hover:bg-accent",
          )}
        >
          <RadioGroupItem value={o.value} className="mt-0.5" />
          <span className="leading-snug">
            <span className="block font-medium">{o.title}</span>
            {o.desc && <span className="block text-sm text-muted-foreground">{o.desc}</span>}
          </span>
        </label>
      ))}
    </RadioGroup>
  )
}

/** «After verification»: разделы, которые откроются после проверки, — с замком, приглушённо. */
export function LockedSection({ items }: { items: readonly { title: string; desc: string }[] }) {
  return (
    <div>
      <h2 className="mt-6 mb-1 text-xs font-semibold tracking-wider text-muted-foreground uppercase">After verification</h2>
      {items.map((it, i) => (
        <div key={it.title}>
          {i > 0 && <Separator />}
          <div className="flex items-start gap-3 py-3 text-muted-foreground">
            <LockIcon className="mt-0.5 size-4 shrink-0" />
            <div className="leading-snug">
              <div className="font-medium">{it.title}</div>
              <div className="text-xs">{it.desc}</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

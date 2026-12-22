// W1 Application queue: поиск, чипсы статусов, фильтр типа, таблица, постраничная навигация.

import { useMemo, useState, type ComponentProps } from "react"
import { ChevronLeftIcon, ChevronRightIcon, SearchIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Checkbox } from "@/components/ui/checkbox"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Label } from "@/components/ui/label"
import { ARCHIVE_TOTAL, PAGE_SIZE, STATUS_LABEL, isArchive, money, type QueueRow, type QueueStatus } from "./data"
import { fmtDate } from "./format"
import { CONSOLE_CARD, StatusTag, Tag } from "./blocks"
import { useOfficer } from "./nav"

type Chip = "all" | "active" | Exclude<QueueStatus, "approved" | "rejected">

export function Queue() {
  const { rows, open } = useOfficer()
  const [chip, setChip] = useState<Chip>("all")
  const [types, setTypes] = useState({ company: true, individual: true })
  const [query, setQuery] = useState("")

  // Счётчики: активные — по строкам, архив — 1,500 до прототипа плюс одобренные в прототипе.
  const counts = useMemo(() => {
    const active = rows.filter((r) => !isArchive(r.status))
    const by = (s: QueueStatus) => rows.filter((r) => r.status === s).length
    const archivedHere = rows.filter((r) => isArchive(r.status) && r.opens).length
    return {
      all: ARCHIVE_TOTAL + archivedHere + active.length,
      active: active.length,
      new: by("new"),
      in_review: by("in_review"),
      waiting_for_client: by("waiting_for_client"),
    }
  }, [rows])

  const shown = rows.filter((r) => {
    if (chip === "active" && isArchive(r.status)) return false
    if (chip !== "all" && chip !== "active" && r.status !== chip) return false
    if (!types[r.type]) return false
    const q = query.trim().toLowerCase()
    return !q || r.applicant.toLowerCase().includes(q) || r.reference.toLowerCase().includes(q)
  })

  const chips: { id: Chip; label: string }[] = [
    { id: "all", label: "All" },
    { id: "active", label: "Active" },
    { id: "new", label: STATUS_LABEL.new },
    { id: "in_review", label: STATUS_LABEL.in_review },
    { id: "waiting_for_client", label: STATUS_LABEL.waiting_for_client },
  ]
  const total = chip === "all" ? counts.all : counts[chip]
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  return (
    <div className="space-y-5 px-8 py-8">
      <div className="flex items-start justify-between gap-6">
        <div className="space-y-1">
          <h1 className="font-serif text-4xl font-bold">Applications</h1>
          <p className="text-muted-foreground">Active first, oldest first within each status. Review within 2 business days.</p>
        </div>
        <InputGroup className="h-10 w-[300px]">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput placeholder="Name or reference" aria-label="Search by name or reference" value={query} onChange={(e) => setQuery(e.target.value)} />
        </InputGroup>
      </div>

      <div className="flex items-center justify-between gap-6">
        {/* Чипсы ведут к работе: архивных Approved и Rejected нет (SCREENS.md). */}
        <div className="flex gap-2" role="radiogroup" aria-label="Status">
          {chips.map((c) => (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={chip === c.id}
              onClick={() => setChip(c.id)}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-sm font-medium",
                chip === c.id ? "border-primary bg-primary text-primary-foreground [&>span]:text-primary-foreground/75" : "bg-card hover:bg-muted/60",
              )}
            >
              {c.label}
              <span className="font-normal text-muted-foreground">{money(counts[c.id])}</span>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-4 text-sm">
          <span className="text-muted-foreground">Type</span>
          {(["company", "individual"] as const).map((t) => (
            <div key={t} className="flex items-center gap-2">
              <Checkbox id={`type-${t}`} checked={types[t]} onCheckedChange={(v) => setTypes((s) => ({ ...s, [t]: v === true }))} />
              <Label htmlFor={`type-${t}`} className="font-normal">
                {t === "company" ? "Company" : "Individual"}
              </Label>
            </div>
          ))}
        </div>
      </div>

      <div className={cn("overflow-hidden", CONSOLE_CARD)}>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-xs text-muted-foreground">
              <th className="px-4 py-3 font-medium">Applicant</th>
              <th className="px-4 py-3 font-medium">Type</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Flags</th>
              <th className="px-4 py-3 font-medium">Submitted</th>
              <th className="px-4 py-3 font-medium">Next</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <QueueRowView key={r.reference} row={r} onOpen={r.opens ? () => open(r.reference) : undefined} />
            ))}
            {shown.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">
                  No applications match.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        <div className="flex items-center justify-between border-t px-4 py-3 text-sm">
          <span className="text-muted-foreground">
            Showing 1–{shown.length} of {money(total)}
          </span>
          {/* Страницы — для вида: в прототипе одна страница. */}
          <nav className="flex items-center gap-1" aria-label="Pages">
            <PageButton aria-label="Previous page" disabled>
              <ChevronLeftIcon className="size-4" />
            </PageButton>
            <PageButton current>1</PageButton>
            {pages >= 2 && <PageButton>2</PageButton>}
            {pages >= 3 && <PageButton>3</PageButton>}
            {pages > 4 && <span className="px-1 text-muted-foreground">…</span>}
            {pages >= 4 && <PageButton>{pages}</PageButton>}
            <PageButton aria-label="Next page">
              <ChevronRightIcon className="size-4" />
            </PageButton>
          </nav>
        </div>
      </div>
    </div>
  )
}

function PageButton({ current, children, ...props }: { current?: boolean } & ComponentProps<"button">) {
  return (
    <button
      type="button"
      aria-current={current ? "page" : undefined}
      className={cn("grid h-8 min-w-8 place-items-center rounded-md px-2 disabled:opacity-40", current && "bg-secondary font-bold")}
      {...props}
    >
      {children}
    </button>
  )
}

function QueueRowView({ row, onOpen }: { row: QueueRow; onOpen?: () => void }) {
  const archive = isArchive(row.status)
  return (
    <tr
      className={cn("border-b last:border-b-0", archive && "bg-muted/40 text-muted-foreground", onOpen && "cursor-pointer hover:bg-muted/60")}
      onClick={onOpen}
    >
      <td className="px-4 py-3">
        {onOpen ? (
          <button
            type="button"
            className="text-left font-bold hover:underline"
            onClick={(e) => {
              // Клик по строке тоже открывает: не даём сработать дважды.
              e.stopPropagation()
              onOpen()
            }}
          >
            {row.applicant}
          </button>
        ) : (
          <div className="font-bold">{row.applicant}</div>
        )}
        <div className="text-xs text-muted-foreground">{row.reference}</div>
      </td>
      <td className="px-4 py-3">
        {row.type === "company" ? "Company" : "Individual"} · {row.place}
      </td>
      <td className="px-4 py-3">
        <StatusTag status={row.status} />
      </td>
      <td className="px-4 py-3">
        {row.flags.length === 0 ? (
          <span className="text-muted-foreground">—</span>
        ) : (
          <div className="flex flex-wrap gap-1">
            {row.flags.map((f) => (
              <Tag key={f.text} tone={f.tone} icon="alert">
                {f.text}
              </Tag>
            ))}
          </div>
        )}
      </td>
      <td className="px-4 py-3">{fmtDate(row.submitted)}</td>
      <td className={cn("px-4 py-3", row.next.dueToday && "font-bold text-brand-saffron")}>{row.next.text}</td>
    </tr>
  )
}


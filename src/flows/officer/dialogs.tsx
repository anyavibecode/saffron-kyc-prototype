// Окна консоли: заметка о ложном совпадении (обязательная, уходит в журнал) и подтверждение одобрения (W2d).
// Открываются внутри рамки десктопа, затемнение — только экран консоли.

import { useState, type ReactNode } from "react"
import { CheckIcon } from "lucide-react"
import { Dialog as DialogPrimitive } from "radix-ui"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useDesktopScreen } from "@/components/desktop/desktop-frame"
import { fillOnClick } from "@/prototype/autofill"
import { WIRE } from "./data"
import { useOfficer } from "./nav"

function ConsoleDialog({
  open,
  onOpenChange,
  title,
  description,
  focusField = true,
  children,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  title: string
  description: string
  /** false — не ставить фокус в первое поле: иначе образец заметки подставится до нажатия. */
  focusField?: boolean
  children: ReactNode
}) {
  const screen = useDesktopScreen()
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal container={screen}>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50" />
        <DialogPrimitive.Content
          onOpenAutoFocus={focusField ? undefined : (e) => e.preventDefault()}
          className="fixed top-1/2 left-1/2 z-50 w-[560px] -translate-x-1/2 -translate-y-1/2 space-y-4 rounded-xl bg-background p-6 shadow-lg">
          <div className="space-y-1">
            <DialogPrimitive.Title className="text-2xl font-bold">{title}</DialogPrimitive.Title>
            <DialogPrimitive.Description className="text-sm text-muted-foreground">{description}</DialogPrimitive.Description>
          </div>
          {children}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

/** Отметка ложного совпадения просит заметку: она обязательна и уходит в журнал (SCREENS.md, W2c). */
export function FalsePositiveDialog({ onSave }: { onSave: (note: string) => void }) {
  const { falsePositiveOpen, setFalsePositiveOpen } = useOfficer()
  const [note, setNote] = useState("")
  const close = (v: boolean) => {
    setFalsePositiveOpen(v)
    if (!v) setNote("")
  }
  return (
    <ConsoleDialog open={falsePositiveOpen} onOpenChange={close} focusField={false} title="Mark as false positive?" description="Explain why this isn't the person on the list. The note is saved to the audit log.">
      <div className="space-y-2">
        <Label htmlFor="fp-note">
          Note <span className="font-normal text-muted-foreground">· required</span>
        </Label>
        <Textarea
          id="fp-note"
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          {...fillOnClick(note, WIRE.falsePositive.note, setNote)}
        />
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="outline" size="lg" onClick={() => close(false)}>
          Cancel
        </Button>
        <Button
          size="lg"
          disabled={!note.trim()}
          onClick={() => {
            onSave(note.trim())
            close(false)
          }}
        >
          Mark as false positive
        </Button>
      </div>
    </ConsoleDialog>
  )
}

/** W2d: подтверждение одобрения. После него заявка — Approved, уходит в архив, офицер — в очереди. */
export function ApproveDialog({
  reference,
  title,
  meta,
  lines,
  consequence,
}: {
  reference: string
  title: string
  meta: string
  lines: ReactNode[]
  consequence: string
}) {
  const { approveOpen, setApproveOpen, approve, inQueue } = useOfficer()
  // Стрелка служебной панели на W2d открывает окно и у неотправленной заявки: показать можно, одобрить — нет.
  const submitted = inQueue(reference)
  const [note, setNote] = useState("")
  return (
    <ConsoleDialog open={approveOpen} onOpenChange={setApproveOpen} title={title} description={meta}>
      <ul className="space-y-2 rounded-lg bg-muted/60 p-4 text-sm">
        {lines.map((l, i) => (
          <li key={i} className="flex items-center gap-2">
            <CheckIcon className="size-4 shrink-0 text-brand-success" aria-hidden />
            <span>{l}</span>
          </li>
        ))}
      </ul>
      <div className="space-y-2">
        <Label htmlFor="approve-note">
          Note for the file <span className="font-normal text-muted-foreground">· optional, only officers see it</span>
        </Label>
        <Textarea id="approve-note" rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
      </div>
      <p className="text-sm text-muted-foreground">{consequence}</p>
      {!submitted && <p className="text-sm text-brand-error">Not submitted yet. Submit it in the investor's flow first.</p>}
      <div className="flex justify-end gap-2">
        <Button variant="outline" size="lg" onClick={() => setApproveOpen(false)}>
          Cancel
        </Button>
        <Button size="lg" onClick={() => approve(reference)} disabled={!submitted}>
          Approve
        </Button>
      </div>
    </ConsoleDialog>
  )
}

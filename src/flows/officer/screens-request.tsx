// W3 Request a document: форма слева, справа — что Layla увидит в приложении.
// Отправка переводит заявку в Waiting for client и возвращает офицера в очередь.

import { useState } from "react"
import { AlertTriangleIcon, CheckIcon, InfoIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { LAYLA_REF, PERSONS, REPLY_DAYS, TODAY, usd } from "./data"
import { addBusinessDays, fmtDate, fmtDay } from "./format"
import { CONSOLE_CARD } from "./blocks"
import { useOfficer } from "./nav"

const SECTIONS = ["Identity", "Address", "Investor status", "Source of funds", "Other"] as const
const DOCUMENTS = ["Bank statement", "Salary certificate", "Proof of address", "Investment statement", "Other document"] as const
const PERIODS = ["Last 3 months", "Last 6 months", "Last 12 months", "Any recent"] as const
const MAX = 500

/** Сообщение клиенту из типа документа и срока. Для выписки — текст вайрфрейма. */
function messageFor(doc: string, period: string, amount: number) {
  const covers = period === "Any recent" ? "It should be recent" : `It should cover the ${period.toLowerCase()}`
  if (doc === "Bank statement")
    return `Please upload a statement for the bank account you'll send the ${usd(amount)} from. ${covers} and show your name, the account number and the balance.`
  return `Please upload your ${doc.toLowerCase()}. ${covers}.`
}

export function RequestDocument() {
  const nav = useOfficer()
  const L = PERSONS.layla
  const first = L.full_name.split(" ")[0]!
  const amount = L.source_of_funds.amount
  const [section, setSection] = useState<(typeof SECTIONS)[number]>("Source of funds")
  const [doc, setDoc] = useState<string>("Bank statement")
  const [period, setPeriod] = useState<string>("Last 3 months")
  // Пока офицер не правил текст, он следует за документом и сроком.
  const [edited, setEdited] = useState<string | null>(null)
  const message = edited ?? messageFor(doc, period, amount)
  const [note, setNote] = useState(`Salary certificate and investment statement support the income, but not the ${usd(amount)} savings.`)
  const replyBy = addBusinessDays(TODAY, REPLY_DAYS)
  const docLine = period === "Any recent" ? doc : `${doc}, ${period.toLowerCase()}`

  const send = () => {
    nav.updateCase(LAYLA_REF, { opened: true, request: { document: doc, period, message, replyBy, sentAt: TODAY } })
    nav.go("Main")
  }

  return (
    <div className="space-y-5 px-8 py-6">
      <div className="space-y-2">
        <nav aria-label="Breadcrumb" className="text-sm">
          <button type="button" className="font-medium hover:underline" onClick={() => nav.go("Main")}>
            Applications
          </button>
          <span className="px-2 text-muted-foreground">/</span>
          <button type="button" className="font-medium hover:underline" onClick={() => nav.go("Review")}>
            {L.full_name}
          </button>
          <span className="px-2 text-muted-foreground">/</span>
          <span className="text-muted-foreground" aria-current="page">
            Request document
          </span>
        </nav>
        <h1 className="font-serif text-4xl font-bold">Request a document</h1>
        <p className="text-muted-foreground">
          From {L.full_name} · {LAYLA_REF}. She answers in the app.
        </p>
      </div>

      <div className="grid grid-cols-[720px_320px] items-start gap-8">
        <div className={cn("space-y-5 p-6", CONSOLE_CARD)}>
          <div className="space-y-2">
            <div className="text-sm font-bold" id="req-section">
              Section
            </div>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-labelledby="req-section">
              {SECTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  role="radio"
                  aria-checked={section === s}
                  onClick={() => setSection(s)}
                  className={cn("inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-sm font-medium", section === s && "border-foreground bg-secondary")}
                >
                  {section === s && <CheckIcon className="size-4" aria-hidden />}
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="req-doc">Document</Label>
              <NativeSelect id="req-doc" className="h-11 w-full" value={doc} onChange={(e) => setDoc(e.target.value)}>
                {DOCUMENTS.map((d) => (
                  <NativeSelectOption key={d} value={d}>
                    {d}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>
            <div className="space-y-2">
              <Label htmlFor="req-period">Period</Label>
              <NativeSelect id="req-period" className="h-11 w-full" value={period} onChange={(e) => setPeriod(e.target.value)}>
                {PERIODS.map((p) => (
                  <NativeSelectOption key={p} value={p}>
                    {p}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="req-message">
              Message to {first} <span className="font-normal text-muted-foreground">· she sees this in the app</span>
            </Label>
            <Textarea id="req-message" rows={4} maxLength={MAX} value={message} onChange={(e) => setEdited(e.target.value)} />
            <p className="text-xs text-muted-foreground">
              Plain words, no internal terms. {message.length} of {MAX} characters.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="req-reply">Reply by</Label>
              <Input id="req-reply" className="h-11" value={fmtDate(replyBy)} readOnly />
              <p className="text-xs text-muted-foreground">{REPLY_DAYS} business days. We remind her 2 days before.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="req-files">Accepted files</Label>
              <Input id="req-files" className="h-11 bg-muted" value="PDF, JPG, PNG · up to 20 MB" readOnly />
            </div>
          </div>

          {/* Несколько документов в одном запросе — в этом круге только ссылка (SCREENS.md). */}
          <button type="button" className="text-sm font-medium underline underline-offset-2" title="Not designed yet">
            + Add another document
          </button>

          <Separator />

          <div className="space-y-2">
            <Label htmlFor="req-note">
              Internal note <span className="font-normal text-muted-foreground">· only officers see this</span>
            </Label>
            <Textarea id="req-note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
          </div>

          <div className="flex gap-2 rounded-lg bg-muted/60 p-3 text-sm">
            <InfoIcon className="mt-0.5 size-4 shrink-0" aria-hidden />
            <p>
              The application moves to <b>Waiting for client</b> and the review timer pauses. When {first} uploads the file, it comes back to your queue as{" "}
              <b>In review</b>.
            </p>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" size="lg" onClick={() => nav.go("Review")}>
              Cancel
            </Button>
            <Button size="lg" onClick={send} disabled={!message.trim()}>
              Send request
            </Button>
          </div>
        </div>

        {/* Что увидит Layla: главный экран приложения с карточкой запроса. Этого экрана нет в мобильных вайрфреймах — образец здесь. */}
        <div className="space-y-3">
          <div className="text-sm font-medium text-muted-foreground">What {first} sees in the app</div>
          <div className="h-[600px] overflow-hidden rounded-[40px] border-[8px] border-foreground bg-background">
            <div className="flex items-center justify-between px-5 pt-3 text-xs font-bold">
              <span>9:41</span>
              <span className="h-5 w-16 rounded-full bg-foreground" aria-hidden />
              <span>100%</span>
            </div>
            <div className="space-y-3 p-4">
              <div className="text-xl font-bold">Hi, {first}</div>
              <div className="space-y-2 rounded-xl border border-brand-saffron/40 bg-brand-saffron/10 p-4 text-sm">
                <div className="flex items-center gap-1.5 text-xs font-medium">
                  <AlertTriangleIcon className="size-3.5" aria-hidden />
                  Action needed · reply by {fmtDay(replyBy)}
                </div>
                <div className="text-base font-bold">We need one more document</div>
                <div className="font-bold">{docLine}</div>
                <p className="text-[13px] leading-snug">{message}</p>
                <Button className="w-full" size="lg" tabIndex={-1}>
                  Upload document
                </Button>
              </div>
              <div className="space-y-1 rounded-xl border p-4 text-sm">
                <div className="text-xs text-muted-foreground">Application</div>
                <div className="text-base font-bold">Waiting for you</div>
                <div className="text-xs text-muted-foreground">Reference {LAYLA_REF}</div>
              </div>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            {first} also gets a push notification and an email: “We need one more document for your application.” No reason or internal note is shown.
          </p>
        </div>
      </div>
    </div>
  )
}

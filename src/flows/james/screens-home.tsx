// После отправки: RepSubmitted, RepHomeWaiting, RepHomeReview, RepHomeActive.

import { CheckIcon, CircleCheckIcon, InfoIcon } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { HOME_CARD, HomeScreen, LockedSection, Screen, ScreenTitle, StatusBadge, Timeline } from "@/components/mobile/blocks"
import { ActivityRow, AllocationBar, AmountSummary, Holdings, SectionTitle, Sparkline } from "@/components/mobile/finance"
import { formatClock, formatDay } from "@/prototype/company"
import { JAMES } from "./data"
import { useJames } from "./nav"
import { jamesHeader } from "./screens-start"

const submittedAt = (d: Date | null) => `Today, ${formatClock(d ?? new Date())}`

/** «After verification» на главных после отправки — тексты этих экранов вайрфрейма. */
const LOCKED_AFTER = [
  { title: "Investments", desc: "Subscribe to the fund and track your holdings" },
  { title: "Documents", desc: "Statements, reports and agreements" },
  { title: "Requests", desc: "Messages and document requests from the fund" },
]

// ---------- R9 RepSubmitted ----------
export function RepSubmitted() {
  const { go, data, approved, company } = useJames()
  const emilyAt = company.emilyVerifiedAt
  return (
    <Screen
      footer={
        <Button size="xl" variant="outline" className="w-full" onClick={() => go(approved ? "RepHomeActive" : company.allOwnersVerified ? "RepHomeReview" : "RepHomeWaiting")}>
          Back to home
        </Button>
      }
    >
      <div className="mt-16 flex size-16 items-center justify-center rounded-full bg-brand-success/10 text-brand-success">
        <CheckIcon className="size-7" />
      </div>
      <ScreenTitle
        title="Application submitted"
        lead={`Reference ${JAMES.reference} for ${JAMES.company}. Compliance review starts once every beneficial owner has verified. We'll notify you at every step.`}
      />
      <Timeline
        items={[
          { title: "Submitted by you", desc: submittedAt(data.submittedAt), state: "done" },
          // Emily уже прошла — этап владельцев закончен, идёт проверка компании.
          emilyAt
            ? { title: "Beneficial owners verify", desc: `Emily Ross and Michael Chen · ${formatDay(emilyAt)}`, state: "done" }
            : { title: "Beneficial owners verify", desc: `In progress · ${company.ownersVerified} of 2 verified`, state: "current" },
          emilyAt
            ? { title: "Compliance review", desc: "In progress · usually 2–3 business days", state: "current" }
            : { title: "Compliance review", desc: "Starts when every owner has finished. Usually 2–3 business days.", state: "todo" },
          { title: "Approved", desc: "The company can invest in the fund", state: "todo" },
        ]}
      />
    </Screen>
  )
}

// ---------- R10 RepHomeWaiting ----------
export function RepHomeWaiting() {
  const { data, company } = useJames()
  const emilyDone = company.emilyVerifiedAt !== null
  return (
    <HomeScreen header={jamesHeader}>
      <Card className={HOME_CARD}>
        <CardContent className="space-y-4">
          <StatusBadge tone="warning">Waiting for owners</StatusBadge>
          <h2 className="font-serif text-2xl leading-tight font-bold">Waiting for beneficial owners</h2>
          <p className="text-[15px] text-muted-foreground">
            Compliance review starts once every beneficial owner has verified. You don't need to do anything else.
          </p>
          <Timeline
            items={[
              { title: "Submitted by you", desc: submittedAt(data.submittedAt), state: "done" },
              {
                title: "Beneficial owners verify",
                desc: `In progress · ${company.ownersVerified} of 2 verified`,
                state: "current",
                children: (
                  // Владельцы — прямо под этапом, без аватаров и долей.
                  <div className="mt-2">
                    <div className="flex items-center justify-between gap-3 py-2">
                      <div>
                        <div className="text-sm font-semibold">Emily Ross</div>
                        <div className="text-xs text-muted-foreground">
                          {emilyDone ? "Verified" : `Invite sent ${formatDay(data.invitedAt ?? new Date())}`}
                        </div>
                      </div>
                      {/* Напоминание в прототипе ничего не отправляет. */}
                      {!emilyDone && (
                        <Button variant="outline" size="sm">
                          Remind
                        </Button>
                      )}
                    </div>
                    <Separator />
                    <div className="py-2">
                      <div className="text-sm font-semibold">Michael Chen</div>
                      <div className="text-xs text-muted-foreground">Verified</div>
                    </div>
                  </div>
                ),
              },
              { title: "Compliance review", desc: "Usually 2–3 business days", state: "todo" },
              { title: "Approved", desc: "The company can invest in the fund", state: "todo" },
            ]}
          />
          <p className="text-xs text-muted-foreground">Reference {JAMES.reference}</p>
        </CardContent>
      </Card>
      <LockedSection items={LOCKED_AFTER} />
    </HomeScreen>
  )
}

// ---------- R11 RepHomeReview ----------
export function RepHomeReview() {
  const { data, company } = useJames()
  const at = data.submittedAt ?? new Date()
  const ownersAt = company.emilyVerifiedAt ?? new Date()
  return (
    <HomeScreen header={jamesHeader}>
      <Card className={HOME_CARD}>
        <CardContent className="space-y-4">
          <StatusBadge>In review</StatusBadge>
          <h2 className="font-serif text-2xl leading-tight font-bold">We're checking the company's application</h2>
          <p className="text-[15px] text-muted-foreground">
            All beneficial owners have verified. Our compliance team is reviewing the documents. This usually takes 2–3
            business days.
          </p>
          <Timeline
            items={[
              { title: "Submitted by you", desc: `${formatDay(at)}, ${formatClock(at)}`, state: "done" },
              { title: "Beneficial owners verify", desc: `Emily Ross and Michael Chen · ${formatDay(ownersAt)}`, state: "done" },
              { title: "Compliance review", desc: "In progress · usually 2–3 business days", state: "current" },
              { title: "Approved", desc: "The company can invest in the fund", state: "todo" },
            ]}
          />
          <Alert>
            <InfoIcon />
            <AlertDescription>If we need one more document, we'll send a notification and it will show up here.</AlertDescription>
          </Alert>
          <p className="text-xs text-muted-foreground">Reference {JAMES.reference}</p>
        </CardContent>
      </Card>
      <LockedSection items={LOCKED_AFTER} />
    </HomeScreen>
  )
}

// ---------- R12 RepHomeActive: компания одобрена ----------
const HOLDINGS = [
  { name: "Global Growth Fund", meta: "Class I · 9,636.6 units", value: "USD 1,264,800", change: "+7.2%" },
  { name: "Income Fund", meta: "Class I · 7,898.6 units", value: "USD 842,200", change: "+2.9%" },
]
const ALLOCATION = [
  { label: "Global equities", pct: 45 },
  { label: "Bonds & sukuk", pct: 30 },
  { label: "Private markets", pct: 15 },
  { label: "Cash", pct: 10 },
]
// Условная кривая стоимости для мини-графика.
const SPARK = [20, 22, 26, 24, 31, 34, 33, 40, 43, 46, 50]

export function RepHomeActive() {
  return (
    <HomeScreen header={jamesHeader}>
      {/* Строка лежит на тёмном узоре: светлый текст, зелёный там не читается. */}
      <div className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-brand-white">
        <CircleCheckIcon className="size-4 text-brand-success-bright" strokeWidth={2.5} /> {JAMES.company} · verified
      </div>
      <Card className={HOME_CARD}>
        <CardContent className="space-y-4">
          <AmountSummary
            label="Company investment"
            currency="USD"
            amount="2,107,000"
            change="+USD 107,000 (+5.4%)"
            changeNote="since you invested"
          />
          <Sparkline data={SPARK} />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Invested USD 2,000,000</span>
            <span>As of 30 Jun 2027</span>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <Button size="xl">Invest more</Button>
            <Button size="xl" variant="outline">
              Withdraw
            </Button>
          </div>
        </CardContent>
      </Card>

      <SectionTitle>Your holdings</SectionTitle>
      <Holdings items={HOLDINGS} />

      <SectionTitle>What your money is in</SectionTitle>
      <AllocationBar items={ALLOCATION} />

      <SectionTitle action="See all">Recent activity</SectionTitle>
      <ActivityRow title="Subscription" meta="12 Jan 2027 · Settled" amount="USD 2,000,000" />
    </HomeScreen>
  )
}

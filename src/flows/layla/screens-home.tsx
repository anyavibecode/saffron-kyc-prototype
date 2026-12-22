// После отправки: Submitted, HomeReview, HomeActive (после одобрения офицером).

import { CheckIcon, CircleCheckIcon, InfoIcon } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { HOME_CARD, HomeScreen, LockedSection, Screen, ScreenTitle, StatusBadge, Timeline } from "@/components/mobile/blocks"
import { ActivityRow, AllocationBar, AmountSummary, Holdings, SectionTitle, Sparkline } from "@/components/mobile/finance"
import { LAYLA, formatTime } from "./data"
import { useLayla } from "./nav"
import { LOCKED_AFTER, laylaHeader } from "./screens-start"

const submittedAt = (d: Date | null) => `Today, ${formatTime(d ?? new Date())}`

// ---------- 16 Submitted ----------
export function Submitted() {
  const { go, data, approved } = useLayla()
  return (
    <Screen
      footer={
        <Button size="xl" variant="outline" className="w-full" onClick={() => go(approved ? "HomeActive" : "HomeReview")}>
          Back to home
        </Button>
      }
    >
      <div className="mt-16 flex size-16 items-center justify-center rounded-full bg-brand-success/10 text-brand-success">
        <CheckIcon className="size-7" />
      </div>
      <ScreenTitle
        title="Application submitted"
        lead={`Reference ${LAYLA.reference}. Our compliance team is now reviewing it. We'll notify you at every step.`}
      />
      <Timeline
        items={[
          { title: "Submitted", desc: submittedAt(data.submittedAt), state: "done" },
          { title: "Compliance review", desc: "In progress · usually 1–2 business days", state: "current" },
          { title: "Possible follow-up", desc: "We may ask for one more document. You'll answer here in the app.", state: "todo" },
          { title: "Approved", desc: "You can invest in the fund", state: "todo" },
        ]}
      />
    </Screen>
  )
}

// ---------- 17 HomeReview ----------
export function HomeReview() {
  const { data } = useLayla()
  return (
    <HomeScreen header={laylaHeader}>
      <Card className={HOME_CARD}>
        <CardContent className="space-y-4">
          <StatusBadge>In review</StatusBadge>
          <h2 className="font-serif text-2xl leading-tight font-bold">We're checking your application</h2>
          <p className="text-[15px] text-muted-foreground">
            Our compliance team is reviewing your documents. This usually takes 1–2 business days. You don't need to do
            anything now.
          </p>
          <Timeline
            items={[
              { title: "Submitted", desc: submittedAt(data.submittedAt), state: "done" },
              { title: "Compliance review", desc: "In progress · usually 1–2 business days", state: "current" },
              { title: "Approved", desc: "You can invest in the fund", state: "todo" },
            ]}
          />
          <Alert>
            <InfoIcon />
            <AlertDescription>If we need one more document, we'll send a notification and it will show up here.</AlertDescription>
          </Alert>
          <p className="text-xs text-muted-foreground">Reference {LAYLA.reference}</p>
        </CardContent>
      </Card>
      <LockedSection items={LOCKED_AFTER} />
    </HomeScreen>
  )
}

// ---------- 18 HomeActive: одобрена ----------
const HOLDINGS = [
  { name: "Global Growth Fund", meta: "Class A · 1,204.6 units", value: "USD 158,100", change: "+7.2%" },
  { name: "Income Fund", meta: "Class A · 987.3 units", value: "USD 105,300", change: "+2.9%" },
]
// Структура вложений: цвета — общая палитра диаграмм (CHART_PALETTE в components/mobile/finance.tsx), по порядку.
const ALLOCATION = [
  { label: "Global equities", pct: 45 },
  { label: "Bonds & sukuk", pct: 30 },
  { label: "Private markets", pct: 15 },
  { label: "Cash", pct: 10 },
]
// Условная кривая стоимости для мини-графика.
const SPARK = [20, 22, 26, 24, 31, 34, 33, 40, 43, 46, 50]

export function HomeActive() {
  return (
    <HomeScreen header={laylaHeader}>
      {/* Строка лежит на тёмном узоре: светлый текст, зелёный там не читается. */}
      <div className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-brand-white">
        <CircleCheckIcon className="size-4 text-brand-success-bright" strokeWidth={2.5} /> Verified investor
      </div>
      <Card className={HOME_CARD}>
        <CardContent className="space-y-4">
          <AmountSummary
            label="Your investment"
            currency="USD"
            amount="263,400"
            change="+USD 13,400 (+5.4%)"
            changeNote="since you invested"
          />
          <Sparkline data={SPARK} />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Invested USD 250,000</span>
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
      <ActivityRow title="Subscription" meta="12 Jan 2027 · Settled" amount="USD 250,000" />
    </HomeScreen>
  )
}

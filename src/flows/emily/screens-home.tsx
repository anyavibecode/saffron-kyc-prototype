// После отправки: BenSubmitted, BenHomeDone, BenHomeActive.

import { CheckIcon, CircleCheckIcon, InfoIcon } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { HOME_CARD, HomeHeader, HomeScreen, Screen, ScreenTitle, StatusBadge, Timeline } from "@/components/mobile/blocks"
import { ActivityRow, AllocationBar, AmountSummary, Holdings, SectionTitle, Sparkline } from "@/components/mobile/finance"
import { EMILY, formatTime } from "./data"
import { useEmily } from "./nav"

const verifiedAt = (d: Date | null) => `Today, ${formatTime(d ?? new Date())}`

// ---------- B14 BenSubmitted ----------
export function BenSubmitted() {
  const { go, data, approved } = useEmily()
  return (
    <Screen
      footer={
        <Button size="xl" variant="outline" className="w-full" onClick={() => go(approved ? "BenHomeActive" : "BenHomeDone")}>
          Back to home
        </Button>
      }
    >
      <div className="mt-16 flex size-16 items-center justify-center rounded-full bg-brand-success/10 text-brand-success">
        <CheckIcon className="size-7" />
      </div>
      <ScreenTitle
        title="You're done"
        lead={`Thanks, ${EMILY.firstName}. We've let ${EMILY.representative} know you've finished.`}
      />
      <Timeline
        items={[
          { title: "You've verified", desc: verifiedAt(data.submittedAt), state: "done" },
          { title: "Compliance review", desc: "In progress · usually 2–3 business days", state: "current" },
          { title: "Possible follow-up", desc: "We may ask for one more document. You'll answer here in the app.", state: "todo" },
          { title: "Approved", desc: `${EMILY.company} can invest in the fund`, state: "todo" },
        ]}
      />
    </Screen>
  )
}

// ---------- B15 BenHomeDone ----------
export function BenHomeDone() {
  const { data } = useEmily()
  return (
    <HomeScreen header={<HomeHeader initials={EMILY.initials} name={EMILY.fullName} photo={EMILY.avatar} />}>
        <Card className={HOME_CARD}>
          <CardContent className="space-y-4">
            <StatusBadge>In review</StatusBadge>
            <h2 className="font-serif text-2xl font-bold">Your part is done</h2>
            <p className="text-[15px] text-muted-foreground">
              Every beneficial owner has verified, so the compliance team is now reviewing {EMILY.company}'s
              application. You don't need to do anything now.
            </p>
            <Timeline
              items={[
                { title: "You've verified", desc: verifiedAt(data.submittedAt), state: "done" },
                { title: "Compliance review", desc: "All owners have verified · usually 2–3 business days", state: "current" },
                { title: "Approved", desc: `${EMILY.company} can invest in the fund`, state: "todo" },
              ]}
            />
            <Alert>
              <InfoIcon />
              <AlertDescription>If we need one more document, we'll send a notification and it will show up here.</AlertDescription>
            </Alert>
            <p className="text-xs text-muted-foreground">Company reference {EMILY.reference}</p>
          </CardContent>
        </Card>
    </HomeScreen>
  )
}

// ---------- B16 BenHomeActive: компания одобрена ----------
const HOLDINGS = [
  { name: "Global Growth Fund", meta: "Class I · 9,636.6 units", value: "USD 1,264,800", change: "+7.2%" },
  { name: "Income Fund", meta: "Class I · 7,898.6 units", value: "USD 842,200", change: "+2.9%" },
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

export function BenHomeActive() {
  return (
    <HomeScreen header={<HomeHeader initials={EMILY.initials} name={EMILY.fullName} photo={EMILY.avatar} />}>
        {/* Строка лежит на тёмном узоре: светлый текст, зелёный там не читается. */}
        <div className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-brand-white">
          <CircleCheckIcon className="size-4 text-brand-success-bright" strokeWidth={2.5} /> {EMILY.company} · verified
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

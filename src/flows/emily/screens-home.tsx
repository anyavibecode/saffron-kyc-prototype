// После отправки: BenSubmitted, BenHomeDone, BenHomeActive.

import { CheckIcon, CircleCheckIcon, InfoIcon } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { HomeHeader, Screen, ScreenTitle, StatusBadge, TabBar, Timeline } from "@/components/mobile/blocks"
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
    <div className="flex h-full flex-col">
      <HomeHeader initials={EMILY.initials} name={EMILY.fullName} photo={EMILY.avatar} />
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6">
        <Card className="bg-muted/60">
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
      </div>
      <TabBar />
    </div>
  )
}

// ---------- B16 BenHomeActive: компания одобрена ----------
const HOLDINGS = [
  { name: "Global Growth Fund", meta: "Class I · 9,636.6 units", value: "USD 1,264,800", change: "+7.2%" },
  { name: "Income Fund", meta: "Class I · 7,898.6 units", value: "USD 842,200", change: "+2.9%" },
]
const ALLOCATION = [
  { label: "Global equities", pct: 45, cls: "bg-foreground" },
  { label: "Bonds & sukuk", pct: 30, cls: "bg-foreground/60" },
  { label: "Private markets", pct: 15, cls: "bg-foreground/35" },
  { label: "Cash", pct: 10, cls: "bg-foreground/15" },
]
// Условная кривая стоимости для мини-графика.
const SPARK = [20, 22, 26, 24, 31, 34, 33, 40, 43, 46, 50]

function Sparkline() {
  const w = 300, h = 56
  const max = Math.max(...SPARK), min = Math.min(...SPARK)
  const pts = SPARK.map((v, i) => [(i / (SPARK.length - 1)) * w, h - ((v - min) / (max - min)) * (h - 6) - 3] as const)
  const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ")
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-14 w-full" preserveAspectRatio="none" aria-hidden="true">
      <polygon points={`0,${h} ${line} ${w},${h}`} className="fill-foreground/10" />
      <polyline points={line} fill="none" className="stroke-foreground" strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

function SectionTitle({ children, action }: { children: string; action?: string }) {
  return (
    <div className="mt-6 mb-2 flex items-center justify-between">
      <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">{children}</h2>
      {action && (
        <Button variant="link" className="h-auto p-0 text-sm">
          {action}
        </Button>
      )}
    </div>
  )
}

export function BenHomeActive() {
  return (
    <div className="flex h-full flex-col">
      <HomeHeader initials={EMILY.initials} name={EMILY.fullName} photo={EMILY.avatar} />
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6">
        <div className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-brand-success">
          <CircleCheckIcon className="size-4" /> {EMILY.company} · verified
        </div>
        <Card className="bg-muted/60">
          <CardContent className="space-y-3">
            <div className="text-sm text-muted-foreground">Company investment</div>
            <div className="font-serif text-3xl font-bold">USD 2,107,000</div>
            <div className="text-sm">
              <span className="font-semibold text-brand-success">+USD 107,000 (+5.4%)</span>{" "}
              <span className="text-muted-foreground">since you invested</span>
            </div>
            <Sparkline />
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
        {HOLDINGS.map((h, i) => (
          <div key={h.name}>
            {i > 0 && <Separator />}
            <div className="flex items-start justify-between py-3">
              <div>
                <div className="font-semibold">{h.name}</div>
                <div className="text-xs text-muted-foreground">{h.meta}</div>
              </div>
              <div className="text-right">
                <div className="font-semibold">{h.value}</div>
                <div className="text-xs text-brand-success">{h.change}</div>
              </div>
            </div>
          </div>
        ))}

        <SectionTitle>What your money is in</SectionTitle>
        <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-full">
          {ALLOCATION.map((a) => (
            <span key={a.label} className={a.cls} style={{ width: `${a.pct}%` }} />
          ))}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
          {ALLOCATION.map((a) => (
            <span key={a.label} className="flex items-center gap-1.5">
              <span className={`size-2.5 rounded-sm ${a.cls}`} />
              {a.label} {a.pct}%
            </span>
          ))}
        </div>

        <SectionTitle action="See all">Recent activity</SectionTitle>
        <div className="flex items-start justify-between py-2">
          <div>
            <div className="font-semibold">Subscription</div>
            <div className="text-xs text-muted-foreground">12 Jan 2027 · Settled</div>
          </div>
          <div className="font-semibold">USD 2,000,000</div>
        </div>
      </div>
      <TabBar />
    </div>
  )
}

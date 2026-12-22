// После отправки: BenSubmitted, BenHomeDone, BenHomeActive.

import { useId } from "react"
import { CheckIcon, CircleCheckIcon, InfoIcon } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { HOME_CARD, HomeHeader, HomeScreen, Screen, ScreenTitle, StatusBadge, Timeline } from "@/components/mobile/blocks"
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
// Цвета структуры — по порядку сегментов, проверены скриптом палитры (dataviz, светлый фон #F7F7F7):
// светлота и насыщенность в норме; соседние различимы при дальтонизме (ΔE ≥ 20) и обычном зрении (≥ 30).
// Бордовый #8A2F3B (брендбук), шафран, синий — холодный цвет для различимости, красно-оранжевый.
// Шафран на светлом 2.2:1 — поэтому у каждого сегмента подпись с процентом в легенде.
// Зелёный не берём: он занят под статус «успех».
const ALLOCATION = [
  { label: "Global equities", pct: 45, color: "#8A2F3B" },
  { label: "Bonds & sukuk", pct: 30, color: "#F39200" },
  { label: "Private markets", pct: 15, color: "#3F78B0" },
  { label: "Cash", pct: 10, color: "#E94E1B" },
]
// Условная кривая стоимости для мини-графика.
const SPARK = [20, 22, 26, 24, 31, 34, 33, 40, 43, 46, 50]

function Sparkline() {
  const w = 300, h = 56
  const max = Math.max(...SPARK), min = Math.min(...SPARK)
  const pts = SPARK.map((v, i) => [(i / (SPARK.length - 1)) * w, h - ((v - min) / (max - min)) * (h - 6) - 3] as const)
  const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ")
  // Только буквы и цифры: двоеточия и «» из useId ломают ссылку url(#…) в некоторых браузерах.
  const fillId = "spark" + useId().replace(/[^a-zA-Z0-9]/g, "")
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-14 w-full text-foreground" preserveAspectRatio="none" aria-hidden="true">
      {/* Заливка — градиент сверху вниз, 14 % → 0: внизу не обрывается. Линия 60 %. */}
      <defs>
        <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.14" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,${h} ${line} ${w},${h}`} fill={`url(#${fillId})`} />
      <polyline points={line} fill="none" className="stroke-foreground/60" strokeWidth="2" vectorEffect="non-scaling-stroke" />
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
    <HomeScreen header={<HomeHeader initials={EMILY.initials} name={EMILY.fullName} photo={EMILY.avatar} />}>
        {/* Строка лежит на тёмном узоре: светлый текст, зелёный там не читается. */}
        <div className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-brand-white">
          <CircleCheckIcon className="size-4 text-brand-success-bright" strokeWidth={2.5} /> {EMILY.company} · verified
        </div>
        <Card className={HOME_CARD}>
          <CardContent className="space-y-4">
            {/* Подпись, сумма и прибыль — одна группа: близко друг к другу, отдельно от графика. */}
            <div>
              <div className="text-sm text-muted-foreground">Company investment</div>
              <div className="mt-1.5 font-serif text-4xl leading-none font-bold">
                {/* Валюта мельче суммы и обычным начертанием: читается вторым. */}
                <span className="mr-1.5 text-xl font-normal">USD</span>2,107,000
              </div>
              <div className="mt-2 text-sm">
                <span className="font-semibold text-brand-success">+USD 107,000 (+5.4%)</span>{" "}
                <span className="text-muted-foreground">since you invested</span>
              </div>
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
            <span key={a.label} style={{ width: `${a.pct}%`, backgroundColor: a.color }} />
          ))}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
          {ALLOCATION.map((a) => (
            <span key={a.label} className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm" style={{ backgroundColor: a.color }} />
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
    </HomeScreen>
  )
}

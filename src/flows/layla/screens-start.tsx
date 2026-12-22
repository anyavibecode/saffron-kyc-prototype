// Loader, Main (один экран Welcome), UAEPass, Home, Checklist, ExitModal.

import { useCallback } from "react"
import { ClockIcon, InfoIcon, LockIcon } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { HOME_CARD, HomeHeader, HomeScreen, LockedSection, Screen, StatusBadge, StepTopBar } from "@/components/mobile/blocks"
import { ExitSheet, NeedList, SignInPanel, StepList, StepsProgress, WelcomeShell, minutesLeft } from "@/components/mobile/kyc"
import { LAYLA, STEPS, TOTAL_STEPS } from "./data"
import { useLayla } from "./nav"

export const laylaHeader = <HomeHeader initials={LAYLA.initials} name={LAYLA.shortName} photo={LAYLA.avatar} />

/** «After verification» на главных — тексты вайрфрейма. */
export const LOCKED_AFTER = [
  { title: "Investments", desc: "Subscribe to the fund and track your holdings" },
  { title: "Documents", desc: "Statements, reports and agreements" },
  { title: "Requests", desc: "Messages and document requests from the fund" },
]

// ---------- 00 Loader → 01 Main ----------
export function Welcome({ stage }: { stage: "splash" | "form" }) {
  const { go } = useLayla()
  const toMain = useCallback(() => go("Main"), [go])
  return (
    <WelcomeShell
      stage={stage}
      onSplashDone={toMain}
      // «Send code» у Layla никуда не ведёт: экрана кода в этом вайрфрейме нет, её путь — UAE PASS.
      panel={<SignInPanel defaultEmail={LAYLA.email} onSendCode={() => {}} onUaePass={() => go("UAEPass")} />}
    />
  )
}

// ---------- 01a UAEPass: запрос входа в приложении UAE PASS ----------
// Нейтрально, без бренда UAE PASS: тёмная шапка, две серые карточки, Decline / Confirm.
export function UAEPass() {
  const { go } = useLayla()
  return (
    <div className="flex h-full flex-col bg-background">
      <div className="shrink-0 bg-brand-ink px-6 pt-14 pb-7 text-brand-white">
        <div className="text-xs font-semibold tracking-wider text-brand-white/70 uppercase">UAE PASS APP</div>
        <LockIcon className="mt-4 size-6" />
        <h1 className="mt-3 text-[28px] leading-tight font-semibold">Login Request</h1>
      </div>
      <div className="flex-1 space-y-3 px-4 pt-4">
        <Card className="bg-muted/60 py-5 shadow-none">
          <CardContent className="px-5">
            <div className="text-sm text-muted-foreground">Login Request From</div>
            <div className="mt-1 text-xl font-semibold">Saffron Capital app</div>
          </CardContent>
        </Card>
        <Card className="bg-muted/60 py-5 shadow-none">
          <CardContent className="flex items-center gap-4 px-5">
            <ClockIcon className="size-5 text-muted-foreground" />
            <div>
              <div className="text-sm text-muted-foreground">Date &amp; Time</div>
              <div className="font-medium">21 Dec 26, 15:37</div>
            </div>
          </CardContent>
        </Card>
      </div>
      <div className="px-5 pt-3 pb-8">
        <p className="mb-3 text-center text-sm">Decline if you didn't initiate this login attempt</p>
        <div className="grid grid-cols-2 gap-3">
          <Button size="xl" variant="outline" onClick={() => go("Main")}>
            Decline
          </Button>
          <Button size="xl" onClick={() => go("Home")}>
            Confirm
          </Button>
        </div>
      </div>
    </div>
  )
}

// ---------- 01b Home ----------
export function Home() {
  const { go, data } = useLayla()
  return (
    <HomeScreen header={laylaHeader}>
      <Card className={HOME_CARD}>
        <CardContent className="space-y-4">
          <StatusBadge tone="warning">Action needed</StatusBadge>
          <h2 className="font-serif text-2xl leading-tight font-bold">Verify your identity to invest</h2>
          <p className="text-[15px] text-muted-foreground">Your progress is saved, so you can stop and come back anytime.</p>
          <NeedList
            items={["Emirates ID", "Passport", "Tenancy contract or utility bill", "Proof of income or assets"]}
            done={["Emirates ID"]}
          />
          <StepsProgress done={data.done.length} total={TOTAL_STEPS} minutes={minutesLeft(STEPS, data.done)} suffix=" left" />
          <Button size="xl" className="w-full" onClick={() => go("Checklist")}>
            Continue verification
          </Button>
        </CardContent>
      </Card>
      <LockedSection items={LOCKED_AFTER} />
    </HomeScreen>
  )
}

// ---------- 02 Checklist ----------
export function Checklist() {
  const { go, data } = useLayla()
  const nextStep = STEPS.find((s) => !data.done.includes(s.n)) ?? STEPS[8]
  return (
    <Screen
      header={<StepTopBar title="Verification" onBack={() => go("Home")} />}
      footer={
        <Button size="xl" className="w-full" onClick={() => go(nextStep.screen)}>
          Continue: {nextStep.title}
        </Button>
      }
    >
      {/* Подсказка — пока следующий шаг паспорт: потом «Next, scan your passport» уже неправда. */}
      {nextStep.n === 2 && (
        <Alert className="mt-4 bg-muted/60">
          <InfoIcon />
          <AlertDescription>Your Emirates ID details came from UAE PASS. Next, scan your passport.</AlertDescription>
        </Alert>
      )}
      <div className="mt-5">
        <StepsProgress done={data.done.length} total={TOTAL_STEPS} minutes={minutesLeft(STEPS, data.done)} suffix=" left" />
      </div>
      <StepList
        steps={STEPS}
        done={data.done}
        next={nextStep.n}
        // Шаг 1 открывать незачем: данные пришли из UAE PASS.
        onOpen={(screen) => screen !== "Checklist" && go(screen)}
        doneLabel={(n) => (n === 1 ? "From UAE PASS" : undefined)}
      />
    </Screen>
  )
}

// ---------- ExitModal ----------
export function Exit() {
  const { exitOpen, setExitOpen, go } = useLayla()
  return <ExitSheet open={exitOpen} onOpenChange={setExitOpen} onLeave={() => go("Home")} />
}

/** Шапка шага: «Step N of 9 · Section», прогресс — середина шага. */
export function useStepBar(title: string, step: number, section?: string, dark = false) {
  const { back, go } = useLayla()
  return (
    <StepTopBar
      title={title}
      subtitle={`Step ${step} of ${TOTAL_STEPS}${section ? ` · ${section}` : ""}`}
      progress={((step - 0.5) / TOTAL_STEPS) * 100}
      onBack={back}
      onClose={() => go("ExitModal")}
      dark={dark}
    />
  )
}

// Loader, Main, CodeRep (один экран Welcome), RepHome, RepChecklist, RepExit.

import { useCallback } from "react"
import { InfoIcon } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { HOME_CARD, HomeHeader, HomeScreen, LockedSection, Screen, StatusBadge, StepTopBar } from "@/components/mobile/blocks"
import { CodePanel, ExitSheet, NeedList, SignInPanel, StepList, StepsProgress, WelcomeShell, minutesLeft } from "@/components/mobile/kyc"
import { JAMES, STEPS, TOTAL_STEPS } from "./data"
import { useJames } from "./nav"

export const jamesHeader = <HomeHeader initials={JAMES.initials} name={JAMES.fullName} photo={JAMES.avatar} />

// ---------- 00 Loader → 01 Main → R1 CodeRep ----------
export function Welcome({ stage }: { stage: "splash" | "form" | "code" }) {
  const { go, back } = useJames()
  const toMain = useCallback(() => go("Main"), [go])
  return (
    <WelcomeShell
      stage={stage}
      onSplashDone={toMain}
      panel={
        stage === "code" ? (
          <CodePanel email={JAMES.email} onBack={back} onDifferentEmail={toMain} onContinue={() => go("RepHome")} />
        ) : (
          // UAE PASS у James никуда не ведёт: в вайрфрейме Main ведёт только на код.
          <SignInPanel defaultEmail={JAMES.email} onSendCode={() => go("CodeRep")} />
        )
      }
    />
  )
}

// ---------- R2 RepHome ----------
export function RepHome() {
  const { go, data } = useJames()
  const doneCount = data.done.length
  return (
    <HomeScreen header={jamesHeader}>
      <Card className={HOME_CARD}>
        <CardContent className="space-y-4">
          <StatusBadge tone="warning">Action needed</StatusBadge>
          <h2 className="font-serif text-2xl leading-tight font-bold">Verify {JAMES.company} to invest</h2>
          <p className="text-[15px] text-muted-foreground">
            Your progress is saved. Owners with 25% or more verify on their own phones.
          </p>
          <NeedList
            items={[
              "Articles of association",
              "Shareholder register and board resolution",
              "EIN letter from the IRS",
              "Emails of beneficial owners",
              "Financial statements and your ID",
            ]}
          />
          <StepsProgress done={doneCount} total={TOTAL_STEPS} minutes={minutesLeft(STEPS, data.done)} suffix=" left" />
          <Button size="xl" className="w-full" onClick={() => go("RepChecklist")}>
            {doneCount ? "Continue verification" : "Start verification"}
          </Button>
        </CardContent>
      </Card>
      <LockedSection
        items={[
          { title: "Investments", desc: "Subscribe for the company and track holdings" },
          { title: "Documents", desc: "Statements, reports and agreements" },
          { title: "Requests", desc: "Messages and document requests from the fund" },
        ]}
      />
    </HomeScreen>
  )
}

// ---------- R3 RepChecklist ----------
export function RepChecklist() {
  const { go, data } = useJames()
  const nextStep = STEPS.find((s) => !data.done.includes(s.n)) ?? STEPS[4]
  return (
    <Screen
      header={<StepTopBar title="Company verification" onBack={() => go("RepHome")} />}
      footer={
        <Button size="xl" className="w-full" onClick={() => go(nextStep.screen)}>
          Continue: {nextStep.title}
        </Button>
      }
    >
      <Alert className="mt-4 bg-muted/60">
        <InfoIcon />
        <AlertDescription>
          Start with the company documents: we read them and fill in most of the next steps. Beneficial owners get their
          invites at step 3.
        </AlertDescription>
      </Alert>
      <div className="mt-5">
        <StepsProgress done={data.done.length} total={TOTAL_STEPS} minutes={minutesLeft(STEPS, data.done)} suffix=" left" />
      </div>
      <StepList steps={STEPS} done={data.done} next={nextStep.n} onOpen={go} />
    </Screen>
  )
}

// ---------- RepExit ----------
export function RepExit() {
  const { exitOpen, setExitOpen, go } = useJames()
  return <ExitSheet open={exitOpen} onOpenChange={setExitOpen} onLeave={() => go("RepHome")} />
}

/** Шапка шага: «Step N of 5 · Section», прогресс — середина шага. */
export function useStepBar(title: string, step: number, section?: string) {
  const { back, go } = useJames()
  return (
    <StepTopBar
      title={title}
      subtitle={`Step ${step} of ${TOTAL_STEPS}${section ? ` · ${section}` : ""}`}
      progress={((step - 0.5) / TOTAL_STEPS) * 100}
      onBack={back}
      onClose={() => go("RepExit")}
    />
  )
}

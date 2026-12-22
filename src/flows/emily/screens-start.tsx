// Loader и Main (общий экран Welcome), Code, BenHome, BenChecklist, BenExit.
// Вход, код, список шагов и выход — общие куски из components/mobile/kyc.tsx.

import { useCallback } from "react"
import { InfoIcon } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { HOME_CARD, HomeHeader, HomeScreen, Screen, StatusBadge, StepTopBar } from "@/components/mobile/blocks"
import { CodePanel, ExitSheet, NeedList, SignInPanel, StepList, StepsProgress, WelcomeShell, minutesLeft } from "@/components/mobile/kyc"
import { EMILY, STEPS, TOTAL_STEPS } from "./data"
import { useEmily } from "./nav"

// ---------- 00 Loader → 01 Main → B1 Code: заставка, вход и код — один экран ----------
export function Welcome({ stage }: { stage: "splash" | "form" | "code" }) {
  const { go, back } = useEmily()
  const toMain = useCallback(() => go("Main"), [go])
  return (
    <WelcomeShell
      stage={stage}
      onSplashDone={toMain}
      panel={
        stage === "code" ? (
          <CodePanel email={EMILY.email} onBack={back} onDifferentEmail={toMain} onContinue={() => go("BenHome")} />
        ) : (
          <SignInPanel defaultEmail={EMILY.email} onSendCode={() => go("Code")} />
        )
      }
    />
  )
}

// ---------- B2 BenHome: приглашение от представителя ----------
export function BenHome() {
  const { go, data } = useEmily()
  const doneCount = data.done.length
  return (
    <HomeScreen header={<HomeHeader initials={EMILY.initials} name={EMILY.fullName} photo={EMILY.avatar} />}>
        <Card className={HOME_CARD}>
          <CardContent className="space-y-4">
            <StatusBadge tone="warning">Action needed</StatusBadge>
            <h2 className="font-serif text-2xl leading-tight font-bold">Verify yourself for {EMILY.company}</h2>
            <p className="text-[15px] text-muted-foreground">
              {EMILY.representative} listed you as a beneficial owner. The company can invest once every owner has
              verified.
            </p>
            <NeedList items={["Passport or US driver's license", "Utility bill or bank statement", "Social Security number"]} />
            <StepsProgress done={doneCount} total={TOTAL_STEPS} minutes={minutesLeft(STEPS, data.done)} />
            <Button size="xl" className="w-full" onClick={() => go("BenChecklist")}>
              {doneCount ? "Continue verification" : "Start verification"}
            </Button>
          </CardContent>
        </Card>
    </HomeScreen>
  )
}

// ---------- B3 BenChecklist: 6 шагов ----------
export function BenChecklist() {
  const { go, data } = useEmily()
  const nextStep = STEPS.find((s) => !data.done.includes(s.n)) ?? STEPS[5]
  return (
    <Screen
      header={<StepTopBar title="Verification" onBack={() => go("BenHome")} />}
      footer={
        <Button size="xl" className="w-full" onClick={() => go(nextStep.screen)}>
          Continue: {nextStep.title}
        </Button>
      }
    >
      <Alert className="mt-4 bg-muted/60">
        <InfoIcon />
        <AlertDescription>
          You're verifying as a beneficial owner of {EMILY.company}. Only you and the fund's compliance team see your
          details.
        </AlertDescription>
      </Alert>
      <div className="mt-5">
        <StepsProgress done={data.done.length} total={TOTAL_STEPS} minutes={minutesLeft(STEPS, data.done)} suffix=" left" />
      </div>
      <StepList steps={STEPS} done={data.done} next={nextStep.n} onOpen={go} />
    </Screen>
  )
}

// ---------- BenExit: шторка «Leave verification?» поверх шага ----------
export function BenExit({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { go } = useEmily()
  return <ExitSheet open={open} onOpenChange={onOpenChange} onLeave={() => go("BenHome")} />
}

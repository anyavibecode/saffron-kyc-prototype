// Loader и Main (общий экран Welcome), Code, BenHome, BenChecklist, BenExit.

import { useEffect, useRef, useState } from "react"
import { CheckIcon, ChevronLeftIcon, InfoIcon, LockIcon } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { SaffronSplash } from "@/components/splash/SaffronSplash"
import { PhoneSheet } from "@/components/phone/phone-sheet"
import { HOME_CARD, HomeHeader, HomeScreen, Screen, ScreenTitle, StatusBadge, StepTopBar } from "@/components/mobile/blocks"
import { EMILY, STEPS, TOTAL_STEPS } from "./data"
import { useEmily } from "./nav"
import { SAMPLES, fillOnClick } from "@/prototype/autofill"

/** Сколько минут осталось по незаконченным шагам. */
const minutesLeft = (done: number[]) => STEPS.filter((s) => !done.includes(s.n)).reduce((sum, s) => sum + s.min, 0)

// ---------- 00 Loader → 01 Main: заставка и вход — один экран ----------
// Заставка играет и замирает с логотипом внизу. Затем снизу выезжает белая панель входа
// и толкает застывший узор с логотипом вверх: сверху остаётся «чёлка» с логотипом.
// Панель не смахивается — это анимация, а не шторка.
// Loader и Main рисуют один и тот же Welcome, поэтому заставка при переходе не перезапускается.

const SPLASH_MS = 7200
/** Высота панели входа. На столько же уезжает вверх заставка: логотип с y≈628–712 встаёт в середину «чёлки». */
const PANEL_H = 520

// Экран кода (Code) — та же панель: узор с логотипом стоит, в панели меняется содержимое.
export function Welcome({ stage }: { stage: "splash" | "form" | "code" }) {
  const { go } = useEmily()
  const open = stage !== "splash"
  // Пришли сразу на вход (назад с экрана кода, прыжок из панели) — без анимации, заставка сразу в конце.
  const [instant, setInstant] = useState(open)
  const [replay, setReplay] = useState(0)
  const prevStage = useRef(stage)

  useEffect(() => {
    // Вернулись со входа на заставку прыжком из панели — проиграть заново.
    if (prevStage.current !== "splash" && stage === "splash") {
      setInstant(false)
      setReplay((n) => n + 1)
    }
    prevStage.current = stage
  }, [stage])

  useEffect(() => {
    if (stage !== "splash") return
    const t = window.setTimeout(() => go("Main"), SPLASH_MS)
    return () => window.clearTimeout(t)
  }, [stage, go, replay])

  const motion = instant ? "transition-none" : "transition-transform duration-[900ms] ease-[cubic-bezier(.22,.8,.24,1)]"

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#130A0C]">
      <div className={`absolute inset-0 ${motion}`} style={{ transform: open ? `translateY(-${PANEL_H}px)` : "none" }}>
        <SaffronSplash replayKey={replay} className={instant ? "ss-static" : undefined} />
      </div>

      {!open && (
        <button type="button" className="absolute inset-0 cursor-pointer" onClick={() => go("Main")} aria-label="Skip splash" />
      )}

      <div
        className={`absolute inset-x-0 bottom-0 rounded-t-[28px] bg-background ${motion}`}
        style={{ height: PANEL_H, transform: open ? "none" : "translateY(100%)" }}
        inert={!open}
      >
        {stage === "code" ? <CodeForm /> : <SignInForm />}
      </div>
    </div>
  )
}

function SignInForm() {
  const { go } = useEmily()
  const [email, setEmail] = useState(EMILY.email)
  const valid = /.+@.+\..+/.test(email)
  return (
    <div className="flex h-full flex-col px-5 pt-10 pb-8">
      <ScreenTitle
        className="mt-0 mb-6"
        title="Welcome to Saffron Capital"
        lead="Your investments, documents and requests to the fund, in one app."
      />
      <Field>
        <FieldLabel htmlFor="email">Email</FieldLabel>
        <Input
          id="email"
          type="email"
          placeholder="name@example.com"
          className="h-12"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          {...fillOnClick(email, EMILY.email, setEmail)}
        />
        <FieldDescription>We'll send you a 6-digit code. No password needed.</FieldDescription>
      </Field>
      <div className="mt-auto flex flex-col gap-2">
        <Button size="xl" className="w-full" disabled={!valid} onClick={() => go("Code")}>
          Send code
        </Button>
        <p className="text-center text-xs text-muted-foreground">UAE resident? Sign in faster</p>
        <Button size="xl" variant="outline" className="w-full">
          <Badge variant="secondary" className="px-1.5 text-[10px]">UP</Badge>
          Sign in with UAE PASS
        </Button>
        <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <LockIcon className="size-3" /> Your data is encrypted
        </p>
      </div>
    </div>
  )
}

// ---------- B1 Code: код из письма, в панели входа ----------
function CodeForm() {
  const { go, back } = useEmily()
  const [digits, setDigits] = useState(["", "", "", "", "", ""])
  const [seconds, setSeconds] = useState(42)
  const refs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    if (seconds <= 0) return
    const t = window.setTimeout(() => setSeconds((s) => s - 1), 1000)
    return () => window.clearTimeout(t)
  }, [seconds])

  const setDigit = (i: number, v: string) => {
    const clean = v.replace(/\D/g, "")
    if (clean.length > 1) {
      // Вставка всего кода разом.
      const next = clean.slice(0, 6).split("")
      setDigits((d) => d.map((_, k) => next[k] ?? ""))
      refs.current[Math.min(next.length, 5)]?.focus()
      return
    }
    setDigits((d) => d.map((x, k) => (k === i ? clean : x)))
    if (clean && i < 5) refs.current[i + 1]?.focus()
  }

  const complete = digits.every((d) => d !== "")
  return (
    <div className="flex h-full flex-col px-5 pt-3 pb-8">
      <Button variant="ghost" size="icon" onClick={back} aria-label="Back" className="-ml-2.5 shrink-0">
        <ChevronLeftIcon className="size-5" />
      </Button>
      <ScreenTitle className="mt-1 mb-6" title="Check your email" lead={<>We sent a 6-digit code to {EMILY.email}</>} />
      <div className="grid grid-cols-6 gap-2">
        {digits.map((d, i) => (
          <Input
            key={i}
            ref={(el) => {
              refs.current[i] = el
            }}
            value={d}
            inputMode="numeric"
            aria-label={`Digit ${i + 1}`}
            // Прототип: клик по пустому коду подставляет его целиком.
            onFocus={() => {
              if (digits.every((x) => x === "")) setDigits(SAMPLES.code.split(""))
            }}
            className="h-14 text-center text-xl"
            onChange={(e) => setDigit(i, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && !digits[i] && i > 0) refs.current[i - 1]?.focus()
            }}
          />
        ))}
      </div>
      <p className="mt-4 text-sm text-muted-foreground">
        Didn't get it?{" "}
        {seconds > 0 ? (
          <span className="underline">Resend in 0:{String(seconds).padStart(2, "0")}</span>
        ) : (
          <Button variant="link" className="h-auto p-0" onClick={() => setSeconds(42)}>
            Resend code
          </Button>
        )}
      </p>
      <Button variant="link" className="mt-2 h-auto self-start p-0" onClick={() => go("Main")}>
        Use a different email
      </Button>
      <Button size="xl" className="mt-auto w-full" disabled={!complete} onClick={() => go("BenHome")}>
        Continue
      </Button>
    </div>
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
            <div className="space-y-2">
              <div className="text-sm font-semibold">What you'll need</div>
              {/* Тире, а не кружки: кружки выглядят как пункты, которые надо отметить. */}
              <ul className="space-y-2">
                {["Passport or US driver's license", "Utility bill or bank statement", "Social Security number"].map((t) => (
                  <li key={t} className="flex gap-2.5 text-[15px]">
                    <span aria-hidden="true" className="text-muted-foreground">—</span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>
                  {doneCount} of {TOTAL_STEPS} steps done
                </span>
                <span>About {minutesLeft(data.done)} min</span>
              </div>
              <Progress value={(doneCount / TOTAL_STEPS) * 100} />
            </div>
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
      <div className="mt-5 space-y-2">
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>
            {data.done.length} of {TOTAL_STEPS} steps done
          </span>
          <span>About {minutesLeft(data.done)} min left</span>
        </div>
        <Progress value={(data.done.length / TOTAL_STEPS) * 100} />
      </div>
      <ul className="mt-4">
        {STEPS.map((s, i) => {
          const done = data.done.includes(s.n)
          const isNext = s.n === nextStep.n && !done
          return (
            <li key={s.n}>
              {i > 0 && <Separator />}
              <button
                type="button"
                onClick={() => go(s.screen)}
                className="flex w-full items-center gap-3 py-3.5 text-left"
              >
                <span className="flex size-7 items-center justify-center rounded-full bg-muted text-xs font-semibold">
                  {done ? <CheckIcon className="size-3.5" /> : s.n}
                </span>
                <span className={isNext ? "flex-1 font-semibold" : "flex-1"}>{s.title}</span>
                {done ? (
                  <Badge variant="outline">Done</Badge>
                ) : isNext ? (
                  <Badge className="bg-brand-vermilion text-brand-white">Up next</Badge>
                ) : (
                  <Badge variant="secondary">{s.min} min</Badge>
                )}
              </button>
            </li>
          )
        })}
      </ul>
    </Screen>
  )
}

// ---------- BenExit: шторка «Leave verification?» поверх шага ----------
export function BenExit({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { go } = useEmily()
  return (
    <PhoneSheet open={open} onOpenChange={onOpenChange} title="Leave verification?">
      <div className="space-y-2 px-5 pt-3">
        <h2 className="font-serif text-xl font-bold">Leave verification?</h2>
        <p className="text-[15px] text-muted-foreground">
          Your progress is saved. You can continue any time from Home, right where you left off.
        </p>
      </div>
      <div className="flex flex-col gap-2 px-5 pt-5 pb-8">
        <Button size="xl" className="w-full" onClick={() => go("BenHome")}>
          Leave
        </Button>
        <Button size="xl" variant="outline" className="w-full" onClick={() => onOpenChange(false)}>
          Keep going
        </Button>
      </div>
    </PhoneSheet>
  )
}

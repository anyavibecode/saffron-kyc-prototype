// Общие куски экранов проверки (KYC) для всех ролей: вход и код, выход, список шагов,
// строки проверки, заявления, подпись, шторки проверки.
// Разметка перенесена из флоу Emily без изменений; данные роли приходят через параметры.

import { useEffect, useRef, useState, type ReactNode } from "react"
import { CheckIcon, ChevronLeftIcon, ChevronRightIcon, EraserIcon, LockIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { SaffronSplash } from "@/components/splash/SaffronSplash"
import { PhoneSheet } from "@/components/phone/phone-sheet"
import { ScreenTitle } from "@/components/mobile/blocks"
import { SAMPLES, fillOnClick } from "@/prototype/autofill"

// ---------- 00 Loader → 01 Main: заставка и вход — один экран ----------
// Заставка играет и замирает с логотипом внизу. Затем снизу выезжает белая панель входа
// и толкает застывший узор с логотипом вверх: сверху остаётся «чёлка» с логотипом.
// Панель не смахивается — это анимация, а не шторка.
// Loader и Main рисуют один и тот же WelcomeShell, поэтому заставка при переходе не перезапускается.

const SPLASH_MS = 7200
/** Высота панели входа. На столько же уезжает вверх заставка: логотип с y≈628–712 встаёт в середину «чёлки». */
const PANEL_H = 520

/** Заставка и панель входа. stage: splash — заставка, form и code — панель поднята, в ней panel. */
export function WelcomeShell({
  stage,
  onSplashDone,
  panel,
}: {
  stage: "splash" | "form" | "code"
  /** Заставка доиграла или её пропустили нажатием. */
  onSplashDone: () => void
  panel: ReactNode
}) {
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
    const t = window.setTimeout(onSplashDone, SPLASH_MS)
    return () => window.clearTimeout(t)
  }, [stage, onSplashDone, replay])

  const motion = instant ? "transition-none" : "transition-transform duration-[900ms] ease-[cubic-bezier(.22,.8,.24,1)]"

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#130A0C]">
      <div className={`absolute inset-0 ${motion}`} style={{ transform: open ? `translateY(-${PANEL_H}px)` : "none" }}>
        <SaffronSplash replayKey={replay} className={instant ? "ss-static" : undefined} />
      </div>

      {!open && (
        <button type="button" className="absolute inset-0 cursor-pointer" onClick={onSplashDone} aria-label="Skip splash" />
      )}

      <div
        className={`absolute inset-x-0 bottom-0 rounded-t-[28px] bg-background ${motion}`}
        style={{ height: PANEL_H, transform: open ? "none" : "translateY(100%)" }}
        inert={!open}
      >
        {panel}
      </div>
    </div>
  )
}

/** Панель входа: почта и «Send code»; ниже — вход через UAE PASS. */
export function SignInPanel({
  defaultEmail,
  onSendCode,
  onUaePass,
}: {
  defaultEmail: string
  onSendCode: () => void
  /** Нет — кнопка UAE PASS ничего не делает (по вайрфрейму этой роли). */
  onUaePass?: () => void
}) {
  const [email, setEmail] = useState(defaultEmail)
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
          {...fillOnClick(email, defaultEmail, setEmail)}
        />
        <FieldDescription>We'll send you a 6-digit code. No password needed.</FieldDescription>
      </Field>
      <div className="mt-auto flex flex-col gap-2">
        <Button size="xl" className="w-full" disabled={!valid} onClick={onSendCode}>
          Send code
        </Button>
        <p className="text-center text-xs text-muted-foreground">UAE resident? Sign in faster</p>
        <Button size="xl" variant="outline" className="w-full" onClick={onUaePass}>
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

/** Код из письма, в панели входа. */
export function CodePanel({
  email,
  onBack,
  onDifferentEmail,
  onContinue,
}: {
  email: string
  onBack: () => void
  onDifferentEmail: () => void
  onContinue: () => void
}) {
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
      <Button variant="ghost" size="icon" onClick={onBack} aria-label="Back" className="-ml-2.5 shrink-0">
        <ChevronLeftIcon className="size-5" />
      </Button>
      <ScreenTitle className="mt-1 mb-6" title="Check your email" lead={<>We sent a 6-digit code to {email}</>} />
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
      <Button variant="link" className="mt-2 h-auto self-start p-0" onClick={onDifferentEmail}>
        Use a different email
      </Button>
      <Button size="xl" className="mt-auto w-full" disabled={!complete} onClick={onContinue}>
        Continue
      </Button>
    </div>
  )
}

// ---------- Главная и список шагов ----------

/**
 * «What you'll need»: тире, а не кружки — кружки выглядят как пункты, которые надо отметить.
 * done — то, что уже есть (у Layla — Emirates ID из UAE PASS): галочка вместо тире.
 */
export function NeedList({ items, done = [] }: { items: readonly string[]; done?: readonly string[] }) {
  return (
    <div className="space-y-2">
      <div className="text-sm font-semibold">What you'll need</div>
      <ul className="space-y-2">
        {items.map((t) => (
          <li key={t} className="flex gap-2.5 text-[15px]">
            {done.includes(t) ? (
              <CheckIcon aria-label="Done" className="mt-0.5 size-4 shrink-0 text-brand-success-bright" strokeWidth={2.5} />
            ) : (
              <span aria-hidden="true" className="text-muted-foreground">—</span>
            )}
            {t}
          </li>
        ))}
      </ul>
    </div>
  )
}

/** «N of M steps done · About X min» и полоса прогресса. */
export function StepsProgress({ done, total, minutes, suffix = "" }: { done: number; total: number; minutes: number; suffix?: string }) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm text-muted-foreground">
        <span>
          {done} of {total} steps done
        </span>
        <span>
          About {minutes} min{suffix}
        </span>
      </div>
      <Progress value={(done / total) * 100} />
    </div>
  )
}

export type KycStep<S extends string> = { readonly n: number; readonly title: string; readonly min: number; readonly screen: S }

/** Список шагов: номер или галочка, название, «Done» / «Up next» / минуты. */
export function StepList<S extends string>({
  steps,
  done,
  next,
  onOpen,
  doneLabel,
}: {
  steps: readonly KycStep<S>[]
  done: readonly number[]
  next: number
  onOpen: (screen: S) => void
  /** Своя подпись вместо «Done» (у Layla шаг 1 — «From UAE PASS»). */
  doneLabel?: (n: number) => string | undefined
}) {
  return (
    <ul className="mt-4">
      {steps.map((s, i) => {
        const isDone = done.includes(s.n)
        const isNext = s.n === next && !isDone
        return (
          <li key={s.n}>
            {i > 0 && <Separator />}
            <button type="button" onClick={() => onOpen(s.screen)} className="flex w-full items-center gap-3 py-3.5 text-left">
              <span className="flex size-7 items-center justify-center rounded-full bg-muted text-xs font-semibold">
                {isDone ? <CheckIcon className="size-3.5" /> : s.n}
              </span>
              <span className={isNext ? "flex-1 font-semibold" : "flex-1"}>{s.title}</span>
              {isDone ? (
                <Badge variant="outline">{doneLabel?.(s.n) ?? "Done"}</Badge>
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
  )
}

/** Сколько минут осталось по незаконченным шагам. */
export const minutesLeft = (steps: readonly { n: number; min: number }[], done: readonly number[]) =>
  steps.filter((s) => !done.includes(s.n)).reduce((sum, s) => sum + s.min, 0)

/** Шторка «Leave verification?» поверх шага. */
export function ExitSheet({ open, onOpenChange, onLeave }: { open: boolean; onOpenChange: (o: boolean) => void; onLeave: () => void }) {
  return (
    <PhoneSheet open={open} onOpenChange={onOpenChange} title="Leave verification?">
      <div className="space-y-2 px-5 pt-3">
        <h2 className="font-serif text-xl font-bold">Leave verification?</h2>
        <p className="text-[15px] text-muted-foreground">
          Your progress is saved. You can continue any time from Home, right where you left off.
        </p>
      </div>
      <div className="flex flex-col gap-2 px-5 pt-5 pb-8">
        <Button size="xl" className="w-full" onClick={onLeave}>
          Leave
        </Button>
        <Button size="xl" variant="outline" className="w-full" onClick={() => onOpenChange(false)}>
          Keep going
        </Button>
      </div>
    </PhoneSheet>
  )
}

// ---------- Проверка и подпись ----------

/** Строки «Review and sign»: название, одна строка сводки, шеврон. Нажатие открывает шторку. */
export function ReviewRows<I extends string>({
  rows,
  onOpen,
}: {
  rows: readonly { id: I; title: string; value: string }[]
  onOpen: (id: I) => void
}) {
  return (
    <Card className="py-2">
      <CardContent className="px-4">
        {rows.map((r, i) => (
          <div key={r.id}>
            {i > 0 && <Separator />}
            <button type="button" onClick={() => onOpen(r.id)} className="flex w-full items-center gap-3 py-3.5 text-left">
              <span className="flex-1">
                <span className="block font-semibold">{r.title}</span>
                <span className="block text-sm text-muted-foreground">{r.value}</span>
              </span>
              <ChevronRightIcon className="size-4 text-muted-foreground" />
            </button>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

/** Заявления с чекбоксами. */
export function Declarations({
  items,
  values,
  onChange,
}: {
  items: readonly string[]
  values: readonly boolean[]
  onChange: (i: number, checked: boolean) => void
}) {
  return (
    <>
      <h2 className="mt-6 mb-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Declarations</h2>
      <div className="space-y-4">
        {items.map((text, i) => (
          <div key={text} className="flex items-start gap-3">
            <Checkbox id={`decl-${i}`} className="mt-0.5" checked={values[i]} onCheckedChange={(c) => onChange(i, c === true)} />
            <Label htmlFor={`decl-${i}`} className="leading-snug font-normal">
              {text}
            </Label>
          </div>
        ))}
      </div>
    </>
  )
}

// ---------- Подпись пальцем ----------
// Картинка подписи хранится в данных флоу: при возврате на экран холст рисует её заново.
export function SignaturePad({
  signature,
  onChange,
  signer,
  caption,
  date,
}: {
  signature: string | null
  onChange: (s: string | null) => void
  /** Имя, которое прототип ставит «от руки» по первому клику. */
  signer: string
  /** Подпись слева под линией. */
  caption: string
  /** Дата справа под линией. */
  date: string
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)

  // Подготовка холста и восстановление сохранённой подписи — один раз при появлении.
  useEffect(() => {
    const c = canvas.current
    if (!c) return
    const ratio = window.devicePixelRatio || 1
    c.width = c.offsetWidth * ratio
    c.height = c.offsetHeight * ratio
    const ctx = c.getContext("2d")
    if (!ctx) return
    ctx.scale(ratio, ratio)
    ctx.lineWidth = 2
    ctx.lineCap = "round"
    ctx.lineJoin = "round"
    ctx.strokeStyle = getComputedStyle(c).color
    if (signature) {
      const img = new Image()
      img.onload = () => ctx.drawImage(img, 0, 0, c.offsetWidth, c.offsetHeight)
      img.src = signature
    }
    // Только при появлении: дальше холст рисуется руками, а не из данных.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Подпись сбросили снаружи (поменяли данные в шторке) — чистим холст.
  useEffect(() => {
    const c = canvas.current
    if (!signature && c) c.getContext("2d")?.clearRect(0, 0, c.width, c.height)
  }, [signature])

  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    // Телефон может быть уменьшен под окно: переводим координаты экрана в координаты холста.
    const k = e.currentTarget.offsetWidth / r.width
    return [(e.clientX - r.left) * k, (e.clientY - r.top) * k] as const
  }

  const save = () => {
    if (canvas.current) onChange(canvas.current.toDataURL("image/png"))
  }

  const clear = () => {
    const c = canvas.current
    c?.getContext("2d")?.clearRect(0, 0, c.width, c.height)
    onChange(null)
  }

  return (
    <div className="relative rounded-xl border bg-muted/50">
      <canvas
        ref={canvas}
        className="block h-28 w-full touch-none text-foreground"
        onPointerDown={(e) => {
          if (!signature) {
            // Прототип: первый клик по пустому полю ставит готовую подпись.
            const c = e.currentTarget
            const ctx = c.getContext("2d")
            if (ctx) {
              ctx.save()
              ctx.fillStyle = getComputedStyle(c).color
              ctx.font = `italic 38px "Snell Roundhand", "Brush Script MT", "Segoe Script", cursive`
              ctx.textBaseline = "alphabetic"
              ctx.fillText(signer, 24, c.offsetHeight - 26)
              ctx.restore()
            }
            save()
            return
          }
          drawing.current = true
          e.currentTarget.setPointerCapture(e.pointerId)
          const ctx = e.currentTarget.getContext("2d")
          const [x, y] = point(e)
          ctx?.beginPath()
          ctx?.moveTo(x, y)
        }}
        onPointerMove={(e) => {
          if (!drawing.current) return
          const ctx = e.currentTarget.getContext("2d")
          const [x, y] = point(e)
          ctx?.lineTo(x, y)
          ctx?.stroke()
        }}
        onPointerUp={() => {
          if (drawing.current) save()
          drawing.current = false
        }}
      />
      <div className="mx-3 border-t border-foreground/40" />
      <div className="flex items-center justify-between gap-3 px-3 py-2 text-xs text-muted-foreground">
        <span>{caption}</span>
        <span className="shrink-0">{date}</span>
      </div>
      {signature && (
        <Button variant="ghost" size="icon-sm" className="absolute top-1.5 right-1.5" onClick={clear} aria-label="Clear signature">
          <EraserIcon />
        </Button>
      )}
    </div>
  )
}

/** Тело шторки проверки: заголовок, справа действие (Edit / Done), ниже содержимое. */
export function ReviewSheetBody({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-2 pb-8">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-serif text-2xl font-bold">{title}</h2>
        {action}
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  )
}

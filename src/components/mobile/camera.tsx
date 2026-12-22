// Камера флоу проверки для всех ролей: съёмка документа и селфи.
// Разметка перенесена из флоу Emily (src/flows/emily/screens-id.tsx) без изменений;
// данные роли — через параметры. Ошибка съёмки (CaptureError) — у Layla первой.

import { useState, type ReactNode } from "react"
import { cn } from "cn"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { useLater } from "@/hooks/use-later"
import { Screen, ShutterButton } from "@/components/mobile/blocks"

/** Съёмка документа: рамка с подписью, подсказки, кнопка спуска, «Upload a file instead». */
export function DocCamera({
  bar,
  heading,
  label,
  image,
  onShoot,
  onUpload,
  hints = ["Good light", "No glare", "All 4 corners"],
  aspect = "aspect-[856/540]",
}: {
  /** Шапка шага (тёмная). */
  bar: ReactNode
  heading: string
  /** Подпись внизу рамки («Front side», «MRZ lines here»). */
  label: string
  /** Макет документа, бледно в рамке. */
  image: string
  onShoot: () => void
  onUpload: () => void
  hints?: readonly string[]
  /** Пропорции рамки: права — 856×540, паспорт — 125×88. */
  aspect?: string
}) {
  const [flash, setFlash] = useState(false)
  const later = useLater()
  return (
    <Screen header={bar} dark className="flex flex-col">
      <h1 className="mt-4 text-center font-serif text-xl leading-snug font-bold">{heading}</h1>
      <div className={cn("relative mx-auto mt-auto w-full overflow-hidden rounded-2xl border-2 border-white", aspect)}>
        <img src={image} alt="" className="absolute inset-0 size-full object-cover opacity-40 blur-[1px]" />
        <div className="absolute inset-x-3 bottom-3 rounded-md bg-white/15 py-1 text-center font-mono text-xs text-white/80">
          {label}
        </div>
        {flash && <div className="absolute inset-0 animate-out bg-white fade-out-0 duration-300" />}
      </div>
      <div className="mt-auto flex flex-col items-center gap-4 pt-6">
        <div className="flex gap-2">
          {hints.map((h) => (
            <Badge key={h} variant="secondary" className="bg-white/10 text-white">
              {h}
            </Badge>
          ))}
        </div>
        <ShutterButton
          aria-label="Take photo"
          onClick={() => {
            setFlash(true)
            later(onShoot, 300)
          }}
        />
        <Button variant="link" className="text-white" onClick={onUpload}>
          Upload a file instead
        </Button>
      </div>
    </Screen>
  )
}

/** Селфи: фото персонажа в овале — «изображение с камеры», кнопка спуска, проверка ~1,4 с. */
export function SelfieCamera({
  bar,
  photo,
  hint,
  onDone,
}: {
  bar: ReactNode
  photo: string
  hint: ReactNode
  onDone: () => void
}) {
  const [busy, setBusy] = useState(false)
  const later = useLater()
  return (
    <Screen header={bar} dark className="flex flex-col items-center">
      <h1 className="mt-4 text-center font-serif text-xl font-bold">Fit your face in the oval</h1>
      <div
        className={`relative mt-10 h-[340px] w-[250px] overflow-hidden rounded-[50%] border-4 transition-colors ${
          busy ? "animate-pulse border-brand-saffron" : "border-white/90"
        }`}
      >
        <img src={photo} alt="" className="absolute inset-0 size-full object-cover" draggable={false} />
        {busy && (
          <div className="absolute inset-x-0 bottom-10 flex items-center justify-center gap-2 text-sm font-medium">
            <Spinner className="size-4" /> Checking…
          </div>
        )}
      </div>
      <p className="mt-8 text-center text-[15px] text-white/80">{hint}</p>
      <ShutterButton
        aria-label="Take selfie"
        disabled={busy}
        onClick={() => {
          setBusy(true)
          later(onDone, 1400)
        }}
        className="mt-auto"
      />
    </Screen>
  )
}

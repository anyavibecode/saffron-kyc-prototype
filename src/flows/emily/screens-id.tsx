// Шаг 1 «Photo ID» и шаг 2 «Selfie»: BenIDChoose, BenIDFront, BenIDBack, BenIDReview, BenSelfie.

import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { useLater } from "@/hooks/use-later"
import { DetailsCard, DocOptions, DocThumb, Screen, ScreenTitle, ShutterButton, StepTopBar, UploadBox } from "@/components/mobile/blocks"
import { EMILY, LICENSE_ROWS, TOTAL_STEPS, type License } from "./data"
import { useEmily } from "./nav"

/** Шапка шага: прогресс — середина шага. */
export function useStepBar(title: string, step: number, section?: string, dark = false) {
  const { back, go } = useEmily()
  return (
    <StepTopBar
      title={title}
      subtitle={`Step ${step} of ${TOTAL_STEPS}${section ? ` · ${section}` : ""}`}
      progress={((step - 0.5) / TOTAL_STEPS) * 100}
      onBack={back}
      onClose={() => go("BenExit")}
      dark={dark}
    />
  )
}

// ---------- B4 BenIDChoose ----------
export function BenIDChoose() {
  const { go } = useEmily()
  const bar = useStepBar("Photo ID", 1, "Identity")
  return (
    <Screen
      header={bar}
      footer={
        <Button size="xl" variant="outline" className="w-full" onClick={() => go("BenIDFront")}>
          Take a photo
        </Button>
      }
    >
      <ScreenTitle title="Upload your photo ID" lead="It must be valid and show your photo. You can upload either of these:" />
      <DocOptions
        options={[
          { title: "US driver's license", desc: "Front and back" },
          { title: "Passport", desc: "The page with your photo" },
        ]}
      />
      <UploadBox onDone={() => go("BenIDReview")} />
      <p className="mt-4 text-sm text-muted-foreground">We'll recognise the document type automatically.</p>
    </Screen>
  )
}

// ---------- B5, B6 камера: лицевая и обратная сторона прав ----------
function CameraScreen({
  heading,
  label,
  image,
  onShoot,
}: {
  heading: string
  label: string
  image: string
  onShoot: () => void
}) {
  const { go } = useEmily()
  const bar = useStepBar("Driver's license", 1, "Identity", true)
  const [flash, setFlash] = useState(false)
  const later = useLater()
  return (
    <Screen header={bar} dark className="flex flex-col">
      <h1 className="mt-4 text-center font-serif text-xl leading-snug font-bold">{heading}</h1>
      <div className="relative mx-auto mt-auto aspect-[856/540] w-full overflow-hidden rounded-2xl border-2 border-white">
        <img src={image} alt="" className="absolute inset-0 size-full object-cover opacity-40 blur-[1px]" />
        <div className="absolute inset-x-3 bottom-3 rounded-md bg-white/15 py-1 text-center font-mono text-xs text-white/80">
          {label}
        </div>
        {flash && <div className="absolute inset-0 animate-out bg-white fade-out-0 duration-300" />}
      </div>
      <div className="mt-auto flex flex-col items-center gap-4 pt-6">
        <div className="flex gap-2">
          {["Good light", "No glare", "All 4 corners"].map((h) => (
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
        <Button variant="link" className="text-white" onClick={() => go("BenIDChoose")}>
          Upload a file instead
        </Button>
      </div>
    </Screen>
  )
}

export function BenIDFront() {
  const { go } = useEmily()
  return (
    <CameraScreen
      heading="Place the front of your license in the frame"
      label="Front side"
      image="/mock-docs/drivers-license-front-emily.svg"
      onShoot={() => go("BenIDBack")}
    />
  )
}

export function BenIDBack() {
  const { go } = useEmily()
  return (
    <CameraScreen
      heading="Now turn it over and fit the barcode in the frame"
      label="Barcode (PDF417)"
      image="/mock-docs/drivers-license-back-emily.svg"
      onShoot={() => go("BenIDReview")}
    />
  )
}

// ---------- B7 BenIDReview ----------
export function BenIDReview() {
  const { go, next, data, update, complete } = useEmily()
  const bar = useStepBar("Driver's license", 1, "Identity")
  return (
    <Screen
      header={bar}
      footer={
        <Button
          size="xl"
          className="w-full"
          onClick={() => {
            complete(1)
            next("BenSelfie")
          }}
        >
          Confirm details
        </Button>
      }
    >
      <ScreenTitle title="Check your license details" lead="We read these from your photo. If something is wrong, tap Edit." />
      <div className="mb-5 flex items-center gap-4">
        <DocThumb src="/mock-docs/drivers-license-front-emily.svg" alt="License photo" />
        <div className="flex flex-col items-start gap-2">
          <Badge variant="outline" className="border-brand-success/30 bg-brand-success/10 text-brand-success">
            Read from barcode
          </Badge>
          <Button variant="link" className="h-auto p-0" onClick={() => go("BenIDFront")}>
            Retake photo
          </Button>
        </div>
      </div>
      <DetailsCard<keyof License>
        title="Details"
        rows={LICENSE_ROWS}
        values={data.license}
        onChange={(k, v) => update((d) => ({ license: { ...d.license, [k]: v } }))}
      />
    </Screen>
  )
}

// ---------- B8 BenSelfie ----------
/** «Изображение с камеры»: фото Emily в овале. */
function SelfiePreview() {
  return <img src={EMILY.selfie} alt="" className="absolute inset-0 size-full object-cover" draggable={false} />
}

export function BenSelfie() {
  const { next, complete } = useEmily()
  const bar = useStepBar("Selfie", 2, "Identity", true)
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
        <SelfiePreview />
        {busy && (
          <div className="absolute inset-x-0 bottom-10 flex items-center justify-center gap-2 text-sm font-medium">
            <Spinner className="size-4" /> Checking…
          </div>
        )}
      </div>
      <p className="mt-8 text-center text-[15px] text-white/80">
        We compare it with your license photo.
        <br />
        Remove hats and sunglasses.
      </p>
      <ShutterButton
        aria-label="Take selfie"
        disabled={busy}
        onClick={() => {
          setBusy(true)
          later(() => {
            complete(2)
            next("BenAddress")
          }, 1400)
        }}
        className="mt-auto"
      />
    </Screen>
  )
}

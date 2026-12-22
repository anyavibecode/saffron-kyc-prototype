// Шаг 1 «Photo ID» и шаг 2 «Selfie»: BenIDChoose, BenIDFront, BenIDBack, BenIDReview, BenSelfie.

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DetailsCard, DocOptions, DocThumb, Screen, ScreenTitle, StepTopBar, UploadBox } from "@/components/mobile/blocks"
import { DocCamera, SelfieCamera } from "@/components/mobile/camera"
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
  return <DocCamera bar={bar} heading={heading} label={label} image={image} onShoot={onShoot} onUpload={() => go("BenIDChoose")} />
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
export function BenSelfie() {
  const { next, complete } = useEmily()
  const bar = useStepBar("Selfie", 2, "Identity", true)
  return (
    <SelfieCamera
      bar={bar}
      // «Изображение с камеры»: фото Emily в овале.
      photo={EMILY.selfie}
      hint={
        <>
          We compare it with your license photo.
          <br />
          Remove hats and sunglasses.
        </>
      }
      onDone={() => {
        complete(2)
        next("BenAddress")
      }}
    />
  )
}

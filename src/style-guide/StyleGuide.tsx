// Страница Style Guide: бренд Saffron и компоненты прототипа KYC.
// Эталон — интерфейс Emily: здесь только то, что в нём есть, теми же компонентами из кода.
// Текст страницы — по-английски, как в прототипе.

import { useState, type ReactNode } from "react"
import { ArrowUpRightIcon, CheckIcon, InfoIcon, PencilIcon, PlusIcon, XIcon } from "lucide-react"
import { SaffronLogo } from "@/components/brand/SaffronLogo"
import { SaffronSplash } from "@/components/splash/SaffronSplash"
import { RAMP, SPLASH_BG } from "@/components/splash/saffron-splash"
import {
  DetailsCard,
  DocOptions,
  DocThumb,
  HOME_CARD,
  HomeHeader,
  HomeScreen,
  ScreenTitle,
  StatusBadge,
  StepTopBar,
  TabBar,
  Timeline,
} from "@/components/mobile/blocks"
import { AllocationBar, AmountSummary, CHART_PALETTE, SectionTitle, Sparkline } from "@/components/mobile/finance"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Progress } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { PersonaChips } from "@/prototype/PersonaChips"
import type { PersonaId } from "@/prototype/personas"
import { EMILY } from "@/flows/emily/data"
import { cn } from "cn"
import { Caption, Mini, Row, Section, ShapeTile, Sub, Swatch, TypeRow, hex } from "./kit"

const NAV = [
  ["brand", "Brand"],
  ["colour", "Colour"],
  ["type", "Typography"],
  ["shape", "Radius & shadow"],
  ["buttons", "Buttons"],
  ["forms", "Form controls"],
  ["blocks", "Mobile blocks"],
] as const

export function StyleGuide() {
  return (
    <div className="min-h-svh bg-muted/50">
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1266px] items-center gap-6 px-6 py-3">
          <div className="flex items-center gap-3">
            <SaffronLogo />
            <Separator orientation="vertical" className="data-[orientation=vertical]:h-8" />
            <span className="text-sm text-muted-foreground">Style Guide</span>
          </div>
          <nav className="flex flex-1 flex-wrap justify-center gap-x-4 gap-y-1 text-sm">
            {NAV.map(([id, label]) => (
              <a key={id} href={`#${id}`} className="text-muted-foreground hover:text-foreground">
                {label}
              </a>
            ))}
          </nav>
          <a href="/" className="inline-flex items-center gap-1 text-sm font-medium underline-offset-4 hover:underline">
            Prototype
            <ArrowUpRightIcon className="size-4" />
          </a>
        </div>
      </header>

      {/* 1266 = 3 блока по 390 + 2 промежутка по 24 + поля 2 × 24: блоки телефона встают по три в ряд. */}
      <main className="mx-auto max-w-[1266px] px-6 pt-12 pb-24">
        <div className="text-xs font-semibold tracking-wider text-brand-wine uppercase">Design system</div>
        <h1 className="mt-2 font-serif text-5xl leading-tight font-bold">Saffron Capital KYC</h1>
        <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-muted-foreground">
          shadcn/ui components themed with the Saffron brand. Logo, pattern, colours and fonts come from the brand book; everything
          else comes from Emily's flow, which is the reference for James, Layla and the officer. Every sample on this page is the
          real component from the code. Colours, contrast and font sizes are read live from <code className="font-mono">brand.css</code>.
        </p>

        <BrandSection />
        <ColourSection />
        <TypeSection />
        <ShapeSection />
        <ButtonsSection />
        <FormsSection />
        <BlocksSection />
      </main>
    </div>
  )
}

// ---------- Brand ----------

function BrandSection() {
  return (
    <Section id="brand" title="Brand" lead="The wordmark and the calligraphy pattern from the splash. The pattern is quiet and never sits behind form text.">
      <Sub title="Logo" lead="SAFFRON in Amiri Regular with wide tracking; Capital in Amiri Italic, saffron. Proportions are taken from the splash.">
        <div className="grid grid-cols-3 gap-4">
          <div>
            <div className="flex h-44 items-center justify-center rounded-md" style={{ background: SPLASH_BG.edge }}>
              <SaffronLogo tone="dark" size={36} />
            </div>
            <Caption name="<SaffronLogo tone=&quot;dark&quot; />" file="src/components/brand/SaffronLogo.tsx">On dark: splash, sign-in, officer sidebar.</Caption>
          </div>
          <div>
            <div className="flex h-44 items-center justify-center rounded-md border bg-background">
              <SaffronLogo size={36} />
            </div>
            <Caption name="<SaffronLogo />">On light: SAFFRON takes the text colour.</Caption>
          </div>
          <div>
            <div className="flex h-44 items-center justify-center rounded-md border bg-background">
              <SaffronLogo />
            </div>
            <Caption name="size 18 (default)">Prototype and style guide header.</Caption>
          </div>
        </div>
      </Sub>

      <Sub title="Pattern" lead="Rings of Arabic calligraphy: the proverb “A white coin is useful on a black day” and the word “saffron”. Final frame of the splash, without the wordmark.">
        <div className="grid grid-cols-[auto_auto_1fr] items-start gap-6">
          <div>
            <Mini scale={0.42}>
              <SaffronSplash className="ss-static" />
            </Mini>
            <Caption name="<SaffronSplash className=&quot;ss-static&quot; />" file="src/components/splash/">With wordmark</Caption>
          </div>
          <div>
            <Mini scale={0.42}>
              <SaffronSplash wordmark={false} className="ss-static" />
            </Mini>
            <Caption name="wordmark={false}">Pattern only</Caption>
          </div>
          <div>
            <Mini scale={0.42}>
              <div className="relative h-full">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[380px] [mask-image:linear-gradient(to_bottom,black_140px,transparent)]"
                >
                  <SaffronSplash wordmark={false} className="ss-static" />
                </div>
              </div>
            </Mini>
            <Caption name="Home backdrop" file="HomeScreen · blocks.tsx">Dark down to 140 px, fades into the page by 380 px.</Caption>
          </div>
        </div>
      </Sub>
    </Section>
  )
}

// ---------- Colour ----------

function ColourSection() {
  return (
    <Section
      id="colour"
      title="Colour"
      lead={
        <>
          Contrast is measured live against the surface the colour sits on. AA needs 4.5 for text, 3 for large text, borders and icons.
          Fills have no threshold; the number is for reference. Values below a threshold were accepted on purpose and are marked red.
        </>
      }
    >
      <Sub title="Brand palette" lead="Six colours from the brand book, nothing else. No pure #FFFFFF.">
        <Grid cols={4}>
          <Swatch token="--brand-ink" name="Ink" note="Text and icons" kind="text" />
          <Swatch token="--brand-wine" name="Wine" note="Main button, done steps, chart" kind="ui" />
          <Swatch token="--brand-wine-deep" name="Deep wine" note="Brand book gradient end" />
          <Swatch token="--brand-vermilion" name="Vermilion" note="Splash rings, “Up next” badge, chart" />
          <Swatch token="--brand-saffron" name="Saffron" note="Progress, focus ring, “Capital”, chart" />
          <Swatch token="--brand-grey" name="Light grey" note="Lines, quiet fills, secondary button" />
          <Swatch token="--brand-white" name="White" note="Page, cards, sheets" />
        </Grid>
      </Sub>

      <Sub title="Derived and status">
        <Grid cols={4}>
          <Swatch token="--brand-caption" name="Caption grey" note="Captions, field and outline borders" kind="text" />
          <Swatch token="--brand-graphite" name="Graphite" note="Derived grey, not used yet" kind="text" />
          <Swatch token="--brand-error" name="Error" note="Error text and borders, always with an icon" kind="text" />
          <Swatch token="--brand-success" name="Success" note="Gains, done, verified — on light" kind="text" />
        </Grid>
      </Sub>

      <Sub title="Semantic tokens" lead="The shadcn theme in brand colours. Components use only these names.">
        <Grid cols={4}>
          <Swatch token="--background" name="Background" note="Page, cards, sheets" />
          <Swatch token="--foreground" name="Foreground" note="Body text" kind="text" />
          <Swatch token="--primary" name="Primary" note="Main button, timeline marks" kind="ui" />
          <Swatch token="--primary-foreground" name="On primary" note="Text on the main button" kind="text" on="--primary" />
          <Swatch token="--secondary" name="Secondary" note="Quiet button, neutral badge" />
          <Swatch token="--muted" name="Muted" note="Document options, sheet handle" />
          <Swatch token="--muted-foreground" name="Muted text" note="Captions, hints, leads" kind="text" />
          <Swatch token="--accent" name="Accent" note="Hover on outline and ghost" />
          <Swatch token="--destructive" name="Destructive" note="Errors" kind="text" />
          <Swatch token="--border" name="Border" note="Cards, separators" />
          <Swatch token="--input" name="Input" note="Fields, checkboxes, outline buttons" kind="ui" />
          <Swatch token="--ring" name="Ring" note="Focus ring, drawn at 50 %" kind="ui" />
        </Grid>
      </Sub>

      <Sub title="Dark card" lead={<>Class <code className="font-mono">.surface-wine</code>: the same tokens, inverted inside the home card. Components keep their classes.</>}>
        <div className="surface-wine rounded-lg bg-background p-4">
          <Grid cols={4}>
            <Swatch token="--background" name="Card surface" note="Home card, #2A0F13" />
            <Swatch token="--foreground" name="Foreground" note="Text on the card" kind="text" />
            <Swatch token="--muted-foreground" name="Muted text" note="White at 70 %" kind="text" />
            <Swatch token="--primary" name="Primary" note="Main button, timeline marks (accepted)" kind="ui" />
            <Swatch token="--secondary" name="Secondary" note="White at 12 %" />
            <Swatch token="--border" name="Border" note="White at 18 %" />
            <Swatch token="--input" name="Input" note="White at 60 %: outline buttons" kind="ui" />
            <Swatch token="--brand-success" name="Success bright" note="Same hue as success, for dark" kind="text" />
          </Grid>
        </div>
      </Sub>

      <Sub title="Chart palette" lead="In segment order. Saffron is weak on light, so every segment has a legend with its percentage. Green is reserved for success.">
        <Grid cols={4}>
          {CHART_PALETTE.map((c) => (
            <Swatch key={c.hex} token={`chart-${c.name}`} value={c.hex} name={c.name} note="CHART_PALETTE · finance.tsx" kind="ui" />
          ))}
        </Grid>
      </Sub>

      <Sub title="Splash and home card gradients" lead="Constants in code, shown from the same source.">
        <div className="grid grid-cols-2 gap-4">
          <GradientStrip
            name="Splash rings"
            file="RAMP · saffron-splash.ts"
            stops={RAMP.map((c) => hex(c as [number, number, number]))}
          />
          <GradientStrip name="Splash background" file="SPLASH_BG · saffron-splash.ts" stops={[SPLASH_BG.edge, SPLASH_BG.centre, SPLASH_BG.edge]} />
        </div>
      </Sub>
    </Section>
  )
}

function Grid({ cols, children }: { cols: 3 | 4 | 5; children: ReactNode }) {
  return <div className={cn("grid gap-4", cols === 3 && "grid-cols-3", cols === 4 && "grid-cols-4", cols === 5 && "grid-cols-5")}>{children}</div>
}

function GradientStrip({ name, file, stops }: { name: string; file: string; stops: string[] }) {
  return (
    <div className="overflow-hidden rounded-md border bg-card">
      <div className="h-16" style={{ background: `linear-gradient(to right, ${stops.join(", ")})` }} />
      <div className="p-3 text-xs">
        <div className="text-sm font-semibold">{name}</div>
        <div className="font-mono text-muted-foreground">{stops.join(" → ")}</div>
        <div className="font-mono text-muted-foreground">{file}</div>
      </div>
    </div>
  )
}

// ---------- Typography ----------

function TypeSection() {
  return (
    <Section
      id="type"
      title="Typography"
      lead="Amiri sets large headings and amounts; Tajawal sets everything else. Both are Arabic fonts; their vertical metrics are corrected in brand.css so Latin capitals sit in the middle of the line. Sizes on the left are read from the sample."
    >
      <Sub title="Families">
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-md border bg-card p-5">
            <div className="font-serif text-4xl font-bold">Amiri · أميري</div>
            <div className="mt-2 font-serif text-xl">Regular · <span className="italic">Italic</span> · <span className="font-bold">Bold</span></div>
            <div className="mt-3 text-xs text-muted-foreground">--font-serif: “Amiri Text”, Georgia, serif · 400, 400 italic, 700 · OFL</div>
          </div>
          <div className="rounded-md border bg-card p-5">
            <div className="text-4xl font-bold">Tajawal · تجوال</div>
            <div className="mt-2 text-xl">
              <span className="font-light">300</span> · <span className="font-normal">400</span> · <span className="font-medium">500</span> ·{" "}
              <span className="font-bold">700</span> · <span className="font-extrabold">800</span>
            </div>
            <div className="mt-3 text-xs text-muted-foreground">--font-sans: “Tajawal”, system-ui, sans-serif · OFL</div>
          </div>
        </div>
      </Sub>

      <Sub title="Scale" lead="Every style used in Emily's flow.">
        <div className="rounded-md border bg-card px-5">
          <TypeRow name="Amount" classes="font-serif text-4xl leading-none font-bold">
            <span className="mr-1.5 text-xl font-normal">USD</span>2,107,000
          </TypeRow>
          <TypeRow name="Screen title" classes="font-serif text-[28px] leading-tight font-bold">
            Upload proof of address
          </TypeRow>
          <TypeRow name="Card title" classes="font-serif text-2xl font-bold">
            Your part is done
          </TypeRow>
          <TypeRow name="Name" classes="text-lg font-semibold">
            {EMILY.fullName}
          </TypeRow>
          <TypeRow name="Field, large button" classes="text-base">
            {EMILY.email}
          </TypeRow>
          <TypeRow name="Lead" classes="text-[15px] leading-relaxed text-muted-foreground">
            It must be in your name and show your home address in the US.
          </TypeRow>
          <TypeRow name="Question, list title" classes="font-semibold">
            Have you held a public role in the last 12 months?
          </TypeRow>
          <TypeRow name="UI text" classes="text-sm">
            Every beneficial owner has verified.
          </TypeRow>
          <TypeRow name="Step and card title" classes="text-sm font-semibold">
            Proof of address
          </TypeRow>
          <TypeRow name="Button" classes="text-sm font-bold">
            Continue
          </TypeRow>
          <TypeRow name="Eyebrow" classes="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Your holdings
          </TypeRow>
          <TypeRow name="Caption" classes="text-xs text-muted-foreground">
            All pages, up to 10 MB
          </TypeRow>
          <TypeRow name="Tab bar label" classes="text-[11px] font-semibold">
            Investments
          </TypeRow>
          <TypeRow name="Number to type" classes="font-mono text-base tracking-wider">
            000-00-0000
          </TypeRow>
        </div>
      </Sub>
    </Section>
  )
}

// ---------- Radius & shadow ----------

function ShapeSection() {
  const tile = "border-2 border-primary bg-brand-grey"
  return (
    <Section id="shape" title="Radius and shadow" lead="Radii come from shadcn: --radius is 10 px and the rest are derived from it. Pills (chips, avatars, timeline marks) are fully round.">
      <Sub title="Radius">
        <div className="flex flex-wrap gap-6">
          <ShapeTile read="radius" label="sm" note="Legend dots" className={cn(tile, "rounded-sm")} />
          <ShapeTile read="radius" label="md" note="Buttons, fields, badges" className={cn(tile, "rounded-md")} />
          <ShapeTile read="radius" label="lg · base" note="--radius" className={cn(tile, "rounded-lg")} />
          <ShapeTile read="radius" label="xl" note="Cards, upload box, doc options" className={cn(tile, "rounded-xl")} />
          <ShapeTile read="radius" label="2xl" note="Camera frame" className={cn(tile, "rounded-2xl")} />
          <ShapeTile read="radius" label="28 px" note="Sign-in panel" className={cn(tile, "rounded-[28px]")} />
          <ShapeTile read="radius" label="3xl" note="Sheet top corners" className={cn(tile, "rounded-3xl")} />
          <ShapeTile read="radius" label="full" note="Chips, avatar, marks" className={cn(tile, "rounded-full")} />
        </div>
      </Sub>
      <Sub title="Shadow">
        <div className="flex flex-wrap gap-8 rounded-md bg-background p-8">
          <ShapeTile read="none" label="xs" note="Fields, outline buttons" className="rounded-md bg-card shadow-xs" />
          <ShapeTile read="none" label="sm" note="Cards" className="rounded-xl border bg-card shadow-sm" />
          <ShapeTile read="none" label="lg" note="Sheet" className="rounded-xl bg-card shadow-lg" />
          <ShapeTile read="none" label="2xl" note="Phone frame" className="rounded-xl bg-card shadow-2xl" />
          <ShapeTile read="none" label="home-card" note="Dark card: wine-black cloud" className={cn(HOME_CARD, "rounded-xl")} />
        </div>
      </Sub>
    </Section>
  )
}

// ---------- Buttons ----------

function ButtonsSection() {
  const [yesNo, setYesNo] = useState("no")
  const [persona, setPersona] = useState<PersonaId>("emily")
  return (
    <Section id="buttons" title="Buttons" lead="shadcn Button. Main buttons on mobile screens are size xl, 48 px high, full width. Label: Tajawal Bold.">
      <div className="rounded-md border bg-card px-5">
        <Row label="Variants">
          <Button>Continue</Button>
          <Button variant="outline">Take a photo</Button>
          <Button variant="secondary">Use sample</Button>
          <Button variant="ghost">
            <PencilIcon />
            Edit
          </Button>
          <Button variant="link">See all</Button>
          <Button variant="destructive">Delete</Button>
          <span className="text-xs text-muted-foreground">destructive is not used in Emily's flow</span>
        </Row>
        <Row label="Sizes">
          <Button size="xs">Extra small</Button>
          <Button size="sm">Small</Button>
          <Button>Default</Button>
          <Button size="lg">Large</Button>
          <Button size="xl">Extra large · 48</Button>
        </Row>
        <Row label="Icon sizes">
          <Button size="icon-xs" variant="outline" aria-label="Add"><PlusIcon /></Button>
          <Button size="icon-sm" variant="outline" aria-label="Add"><PlusIcon /></Button>
          <Button size="icon" variant="ghost" aria-label="Close"><XIcon className="size-5" /></Button>
          <Button size="icon-lg" variant="outline" aria-label="Add"><PlusIcon /></Button>
        </Row>
        <Row label="States">
          <Button size="xl">Default</Button>
          <Button size="xl" className="border-ring ring-[3px] ring-ring/50">
            Focus
          </Button>
          <Button size="xl" disabled>
            Disabled
          </Button>
          <Button size="xl" variant="outline" disabled>
            Disabled outline
          </Button>
        </Row>
        <Row label="Toggle · yes / no">
          <ToggleGroup type="single" variant="outline" value={yesNo} onValueChange={(v) => v && setYesNo(v)} className="w-72">
            <ToggleGroupItem value="no" className="h-12 flex-1">No</ToggleGroupItem>
            <ToggleGroupItem value="yes" className="h-12 flex-1">Yes</ToggleGroupItem>
          </ToggleGroup>
        </Row>
        <Row label="Persona chips">
          <PersonaChips value={persona} onChange={setPersona} />
        </Row>
      </div>

      <Sub title="On the dark card" className="mt-8">
        <Card className={cn(HOME_CARD, "max-w-md")}>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Button size="xl">Invest more</Button>
              <Button size="xl" variant="outline">Withdraw</Button>
            </div>
            <div className="flex gap-2">
              <Button variant="ghost"><PencilIcon />Edit</Button>
              <Button variant="link">See all</Button>
            </div>
          </CardContent>
        </Card>
      </Sub>
    </Section>
  )
}

// ---------- Form controls ----------

function FormsSection() {
  const [checked, setChecked] = useState(true)
  return (
    <Section id="forms" title="Form controls" lead="Fields on mobile screens are 48 px high (h-12). Border: caption grey, 4.69:1. Focus: saffron ring.">
      <div className="grid grid-cols-2 gap-x-8 gap-y-6 rounded-md border bg-card p-6">
        <Field>
          <FieldLabel htmlFor="sg-name">Position</FieldLabel>
          <Input id="sg-name" className="h-12" placeholder="Board member" />
          <FieldDescription>As it appears on official records</FieldDescription>
        </Field>
        <Field data-invalid>
          <FieldLabel htmlFor="sg-err">From</FieldLabel>
          <Input id="sg-err" className="h-12" defaultValue="13 2024" aria-invalid />
          <FieldError>Use MM YYYY</FieldError>
        </Field>
        <Field data-disabled>
          <FieldLabel htmlFor="sg-dis">Company</FieldLabel>
          <Input id="sg-dis" className="h-12" defaultValue={EMILY.company} disabled />
        </Field>
        <Field>
          <FieldLabel htmlFor="sg-sel">Country</FieldLabel>
          <NativeSelect id="sg-sel" className="h-12 w-full" defaultValue="">
            <NativeSelectOption value="">Choose</NativeSelectOption>
            <NativeSelectOption value="us">United States</NativeSelectOption>
            <NativeSelectOption value="ae">United Arab Emirates</NativeSelectOption>
          </NativeSelect>
        </Field>
        <Field>
          <FieldLabel htmlFor="sg-ssn">Social Security number</FieldLabel>
          <Input id="sg-ssn" className="h-12 font-mono tracking-wider" placeholder="000-00-0000" inputMode="numeric" />
          <FieldDescription>9 digits</FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="sg-focus">Focus (shown fixed)</FieldLabel>
          <Input id="sg-focus" className="h-12 border-ring ring-[3px] ring-ring/50" defaultValue="Hudson Ridge" />
        </Field>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <Checkbox id="sg-c1" checked={checked} onCheckedChange={(c) => setChecked(c === true)} />
            <Label htmlFor="sg-c1" className="font-normal">I still hold this role</Label>
          </div>
          <div className="flex items-start gap-3">
            <Checkbox id="sg-c2" className="mt-0.5" />
            <Label htmlFor="sg-c2" className="leading-snug font-normal">The information I've given is true and complete.</Label>
          </div>
          <div className="text-xs text-muted-foreground">Checkbox + Label</div>
        </div>
        <div className="space-y-3">
          <RadioGroup defaultValue="license">
            <div className="flex items-center gap-3">
              <RadioGroupItem value="license" id="sg-r1" />
              <Label htmlFor="sg-r1" className="font-normal">Driver's license</Label>
            </div>
            <div className="flex items-center gap-3">
              <RadioGroupItem value="passport" id="sg-r2" />
              <Label htmlFor="sg-r2" className="font-normal">Passport</Label>
            </div>
          </RadioGroup>
          <div className="text-xs text-muted-foreground">RadioGroup · available, not used in Emily's flow</div>
        </div>
      </div>

      <Sub title="On the dark card" className="mt-8">
        <Card className={cn(HOME_CARD, "max-w-md")}>
          <CardContent>
            <Field>
              <FieldLabel htmlFor="sg-dark">Amount</FieldLabel>
              <Input id="sg-dark" className="h-12" placeholder="USD 0" />
            </Field>
          </CardContent>
        </Card>
      </Sub>
    </Section>
  )
}

// ---------- Mobile blocks ----------

const ADDRESS_ROWS = [
  { key: "street", label: "Street" },
  { key: "city", label: "City" },
  { key: "zip", label: "ZIP code" },
] as const
type AddressKey = (typeof ADDRESS_ROWS)[number]["key"]

function BlocksSection() {
  const [address, setAddress] = useState<Record<AddressKey, string>>({ street: "214 Hudson Street", city: "New York, NY", zip: "10013" })
  return (
    <Section id="blocks" title="Mobile blocks" lead="Shared blocks of the 390 × 844 screens, from src/components/mobile/. James, Layla and the officer are built from these.">
      <div className="flex flex-wrap items-start gap-6">
        <Phone name="StepTopBar" file="blocks.tsx">
          <StepTopBar title="Proof of address" subtitle="Step 3 of 6" progress={50} onBack={() => {}} onClose={() => {}} />
        </Phone>
        <Phone name="StepTopBar dark" file="camera screens" dark>
          <StepTopBar title="Photo ID" subtitle="Front of license" progress={33} onBack={() => {}} onClose={() => {}} dark />
        </Phone>
        <Phone name="ScreenTitle" file="blocks.tsx">
          <div className="px-5">
            <ScreenTitle title="Upload proof of address" lead="It must be in your name and show your home address in the US." />
          </div>
        </Phone>

        <Phone name="DetailsCard" file="Edit switches rows to fields">
          <div className="p-5">
            <DetailsCard
              title="Home address"
              rows={[...ADDRESS_ROWS]}
              values={address}
              onChange={(k, v) => setAddress((a) => ({ ...a, [k]: v }))}
            />
          </div>
        </Phone>
        <Phone name="DocOptions" file="one of these documents">
          <div className="p-5">
            <DocOptions
              options={[
                { title: "Utility bill", desc: "From the last 3 months" },
                { title: "Bank statement", desc: "From the last 3 months" },
              ]}
            />
          </div>
        </Phone>
        <Phone name="DocThumb · Alert" file="blocks.tsx · ui/alert.tsx">
          <div className="space-y-4 p-5">
            <div className="flex gap-3">
              <DocThumb src="/mock-docs/drivers-license-front-emily.svg" alt="License front" />
              <DocThumb src="/mock-docs/drivers-license-back-emily.svg" alt="License back" />
              <DocThumb src="/mock-docs/us-utility-bill-emily.svg" alt="Utility bill" />
            </div>
            <Alert className="bg-muted/60">
              <InfoIcon />
              <AlertDescription>It's encrypted and only the fund's compliance team can see it.</AlertDescription>
            </Alert>
          </div>
        </Phone>

        <Phone name="Timeline" file="done · current · to do">
          <div className="p-5">
            <Timeline
              items={[
                { title: "You've verified", desc: "Today, 10:42", state: "done" },
                { title: "Compliance review", desc: "Usually 2–3 business days", state: "current" },
                { title: "Approved", desc: `${EMILY.company} can invest`, state: "todo" },
              ]}
            />
          </div>
        </Phone>
        <Phone name="StatusBadge · Badge · Progress" file="blocks.tsx · ui/badge.tsx">
          <div className="space-y-4 p-5">
            <div className="flex flex-wrap gap-2">
              <StatusBadge>In review</StatusBadge>
              <StatusBadge tone="warning">Action needed</StatusBadge>
              <StatusBadge tone="success">
                <CheckIcon />
                Verified
              </StatusBadge>
              <Badge className="bg-brand-vermilion text-brand-white">Up next</Badge>
            </div>
            <Progress value={66} />
          </div>
        </Phone>
        <Phone name="SectionTitle · AllocationBar" file="finance.tsx">
          <div className="px-5 pb-5">
            <SectionTitle action="See all">What your money is in</SectionTitle>
            <AllocationBar
              items={[
                { label: "Global equities", pct: 45 },
                { label: "Bonds & sukuk", pct: 30 },
                { label: "Private markets", pct: 15 },
                { label: "Cash", pct: 10 },
              ]}
            />
          </div>
        </Phone>
      </div>

      <Sub title="Home screen" lead="HomeScreen: pattern under the header, dark card on top, tab bar at the bottom. The same frame on every role's home." className="mt-12">
        <div className="flex flex-wrap items-start gap-8">
          <div>
            <Mini scale={0.6}>
              <HomeScreen header={<HomeHeader initials={EMILY.initials} name={EMILY.fullName} photo={EMILY.avatar} />}>
                <Card className={HOME_CARD}>
                  <CardContent className="space-y-4">
                    <AmountSummary
                      label="Company investment"
                      currency="USD"
                      amount="2,107,000"
                      change="+USD 107,000 (+5.4%)"
                      changeNote="since you invested"
                    />
                    <Sparkline data={[20, 22, 26, 24, 31, 34, 33, 40, 43, 46, 50]} />
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <Button size="xl">Invest more</Button>
                      <Button size="xl" variant="outline">Withdraw</Button>
                    </div>
                  </CardContent>
                </Card>
              </HomeScreen>
            </Mini>
            <Caption name="HomeScreen · HomeHeader · HOME_CARD" file="blocks.tsx" />
          </div>
          <div className="max-w-sm space-y-2 text-sm text-muted-foreground">
            <p><span className="font-semibold text-foreground">AmountSummary</span> — label, amount and gain as one group: close together, apart from the chart. Amount Amiri 36 px, currency 20 px regular.</p>
            <p><span className="font-semibold text-foreground">Sparkline</span> — line at 60 %, fill fades 14 % → 0. Takes the text colour.</p>
            <p><span className="font-semibold text-foreground">HOME_CARD</span> — classes <code className="font-mono">surface-wine home-card</code>: inverted tokens, highlight from the top-right corner, large wine-black shadow.</p>
            <p><span className="font-semibold text-foreground">TabBar</span> — four tabs; only Home works in the prototype.</p>
          </div>
        </div>
      </Sub>

      <Sub title="Tab bar" className="mt-10">
        <div className="w-[390px] overflow-hidden rounded-md border bg-background">
          <TabBar />
        </div>
      </Sub>
    </Section>
  )
}

/** Кусок экрана телефона шириной 390 px с подписью. */
function Phone({ name, file, dark, children }: { name: string; file?: string; dark?: boolean; children: ReactNode }) {
  return (
    <div>
      <div className={cn("w-[390px] max-w-full overflow-hidden rounded-xl border pb-4", dark ? "bg-brand-ink text-white" : "bg-background")}>{children}</div>
      <Caption name={name} file={file} />
    </div>
  )
}

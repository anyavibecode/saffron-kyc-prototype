// Служебная панель рядом с устройством: листание экранов стрелками, сброс,
// имитация решения офицера, что лежит в общем хранилище. В продукт не входит.

import { ChevronLeftIcon, ChevronRightIcon, RotateCcwIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { usePrototypeStore } from "./store"

export function PrototypePanel({
  screens,
  current,
  onJump,
  approveLabel,
  canApprove,
  onApprove,
}: {
  screens: Record<string, string>
  current: string
  onJump: (id: string) => void
  approveLabel: string
  canApprove: boolean
  onApprove: () => void
}) {
  const { submissions, reset } = usePrototypeStore()
  const ids = Object.keys(screens)
  const i = ids.indexOf(current)
  const prev = ids[i - 1]
  const next = ids[i + 1]
  return (
    // pointer-events-auto: открытая шторка отключает клики по странице, а панель должна работать.
    <Card data-prototype-panel className="pointer-events-auto w-72 shrink-0 gap-4 text-sm">
      <CardHeader>
        <CardTitle>Prototype controls</CardTitle>
        <CardDescription>Not part of the app.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" aria-label="Previous screen" disabled={!prev} onClick={() => prev && onJump(prev)}>
              <ChevronLeftIcon />
            </Button>
            <div className="flex-1 text-center font-medium tabular-nums" aria-live="polite">
              Screen {i + 1} of {ids.length}
            </div>
            <Button variant="outline" size="icon" aria-label="Next screen" disabled={!next} onClick={() => next && onJump(next)}>
              <ChevronRightIcon />
            </Button>
          </div>
          <p className="truncate text-center text-xs text-muted-foreground">{screens[current]}</p>
        </div>
        <Button variant="outline" className="w-full" disabled={!canApprove} onClick={onApprove}>
          {approveLabel}
        </Button>
        <Button variant="ghost" className="w-full" onClick={reset}>
          <RotateCcwIcon /> Start over
        </Button>
        <Separator />
        <div className="space-y-2">
          <div className="font-medium">Sent to the fund</div>
          {submissions.length === 0 && <p className="text-muted-foreground">Nothing yet. The officer will see what's sent here.</p>}
          {submissions.map((s) => (
            <div key={s.id} className="flex items-start justify-between gap-2">
              <div>
                <div className="font-medium">{s.personName}</div>
                <div className="text-xs text-muted-foreground">
                  {s.company ?? s.jurisdiction} · {s.reference}
                </div>
              </div>
              <Badge variant={s.status === "approved" ? "default" : "secondary"}>
                {s.status === "approved" ? "Approved" : "In review"}
              </Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

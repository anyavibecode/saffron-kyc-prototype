// Нижняя шторка внутри телефона. Классы — как у SheetContent side="bottom" из shadcn
// (src/components/ui/sheet.tsx), но портал — в экран телефона и без ✕ (так в вайрфреймах).

import type { ReactNode } from "react"
import { Dialog as SheetPrimitive } from "radix-ui"
import { cn } from "cn"
import { usePhoneScreen } from "./phone-frame"

export function PhoneSheet({
  open,
  onOpenChange,
  title,
  children,
  className,
  size = "fit",
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Заголовок для экранного чтеца; видимый заголовок рисует содержимое. */
  title: string
  children: ReactNode
  className?: string
  /** fit — по содержимому; full — всегда на 94 % высоты экрана: шторки проверки на «Review and sign» у всех ролей. */
  size?: "full" | "fit"
}) {
  const screen = usePhoneScreen()
  return (
    <SheetPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <SheetPrimitive.Portal container={screen}>
        <SheetPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <SheetPrimitive.Content
          aria-describedby={undefined}
          // Клик по служебной панели прототипа шторку не закрывает: стрелки листают экраны дальше.
          onInteractOutside={(e) => {
            if (e.target instanceof Element && e.target.closest("[data-prototype-panel]")) e.preventDefault()
          }}
          className={cn(
            "fixed inset-x-0 bottom-0 z-50 flex flex-col rounded-t-3xl border-t bg-background shadow-lg transition ease-in-out",
            "data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=closed]:duration-300",
            "data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom data-[state=open]:duration-500",
            size === "full" ? "h-[94%]" : "max-h-[94%]",
            className,
          )}
        >
          <SheetPrimitive.Title className="sr-only">{title}</SheetPrimitive.Title>
          <div className="mx-auto mt-2.5 mb-1 h-1.5 w-10 shrink-0 rounded-full bg-muted" />
          {children}
        </SheetPrimitive.Content>
      </SheetPrimitive.Portal>
    </SheetPrimitive.Root>
  )
}

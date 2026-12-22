// Логотип Saffron Capital текстом, как в заставке (src/components/splash/saffron-splash.ts):
// SAFFRON — Amiri Regular с широкой разрядкой, под ним Capital — Amiri курсив, шафраном.
// Пропорции из заставки: разрядка 0.0125 / 0.092 ≈ 0.136 em, Capital крупнее на 0.095 / 0.092 ≈ 3 %,
// расстояние между базовыми линиями 0.1 / 0.092 ≈ 1.09 em.
// tone="dark" — на тёмном фоне (SAFFRON светлым), tone="light" — на светлом (SAFFRON цветом текста).

import { cn } from "cn"

const TRACKING = 0.0125 / 0.092
const CAPITAL_K = 0.095 / 0.092

export function SaffronLogo({
  size = 18,
  tone = "light",
  className,
}: {
  /** Кегль SAFFRON в px. */
  size?: number
  tone?: "light" | "dark"
  className?: string
}) {
  return (
    <span
      role="img"
      aria-label="Saffron Capital"
      className={cn("inline-flex flex-col items-center font-serif font-normal select-none", className)}
      style={{ fontSize: size, lineHeight: 1.09 }}
    >
      {/* Разрядка добавляет пробел и после последней буквы: возвращаем его отрицательным отступом. */}
      <span
        className={tone === "dark" ? "text-brand-white" : "text-brand-ink"}
        style={{ letterSpacing: `${TRACKING}em`, marginRight: `-${TRACKING}em` }}
      >
        SAFFRON
      </span>
      <span className="text-brand-saffron italic" style={{ fontSize: `${CAPITAL_K}em` }}>
        Capital
      </span>
    </span>
  )
}

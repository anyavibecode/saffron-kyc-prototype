// Отложенное действие, которое отменяется, если экран закрылся раньше.
// Без этого «загрузка» или «проверка селфи» переключала экран уже после «Назад».

import { useCallback, useEffect, useRef } from "react"

export function useLater() {
  const timers = useRef<number[]>([])
  useEffect(() => {
    const list = timers.current
    return () => list.forEach((t) => window.clearTimeout(t))
  }, [])
  return useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }, [])
}

// Переходы флоу проверки: история экранов, шторки поверх экрана, выход по ✕,
// правка из шторки «Review and sign» с возвратом на неё, автосохранение данных.
// Логика — как у EmilyFlow (src/flows/emily/EmilyFlow.tsx), общая для James и Layla.

import { useCallback, useState } from "react"

/** Поля, которые нужны логике переходов: законченные шаги и подпись. */
export type KycDataBase = { done: number[]; signature: string | null; signatureReset: boolean }

export function useKycFlow<P extends string, S extends string, X extends string, D extends KycDataBase>({
  first,
  roots,
  review,
  exit,
  sheetHosts,
  initial,
}: {
  /** Первый экран (заставка). */
  first: P
  /** С этих экранов «назад» не ведёт: история начинается заново. */
  roots: readonly P[]
  /** Экран «Review and sign»: на него возвращает правка из шторки. */
  review: P
  /** Шторка выхода «Leave verification?». */
  exit: X
  /** Для каждой шторки — экраны, поверх которых она открывается; первый — по умолчанию. */
  sheetHosts: Record<S, readonly P[]>
  initial: () => D
}) {
  const [stack, setStack] = useState<P[]>([first])
  const [sheet, setSheet] = useState<S | null>(null)
  const [exitOpen, setExitOpen] = useState(false)
  const [fromReview, setFromReview] = useState(false)
  const [data, setData] = useState<D>(initial)

  const screen = stack[stack.length - 1] ?? first
  const isSheet = (id: string): id is S => id in sheetHosts

  const go = useCallback(
    (id: P | S | X) => {
      if (id === exit) {
        setExitOpen(true)
        return
      }
      setExitOpen(false)
      if (isSheet(id)) {
        const hosts = sheetHosts[id]
        setStack((s) => (hosts.includes(s[s.length - 1]!) ? s : [...s, hosts[0]!]))
        setSheet(id)
        return
      }
      const page = id as P
      setSheet(null)
      if (roots.includes(page)) setFromReview(false)
      // Тот же экран уже сверху (например, под закрытой шторкой) — второй раз в историю не кладём.
      setStack((s) => (roots.includes(page) ? [page] : s[s.length - 1] === page ? s : [...s, page]))
    },
    // sheetHosts, roots, exit — постоянные настройки флоу.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  /** Заменить верхний экран, не удлиняя историю (варианты одного экрана). */
  const replace = useCallback((id: P) => {
    setSheet(null)
    setStack((s) => [...s.slice(0, -1), id])
  }, [])

  const back = useCallback(() => {
    setSheet(null)
    setStack((s) => (s.length > 1 ? s.slice(0, -1) : s))
  }, [])

  /** Начать историю заново с экрана (после отправки). */
  const restart = useCallback((id: P) => {
    setSheet(null)
    setFromReview(false)
    setStack([id])
  }, [])

  const update = useCallback((patch: Partial<D> | ((d: D) => Partial<D>)) => {
    setData((d) => ({ ...d, ...(typeof patch === "function" ? patch(d) : patch) }))
  }, [])

  const complete = useCallback((step: number) => {
    setData((d) => (d.done.includes(step) ? d : { ...d, done: [...d.done, step].sort((a, b) => a - b) }))
  }, [])

  const next = useCallback(
    (id: P) => {
      if (!fromReview) return go(id)
      // Правка пришла из шторки проверки: возвращаемся на «Review and sign».
      setFromReview(false)
      setSheet(null)
      setStack((s) => {
        const i = s.lastIndexOf(review)
        return i >= 0 ? s.slice(0, i + 1) : [...s, review]
      })
    },
    [fromReview, go, review],
  )

  const editFromReview = useCallback((id: P) => {
    setSheet(null)
    // Данные под подписью правят — старая подпись больше не годится.
    setData((d) => (d.signature ? { ...d, signature: null, signatureReset: true } : d))
    setFromReview(true)
    setStack((s) => [...s, id])
  }, [])

  const current: P | S | X = exitOpen ? exit : (sheet ?? screen)

  return {
    screen,
    sheet,
    setSheet,
    exitOpen,
    setExitOpen,
    fromReview,
    data,
    update,
    complete,
    go,
    replace,
    back,
    restart,
    next,
    editFromReview,
    current,
    setStack,
  }
}

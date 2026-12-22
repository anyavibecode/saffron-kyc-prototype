// Форматы консоли офицера. В данных даты — ISO 8601, на экране — «21 Dec 2026».
// Дату и время берём из строки ISO как есть, без перевода в часовой пояс браузера:
// заявка из Нью-Йорка показывает нью-йоркское время, как в вайрфрейме.

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

function parts(iso: string) {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number)
  return { y: y!, m: m!, d: d! }
}

/** «14 Mar 1988» */
export function fmtDate(iso: string) {
  const { y, m, d } = parts(iso)
  return `${d} ${MONTHS[m - 1]} ${y}`
}

/** «21 Dec» */
export function fmtDay(iso: string) {
  const { m, d } = parts(iso)
  return `${d} ${MONTHS[m - 1]}`
}

/** «15:20» — время из строки ISO, если оно там есть. */
export function fmtTime(iso: string) {
  return iso.slice(11, 16)
}

/** «21 Dec, 15:20» */
export function fmtDayTime(iso: string) {
  return `${fmtDay(iso)}, ${fmtTime(iso)}`
}

/** «12,345» */
export function money(n: number) {
  return n.toLocaleString("en-US")
}

/** «USD 12,345» */
export function usd(n: number) {
  return `USD ${money(n)}`
}

/** ISO-день через n рабочих дней. Выходные в ОАЭ — суббота и воскресенье (SCREENS.md). */
export function addBusinessDays(iso: string, n: number) {
  const { y, m, d } = parts(iso)
  const date = new Date(Date.UTC(y, m - 1, d))
  let left = n
  while (left > 0) {
    date.setUTCDate(date.getUTCDate() + 1)
    const wd = date.getUTCDay()
    if (wd !== 0 && wd !== 6) left--
  }
  return date.toISOString().slice(0, 10)
}

/** Сравнение двух ISO-дней по дате, без времени. */
export function sameDay(a: string, b: string) {
  return a.slice(0, 10) === b.slice(0, 10)
}

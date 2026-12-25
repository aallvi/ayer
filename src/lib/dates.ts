/** Las fechas se manejan como 'YYYY-MM-DD' en hora local (nunca UTC). */
export type ISODate = string

const pad = (n: number) => String(n).padStart(2, '0')

export const toISO = (d: Date): ISODate =>
  `${String(d.getFullYear()).padStart(4, '0')}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export const fromISO = (iso: ISODate): Date => {
  const [y = 1970, m = 1, d = 1] = iso.split('-').map(Number)
  return new Date(y, m - 1, d, 12) // mediodía: evita saltos por cambio de hora
}

export const isISO = (v: unknown): v is ISODate =>
  typeof v === 'string' && /^[12]\d{3}-\d{2}-\d{2}$/.test(v) && toISO(fromISO(v)) === v

export const addDays = (iso: ISODate, n: number): ISODate => {
  const d = fromISO(iso)
  d.setDate(d.getDate() + n)
  return toISO(d)
}

/** Lunes de la semana que contiene la fecha. */
export const mondayOf = (iso: ISODate): ISODate => addDays(iso, -((fromISO(iso).getDay() + 6) % 7))

export const weekDays = (monday: ISODate): ISODate[] =>
  Array.from({ length: 7 }, (_, i) => addDays(monday, i))

const format = (options: Intl.DateTimeFormatOptions) => {
  const f = new Intl.DateTimeFormat('es', options)
  return (iso: ISODate) => f.format(fromISO(iso))
}

export const weekdayName = format({ weekday: 'long' })
export const weekdayShort = format({ weekday: 'short' })
export const monthName = format({ month: 'long' })
export const monthYear = format({ month: 'long', year: 'numeric' })
export const longDate = format({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
export const dayNumber = (iso: ISODate) => fromISO(iso).getDate()
export const yearOf = (iso: ISODate) => fromISO(iso).getFullYear()

export const relativeDay = (iso: ISODate, today: ISODate): string | null => {
  if (iso === today) return 'Hoy'
  if (iso === addDays(today, -1)) return 'Ayer'
  if (iso === addDays(today, -2)) return 'Anteayer'
  return null
}

export const weekRange = (monday: ISODate): string => {
  const sunday = addDays(monday, 6)
  const start =
    monthName(monday) === monthName(sunday)
      ? `${dayNumber(monday)}`
      : `${dayNumber(monday)} de ${monthName(monday)}`
  return `${start} al ${dayNumber(sunday)} de ${monthName(sunday)}`
}

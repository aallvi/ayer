import { addDays, dayNumber, mondayOf, weekDays, weekdayName, type ISODate } from './dates'
import { recentDates, type Entries } from './entries'
import { formatAverage, scoreWord, type Mood } from './score'

export interface Summary {
  dates: ISODate[]
  recorded: ISODate[]
  average: number | null
  best: ISODate | null
  worst: ISODate | null
  moods: { mood: Mood; count: number }[]
}

export const summarize = (entries: Entries, dates: ISODate[]): Summary => {
  const recorded = dates.filter((d) => entries[d])
  const scored = recorded.filter((d) => entries[d]!.score !== null)
  const scoreOf = (d: ISODate) => entries[d]!.score!
  const average = scored.length
    ? scored.reduce((sum, d) => sum + scoreOf(d), 0) / scored.length
    : null
  const byScore = [...scored].sort((a, b) => scoreOf(b) - scoreOf(a))
  const best = byScore[0] ?? null
  const last = byScore.at(-1) ?? null
  const worst = best && last && scoreOf(last) < scoreOf(best) ? last : null

  const counts = new Map<Mood, number>()
  for (const d of recorded)
    for (const m of entries[d]!.moods) counts.set(m, (counts.get(m) ?? 0) + 1)
  const moods = [...counts]
    .map(([mood, count]) => ({ mood, count }))
    .sort((a, b) => b.count - a.count)

  return { dates, recorded, average, best, worst, moods }
}

export const excerpt = (text: string, max = 90): string => {
  const clean = text.trim().replace(/\s+/g, ' ')
  if (clean.length <= max) return clean
  const cut = clean.slice(0, max)
  const space = cut.lastIndexOf(' ')
  return `${(space > max / 2 ? cut.slice(0, space) : cut).replace(/[.,;:]$/, '')}…`
}

/** Relato de la semana armado con reglas, sin conexión ni IA. */
export const weekStory = (entries: Entries, monday: ISODate): string[] => {
  const s = summarize(entries, weekDays(monday))
  if (!s.recorded.length) return ['No escribiste nada esta semana.']
  const lines: string[] = []

  const n = s.recorded.length
  const count = n === 7 ? 'Escribiste todos los días' : `Escribiste ${n} de 7 días`
  lines.push(
    s.average === null
      ? `${count}, sin ponerles nota.`
      : `${count} y tu promedio fue ${formatAverage(s.average)}: ${scoreWord(s.average).toLowerCase()}.`,
  )

  const describe = (d: ISODate) => {
    const text = excerpt(entries[d]!.text)
    return `${weekdayName(d)} ${dayNumber(d)}, con un ${entries[d]!.score}${text ? `: «${text}»` : '.'}`
  }
  if (s.best && s.worst) {
    lines.push(`Tu mejor día fue el ${describe(s.best)}`)
    lines.push(`El más bajo fue el ${describe(s.worst)}`)
  }

  if (s.moods.length) {
    const top = s.moods.slice(0, 2).map((m) => m.mood.toLowerCase())
    lines.push(`Lo que más sentiste: ${top.join(' y ')}.`)
  }

  const previous = summarize(entries, weekDays(addDays(monday, -7))).average
  if (s.average !== null && previous !== null) {
    const diff = s.average - previous
    const prev = formatAverage(previous)
    lines.push(
      Math.abs(diff) < 0.3
        ? `Fue parecida a la semana anterior (${prev}).`
        : `Fue ${diff > 0 ? 'mejor' : 'peor'} que la semana anterior (${prev}).`,
    )
  }
  return lines
}

/** Lunes de las semanas ya terminadas que tienen algo escrito, de reciente a antigua. */
export const closedWeeks = (entries: Entries, today: ISODate): ISODate[] => {
  const current = mondayOf(today)
  return [...new Set(recentDates(entries).map(mondayOf))].filter((m) => m < current)
}

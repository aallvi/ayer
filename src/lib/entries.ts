import { isISO, longDate, type ISODate } from './dates'
import { MOODS, type Mood } from './score'

export interface Entry {
  text: string
  score: number | null
  moods: Mood[]
  updatedAt: number
}
export type Entries = Record<ISODate, Entry>

export const isEmpty = (e: Pick<Entry, 'text' | 'score' | 'moods'>) =>
  !e.text.trim() && e.score === null && e.moods.length === 0

export const recentDates = (entries: Entries): ISODate[] => Object.keys(entries).sort().reverse()

const normalize = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
const words = (s: string) => normalize(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean)

/** Busca en texto, ánimo y fecha: "10 de dic" y "familia" funcionan igual. */
export const searchEntries = (entries: Entries, query: string): ISODate[] => {
  const tokens = words(query)
  if (!tokens.length) return []
  return recentDates(entries).filter((date) => {
    const e = entries[date]!
    const haystack = words(`${longDate(date)} ${e.text} ${e.moods.join(' ')}`)
    return tokens.every((t) =>
      haystack.some((w) => (/^\d+$/.test(t) ? w === t : w.startsWith(t))),
    )
  })
}

/** Valida un día que viene de fuera (respaldo o nube); null si está vacío. */
export const parseEntry = (v: Partial<Record<keyof Entry, unknown>>): Entry | null => {
  const entry: Entry = {
    text: typeof v.text === 'string' ? v.text : '',
    score:
      typeof v.score === 'number' && Number.isInteger(v.score) && v.score >= 1 && v.score <= 10
        ? v.score
        : null,
    moods: Array.isArray(v.moods) ? MOODS.filter((m) => (v.moods as unknown[]).includes(m)) : [],
    updatedAt: typeof v.updatedAt === 'number' ? v.updatedAt : Date.now(),
  }
  return isEmpty(entry) ? null : entry
}

/** Lee un respaldo exportado. Lanza un error si el archivo no sirve. */
export const parseBackup = (json: string): Entries => {
  const data: unknown = JSON.parse(json)
  const raw = (data as { entries?: unknown } | null)?.entries
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('Formato inválido')
  const result: Entries = {}
  for (const [date, value] of Object.entries(raw)) {
    if (!isISO(date) || !value || typeof value !== 'object') continue
    const entry = parseEntry(value)
    if (entry) result[date] = entry
  }
  return result
}

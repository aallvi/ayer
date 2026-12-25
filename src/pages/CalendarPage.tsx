import { useState } from 'react'
import { DayLeaf } from '../components/DayLeaf'
import { DayRow } from '../components/DayRow'
import { LeftIcon, RightIcon } from '../components/icons'
import { ButtonLink, IconButton } from '../components/ui'
import { useToday } from '../hooks'
import { addDays, dayNumber, fromISO, longDate, mondayOf, monthYear, toISO, weekDays, weekdayShort, type ISODate } from '../lib/dates'
import { searchEntries } from '../lib/entries'
import { formatAverage, scoreStyle } from '../lib/score'
import { summarize } from '../lib/summary'
import { useStore } from '../store'

const MAX_RESULTS = 50
const shiftMonth = (first: ISODate, n: number) => {
  const d = fromISO(first)
  return toISO(new Date(d.getFullYear(), d.getMonth() + n, 1, 12))
}

export default function CalendarPage() {
  const entries = useStore((s) => s.entries)
  const today = useToday()
  const [selected, setSelected] = useState(today)
  const [month, setMonth] = useState(() => shiftMonth(today, 0))
  const [query, setQuery] = useState('')

  const days: ISODate[] = []
  for (let d = month; d.slice(0, 7) === month.slice(0, 7); d = addDays(d, 1)) days.push(d)
  const offset = (fromISO(month).getDay() + 6) % 7
  const summary = summarize(entries, days)
  const results = searchEntries(entries, query)

  return (
    <div className="space-y-6">
      <h1 className="heading text-3xl">¿Qué hice ese día?</h1>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label="Buscar en tus días"
        placeholder="Busca «10 de dic» o «familia»"
        className="w-full rounded-md border border-line bg-surface px-4 py-3 text-lg placeholder:text-muted"
      />

      {query.trim() ? (
        <section aria-live="polite">
          <p className="text-muted">
            {results.length === 0
              ? 'Ningún día coincide. Prueba con otra palabra o fecha.'
              : `${results.length} ${results.length === 1 ? 'día encontrado' : 'días encontrados'}${results.length > MAX_RESULTS ? `, se muestran los ${MAX_RESULTS} más recientes` : ''}`}
          </p>
          <ul>
            {results.slice(0, MAX_RESULTS).map((d) => (
              <DayRow key={d} date={d} today={today} entry={entries[d]!} />
            ))}
          </ul>
        </section>
      ) : (
        <div className="grid items-start gap-8 md:grid-cols-2">
          <section>
            <div className="mb-3 flex items-center justify-between">
              <IconButton label="Mes anterior" onClick={() => setMonth(shiftMonth(month, -1))}><LeftIcon /></IconButton>
              <div className="text-center">
                <h2 className="heading text-xl">{monthYear(month)}</h2>
                <p className="text-sm text-muted">
                  {summary.average === null ? 'Sin notas' : `Promedio ${formatAverage(summary.average)}`}
                </p>
              </div>
              <IconButton
                label="Mes siguiente"
                disabled={shiftMonth(month, 1) > today}
                onClick={() => setMonth(shiftMonth(month, 1))}
              >
                <RightIcon />
              </IconButton>
            </div>
            <div className="grid grid-cols-7 gap-1">
              {weekDays(mondayOf(today)).map((d) => (
                <span key={d} className="pb-1 text-center text-sm text-muted">{weekdayShort(d)}</span>
              ))}
              {days.map((d, i) => {
                const entry = entries[d]
                return (
                  <button
                    key={d}
                    type="button"
                    disabled={d > today}
                    onClick={() => setSelected(d)}
                    aria-pressed={d === selected}
                    aria-label={`${longDate(d)}${entry ? (entry.score === null ? ', escrito sin nota' : `, nota ${entry.score}`) : ''}`}
                    className={`numeral grid aspect-square place-items-center text-2xl disabled:opacity-30 ${
                      d === selected ? 'outline-3 outline-offset-1 outline-fg' : ''
                    } ${entry ? '' : 'text-muted!'}`}
                    style={{
                      ...scoreStyle(entry?.score),
                      ...(entry ? {} : { backgroundColor: 'transparent' }),
                      ...(i === 0 ? { gridColumnStart: offset + 1 } : {}),
                    }}
                  >
                    {dayNumber(d)}
                  </button>
                )
              })}
            </div>
          </section>
          <section aria-live="polite" className="space-y-3">
            <DayLeaf date={selected} today={today} entry={entries[selected]} />
            <ButtonLink to={`/dia/${selected}`} variant="secondary">
              {entries[selected] ? 'Editar este día' : 'Escribir este día'}
            </ButtonLink>
          </section>
        </div>
      )}
    </div>
  )
}

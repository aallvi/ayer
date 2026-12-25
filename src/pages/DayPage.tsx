import { Navigate, useNavigate, useParams } from 'react-router'
import { DayLeaf } from '../components/DayLeaf'
import { LeftIcon, RightIcon } from '../components/icons'
import { Button, IconButton } from '../components/ui'
import { useToday } from '../hooks'
import { addDays, dayNumber, isISO, longDate, mondayOf, weekDays, weekdayShort, type ISODate } from '../lib/dates'
import { MOODS, SCORES, scoreStyle, scoreWord, type Mood } from '../lib/score'
import { useStore } from '../store'
import { useSync } from '../sync'

export default function DayPage() {
  const params = useParams()
  const navigate = useNavigate()
  const today = useToday()
  const { entries, dirty, updateEntry, removeEntry } = useStore()
  const signedIn = useSync((s) => s.email !== null)

  if (params.date && (!isISO(params.date) || params.date > today)) return <Navigate to="/dia" replace />

  const date = params.date ?? today
  const entry = entries[date]
  const score = entry?.score ?? null
  const moods = entry?.moods ?? []
  const go = (d: ISODate) => navigate(`/dia/${d > today ? today : d}`, { replace: true })

  const toggleMood = (mood: Mood) =>
    updateEntry(date, {
      moods: moods.includes(mood) ? moods.filter((m) => m !== mood) : [...moods, mood],
    })

  const remove = () => {
    if (confirm(`¿Borrar lo que escribiste el ${longDate(date)}? No se puede deshacer.`)) removeEntry(date)
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="sr-only">Escribir el día</h1>

      <div>
        <div className="flex items-center gap-1">
          <IconButton label="Semana anterior" onClick={() => go(addDays(date, -7))}><LeftIcon /></IconButton>
          <ol className="flex flex-1 gap-1">
            {weekDays(mondayOf(date)).map((d) => (
              <li key={d} className="min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => go(d)}
                  disabled={d > today}
                  aria-current={d === date ? 'date' : undefined}
                  aria-label={longDate(d)}
                  className={`w-full border-b-4 pb-1.5 pt-1 text-center text-sm leading-tight disabled:opacity-35 ${
                    d === date ? 'border-fg' : 'border-transparent hover:border-line'
                  }`}
                >
                  {weekdayShort(d)}
                  <span
                    className="numeral mx-auto mt-1 grid h-9 w-full max-w-11 place-items-center text-xl"
                    style={scoreStyle(entries[d]?.score)}
                  >
                    {dayNumber(d)}
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <IconButton
            label="Semana siguiente"
            disabled={mondayOf(date) === mondayOf(today)}
            onClick={() => go(addDays(date, 7))}
          >
            <RightIcon />
          </IconButton>
        </div>
        <label className="mt-3 flex items-center justify-center gap-2 text-sm text-muted">
          Ir a otra fecha
          <input
            type="date"
            value={date}
            max={today}
            onChange={(e) => isISO(e.target.value) && go(e.target.value)}
            className="rounded-md border border-line bg-surface px-2 py-1.5 text-base text-fg"
          />
        </label>
      </div>

      <DayLeaf date={date} today={today} entry={entry}>
        <textarea
          key={date}
          aria-label={`Qué hiciste el ${longDate(date)}`}
          value={entry?.text ?? ''}
          onChange={(e) => updateEntry(date, { text: e.target.value })}
          placeholder="Conocí a una persona nueva, vi a mi familia, empecé algo nuevo…"
          rows={4}
          className="block w-full resize-none text-lg leading-relaxed outline-offset-8 [field-sizing:content] min-h-32 placeholder:text-current placeholder:opacity-70 focus-visible:outline-current"
        />
      </DayLeaf>

      <fieldset>
        <legend className="heading mb-3 text-xl">
          ¿Qué nota le pones?{score !== null && ` ${scoreWord(score)}`}
        </legend>
        <div className="flex">
          {SCORES.map((n) => (
            <label
              key={n}
              style={scoreStyle(n)}
              className={`numeral relative grid h-14 flex-1 place-items-center text-2xl transition-transform ${
                score === n ? 'z-1 -translate-y-2 shadow-[0_8px_0_var(--fg)]' : ''
              }`}
            >
              <input
                type="radio"
                name="score"
                className="sr-only"
                checked={score === n}
                onChange={() => updateEntry(date, { score: n })}
                aria-label={`${n}, ${scoreWord(n)}`}
              />
              {n}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="heading mb-3 text-xl">¿Qué sentiste?</legend>
        <div className="flex flex-wrap gap-2">
          {MOODS.map((m) => (
            <label
              key={m}
              className="relative rounded-full border border-line bg-surface px-4 py-2 has-checked:border-fg has-checked:bg-fg has-checked:text-bg"
            >
              <input type="checkbox" className="sr-only" checked={moods.includes(m)} onChange={() => toggleMood(m)} />
              {m}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <Button onClick={() => navigate('/')}>Listo</Button>
        {entry && <Button variant="secondary" onClick={remove}>Borrar día</Button>}
        <p className="text-sm text-muted">{entry ? (signedIn && !dirty[date] ? 'Guardado en tu cuenta.' : 'Guardado en este dispositivo.') : 'Se guarda solo mientras escribes.'}</p>
      </div>
    </div>
  )
}

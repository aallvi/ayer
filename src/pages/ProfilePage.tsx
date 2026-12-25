import { Link } from 'react-router'
import { DayLeaf } from '../components/DayLeaf'
import { DayRow } from '../components/DayRow'
import { ButtonLink, Section } from '../components/ui'
import { WeekBars } from '../components/WeekBars'
import { useToday } from '../hooks'
import { addDays, mondayOf, weekRange } from '../lib/dates'
import { recentDates } from '../lib/entries'
import { formatAverage, scoreStyle, scoreWord } from '../lib/score'
import { closedWeeks, summarize } from '../lib/summary'
import { useStore } from '../store'

export default function ProfilePage() {
  const { name, entries, lastSeenWeek } = useStore()
  const today = useToday()
  const yesterday = addDays(today, -1)
  const recent = recentDates(entries)
  const lastSeven = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6))
  const week = summarize(entries, lastSeven)
  const weeks = closedWeeks(entries, today)
  const lastMonday = addDays(mondayOf(today), -7)
  const newSummary = weeks[0] === lastMonday && (lastSeenWeek ?? '') < lastMonday
  const total = recent.length

  return (
    <div className="space-y-8">
      <header className="flex items-center gap-4">
        <span
          className="numeral grid size-14 shrink-0 place-items-center rounded-full text-3xl"
          style={scoreStyle(week.average)}
          aria-hidden="true"
        >
          {name.trim().charAt(0).toUpperCase() || '?'}
        </span>
        <div className="min-w-0">
          <h1 className="heading truncate text-3xl">{name.trim() || 'Tu perfil'}</h1>
          <p className="text-muted">
            {name.trim() ? (
              total === 0 ? 'Aún no escribes ningún día' : `${total} ${total === 1 ? 'día escrito' : 'días escritos'}`
            ) : (
              <Link to="/ajustes" className="underline">Agrega tu nombre</Link>
            )}
          </p>
        </div>
      </header>

      {newSummary && (
        <Link
          to={`/semana/${lastMonday}`}
          className="block bg-fg px-5 py-4 text-bg hover:opacity-90"
        >
          <span className="heading block text-xl">Tu resumen semanal está listo</span>
          Mira cómo te fue del {weekRange(lastMonday)}
        </Link>
      )}

      <div className="grid gap-10 md:grid-cols-[3fr_2fr]">
        <div className="space-y-3">
          <DayLeaf date={yesterday} today={today} entry={entries[yesterday]}>
            {entries[yesterday] ? undefined : (
              <p className="text-lg">¿Qué hiciste ayer? Escríbelo antes de que se te olvide.</p>
            )}
          </DayLeaf>
          <div className="flex flex-wrap gap-3">
            <ButtonLink to={`/dia/${yesterday}`} variant={entries[yesterday] ? 'secondary' : 'primary'}>
              {entries[yesterday] ? 'Editar ayer' : 'Escribir ayer'}
            </ButtonLink>
            <ButtonLink to={`/dia/${today}`} variant={entries[yesterday] && !entries[today] ? 'primary' : 'secondary'}>
              {entries[today] ? 'Editar hoy' : 'Escribir hoy'}
            </ButtonLink>
          </div>
        </div>

        <Section title="Últimos 7 días">
          <p className="mb-4 text-muted">
            {week.average === null
              ? 'Ponle nota a un día para ver tu promedio.'
              : `Promedio ${formatAverage(week.average)}, ${scoreWord(week.average).toLowerCase()}.`}
          </p>
          <WeekBars dates={lastSeven} entries={entries} today={today} />
        </Section>
      </div>

      <div className="grid gap-10 md:grid-cols-[3fr_2fr]">
        <Section title="Días recientes">
          {recent.length ? (
            <ul>
              {recent.slice(0, 6).map((d) => (
                <DayRow key={d} date={d} today={today} entry={entries[d]!} />
              ))}
            </ul>
          ) : (
            <p className="text-muted">Aquí aparecerán los días que escribas.</p>
          )}
        </Section>
        <Section title="Resúmenes semanales">
          {weeks.length ? (
            <ul>
              {weeks.slice(0, 8).map((m) => (
                <li key={m}>
                  <Link to={`/semana/${m}`} className="block border-b border-line py-3 font-semibold hover:underline">
                    {weekRange(m)}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted">Cada lunes tendrás el resumen de la semana que terminó.</p>
          )}
        </Section>
      </div>
    </div>
  )
}

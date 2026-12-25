import { Link } from 'react-router'
import { Account } from '../components/Account'
import { Avatar } from '../components/Avatar'
import { DayLeaf } from '../components/DayLeaf'
import { DayRow } from '../components/DayRow'
import { ButtonLink, Section } from '../components/ui'
import { WeekBars } from '../components/WeekBars'
import { useToday } from '../hooks'
import { addDays, mondayOf, weekRange } from '../lib/dates'
import { recentDates } from '../lib/entries'
import { formatAverage, scoreWord } from '../lib/score'
import { closedWeeks, summarize } from '../lib/summary'
import { useStore } from '../store'
import { useSync } from '../sync'

export default function ProfilePage() {
  const { name, entries, lastSeenWeek, setName } = useStore()
  const { ready, email, photo } = useSync()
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
        <h1 className="sr-only">Tu perfil</h1>
        <Avatar key={photo} photo={photo} name={name} score={week.average} />
        <div className="min-w-0 flex-1">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={40}
            aria-label="Tu nombre"
            autoComplete="given-name"
            placeholder="Escribe tu nombre"
            className="heading w-full max-w-md truncate border-b border-line bg-transparent text-3xl placeholder:text-muted hover:border-fg"
          />
          <p className="text-muted">
            {total === 0 ? 'Aún no escribes ningún día' : `${total} ${total === 1 ? 'día escrito' : 'días escritos'}`}
          </p>
        </div>
      </header>

      {ready && !email && <Account />}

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

      {email && (
        <Section title="Tu cuenta">
          <Account />
        </Section>
      )}
    </div>
  )
}

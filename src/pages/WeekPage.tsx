import { useEffect } from 'react'
import { Navigate, useParams } from 'react-router'
import { DayRow } from '../components/DayRow'
import { ButtonLink, Section } from '../components/ui'
import { WeekBars } from '../components/WeekBars'
import { useToday } from '../hooks'
import { isISO, mondayOf, weekDays, weekRange } from '../lib/dates'
import { formatAverage, scoreStyle } from '../lib/score'
import { summarize, weekStory } from '../lib/summary'
import { useStore } from '../store'

export default function WeekPage() {
  const { monday = '' } = useParams()
  const today = useToday()
  const { entries, markWeekSeen } = useStore()
  const valid = isISO(monday) && mondayOf(monday) === monday && monday < mondayOf(today)

  useEffect(() => {
    if (valid) markWeekSeen(monday)
  }, [valid, monday, markWeekSeen])

  if (!valid) return <Navigate to="/" replace />

  const days = weekDays(monday)
  const summary = summarize(entries, days)

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <h1 className="heading text-3xl">Semana del {weekRange(monday)}</h1>
      <div className="leaf px-5 pb-6 pt-9 sm:px-8" style={scoreStyle(summary.average)}>
        {summary.average !== null && (
          <p className="mb-6 flex items-end gap-4">
            <span className="numeral text-[8.5rem]">{formatAverage(summary.average)}</span>
            <span className="heading pb-1 text-xl leading-tight">promedio de la semana</span>
          </p>
        )}
        <div className="max-w-prose space-y-3 text-lg leading-relaxed [overflow-wrap:anywhere]">
          {weekStory(entries, monday).map((line) => <p key={line}>{line}</p>)}
        </div>
      </div>
      <WeekBars dates={days} entries={entries} today={today} />
      {summary.recorded.length > 0 && (
        <Section title="Lo que hiciste">
          <ul>
            {summary.recorded.map((d) => <DayRow key={d} date={d} today={today} entry={entries[d]!} />)}
          </ul>
        </Section>
      )}
      <ButtonLink to="/" variant="secondary">Volver al perfil</ButtonLink>
    </div>
  )
}

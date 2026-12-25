import type { ReactNode } from 'react'
import { dayNumber, monthName, relativeDay, weekdayName, yearOf, type ISODate } from '../lib/dates'
import type { Entry } from '../lib/entries'
import { scoreStyle, scoreWord } from '../lib/score'

interface Props {
  date: ISODate
  today: ISODate
  entry?: Entry
  children?: ReactNode
}

/** La hoja del día, teñida por su nota. */
export function DayLeaf({ date, today, entry, children }: Props) {
  const relative = relativeDay(date, today)
  const score = entry?.score ?? null
  return (
    <article className="leaf px-5 pb-6 pt-9 sm:px-8" style={scoreStyle(score)}>
      <header className="flex items-end gap-4">
        <span className="numeral text-[8.5rem] sm:text-[11rem]">{dayNumber(date)}</span>
        <div className="min-w-0 pb-1 leading-tight">
          {relative && <p className="heading text-2xl">{relative}</p>}
          <p className={relative ? '' : 'heading text-2xl'}>{weekdayName(date)}</p>
          <p>
            {monthName(date)} {yearOf(date) !== yearOf(today) && yearOf(date)}
          </p>
          {score !== null && (
            <p className="mt-2 font-bold">
              {score} de 10, {scoreWord(score).toLowerCase()}
            </p>
          )}
        </div>
      </header>
      <div className="mt-6">
        {children ?? (
          <>
            <p className="max-w-prose whitespace-pre-wrap text-lg leading-relaxed [overflow-wrap:anywhere]">
              {entry?.text.trim() || 'No escribiste nada este día.'}
            </p>
            {!!entry?.moods.length && <p className="mt-4 font-semibold">{entry.moods.join(', ')}</p>}
          </>
        )}
      </div>
    </article>
  )
}

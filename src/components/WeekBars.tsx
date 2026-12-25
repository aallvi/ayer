import { Link } from 'react-router'
import { dayNumber, longDate, weekdayShort, type ISODate } from '../lib/dates'
import type { Entries } from '../lib/entries'
import { scoreStyle } from '../lib/score'

/** Siete días como columnas: más alta y verde, mejor nota. */
export function WeekBars({ dates, entries, today }: { dates: ISODate[]; entries: Entries; today: ISODate }) {
  return (
    <ol className="flex gap-1.5">
      {dates.map((date) => {
        const score = entries[date]?.score ?? null
        const label = `${longDate(date)}: ${score === null ? 'sin nota' : `nota ${score}`}`
        const content = (
          <>
            <span className="flex h-36 items-end">
              <span
                className={`numeral flex w-full justify-center pt-2.5 text-2xl ${score === null ? 'border-t-2 border-line' : ''}`}
                style={score === null ? { height: 0 } : { ...scoreStyle(score), height: `${22 + score * 7.8}%` }}
              >
                {score}
              </span>
            </span>
            <span className="mt-2 block text-center text-sm leading-tight text-muted">
              {weekdayShort(date)}
              <span className="block font-semibold text-fg">{dayNumber(date)}</span>
            </span>
          </>
        )
        return (
          <li key={date} className="min-w-0 flex-1">
            {date > today ? (
              <div className="opacity-50">{content}</div>
            ) : (
              <Link to={`/dia/${date}`} aria-label={label} className="block">
                {content}
              </Link>
            )}
          </li>
        )
      })}
    </ol>
  )
}

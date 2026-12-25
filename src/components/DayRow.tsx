import { Link } from 'react-router'
import { dayNumber, monthName, relativeDay, weekdayName, yearOf, type ISODate } from '../lib/dates'
import type { Entry } from '../lib/entries'
import { scoreStyle } from '../lib/score'

/** Un día en una lista: nota a color, fecha y texto. */
export function DayRow({ date, today, entry }: { date: ISODate; today: ISODate; entry: Entry }) {
  const day = relativeDay(date, today) ?? weekdayName(date)
  const year = yearOf(date) === yearOf(today) ? '' : ` de ${yearOf(date)}`
  return (
    <li>
      <Link to={`/dia/${date}`} className="group flex gap-4 border-b border-line py-3">
        <span
          className="numeral grid size-12 shrink-0 place-items-center text-2xl"
          style={scoreStyle(entry.score)}
          aria-label={entry.score === null ? 'Sin nota' : `Nota ${entry.score}`}
        >
          {entry.score ?? '?'}
        </span>
        <span className="min-w-0">
          <span className="block font-semibold group-hover:underline">
            <span className="inline-block first-letter:uppercase">{day}</span>, {dayNumber(date)} de{' '}
            {monthName(date)}
            {year}
          </span>
          <span className="line-clamp-2 text-muted [overflow-wrap:anywhere]">
            {entry.text.trim() || entry.moods.join(', ') || 'Solo pusiste la nota.'}
          </span>
        </span>
      </Link>
    </li>
  )
}

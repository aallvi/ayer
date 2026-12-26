import { addDays, toISO, type ISODate } from './dates'

export type Reminder = 'night' | 'morning'

/** `id` identifica la notificación en Android: no cambiarlo. */
export const REMINDERS: Record<Reminder, { id: number; hour: number; label: string; hint: string; body: string }> = {
  night: {
    id: 1, hour: 22, label: 'En la noche', hint: 'Cerca de las 22:00, para anotar tu día',
    body: 'Recuerda anotar cómo estuvo tu día.',
  },
  morning: {
    id: 2, hour: 10, label: 'En la mañana', hint: 'Cerca de las 10:00, para anotar el día anterior',
    body: 'Recuerda anotar cómo estuvo tu día de ayer.',
  },
}

/** Día que se abre al tocar el recordatorio. El de la noche puede tocarse pasada la medianoche. */
export const reminderDay = (id: number, now: Date): ISODate => {
  const today = toISO(now)
  const sameNight = id === REMINDERS.night.id && now.getHours() >= REMINDERS.night.hour
  return sameNight ? today : addDays(today, -1)
}

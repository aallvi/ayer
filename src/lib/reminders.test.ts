import { expect, it } from 'vitest'
import { reminderDay, REMINDERS } from './reminders'

const { night, morning } = REMINDERS

it('la noche abre el día que termina, aunque se toque después de medianoche', () => {
  expect(reminderDay(night.id, new Date(2026, 11, 31, 22, 5))).toBe('2026-12-31')
  expect(reminderDay(night.id, new Date(2027, 0, 1, 0, 30))).toBe('2026-12-31')
})
it('la mañana abre el día anterior', () => {
  expect(reminderDay(morning.id, new Date(2027, 0, 1, 10, 0))).toBe('2026-12-31')
  expect(reminderDay(morning.id, new Date(2027, 0, 1, 23, 0))).toBe('2026-12-31')
})

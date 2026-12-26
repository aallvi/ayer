import { useEffect, useState } from 'react'
import { REMINDERS, type Reminder } from '../lib/reminders'
import { askPermission, checkPermission, type Permission } from '../native'
import { useStore } from '../store'
import { Button } from './ui'

export const Reminders = () => {
  const { reminders, setReminder } = useStore()
  const [permission, setPermission] = useState<Permission>('granted')

  useEffect(() => {
    const check = () => void checkPermission().then(setPermission)
    check()
    document.addEventListener('visibilitychange', check)
    return () => document.removeEventListener('visibilitychange', check)
  }, [])

  const toggle = async (reminder: Reminder, on: boolean) => {
    setReminder(reminder, on)
    if (on && permission !== 'granted') setPermission(await askPermission())
  }
  const blocked = permission !== 'granted' && (reminders.night || reminders.morning)

  return (
    <>
      <ul className="divide-y divide-line rounded-md border border-line bg-surface">
        {(Object.keys(REMINDERS) as Reminder[]).map((r) => (
          <li key={r}>
            <label className="relative flex items-center justify-between gap-4 px-4 py-3">
              <span>
                <span className="block font-semibold">{REMINDERS[r].label}</span>
                <span className="text-sm text-muted">{REMINDERS[r].hint}</span>
              </span>
              <input
                type="checkbox" role="switch" className="peer sr-only"
                checked={reminders[r]} onChange={(e) => void toggle(r, e.target.checked)}
              />
              <span
                aria-hidden="true"
                className="h-7 w-12 shrink-0 rounded-full border border-muted p-0.5 transition-colors after:block after:size-5.5 after:rounded-full after:bg-muted after:transition-transform peer-checked:border-fg peer-checked:bg-fg peer-checked:after:translate-x-5 peer-checked:after:bg-bg"
              />
            </label>
          </li>
        ))}
      </ul>
      <div role="status" className="mt-4 space-y-3 empty:hidden">
        {blocked && (
          <p className="font-semibold">
            Tu teléfono tiene bloqueadas las notificaciones de Ayer.
            {permission === 'denied' && ' Actívalas en los ajustes del teléfono: Aplicaciones, Ayer, Notificaciones.'}
          </p>
        )}
        {blocked && permission !== 'denied' && (
          <Button variant="secondary" onClick={() => void askPermission().then(setPermission)}>
            Permitir notificaciones
          </Button>
        )}
      </div>
    </>
  )
}

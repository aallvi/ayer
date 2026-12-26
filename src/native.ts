import { App } from '@capacitor/app'
import { Browser } from '@capacitor/browser'
import { Capacitor } from '@capacitor/core'
import { LocalNotifications, type PermissionStatus } from '@capacitor/local-notifications'
import { reminderDay, REMINDERS, type Reminder } from './lib/reminders'
import { useStore } from './store'
import { finishSignIn } from './sync'

/** true dentro de la app Android; false en la web. */
export const isNative = Capacitor.isNativePlatform()

export type Permission = PermissionStatus['display']
export const checkPermission = async (): Promise<Permission> =>
  (await LocalNotifications.checkPermissions()).display
export const askPermission = async (): Promise<Permission> => {
  const { display } = await LocalNotifications.requestPermissions()
  await applyReminders()
  return display
}

const schedule = async () => {
  await LocalNotifications.cancel({ notifications: Object.values(REMINDERS).map(({ id }) => ({ id })) })
  if ((await checkPermission()) !== 'granted') return
  const { reminders } = useStore.getState()
  const active = (Object.keys(REMINDERS) as Reminder[]).filter((r) => reminders[r])
  if (!active.length) return
  await LocalNotifications.schedule({
    notifications: active.map((r) => ({
      id: REMINDERS[r].id,
      title: 'Ayer',
      body: REMINDERS[r].body,
      schedule: { on: { hour: REMINDERS[r].hour, minute: 0, second: 0 }, allowWhileIdle: true },
      // Exacta exigiría un permiso especial de alarmas. Así Android puede atrasarla (hasta 1 h).
      isExactNotification: false,
    })),
  })
}

// Una a la vez, para que activar y desactivar rápido no se crucen.
let queue: Promise<void> = Promise.resolve()
/** Deja programados en el teléfono solo los recordatorios activos. */
export const applyReminders = () =>
  (queue = queue.then(schedule).catch((e: unknown) => console.error('No se pudo programar', e)))

let started = false
export const startNative = (navigate: (path: string) => void) => {
  if (!isNative || started) return
  started = true

  void App.addListener('backButton', ({ canGoBack }) => {
    if (canGoBack) window.history.back()
    else void App.minimizeApp()
  })
  void App.addListener('appUrlOpen', ({ url }) => {
    void Browser.close()
    void finishSignIn(url)
  })
  void LocalNotifications.addListener('localNotificationActionPerformed', ({ notification }) =>
    navigate(`/dia/${reminderDay(notification.id, new Date())}`),
  )

  useStore.subscribe((s, prev) => {
    if (s.reminders !== prev.reminders) void applyReminders()
  })
  // Al volver puede haber cambiado el permiso o la zona horaria.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void applyReminders()
  })
  void checkPermission().then((permission) => {
    const { night, morning } = useStore.getState().reminders
    if (permission === 'prompt' && (night || morning)) void askPermission()
    else void applyReminders()
  })
}

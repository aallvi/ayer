import { Reminders } from '../components/Reminders'
import { Section } from '../components/ui'
import { isNative } from '../native'
import { useStore, type Theme } from '../store'

const THEMES: { value: Theme; label: string }[] = [
  { value: 'system', label: 'Automático' },
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Oscuro' },
]

export default function SettingsPage() {
  const { theme, setTheme } = useStore()

  return (
    <div className="mx-auto max-w-2xl space-y-10">
      <h1 className="heading text-3xl">Ajustes</h1>

      <Section title="Apariencia">
        <div role="radiogroup" aria-label="Apariencia" className="flex rounded-md border border-line bg-surface p-1">
          {THEMES.map(({ value, label }) => (
            <label key={value} className="relative flex-1 rounded-sm py-2.5 text-center has-checked:bg-fg has-checked:text-bg">
              <input
                type="radio" name="theme" className="sr-only"
                checked={theme === value} onChange={() => setTheme(value)}
              />
              {label}
            </label>
          ))}
        </div>
      </Section>

      {isNative && (
        <Section title="Notificaciones">
          <Reminders />
        </Section>
      )}

      <a href={`${import.meta.env.BASE_URL}privacidad.html`} className="inline-block py-2 text-muted underline hover:text-fg">
        Privacidad
      </a>
    </div>
  )
}

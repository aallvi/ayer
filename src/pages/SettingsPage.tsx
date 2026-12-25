import { Account } from '../components/Account'
import { Section } from '../components/ui'
import { useStore, type Theme } from '../store'

const THEMES: { value: Theme; label: string }[] = [
  { value: 'system', label: 'Automático' },
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Oscuro' },
]

export default function SettingsPage() {
  const { name, theme, setName, setTheme } = useStore()

  return (
    <div className="mx-auto max-w-2xl space-y-10">
      <h1 className="heading text-3xl">Ajustes</h1>

      <Section title="Tu nombre">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={40}
          aria-label="Tu nombre"
          autoComplete="given-name"
          placeholder="Cómo te llamas"
          className="w-full rounded-md border border-line bg-surface px-4 py-3 text-lg placeholder:text-muted"
        />
      </Section>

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

      <Section title="Tu cuenta">
        <Account />
      </Section>
    </div>
  )
}

import { useState } from 'react'
import { Account } from '../components/Account'
import { Button, Section } from '../components/ui'
import { useStore, type Theme } from '../store'

const THEMES: { value: Theme; label: string }[] = [
  { value: 'system', label: 'Automático' },
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Oscuro' },
]

export default function SettingsPage() {
  const { name, theme, entries, setName, setTheme, clearEntries } = useStore()
  const [message, setMessage] = useState('')
  const total = Object.keys(entries).length

  const clear = () => {
    if (!confirm(`¿Borrar tus ${total} días? No se puede deshacer.`)) return
    clearEntries()
    setMessage('Se borraron todos tus días.')
  }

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

      <Section title="Tus datos">
        <p className="mb-4 max-w-prose text-muted">
          Sin cuenta, tus días viven solo en este navegador y los pierdes si borras sus datos. «Borrar
          todo» los borra además de tu cuenta.
        </p>
        <Button variant="secondary" onClick={clear} disabled={!total}>Borrar todo</Button>
        <p role="status" className="mt-4 font-semibold">{message}</p>
      </Section>
    </div>
  )
}

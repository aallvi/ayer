import { useRef, useState, type ChangeEvent } from 'react'
import { Account } from '../components/Account'
import { Button, Section } from '../components/ui'
import { toISO } from '../lib/dates'
import { parseBackup } from '../lib/entries'
import { useStore, type Theme } from '../store'

const THEMES: { value: Theme; label: string }[] = [
  { value: 'system', label: 'Automático' },
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Oscuro' },
]

export default function SettingsPage() {
  const { name, theme, entries, setName, setTheme, importEntries, clearEntries } = useStore()
  const fileInput = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState('')
  const total = Object.keys(entries).length

  const exportData = () => {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify({ app: 'ayer', version: 1, entries }, null, 2)], { type: 'application/json' }),
    )
    const link = document.createElement('a')
    link.href = url
    link.download = `ayer-${toISO(new Date())}.json`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setMessage(`Respaldo descargado con ${total} días.`)
  }

  const importData = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target
    const file = input.files?.[0]
    if (!file) return
    try {
      const incoming = parseBackup(await file.text())
      const dates = Object.keys(incoming)
      const repeated = dates.filter((d) => entries[d]).length
      if (repeated && !confirm(`${repeated} días ya existen y se reemplazarán por los del archivo. ¿Continuar?`)) return
      importEntries(incoming)
      setMessage(`Se importaron ${dates.length} días.`)
    } catch {
      setMessage('Ese archivo no es un respaldo de Ayer. Elige el .json que descargaste desde aquí.')
    } finally {
      input.value = ''
    }
  }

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
          Sin cuenta, tus días viven solo en este navegador y los pierdes si borras sus datos. También
          puedes descargar un respaldo. «Borrar todo» los borra además de tu cuenta.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button onClick={exportData} disabled={!total}>Descargar respaldo</Button>
          <Button variant="secondary" onClick={() => fileInput.current?.click()}>Importar respaldo</Button>
          <Button variant="secondary" onClick={clear} disabled={!total}>Borrar todo</Button>
        </div>
        <input ref={fileInput} type="file" accept="application/json,.json" onChange={importData} hidden />
        <p role="status" className="mt-4 font-semibold">{message}</p>
      </Section>
    </div>
  )
}

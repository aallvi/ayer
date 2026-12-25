import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ISODate } from './lib/dates'
import { isEmpty, type Entries, type Entry } from './lib/entries'
import type { Dirty } from './lib/merge'

export type Theme = 'system' | 'light' | 'dark'

interface State {
  name: string
  theme: Theme
  entries: Entries
  /** Lunes del último resumen semanal que el usuario abrió. */
  lastSeenWeek: ISODate | null
  /** Cambios que aún no están en la nube. */
  dirty: Dirty
  nameDirty: number | null
  /** Cuenta a la que pertenecen estos datos. */
  owner: string | null
  setName: (name: string) => void
  setTheme: (theme: Theme) => void
  updateEntry: (date: ISODate, patch: Partial<Omit<Entry, 'updatedAt'>>) => void
  removeEntry: (date: ISODate) => void
  importEntries: (entries: Entries) => void
  clearEntries: () => void
  markWeekSeen: (monday: ISODate) => void
  /** Vacía los datos locales sin borrarlos de la nube. */
  reset: () => void
}

const STORAGE_KEY = 'ayer'
const BLANK = { text: '', score: null, moods: [] }
const EMPTY = { name: '', entries: {}, lastSeenWeek: null, dirty: {}, nameDirty: null, owner: null }

const mark = (dirty: Dirty, dates: ISODate[], at = Date.now()): Dirty => ({
  ...dirty,
  ...Object.fromEntries(dates.map((d) => [d, at])),
})

const without = (entries: Entries, date: ISODate): Entries => {
  const { [date]: _removed, ...rest } = entries
  return rest
}

export const useStore = create<State>()(
  persist(
    (set) => ({
      ...EMPTY,
      theme: 'system',
      setName: (name) => set({ name, nameDirty: Date.now() }),
      setTheme: (theme) => set({ theme }),
      updateEntry: (date, patch) =>
        set(({ entries, dirty }) => {
          const now = Date.now()
          const next: Entry = { ...BLANK, ...entries[date], ...patch, updatedAt: now }
          return {
            dirty: mark(dirty, [date], now),
            entries: isEmpty(next) ? without(entries, date) : { ...entries, [date]: next },
          }
        }),
      removeEntry: (date) =>
        set(({ entries, dirty }) => ({ entries: without(entries, date), dirty: mark(dirty, [date]) })),
      importEntries: (incoming) =>
        set(({ entries, dirty }) => ({
          entries: { ...entries, ...incoming },
          dirty: mark(dirty, Object.keys(incoming)),
        })),
      clearEntries: () =>
        set(({ entries, dirty }) => ({
          entries: {},
          lastSeenWeek: null,
          dirty: mark(dirty, Object.keys(entries)),
        })),
      markWeekSeen: (monday) =>
        set(({ lastSeenWeek }) =>
          lastSeenWeek && lastSeenWeek >= monday ? {} : { lastSeenWeek: monday },
        ),
      reset: () => set(EMPTY),
    }),
    {
      name: STORAGE_KEY,
      version: 2,
      // v1 no conocía la nube: todo lo escrito queda pendiente de subir.
      migrate: (old) => {
        const state = old as State
        return {
          ...state,
          owner: null,
          nameDirty: state.name ? Date.now() : null,
          dirty: Object.fromEntries(
            Object.entries(state.entries).map(([d, e]) => [d, e.updatedAt]),
          ),
        }
      },
    },
  ),
)

// Si hay otra pestaña abierta, toma sus cambios en vez de pisarlos.
window.addEventListener('storage', (e) => {
  if (e.key === STORAGE_KEY) void useStore.persist.rehydrate()
})

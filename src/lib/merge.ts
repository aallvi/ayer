import type { ISODate } from './dates'
import type { Entries } from './entries'

/** Fechas con cambios sin subir y el momento del cambio (incluye días borrados). */
export type Dirty = Record<ISODate, number>
export interface Local {
  entries: Entries
  dirty: Dirty
}

/** Cambios locales que hay que subir; si la nube tiene algo más nuevo, gana la nube. */
export const datesToPush = (dirty: Dirty, remote: Entries): ISODate[] =>
  Object.keys(dirty).filter((d) => !((remote[d]?.updatedAt ?? 0) > dirty[d]!))

/**
 * Estado local tras sincronizar. `sent` es lo que había al empezar y `current` lo que hay
 * ahora: lo que el usuario cambió mientras tanto se conserva y queda pendiente.
 */
export const mergeSynced = (
  current: Local, sent: Local, remote: Entries, pushed: ISODate[], full: boolean,
): Local => {
  const entries: Entries = full ? { ...remote } : { ...current.entries, ...remote }
  const keep = (date: ISODate, from: Entries) => {
    if (from[date]) entries[date] = from[date]
    else delete entries[date]
  }
  const dirty: Dirty = {}
  for (const d of pushed) keep(d, sent.entries)
  for (const [d, at] of Object.entries(current.dirty)) {
    if (sent.dirty[d] === at) continue
    dirty[d] = at
    keep(d, current.entries)
  }
  return { entries, dirty }
}

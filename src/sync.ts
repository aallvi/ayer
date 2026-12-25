import { createClient } from '@supabase/supabase-js'
import { create } from 'zustand'
import type { ISODate } from './lib/dates'
import { parseEntry, type Entries } from './lib/entries'
import { datesToPush, mergeSynced } from './lib/merge'
import { useStore } from './store'

// Supabase solo permite volver a /ajustes; al terminar, App lleva al perfil.
const returning = /[?&](code|error)=/.test(window.location.search)

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
  { auth: { flowType: 'pkce' } },
)

interface SyncState {
  /** Ya se sabe si hay sesión. */
  ready: boolean
  email: string | null
  /** Foto de la cuenta de Google. */
  photo: string | null
  status: 'idle' | 'syncing' | 'error'
  /** Google devolvió un error o el usuario canceló. */
  loginFailed: boolean
}
export const useSync = create<SyncState>(() => ({
  ready: false, email: null, photo: null, status: 'idle', loginFailed: false,
}))

const PAGE = 500
let userId: string | null = null
let googleName = ''

const fetchEntries = async (dates: ISODate[] | null): Promise<Entries> => {
  const result: Entries = {}
  for (let from = 0; ; from += PAGE) {
    let query = supabase.from('entries').select('date,text,score,moods,updated_at')
    if (dates) query = query.in('date', dates)
    const { data } = await query.order('date').range(from, from + PAGE - 1).throwOnError()
    for (const row of data) {
      const entry = parseEntry({ ...row, updatedAt: Date.parse(row.updated_at) })
      if (entry) result[row.date] = entry
    }
    if (data.length < PAGE) return result
  }
}

const syncProfile = async (uid: string) => {
  const { data: remote } = await supabase
    .from('profiles').select('name,last_seen_week').maybeSingle().throwOnError()
  const { name, nameDirty, lastSeenWeek } = useStore.getState()
  const next = {
    // La primera vez, sin nombre escrito, usa el de Google.
    name: nameDirty ? name : (remote?.name ?? (name || googleName)),
    last_seen_week: [lastSeenWeek, remote?.last_seen_week].filter(Boolean).sort().at(-1) ?? null,
  }
  if (next.name !== remote?.name || next.last_seen_week !== remote?.last_seen_week)
    await supabase.from('profiles').upsert({ user_id: uid, ...next }).throwOnError()
  if (userId !== uid) return
  useStore.setState((s) => ({
    ...(s.nameDirty === nameDirty ? { name: next.name, nameDirty: null } : {}),
    ...(s.lastSeenWeek === lastSeenWeek ? { lastSeenWeek: next.last_seen_week } : {}),
  }))
}

const syncEntries = async (uid: string, full: boolean) => {
  const sent = useStore.getState()
  const dates = Object.keys(sent.dirty)
  if (!full && !dates.length) return
  const all = full || dates.length > 50
  const remote = await fetchEntries(all ? null : dates)
  const pushed = datesToPush(sent.dirty, remote)

  const upserts = pushed.flatMap((date) => {
    const entry = sent.entries[date]
    if (!entry) return []
    const { text, score, moods } = entry
    return [{ user_id: uid, date, text, score, moods, updated_at: new Date(sent.dirty[date]!).toISOString() }]
  })
  const deletes = pushed.filter((d) => !sent.entries[d] && remote[d])
  for (let i = 0; i < upserts.length; i += PAGE)
    await supabase.from('entries').upsert(upserts.slice(i, i + PAGE)).throwOnError()
  for (let i = 0; i < deletes.length; i += 100)
    await supabase.from('entries').delete().in('date', deletes.slice(i, i + 100)).throwOnError()

  if (userId !== uid) return
  useStore.setState((s) => mergeSynced(s, sent, remote, pushed, all))
}

const run = async (full: boolean): Promise<boolean> => {
  const uid = userId
  if (!uid) return false
  // Los días de otra cuenta nunca se suben a esta.
  const { owner, reset } = useStore.getState()
  if (owner && owner !== uid) reset()
  useStore.setState({ owner: uid })
  useSync.setState({ status: 'syncing' })
  try {
    await syncProfile(uid)
    await syncEntries(uid, full)
    useSync.setState({ status: 'idle' })
    return true
  } catch (error) {
    console.error('No se pudo sincronizar', error)
    useSync.setState({ status: 'error' })
    return false
  }
}

// Una a la vez, en orden.
let queue: Promise<boolean> = Promise.resolve(true)
export const sync = (full = true) => (queue = queue.then(() => run(full)))

let timer: ReturnType<typeof setTimeout> | undefined
useStore.subscribe((s, prev) => {
  const changed =
    (s.dirty !== prev.dirty && Object.keys(s.dirty).length > 0) ||
    (s.nameDirty !== prev.nameDirty && s.nameDirty !== null) ||
    s.lastSeenWeek !== prev.lastSeenWeek
  if (!userId || !changed) return
  clearTimeout(timer)
  timer = setTimeout(() => void sync(false), 1500)
})

supabase.auth.onAuthStateChange((_event, session) => {
  const previous = userId
  userId = session?.user.id ?? null
  const { full_name, avatar_url } = session?.user.user_metadata ?? {}
  googleName = typeof full_name === 'string' ? full_name.slice(0, 40) : ''
  useSync.setState({
    email: session?.user.email ?? null,
    photo: typeof avatar_url === 'string' ? avatar_url : null,
  })
  // Fuera del callback: supabase-js se bloquea si se le llama desde aquí.
  if (userId && userId !== previous) setTimeout(() => void sync())
})
/** Se resuelve al leer la sesión; true si se acaba de volver de Google. */
export const loginReturn = supabase.auth.initialize().then(({ error }) => {
  useSync.setState({ ready: true, loginFailed: error !== null })
  return returning
})
window.addEventListener('online', () => void sync())
document.addEventListener('visibilitychange', () => {
  // Al salir sube lo pendiente; al volver trae lo de otros dispositivos.
  if (userId) void sync(document.visibilityState === 'visible')
})

/** Lleva a Google y vuelve a la app; la primera vez la cuenta se crea sola. */
export const signIn = async () => {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${window.location.origin}${import.meta.env.BASE_URL}ajustes` },
  })
  if (error) throw error
}

/** Cierra sesión y quita los días de este dispositivo; siguen en la nube. */
export const signOut = async () => {
  const saved = await sync(false)
  const { dirty, nameDirty } = useStore.getState()
  const pending = !saved || Object.keys(dirty).length > 0 || nameDirty !== null
  if (pending && !confirm('Hay cambios sin subir y se perderán. ¿Cerrar sesión igual?')) return
  const { error } = await supabase.auth.signOut({ scope: 'local' })
  if (error) throw error
  userId = null
  useStore.getState().reset()
}

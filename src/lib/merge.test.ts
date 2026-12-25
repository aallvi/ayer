import { describe, expect, it } from 'vitest'
import type { Entry } from './entries'
import { datesToPush, mergeSynced } from './merge'

const e = (text: string, updatedAt: number): Entry => ({ text, score: null, moods: [], updatedAt })
const A = '2026-12-01'
const B = '2026-12-02'

describe('sincronización', () => {
  it('sube lo local salvo que la nube sea más nueva', () => {
    expect(datesToPush({ [A]: 5, [B]: 5 }, { [A]: e('nube', 9), [B]: e('vieja', 1) })).toEqual([B])
  })
  it('trae la nube y quita lo borrado en otro dispositivo', () => {
    const local = { entries: { [A]: e('a', 1) }, dirty: {} }
    expect(mergeSynced(local, local, { [B]: e('b', 1) }, [], true)).toEqual({
      entries: { [B]: e('b', 1) }, dirty: {},
    })
  })
  it('un borrado local no reaparece', () => {
    const local = { entries: {}, dirty: { [A]: 5 } }
    expect(mergeSynced(local, local, { [A]: e('a', 1) }, [A], true)).toEqual({ entries: {}, dirty: {} })
  })
  it('conserva lo escrito durante la sincronización', () => {
    const sent = { entries: { [A]: e('hol', 5) }, dirty: { [A]: 5 } }
    const now = { entries: { [A]: e('hola', 7) }, dirty: { [A]: 7 } }
    expect(mergeSynced(now, sent, {}, [A], true)).toEqual(now)
  })
  it('una sincronización parcial no toca los demás días', () => {
    const local = { entries: { [A]: e('a', 1), [B]: e('b', 5) }, dirty: { [B]: 5 } }
    expect(mergeSynced(local, local, {}, [B], false)).toEqual({ entries: local.entries, dirty: {} })
  })
})

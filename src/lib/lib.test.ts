import { describe, expect, it } from 'vitest'
import { addDays, isISO, mondayOf, weekRange } from './dates'
import { parseBackup, searchEntries, type Entries } from './entries'
import { closedWeeks, excerpt, summarize, weekStory } from './summary'

const e = (text: string, score: number | null = null, moods: Entries[string]['moods'] = []) => ({
  text, score, moods, updatedAt: 0,
})

describe('fechas', () => {
  it('cruza mes y año', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2028-03-01', -1)).toBe('2028-02-29')
  })
  it('la semana parte el lunes', () => {
    expect(mondayOf('2026-12-25')).toBe('2026-12-21')
    expect(mondayOf('2026-12-27')).toBe('2026-12-21')
    expect(mondayOf('2026-12-21')).toBe('2026-12-21')
  })
  it('rechaza fechas inexistentes', () => {
    expect(isISO('2026-02-30')).toBe(false)
    expect(isISO('2026-02-28')).toBe(true)
  })
  it('nombra el rango', () => {
    expect(weekRange('2026-12-21')).toBe('21 al 27 de diciembre')
    expect(weekRange('2026-12-28')).toBe('28 de diciembre al 3 de enero')
  })
})

describe('búsqueda', () => {
  const entries: Entries = {
    '2026-12-10': e('Almuerzo con la familia Pérez'),
    '2026-12-11': e('Compré 100 clavos'),
  }
  it('encuentra por fecha', () => expect(searchEntries(entries, '10 de dic')).toEqual(['2026-12-10']))
  it('ignora acentos', () => expect(searchEntries(entries, 'perez')).toEqual(['2026-12-10']))
  it('vacía no devuelve nada', () => expect(searchEntries(entries, '  ')).toEqual([]))
})

describe('resumen', () => {
  const entries: Entries = {
    '2026-12-14': e('Semana previa', 5),
    '2026-12-22': e('Trabajo', 4, ['Cansancio']),
    '2026-12-24': e('Navidad en familia', 9, ['Alegría', 'Cansancio']),
    '2026-12-25': e('Sin nota'),
  }
  it('promedia solo días con nota', () => {
    const s = summarize(entries, ['2026-12-22', '2026-12-24', '2026-12-25'])
    expect(s).toMatchObject({ average: 6.5, best: '2026-12-24', worst: '2026-12-22' })
    expect(s.recorded).toHaveLength(3)
    expect(s.moods[0]).toEqual({ mood: 'Cansancio', count: 2 })
  })
  it('compara con la semana anterior', () => {
    const story = weekStory(entries, '2026-12-21').join(' ')
    expect(story).toContain('3 de 7')
    expect(story).toContain('mejor que la semana anterior (5)')
  })
  it('solo cierra semanas terminadas', () => {
    expect(closedWeeks(entries, '2026-12-27')).toEqual(['2026-12-14'])
    expect(closedWeeks(entries, '2026-12-28')).toEqual(['2026-12-21', '2026-12-14'])
  })
  it('recorta sin partir palabras', () => expect(excerpt('hola mundo cruel', 12)).toBe('hola mundo…'))
})

describe('respaldo', () => {
  it('descarta datos inválidos', () => {
    const json = JSON.stringify({
      entries: { '2026-12-10': { text: 'ok', score: 99, moods: ['Calma', 'x'] }, mala: { text: 'no' } },
    })
    expect(parseBackup(json)).toMatchObject({ '2026-12-10': { text: 'ok', score: null, moods: ['Calma'] } })
    expect(Object.keys(parseBackup(json))).toHaveLength(1)
  })
  it('falla con otro formato', () => expect(() => parseBackup('[]')).toThrow())
})

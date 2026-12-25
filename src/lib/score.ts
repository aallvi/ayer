export const SCORES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const

const WORDS = [
  'Pésimo', 'Muy malo', 'Malo', 'Flojo', 'Regular',
  'Pasable', 'Bueno', 'Muy bueno', 'Excelente', 'Inolvidable',
]

const clamp = (n: number) => Math.min(10, Math.max(1, Math.round(n)))

export const scoreWord = (score: number) => WORDS[clamp(score) - 1]!

/** Colores de un día según su nota; sin nota usa la superficie neutra. */
export const scoreStyle = (score: number | null | undefined) =>
  score == null
    ? { backgroundColor: 'var(--surface)', color: 'var(--fg)' }
    : {
        backgroundColor: `var(--score-${clamp(score)})`,
        color: clamp(score) <= 2 ? '#ffffff' : '#14183d',
      }

const decimal = new Intl.NumberFormat('es', { maximumFractionDigits: 1 })
export const formatAverage = (n: number) => decimal.format(n)

export const MOODS = [
  'Alegría', 'Calma', 'Gratitud', 'Energía', 'Amor',
  'Cansancio', 'Estrés', 'Tristeza', 'Enojo', 'Aburrimiento',
] as const
export type Mood = (typeof MOODS)[number]

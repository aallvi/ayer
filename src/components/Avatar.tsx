import { useState } from 'react'
import { scoreStyle } from '../lib/score'

interface Props {
  photo: string | null
  name: string
  score: number | null
}

/** Foto de Google; sin foto (o sin conexión), la inicial con el color de la semana. */
export const Avatar = ({ photo, name, score }: Props) => {
  const [broken, setBroken] = useState(false)
  return photo && !broken ? (
    <img
      src={photo}
      alt=""
      referrerPolicy="no-referrer"
      onError={() => setBroken(true)}
      className="size-16 shrink-0 rounded-full object-cover"
    />
  ) : (
    <span
      className="numeral grid size-16 shrink-0 place-items-center rounded-full text-3xl"
      style={scoreStyle(score)}
      aria-hidden="true"
    >
      {name.trim().charAt(0).toUpperCase() || '?'}
    </span>
  )
}

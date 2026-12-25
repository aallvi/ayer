import { useState } from 'react'
import { signIn, signOut, sync, useSync } from '../sync'
import { Button } from './ui'

const STATUS = {
  idle: 'Tus días están guardados en tu cuenta.',
  syncing: 'Guardando en tu cuenta…',
  error: 'No se pudo sincronizar. Tus cambios siguen en este dispositivo.',
}

export const Account = () => {
  const { email, status, loginFailed } = useSync()
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState(false)

  const attempt = async (action: () => Promise<void>) => {
    setBusy(true)
    setFailed(false)
    try {
      await action()
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      {email ? (
        <>
          <p className="font-semibold">{email}</p>
          <p className="mb-4 text-muted">{STATUS[status]}</p>
          <div className="flex flex-wrap gap-3">
            <Button disabled={busy || status === 'syncing'} onClick={() => void sync()}>Sincronizar</Button>
            <Button variant="secondary" disabled={busy} onClick={() => void attempt(signOut)}>
              Cerrar sesión
            </Button>
          </div>
        </>
      ) : (
        <>
          <p className="mb-4 max-w-prose text-muted">
            Entra con Google para guardar tus días en la nube y verlos en todos tus dispositivos. Lo que
            ya escribiste aquí se sube al entrar.
          </p>
          <Button disabled={busy} onClick={() => void attempt(signIn)}>Continuar con Google</Button>
        </>
      )}
      <p role="status" className="mt-4 font-semibold empty:hidden">
        {failed
          ? 'No se pudo conectar. Inténtalo de nuevo.'
          : loginFailed && !email && 'No se pudo entrar con Google. Inténtalo de nuevo.'}
      </p>
    </>
  )
}

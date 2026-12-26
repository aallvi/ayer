import { useState } from 'react'
import { deleteAccount, signIn, signOut, useSync } from '../sync'
import { Button } from './ui'

export const Account = () => {
  const { email, loginFailed } = useSync()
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
          <p className="mb-4 font-semibold">{email}</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Button variant="secondary" disabled={busy} onClick={() => void attempt(signOut)}>
              Cerrar sesión
            </Button>
            <button
              type="button" disabled={busy} onClick={() => void attempt(deleteAccount)}
              className="py-3 text-muted underline hover:text-fg disabled:opacity-40"
            >
              Eliminar cuenta
            </button>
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

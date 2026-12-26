import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core'
import { useEffect, useLayoutEffect, useState } from 'react'
import { toISO } from './lib/dates'
import { useStore } from './store'

/** Fecha de hoy; se actualiza si la app queda abierta pasada la medianoche. */
export const useToday = () => {
  const [today, setToday] = useState(() => toISO(new Date()))
  useEffect(() => {
    const check = () => setToday(toISO(new Date()))
    const timer = setInterval(check, 60_000)
    document.addEventListener('visibilitychange', check)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
    }
  }, [])
  return today
}

export const useTheme = () => {
  const theme = useStore((s) => s.theme)
  useLayoutEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && media.matches)
      document.documentElement.classList.toggle('dark', dark)
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute('content', dark ? '#11142f' : '#eef1f8')
      if (Capacitor.isNativePlatform())
        void SystemBars.setStyle({ style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light })
    }
    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [theme])
}

import { useEffect } from 'react'
import { Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router'
import { CalendarIcon, GearIcon, PenIcon, UserIcon } from './components/icons'
import { useTheme } from './hooks'
import { startNative } from './native'
import CalendarPage from './pages/CalendarPage'
import DayPage from './pages/DayPage'
import ProfilePage from './pages/ProfilePage'
import SettingsPage from './pages/SettingsPage'
import WeekPage from './pages/WeekPage'
import { loginReturn } from './sync'

const TABS = [
  { to: '/', label: 'Perfil', Icon: UserIcon },
  { to: '/dia', label: 'Escribir', Icon: PenIcon },
  { to: '/calendario', label: 'Calendario', Icon: CalendarIcon },
  { to: '/ajustes', label: 'Ajustes', Icon: GearIcon },
]

export default function App() {
  useTheme()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  useEffect(() => {
    startNative(navigate)
    void loginReturn.then((returned) => returned && navigate('/', { replace: true }))
    // Solo al abrir la app.
  }, [])
  const section = pathname.split('/')[1]
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [section])

  return (
    <div className="min-h-dvh pb-[calc(7rem+var(--inset-bottom))] pt-(--inset-top) md:pb-12 md:pt-[calc(5rem+var(--inset-top))]">
      {/* Fondo tras la hora y la batería, para que el texto no pase por debajo. */}
      <div aria-hidden="true" className="fixed inset-x-0 top-0 z-10 h-(--inset-top) bg-bg md:hidden" />
      <main className="mx-auto w-full max-w-5xl px-4 pt-6 sm:px-6">
        <Routes>
          <Route path="/" element={<ProfilePage />} />
          <Route path="/dia/:date?" element={<DayPage />} />
          <Route path="/calendario" element={<CalendarPage />} />
          <Route path="/semana/:monday" element={<WeekPage />} />
          <Route path="/ajustes" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <nav
        aria-label="Principal"
        className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-surface pb-(--inset-bottom) md:bottom-auto md:top-0 md:border-b md:border-t-0 md:pb-0 md:pt-(--inset-top)"
      >
        <ul className="mx-auto flex max-w-5xl md:gap-2 md:px-6">
          {TABS.map(({ to, label, Icon }) => (
            <li key={to} className="flex-1 md:flex-none">
              <NavLink
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-1 py-2.5 text-xs md:flex-row md:gap-2 md:px-3 md:py-4 md:text-sm ${
                    isActive ? 'font-bold text-fg' : 'text-muted hover:text-fg'
                  }`
                }
              >
                <Icon />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}

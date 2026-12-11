import { useEffect, useState } from 'react'
import {
  Download,
  HardDrive,
  History,
  Home,
  ArrowRight,
  Clock3,
  Send as SendIcon,
  Settings,
} from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'

const navigation = [
  { label: 'Dashboard', to: '/dashboard', icon: Home },
  { label: 'Send', to: '/send', icon: SendIcon },
  { label: 'Receive', to: '/receive', icon: Download },
  { label: 'WayDrop', to: '/waydrop', icon: Clock3 },
  { label: 'History', to: '/history', icon: History },
  { label: 'Storage', to: '/storage', icon: HardDrive },
  { label: 'Settings', to: '/settings', icon: Settings },
]

function Layout() {
  const [darkMode, setDarkMode] = useState(
    () => window.localStorage.getItem('fileway-dark-mode') === 'true',
  )

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
    window.localStorage.setItem('fileway-dark-mode', String(darkMode))
  }, [darkMode])

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-900 dark:text-white md:flex">
      <aside className="relative z-10 w-full border-b border-gray-200 bg-white shadow-[4px_0_24px_rgba(15,23,42,0.06)] dark:border-slate-700 dark:bg-slate-800 md:min-h-screen md:w-64 md:shrink-0 md:border-b-0 md:border-r">
        <div className="flex items-center gap-3 px-5 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2563EB] text-white shadow-sm">
            <ArrowRight size={22} strokeWidth={2.5} aria-hidden="true" />
          </div>
          <span className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
            FileWay
          </span>
        </div>

        <nav aria-label="Main navigation" className="px-3 pb-3 md:pt-5">
          <p className="hidden px-3 pb-3 text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 md:block">
            Workspace
          </p>
          <div className="flex gap-1 overflow-x-auto md:flex-col">
            {navigation.map(({ label, to, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#2563EB] text-white shadow-sm'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-slate-700 dark:hover:text-white'
                  }`
                }
              >
                <Icon size={19} aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            ))}
          </div>
        </nav>
      </aside>

      <main className="min-w-0 flex-1 bg-slate-50 p-5 text-slate-900 transition-colors dark:bg-slate-900 dark:text-white sm:p-8">
        <Outlet context={{ darkMode, setDarkMode }} />
      </main>
    </div>
  )
}

export default Layout

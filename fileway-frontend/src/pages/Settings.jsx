import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import {
  Globe2,
  LockKeyhole,
  LogOut,
  Moon,
  Server,
  UserRound,
} from 'lucide-react'

function Settings() {
  const { darkMode, setDarkMode } = useOutletContext()
  const [serverPort, setServerPort] = useState('5000')
  const [pin, setPin] = useState('')
  const [language, setLanguage] = useState('uz')

  return (
    <div className="mx-auto w-full max-w-3xl">
      <header className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-3xl">
          Sozlamalar
        </h1>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Profil va tizim sozlamalarini boshqaring
        </p>
      </header>

      <section
        aria-labelledby="profile-heading"
        className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-6"
      >
        <h2
          id="profile-heading"
          className="mb-5 text-lg font-bold text-gray-900 dark:text-white"
        >
          Profil
        </h2>
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 ring-1 ring-blue-100">
            <UserRound size={31} strokeWidth={1.7} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-bold text-gray-900 dark:text-white">Abdulhakim</h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Administrator</p>
          </div>
          <span className="rounded-full bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-600 dark:bg-slate-700 dark:text-gray-300">
            Kompyuter
          </span>
        </div>
      </section>

      <section
        aria-labelledby="security-heading"
        className="mt-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-6"
      >
        <div className="mb-5 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <LockKeyhole size={19} aria-hidden="true" />
          </span>
          <h2 id="security-heading" className="text-lg font-bold text-gray-900 dark:text-white">
            Xavfsizlik
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Server porti
            </span>
            <span className="relative block">
              <Server
                size={17}
                aria-hidden="true"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="number"
                min="1"
                max="65535"
                value={serverPort}
                onChange={(event) => setServerPort(event.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 dark:border-slate-600 dark:bg-slate-900 dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:ring-blue-900"
              />
            </span>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
              PIN kod o‘rnatish
            </span>
            <span className="relative block">
              <LockKeyhole
                size={17}
                aria-hidden="true"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="password"
                inputMode="numeric"
                autoComplete="new-password"
                maxLength={8}
                value={pin}
                onChange={(event) => setPin(event.target.value)}
                placeholder="Yangi PIN kod"
                className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 dark:border-slate-600 dark:bg-slate-900 dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:ring-blue-900"
              />
            </span>
          </label>
        </div>
      </section>

      <section
        aria-labelledby="system-heading"
        className="mt-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-6"
      >
        <div className="mb-5 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <Globe2 size={19} aria-hidden="true" />
          </span>
          <h2 id="system-heading" className="text-lg font-bold text-gray-900 dark:text-white">
            Tizim sozlamalari
          </h2>
        </div>

        <div className="divide-y divide-gray-100 dark:divide-slate-700">
          <div className="flex items-center justify-between gap-4 py-4 first:pt-0">
            <span className="flex items-center gap-3">
              <Moon size={18} className="text-gray-400" aria-hidden="true" />
              <span>
                <span className="block text-sm font-semibold text-gray-800 dark:text-gray-100">
                  Qorong‘i rejim
                </span>
                <span className="mt-0.5 block text-xs text-gray-500 dark:text-gray-400">
                  {darkMode ? 'Yoqilgan' : 'O‘chirilgan'}
                </span>
              </span>
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={darkMode}
              aria-label="Qorong‘i rejim"
              onClick={() => setDarkMode((enabled) => !enabled)}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
                darkMode ? 'bg-blue-600' : 'bg-gray-200'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                  darkMode ? 'translate-x-5' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>

          <label className="flex flex-wrap items-center justify-between gap-3 py-4">
            <span className="flex items-center gap-3">
              <Globe2 size={18} className="text-gray-400" aria-hidden="true" />
              <span className="text-sm font-semibold text-gray-800 dark:text-gray-100">Tilni tanlash</span>
            </span>
            <select
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
              aria-label="Tilni tanlash"
              className="min-w-36 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 dark:border-slate-600 dark:bg-slate-900 dark:text-gray-200 dark:focus:ring-blue-900"
            >
              <option value="uz">Uzbek</option>
              <option value="en">English</option>
              <option value="ru">Russian</option>
            </select>
          </label>
        </div>
      </section>

      <div className="mt-8 flex justify-end">
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 px-5 py-3 text-sm font-semibold text-red-600 shadow-sm transition hover:border-red-200 hover:bg-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
        >
          <LogOut size={17} aria-hidden="true" />
          Tizimdan chiqish
        </button>
      </div>
    </div>
  )
}

export default Settings

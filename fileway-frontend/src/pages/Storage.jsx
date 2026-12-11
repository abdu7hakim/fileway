import { Archive, FileText, Image, Trash2 } from 'lucide-react'

const storageCategories = [
  {
    label: 'Hujjatlar',
    usage: '20 GB',
    icon: FileText,
    color: 'bg-blue-50 text-blue-600',
  },
  {
    label: 'Rasmlar va Videolar',
    usage: '30 GB',
    icon: Image,
    color: 'bg-violet-50 text-violet-600',
  },
  {
    label: 'Boshqalar',
    usage: '8 GB',
    icon: Archive,
    color: 'bg-amber-50 text-amber-600',
  },
]

const usedStorage = 58
const totalStorage = 128
const usagePercentage = (usedStorage / totalStorage) * 100

function Storage() {
  return (
    <div className="mx-auto w-full max-w-4xl">
      <header className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-3xl">
          Xotira <span className="text-gray-400 dark:text-gray-500">(Storage)</span>
        </h1>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Fayllaringiz egallagan joy va xotira holati
        </p>
      </header>

      <section
        aria-label="Xotira holati"
        className="flex flex-col items-center rounded-2xl border border-gray-100 bg-white px-5 py-8 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:py-10"
      >
        <div className="relative h-56 w-56 sm:h-64 sm:w-64">
          <svg
            viewBox="0 0 120 120"
            className="h-full w-full -rotate-90"
            role="img"
            aria-label={`Jami ${totalStorage} GB xotiradan ${usedStorage} GB ishlatilgan`}
          >
            <circle
              cx="60"
              cy="60"
              r="50"
              fill="none"
              stroke="currentColor"
              className="text-gray-200 dark:text-slate-700"
              strokeWidth="10"
            />
            <circle
              cx="60"
              cy="60"
              r="50"
              fill="none"
              stroke="#2563EB"
              strokeWidth="10"
              strokeLinecap="round"
              pathLength="100"
              strokeDasharray={`${usagePercentage} 100`}
              className="transition-[stroke-dasharray] duration-500"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white">
              {usedStorage} GB
            </span>
            <span className="mt-1 text-sm font-medium text-gray-500 dark:text-gray-400">
              / {totalStorage} GB
            </span>
            <span className="mt-3 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              {Math.round(usagePercentage)}% ishlatilgan
            </span>
          </div>
        </div>
        <p className="mt-5 text-sm text-gray-500 dark:text-gray-400">
          {totalStorage - usedStorage} GB bo‘sh joy mavjud
        </p>
      </section>

      <section className="mt-8" aria-labelledby="storage-breakdown-heading">
        <h2
          id="storage-breakdown-heading"
          className="mb-4 text-lg font-bold text-gray-900 dark:text-white"
        >
          Fayllar bo‘yicha taqsimot
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {storageCategories.map(({ label, usage, icon: Icon, color }) => (
            <article
              key={label}
              className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${color}`}
              >
                <Icon size={20} aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-gray-600 dark:text-gray-300">
                  {label}
                </span>
                <span className="mt-1 block text-lg font-bold text-gray-900 dark:text-white">
                  {usage}
                </span>
              </span>
            </article>
          ))}
        </div>
      </section>

      <div className="mt-8 flex justify-center">
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 px-5 py-3 text-sm font-semibold text-red-600 shadow-sm transition hover:border-red-200 hover:bg-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
        >
          <Trash2 size={17} aria-hidden="true" />
          Keshni tozalash
        </button>
      </div>
    </div>
  )
}

export default Storage

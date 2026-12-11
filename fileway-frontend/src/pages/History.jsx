import { useEffect, useState } from 'react'
import { ArrowDownLeft, ArrowUpRight, File } from 'lucide-react'
import EmptyState from '../components/EmptyState.jsx'
import Loader from '../components/Loader.jsx'

const mockHistory = [
  {
    name: 'rasm.png',
    direction: 'Azizga yuborildi',
    time: '12:30',
    status: 'Muvaffaqiyatli',
    type: 'sent',
  },
  {
    name: 'hujjat.pdf',
    direction: 'Noutbukdan qabul qilindi',
    time: '11:45',
    status: 'Muvaffaqiyatli',
    type: 'received',
  },
  {
    name: 'video.mp4',
    direction: 'Dilshodga yuborildi',
    time: '10:18',
    status: 'Muvaffaqiyatli',
    type: 'sent',
  },
  {
    name: 'taqdimot.pptx',
    direction: 'Telefondan qabul qilindi',
    time: '09:52',
    status: 'Muvaffaqiyatli',
    type: 'received',
  },
  {
    name: 'arxiv.zip',
    direction: 'Madinaga yuborildi',
    time: 'Kecha, 18:20',
    status: 'Muvaffaqiyatsiz',
    type: 'sent',
  },
  {
    name: 'logo.svg',
    direction: 'Azizdan qabul qilindi',
    time: 'Kecha, 16:05',
    status: 'Muvaffaqiyatli',
    type: 'received',
  },
]

function History() {
  const [history, setHistory] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isActive = true

    Promise.resolve(mockHistory).then((records) => {
      if (isActive) {
        setHistory(records)
        setIsLoading(false)
      }
    })

    return () => {
      isActive = false
    }
  }, [])

  return (
    <div className="mx-auto w-full max-w-6xl">
      <header className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-3xl">
          Tarix <span className="text-gray-400 dark:text-gray-500">(History)</span>
        </h1>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Fayl almashish faoliyatingiz tarixi
        </p>
      </header>

      <section
        aria-label="Fayl almashish tarixi"
        className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800"
      >
        {isLoading ? (
          <Loader label="Tarix yuklanmoqda..." />
        ) : history.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left">
              <thead className="bg-gray-50/80 dark:bg-slate-700/60">
                <tr className="border-b border-gray-100 dark:border-slate-700">
                  <th
                    scope="col"
                    className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-300"
                  >
                    Fayl nomi
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-300"
                  >
                    Yuboruvchi/Qabul qiluvchi
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-300"
                  >
                    Vaqt
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-300"
                  >
                    Holat
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                {history.map(({ name, direction, time, status, type }) => {
                  const DirectionIcon =
                    type === 'sent' ? ArrowUpRight : ArrowDownLeft

                  return (
                    <tr
                      key={`${name}-${time}`}
                      className="transition-colors hover:bg-gray-50/70 dark:hover:bg-slate-700/50"
                    >
                      <td className="whitespace-nowrap px-5 py-4">
                        <span className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                            <File size={18} aria-hidden="true" />
                          </span>
                          <span className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                            {name}
                          </span>
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <span className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                          <DirectionIcon
                            size={16}
                            aria-hidden="true"
                            className={
                              type === 'sent'
                                ? 'text-blue-500'
                                : 'text-emerald-500'
                            }
                          />
                          {direction}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-500 dark:text-gray-400">
                        {time}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
                            status === 'Muvaffaqiyatli'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-red-50 text-red-700'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`mr-1.5 h-1.5 w-1.5 rounded-full ${
                              status === 'Muvaffaqiyatli'
                                ? 'bg-emerald-500'
                                : 'bg-red-500'
                            }`}
                          />
                          {status}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}

export default History

import { LoaderCircle } from 'lucide-react'

function Loader({ label = 'Yuklanmoqda...' }) {
  return (
    <div
      role="status"
      aria-label={label}
      className="flex items-center justify-center gap-3 rounded-2xl border border-gray-100 bg-white px-5 py-10 text-sm font-medium text-gray-600 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-gray-300"
    >
      <LoaderCircle
        size={21}
        aria-hidden="true"
        className="animate-spin text-blue-600 dark:text-blue-400"
      />
      <span>{label}</span>
    </div>
  )
}

export default Loader

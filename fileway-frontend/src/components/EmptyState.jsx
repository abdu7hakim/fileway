import { FolderOpen } from 'lucide-react'

function EmptyState({
  title = 'Hozircha fayllar yo‘q',
  description = 'Fayllar paydo bo‘lganda ular shu yerda ko‘rinadi.',
}) {
  return (
    <div className="rounded-2xl border border-dashed border-gray-200 bg-white px-5 py-12 text-center dark:border-slate-700 dark:bg-slate-800">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-slate-700 dark:text-blue-400">
        <FolderOpen size={27} strokeWidth={1.8} aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-sm font-semibold text-gray-800 dark:text-gray-100">
        {title}
      </h3>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        {description}
      </p>
    </div>
  )
}

export default EmptyState

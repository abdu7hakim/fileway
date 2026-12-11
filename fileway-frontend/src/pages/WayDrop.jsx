import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import { useDropzone } from 'react-dropzone'
import { Clock3, RefreshCw, ShieldCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../services/api.js'
import EmptyState from '../components/EmptyState.jsx'
import Loader from '../components/Loader.jsx'
import { getFileIcon } from '../utils/fileHelpers.js'

function getErrorMessage(error) {
  if (axios.isAxiosError(error)) {
    const serverMessage = error.response?.data?.message
    if (typeof serverMessage === 'string') return serverMessage
    if (!error.response) {
      return 'Backend serverga ulanib bo‘lmadi. Server ishlayotganini tekshiring.'
    }
  }

  if (error instanceof Error) return error.message
  return 'WayDrop fayllari bilan ishlashda xatolik yuz berdi.'
}

function normalizeWayDropFiles(data) {
  if (!Array.isArray(data)) {
    throw new Error('Backend javobida WayDrop fayllari ro‘yxati topilmadi.')
  }

  return data.map((file, index) => {
    if (
      typeof file.name !== 'string' ||
      typeof file.expiresAt !== 'string' ||
      !Number.isFinite(Date.parse(file.expiresAt))
    ) {
      throw new Error(`Backend qaytargan ${index + 1}-fayl ma’lumoti noto‘g‘ri.`)
    }

    return {
      id: file.id || `${file.name}-${file.expiresAt}`,
      name: file.name,
      size: Number(file.size),
      expiresAt: file.expiresAt,
    }
  })
}

async function fetchWayDropFiles() {
  const response = await api.get('/api/waydrop/files')
  return normalizeWayDropFiles(response.data)
}

function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return 'Hajmi noma’lum'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 * 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`
}

function formatRemainingTime(expiresAt, now) {
  const remainingSeconds = Math.max(
    0,
    Math.floor((Date.parse(expiresAt) - now) / 1000),
  )
  const hours = Math.floor(remainingSeconds / 3600)
  const minutes = Math.floor((remainingSeconds % 3600) / 60)
  const seconds = remainingSeconds % 60

  return [hours, minutes, seconds]
    .map((part) => String(part).padStart(2, '0'))
    .join(':')
}

function WayDrop() {
  const [files, setFiles] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isUploading, setIsUploading] = useState(false)
  const [loadingError, setLoadingError] = useState('')
  const [uploadError, setUploadError] = useState('')
  const [now, setNow] = useState(() => Date.now())

  const loadFiles = useCallback(async () => {
    setIsLoading(true)
    setLoadingError('')

    try {
      setFiles(await fetchWayDropFiles())
    } catch (error) {
      setLoadingError(getErrorMessage(error))
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    let isActive = true

    fetchWayDropFiles()
      .then((receivedFiles) => {
        if (isActive) setFiles(receivedFiles)
      })
      .catch((error) => {
        if (isActive) setLoadingError(getErrorMessage(error))
      })
      .finally(() => {
        if (isActive) setIsLoading(false)
      })

    return () => {
      isActive = false
    }
  }, [])

  useEffect(() => {
    const intervalId = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(intervalId)
  }, [])

  const onDrop = useCallback(
    async (acceptedFiles, rejectedFiles) => {
      setUploadError('')
      const uploadErrors = []

      if (rejectedFiles.length > 0) {
        uploadErrors.push('Ayrim fayllarni qabul qilib bo‘lmadi.')
      }

      if (acceptedFiles.length === 0) {
        setUploadError(uploadErrors.join(' '))
        return
      }

      setIsUploading(true)
      for (const file of acceptedFiles) {
        const formData = new FormData()
        formData.append('file', file)

        try {
          await api.post('/api/waydrop', formData)
        } catch (error) {
          uploadErrors.push(`${file.name}: ${getErrorMessage(error)}`)
        }
      }
      setIsUploading(false)

      if (uploadErrors.length > 0) {
        setUploadError(uploadErrors.join(' '))
      } else {
        toast.success(
          acceptedFiles.length === 1
            ? 'Fayl WayDrop’ga yuklandi.'
            : 'Fayllar WayDrop’ga yuklandi.',
        )
      }

      await loadFiles()
    },
    [loadFiles],
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: true,
    disabled: isUploading,
  })
  const activeFiles = files.filter(
    (file) => Date.parse(file.expiresAt) > now,
  )

  return (
    <div className="mx-auto w-full max-w-3xl">
      <header className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-3xl">
          WayDrop
        </h1>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Vaqtinchalik fayllar
        </p>
      </header>

      <div
        {...getRootProps({
          className: `flex min-h-56 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 py-8 text-center transition-colors ${
            isDragActive
              ? 'border-blue-500 bg-blue-50 dark:bg-slate-800'
              : 'border-blue-200 bg-white hover:border-blue-400 hover:bg-blue-50/40 dark:border-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700'
          } ${isUploading ? 'cursor-wait opacity-70' : ''}`,
        })}
      >
        <input {...getInputProps()} />
        <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-slate-700 dark:text-blue-400">
          <ShieldCheck size={27} aria-hidden="true" />
        </span>
        <p className="text-base font-semibold text-gray-800 dark:text-gray-100">
          {isDragActive
            ? 'Fayllarni shu yerga tashlang'
            : 'WayDrop’ga fayl yuklash'}
        </p>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Fayllarni tanlang yoki shu yerga sudrab tashlang. Ular 1 soatdan keyin
          o‘chiriladi.
        </p>
      </div>

      {uploadError && (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {uploadError}
        </p>
      )}

      {isUploading && (
        <div className="mt-4">
          <Loader label="WayDrop’ga yuklanmoqda..." />
        </div>
      )}

      <section
        aria-label="Vaqtinchalik fayllar ro‘yxati"
        className="mt-8 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-4 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <ShieldCheck size={20} aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-gray-900 dark:text-white">
                Vaqtinchalik fayllar
              </h2>
              {!isLoading && !loadingError && (
                <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                  {activeFiles.length} ta fayl
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={loadFiles}
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-700 shadow-sm transition hover:border-blue-200 hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-wait disabled:opacity-60 dark:border-slate-600 dark:bg-slate-800 dark:text-gray-200"
          >
            <RefreshCw
              size={16}
              aria-hidden="true"
              className={isLoading ? 'animate-spin' : ''}
            />
            Yangilash
          </button>
        </div>

        <div className="p-4 sm:p-5">
          {loadingError ? (
            <p
              role="alert"
              className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {loadingError}
            </p>
          ) : isLoading ? (
            <Loader label="WayDrop fayllari yuklanmoqda..." />
          ) : activeFiles.length === 0 ? (
            <EmptyState description="Yuklagan vaqtinchalik fayllaringiz shu yerda ko‘rinadi." />
          ) : (
            <ul className="divide-y divide-gray-100 dark:divide-slate-700">
              {activeFiles.map((file) => {
                const FileIcon = getFileIcon(file.name)
                const isExpiringSoon =
                  Date.parse(file.expiresAt) - now <= 5 * 60 * 1000

                return (
                  <li
                    key={file.id}
                    className="flex flex-wrap items-center gap-3 py-4 first:pt-0 last:pb-0 sm:flex-nowrap sm:gap-4"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-slate-700 dark:text-blue-400">
                      <FileIcon size={21} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-gray-800 dark:text-gray-100">
                        {file.name}
                      </span>
                      <span className="mt-1 block text-xs text-gray-500 dark:text-gray-400">
                        {formatFileSize(file.size)}
                      </span>
                    </span>
                    <span
                      className={`ml-auto inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                        isExpiringSoon
                          ? 'bg-red-50 text-red-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                      aria-label={`${formatRemainingTime(file.expiresAt, now)} dan keyin o‘chadi`}
                    >
                      <Clock3 size={14} aria-hidden="true" />
                      {formatRemainingTime(file.expiresAt, now)}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </section>
    </div>
  )
}

export default WayDrop

import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import { Download, RefreshCw } from 'lucide-react'
import { io } from 'socket.io-client'
import toast from 'react-hot-toast'
import api, { API_BASE_URL } from '../services/api.js'
import EmptyState from '../components/EmptyState.jsx'
import Loader from '../components/Loader.jsx'
import { getFileIcon, isImageFile } from '../utils/fileHelpers.js'

function getErrorMessage(error) {
  if (axios.isAxiosError(error)) {
    const serverMessage = error.response?.data?.message
    if (typeof serverMessage === 'string') return serverMessage
    if (!error.response) {
      return 'Backend serverga ulanib bo‘lmadi. Server ishlayotganini tekshiring.'
    }
  }

  if (error instanceof Error) return error.message
  return 'Fayllar bilan ishlashda xatolik yuz berdi.'
}

function normalizeFiles(data) {
  const fileList = Array.isArray(data) ? data : data?.files
  if (!Array.isArray(fileList)) {
    throw new Error('Backend javobida fayllar ro‘yxati topilmadi.')
  }

  return fileList.map((file, index) => {
    const name = file.name || file.filename || file.originalname
    if (typeof name !== 'string' || name.length === 0) {
      throw new Error(`Backend qaytargan ${index + 1}-fayl nomi noto‘g‘ri.`)
    }

    return {
      id: `${name}-${file.uploadedAt || file.createdAt || index}`,
      name,
      size: Number(file.size),
      uploadedAt:
        file.uploadedAt || file.createdAt || file.uploaded_at || file.date,
    }
  })
}

async function fetchFiles() {
  const response = await api.get('/api/files')
  return normalizeFiles(response.data)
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

function formatUploadDate(value) {
  if (!value) return 'Vaqti ko‘rsatilmagan'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)

  return new Intl.DateTimeFormat('uz-UZ', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function FileImagePreview({ src }) {
  const [isAvailable, setIsAvailable] = useState(true)

  if (!isAvailable) return null

  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      onError={() => setIsAvailable(false)}
      className="h-11 w-11 rounded-xl object-cover"
    />
  )
}

function Receive() {
  const [files, setFiles] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadingError, setLoadingError] = useState('')
  const [downloadError, setDownloadError] = useState('')
  const [downloadingFile, setDownloadingFile] = useState('')

  const loadFiles = useCallback(async () => {
    setIsLoading(true)
    setLoadingError('')

    try {
      setFiles(await fetchFiles())
    } catch (error) {
      setLoadingError(getErrorMessage(error))
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    let isActive = true

    fetchFiles()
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
    const socket = io(API_BASE_URL)
    const handleNewFile = () => {
      toast.success('📥 Yangi fayl qabul qilindi!')
      loadFiles()
    }

    socket.on('new_file', handleNewFile)

    return () => {
      socket.off('new_file', handleNewFile)
      socket.disconnect()
    }
  }, [loadFiles])

  const downloadFile = async (file) => {
    setDownloadingFile(file.id)
    setDownloadError('')

    try {
      const response = await api.get(
        `/api/download/${encodeURIComponent(file.name)}`,
        { responseType: 'blob' },
      )
      const objectUrl = URL.createObjectURL(response.data)
      const link = document.createElement('a')
      link.href = objectUrl
      link.download = file.name
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(objectUrl)
    } catch (error) {
      setDownloadError(`${file.name}: ${getErrorMessage(error)}`)
    } finally {
      setDownloadingFile('')
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl">
      <header className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-3xl">
          Fayl Qabul Qilish <span className="text-gray-400 dark:text-gray-500">(Receive)</span>
        </h1>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Backend serverga yuklangan fayllarni ko‘ring va yuklab oling.
        </p>
      </header>

      <section className="mt-8" aria-labelledby="received-files-heading">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h2
              id="received-files-heading"
              className="text-lg font-bold text-gray-900 dark:text-white"
            >
              Kelgan fayllar
            </h2>
            {!isLoading && !loadingError && (
              <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600 dark:bg-slate-700 dark:text-gray-300">
                {files.length} ta fayl
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={loadFiles}
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm font-semibold text-gray-700 shadow-sm transition hover:border-blue-200 hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60 dark:border-slate-600 dark:bg-slate-800 dark:text-gray-200 dark:hover:border-slate-500"
          >
            <RefreshCw
              size={16}
              aria-hidden="true"
              className={isLoading ? 'animate-spin' : ''}
            />
            Yangilash
          </button>
        </div>

        {loadingError && (
          <div
            role="alert"
            className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {loadingError}
          </div>
        )}

        {downloadError && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {downloadError}
          </div>
        )}

        {isLoading ? (
          <Loader label="Fayllar yuklanmoqda..." />
        ) : !loadingError && files.length === 0 ? (
          <EmptyState />
        ) : !loadingError ? (
          <ul className="grid gap-3">
            {files.map((file) => {
              const FileTypeIcon = getFileIcon(file.name)

              return (
                <li
                  key={file.id}
                  className="flex flex-wrap items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition hover:shadow-md dark:border-slate-700 dark:bg-slate-800 dark:hover:shadow-none sm:flex-nowrap sm:gap-4 sm:p-5"
                >
                  <span className="flex shrink-0 items-center gap-2">
                    {isImageFile(file.name) && (
                      <FileImagePreview
                        src={`${API_BASE_URL}/uploads/${encodeURIComponent(file.name)}`}
                      />
                    )}
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <FileTypeIcon size={21} aria-hidden="true" />
                    </span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-gray-800 dark:text-gray-100">
                      {file.name}
                    </span>
                    <span className="mt-1 flex flex-wrap gap-x-2 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
                      <span>{formatFileSize(file.size)}</span>
                      <span aria-hidden="true">·</span>
                      <span>Yuklangan: {formatUploadDate(file.uploadedAt)}</span>
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => downloadFile(file)}
                    disabled={Boolean(downloadingFile)}
                    className="ml-auto inline-flex shrink-0 items-center gap-2 rounded-lg bg-emerald-500 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60"
                  >
                    <Download size={16} aria-hidden="true" />
                    {downloadingFile === file.id
                      ? 'Yuklanmoqda...'
                      : 'Yuklab olish'}
                  </button>
                </li>
              )
            })}
          </ul>
        ) : null}
      </section>
    </div>
  )
}

export default Receive

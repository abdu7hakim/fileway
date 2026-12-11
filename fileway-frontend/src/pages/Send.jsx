import { useCallback, useEffect, useRef, useState } from 'react'
import { Upload, X } from 'lucide-react'
import { useDropzone } from 'react-dropzone'
import axios from 'axios'
import toast from 'react-hot-toast'
import { uploadFile } from '../services/api.js'
import { getRoomSession } from '../services/roomSession.js'
import Loader from '../components/Loader.jsx'
import { getFileIcon, isImageFile } from '../utils/fileHelpers.js'

function getFileKey(file) {
  return `${file.name}-${file.size}-${file.lastModified}`
}

function getUploadErrorMessage(error) {
  if (axios.isAxiosError(error)) {
    const serverMessage = error.response?.data?.message
    if (typeof serverMessage === 'string') return serverMessage
    if (!error.response) {
      return 'Backend serverga ulanib bo‘lmadi. Server ishlayotganini tekshiring.'
    }
  }

  return 'Faylni yuborishda xatolik yuz berdi. Qayta urinib ko‘ring.'
}

function getFileType(file) {
  const extension = file.name.split('.').pop()
  return extension && extension !== file.name
    ? extension.toUpperCase()
    : file.type || 'Noma’lum'
}

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 * 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`
}

function Send() {
  const roomId = getRoomSession()?.roomId
  const [files, setFiles] = useState([])
  const [notice, setNotice] = useState(null)
  const [uploadStates, setUploadStates] = useState({})
  const [isUploading, setIsUploading] = useState(false)
  const [imagePreviews, setImagePreviews] = useState({})
  const imagePreviewUrls = useRef({})

  useEffect(
    () => () => {
      Object.values(imagePreviewUrls.current).forEach((url) =>
        URL.revokeObjectURL(url),
      )
    },
    [],
  )

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    if (acceptedFiles.length > 0) {
      const newFiles = []
      acceptedFiles.forEach((file) => {
        const isDuplicate = (candidate) =>
          candidate.name === file.name &&
          candidate.size === file.size &&
          candidate.lastModified === file.lastModified
        if (!files.some(isDuplicate) && !newFiles.some(isDuplicate)) {
          newFiles.push(file)
        }
      })
      setFiles((currentFiles) => [...currentFiles, ...newFiles])

      newFiles.forEach((file) => {
        if (isImageFile(file.name)) {
          imagePreviewUrls.current[getFileKey(file)] =
            URL.createObjectURL(file)
        }
      })
      setImagePreviews({ ...imagePreviewUrls.current })
      setNotice(null)
    }

    if (rejectedFiles.length > 0) {
      setNotice({
        type: 'error',
        message: 'Tanlangan faylni qo‘shib bo‘lmadi. Boshqa faylni tanlang.',
      })
    }
  }, [files])

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    noClick: true,
    noKeyboard: true,
    disabled: isUploading,
  })

  const removeFile = (fileToRemove) => {
    const key = getFileKey(fileToRemove)
    const previewUrl = imagePreviewUrls.current[key]
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
      delete imagePreviewUrls.current[key]
      setImagePreviews({ ...imagePreviewUrls.current })
    }

    setFiles((currentFiles) =>
      currentFiles.filter((file) => file !== fileToRemove),
    )
    setUploadStates((currentStates) => {
      const nextStates = { ...currentStates }
      delete nextStates[key]
      return nextStates
    })
    setNotice(null)
  }

  const handleSend = async () => {
    const pendingFiles = files.filter(
      (file) => uploadStates[getFileKey(file)]?.status !== 'success',
    )
    if (pendingFiles.length === 0 || isUploading) return

    setIsUploading(true)
    setNotice(null)
    const failedFiles = []

    try {
      for (const file of pendingFiles) {
        const key = getFileKey(file)
        setUploadStates((currentStates) => ({
          ...currentStates,
          [key]: { status: 'uploading', progress: 0 },
        }))

        try {
          await uploadFile(file, roomId, (progress) => {
            setUploadStates((currentStates) => ({
              ...currentStates,
              [key]: { status: 'uploading', progress },
            }))
          })
          setUploadStates((currentStates) => ({
            ...currentStates,
            [key]: { status: 'success', progress: 100 },
          }))
        } catch (error) {
          failedFiles.push({
            name: file.name,
            message: getUploadErrorMessage(error),
          })
          setUploadStates((currentStates) => ({
            ...currentStates,
            [key]: { status: 'error', progress: 0 },
          }))
        }
      }

      if (failedFiles.length > 0) {
        const errorDetails = failedFiles
          .map(({ name, message }) => `${name}: ${message}`)
          .join(' ')
        setNotice({
          type: 'error',
          message: `Fayl yuborilmadi. ${errorDetails}`,
        })
      } else {
        toast.success('✅ Fayl muvaffaqiyatli yuborildi!')
      }
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl">
      <header className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-3xl">
          Fayl Yuborish <span className="text-gray-400 dark:text-gray-500">(Send)</span>
        </h1>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Yubormoqchi bo‘lgan fayllaringizni tanlang yoki shu yerga sudrab
          tashlang.
        </p>
      </header>

      <div
        {...getRootProps({
          className: `flex min-h-64 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 py-10 text-center transition-colors sm:min-h-72 sm:px-8 ${
            isDragActive
              ? 'border-blue-500 bg-blue-50'
              : 'border-blue-200 bg-white hover:border-blue-400 hover:bg-blue-50/40'
          }`,
        })}
      >
        <input {...getInputProps()} />
        <span className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <Upload size={30} strokeWidth={1.8} aria-hidden="true" />
        </span>
        <p className="text-base font-semibold text-gray-800 dark:text-gray-100 sm:text-lg">
          {isDragActive
            ? 'Fayllarni shu yerga tashlang'
            : 'Faylni bu yerga tashlang yoki tanlang'}
        </p>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Bir yoki bir nechta faylni sudrab tashlang
        </p>
        <button
          type="button"
          onClick={open}
          className="mt-5 rounded-lg border border-blue-100 bg-white px-4 py-2 text-sm font-semibold text-blue-600 shadow-sm transition hover:border-blue-300 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:border-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700"
        >
          Fayl tanlash
        </button>
      </div>

      {notice && (
        <p
          role={notice.type === 'error' ? 'alert' : 'status'}
          className={`mt-4 rounded-lg px-4 py-3 text-sm ${
            notice.type === 'error'
              ? 'bg-red-50 text-red-700'
              : 'bg-emerald-50 text-emerald-700'
          }`}
        >
          {notice.message}
        </p>
      )}

      {isUploading && (
        <div className="mt-4">
          <Loader label="Fayllar yuborilmoqda..." />
        </div>
      )}

      {files.length > 0 && (
        <section className="mt-7" aria-label="Tanlangan fayllar">
          <h2 className="mb-3 text-sm font-semibold text-gray-800 dark:text-gray-100">
            Tanlangan fayllar ({files.length})
          </h2>
          <ul className="divide-y divide-gray-100 overflow-hidden rounded-xl border border-gray-200 bg-white px-4 shadow-sm dark:divide-slate-700 dark:border-slate-700 dark:bg-slate-800">
            {files.map((file) => {
              const uploadState = uploadStates[getFileKey(file)]
              const FileTypeIcon = getFileIcon(file.name)
              const previewUrl = imagePreviews[getFileKey(file)]

              return (
                <li
                  key={getFileKey(file)}
                  className="flex items-center gap-3 py-3 sm:gap-4"
                >
                  <span className="flex shrink-0 items-center gap-2">
                    {previewUrl && (
                      <img
                        src={previewUrl}
                        alt={`${file.name} rasm prevyusi`}
                        loading="lazy"
                        decoding="async"
                        className="h-10 w-10 rounded-lg object-cover"
                      />
                    )}
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                      <FileTypeIcon size={19} aria-hidden="true" />
                    </span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-gray-800 dark:text-gray-100">
                      {file.name}
                    </span>
                    <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
                      <span>{formatFileSize(file.size)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{getFileType(file)}</span>
                    </span>
                    {uploadState && (
                      <span className="mt-2 block">
                        <span className="mb-1 flex items-center justify-between text-xs">
                          <span
                            className={
                              uploadState.status === 'error'
                                ? 'text-red-600'
                                : uploadState.status === 'success'
                                  ? 'text-emerald-600'
                                  : 'text-blue-600'
                            }
                          >
                            {uploadState.status === 'error'
                              ? 'Yuborilmadi'
                              : uploadState.status === 'success'
                                ? 'Yuborildi'
                                : 'Yuborilmoqda'}
                          </span>
                          <span className="text-gray-500 dark:text-gray-400">
                            {uploadState.progress}%
                          </span>
                        </span>
                        <span
                          role="progressbar"
                          aria-label={`${file.name} yuborilish jarayoni`}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={uploadState.progress}
                          className="block h-1.5 overflow-hidden rounded-full bg-gray-100 dark:bg-slate-700"
                        >
                          <span
                            className={`block h-full rounded-full transition-all ${
                              uploadState.status === 'error'
                                ? 'bg-red-500'
                                : uploadState.status === 'success'
                                  ? 'bg-emerald-500'
                                  : 'bg-blue-600'
                            }`}
                            style={{ width: `${uploadState.progress}%` }}
                          />
                        </span>
                      </span>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeFile(file)}
                    aria-label={`${file.name} faylini olib tashlash`}
                    disabled={isUploading}
                    className="shrink-0 rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <X size={18} aria-hidden="true" />
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={handleSend}
          disabled={
            isUploading ||
            !files.some(
              (file) => uploadStates[getFileKey(file)]?.status !== 'success',
            )
          }
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:shadow-none"
        >
          <Upload size={17} aria-hidden="true" />
          {isUploading ? 'Yuborilmoqda...' : 'Yuborish'}
        </button>
      </div>
    </div>
  )
}

export default Send

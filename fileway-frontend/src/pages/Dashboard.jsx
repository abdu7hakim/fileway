import { lazy, Suspense, useCallback, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpFromLine,
  Camera,
  Clock3,
  Download,
  FileCheck2,
  Image,
  Laptop,
  QrCode,
  Smartphone,
  Upload,
  UserRound,
} from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { Link, useNavigate } from 'react-router-dom'
import useReceiverRoom from '../hooks/useReceiverRoom.js'
import { joinRoom } from '../services/api.js'
import { clearRoomSession, saveRoomSession } from '../services/roomSession.js'

const QrCameraScanner = lazy(() => import('../components/QrCameraScanner.jsx'))

const localNetworkUrl = typeof window === 'undefined'
  ? import.meta.env.VITE_FILEWAY_LAN_URL
  : ['localhost', '127.0.0.1'].includes(window.location.hostname)
    ? import.meta.env.VITE_FILEWAY_LAN_URL
    : window.location.origin

const activities = [
  {
    icon: ArrowUpFromLine,
    title: 'Azizga fayl yuborildi',
    detail: '5 daqiqa oldin',
    color: 'bg-blue-50 text-blue-600',
  },
  {
    icon: Image,
    title: 'Noutbukdan rasm qabul qilindi',
    detail: '12 daqiqa oldin',
    color: 'bg-emerald-50 text-emerald-600',
  },
  {
    icon: FileCheck2,
    title: 'Fayl almashinuvi muvaffaqiyatli yakunlandi',
    detail: '1 soat oldin',
    color: 'bg-violet-50 text-violet-600',
  },
]

const devices = [
  {
    name: 'Aziz',
    icon: UserRound,
    color: 'bg-violet-100 text-violet-700 ring-violet-200',
  },
  {
    name: 'Noutbuk',
    icon: Laptop,
    color: 'bg-blue-100 text-blue-700 ring-blue-200',
  },
  {
    name: 'Telefon',
    icon: Smartphone,
    color: 'bg-emerald-100 text-emerald-700 ring-emerald-200',
  },
]

const today = new Intl.DateTimeFormat('uz-UZ', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
}).format(new Date())

function Dashboard() {
  const navigate = useNavigate()
  const [selectedRole, setSelectedRole] = useState(null)
  const [senderMode, setSenderMode] = useState(null)
  const [codeParts, setCodeParts] = useState(['', '', '', ''])
  const [joinError, setJoinError] = useState('')
  const [isJoining, setIsJoining] = useState(false)
  const codeInputRefs = useRef([])
  const isJoiningRef = useRef(false)
  const receiverRoom = useReceiverRoom(selectedRole === 'receiver')

  const chooseRole = (role) => {
    clearRoomSession()
    setSelectedRole(role)
    setSenderMode(null)
    setCodeParts(['', '', '', ''])
    setJoinError('')
  }

  const handleJoinCode = useCallback(async (value) => {
    const code = value.trim()
    if (!/^\d{4}$/.test(code) || isJoiningRef.current) return

    isJoiningRef.current = true
    setIsJoining(true)
    setJoinError('')
    try {
      const response = await joinRoom(code)
      const roomId = response.data?.roomId
      if (typeof roomId !== 'string' || roomId.length === 0) {
        throw new Error('Backend xona ID qaytarmadi.')
      }

      saveRoomSession('sender', roomId)
      navigate('/send')
    } catch (error) {
      const serverMessage = error.response?.data?.message
      setJoinError(
        typeof serverMessage === 'string'
          ? serverMessage
          : error instanceof Error
            ? error.message
            : 'Xonaga ulanib bo‘lmadi. Kodni tekshirib qayta urinib ko‘ring.',
      )
    } finally {
      isJoiningRef.current = false
      setIsJoining(false)
    }
  }, [navigate])

  const handleCodeInput = (index, value) => {
    const digits = value.replace(/\D/g, '').slice(0, 4)
    if (digits.length > 1) {
      const nextParts = [...digits.padEnd(4, ' ').slice(0, 4)]
        .map((digit) => digit.trim())
      setCodeParts(nextParts)
      codeInputRefs.current[Math.min(digits.length, 3)]?.focus()
      return
    }

    setCodeParts((currentParts) => {
      const nextParts = [...currentParts]
      nextParts[index] = digits
      return nextParts
    })
    if (digits && index < 3) codeInputRefs.current[index + 1]?.focus()
  }

  const handleCodePaste = (event) => {
    const digits = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4)
    if (!digits) return

    event.preventDefault()
    setCodeParts([...digits.padEnd(4, ' ').slice(0, 4)].map((digit) => digit.trim()))
    codeInputRefs.current[Math.min(digits.length, 3)]?.focus()
  }

  return (
    <div className="mx-auto w-full max-w-6xl">
      <header className="grid grid-cols-1 items-center gap-3 border-b border-gray-200 pb-5 dark:border-slate-700 sm:grid-cols-3">
        <Link
          to="/dashboard"
          className="w-fit text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white"
          aria-label="FileWay bosh sahifa"
        >
          FileWay<span className="text-[#2563EB]">.</span>
        </Link>
        <p className="text-sm font-medium capitalize text-gray-500 dark:text-gray-400 sm:text-center">
          {today}
        </p>
        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-100 bg-white px-3.5 py-2 text-sm font-medium text-gray-700 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-gray-200 sm:ml-auto">
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 rounded-full bg-[#10B981] shadow-[0_0_10px_rgba(16,185,129,0.55)]"
          />
          <span>ONLINE</span>
          <span aria-hidden="true" className="text-gray-300">
            ·
          </span>
          <span className="text-gray-500 dark:text-gray-400">Active</span>
        </div>
      </header>

      <section
        aria-label="Telefon orqali ulanish"
        className="mt-6 flex flex-col items-center gap-5 rounded-2xl border border-white bg-white p-5 shadow-[8px_8px_24px_rgba(15,23,42,0.07),-8px_-8px_24px_rgba(255,255,255,0.9)] dark:border-slate-700 dark:bg-slate-800 dark:shadow-none sm:flex-row sm:p-6"
      >
        <div className="rounded-2xl bg-white p-3 shadow-[0_6px_20px_rgba(15,23,42,0.1)] ring-1 ring-gray-100">
          <QRCodeSVG
            value={localNetworkUrl}
            size={132}
            level="H"
            title="FileWay mahalliy tarmoq manzili"
            className="h-32 w-32"
          />
        </div>
        <div className="text-center sm:text-left">
          <h2 className="text-base font-bold text-gray-900 dark:text-white">
            Telefon orqali ulanish uchun skanerlang
          </h2>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Telefon va kompyuter bir xil Wi-Fi tarmog‘ida bo‘lishi kerak.
          </p>
          <p className="mt-3 break-all rounded-lg bg-gray-50 px-3 py-2 font-mono text-xs text-gray-600 dark:bg-slate-700 dark:text-gray-300">
            {localNetworkUrl}
          </p>
        </div>
      </section>

      <section
        aria-label="Fayl almashish"
        className="mt-7 grid gap-5 md:grid-cols-2"
      >
        <button
          type="button"
          onClick={() => navigate('/send')}
          className="group relative w-full overflow-hidden rounded-3xl bg-[#2563EB] p-6 text-left text-white shadow-[0_16px_40px_rgba(37,99,235,0.2),inset_0_1px_1px_rgba(255,255,255,0.25)] transition duration-300 hover:-translate-y-1 hover:scale-[1.02] hover:shadow-[0_22px_48px_rgba(37,99,235,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 sm:p-8"
        >
          <span className="absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-125" />
          <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 shadow-inner ring-1 ring-white/20">
            <Upload size={27} strokeWidth={2} aria-hidden="true" />
          </span>
          <span className="relative mt-7 block text-xl font-bold">Send</span>
          <span className="relative mt-1 block text-sm text-blue-100">
            Fayl yuborish
          </span>
          <span className="relative mt-6 inline-flex items-center gap-2 text-sm font-semibold text-white/95">
            Yuborishni boshlash
            <ArrowRight
              size={17}
              aria-hidden="true"
              className="transition-transform group-hover:translate-x-1"
            />
          </span>
        </button>

        <button
          type="button"
          onClick={() => navigate('/receive')}
          className="group relative w-full overflow-hidden rounded-3xl bg-[#10B981] p-6 text-left text-white shadow-[0_16px_40px_rgba(16,185,129,0.2),inset_0_1px_1px_rgba(255,255,255,0.25)] transition duration-300 hover:-translate-y-1 hover:scale-[1.02] hover:shadow-[0_22px_48px_rgba(16,185,129,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 sm:p-8"
        >
          <span className="absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-125" />
          <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 shadow-inner ring-1 ring-white/20">
            <Download size={27} strokeWidth={2} aria-hidden="true" />
          </span>
          <span className="relative mt-7 block text-xl font-bold">Receive</span>
          <span className="relative mt-1 block text-sm text-emerald-50">
            Fayl qabul qilish
          </span>
          <span className="relative mt-6 inline-flex items-center gap-2 text-sm font-semibold text-white/95">
            Faylni qabul qilish
            <ArrowRight
              size={17}
              aria-hidden="true"
              className="transition-transform group-hover:translate-x-1"
            />
          </span>
        </button>
      </section>

      <section className="mt-8">
        <div className="mb-4">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Tezkor yuborish</h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Yaqinda fayl almashilgan qurilmalar
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {devices.map(({ name, icon: Icon, color }) => (
            <Link
              key={name}
              to="/send"
              className="group flex min-w-28 items-center gap-3 rounded-2xl border border-gray-100 bg-white px-3 py-3 shadow-[0_5px_18px_rgba(15,23,42,0.05)] transition hover:-translate-y-0.5 hover:border-blue-100 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:shadow-none dark:hover:border-slate-600"
            >
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ring-1 ${color}`}
              >
                <Icon size={20} aria-hidden="true" />
              </span>
              <span className="text-sm font-semibold text-gray-700 transition-colors group-hover:text-blue-600 dark:text-gray-200">
                {name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <div className="mb-4 flex items-center gap-2">
          <Clock3 size={19} className="text-gray-400" aria-hidden="true" />
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">So&apos;nggi faoliyatlar</h2>
        </div>
        <ul className="divide-y divide-gray-100 rounded-2xl border border-gray-100 bg-white px-4 shadow-[0_8px_24px_rgba(15,23,42,0.04)] dark:divide-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:shadow-none sm:px-5">
          {activities.map(({ icon: Icon, title, detail, color }) => (
            <li
              key={title}
              className="flex items-center gap-3 py-4 first:pt-5 last:pb-5 sm:gap-4"
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${color}`}
              >
                <Icon size={19} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-gray-800 dark:text-gray-100">
                  {title}
                </span>
                <span className="mt-1 block text-xs text-gray-500 dark:text-gray-400">{detail}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="connection-title"
      >
        <div className="max-h-[calc(100vh-2rem)] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl dark:bg-slate-800 sm:p-9">
          {selectedRole === null ? (
            <>
              <div className="mx-auto mb-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-300">
                <Smartphone size={28} aria-hidden="true" />
              </div>
              <h2
                id="connection-title"
                className="text-center text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl"
              >
                Qurilmani ulash
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-center text-sm text-slate-500 dark:text-slate-400">
                Fayl almashishni boshlashdan oldin ushbu qurilmadagi rolingizni tanlang.
              </p>
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => chooseRole('receiver')}
                  className="group rounded-2xl border border-emerald-100 bg-emerald-50/70 p-6 text-left transition hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-slate-600 dark:bg-slate-700"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500 text-white">
                    <Download size={23} aria-hidden="true" />
                  </span>
                  <span className="mt-5 block text-lg font-bold text-slate-900 dark:text-white">
                    Men qabul qiluvchiman
                  </span>
                  <span className="mt-1 block text-sm font-medium text-emerald-700 dark:text-emerald-300">
                    Receiver
                  </span>
                  <span className="mt-3 block text-sm text-slate-600 dark:text-slate-300">
                    QR kod yoki 4 xonali kod ko‘rsating.
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => chooseRole('sender')}
                  className="group rounded-2xl border border-blue-100 bg-blue-50/70 p-6 text-left transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-600 dark:bg-slate-700"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white">
                    <Upload size={23} aria-hidden="true" />
                  </span>
                  <span className="mt-5 block text-lg font-bold text-slate-900 dark:text-white">
                    Men yuboruvchiman
                  </span>
                  <span className="mt-1 block text-sm font-medium text-blue-700 dark:text-blue-300">
                    Sender
                  </span>
                  <span className="mt-3 block text-sm text-slate-600 dark:text-slate-300">
                    Qabul qiluvchining QR kodini skanerlang yoki kodini kiriting.
                  </span>
                </button>
              </div>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  setSelectedRole(null)
                  setSenderMode(null)
                  setJoinError('')
                }}
                className="mb-5 inline-flex items-center gap-2 rounded-lg px-2 py-1 text-sm font-semibold text-slate-500 transition hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-300 dark:hover:text-white"
              >
                <ArrowLeft size={17} aria-hidden="true" />
                Rolni o‘zgartirish
              </button>

              {selectedRole === 'receiver' ? (
                <div className="text-center">
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                    <QrCode size={25} aria-hidden="true" />
                  </div>
                  <h2
                    id="connection-title"
                    className="text-2xl font-bold text-slate-900 dark:text-white"
                  >
                    Yuboruvchi qurilmani ulang
                  </h2>
                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                    QR kodni skanerlang yoki quyidagi vaqtinchalik kodni kiriting.
                  </p>
                  <div className="mx-auto mt-6 flex w-fit flex-col items-center rounded-3xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-600">
                    {receiverRoom.code ? (
                      <QRCodeSVG
                        value={receiverRoom.code}
                        size={240}
                        level="H"
                        title="FileWay xonaga ulanish QR kodi"
                        className="h-60 w-60"
                      />
                    ) : (
                      <div className="flex h-60 w-60 items-center justify-center text-sm text-slate-500">
                        {receiverRoom.isLoading ? 'Xona yaratilmoqda...' : 'QR kod mavjud emas'}
                      </div>
                    )}
                    <span className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                      4 xonali kod
                    </span>
                    <span className="mt-1 font-mono text-4xl font-extrabold tracking-[0.25em] text-slate-900 dark:text-slate-900">
                      {receiverRoom.code || '----'}
                    </span>
                  </div>
                  {receiverRoom.error && (
                    <p role="alert" className="mt-4 text-sm text-red-600">
                      {receiverRoom.error}
                    </p>
                  )}
                  <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                    Kod 40 soniyadan oldin avtomatik yangilanadi.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={receiverRoom.refresh}
                      disabled={receiverRoom.isLoading}
                      className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      {receiverRoom.isLoading ? 'Yangilanmoqda...' : 'Kodni yangilash'}
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/receive')}
                      disabled={!receiverRoom.roomId}
                      className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Fayllarni qabul qilish
                      <ArrowRight size={17} className="ml-2 inline" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mx-auto max-w-xl">
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                    <Upload size={24} aria-hidden="true" />
                  </div>
                  <h2
                    id="connection-title"
                    className="text-center text-2xl font-bold text-slate-900 dark:text-white"
                  >
                    Qabul qiluvchi xonasiga ulaning
                  </h2>
                  <p className="mt-2 text-center text-sm text-slate-500 dark:text-slate-400">
                    QR kodni skanerlang yoki qabul qiluvchining 4 xonali kodini kiriting.
                  </p>

                  {!senderMode ? (
                    <div className="mt-7 grid gap-3 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => setSenderMode('scan')}
                        className="flex items-center justify-center gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-5 font-semibold text-blue-800 transition hover:border-blue-300 hover:bg-blue-100 dark:border-slate-600 dark:bg-slate-700 dark:text-blue-200"
                      >
                        <Camera size={22} aria-hidden="true" />
                        QR skanerlash
                      </button>
                      <button
                        type="button"
                        onClick={() => setSenderMode('manual')}
                        className="flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-5 font-semibold text-slate-800 transition hover:border-blue-300 hover:bg-blue-50 dark:border-slate-600 dark:bg-slate-700 dark:text-white"
                      >
                        <QrCode size={22} aria-hidden="true" />
                        Kodni qo‘lda kiritish
                      </button>
                    </div>
                  ) : (
                    <div className="mt-6">
                      {senderMode === 'scan' ? (
                        <>
                          <Suspense
                            fallback={
                              <p className="py-8 text-center text-sm text-slate-500">
                                QR skaner yuklanmoqda...
                              </p>
                            }
                          >
                            <QrCameraScanner onScan={handleJoinCode} />
                          </Suspense>
                          <p className="mt-3 text-center text-xs text-slate-500 dark:text-slate-400">
                            Kamera ishlamasa, kodni qo‘lda kiriting.
                          </p>
                        </>
                      ) : (
                        <form
                          onSubmit={(event) => {
                            event.preventDefault()
                            handleJoinCode(codeParts.join(''))
                          }}
                        >
                          <div className="flex justify-center gap-3">
                            {codeParts.map((part, index) => (
                              <input
                                key={index}
                                ref={(element) => {
                                  codeInputRefs.current[index] = element
                                }}
                                value={part}
                                onChange={(event) =>
                                  handleCodeInput(index, event.target.value)
                                }
                                onKeyDown={(event) => {
                                  if (
                                    event.key === 'Backspace' &&
                                    !part &&
                                    index > 0
                                  ) {
                                    codeInputRefs.current[index - 1]?.focus()
                                  }
                                }}
                                onPaste={handleCodePaste}
                                inputMode="numeric"
                                pattern="[0-9]*"
                                maxLength={4}
                                aria-label={`Kodning ${index + 1}-raqami`}
                                className="h-14 w-12 rounded-xl border border-slate-200 bg-slate-50 text-center font-mono text-2xl font-bold text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 dark:border-slate-600 dark:bg-slate-700 dark:text-white dark:focus:ring-blue-900 sm:h-16 sm:w-14"
                              />
                            ))}
                          </div>
                          <button
                            type="submit"
                            disabled={codeParts.join('').length !== 4 || isJoining}
                            className="mt-5 w-full rounded-xl bg-blue-600 px-5 py-3 font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {isJoining ? 'Ulanmoqda...' : 'Xonaga ulanish'}
                          </button>
                        </form>
                      )}
                      {joinError && (
                        <p role="alert" className="mt-4 text-center text-sm text-red-600">
                          {joinError}
                        </p>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setSenderMode(null)
                          setJoinError('')
                        }}
                        className="mx-auto mt-4 block text-sm font-semibold text-slate-500 underline-offset-4 hover:underline dark:text-slate-300"
                      >
                        Boshqa ulanish usulini tanlash
                      </button>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default Dashboard

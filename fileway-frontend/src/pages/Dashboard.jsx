import {
  ArrowRight,
  ArrowUpFromLine,
  Clock3,
  Download,
  FileCheck2,
  Image,
  Laptop,
  Smartphone,
  Upload,
  UserRound,
} from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { Link, useNavigate } from 'react-router-dom'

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
    </div>
  )
}

export default Dashboard

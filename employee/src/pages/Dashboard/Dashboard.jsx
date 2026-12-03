import { useEffect, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  CalendarDays,
  Clock3,
  DollarSign,
  FileText,
  ShieldCheck,
  Star,
  ChevronRight,
  Megaphone,
} from 'lucide-react'
import { useEmployeeStore } from '../../store/index.js'
import { loadDashboard } from '../../services/work/attendanceService.js'
import useAttendance from '../../hooks/work/useAttendance.js'
import CheckInOutWidget from '../../components/attendance/CheckInOutWidget.jsx'
import { formatTime } from '../../utils/formatters/attendanceTime.js'

const operations = [
  {
    to: '/employee/payroll',
    title: 'My Payroll & Payslips',
    description: 'View your salary, deductions, and payslips',
    Icon: DollarSign,
    tone: 'green',
  },
  {
    to: '/employee/leave/request',
    title: 'Request Leave',
    description: 'Submit leave and follow approval status',
    Icon: CalendarDays,
    tone: 'amber',
  },
  {
    to: '/employee/reports',
    title: 'Submit Report',
    description: 'Send findings and recommendations to HR',
    Icon: FileText,
    tone: 'blue',
  },
]

function DashboardContent({ data, search }) {
  const attendance = useAttendance(data.attendance)
  const portalBusy = useEmployeeStore(
    (state) =>
      state.securityBusy ||
      state.profileBusy ||
      state.attendanceBusy ||
      state.leaveBusy ||
      state.reportBusy,
  )
  const user = data.user
  const state = attendance.state
  const duty = state?.record?.checkOut
    ? 'Completed'
    : state?.record?.checkIn
      ? 'Checked In'
      : 'Pending'
  const announcements = (data?.announcements || []).filter((item) => {
    const title = typeof item?.title === 'string' ? item.title : ''
    const content = typeof item?.content === 'string' ? item.content : (Array.isArray(item?.content) ? item.content.join(' ') : '')
    const q = (search || '').trim().toLowerCase()
    return `${title} ${content}`.toLowerCase().includes(q)
  })

  const statistics = [
    {
      label: 'Today’s Duty',
      value: state ? duty : 'Unavailable',
      detail: state?.record?.checkIn
        ? `Check-in: ${formatTime(state.record.checkIn, state.timeZone)}${state.record.status === 'LATE' ? ' · Late' : ''}`
        : 'Awaiting office check-in',
      Icon: Clock3,
      tone: state?.record?.checkIn ? 'green' : 'amber',
      text: true,
    },
    {
      label: 'Leave Balance',
      value: data.leaveBalance ?? '—',
      detail: data.leaveBalance == null ? 'No leave balance assigned' : 'Available days',
      Icon: CalendarDays,
      tone: 'green',
    },
    {
      label: 'Job Grade & Scale',
      value: user.grade || 'Unassigned',
      detail:
        user.baseSalary == null
          ? 'Salary scale unassigned'
          : `Base: ${new Intl.NumberFormat('en', { style: 'currency', currency: 'ETB', maximumFractionDigits: 0 }).format(user.baseSalary)}`,
      Icon: Star,
      tone: 'blue',
      text: true,
    },
    {
      label: 'Employment Status',
      value: user.employmentStatus || 'Unassigned',
      detail: user.employmentType || 'Employment details unassigned',
      Icon: ShieldCheck,
      tone: 'green',
      text: true,
    },
  ]

  const toneClasses = {
    green: 'text-[#0d6b52] bg-[#e6f7f1]',
    amber: 'text-[#b45309] bg-[#fef3c7]',
    blue: 'text-[#0369a1] bg-[#e0f2fe]',
  }

  const dotClasses = {
    green: 'bg-[#00b887]',
    amber: 'bg-[#f59e0b]',
    blue: 'bg-[#0ea5e9]',
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 14 },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.35,
        ease: [0.25, 0.1, 0.25, 1],
      },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Exact original intro section */}
      <motion.section
        variants={itemVariants}
        className="flex flex-col md:flex-row md:items-start justify-between gap-5 pb-1"
        aria-labelledby="dashboard-title"
      >
        <div>
          <div className="flex items-center gap-2.5 mb-2 text-[#7c988e] text-[11px]">
            <span className="font-bold tracking-[1.4px] text-[#0d6b52] uppercase">
              EMPLOYEE WORKSPACE
            </span>
            <span className="w-px h-2.5 bg-[#dbebe3]" />
            <span>Employee Portal</span>
          </div>

          <h1 id="dashboard-title" className="text-2xl sm:text-3xl font-bold text-[#0a4738] tracking-tight leading-tight">
            Welcome back, {user.fullName}!
          </h1>

          <p className="mt-1.5 text-xs sm:text-[13px] text-[#516d63] leading-relaxed">
            {user.department || 'Department unassigned'} · Serial:{' '}
            <strong className="font-semibold text-[#0a4738]">{user.serialNumber}</strong>
          </p>

          <p className="mt-0.5 text-xs text-[#7c988e] leading-relaxed">
            Your attendance, employment details, and department updates in one place.
          </p>
        </div>

        <div className="flex flex-col sm:items-end gap-3 shrink-0 self-start sm:self-auto">
          <div className="flex items-center gap-2 text-[#516d63] text-xs">
            <CalendarDays className="w-4 h-4 text-[#0d6b52]" />
            <time dateTime={data.attendance.date} className="font-medium text-[#0a4738]">
              {new Intl.DateTimeFormat('en', {
                timeZone: data.attendance.timeZone,
                weekday: 'short',
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              }).format(new Date(data.attendance.serverTime))}
            </time>
          </div>
          <CheckInOutWidget
            attendance={attendance}
            compact
          />
        </div>
      </motion.section>

      {attendance.error && (
        <p
          role="alert"
          className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700"
        >
          {attendance.error}
        </p>
      )}

      {/* 4 Stat Cards without truncation and clean layout */}
      <motion.section
        variants={itemVariants}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        aria-label="Employee summary"
      >
        {statistics.map(({ label, value, detail, Icon, tone }) => (
          <motion.article
            key={label}
            variants={itemVariants}
            whileHover={{ y: -4, transition: { duration: 0.2 } }}
            className="bg-white border border-[#dbebe3] rounded-xl p-4 sm:p-5 shadow-xs hover:shadow-md hover:border-[#b9ddd1] transition-shadow duration-200 flex items-start gap-3.5 cursor-default overflow-hidden min-w-0"
          >
            <div
              className={`w-11 h-11 rounded-xl inline-flex items-center justify-center shrink-0 ${toneClasses[tone] || toneClasses.green}`}
            >
              <Icon size={20} />
            </div>
            <div className="min-w-0 flex-1 overflow-hidden">
              <h2 className="text-xs font-medium text-[#516d63] mb-1 truncate" title={label}>
                {label}
              </h2>
              <p
                className={`font-bold text-[#0a4738] tracking-tight mb-2 break-words line-clamp-2 ${String(value ?? '').length > 10
                    ? 'text-base sm:text-lg leading-snug'
                    : 'text-xl sm:text-2xl leading-tight'
                  }`}
                title={typeof value === 'string' || typeof value === 'number' ? String(value) : undefined}
              >
                {value}
              </p>
              <p className="flex items-center gap-1.5 text-[11px] text-[#7c988e] leading-tight">
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotClasses[tone] || dotClasses.green}`}
                />
                <span className="truncate">{detail}</span>
              </p>
            </div>
          </motion.article>
        ))}
      </motion.section>

      {/* Middle row: Attendance widget + Quick Operations */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8">
          <CheckInOutWidget
            attendance={attendance}
            showAction={false}
          />
        </div>

        <section
          className="lg:col-span-4 bg-white border border-[#dbebe3] rounded-xl p-5 sm:p-6 shadow-xs flex flex-col justify-between"
          aria-labelledby="quick-actions-title"
        >
          <div className="mb-4">
            <h2 id="quick-actions-title" className="text-sm sm:text-base font-bold text-[#0a4738]">
              Quick Operations
            </h2>
            <p className="text-xs text-[#7c988e] mt-0.5">Your employee services</p>
          </div>

          <div className="flex flex-col gap-2.5">
            {operations.map(({ to, title, description, Icon, tone }) => (
              <motion.div key={to} whileHover={{ x: 4 }} whileTap={{ scale: 0.99 }}>
                <Link
                  to={to}
                  aria-disabled={portalBusy}
                  onClick={(event) => {
                    if (portalBusy) event.preventDefault()
                  }}
                  className="flex items-center gap-3 p-3 rounded-lg border border-[#dbebe3] bg-white hover:bg-[#f4faf7] hover:border-[#0d6b52]/30 transition-all text-left w-full group cursor-pointer"
                >
                  <div
                    className={`w-9 h-9 rounded-lg inline-flex items-center justify-center shrink-0 ${toneClasses[tone] || toneClasses.green}`}
                  >
                    <Icon size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <strong className="block text-xs font-semibold text-[#0a4738] group-hover:text-[#0d6b52] transition-colors leading-tight">
                      {title}
                    </strong>
                    <small className="block text-[11px] text-[#7c988e] mt-0.5 truncate">
                      {description}
                    </small>
                  </div>
                  <ChevronRight
                    size={15}
                    className="text-[#7c988e] group-hover:text-[#0d6b52] group-hover:translate-x-0.5 transition-all shrink-0"
                  />
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      </motion.div>

      {/* Department announcements */}
      <motion.section
        variants={itemVariants}
        className="bg-white border border-[#dbebe3] rounded-xl p-5 sm:p-6 shadow-xs scroll-mt-24"
        id="department-announcements"
        aria-labelledby="announcements-title"
      >
        <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-[#edf5f1]">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#e6f7f1] text-[#0d6b52] flex items-center justify-center">
              <Megaphone size={15} />
            </div>
            <div>
              <h2 id="announcements-title" className="text-sm sm:text-base font-bold text-[#0a4738]">
                Department Announcements
              </h2>
              <p className="text-xs text-[#7c988e]">Latest updates from Hadiya Science IT Department</p>
            </div>
          </div>
          <span className="rounded-md bg-[#e6f7f1] px-2 py-0.5 text-xs font-semibold text-[#0d6b52]">
            {announcements.length}
          </span>
        </div>

        {announcements.length ? (
          <div className="divide-y divide-[#edf5f1]">
            {announcements.map((item) => (
              <article key={item.id} className="py-3.5 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-start justify-between gap-2 mb-1">
                  <h3 className="text-xs sm:text-sm font-semibold text-[#0a4738]">{item.title}</h3>
                  <time dateTime={item.createdAt} className="text-[11px] text-[#7c988e]">
                    {new Intl.DateTimeFormat('en', {
                      timeZone: data.attendance.timeZone,
                      dateStyle: 'medium',
                    }).format(new Date(item.createdAt))}
                  </time>
                </div>
                <p className="text-xs text-[#516d63] leading-relaxed">{item.content}</p>
              </article>
            ))}
          </div>
        ) : (
          <p className="py-4 text-xs text-[#7c988e] text-center">
            {search.trim()
              ? 'No announcements match your search.'
              : 'No department announcements at the moment.'}
          </p>
        )}
      </motion.section>
    </motion.div>
  )
}

export default function Dashboard() {
  const context = useOutletContext()
  const search = context?.search || ''
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const fetchDash = () => {
      loadDashboard(controller.signal)
        .then((next) => {
          if (!controller.signal.aborted) {
            setData(next)
            setError('')
            useEmployeeStore.getState().setUser(next.user)
          }
        })
        .catch((err) => {
          if (!controller.signal.aborted) setError(err.message)
        })
    }
    fetchDash()
    const timer = window.setInterval(fetchDash, 10000)
    const onFocus = () => {
      if (document.visibilityState === 'visible') fetchDash()
    }
    window.addEventListener('focus', onFocus)
    document.addEventListener('visibilitychange', onFocus)
    return () => {
      controller.abort()
      window.clearInterval(timer)
      window.removeEventListener('focus', onFocus)
      document.removeEventListener('visibilitychange', onFocus)
    }
  }, [attempt])

  if (error)
    return (
      <section className="bg-white border border-[#dbebe3] rounded-xl p-8 shadow-xs max-w-lg mx-auto my-12 text-center">
        <h2 className="text-lg font-bold text-[#0a4738] mb-2">Dashboard unavailable</h2>
        <p role="alert" className="p-3 my-4 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
          {error}
        </p>
        <button
          type="button"
          className="primary-button"
          onClick={() => setAttempt((value) => value + 1)}
        >
          Try again
        </button>
      </section>
    )

  if (!data)
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="w-8 h-8 border-3 border-[#0d6b52] border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm font-semibold text-[#0a4738]">Loading your dashboard…</p>
        <p className="text-xs text-[#7c988e] mt-1">Hadiya Science HRMS Workspace</p>
      </div>
    )

  return (
    <DashboardContent
      data={data}
      search={search}
    />
  )
}

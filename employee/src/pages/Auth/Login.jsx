import { useState } from 'react'
import BrandMark from '../../components/common/BrandMark.jsx'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Navigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { loginSchema } from '../../utils/validation/authSchemas.js'
import { signIn } from '../../services/auth/authService.js'
import { useEmployeeStore } from '../../store/index.js'

export default function Login() {
  const { user, setUser } = useEmployeeStore()
  const [visible, setVisible] = useState(false)
  const [error, setError] = useState('')
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { identifier: '', password: '' },
    resolver: zodResolver(loginSchema),
  })
  if (user)
    return (
      <Navigate
        to={
          user.mustChangePassword
            ? user.role === 'HEAD_DEPARTMENT' || user.portalRole === 'Head Department'
              ? '/head-department/change-password'
              : user.role === 'DEPARTMENT_HEAD' ||
                user.portalRole === 'Team Leader' ||
                user.portalRole === 'Head of Department'
                ? '/team-leader/change-password'
                : '/employee/change-password'
            : user.role === 'HEAD_DEPARTMENT' || user.portalRole === 'Head Department'
              ? '/head-department/dashboard'
              : user.role === 'DEPARTMENT_HEAD' ||
                user.portalRole === 'Team Leader' ||
                user.portalRole === 'Head of Department'
                ? '/team-leader/dashboard'
                : '/employee/dashboard'
        }
        replace
      />
    )

  async function submit(values) {
    setError('')
    try {
      const account = await signIn(values)
      reset()
      setUser(account)
      toast.success(`Welcome back, ${account.fullName || account.username || 'Employee'}!`)
    } catch (error) {
      setError(error.message)
      toast.error(error.message || 'Sign in failed')
    }
  }

  return (
    <main
      className={String.raw`auth-screen employee-base:min-h-[100dvh] employee-base:flex employee-base:items-center
    employee-base:justify-center employee-base:p-[24px] employee-base:[background:var(--page-bg)]
    employee-page:screen-max-480:p-[16px]`}
    >
      <motion.section
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.35, ease: [0.25, 0.1, 0.25, 1] }}
        className={String.raw`auth-card employee-base:w-[100%] employee-base:max-w-[420px] employee-base:p-[36px]
    employee-base:[border:1px_solid_var(--border)] employee-base:rounded-[12px]
    employee-base:[background:white] employee-base:[box-shadow:0_8px_30px_#0a473808]
    employee-page:screen-max-480:p-[24px]`}
        aria-labelledby="login-title"
      >
        <div className="mb-4 flex justify-center">
          <BrandMark className="w-20 h-21" />
        </div>
        <p className="mb-3 text-center text-[13px] font-semibold text-primary">Hadiya Science HRMS</p>
        <h1 id="login-title" className="text-center">Employee login</h1>
        <p className="mt-2.5 text-center text-[13px] leading-[1.6] text-text-secondary">
          Welcome back. Sign in to your employee workspace.
        </p>
        <form
          className="mt-7 space-y-4"
          onSubmit={handleSubmit(submit)}
          noValidate
          aria-busy={isSubmitting}
        >
          <div className="space-y-1.5">
            <label htmlFor="identifier" className="block text-xs font-semibold text-[#0a4738]">
              Username or email
            </label>
            <input
              id="identifier"
              autoComplete="username"
              placeholder="Enter your username or email"
              className="block w-full px-3.5 py-2.5 text-xs bg-[#f4faf7] border border-[#dbebe3] rounded-lg text-[#0a4738] focus:outline-none focus:border-[#0d6b52] focus:bg-white transition-colors"
              style={{ display: 'block', width: '100%', boxSizing: 'border-box' }}
              {...register('identifier', { onChange: () => setError('') })}
              disabled={isSubmitting}
              aria-invalid={!!errors.identifier}
              aria-describedby={errors.identifier ? 'identifier-error' : undefined}
              required
            />
            {errors.identifier && (
              <p
                id="identifier-error"
                className="mt-1 text-xs text-[#b33450]"
              >
                {errors.identifier.message}
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <label htmlFor="login-password" className="block text-xs font-semibold text-[#0a4738]">
              Password
            </label>
            <input
              id="login-password"
              type={visible ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
              className="block w-full px-3.5 py-2.5 text-xs bg-[#f4faf7] border border-[#dbebe3] rounded-lg text-[#0a4738] focus:outline-none focus:border-[#0d6b52] focus:bg-white transition-colors"
              style={{ display: 'block', width: '100%', boxSizing: 'border-box' }}
              {...register('password', { onChange: () => setError('') })}
              disabled={isSubmitting}
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? 'password-error' : undefined}
              required
            />
            {errors.password && (
              <p
                id="password-error"
                className="mt-1 text-xs text-[#b33450]"
              >
                {errors.password.message}
              </p>
            )}
          </div>
          <label className="flex items-center gap-2 text-xs font-medium text-[#516d63] cursor-pointer">
            <input
              type="checkbox"
              className="size-4 accent-[#0d6b52] rounded cursor-pointer"
              checked={visible}
              onChange={(event) => setVisible(event.target.checked)}
              disabled={isSubmitting}
            />
            Show password
          </label>
          {error && (
            <p
              role="alert"
              className="p-3 border border-[#f0d3dc] rounded-lg text-xs leading-relaxed text-[#b42344] bg-[#fff0f3]"
            >
              {error}
            </p>
          )}
          <button
            type="submit"
            className="primary-button w-full min-h-[42px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0d6b52] hover:bg-[#0a5742] text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer disabled:opacity-50"
            style={{ backgroundColor: '#0d6b52', color: '#ffffff', width: '100%' }}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <p className="mt-5 text-center text-[11px] leading-[1.6] text-muted">
          First time here? You’ll set a new password before entering your dashboard.
        </p>
      </motion.section>
    </main>
  )
}

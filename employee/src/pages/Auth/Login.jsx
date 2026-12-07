import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Navigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { loginSchema } from '../../utils/validation/authSchemas.js'
import {
  signIn,
  requestPasswordReset,
  confirmPasswordReset,
} from '../../services/auth/authService.js'
import { useEmployeeStore } from '../../store/index.js'
import BrandMark from '../../components/common/BrandMark.jsx'

export default function Login() {
  const { user, setUser } = useEmployeeStore()
  const [visible, setVisible] = useState(false)
  const [error, setError] = useState('')
  const [resetMode, setResetMode] = useState(false)
  const [resetStep, setResetStep] = useState(1)
  const [resetIdentifier, setResetIdentifier] = useState('')
  const [issuedOtp, setIssuedOtp] = useState('')
  const [otpInput, setOtpInput] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [resetBusy, setResetBusy] = useState(false)
  const [resetError, setResetError] = useState('')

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
            ? user.role === 'DEPARTMENT_HEAD' || user.portalRole === 'Head of Department'
              ? '/head/change-password'
              : '/employee/change-password'
            : user.role === 'DEPARTMENT_HEAD' || user.portalRole === 'Head of Department'
              ? '/head/dashboard'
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
    } catch (err) {
      setError(err.message)
      toast.error(err.message || 'Sign in failed')
    }
  }

  async function handleRequestReset(e) {
    e.preventDefault()
    setResetError('')
    if (!resetIdentifier.trim()) {
      setResetError('Enter your username, employee ID, or email.')
      return
    }
    setResetBusy(true)
    try {
      const data = await requestPasswordReset(resetIdentifier.trim())
      setIssuedOtp(data?.otpCode || '')
      setResetStep(2)
      toast.success(`Verification code generated for ${data?.email || resetIdentifier}.`)
    } catch (err) {
      setResetError(err.message || 'Could not initiate password reset.')
    } finally {
      setResetBusy(false)
    }
  }

  async function handleConfirmReset(e) {
    e.preventDefault()
    setResetError('')
    if (!/^\d{6}$/.test(otpInput.trim())) {
      setResetError('Enter the 6-digit verification code.')
      return
    }
    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      setResetError('Password must be at least 8 characters with both letters and numbers.')
      return
    }
    if (newPassword !== confirmPassword) {
      setResetError('Passwords do not match.')
      return
    }
    setResetBusy(true)
    try {
      await confirmPasswordReset({
        identifier: resetIdentifier.trim(),
        otpCode: otpInput.trim(),
        newPassword,
      })
      toast.success('Password reset successfully. Sign in with your new password.')
      setResetMode(false)
      setResetStep(1)
      setOtpInput('')
      setIssuedOtp('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      setResetError(err.message || 'Unable to reset password.')
    } finally {
      setResetBusy(false)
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
        <BrandMark className="mb-4 block w-14 h-14 shadow-sm" />
        <p className="mb-3 text-[13px] font-semibold text-primary">Hadiya Science HRMS</p>
        <h1 id="login-title">{resetMode ? 'Reset password' : 'Employee login'}</h1>
        <p className="mt-2.5 text-[13px] leading-[1.6] text-text-secondary">
          {resetMode
            ? 'Verify your account and set a new secure password.'
            : 'Welcome back. Sign in to your employee workspace.'}
        </p>

        {!resetMode ? (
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
                <p id="identifier-error" className="mt-1 text-xs text-[#b33450]">
                  {errors.identifier.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="login-password" className="block text-xs font-semibold text-[#0a4738]">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setResetMode(true)
                    setResetStep(1)
                    setResetError('')
                  }}
                  className="text-[11px] font-semibold text-[#0d6b52] hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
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
                <p id="password-error" className="mt-1 text-xs text-[#b33450]">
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
        ) : resetStep === 1 ? (
          <form className="mt-7 space-y-4" onSubmit={handleRequestReset}>
            <div className="space-y-1.5">
              <label htmlFor="reset-identifier" className="block text-xs font-semibold text-[#0a4738]">
                Username, Employee ID, or Email
              </label>
              <input
                id="reset-identifier"
                value={resetIdentifier}
                onChange={(e) => {
                  setResetIdentifier(e.target.value)
                  setResetError('')
                }}
                placeholder="e.g. tiblet or name@hadiya.gov.et"
                className="block w-full px-3.5 py-2.5 text-xs bg-[#f4faf7] border border-[#dbebe3] rounded-lg text-[#0a4738] focus:outline-none focus:border-[#0d6b52] focus:bg-white"
                required
              />
            </div>

            {resetError && (
              <p role="alert" className="p-3 border border-[#f0d3dc] rounded-lg text-xs text-[#b42344] bg-[#fff0f3]">
                {resetError}
              </p>
            )}

            <button
              type="submit"
              disabled={resetBusy}
              className="w-full min-h-[42px] px-4 py-2.5 rounded-lg bg-[#0d6b52] hover:bg-[#0a5742] text-white font-semibold text-xs cursor-pointer disabled:opacity-50"
            >
              {resetBusy ? 'Sending code…' : 'Send verification code'}
            </button>

            <button
              type="button"
              onClick={() => setResetMode(false)}
              className="w-full py-2 text-xs font-semibold text-[#516d63] hover:text-[#0a4738] cursor-pointer"
            >
              Back to sign in
            </button>
          </form>
        ) : (
          <form className="mt-7 space-y-4" onSubmit={handleConfirmReset}>
            {issuedOtp && (
              <div className="p-3 rounded-lg bg-[#e6f7f1] border border-[#bde6d7] text-xs text-[#0a4738]">
                Verification code (15 min): <strong className="font-mono tracking-wider">{issuedOtp}</strong>
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="reset-otp" className="block text-xs font-semibold text-[#0a4738]">
                6-digit verification code
              </label>
              <input
                id="reset-otp"
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value)}
                placeholder="Enter 6-digit code"
                maxLength={6}
                className="block w-full px-3.5 py-2.5 text-xs bg-[#f4faf7] border border-[#dbebe3] rounded-lg text-[#0a4738] font-mono focus:outline-none focus:border-[#0d6b52]"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reset-new-pw" className="block text-xs font-semibold text-[#0a4738]">
                New password
              </label>
              <input
                id="reset-new-pw"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 8 chars with letter and number"
                className="block w-full px-3.5 py-2.5 text-xs bg-[#f4faf7] border border-[#dbebe3] rounded-lg text-[#0a4738] focus:outline-none focus:border-[#0d6b52]"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reset-confirm-pw" className="block text-xs font-semibold text-[#0a4738]">
                Confirm new password
              </label>
              <input
                id="reset-confirm-pw"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat new password"
                className="block w-full px-3.5 py-2.5 text-xs bg-[#f4faf7] border border-[#dbebe3] rounded-lg text-[#0a4738] focus:outline-none focus:border-[#0d6b52]"
                required
              />
            </div>

            {resetError && (
              <p role="alert" className="p-3 border border-[#f0d3dc] rounded-lg text-xs text-[#b42344] bg-[#fff0f3]">
                {resetError}
              </p>
            )}

            <button
              type="submit"
              disabled={resetBusy}
              className="w-full min-h-[42px] px-4 py-2.5 rounded-lg bg-[#0d6b52] hover:bg-[#0a5742] text-white font-semibold text-xs cursor-pointer disabled:opacity-50"
            >
              {resetBusy ? 'Resetting…' : 'Reset password'}
            </button>

            <button
              type="button"
              onClick={() => {
                setResetMode(false)
                setResetStep(1)
              }}
              className="w-full py-2 text-xs font-semibold text-[#516d63] hover:text-[#0a4738] cursor-pointer"
            >
              Cancel
            </button>
          </form>
        )}

        <p className="mt-5 text-center text-[11px] leading-[1.6] text-muted">
          First time here? You’ll set a new password before entering your dashboard.
        </p>
      </motion.section>
    </main>
  )
}

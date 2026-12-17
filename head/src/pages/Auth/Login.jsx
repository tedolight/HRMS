import React, { useState } from 'react';
import BrandMark from '../../components/BrandMark.jsx';
import { Navigate, useNavigate } from 'react-router-dom';
import { signIn } from '../../services/auth/authService.js';
import { useHeadStore } from '../../store/index.js';

export default function Login() {
  const { user, setUser, setPhase } = useHeadStore();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) {
    return (
      <Navigate
        to={user.mustChangePassword ? '/change-password' : '/dashboard'}
        replace
      />
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const signedIn = await signIn({ identifier: identifier.trim(), password });
      setUser(signedIn);
      setPhase('ready');
      navigate(signedIn.mustChangePassword ? '/change-password' : '/dashboard', {
        replace: true,
      });
    } catch (err) {
      setError(err?.message || 'Unable to sign in.');
    } finally {
      setBusy(false);
    }
  }

  const inputStyle =
    'block w-full rounded-lg border border-[#6e897f] bg-[#f4faf7] px-3.5 py-2.5 text-sm text-[#0a4738] placeholder:text-[#516d63] focus:bg-white focus:outline-2 focus:outline-offset-2 focus:outline-[#0d6b52] transition-colors';

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#f4faf7] p-4 sm:p-6">
      <section className="w-full max-w-[440px] rounded-[20px] border border-[#dbeae5] bg-white p-6 shadow-[0_10px_35px_rgba(10,47,36,0.06)] sm:p-9">
        <div className="mb-4 flex justify-center">
          <BrandMark className="w-20 h-21" />
        </div>
        <p className="mb-3 text-center text-[13px] font-semibold text-[#0d6b52]">Hadiya Science HRMS</p>
        <h1 className="text-center text-[27px] font-bold leading-tight tracking-tight text-[#0a4738]">
          Head Department login
        </h1>
        <p className="mt-2.5 text-center text-[13px] leading-relaxed text-[#516d63]">
          Sign in to manage Team Leader leave permissions.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="head-identifier" className="block text-xs font-semibold text-[#0a4738]">
              Employee ID or Email
            </label>
            <input
              id="head-identifier"
              type="text"
              autoComplete="username"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Enter your ID or email"
              className={inputStyle}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="head-password" className="block text-xs font-semibold text-[#0a4738]">
              Password
            </label>
            <input
              id="head-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className={`${inputStyle} [&::-ms-reveal]:hidden`}
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[#516d63]">
            <input
              type="checkbox"
              aria-controls="head-password"
              checked={showPassword}
              onChange={(e) => setShowPassword(e.target.checked)}
              className="size-4 cursor-pointer accent-[#0d6b52]"
            />
            Show password
          </label>

          {error && (
            <p role="alert" className="rounded-lg border border-[#f0d3dc] bg-[#fff0f3] p-3 text-xs leading-relaxed text-[#b42344]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full h-11 rounded-lg bg-[#0d6b52] text-white text-sm font-semibold hover:bg-[#0a5742] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </section>
    </main>
  );
}

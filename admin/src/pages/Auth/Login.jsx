import { useState } from 'react';
import BrandLogo from '../../components/common/BrandLogo';
import Button from '../../components/common/Button';
import useAuth from '../../hooks/auth/useAuth';

const inputStyle = 'block w-full rounded-lg border border-[#6e897f] bg-page px-3.5 py-2.5 text-sm text-text placeholder:text-text-secondary focus:bg-white focus:outline-2 focus:outline-offset-2 focus:outline-primary transition-colors';

export const Login = ({ onNavigate }) => {
  const { login, loading, error } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login({ email, password });
      onNavigate?.('/');
    } catch {
      // handled in hook
    }
  };

  return (
    <main className="flex min-h-dvh items-center justify-center bg-page p-4 sm:p-6">
      <section aria-labelledby="admin-login-title" className="w-full max-w-[440px] rounded-[20px] border border-border bg-surface p-6 shadow-[0_10px_35px_rgba(10,47,36,0.06)] sm:p-9">
        <div className="mb-4 flex justify-center">
          <BrandLogo className="w-20 h-21" />
        </div>
        <p className="mb-3 text-center text-[13px] font-semibold text-primary">Hadiya Science HRMS</p>
        <h1 id="admin-login-title" className="text-center text-[27px] font-bold leading-tight tracking-tight text-heading">Admin login</h1>
        <p className="mt-2.5 text-center text-[13px] leading-relaxed text-text-secondary">Authorized civil service administrators only.</p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4" aria-busy={loading}>
          <div className="space-y-1.5">
            <label htmlFor="admin-email" className="block text-xs font-semibold text-text">Administrative email</label>
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your administrative email"
              className={inputStyle}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="admin-password" className="block text-xs font-semibold text-text">Password</label>
            <input
              id="admin-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className={`${inputStyle} [&::-ms-reveal]:hidden`}
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-text-secondary">
            <input
              type="checkbox"
              aria-controls="admin-password"
              checked={showPassword}
              onChange={(e) => setShowPassword(e.target.checked)}
              className="size-4 cursor-pointer accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            />
            Show password
          </label>

          {error && (
            <p role="alert" className="rounded-lg border border-[#f0d3dc] bg-[#fff0f3] p-3 text-xs leading-relaxed text-[#b42344]">
              {error}
            </p>
          )}

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
      </section>
    </main>
  );
};

export default Login;

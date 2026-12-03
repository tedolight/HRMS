import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Lock, Mail, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { useAuthContext } from '@/context/auth/AuthContext';

export default function SignInForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuthContext();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      const msg = 'Please enter both email and password.';
      setError(msg);
      toast.error(msg);
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    const users = JSON.parse(localStorage.getItem('portal_registered_users') || '[]');
    const matched = users.find(
      (u) => String(u.email || '').toLowerCase() === cleanEmail && u.password === password
    );

    if (!matched) {
      const msg = 'Invalid email or password. Please check your credentials or create an account.';
      setError(msg);
      toast.error(msg);
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      login({
        id: matched.id,
        name: matched.name,
        email: matched.email,
        phone: matched.phone,
      });
      setIsLoading(false);
      toast.success(`Welcome back, ${matched.name}!`);
      navigate(location.state?.from || '/careers');
    }, 300);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs font-bold text-[#0a4738] mb-1.5">
          Email Address
        </label>
        <div className="relative">
          <Mail className="w-4 h-4 text-[#7c988e] absolute left-3.5 top-3.5 pointer-events-none" />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError('');
            }}
            placeholder="applicant@example.com"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#dbebe3] text-xs text-[#0a4738] focus:outline-none focus:border-[#0d6b52] focus:ring-1 focus:ring-[#0d6b52]"
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-xs font-bold text-[#0a4738]">Password</label>
          <a href="#forgot" className="text-[11px] font-semibold text-[#0d6b52] hover:underline">
            Forgot password?
          </a>
        </div>
        <div className="relative">
          <Lock className="w-4 h-4 text-[#7c988e] absolute left-3.5 top-3.5 pointer-events-none" />
          <input
            type={showPassword ? 'text' : 'password'}
            required
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (error) setError('');
            }}
            placeholder="••••••••"
            className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-[#dbebe3] text-xs text-[#0a4738] focus:outline-none focus:border-[#0d6b52] focus:ring-1 focus:ring-[#0d6b52]"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3.5 top-3 text-[#7c988e] hover:text-[#0a4738]"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="p-3 rounded-xl border border-[#f0d3dc] bg-[#fff0f3] text-xs leading-relaxed text-[#b42344]"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={isLoading}
        className="w-full py-3 rounded-xl bg-[#0d6b52] hover:bg-[#074533] text-white text-xs font-bold transition-all shadow-md shadow-[#0d6b52]/15 flex items-center justify-center gap-2 disabled:opacity-70 mt-2"
      >
        <span>{isLoading ? 'Signing in…' : 'Sign In to Portal'}</span>
        {!isLoading && <ArrowRight className="w-4 h-4" />}
      </button>
    </form>
  );
}


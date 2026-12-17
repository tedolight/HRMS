import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Lock, Mail, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { useAuthContext } from '@/context/auth/AuthContext';

export default function SignInForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuthContext();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter both email and password.');
      return;
    }

    setIsLoading(true);
    try {
      const user = await login(email, password);
      toast.success(`Welcome back, ${user.name}!`);
      navigate(location.state?.from || '/careers');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {localStorage.getItem('portal_needs_registration') && <p role="status">If you registered on this browser before the update, please create your applicant account again.</p>}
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
            onChange={(e) => setEmail(e.target.value)}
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
            onChange={(e) => setPassword(e.target.value)}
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


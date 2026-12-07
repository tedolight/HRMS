import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Lock, Mail, ArrowRight, Eye, EyeOff, KeyRound } from 'lucide-react';
import { toast } from 'sonner';
import { useAuthContext } from '@/context/auth/AuthContext';
import {
  login as loginRequest,
  requestPasswordReset,
  confirmPasswordReset,
} from '@/services/auth/authService';

export default function SignInForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [resetMode, setResetMode] = useState(false);
  const [resetStep, setResetStep] = useState(1);
  const [resetEmail, setResetEmail] = useState('');
  const [issuedOtp, setIssuedOtp] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuthContext();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      const msg = 'Please enter both email and password.';
      setError(msg);
      toast.error(msg);
      return;
    }

    setIsLoading(true);
    try {
      const result = await loginRequest(email.trim().toLowerCase(), password);
      if (!result.success || !result.data?.user) {
        const msg =
          result.error || 'Invalid email or password. Please check your credentials or create an account.';
        setError(msg);
        toast.error(msg);
        return;
      }

      const { user, token } = result.data;
      login(
        {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
        },
        token
      );
      toast.success(`Welcome back, ${user.name}!`);
      navigate(location.state?.from || '/careers');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRequestReset = async (e) => {
    e.preventDefault();
    setError('');
    if (!resetEmail.trim()) {
      setError('Please enter your registered email address.');
      return;
    }
    setIsLoading(true);
    try {
      const res = await requestPasswordReset(resetEmail);
      if (!res.success) {
        setError(res.error);
        toast.error(res.error);
        return;
      }
      setIssuedOtp(res.data?.otpCode || '');
      setResetStep(2);
      toast.success('Verification code generated.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmReset = async (e) => {
    e.preventDefault();
    setError('');
    if (!/^\d{6}$/.test(otpCode.trim())) {
      setError('Please enter the 6-digit verification code.');
      return;
    }
    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      setError('Password must be at least 8 characters and include both letters and numbers.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }
    setIsLoading(true);
    try {
      const res = await confirmPasswordReset({
        email: resetEmail,
        otpCode,
        newPassword,
      });
      if (!res.success) {
        setError(res.error);
        toast.error(res.error);
        return;
      }
      toast.success('Password reset successfully. You can now sign in.');
      setResetMode(false);
      setResetStep(1);
      setEmail(resetEmail);
      setOtpCode('');
      setIssuedOtp('');
      setNewPassword('');
      setConfirmPassword('');
    } finally {
      setIsLoading(false);
    }
  };

  if (resetMode) {
    return (
      <form onSubmit={resetStep === 1 ? handleRequestReset : handleConfirmReset} className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold text-[#0a4738]">
          <KeyRound className="w-4 h-4 text-[#0d6b52]" />
          <span>{resetStep === 1 ? 'Recover Your Applicant Account' : 'Enter Reset Code & New Password'}</span>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#0a4738] mb-1.5">Email Address</label>
          <input
            type="email"
            required
            disabled={resetStep === 2}
            value={resetEmail}
            onChange={(e) => {
              setResetEmail(e.target.value);
              if (error) setError('');
            }}
            placeholder="applicant@example.com"
            className="w-full px-4 py-2.5 rounded-xl border border-[#dbebe3] text-xs text-[#0a4738] focus:outline-none focus:border-[#0d6b52] disabled:bg-[#f4faf7]"
          />
        </div>

        {resetStep === 2 && (
          <>
            {issuedOtp && (
              <div className="p-3 rounded-xl bg-[#e6f7f1] border border-[#bde6d7] text-xs text-[#0a4738]">
                Verification Code (valid 15 min):{' '}
                <strong className="font-mono tracking-wider">{issuedOtp}</strong>
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-[#0a4738] mb-1.5">6-Digit Code</label>
              <input
                type="text"
                required
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="123456"
                className="w-full px-4 py-2.5 rounded-xl border border-[#dbebe3] text-xs font-mono text-[#0a4738] focus:outline-none focus:border-[#0d6b52]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0a4738] mb-1.5">New Password</label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 8 characters with letter & number"
                className="w-full px-4 py-2.5 rounded-xl border border-[#dbebe3] text-xs text-[#0a4738] focus:outline-none focus:border-[#0d6b52]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0a4738] mb-1.5">Confirm New Password</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm password"
                className="w-full px-4 py-2.5 rounded-xl border border-[#dbebe3] text-xs text-[#0a4738] focus:outline-none focus:border-[#0d6b52]"
              />
            </div>
          </>
        )}

        {error && (
          <p role="alert" className="p-3 rounded-xl border border-[#f0d3dc] bg-[#fff0f3] text-xs text-[#b42344]">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3 rounded-xl bg-[#0d6b52] hover:bg-[#074533] text-white text-xs font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer"
        >
          <span>{isLoading ? 'Processing…' : resetStep === 1 ? 'Send Verification Code' : 'Reset Password'}</span>
          {!isLoading && <ArrowRight className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={() => {
            setResetMode(false);
            setResetStep(1);
            setError('');
          }}
          className="w-full text-center text-xs font-semibold text-[#516d63] hover:text-[#0a4738] cursor-pointer"
        >
          Back to Sign In
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs font-bold text-[#0a4738] mb-1.5">Email Address</label>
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
          <button
            type="button"
            onClick={() => {
              setResetEmail(email);
              setResetMode(true);
              setResetStep(1);
              setError('');
            }}
            className="text-[11px] font-semibold text-[#0d6b52] hover:underline cursor-pointer"
          >
            Forgot password?
          </button>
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
        className="w-full py-3 rounded-xl bg-[#0d6b52] hover:bg-[#074533] text-white text-xs font-bold transition-all shadow-md shadow-[#0d6b52]/15 flex items-center justify-center gap-2 disabled:opacity-70 mt-2 cursor-pointer"
      >
        <span>{isLoading ? 'Signing in…' : 'Sign In to Portal'}</span>
        {!isLoading && <ArrowRight className="w-4 h-4" />}
      </button>
    </form>
  );
}

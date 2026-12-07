import { useState } from 'react';
import { Mail, Lock, ArrowRight, KeyRound } from 'lucide-react';
import useAuth from '../../hooks/auth/useAuth';
import authService from '../../services/auth/authService';
import BrandLogo from '../../components/common/BrandLogo';

export const Login = ({ onNavigate }) => {
  const { login, loading, error } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [resetMode, setResetMode] = useState(false);
  const [resetStep, setResetStep] = useState(1);
  const [resetEmail, setResetEmail] = useState('');
  const [issuedOtp, setIssuedOtp] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState('');
  const [resetNotice, setResetNotice] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login({ email, password });
      onNavigate?.('/');
    } catch {
      // handled in hook
    }
  };

  const handleRequestReset = async (e) => {
    e.preventDefault();
    setResetError('');
    setResetNotice('');
    if (!resetEmail.trim()) {
      setResetError('Enter your administrative email.');
      return;
    }
    setResetLoading(true);
    try {
      const data = await authService.requestPasswordReset(resetEmail);
      setIssuedOtp(data?.otpCode || '');
      setResetStep(2);
      setResetNotice(`Verification code generated for ${data?.email || resetEmail}.`);
    } catch (err) {
      setResetError(err.message || 'Could not initiate password reset.');
    } finally {
      setResetLoading(false);
    }
  };

  const handleConfirmReset = async (e) => {
    e.preventDefault();
    setResetError('');
    if (!/^\d{6}$/.test(otpCode.trim())) {
      setResetError('Verification code must be 6 digits.');
      return;
    }
    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      setResetError('Password must be at least 8 characters and include both letters and numbers.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setResetError('Passwords do not match.');
      return;
    }
    setResetLoading(true);
    try {
      await authService.confirmPasswordReset({
        email: resetEmail,
        otpCode,
        newPassword,
      });
      setResetMode(false);
      setResetStep(1);
      setEmail(resetEmail);
      setOtpCode('');
      setIssuedOtp('');
      setNewPassword('');
      setConfirmPassword('');
      setResetNotice('Password updated successfully. Please sign in.');
    } catch (err) {
      setResetError(err.message || 'Unable to reset password.');
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-[#061e1b] via-[#092924] to-[#0c3630] text-white">
      <div className="w-full max-w-md bg-[#0e3b34]/90 backdrop-blur-md p-8 rounded-3xl border border-[#175249] shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center mb-2">
            <BrandLogo className="w-16 h-16 shadow-lg" />
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">
            {resetMode ? 'Admin Password Reset' : 'HRMS Command Portal'}
          </h2>
          <p className="text-xs text-emerald-200/80">
            {resetMode
              ? 'Verify your identity to update administrative credentials'
              : 'Authorized Civil Service Administrators Only'}
          </p>
        </div>

        {resetNotice && !resetMode && (
          <div className="p-3 text-xs bg-emerald-500/20 border border-emerald-400/40 text-emerald-100 rounded-xl text-center">
            {resetNotice}
          </div>
        )}

        {!resetMode ? (
          <>
            {error && (
              <div className="p-3 text-xs bg-rose-500/20 border border-rose-500/40 text-rose-200 rounded-xl text-center">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-emerald-100 mb-1">Administrative Email</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 w-4 h-4 text-emerald-400 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your administrative email"
                    className="w-full pl-10 pr-4 py-2.5 text-xs bg-[#092b26] border border-[#175249] rounded-xl text-white placeholder-emerald-500/50 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-emerald-100">Password</label>
                  <button
                    type="button"
                    onClick={() => {
                      setResetEmail(email);
                      setResetMode(true);
                      setResetStep(1);
                      setResetError('');
                    }}
                    className="text-[11px] font-semibold text-emerald-300 hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 w-4 h-4 text-emerald-400 pointer-events-none" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-10 pr-4 py-2.5 text-xs bg-[#092b26] border border-[#175249] rounded-xl text-white placeholder-emerald-500/50 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black text-xs rounded-xl shadow-lg transition-all duration-200 hover:scale-[1.01] cursor-pointer"
              >
                <span>{loading ? 'Authenticating...' : 'Sign In to Admin Workspace'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </>
        ) : (
          <form onSubmit={resetStep === 1 ? handleRequestReset : handleConfirmReset} className="space-y-4">
            {resetError && (
              <div className="p-3 text-xs bg-rose-500/20 border border-rose-500/40 text-rose-200 rounded-xl text-center">
                {resetError}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-emerald-100 mb-1">Administrative Email</label>
              <input
                type="email"
                required
                disabled={resetStep === 2}
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="admin@hadiya.gov.et"
                className="w-full px-4 py-2.5 text-xs bg-[#092b26] border border-[#175249] rounded-xl text-white placeholder-emerald-500/50 focus:outline-none focus:ring-2 focus:ring-emerald-400 disabled:opacity-60"
              />
            </div>

            {resetStep === 2 && (
              <>
                {issuedOtp && (
                  <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-xs text-emerald-100">
                    Reset Code (15 min): <strong className="font-mono tracking-wider">{issuedOtp}</strong>
                  </div>
                )}
                <div>
                  <label className="block text-xs font-semibold text-emerald-100 mb-1">6-Digit Code</label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="123456"
                    className="w-full px-4 py-2.5 text-xs font-mono bg-[#092b26] border border-[#175249] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-emerald-100 mb-1">New Password</label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min 8 chars with letter and number"
                    className="w-full px-4 py-2.5 text-xs bg-[#092b26] border border-[#175249] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-emerald-100 mb-1">Confirm Password</label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    className="w-full px-4 py-2.5 text-xs bg-[#092b26] border border-[#175249] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={resetLoading}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black text-xs rounded-xl shadow-lg cursor-pointer"
            >
              <KeyRound className="w-4 h-4" />
              <span>{resetLoading ? 'Processing...' : resetStep === 1 ? 'Send Verification Code' : 'Confirm Password Reset'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setResetMode(false);
                setResetStep(1);
                setResetError('');
              }}
              className="w-full py-2 text-xs font-semibold text-emerald-200/80 hover:text-white cursor-pointer"
            >
              Back to Sign In
            </button>
          </form>
        )}

        <div className="pt-2 text-center text-[11px] text-emerald-300/60">
          Federated Single Sign-On (SSO) &bull; MySQL Relational Security
        </div>
      </div>
    </div>
  );
};

export default Login;

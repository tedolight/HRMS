import React, { useState } from 'react';
import { Eye, EyeOff, ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react';
import useEmployeeStore from '../../store';

export default function ChangePasswordForm() {
  const { changePassword } = useEmployeeStore();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [status, setStatus] = useState(null);

  const hasLength = newPassword.length >= 8;
  const hasNumber = /\d/.test(newPassword);
  const hasUpper = /[A-Z]/.test(newPassword);
  const matches = newPassword && newPassword === confirmPassword;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!currentPassword) {
      setStatus({ type: 'error', text: 'Enter your current password.' });
      return;
    }
    if (!hasLength || !hasNumber || !hasUpper) {
      setStatus({ type: 'error', text: 'New password does not satisfy complexity requirements.' });
      return;
    }
    if (!matches) {
      setStatus({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    changePassword();
    setStatus({ type: 'success', text: 'Password updated successfully!' });
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {status && (
        <div
          className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
            status.type === 'success' ? 'bg-[#e6f7f1] text-[#0d6b52]' : 'bg-[#fee2e2] text-[#b91c1c]'
          }`}
        >
          {status.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          <span>{status.text}</span>
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold text-[#516d63] mb-1.5">Current Password</label>
        <div className="relative">
          <input
            type={showCurrent ? 'text' : 'password'}
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full px-3.5 py-2.5 pr-10 bg-white border border-[#dbebe3] rounded-lg text-xs text-[#0a4738] focus:outline-none focus:border-[#0d6b52]"
            required
          />
          <button
            type="button"
            onClick={() => setShowCurrent(!showCurrent)}
            className="absolute right-3 top-2.5 text-[#879eab] hover:text-[#0a4738]"
          >
            {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#516d63] mb-1.5">New Password</label>
        <div className="relative">
          <input
            type={showNew ? 'text' : 'password'}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full px-3.5 py-2.5 pr-10 bg-white border border-[#dbebe3] rounded-lg text-xs text-[#0a4738] focus:outline-none focus:border-[#0d6b52]"
            required
          />
          <button
            type="button"
            onClick={() => setShowNew(!showNew)}
            className="absolute right-3 top-2.5 text-[#879eab] hover:text-[#0a4738]"
          >
            {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#516d63] mb-1.5">Confirm New Password</label>
        <div className="relative">
          <input
            type={showConfirm ? 'text' : 'password'}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full px-3.5 py-2.5 pr-10 bg-white border border-[#dbebe3] rounded-lg text-xs text-[#0a4738] focus:outline-none focus:border-[#0d6b52]"
            required
          />
          <button
            type="button"
            onClick={() => setShowConfirm(!showConfirm)}
            className="absolute right-3 top-2.5 text-[#879eab] hover:text-[#0a4738]"
          >
            {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div className="p-4 rounded-xl bg-[#f8fbfc] border border-[#dbebe3] space-y-2 text-[11.5px] text-[#7c988e]">
        <div className="grid grid-cols-2 gap-2">
          <span className={hasLength ? 'text-[#0d6b52] font-semibold' : ''}>• 8+ characters</span>
          <span className={hasNumber ? 'text-[#0d6b52] font-semibold' : ''}>• Contains number</span>
          <span className={hasUpper ? 'text-[#0d6b52] font-semibold' : ''}>• Uppercase letter</span>
          <span className={matches ? 'text-[#0d6b52] font-semibold' : ''}>• Passwords match</span>
        </div>
      </div>

      <div className="pt-2 flex justify-end">
        <button
          type="submit"
          className="px-5 py-2.5 rounded-lg bg-[#0d6b52] hover:bg-[#066756] text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Save Password</span>
        </button>
      </div>
    </form>
  );
}


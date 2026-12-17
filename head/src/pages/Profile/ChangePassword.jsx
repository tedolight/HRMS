import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { changePassword } from '../../services/auth/authService.js';
import { useHeadStore } from '../../store/index.js';

export default function ChangePassword() {
  const { setUser } = useHeadStore();
  const navigate = useNavigate();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }
    setBusy(true);
    try {
      const updated = await changePassword({ currentPassword, newPassword });
      setUser(updated);
      setSuccess('Password updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err?.message || 'Unable to change password.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-md space-y-5">
      <div className="flex items-center gap-3">
        <span className="w-10 h-10 rounded-xl bg-[#e6f7f1] text-[#0d6b52] flex items-center justify-center">
          <Lock className="w-5 h-5" />
        </span>
        <div>
          <h1 className="text-xl font-bold text-[#0a4738]">Change Password</h1>
          <p className="text-xs text-[#516d63]">Update your Head Department account password.</p>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 font-medium">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-700 font-medium">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="rounded-xl border border-[#dbeae5] bg-white p-5 space-y-4 shadow-xs">
        <div>
          <label className="block text-xs font-semibold text-[#0a4738] mb-1">Current Password</label>
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full h-10 px-3 text-xs rounded-lg border border-[#dbeae5] focus:outline-none focus:border-[#0d6b52]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0a4738] mb-1">New Password</label>
          <input
            type="password"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full h-10 px-3 text-xs rounded-lg border border-[#dbeae5] focus:outline-none focus:border-[#0d6b52]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0a4738] mb-1">Confirm New Password</label>
          <input
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full h-10 px-3 text-xs rounded-lg border border-[#dbeae5] focus:outline-none focus:border-[#0d6b52]"
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="h-10 px-5 rounded-lg bg-[#0d6b52] text-white text-xs font-semibold hover:bg-[#0a5742] disabled:opacity-60 cursor-pointer"
        >
          {busy ? 'Updating…' : 'Update Password'}
        </button>
      </form>
    </div>
  );
}

import React, { useState } from 'react';
import { ShieldCheck, Mail, Lock, ArrowRight } from 'lucide-react';
import useAuth from '../../hooks/auth/useAuth';

export const Login = ({ onNavigate }) => {
  const { login, loading, error } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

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
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-[#061e1b] via-[#092924] to-[#0c3630] text-white">
      <div className="w-full max-w-md bg-[#0e3b34]/90 backdrop-blur-md p-8 rounded-3xl border border-[#175249] shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 shadow-lg mb-2">
            <ShieldCheck className="w-8 h-8 text-slate-950" />
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">HRMS Command Portal</h2>
          <p className="text-xs text-emerald-200/80">Authorized Civil Service Administrators Only</p>
        </div>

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
            <label className="block text-xs font-semibold text-emerald-100 mb-1">Password</label>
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
            className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black text-xs rounded-xl shadow-lg transition-all duration-200 hover:scale-[1.01]"
          >
            <span>{loading ? 'Authenticating...' : 'Sign In to Admin Workspace'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-2 text-center text-[11px] text-emerald-300/60">
          Federated Single Sign-On (SSO) &bull; 256-bit AES Compliance
        </div>
      </div>
    </div>
  );
};

export default Login;

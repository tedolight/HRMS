import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Phone, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';

export default function RegisterForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    const email = formData.email.trim().toLowerCase();
    const users = JSON.parse(localStorage.getItem('portal_registered_users') || '[]');
    if (users.some((u) => String(u.email || '').toLowerCase() === email)) {
      toast.error('An account with this email already exists. Please sign in.');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      const newUser = {
        id: 'USR-' + Date.now(),
        name: formData.name.trim(),
        email,
        phone: formData.phone.trim(),
        password: formData.password,
      };
      users.push(newUser);
      localStorage.setItem('portal_registered_users', JSON.stringify(users));
      setIsLoading(false);
      toast.success('Account created successfully. Please sign in.');
      navigate('/login', { state: location.state });
    }, 300);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs font-bold text-[#0a4738] mb-1.5">
          Full Name
        </label>
        <div className="relative">
          <User className="w-4 h-4 text-[#7c988e] absolute left-3.5 top-3.5 pointer-events-none" />
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g. Abera Bekele"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#dbebe3] text-xs text-[#0a4738] focus:outline-none focus:border-[#0d6b52] focus:ring-1 focus:ring-[#0d6b52]"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-[#0a4738] mb-1.5">
          Email Address
        </label>
        <div className="relative">
          <Mail className="w-4 h-4 text-[#7c988e] absolute left-3.5 top-3.5 pointer-events-none" />
          <input
            type="email"
            required
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="applicant@example.com"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#dbebe3] text-xs text-[#0a4738] focus:outline-none focus:border-[#0d6b52] focus:ring-1 focus:ring-[#0d6b52]"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-[#0a4738] mb-1.5">
          Phone Number
        </label>
        <div className="relative">
          <Phone className="w-4 h-4 text-[#7c988e] absolute left-3.5 top-3.5 pointer-events-none" />
          <input
            type="tel"
            required
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            placeholder="+251 911 000 000"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#dbebe3] text-xs text-[#0a4738] focus:outline-none focus:border-[#0d6b52] focus:ring-1 focus:ring-[#0d6b52]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-[#0a4738] mb-1.5">Password</label>
          <div className="relative">
            <Lock className="w-4 h-4 text-[#7c988e] absolute left-3.5 top-3.5 pointer-events-none" />
            <input
              type="password"
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="••••••••"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#dbebe3] text-xs text-[#0a4738] focus:outline-none focus:border-[#0d6b52] focus:ring-1 focus:ring-[#0d6b52]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#0a4738] mb-1.5">
            Confirm Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-[#7c988e] absolute left-3.5 top-3.5 pointer-events-none" />
            <input
              type="password"
              required
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              placeholder="••••••••"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#dbebe3] text-xs text-[#0a4738] focus:outline-none focus:border-[#0d6b52] focus:ring-1 focus:ring-[#0d6b52]"
            />
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full py-3 rounded-xl bg-[#0d6b52] hover:bg-[#074533] text-white text-xs font-bold transition-all shadow-md shadow-[#0d6b52]/15 flex items-center justify-center gap-2 disabled:opacity-70 mt-2"
      >
        <span>{isLoading ? 'Creating Account…' : 'Create Applicant Account'}</span>
        {!isLoading && <ArrowRight className="w-4 h-4" />}
      </button>
    </form>
  );
}


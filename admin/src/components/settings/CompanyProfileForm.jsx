import React, { useState } from 'react';
import { Card } from '../common/Card';
import useAdminStore from '../../store';
import { Building2, Mail, Globe, Phone, MapPin, Check } from 'lucide-react';

export const CompanyProfileForm = () => {
  const settings = useAdminStore((state) => state.settings);
  const updateSettings = useAdminStore((state) => state.updateSettings);
  const [saved, setSaved] = useState(false);

  const [formData, setFormData] = useState({
    name: settings.organizationName || 'National Public Health Authority',
    email: settings.contactEmail || 'contact@hrms.gov.et',
    phone: '+251 11 551 7000',
    website: 'https://hrms.gov.et',
    address: 'Churchill Road, Piazza District, Addis Ababa, Ethiopia',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    updateSettings({
      organizationName: formData.name,
      contactEmail: formData.email,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-4">
      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
          <Building2 className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-slate-900">Civil Agency Profile</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Institution / Agency Name
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Official Email
            </label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Main Telephone Line
            </label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Public Portal Website
            </label>
            <input
              type="url"
              value={formData.website}
              onChange={(e) => setFormData({ ...formData, website: e.target.value })}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Headquarters Physical Address
          </label>
          <input
            type="text"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800"
          />
        </div>

        <div className="flex justify-end pt-3">
          <button
            type="submit"
            className="flex items-center gap-1.5 px-4 py-2 bg-primary hover:bg-primary-dark text-white text-xs font-bold rounded-xl shadow-sm transition-colors"
          >
            {saved && <Check className="w-4 h-4" />}
            <span>{saved ? 'Profile Updated' : 'Save Agency Profile'}</span>
          </button>
        </div>
      </Card>
    </form>
  );
};

export default CompanyProfileForm;

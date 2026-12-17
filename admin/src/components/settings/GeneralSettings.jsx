import React, { useState } from 'react';
import { Card } from '../common/Card';
import useAdminStore from '../../store';
import { Check } from 'lucide-react';

export const GeneralSettings = () => {
  const settings = useAdminStore((state) => state.settings);
  const updateSettings = useAdminStore((state) => state.updateSettings);
  const [saved, setSaved] = useState(false);

  const [formData, setFormData] = useState({
    organizationName: settings.organizationName || 'National Public Health Authority',
    contactEmail: settings.contactEmail || 'contact@hrms.gov.et',
    currencySymbol: settings.currencySymbol || 'ETB',
    theme: settings.theme || 'emerald-dark',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    updateSettings(formData);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-4">
      <Card className="p-6 space-y-4">
        <h3 className="text-sm font-bold text-slate-900">Organization & Portal Identity</h3>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Official Institution Name
          </label>
          <input
            type="text"
            required
            value={formData.organizationName}
            onChange={(e) => setFormData({ ...formData, organizationName: e.target.value })}
            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Administrative Email
            </label>
            <input
              type="email"
              required
              value={formData.contactEmail}
              onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Currency Unit
            </label>
            <input
              type="text"
              value={formData.currencySymbol}
              onChange={(e) => setFormData({ ...formData, currencySymbol: e.target.value })}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800"
            />
          </div>
        </div>

        <div className="flex justify-end pt-3">
          <button
            type="submit"
            className="flex items-center gap-1.5 px-4 py-2 bg-primary hover:bg-primary-dark text-white text-xs font-bold rounded-xl shadow-sm transition-colors"
          >
            {saved && <Check className="w-4 h-4" />}
            <span>{saved ? 'Settings Saved' : 'Save General Settings'}</span>
          </button>
        </div>
      </Card>
    </form>
  );
};

export default GeneralSettings;

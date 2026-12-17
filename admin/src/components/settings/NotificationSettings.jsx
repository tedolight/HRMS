import React, { useState } from 'react';
import { Card } from '../common/Card';
import useAdminStore from '../../store';
import { Check } from 'lucide-react';

export const NotificationSettings = () => {
  const settings = useAdminStore((state) => state.settings);
  const updateSettings = useAdminStore((state) => state.updateSettings);
  const [saved, setSaved] = useState(false);

  const [formData, setFormData] = useState({
    enableEmailAlerts: settings.enableEmailAlerts ?? true,
    enableSmsAlerts: settings.enableSmsAlerts ?? false,
  });

  const handleToggle = (key) => {
    const updated = { ...formData, [key]: !formData[key] };
    setFormData(updated);
    updateSettings(updated);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <Card className="max-w-2xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-900">Alert Dispatch Preferences</h3>
        {saved && <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Updated</span>}
      </div>

      <div className="divide-y divide-slate-100">
        <div className="flex items-center justify-between py-3">
          <div>
            <h4 className="text-xs font-bold text-slate-800">Email Notifications</h4>
            <p className="text-xs text-slate-400">Receive administrative summaries on leave requests and payroll batches</p>
          </div>
          <button
            onClick={() => handleToggle('enableEmailAlerts')}
            className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
              formData.enableEmailAlerts ? 'bg-primary' : 'bg-slate-200'
            }`}
          >
            <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${formData.enableEmailAlerts ? 'translate-x-5' : ''}`} />
          </button>
        </div>

        <div className="flex items-center justify-between py-3">
          <div>
            <h4 className="text-xs font-bold text-slate-800">SMS Notifications</h4>
            <p className="text-xs text-slate-400">Urgent security notices and OTP verifications</p>
          </div>
          <button
            onClick={() => handleToggle('enableSmsAlerts')}
            className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
              formData.enableSmsAlerts ? 'bg-primary' : 'bg-slate-200'
            }`}
          >
            <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${formData.enableSmsAlerts ? 'translate-x-5' : ''}`} />
          </button>
        </div>
      </div>
    </Card>
  );
};

export default NotificationSettings;

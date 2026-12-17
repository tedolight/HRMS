import React, { useState } from 'react';
import useAdminStore from '../../store';
import { Card } from '../common/Card';
import { Check } from 'lucide-react';

export const AttendanceSettingsForm = () => {
  const settings = useAdminStore((state) => state.settings);
  const updateSettings = useAdminStore((state) => state.updateSettings);
  const [saved, setSaved] = useState(false);

  const [formData, setFormData] = useState({
    workHoursPerDay: settings.workHoursPerDay || 8,
    standardCheckInTime: settings.standardCheckInTime || '08:30',
    standardCheckOutTime: settings.standardCheckOutTime || '17:00',
    lateGracePeriodMinutes: settings.lateGracePeriodMinutes || 15,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    updateSettings(formData);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-5">
      <Card className="p-6 space-y-4">
        <h3 className="text-sm font-bold text-slate-900">Civil Attendance Policies</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Standard Check-In Time
            </label>
            <input
              type="time"
              value={formData.standardCheckInTime}
              onChange={(e) => setFormData({ ...formData, standardCheckInTime: e.target.value })}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Standard Check-Out Time
            </label>
            <input
              type="time"
              value={formData.standardCheckOutTime}
              onChange={(e) => setFormData({ ...formData, standardCheckOutTime: e.target.value })}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Late Grace Period (Minutes)
            </label>
            <input
              type="number"
              min="0"
              max="60"
              value={formData.lateGracePeriodMinutes}
              onChange={(e) => setFormData({ ...formData, lateGracePeriodMinutes: Number(e.target.value) })}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Work Hours Per Day
            </label>
            <input
              type="number"
              min="4"
              max="12"
              value={formData.workHoursPerDay}
              onChange={(e) => setFormData({ ...formData, workHoursPerDay: Number(e.target.value) })}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800"
            />
          </div>
        </div>

        <div className="pt-3 flex justify-end">
          <button
            type="submit"
            className="flex items-center gap-1.5 px-4 py-2 bg-primary hover:bg-primary-dark text-white text-xs font-bold rounded-xl transition-colors shadow-sm"
          >
            {saved ? <Check className="w-4 h-4" /> : null}
            <span>{saved ? 'Settings Saved' : 'Save Policy'}</span>
          </button>
        </div>
      </Card>
    </form>
  );
};

export default AttendanceSettingsForm;

import React, { useState } from 'react';
import { toast } from 'sonner';
import { PageContainer, PageItem } from '../../components/common/PageTransition';
import {
  Shield,
  Clock,
  CheckCircle,
  Check,
  RotateCcw,
} from 'lucide-react';
import Card from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import useAdminStore from '../../store';

const DEFAULT_ATTENDANCE_SETTINGS = {
  startTime: '08:00',
  endTime: '17:00',
  gracePeriod: 15,
  allowedIps: '196.188.12.0/24\n10.10.4.0/22',
};

export const AttendanceSettings = () => {
  const storeSettings =
    useAdminStore((state) => state.attendanceSettings) || DEFAULT_ATTENDANCE_SETTINGS;
  const updateSettings = useAdminStore((state) => state.updateSettings);

  const [formData, setFormData] = useState({
    startTime: storeSettings.startTime || '08:00',
    endTime: storeSettings.endTime || '17:00',
    gracePeriod: storeSettings.gracePeriod || 15,
    allowedIps: storeSettings.allowedIps || '196.188.12.0/24\n10.10.4.0/22',
  });

  const [saved, setSaved] = useState(false);

  const isDirty =
    formData.startTime !== (storeSettings.startTime || '08:00') ||
    formData.endTime !== (storeSettings.endTime || '17:00') ||
    formData.gracePeriod !== (storeSettings.gracePeriod || 15) ||
    formData.allowedIps !== (storeSettings.allowedIps || '196.188.12.0/24\n10.10.4.0/22');

  const ipCount = formData.allowedIps
    ? formData.allowedIps.split('\n').filter((ip) => ip.trim()).length
    : 0;

  const handleSave = (e) => {
    e.preventDefault();
    if (updateSettings) {
      updateSettings({ attendanceSettings: formData });
    }
    const apiBase = import.meta.env.VITE_API_URL
      ? `${import.meta.env.VITE_API_URL.replace(/\/$/, '')}/admin`
      : 'http://localhost:3000/api/admin';
    fetch(`${apiBase}/attendance/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(formData),
    }).catch(() => null);
    toast.success('Attendance settings saved');
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleReset = () => {
    setFormData({
      startTime: storeSettings.startTime || '08:00',
      endTime: storeSettings.endTime || '17:00',
      gracePeriod: storeSettings.gracePeriod || 15,
      allowedIps: storeSettings.allowedIps || '196.188.12.0/24\n10.10.4.0/22',
    });
    setSaved(false);
    toast.info('Reverted unsaved changes');
  };

  const handleRestoreDefaults = () => {
    setFormData(DEFAULT_ATTENDANCE_SETTINGS);
    setSaved(false);
    toast.info('Default attendance rules loaded (click Save to apply)');
  };

  return (
    <PageContainer className="space-y-6 pb-12 min-w-0">
      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span className="w-11 h-11 rounded-full bg-[#d8f8ee] text-[#05695c] flex items-center justify-center shrink-0">
            <Shield className="w-6 h-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-[#092a32] tracking-tight">
              Attendance Settings
            </h1>
            <p className="text-xs text-[#628097] mt-0.5">
              Configure working hours, a grace period, and approved office IP addresses.
            </p>
          </div>
        </div>

        <div>
          <span className="bg-[#e0f5ef] text-[#05695c] px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5" />
            <span>HR Manager view</span>
          </span>
        </div>
      </div>

      {/* 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)] gap-5 items-start">
        {/* Left Card: Form */}
        <Card className="p-6">
          <form onSubmit={handleSave} noValidate>
            <div className="mb-5">
              <h2 className="text-base font-bold text-[#092a32] flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#087f6d]" />
                <span>Working Hours &amp; IP Rules</span>
              </h2>
              <p className="text-xs text-[#628097] mt-1">
                Set the daily start, end, and grace period in East Africa Time (UTC+3).
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5">
              {/* Start Time */}
              <div>
                <label className="block text-xs font-semibold text-[#092a32] mb-1.5">
                  Start time <span className="text-[#b65265]">*</span>
                </label>
                <input
                  type="time"
                  required
                  value={formData.startTime}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, startTime: e.target.value }))
                  }
                  className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                />
                <small className="block text-[10px] text-[#628097] mt-1.5">
                  Civil service designated opening hours.
                </small>
              </div>

              {/* End Time */}
              <div>
                <label className="block text-xs font-semibold text-[#092a32] mb-1.5">
                  End time <span className="text-[#b65265]">*</span>
                </label>
                <input
                  type="time"
                  required
                  value={formData.endTime}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, endTime: e.target.value }))
                  }
                  className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                />
                <small className="block text-[10px] text-[#628097] mt-1.5">
                  Official daily closure time.
                </small>
              </div>

              {/* Grace Period */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#092a32] mb-1.5">
                  Grace period (minutes) <span className="text-[#b65265]">*</span>
                </label>
                <input
                  type="number"
                  min="0"
                  max="60"
                  required
                  value={formData.gracePeriod}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      gracePeriod: parseInt(e.target.value) || 0,
                    }))
                  }
                  className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                />
                <small className="block text-[10px] text-[#628097] mt-1.5">
                  Minutes after official start before an arrival is marked Late.
                </small>
              </div>

              {/* Allowed Office IPs */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#092a32] mb-1.5">
                  Approved Office IP Subnets (one per line)
                </label>
                <textarea
                  rows="4"
                  value={formData.allowedIps}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, allowedIps: e.target.value }))
                  }
                  placeholder="e.g. 196.188.12.0/24"
                  className="w-full p-3 font-mono text-xs border border-[#d6e4e8] rounded-lg bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                />
                <small className="block text-[10px] text-[#628097] mt-1.5">
                  Check-ins outside these subnets are marked Unverified.
                </small>
              </div>
            </div>

            {/* Actions Footer */}
            <div className="pt-4 border-t border-[#edf3f6] flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#628097]">
                {saved ? (
                  <span className="text-[#087f6d] font-semibold flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Settings saved successfully!
                  </span>
                ) : isDirty ? (
                  'Unsaved changes'
                ) : (
                  'No unsaved changes'
                )}
              </span>

              <div className="flex items-center gap-2.5 flex-wrap">
                <button
                  type="button"
                  onClick={handleRestoreDefaults}
                  className="text-xs text-[#087f6d] hover:underline font-medium px-2 py-1"
                >
                  Restore Defaults
                </button>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={!isDirty}
                  onClick={handleReset}
                  className="text-xs"
                >
                  Reset Changes
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={!isDirty}
                  className="flex items-center gap-1.5 text-xs"
                >
                  <Check className="w-4 h-4" />
                  <span>Save Settings</span>
                </Button>
              </div>
            </div>
          </form>
        </Card>

        {/* Right Card: Saved Settings */}
        <Card as="aside" className="p-6">
          <h2 className="text-base font-bold text-[#092a32] flex items-center gap-2 mb-4">
            <CheckCircle className="w-4 h-4 text-[#087f6d]" />
            <span>Saved Settings</span>
          </h2>

          <dl className="text-xs space-y-0">
            <div className="flex justify-between items-center py-2.5 border-b border-[#edf3f6]">
              <dt className="text-[#628097]">Start time</dt>
              <dd className="font-semibold text-[#092a32]">{formData.startTime} AM</dd>
            </div>
            <div className="flex justify-between items-center py-2.5 border-b border-[#edf3f6]">
              <dt className="text-[#628097]">End time</dt>
              <dd className="font-semibold text-[#092a32]">{formData.endTime} PM</dd>
            </div>
            <div className="flex justify-between items-center py-2.5 border-b border-[#edf3f6]">
              <dt className="text-[#628097]">Grace period</dt>
              <dd className="font-semibold text-[#092a32]">{formData.gracePeriod} minutes</dd>
            </div>
            <div className="flex justify-between items-center py-2.5 border-b border-[#edf3f6]">
              <dt className="text-[#628097]">Approved IPs</dt>
              <dd className="font-semibold text-[#092a32]">{ipCount} configured</dd>
            </div>
          </dl>

          <p className="text-[11px] text-[#628097] leading-relaxed mt-4">
            Times are shown in East Africa Time (UTC+3), using your saved civil service display preferences.
          </p>
        </Card>
      </div>
    </PageContainer>
  );
};

export default AttendanceSettings;

import React, { useEffect, useRef, useState } from 'react';
import { User, Camera, Trash2, Building2, Mail, BadgeCheck, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import {
  loadProfile,
  updateProfilePhoto,
  deleteProfilePhoto,
} from '../../services/headDepartmentService.js';
import { useHeadStore } from '../../store/index.js';

export default function MyProfile() {
  const user = useHeadStore((state) => state.user);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [photoBusy, setPhotoBusy] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    loadProfile(controller.signal)
      .then((data) => setProfile(data))
      .catch((err) => {
        if (err?.name !== 'CanceledError') {
          toast.error(err?.message || 'Unable to load profile.');
        }
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  async function handlePhotoUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file.');
      return;
    }
    setPhotoBusy(true);
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const updated = await updateProfilePhoto(dataUrl);
      setProfile((prev) => ({ ...prev, ...updated }));
      toast.success('Profile photo updated.');
    } catch (err) {
      toast.error(err?.message || 'Unable to update photo.');
    } finally {
      setPhotoBusy(false);
      e.target.value = '';
    }
  }

  async function handlePhotoRemove() {
    setPhotoBusy(true);
    try {
      const updated = await deleteProfilePhoto();
      setProfile((prev) => ({ ...prev, ...updated, photo: null }));
      toast.success('Profile photo removed.');
    } catch (err) {
      toast.error(err?.message || 'Unable to remove photo.');
    } finally {
      setPhotoBusy(false);
    }
  }

  const display = profile || user || {};
  const photoUrl = display?.photo?.dataUrl || display?.avatar || null;

  const fields = [
    { label: 'Full Name', value: display.fullName || display.name || '—', icon: User },
    { label: 'Employee ID', value: display.id || display.serialNumber || '—', icon: BadgeCheck },
    { label: 'Email / Login', value: display.email || display.login || '—', icon: Mail },
    { label: 'Department', value: display.department || 'Executive', icon: Building2 },
    { label: 'Role', value: 'Head Department', icon: BadgeCheck },
    { label: 'Employment Status', value: display.employmentStatus || display.status || 'Active', icon: Calendar },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-3.5">
        <span className="w-11 h-11 rounded-xl bg-[#e6f7f1] text-[#0d6b52] flex items-center justify-center shrink-0">
          <User className="w-5 h-5" />
        </span>
        <div>
          <h1 className="text-2xl font-bold text-[#0a4738] tracking-tight">My Profile</h1>
          <p className="text-xs text-[#516d63] mt-0.5">
            View your Head Department account details and manage your profile photo.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-[#dbeae5] bg-white p-6 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#eef5f2]">
          <div className="flex items-center gap-4">
            {photoUrl ? (
              <img
                src={photoUrl}
                alt={display.fullName || 'Profile'}
                className="w-16 h-16 rounded-2xl object-cover border border-[#dbeae5]"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-[#0d6b52] text-white flex items-center justify-center text-xl font-bold">
                {(display.fullName || display.name || 'H').charAt(0)}
              </div>
            )}
            <div>
              <h2 className="text-base font-bold text-[#0a4738]">
                {loading ? 'Loading…' : (display.fullName || display.name || 'Head Department')}
              </h2>
              <p className="text-xs text-[#516d63]">
                Head Department · {display.id || ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
            <button
              type="button"
              disabled={photoBusy}
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[#0d6b52] text-white text-xs font-semibold hover:bg-[#0a5742] disabled:opacity-50 cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>{photoBusy ? 'Saving…' : 'Upload Photo'}</span>
            </button>
            {photoUrl && (
              <button
                type="button"
                disabled={photoBusy}
                onClick={handlePhotoRemove}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-red-200 bg-red-50 text-red-700 text-xs font-semibold hover:bg-red-100 disabled:opacity-50 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {fields.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="rounded-xl border border-[#eef5f2] bg-[#fafdfc] p-4 flex items-start gap-3"
              >
                <Icon className="w-4 h-4 text-[#0d6b52] mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#7c988e]">
                    {item.label}
                  </p>
                  <p className="text-xs font-semibold text-[#0a4738] mt-0.5 truncate">
                    {loading ? '—' : item.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

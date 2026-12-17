import React, { useState, useRef } from 'react';
import {
  Settings,
  Building,
  Bell,
  Globe,
  Clock,
  Wallet,
  Check,
  Info,
  Calendar,
  Shield,
  Upload,
} from 'lucide-react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import useAdminStore from '../../store';
import { toast } from 'sonner';
import { PageContainer, PageItem } from '../../components/common/PageTransition';

export const DATE_DISPLAY_FORMATS = [
  { value: 'MMM_D_YYYY', label: 'Nov 18, 2026' },
  { value: 'DD_MM_YYYY', label: '18/11/2026 (DD/MM/YYYY)' },
  { value: 'MM_DD_YYYY', label: '11/18/2026 (MM/DD/YYYY)' },
  { value: 'YYYY_MM_DD', label: '2026-11-18 (YYYY-MM-DD)' },
];

export const TIME_DISPLAY_FORMATS = [
  { value: '24h', label: '24-hour (13:30)' },
  { value: '12h', label: '12-hour (1:30 PM)' },
];

const REGIONAL_INFO = [
  { label: 'Country', value: 'Ethiopia', icon: Globe },
  { label: 'Time zone', value: 'East Africa Time (UTC+03:00)', icon: Clock },
  { label: 'Currency', value: 'ETB — Ethiopian Birr', icon: Wallet },
];

const NOTIFICATION_CATEGORIES = [
  {
    key: 'announcements',
    label: 'Announcements',
    description: 'Department notices and messages published to the workspace.',
  },
  {
    key: 'leave',
    label: 'Leave Approvals',
    description: 'Employee leave requests waiting for HR approval.',
  },
  {
    key: 'recruitment',
    label: 'Recruitment',
    description: 'Candidate applications waiting for review.',
  },
  {
    key: 'career',
    label: 'Career Tracking',
    description: 'Career changes that need review before they can be applied.',
  },
];

export const MainSettings = () => {
  const storeSettings = useAdminStore((state) => state.settings) || {};
  const updateSettings = useAdminStore((state) => state.updateSettings);
  const saveCompanyProfile = useAdminStore((state) => state.saveCompanyProfile);

  const [activeTab, setActiveTab] = useState('general');
  const fileInputRef = useRef(null);

  // Form states
  const savedGeneral = {
    companyName: storeSettings.companyName || 'Hadiya Zone Science & Technology Department',
    workEmail: storeSettings.workEmail || 'hr@example.com',
    phoneNumber: storeSettings.phoneNumber || '+251 911 123 456',
    website: storeSettings.website || 'www.hadiyait.gov.et',
    officeAddress: storeSettings.officeAddress ?? 'Hossana, Hadiya Zone, Central Ethiopia Regional State',
    publicEmail: storeSettings.publicEmail ?? storeSettings.email ?? 'contact@hadiyast.gov.et',
    publicHelpline: storeSettings.publicHelpline ?? storeSettings.helpline ?? '+251 46 555 1234',
    dateFormat: storeSettings.dateFormat || 'MMM_D_YYYY',
    timeFormat: storeSettings.timeFormat || '24h',
    logoUrl: storeSettings.logoUrl || null,
  };

  const [generalDraft, setGeneralDraft] = useState({});
  const [savingGeneral, setSavingGeneral] = useState(false);
  const generalForm = { ...savedGeneral, ...generalDraft };
  const changeGeneral = (field, value) => setGeneralDraft((draft) => ({ ...draft, [field]: value }));

  const initialNotif = {
    enabled: true,
    categories: {
      announcements: true,
      leave: true,
      recruitment: true,
      career: true,
    },
  };

  const [notifForm, setNotifForm] = useState(initialNotif);
  const [savedNotif, setSavedNotif] = useState(initialNotif);

  // Check dirty
  const isGeneralDirty = Object.entries(generalDraft).some(([field, value]) => value !== savedGeneral[field]);
  const isNotifDirty = JSON.stringify(notifForm) !== JSON.stringify(savedNotif);
  const activeDirty = activeTab === 'general' ? isGeneralDirty : isNotifDirty;

  // Handle Logo
  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!['image/png', 'image/jpeg'].includes(file.type)) {
        toast.error('Choose a PNG or JPG logo.');
        e.target.value = '';
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        toast.error('Logo file size must be 2 MB or smaller.');
        e.target.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        changeGeneral('logoUrl', event.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Preview date & time format
  const getPreviewDate = () => {
    switch (generalForm.dateFormat) {
      case 'DD_MM_YYYY':
        return '18/11/2026';
      case 'MM_DD_YYYY':
        return '11/18/2026';
      case 'YYYY_MM_DD':
        return '2026-11-18';
      case 'MMM_D_YYYY':
      default:
        return 'Nov 18, 2026';
    }
  };

  const getPreviewTime = () => {
    return generalForm.timeFormat === '12h' ? '1:30 PM' : '13:30';
  };

  const handleSaveGeneral = async (e) => {
    e.preventDefault();
    if (!isGeneralDirty || savingGeneral) return;
    const changes = Object.fromEntries(Object.entries(generalDraft).filter(([field, value]) => value !== savedGeneral[field]));
    setSavingGeneral(true);
    try {
      await saveCompanyProfile(changes);
      setGeneralDraft({});
      toast.success('Company profile and display preferences saved.');
    } catch (error) {
      toast.error(error.message || 'Unable to save company profile.');
    } finally {
      setSavingGeneral(false);
    }
  };

  const handleResetGeneral = () => {
    setGeneralDraft({});
    if (fileInputRef.current) fileInputRef.current.value = '';
    toast.info('Changes reset.');
  };

  const handleSaveNotif = (e) => {
    e?.preventDefault();
    setSavedNotif(notifForm);
    if (updateSettings) {
      updateSettings({ notificationSettings: notifForm });
    }
    toast.success('Notification settings saved.');
  };

  const handleResetNotif = () => {
    setNotifForm(savedNotif);
    toast.info('Changes reset.');
  };

  const enabledNotifCount = Object.values(notifForm.categories).filter(Boolean).length;

  return (
    <PageContainer className="pb-10 min-w-0">
      {/* Top Heading */}
      <div className="flex flex-wrap items-center gap-3.5 mb-6">
        <span className="inline-flex shrink-0 items-center justify-center w-[49px] h-[49px] rounded-full bg-[#def8ef] text-[#05695c]">
          <Settings size={27} />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl sm:text-[27px] font-bold text-[#092a32] tracking-tight">
            General Settings
          </h1>
          <p className="mt-1 text-xs text-[#628097] leading-[1.7]">
            Manage your company profile, contact details, display preferences and notifications.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            variant="secondary"
            disabled={!activeDirty || savingGeneral}
            onClick={activeTab === 'general' ? handleResetGeneral : handleResetNotif}
            className="text-xs"
          >
            Cancel
          </Button>
          <Button
            type={activeTab === 'general' ? 'submit' : 'button'}
            form={activeTab === 'general' ? 'company-profile-form' : undefined}
            disabled={!activeDirty || savingGeneral}
            onClick={activeTab === 'notifications' ? handleSaveNotif : undefined}
            className="flex items-center gap-1.5 text-xs"
          >
            <Check size={16} />
            {savingGeneral ? 'Saving…' : 'Save Changes'}
          </Button>
        </div>
      </div>

      {/* Tabs list */}
      <Card className="grid grid-cols-2 gap-1.5 p-2 mb-6 max-w-md">
        <button
          type="button"
          onClick={() => setActiveTab('general')}
          className={`flex items-center justify-start gap-2.5 px-4 py-3 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'general'
              ? 'bg-[#def8ef] text-[#05695c]'
              : 'bg-transparent text-[#628097] hover:bg-[#f6f9fb]'
          }`}
        >
          <Building size={18} />
          <span>Company Profile</span>
          {isGeneralDirty && (
            <span className="w-1.5 h-1.5 rounded-full bg-[#087f6d] ml-1" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('notifications')}
          className={`flex items-center justify-start gap-2.5 px-4 py-3 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'notifications'
              ? 'bg-[#def8ef] text-[#05695c]'
              : 'bg-transparent text-[#628097] hover:bg-[#f6f9fb]'
          }`}
        >
          <Bell size={18} />
          <span>Notifications</span>
          {isNotifDirty && (
            <span className="w-1.5 h-1.5 rounded-full bg-[#087f6d] ml-1" />
          )}
        </button>
      </Card>

      {/* Tab Panels */}
      {activeTab === 'general' && (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)] items-start gap-5">
          {/* Main Form Card */}
          <Card className="p-6">
            <form id="company-profile-form" onSubmit={handleSaveGeneral}>
              <fieldset disabled={savingGeneral} className="min-w-0">
              {/* Header */}
              <div className="pb-5 border-b border-[#edf4f6]">
                <h2 className="flex items-center gap-2 text-base font-bold text-[#092a32]">
                  <Building size={20} className="text-[#087f6d]" /> Company Profile
                </h2>
                <p className="mt-1.5 text-xs text-[#628097] leading-[1.7]">
                  Manage your company name and contact details.
                </p>
              </div>

              {/* Company Logo section */}
              <div className="flex items-start gap-4 py-6">
                <div className="flex shrink-0 items-center justify-center w-[88px] h-[88px] rounded-[14px] bg-[#def8ef] text-[#087f6d] border border-[#d6e4e8] overflow-hidden">
                  {generalForm.logoUrl ? (
                    <img
                      src={generalForm.logoUrl}
                      alt="Company logo preview"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <Building size={32} />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <label
                    htmlFor="company-logo-input"
                    className="block text-xs font-semibold text-[#092a32]"
                  >
                    Company logo <span className="font-normal text-[#628097]">(optional)</span>
                  </label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    id="company-logo-input"
                    accept="image/png,image/jpeg,.png,.jpg,.jpeg"
                    onChange={handleLogoUpload}
                    className="mt-1.5 block w-full text-xs text-[#628097] file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border file:border-[#d6e4e8] file:text-xs file:font-semibold file:bg-[#def8ef] file:text-[#087f6d] hover:file:bg-[#ceefe3] cursor-pointer"
                  />
                  <p className="mt-1.5 text-[11px] text-[#628097]">PNG or JPG, up to 2 MB.</p>
                  {generalForm.logoUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        changeGeneral('logoUrl', null);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      className="mt-2 text-xs text-[#b65265] hover:underline block"
                    >
                      Remove logo
                    </button>
                  )}
                </div>
              </div>

              {/* Form Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-[#092a32] mb-1.5">
                    Company name <span className="text-[#b33450]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={generalForm.companyName}
                    onChange={(e) => changeGeneral('companyName', e.target.value)}
                    maxLength={150}
                    placeholder="Company name"
                    className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#092a32] mb-1.5">
                    Work email <span className="text-[#b33450]">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={generalForm.workEmail}
                    onChange={(e) => changeGeneral('workEmail', e.target.value)}
                    placeholder="hr@example.com"
                    className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#092a32] mb-1.5">
                    Phone number <span className="font-normal text-[#628097]">(optional)</span>
                  </label>
                  <input
                    type="tel"
                    value={generalForm.phoneNumber}
                    onChange={(e) => changeGeneral('phoneNumber', e.target.value)}
                    placeholder="+251 911 123 456"
                    className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#092a32] mb-1.5">
                    Website <span className="font-normal text-[#628097]">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={generalForm.website}
                    onChange={(e) => changeGeneral('website', e.target.value)}
                    placeholder="www.example.com"
                    className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#092a32] mb-1.5">
                    Office address <span className="font-normal text-[#628097]">(optional)</span>
                  </label>
                  <textarea
                    rows={3}
                    value={generalForm.officeAddress}
                    onChange={(e) => changeGeneral('officeAddress', e.target.value)}
                    maxLength={500}
                    placeholder="Office location or postal address"
                    className="w-full p-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d] min-h-[88px]"
                  />
                </div>
              </div>

              <p className="mt-3 text-[11px] text-[#628097]">Fields marked * are required.</p>

              <section className="mt-6 pt-5 border-t border-[#edf4f6]">
                <h2 className="flex items-center gap-2 text-base font-bold text-[#092a32]">
                  <Globe size={20} className="text-[#087f6d]" /> Public Website
                </h2>
                <p className="mt-1.5 text-xs text-[#628097] leading-[1.7]">
                  Visitors see your company name, logo, office address, and the public contacts below. Leave a public contact blank to hide it.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-4">
                  <label className="block text-xs font-semibold text-[#092a32]">
                    Public email
                    <input
                      type="email"
                      maxLength={254}
                      value={generalForm.publicEmail}
                      onChange={(e) => changeGeneral('publicEmail', e.target.value)}
                      className="mt-1.5 w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                    />
                  </label>
                  <label className="block text-xs font-semibold text-[#092a32]">
                    Public helpline
                    <input
                      type="tel"
                      maxLength={40}
                      value={generalForm.publicHelpline}
                      onChange={(e) => changeGeneral('publicHelpline', e.target.value)}
                      className="mt-1.5 w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                    />
                  </label>
                </div>
              </section>

              {/* Display Preferences Section */}
              <section className="mt-6 pt-5 border-t border-[#edf4f6]">
                <h2 className="flex items-center gap-2 text-base font-bold text-[#092a32]">
                  <Clock size={20} className="text-[#087f6d]" /> Display Preferences
                </h2>
                <p className="mt-1.5 text-xs text-[#628097] leading-[1.7]">
                  Choose how dates and times appear in the workspace. Your choices apply after saving.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#092a32] mb-1.5">
                      Date display format
                    </label>
                    <select
                      value={generalForm.dateFormat}
                      onChange={(e) => changeGeneral('dateFormat', e.target.value)}
                      className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                    >
                      {DATE_DISPLAY_FORMATS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#092a32] mb-1.5">
                      Time display format
                    </label>
                    <select
                      value={generalForm.timeFormat}
                      onChange={(e) => changeGeneral('timeFormat', e.target.value)}
                      className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                    >
                      {TIME_DISPLAY_FORMATS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Preview Box */}
                <div className="mt-4 p-3 bg-[#def8ef] rounded-lg text-xs text-[#05695c] leading-[1.7]">
                  Preview:{' '}
                  <strong>
                    {getPreviewDate()} · {getPreviewTime()}
                  </strong>
                </div>
              </section>

              {/* Bottom Actions inside the card */}
              <div className="flex flex-wrap items-center gap-2.5 mt-6 pt-5 border-t border-[#edf4f6]">
                <span className="mr-auto text-[11px] text-[#628097]">
                  {isGeneralDirty ? 'Unsaved changes' : 'No unsaved changes'}
                </span>
                <Button
                  variant="secondary"
                  type="button"
                  disabled={!isGeneralDirty}
                  onClick={handleResetGeneral}
                  className="text-xs"
                >
                  Reset Changes
                </Button>
                <Button
                  type="submit"
                  disabled={!isGeneralDirty}
                  className="flex items-center gap-1.5 text-xs"
                >
                  <Check size={16} /> {savingGeneral ? 'Saving…' : 'Save Changes'}
                </Button>
              </div>
              </fieldset>
            </form>
          </Card>

          {/* Regional Information Card */}
          <Card as="aside" className="p-6">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#092a32]">
              <Globe size={20} className="text-[#087f6d]" /> Regional Information
            </h2>
            <p className="mt-1.5 text-xs text-[#628097] leading-[1.7]">
              The current workspace uses these regional defaults.
            </p>
            <dl className="mt-3 divide-y divide-[#edf4f6]">
              {REGIONAL_INFO.map((item) => {
                const IconComponent = item.icon;
                return (
                  <div key={item.label} className="py-4">
                    <dt className="flex items-center gap-2 text-[11px] text-[#628097] mb-1">
                      <IconComponent size={16} className="text-[#087f6d]" />
                      <span>{item.label}</span>
                    </dt>
                    <dd className="text-xs font-semibold text-[#092a32] m-0">
                      {item.value}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </Card>
        </div>
      )}

      {/* Notifications Tab Panel */}
      {activeTab === 'notifications' && (
        <Card className="p-6 max-w-3xl">
          <form onSubmit={handleSaveNotif}>
            <div className="pb-5 border-b border-[#edf4f6]">
              <h2 className="flex items-center gap-2 text-base font-bold text-[#092a32]">
                <Bell size={20} className="text-[#087f6d]" /> Notification Settings
              </h2>
              <p className="mt-1.5 text-xs text-[#628097] leading-[1.7]">
                Choose which updates appear on the notification page and in the header bell. Changes apply after saving.
              </p>
            </div>

            <div className="mt-5 space-y-5">
              <label className="flex items-start gap-3 p-4 rounded-lg bg-[#def8ef] cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifForm.enabled}
                  onChange={(e) =>
                    setNotifForm({ ...notifForm, enabled: e.target.checked })
                  }
                  className="w-4 h-4 mt-0.5 accent-[#087f6d] cursor-pointer"
                />
                <div>
                  <strong className="block text-xs font-bold text-[#092a32]">
                    Show in-app notifications
                  </strong>
                  <span className="block mt-1 text-xs text-[#05695c] leading-[1.7]">
                    Turn this off to pause notifications in this workspace. Your category choices and read status are kept.
                  </span>
                </div>
              </label>

              <div className={`mt-5 ${!notifForm.enabled ? 'opacity-50 pointer-events-none' : ''}`}>
                <h3 className="text-xs font-semibold text-[#092a32] mb-3">
                  Notification categories
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {NOTIFICATION_CATEGORIES.map((cat) => (
                    <label
                      key={cat.key}
                      className="flex items-start gap-3 p-4 border border-[#d6e4e8] rounded-lg cursor-pointer hover:bg-[#f9fcfb] transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={!!notifForm.categories[cat.key]}
                        onChange={(e) =>
                          setNotifForm({
                            ...notifForm,
                            categories: {
                              ...notifForm.categories,
                              [cat.key]: e.target.checked,
                            },
                          })
                        }
                        className="w-4 h-4 mt-0.5 accent-[#087f6d] cursor-pointer"
                      />
                      <div>
                        <strong className="text-xs font-bold text-[#092a32] block">
                          {cat.label}
                        </strong>
                        <span className="text-[11px] text-[#628097] block mt-1 leading-[1.6]">
                          {cat.description}
                        </span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-lg bg-[#def8ef] text-xs text-[#05695c] leading-[1.7]">
                After saving:{' '}
                {notifForm.enabled && enabledNotifCount
                  ? `${enabledNotifCount} of ${NOTIFICATION_CATEGORIES.length} categories enabled.`
                  : 'Notifications will be turned off.'}
              </div>

              <p className="text-[11px] text-[#628097] leading-[1.7]">
                Turning off a category hides its updates. Requests remain available in their own sections, and no decisions are changed.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 mt-6 pt-5 border-t border-[#edf4f6]">
              <span className="mr-auto text-[11px] text-[#628097]">
                {isNotifDirty ? 'Unsaved changes' : 'No unsaved changes'}
              </span>
              <Button
                variant="secondary"
                type="button"
                disabled={!isNotifDirty}
                onClick={handleResetNotif}
                className="text-xs"
              >
                Reset Changes
              </Button>
              <Button
                variant="secondary"
                type="button"
                onClick={() => {
                  setNotifForm(initialNotif);
                  toast.info('Defaults restored.');
                }}
                className="text-xs"
              >
                Restore Defaults
              </Button>
              <Button
                type="submit"
                disabled={!isNotifDirty}
                className="flex items-center gap-1.5 text-xs"
              >
                <Check size={16} /> Save Notifications
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Bottom Information Callout */}
      <div className="flex items-start gap-2.5 mt-5 p-4 bg-[#def8ef] rounded-xl text-[#05695c] text-xs leading-[1.7]">
        <Info size={18} className="shrink-0 mt-0.5 text-[#087f6d]" />
        <p>
          Saved changes stay available while you use this workspace. Reloading or signing out restores the demo company profile, display preferences and notification settings.
        </p>
      </div>
    </PageContainer>
  );
};

export default MainSettings;

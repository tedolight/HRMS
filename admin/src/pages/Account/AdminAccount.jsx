import React, { useState, useEffect } from 'react';
import { PageContainer, PageItem } from '../../components/common/PageTransition';
import { User, Key, ArrowLeft, Check, LogOut } from 'lucide-react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import useAdminStore from '../../store';
import api from '../../services/api/api';
import authService from '../../services/auth/authService';
import { toast } from 'sonner';

export const AdminAccount = ({ onNavigate }) => {
  const adminUser = useAdminStore((state) => state.adminUser) || {};
  const setAdminUser = useAdminStore((state) => state.setAdminUser);

  // Sync tab with URL path if ending with /security
  const isSecurityPath =
    typeof window !== 'undefined' && window.location.pathname.includes('security');

  const [activeTab, setActiveTab] = useState(isSecurityPath ? 'security' : 'profile');

  useEffect(() => {
    const handlePop = () => {
      const pathname = window.location.pathname;
      if (pathname.includes('security')) {
        setActiveTab('security');
      } else if (pathname.includes('profile') || pathname.includes('account')) {
        setActiveTab('profile');
      }
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  const changeTab = (tab) => {
    setActiveTab(tab);
    if (tab === 'security') {
      window.history.pushState(null, '', '/profile/security');
    } else {
      window.history.pushState(null, '', '/profile');
    }
  };

  // Profile Form state
  const initialProfile = {
    fullName: adminUser.name || '',
    contactEmail: adminUser.contactEmail || adminUser.email || '',
    phoneNumber: adminUser.phone || '',
  };
  const [profileForm, setProfileForm] = useState(initialProfile);
  const [savedProfile, setSavedProfile] = useState(initialProfile);

  // Security Form state
  const initialSecurity = {
    email: adminUser.email || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  };
  const [securityForm, setSecurityForm] = useState(initialSecurity);
  const [savedSecurity, setSavedSecurity] = useState(initialSecurity);
  const [showPasswords, setShowPasswords] = useState(false);

  const isProfileDirty = JSON.stringify(profileForm) !== JSON.stringify(savedProfile);
  const isSecurityDirty = JSON.stringify(securityForm) !== JSON.stringify(savedSecurity);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/admin/auth/me', {
        name: profileForm.fullName, contactEmail: profileForm.contactEmail, phone: profileForm.phoneNumber,
      });
      setAdminUser(data);
      setSavedProfile(profileForm);
      toast.success('Profile details saved successfully.');
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleResetProfile = () => {
    setProfileForm(savedProfile);
    toast.info('Changes reset.');
  };

  const handleSaveSecurity = async (e) => {
    e.preventDefault();
    if (!securityForm.currentPassword) {
      toast.error('Current password is required to confirm changes.');
      return;
    }
    if (securityForm.newPassword) {
      if (securityForm.newPassword.length < 8) {
        toast.error('New password must be at least 8 characters long.');
        return;
      }
      if (securityForm.newPassword !== securityForm.confirmPassword) {
        toast.error('New password and confirmation do not match.');
        return;
      }
    }
    try {
      const { data } = await api.put('/admin/auth/credentials', {
        email: securityForm.email, currentPassword: securityForm.currentPassword, newPassword: securityForm.newPassword,
      });
      setAdminUser(data.user);
      const clean = { email: data.user.email, currentPassword: '', newPassword: '', confirmPassword: '' };
      setSavedSecurity(clean);
      setSecurityForm(clean);
      setShowPasswords(false);
      toast.success('Login credentials updated successfully.');
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleResetSecurity = () => {
    setSecurityForm(savedSecurity);
    setShowPasswords(false);
    toast.info('Changes reset.');
  };

  const fullName = profileForm.fullName || adminUser.name;
  const role = adminUser.role || 'HR Manager';
  const department = adminUser.department || 'IT Department';
  const companyName = 'Hadiya Science';

  return (
    <PageContainer className="pb-10 min-w-0">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-[#087f6d] font-semibold mb-3">
        <User size={16} />
        <span>My Account</span>
      </div>

      {/* Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-[27px] font-bold text-[#092a32] tracking-tight">
            My Account
          </h1>
          <p className="mt-1 text-xs text-[#628097] leading-[1.7]">
            Manage your admin profile and sign-in details.
          </p>
        </div>
        <Button
          type="button"
          variant="secondary"
          onClick={() => onNavigate?.('/')}
          className="flex items-center gap-1.5 text-xs"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </Button>
      </div>

      {/* User Hero Card */}
      <Card className="flex flex-wrap items-center gap-5 p-6 mb-5">
        <span
          className="inline-flex w-16 h-16 shrink-0 items-center justify-center rounded-full bg-[#def8ef] text-2xl font-bold text-[#05695c]"
          aria-hidden="true"
        >
          {fullName.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold text-[#092a32]">{fullName}</h2>
          <p className="mt-1 text-xs text-[#628097]">
            {role} · {department}
          </p>
          <p className="mt-0.5 text-xs text-[#74909b]">{companyName}</p>
        </div>
        <span className="rounded-full bg-[#def8ef] px-3.5 py-1.5 text-xs font-semibold text-[#05695c]">
          Active
        </span>
      </Card>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Account sections"
        className="mb-5 grid grid-cols-2 gap-2 rounded-lg border border-[#d6e4e8] bg-white p-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'profile'}
          onClick={() => changeTab('profile')}
          className={`flex min-h-[46px] items-center justify-center gap-2 rounded-md px-3 py-2.5 text-xs font-semibold transition-all cursor-pointer ${activeTab === 'profile'
              ? 'bg-[#def8ef] text-[#05695c]'
              : 'bg-white text-[#628097] hover:bg-[#f6f9fb]'
            }`}
        >
          <User size={18} />
          Profile
          {isProfileDirty && (
            <span className="w-1.5 h-1.5 rounded-full bg-[#087f6d] ml-1" />
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'security'}
          onClick={() => changeTab('security')}
          className={`flex min-h-[46px] items-center justify-center gap-2 rounded-md px-3 py-2.5 text-xs font-semibold transition-all cursor-pointer ${activeTab === 'security'
              ? 'bg-[#def8ef] text-[#05695c]'
              : 'bg-white text-[#628097] hover:bg-[#f6f9fb]'
            }`}
        >
          <Key size={18} />
          Login &amp; Security
          {isSecurityDirty && (
            <span className="w-1.5 h-1.5 rounded-full bg-[#087f6d] ml-1" />
          )}
        </button>
      </div>

      {/* Tab 1: Profile */}
      {activeTab === 'profile' && (
        <div className="space-y-5">
          <Card className="p-6">
            <form onSubmit={handleSaveProfile}>
              <h2 className="flex items-center gap-2 text-base font-bold text-[#092a32]">
                <User size={20} className="text-[#087f6d]" /> Personal Information
              </h2>
              <p className="mt-1.5 text-xs text-[#628097] leading-[1.7]">
                Keep your name and contact information up to date. Saved changes appear throughout your admin workspace.
              </p>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-[#092a32] mb-1.5">
                    Full name <span className="text-[#b33450]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={profileForm.fullName}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, fullName: e.target.value })
                    }
                    className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#092a32] mb-1.5">
                    Contact email <span className="text-[#b33450]">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={profileForm.contactEmail}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, contactEmail: e.target.value })
                    }
                    className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                  />
                  <p className="mt-1.5 text-[11px] text-[#628097] leading-[1.6]">
                    Used for your profile contact details. Manage your sign-in email in Login &amp; Security.
                  </p>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#092a32] mb-1.5">
                    Phone number <span className="font-normal text-[#628097]">(optional)</span>
                  </label>
                  <input
                    type="tel"
                    value={profileForm.phoneNumber}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, phoneNumber: e.target.value })
                    }
                    placeholder="+251 911 123 456"
                    className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                  />
                  <p className="mt-1.5 text-[11px] text-[#628097] leading-[1.6]">
                    Optional. Include your country code, for example +251 911 123 456.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 mt-6 pt-5 border-t border-[#edf4f6]">
                <span className="mr-auto text-[11px] text-[#628097]">
                  {isProfileDirty ? 'Unsaved changes' : 'No unsaved changes'}
                </span>
                <Button
                  variant="secondary"
                  type="button"
                  disabled={!isProfileDirty}
                  onClick={handleResetProfile}
                  className="text-xs"
                >
                  Reset Changes
                </Button>
                <Button
                  type="submit"
                  disabled={!isProfileDirty}
                  className="flex items-center gap-1.5 text-xs"
                >
                  <Check size={16} /> Save Profile
                </Button>
              </div>
            </form>
          </Card>

          {/* Account Access Card */}
          <Card className="p-6">
            <h2 className="text-base font-bold text-[#092a32]">Account Access</h2>
            <dl className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-5 text-xs">
              <div>
                <dt className="text-[#628097]">Account ID</dt>
                <dd className="m-0 mt-1.5 font-bold text-[#092a32]">{adminUser.id}</dd>
              </div>
              <div>
                <dt className="text-[#628097]">Role</dt>
                <dd className="m-0 mt-1.5 font-bold text-[#092a32]">{role}</dd>
              </div>
              <div>
                <dt className="text-[#628097]">Department</dt>
                <dd className="m-0 mt-1.5 font-bold text-[#092a32]">{department}</dd>
              </div>
            </dl>
            <p className="mt-4 text-[11px] text-[#628097] leading-[1.7]">
              Role and department assignments are managed by your organization administrator.
            </p>
          </Card>
        </div>
      )}

      {/* Tab 2: Login & Security */}
      {activeTab === 'security' && (
        <div className="space-y-5">
          <Card className="p-6">
            <form onSubmit={handleSaveSecurity}>
              <h2 className="flex items-center gap-2 text-base font-bold text-[#092a32]">
                <Key size={20} className="text-[#087f6d]" /> Login &amp; Security
              </h2>
              <p className="mt-1.5 text-xs text-[#628097] leading-[1.7]">
                Update your sign-in email, password, or both. Your current password confirms the change.
              </p>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-[#092a32] mb-1.5">
                    Sign-in email <span className="text-[#b33450]">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={securityForm.email}
                    onChange={(e) =>
                      setSecurityForm({ ...securityForm, email: e.target.value })
                    }
                    className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#092a32] mb-1.5">
                    Current password <span className="text-[#b33450]">*</span>
                  </label>
                  <input
                    type={showPasswords ? 'text' : 'password'}
                    required
                    value={securityForm.currentPassword}
                    onChange={(e) =>
                      setSecurityForm({
                        ...securityForm,
                        currentPassword: e.target.value,
                      })
                    }
                    placeholder="Enter current password"
                    className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                  />
                  <p className="mt-1.5 text-[11px] text-[#628097] leading-[1.6]">
                    Required to change your sign-in email or password.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#092a32] mb-1.5">
                    New password
                  </label>
                  <input
                    type={showPasswords ? 'text' : 'password'}
                    value={securityForm.newPassword}
                    onChange={(e) =>
                      setSecurityForm({
                        ...securityForm,
                        newPassword: e.target.value,
                      })
                    }
                    placeholder="Leave blank to keep current"
                    className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                  />
                  <p className="mt-1.5 text-[11px] text-[#628097] leading-[1.6]">
                    Use 12–128 characters. Leave blank to keep your current password.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#092a32] mb-1.5">
                    Confirm new password
                  </label>
                  <input
                    type={showPasswords ? 'text' : 'password'}
                    value={securityForm.confirmPassword}
                    onChange={(e) =>
                      setSecurityForm({
                        ...securityForm,
                        confirmPassword: e.target.value,
                      })
                    }
                    placeholder="Confirm new password"
                    className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="inline-flex items-center gap-2 text-xs text-[#092a32] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showPasswords}
                    onChange={(e) => setShowPasswords(e.target.checked)}
                    className="w-4 h-4 accent-[#087f6d] cursor-pointer"
                  />
                  <span>Show passwords</span>
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 mt-6 pt-5 border-t border-[#edf4f6]">
                <span className="mr-auto text-[11px] text-[#628097]">
                  {isSecurityDirty ? 'Unsaved changes' : 'No unsaved changes'}
                </span>
                <Button
                  variant="secondary"
                  type="button"
                  disabled={!isSecurityDirty}
                  onClick={handleResetSecurity}
                  className="text-xs"
                >
                  Reset Changes
                </Button>
                <Button
                  type="submit"
                  disabled={!isSecurityDirty}
                  className="flex items-center gap-1.5 text-xs"
                >
                  <Check size={16} /> Save Account Changes
                </Button>
              </div>
            </form>
          </Card>

          {/* Current Session Card */}
          <Card className="p-6">
            <h2 className="text-base font-bold text-[#092a32]">Current Session</h2>
            <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
              <div>
                <dt className="text-[#628097]">Sign-in email</dt>
                <dd className="m-0 mt-1.5 font-bold text-[#092a32]">
                  {adminUser.email}
                </dd>
              </div>
              <div>
                <dt className="text-[#628097]">Session</dt>
                <dd className="m-0 mt-1.5 font-bold text-[#092a32]">This browser tab</dd>
              </div>
              <div>
                <dt className="text-[#628097]">Signed in</dt>
                <dd className="m-0 mt-1.5 font-bold text-[#092a32]">Current session</dd>
              </div>
              <div>
                <dt className="text-[#628097]">Password updated</dt>
                <dd className="m-0 mt-1.5 font-bold text-[#092a32]">
                  {adminUser.passwordChangedAt ? new Date(adminUser.passwordChangedAt).toLocaleDateString() : 'No recorded change'}
                </dd>
              </div>
            </dl>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#edf4f6] pt-5">
              <p className="text-xs text-[#628097]">
                Sign out of this admin workspace.
              </p>
              <Button
                type="button"
                variant="secondary"
                onClick={async () => {
                  try {
                    await authService.logout();
                    onNavigate?.('/login');
                  } catch (error) {
                    toast.error(error.message);
                  }
                }}
                className="flex items-center gap-1.5 text-xs"
              >
                <LogOut size={16} />
                Sign Out
              </Button>
            </div>
          </Card>
        </div>
      )}
    </PageContainer>
  );
};

export default AdminAccount;

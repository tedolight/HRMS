import { toast } from 'sonner';
import React, { useState, useRef, useEffect } from 'react';
import { User, LogOut, ChevronDown } from 'lucide-react';
import useAdminStore from '../../store';
import authService from '../../services/auth/authService';

export const AdminProfileDropdown = ({ onNavigate }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const adminUser = useAdminStore((state) => state.adminUser) || {};
  const name = adminUser.name || 'Besufekad Ermias';
  const email = adminUser.email || 'admin@hadiya.gov.et';
  const role = adminUser.role || 'HR Admin';

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setIsOpen(false);
    try {
      await authService.logout();
    } catch (error) {
      toast.error(error.message);
      return;
    }
    onNavigate?.('/login');
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-3 pl-2 cursor-pointer select-none focus:outline-none"
        aria-label="Admin account menu"
        aria-expanded={isOpen}
      >
        <div className="w-[34px] h-[34px] rounded-full bg-[#def8ef] text-[#05695c] font-bold text-xs flex items-center justify-center shrink-0 border border-[#bbf7d0]">
          {name.charAt(0)}
        </div>
        <div className="hidden sm:flex flex-col text-left">
          <span className="text-[12.5px] font-bold text-[#092a32] leading-tight">
            {name}
          </span>
          <span className="text-[10.5px] text-[#628097] font-normal">
            {role}
          </span>
        </div>
        <ChevronDown className="w-3.5 h-3.5 text-[#8ea4b2] hidden sm:block" />
      </button>

      {isOpen && (
        <div
          className="header-dropdown absolute right-0 top-[calc(100%+12px)] bg-white border border-[#d6e4e8] shadow-[0_12px_35px_rgba(22,61,57,0.15)] p-2 rounded-[10px] w-[266px] z-50 animate-in fade-in zoom-in-95 duration-100"
          id="profile-dropdown"
          aria-label="Profile options"
        >
          <div className="py-2.5 px-3 border-b border-[#edf4f6] mb-1.5">
            <strong className="block text-[13px] font-bold text-[#092a32] truncate">
              {name}
            </strong>
            <small className="block text-[11px] text-[#628097] mt-0.5 truncate">
              {email}
            </small>
          </div>
          <button
            type="button"
            className="flex items-center gap-2.5 w-full p-2.5 rounded-md text-[#466b82] text-xs text-left hover:bg-[#f0f8f5] hover:text-[#087f6d] transition-colors"
            onClick={() => {
              setIsOpen(false);
              onNavigate?.('/profile');
            }}
          >
            <User size={16} />
            My Account
          </button>
          <button
            type="button"
            className="flex items-center gap-2.5 w-full p-2.5 rounded-md text-[#466b82] text-xs text-left hover:bg-[#f0f8f5] hover:text-[#087f6d] transition-colors"
            onClick={handleLogout}
          >
            <LogOut size={16} />
            Log out
          </button>
        </div>
      )}
    </div>
  );
};

export default AdminProfileDropdown;

import React, { useState, useRef, useEffect } from 'react';
import { User, Lock, LogOut, ChevronDown } from 'lucide-react';
import ROUTES from '../../routes/config/routes';
import useEmployeeStore from '../../store';

export const UserProfileDropdown = ({ onNavigate }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { user, signOut } = useEmployeeStore();
  const name = user?.fullName || 'Tedwodros Kifle';
  const role = user?.designation || user?.department || user?.serialNumber || 'T2323';

  useEffect(() => {
    const handleOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleAction = (path) => {
    setOpen(false);
    onNavigate?.(path);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-3 pl-2 cursor-pointer select-none focus:outline-none"
        aria-label="User account menu"
        aria-expanded={open}
      >
        <div className="w-[34px] h-[34px] rounded-full bg-[#def8ef] text-[#05695c] font-bold text-xs flex items-center justify-center shrink-0 border border-[#bbf7d0]">
          {name.charAt(0)}
        </div>
        <div className="hidden sm:flex flex-col text-left">
          <span className="text-[12.5px] font-bold text-[#0a4738] leading-tight">
            {name}
          </span>
        </div>
        <ChevronDown className="w-3.5 h-3.5 text-[#7c988e] hidden sm:block" />
      </button>

      {open && (
        <div className="header-dropdown absolute right-0 top-[calc(100%+12px)] bg-white border border-[#dbebe3] shadow-[0_12px_35px_rgba(22,61,57,0.15)] p-2 rounded-[10px] w-[266px] z-50 animate-in fade-in zoom-in-95 duration-100">
          <div className="py-2.5 px-3 border-b border-[#edf5f1] mb-1.5">
            <strong className="block text-[13px] font-bold text-[#0a4738] truncate">
              {name}
            </strong>
            <small className="block text-[11px] text-[#7c988e] mt-0.5 truncate">
              {user?.department || role}
            </small>
            {user?.designation && user?.department && user.designation !== user.department && (
              <small className="block text-[10.5px] text-[#516d63] mt-0.5 truncate">
                {user.designation}
              </small>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleAction(ROUTES.PROFILE)}
            className="flex items-center gap-2.5 w-full p-2.5 rounded-md text-[#516d63] text-xs text-left hover:bg-[#f0f8f5] hover:text-[#0d6b52] transition-colors cursor-pointer"
          >
            <User size={16} />
            <span>My Profile</span>
          </button>

          <button
            type="button"
            onClick={() => handleAction(ROUTES.CHANGE_PASSWORD)}
            className="flex items-center gap-2.5 w-full p-2.5 rounded-md text-[#516d63] text-xs text-left hover:bg-[#f0f8f5] hover:text-[#0d6b52] transition-colors cursor-pointer"
          >
            <Lock size={16} />
            <span>Change Password</span>
          </button>

          <div className="border-t border-[#edf5f1] my-1" />

          <button
            type="button"
            onClick={() => {
              setOpen(false);
              signOut();
              onNavigate?.(ROUTES.LOGIN);
            }}
            className="flex items-center gap-2.5 w-full p-2.5 rounded-md text-[#b33450] text-xs text-left hover:bg-[#fff0f3] transition-colors font-medium cursor-pointer"
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default UserProfileDropdown;

import {
  useState,
  useRef,
  useEffect,
  useMemo,
} from 'react';
import { Menu, Search, Compass, Bell, ArrowRight } from 'lucide-react';
import NotificationsDropdown from '../dropdowns/NotificationsDropdown';
import UserProfileDropdown from '../dropdowns/UserProfileDropdown';
import useEmployeeStore from '../../store';
import ROUTES from '../../routes/config/routes';

const EMPLOYEE_PAGES = [
  { title: 'Dashboard', path: ROUTES.DASHBOARD, keywords: 'home workspace overview' },
  { title: 'My Profile', path: ROUTES.PROFILE, keywords: 'personal info photo contact' },
  { title: 'Attendance Check-In & Check-Out', path: ROUTES.ATTENDANCE, keywords: 'clock in out timecard history' },
  { title: 'My Payroll & Payslips', path: ROUTES.PAYROLL, keywords: 'salary earnings deductions' },
  { title: 'My Leave Management', path: ROUTES.LEAVE, keywords: 'balance annual leave history' },
  { title: 'Submit Leave Request', path: ROUTES.LEAVE_REQUEST, keywords: 'apply request time off' },
  { title: 'Career Milestones', path: ROUTES.MILESTONES, keywords: 'promotions grade step' },
  { title: 'Rewards & Recognitions', path: ROUTES.REWARDS, keywords: 'awards honors' },
  { title: 'Submit Report', path: ROUTES.REPORTS, keywords: 'work report hr' },
  { title: 'Notifications', path: ROUTES.NOTIFICATIONS, keywords: 'alerts notices inbox' },
  { title: 'Change Password', path: ROUTES.CHANGE_PASSWORD, keywords: 'security password' },
];

export const Header = ({ onOpenMobile, onNavigate }) => {
  const { searchQuery, setSearchQuery, notifications } = useEmployeeStore();
  const [open, setOpen] = useState(false);
  const inputRef = useRef(null);
  const boxRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      } else if (e.key === 'Escape') {
        setOpen(false);
        inputRef.current?.blur();
      }
    };
    const onClickOutside = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const results = useMemo(() => {
    const q = (searchQuery || '').trim().toLowerCase();
    if (!q) return [];
    const items = [];

    EMPLOYEE_PAGES.filter(
      (p) => p.title.toLowerCase().includes(q) || p.keywords.includes(q),
    )
      .slice(0, 5)
      .forEach((p) => {
        items.push({
          id: `page-${p.path}`,
          label: p.title,
          sublabel: 'Employee Service / Page',
          path: p.path,
          Icon: Compass,
        });
      });

    (notifications || [])
      .filter(
        (n) =>
          n.title?.toLowerCase().includes(q) ||
          n.message?.toLowerCase().includes(q),
      )
      .slice(0, 3)
      .forEach((n) => {
        items.push({
          id: `notif-${n.id}`,
          label: n.title,
          sublabel: n.message,
          path: ROUTES.NOTIFICATIONS,
          Icon: Bell,
        });
      });

    return items.slice(0, 8);
  }, [searchQuery, notifications]);

  const handleSelect = (path) => {
    setOpen(false);
    setSearchQuery('');
    onNavigate?.(path);
  };

  return (
    <header className="sticky top-0 z-30 shrink-0 flex items-center justify-between h-[74px] px-6 lg:px-8 glass-header border-b border-[#e1eee8] shadow-[0_4px_24px_rgba(10,47,36,0.04)] transition-all duration-200 select-none">
      {/* Mobile Menu Button */}
      <button
        type="button"
        onClick={onOpenMobile}
        className="p-2 -ml-2 rounded-xl text-[#516d63] hover:text-[#0a4738] hover:bg-[#e6f7f1] lg:hidden transition-colors cursor-pointer"
        aria-label="Open menu"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Pill Search Box matching Admin */}
      <div ref={boxRef} className="relative flex items-center w-full max-w-[480px]">
        <div className="absolute left-2 w-[32px] h-[32px] rounded-xl bg-[#e6f7f1] flex items-center justify-center text-[#0d6b52] pointer-events-none z-10">
          <Search className="w-4 h-4" />
        </div>
        <input
          ref={inputRef}
          type="search"
          value={searchQuery}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && results.length > 0) {
              e.preventDefault();
              handleSelect(results[0].path);
            }
          }}
          placeholder="Search records, policies, services..."
          className="header-search w-full h-[42px] pl-12 pr-10 text-xs bg-[#f4faf7] border border-[#d6e8df] rounded-2xl text-[#0a4738] placeholder-[#7c988e] focus:outline-none focus:border-[#0d6b52] focus:bg-white focus:ring-2 focus:ring-[#00b887]/30 transition-all"
          style={{ paddingLeft: '48px', paddingRight: '40px', borderRadius: '16px' }}
        />
        <span className="absolute right-3.5 px-1.5 py-0.5 text-[10px] font-bold text-[#7c988e] bg-white border border-[#d6e8df] rounded-md pointer-events-none">
          /
        </span>

        {open && (searchQuery || '').trim() && (
          <div className="absolute left-0 right-0 top-[calc(100%+8px)] bg-white border border-[#d6e8df] rounded-2xl shadow-xl z-50 overflow-hidden">
            {results.length === 0 ? (
              <div className="p-4 text-xs text-[#7c988e] text-center">
                No matching services or notices for &ldquo;{searchQuery}&rdquo;.
              </div>
            ) : (
              <div className="max-h-80 overflow-y-auto divide-y divide-[#eef6f2]">
                {results.map(({ id, label, sublabel, path, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelect(path)}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-[#f4faf7] transition-colors cursor-pointer"
                  >
                    <span className="w-8 h-8 rounded-lg bg-[#e6f7f1] text-[#0d6b52] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <span className="block text-xs font-semibold text-[#0a4738] truncate">
                        {label}
                      </span>
                      <span className="block text-[11px] text-[#7c988e] truncate">
                        {sublabel}
                      </span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[#7c988e] shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right Controls: Notifications & Profile matching Admin */}
      <div className="flex items-center gap-4">
        <NotificationsDropdown onNavigate={onNavigate} />
        <UserProfileDropdown onNavigate={onNavigate} />
      </div>
    </header>
  );
};

export default Header;

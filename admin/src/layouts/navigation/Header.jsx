import {
  useState,
  useRef,
  useEffect,
  useMemo,
} from 'react';
import { Menu, Search, Users, Building2, CalendarCheck, ArrowRight, Compass } from 'lucide-react';
import NotificationsDropdown from '../dropdowns/NotificationsDropdown';
import AdminProfileDropdown from '../dropdowns/AdminProfileDropdown';
import useAdminStore from '../../store';

const EMPTY_LIST = [];

const ADMIN_PAGES = [
  { title: 'Dashboard', path: '/', keywords: 'home command center overview' },
  { title: 'Employee Directory', path: '/employees', keywords: 'staff personnel roster' },
  { title: 'Add New Employee', path: '/employees/new', keywords: 'register hire onboard' },
  { title: 'Departments', path: '/departments', keywords: 'units teams divisions' },
  { title: 'Department Structure', path: '/departments/structure', keywords: 'org chart hierarchy' },
  { title: 'Grades & Scales', path: '/grades', keywords: 'salary scale job grade' },
  { title: 'Attendance Overview', path: '/attendance', keywords: 'presence timecard' },
  { title: 'Check-In Logs', path: '/attendance/logs', keywords: 'clock in out logs' },
  { title: 'Late Arrivals', path: '/attendance/late', keywords: 'tardy late grace' },
  { title: 'Attendance Settings', path: '/attendance/settings', keywords: 'schedule shift ip' },
  { title: 'Leave Overview', path: '/leave', keywords: 'vacation entitlement' },
  { title: 'Pending Leave Requests', path: '/leave/requests', keywords: 'approve reject leave' },
  { title: 'Leave Settings', path: '/leave/settings', keywords: 'annual days cap' },
  { title: 'Payroll Overview', path: '/payroll', keywords: 'salary run finance' },
  { title: 'Payroll Reports', path: '/payroll/reports', keywords: 'payslips history' },
  { title: 'Deductions & Taxes', path: '/payroll/deductions', keywords: 'erca pension tax' },
  { title: 'Recruitment Dashboard', path: '/recruitment', keywords: 'jobs vacancies hiring' },
  { title: 'Post New Job', path: '/recruitment/new', keywords: 'vacancy publish' },
  { title: 'View Applicants', path: '/recruitment/applicants', keywords: 'candidates pipeline' },
  { title: 'Rewards & Recognitions', path: '/rewards', keywords: 'awards honors' },
  { title: 'Discipline & Penalties', path: '/discipline', keywords: 'compliance warnings' },
  { title: 'Career Tracking', path: '/career', keywords: 'promotions milestones' },
  { title: 'Announcements', path: '/announcements', keywords: 'circulars notices' },
  { title: 'Reports', path: '/reports', keywords: 'analytics audit' },
  { title: 'Documents', path: '/documents', keywords: 'files policies' },
  { title: 'Services', path: '/services', keywords: 'hr services requests' },
  { title: 'Notifications', path: '/notifications', keywords: 'alerts inbox' },
  { title: 'Main Settings', path: '/settings', keywords: 'system config' },
  { title: 'My Account', path: '/profile', keywords: 'admin profile password' },
];

export const Header = ({
  onToggleSidebar,
  onNavigate,
}) => {
  const [searchValue, setSearchValue] = useState('');
  const [open, setOpen] = useState(false);
  const inputRef = useRef(null);
  const boxRef = useRef(null);

  const employees = useAdminStore((state) => state.employees) || EMPTY_LIST;
  const departments = useAdminStore((state) => state.departments) || EMPTY_LIST;
  const leaveRequests = useAdminStore((state) => state.leaveRequests) || EMPTY_LIST;

  const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
  const searchPlaceholder = pathname.includes('department')
    ? 'Search departments by name, code, or head...'
    : pathname.includes('recruitment')
    ? 'Search job postings by title or department...'
    : pathname.includes('payroll')
    ? 'Search payroll by employee name, ID, or department...'
    : pathname.includes('leave')
    ? 'Search leave by name, serial number, or department...'
    : 'Search employees, departments, or records...';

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
    const q = searchValue.trim().toLowerCase();
    if (!q) return [];
    const items = [];

    ADMIN_PAGES.filter(
      (p) => p.title.toLowerCase().includes(q) || p.keywords.includes(q),
    )
      .slice(0, 4)
      .forEach((p) => {
        items.push({
          id: `page-${p.path}`,
          label: p.title,
          sublabel: 'Page / Module',
          path: p.path,
          Icon: Compass,
        });
      });

    employees
      .filter((emp) => {
        const name = emp.name || `${emp.firstName || ''} ${emp.lastName || ''}`;
        return (
          name.toLowerCase().includes(q) ||
          (emp.id && String(emp.id).toLowerCase().includes(q)) ||
          (emp.department && emp.department.toLowerCase().includes(q))
        );
      })
      .slice(0, 4)
      .forEach((emp) => {
        const name = emp.name || `${emp.firstName || ''} ${emp.lastName || ''}`;
        items.push({
          id: `emp-${emp.id}`,
          label: name,
          sublabel: `${emp.id} · ${emp.department || 'Staff'}`,
          path: '/employees',
          Icon: Users,
        });
      });

    departments
      .filter(
        (d) =>
          d.name?.toLowerCase().includes(q) ||
          d.code?.toLowerCase().includes(q) ||
          d.head?.toLowerCase().includes(q),
      )
      .slice(0, 3)
      .forEach((d) => {
        items.push({
          id: `dept-${d.id}`,
          label: d.name,
          sublabel: `Department · ${d.code || d.head || ''}`,
          path: '/departments',
          Icon: Building2,
        });
      });

    leaveRequests
      .filter(
        (r) =>
          (r.name || r.employeeName || '').toLowerCase().includes(q) ||
          (r.id && String(r.id).toLowerCase().includes(q)),
      )
      .slice(0, 3)
      .forEach((r) => {
        items.push({
          id: `leave-${r.id}`,
          label: `${r.name || r.employeeName} (${r.status})`,
          sublabel: `Leave ${r.id} · ${r.daysRequested} days`,
          path: '/leave',
          Icon: CalendarCheck,
        });
      });

    return items.slice(0, 8);
  }, [searchValue, employees, departments, leaveRequests]);

  const handleSelect = (path) => {
    setOpen(false);
    setSearchValue('');
    onNavigate?.(path);
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-[74px] px-6 lg:px-8 glass-header border-b border-[#e1eee8] shadow-[0_4px_24px_rgba(10,47,36,0.04)] transition-all duration-200">
      {/* Mobile Menu Button */}
      <button
        onClick={onToggleSidebar}
        className="p-2 -ml-2 rounded-xl text-[#516d63] hover:text-[#0a4738] hover:bg-[#e6f7f1] lg:hidden transition-colors"
        aria-label="Open menu"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Pill Search Box matching client design */}
      <div ref={boxRef} className="relative flex items-center w-full max-w-[480px]">
        <div className="absolute left-2 w-[32px] h-[32px] rounded-xl bg-[#e6f7f1] flex items-center justify-center text-[#0d6b52] pointer-events-none">
          <Search className="w-4 h-4" />
        </div>
        <input
          ref={inputRef}
          type="search"
          value={searchValue}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setSearchValue(e.target.value);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && results.length > 0) {
              e.preventDefault();
              handleSelect(results[0].path);
            }
          }}
          placeholder={searchPlaceholder}
          className="w-full h-[42px] pl-12 pr-10 text-xs bg-[#f4faf7] border border-[#d6e8df] rounded-2xl text-[#0a4738] placeholder-[#7c988e] focus:outline-none focus:border-[#0d6b52] focus:bg-white focus:ring-2 focus:ring-[#00b887]/30 transition-all"
        />
        <span className="absolute right-3.5 px-1.5 py-0.5 text-[10px] font-bold text-[#7c988e] bg-white border border-[#d6e8df] rounded-md pointer-events-none">
          /
        </span>

        {open && searchValue.trim() && (
          <div className="absolute left-0 right-0 top-[calc(100%+8px)] bg-white border border-[#d6e8df] rounded-2xl shadow-xl z-50 overflow-hidden">
            {results.length === 0 ? (
              <div className="p-4 text-xs text-[#7c988e] text-center">
                No matching pages, employees, or records for &ldquo;{searchValue}&rdquo;.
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

      {/* Right Controls: Notifications & Profile */}
      <div className="flex items-center gap-4">
        <div className="relative">
          <NotificationsDropdown onNavigate={onNavigate} />
        </div>
        <AdminProfileDropdown onNavigate={onNavigate} />
      </div>
    </header>
  );
};

export default Header;

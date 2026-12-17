import { useState, useEffect, useRef } from 'react';
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  LogIn,
  LogOut,
  User,
  Bell,
  Sparkles,
  ArrowRight,
  Briefcase,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/utils/helpers/helpers';
import { useLanguage } from '@/context/app/LanguageContext';
import { usePublicProfile } from '@/context/app/PublicProfileContext';
import { usePublicNotifications } from '@/context/app/PublicNotificationsContext';
import { useAuthContext } from '@/context/auth/AuthContext';
import BrandLogo from '@/components/common/BrandLogo';

export default function Navbar() {
  const { t, lang, setLang } = useLanguage();
  const { companyName } = usePublicProfile();
  const { unreadCount } = usePublicNotifications();
  const { user, isAuthenticated, logout } = useAuthContext();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const userMenuRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    const onClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const signOut = async () => {
    try {
      await logout();
      setUserMenuOpen(false);
      setMobileOpen(false);
      toast.info('Signed out successfully.');
      navigate('/login');
    } catch (error) {
      toast.error(error.message);
    }
  };

  const navItems = [
    { label: t('navHome'), to: '/' },
    { label: t('navAbout'), to: '/about' },
    { label: t('navDepartments'), to: '/departments' },
    { label: t('navServices'), to: '/services' },
    { label: t('navCareers'), to: '/careers' },
    { label: t('navNews'), to: '/news' },
    { label: t('navDocuments'), to: '/documents' },
    { label: t('navContact'), to: '/contact' },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile drawer on route transition
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <header
      className={cn(
        'sticky top-0 z-50 transition-all duration-300 w-full',
        scrolled
          ? 'bg-white/95 backdrop-blur-xl shadow-[0_4px_24px_rgba(10,47,36,0.06)] border-b border-[#e1eee8]'
          : 'bg-white border-b border-[#e8f2ed]'
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-[74px]">
          {/* 1. BRAND IDENTITY */}
          <Link
            to="/"
            className="flex min-w-0 items-center gap-3.5 group focus:outline-none"
          >
            {/* Geometric Modern Emblem */}
            <BrandLogo className="w-20 h-21 shrink-0 transition-transform group-hover:scale-105" />

            {/* Brand Typography */}
            {companyName ? (
              <span className="min-w-0 line-clamp-2 max-w-56 text-sm font-extrabold leading-tight [overflow-wrap:anywhere] text-[#0a4738]">
                {companyName}
              </span>
            ) : <div className="flex min-w-0 flex-col">
              <div className="flex items-center gap-2">
                <span className="text-sm font-extrabold text-[#0a4738] tracking-tight group-hover:text-[#0d6b52] transition-colors leading-tight">
                  {t('brandTitle')}
                </span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#e6f7f1] text-[#0d6b52] uppercase tracking-wider">
                  {t('brandBadge')}
                </span>
              </div>
              <span className="text-[10px] font-semibold text-[#527065] tracking-wider uppercase mt-0.5">
                {t('brandSub')}
              </span>
            </div>}
          </Link>

          {/* 2. CENTER NAVIGATION LINKS */}
          <nav className="hidden xl:flex items-center gap-1 bg-[#f4faf7] p-1.5 rounded-2xl border border-[#e1eee8]">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'relative px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5 select-none',
                    isActive
                      ? 'bg-white text-[#0d6b52] shadow-xs shadow-[#0d6b52]/10 border border-[#d6e8df]'
                      : 'text-[#486358] hover:text-[#0d6b52] hover:bg-white/60'
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {item.badge && (
                      <span
                        className={cn(
                          'text-[9px] font-extrabold px-1.5 py-0.5 rounded-full transition-colors',
                          isActive
                            ? 'bg-[#e6f7f1] text-[#0d6b52]'
                            : 'bg-[#d1fae5] text-[#065f46]'
                        )}
                      >
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Fallback for medium screens (lg: 1024px - 1280px): Compact Nav */}
          <nav className="hidden lg:flex xl:hidden items-center gap-1">
            {navItems.slice(0, 6).map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors',
                    isActive
                      ? 'bg-[#e6f7f1] text-[#0d6b52]'
                      : 'text-[#486358] hover:text-[#0d6b52] hover:bg-[#f4faf7]'
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* 3. RIGHT ACTION CLUSTER */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            {/* Notifications Alert Icon */}
            <Link
              to="/notifications"
              className="relative p-2.5 rounded-xl text-[#527065] hover:text-[#0d6b52] hover:bg-[#e6f7f1] border border-transparent hover:border-[#d6e8df] transition-all shrink-0"
              title={t('notificationsTitle')}
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#00b887] ring-2 ring-white" />}
            </Link>

            <div className="h-5 w-px bg-[#e1eee8] shrink-0" />

            {/* Auth Action: User Dropdown Card OR Sign In */}
            {isAuthenticated ? (
              <div className="relative shrink-0" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-[#0a4738] bg-[#e6f7f1] hover:bg-[#d7f2e8] border border-[#cde8dc] max-w-[170px] transition-colors cursor-pointer"
                  aria-expanded={userMenuOpen}
                >
                  <User className="w-3.5 h-3.5 text-[#0d6b52] shrink-0" />
                  <span className="truncate">{user?.name || user?.email}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#516d63] shrink-0" />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white border border-[#dbebe3] shadow-[0_12px_32px_rgba(10,71,56,0.14)] p-2 z-50">
                    <div className="px-3 py-2.5 border-b border-[#edf5f1] mb-1.5">
                      <p className="text-xs font-bold text-[#0a4738] truncate">
                        {user?.name || 'Applicant'}
                      </p>
                      <p className="text-[11px] text-[#7c988e] truncate mt-0.5">
                        {user?.email}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={signOut}
                      className="flex items-center gap-2 w-full px-3 py-2 rounded-xl text-xs font-bold text-[#b42344] hover:bg-[#fff0f3] transition-colors cursor-pointer text-left"
                    >
                      <LogOut className="w-3.5 h-3.5 shrink-0" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-[#0a4738] hover:text-[#0d6b52] hover:bg-[#e6f7f1] border border-[#d6e8df] transition-all whitespace-nowrap shrink-0"
              >
                <LogIn className="w-3.5 h-3.5 text-[#0d6b52] shrink-0" />
                <span className="whitespace-nowrap">{t('signIn')}</span>
              </Link>
            )}

            {/* High-Impact Apply Action */}
            <Link
              to="/careers"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0d6b52] to-[#074533] text-white text-xs font-extrabold hover:from-[#0a5c46] hover:to-[#053225] shadow-sm shadow-[#0d6b52]/10 transition-colors whitespace-nowrap shrink-0"
            >
              <Briefcase className="w-3.5 h-3.5 text-[#34d399] shrink-0" />
              <span className="whitespace-nowrap">{t('applyNow')}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#34d399] shrink-0" />
            </Link>
          </div>

          {/* 4. MOBILE HAMBURGER BUTTON & LANG */}
          <div className="flex items-center gap-2 lg:hidden">
            {/* Mobile Language Switcher */}
            <div className="flex items-center bg-[#f4faf7] rounded-full p-0.5 border border-[#d6e8df] text-[10px]">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2 py-0.5 rounded-full font-bold transition-all ${lang === 'en'
                    ? 'bg-[#0d6b52] text-white shadow-xs'
                    : 'text-[#486358] hover:text-[#0d6b52]'
                  }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('am')}
                className={`px-2 py-0.5 rounded-full font-bold transition-all ${lang === 'am'
                    ? 'bg-[#0d6b52] text-white shadow-xs'
                    : 'text-[#486358] hover:text-[#0d6b52]'
                  }`}
              >
                አማ
              </button>
            </div>

            <Link
              to="/notifications"
              className="relative p-2 rounded-xl text-[#527065] hover:bg-[#f4faf7]"
              title={t('notificationsTitle')}
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#00b887] ring-2 ring-white" />}
            </Link>

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 rounded-xl text-[#0a4738] hover:bg-[#e6f7f1] border border-[#e1eee8] transition-colors"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* 5. MOBILE EXPANDABLE DRAWER */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#e1eee8] bg-white px-4 py-5 shadow-2xl animate-in slide-in-from-top-2 duration-200">
          <div className="space-y-1 mb-5">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'flex items-center justify-between px-4 py-3 rounded-xl text-xs font-bold transition-all',
                    isActive
                      ? 'bg-[#e6f7f1] text-[#0d6b52] font-extrabold'
                      : 'text-[#486358] hover:bg-[#f4faf7] hover:text-[#0d6b52]'
                  )
                }
              >
                <span>{item.label}</span>
                <div className="flex items-center gap-2">
                  {item.badge && (
                    <span className="text-[9px] font-extrabold px-2 py-0.5 rounded-full bg-[#0d6b52] text-white">
                      {item.badge}
                    </span>
                  )}
                  <ChevronRight className="w-4 h-4 text-[#7c988e]" />
                </div>
              </NavLink>
            ))}
          </div>

          <div className="pt-4 border-t border-[#e1eee8] grid grid-cols-2 gap-3">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={signOut}
                className="w-full py-3 rounded-xl border border-[#f0d3dc] bg-[#fff5f7] text-xs font-bold text-[#b42344] flex items-center justify-center gap-1.5"
              >
                <LogOut className="w-4 h-4" />
                <span className="truncate">{user?.name?.split(' ')[0] || 'Sign Out'} · Out</span>
              </button>
            ) : (
              <Link
                to="/login"
                className="w-full py-3 rounded-xl border border-[#d6e8df] text-xs font-bold text-[#0a4738] flex items-center justify-center gap-1.5 hover:bg-[#f4faf7]"
              >
                <LogIn className="w-4 h-4 text-[#0d6b52]" />
                <span>{t('signIn')}</span>
              </Link>
            )}

            <Link
              to="/careers"
              className="w-full py-3 rounded-xl bg-[#0d6b52] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-[#0d6b52]/20"
            >
              <span>{t('applyNow')}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

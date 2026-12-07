import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, ArrowUpRight } from 'lucide-react';
import { useLanguage } from '@/context/app/LanguageContext';
import BrandLogo from '@/components/common/BrandLogo';

export default function Footer() {
  const year = new Date().getFullYear();
  const { t } = useLanguage();

  const quickLinks = [
    { labelKey: 'home', to: '/' },
    { labelKey: 'about', to: '/about' },
    { labelKey: 'departments', to: '/departments' },
    { labelKey: 'services', to: '/services' },
    { labelKey: 'careers', to: '/careers' },
    { labelKey: 'news', to: '/news' },
    { labelKey: 'documents', to: '/documents' },
    { labelKey: 'contact', to: '/contact' },
  ];

  const publicServices = [
    { labelKey: 'footerInnovation', to: '/services' },
    { labelKey: 'footerTechTraining', to: '/services' },
    { labelKey: 'footerResearch', to: '/services' },
    { labelKey: 'footerPublicInfo', to: '/services' },
    { labelKey: 'footerDigital', to: '/services' },
    { labelKey: 'footerSubmitJob', to: '/careers' },
  ];

  const contactInfo = [
    {
      icon: MapPin,
      labelKey: 'footerHossana',
      sublabelKey: 'footerRegion',
    },
    {
      icon: Phone,
      label: '+251 46 555 1234',
      sublabel: 'Mon – Fri, 8:30 AM – 5:30 PM',
    },
    {
      icon: Mail,
      label: 'info@hadiyast.gov.et',
      sublabelKey: 'footerCommDesk',
    },
    {
      icon: Clock,
      labelKey: 'footerWorkHours',
      sublabelKey: 'footerWorkHoursDetail',
    },
  ];

  return (
    <footer className="bg-[#0c5944] text-white border-t border-[#34d399]/20">
      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">
          {/* Brand Column */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link to="/" className="flex items-center gap-3 mb-4">
              <BrandLogo className="w-10 h-10 shrink-0" />
              <div>
                <p className="text-sm font-bold text-white leading-tight tracking-tight">
                  HADIYA ZONE
                </p>
                <p className="text-[10px] font-bold text-[#34d399] uppercase tracking-widest">
                  Science &amp; Technology Office
                </p>
              </div>
            </Link>
            <p className="text-xs text-[#d1fae5]/90 leading-relaxed mb-6 max-w-xs">
              {t('footerDesc')}
            </p>
            <div className="text-[11px] text-[#a7f3d0]/85">
              {t('footerOfficial')}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-[#34d399] mb-4">
            {t('footerPortalDirectory')}
          </h4>
            <ul className="space-y-2.5">
              {quickLinks.map((link) => (
                <li key={link.to + link.labelKey}>
                  <Link
                    to={link.to}
                    className="text-xs text-[#d1fae5] hover:text-white transition-colors"
                  >
                    {t(link.labelKey)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Public Services */}
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-[#34d399] mb-4">
            {t('footerPublicServices')}
          </h4>
            <ul className="space-y-2.5">
              {publicServices.map((service, index) => (
                <li key={index}>
                  <Link
                    to={service.to}
                    className="text-xs text-[#d1fae5] hover:text-white transition-colors flex items-center gap-1 group"
                  >
                    <span>{t(service.labelKey)}</span>
                    <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-[#34d399] mb-4">
              {t('footerZonalHQ')}
            </h4>
            <ul className="space-y-3.5">
              {contactInfo.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <li key={idx} className="flex items-start gap-2.5">
                    <Icon className="w-4 h-4 text-[#00b887] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-medium text-white">
                        {item.labelKey ? t(item.labelKey) : item.label}
                      </p>
                      <p className="text-[11px] text-[#a7f3d0]/80">
                        {item.sublabelKey ? t(item.sublabelKey) : item.sublabel}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10 bg-[#094736]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#a7f3d0]/60">
          <p>© {year} {t('footerCopyright')}</p>
          <div className="flex items-center gap-5">
            <Link to="/about" className="hover:text-white transition-colors">
              {t('footerAccessibility')}
            </Link>
            <span>•</span>
            <Link to="/about" className="hover:text-white transition-colors">
              {t('footerPrivacy')}
            </Link>
            <span>•</span>
            <Link to="/about" className="hover:text-white transition-colors">
              {t('footerTerms')}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

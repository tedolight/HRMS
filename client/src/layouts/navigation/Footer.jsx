import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, ArrowUpRight } from 'lucide-react';
import { useLanguage } from '@/context/app/LanguageContext';
import { usePublicProfile } from '@/context/app/PublicProfileContext';
import BrandLogo from '@/components/common/BrandLogo';

const footerLink = 'underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white';

export default function Footer() {
  const year = new Date().getFullYear();
  const { t } = useLanguage();
  const { companyName, officeAddress, publicEmail, publicHelpline, emailHref, helplineHref } = usePublicProfile();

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
      label: officeAddress,
    },
    {
      icon: Phone,
      label: publicHelpline,
      href: helplineHref,
    },
    {
      icon: Mail,
      label: publicEmail,
      href: emailHref,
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
            <Link to="/" className="flex items-center gap-3 mb-4 -mt-3">
              <BrandLogo transparentBg className="w-20 h-21 shrink-0" />
              <p className="min-w-0 text-sm font-bold text-white leading-tight tracking-tight [overflow-wrap:anywhere]">
                {companyName || t('topBarDept')}
              </p>
            </Link>
            <p className="text-xs leading-relaxed mb-6 max-w-xs">
              {t('footerDesc')}
            </p>
            <div className="text-xs text-[#e2e8f0]">
              {t('footerOfficial')}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider mb-4">
            {t('footerPortalDirectory')}
          </h4>
            <ul className="space-y-2.5">
              {quickLinks.map((link) => (
                <li key={link.to + link.labelKey}>
                  <Link
                    to={link.to}
                    className={`text-xs ${footerLink}`}
                  >
                    {t(link.labelKey)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Public Services */}
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider mb-4">
            {t('footerPublicServices')}
          </h4>
            <ul className="space-y-2.5">
              {publicServices.map((service, index) => (
                <li key={index}>
                  <Link
                    to={service.to}
                    className={`text-xs flex items-center gap-1 group ${footerLink}`}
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
            <h4 className="text-xs font-black uppercase tracking-wider mb-4">
              {t('footerZonalHQ')}
            </h4>
            <ul className="space-y-3.5">
              {contactInfo.filter((item) => item.label || item.labelKey).map((item) => {
                const Icon = item.icon;
                const label = item.labelKey ? t(item.labelKey) : item.label;
                return (
                  <li key={item.href || item.labelKey || 'office'} className="flex items-start gap-2.5">
                    <Icon className="w-4 h-4 text-white shrink-0 mt-0.5" />
                    <div className="min-w-0 whitespace-pre-line [overflow-wrap:anywhere]">
                      {item.href ? (
                        <a href={item.href} className={`text-xs font-medium ${footerLink}`}>{label}</a>
                      ) : <p className="text-xs font-medium text-white">{label}</p>}
                      {item.sublabelKey && <p className="text-xs text-[#e2e8f0]">{t(item.sublabelKey)}</p>}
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white">
          <p className="min-w-0 [overflow-wrap:anywhere]">© {year} {companyName ? `${companyName}. ${t('footerRightsReserved')}` : t('footerCopyright')}</p>
          <div className="flex items-center gap-5">
            <Link to="/about" className={footerLink}>
              {t('footerAccessibility')}
            </Link>
            <span>•</span>
            <Link to="/about" className={footerLink}>
              {t('footerPrivacy')}
            </Link>
            <span>•</span>
            <Link to="/about" className={footerLink}>
              {t('footerTerms')}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

import { Phone, Mail } from 'lucide-react';
import { useLanguage } from '@/context/app/LanguageContext';
import { usePublicProfile } from '@/context/app/PublicProfileContext';

export default function TopBar() {
  const { lang, setLang, t } = useLanguage();
  const { companyName, publicEmail, publicHelpline, emailHref, helplineHref } = usePublicProfile();
  return (
    <div className="hidden md:block bg-[#0c5944] text-white text-[11px] border-b border-[#34d399]/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between min-h-9 gap-x-5 gap-y-1 py-1.5">
          {/* Left: Official Zonal Crest / Tag */}
          <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 [overflow-wrap:anywhere]">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#094736] border border-white/45 text-[10px] font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-white" />
              {t('topBarOfficial')}
            </div>
            <span className="text-white font-medium">
              {companyName || t('topBarDept')}
            </span>
            <span aria-hidden="true">•</span>
            <span>{t('topBarRegion')}</span>
          </div>

          {/* Right: Hotline, Email & Language Switcher */}
          <div className="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-1">
            {(publicEmail || publicHelpline) && (
              <div className="hidden min-w-0 flex-wrap items-center gap-x-4 gap-y-1 lg:flex [overflow-wrap:anywhere]">
                {publicEmail && (
                  <a href={emailHref} className="flex min-w-0 items-center gap-1.5 underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-white">
                    <Mail className="w-3 h-3 shrink-0" />
                    <span className="min-w-0">{publicEmail}</span>
                  </a>
                )}
                {publicHelpline && (
                  <a href={helplineHref} className="flex items-center gap-1.5 underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-white">
                    <Phone className="w-3 h-3 shrink-0" />
                    <span>{t('topBarHelpline')} {publicHelpline}</span>
                  </a>
                )}
              </div>
            )}

            {/* Language Segmented Toggle */}
            <div className="flex items-center bg-[#094736] rounded-full p-0.5 border border-white/50 text-[10px]">
              <button
                type="button"
                onClick={() => setLang('en')}
                aria-pressed={lang === 'en'}
                className={`px-2.5 py-0.5 rounded-full font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  lang === 'en'
                    ? 'bg-white text-[#094736] shadow-xs'
                    : 'text-white hover:bg-white/15'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('am')}
                aria-pressed={lang === 'am'}
                className={`px-2.5 py-0.5 rounded-full font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  lang === 'am'
                    ? 'bg-white text-[#094736] shadow-xs'
                    : 'text-white hover:bg-white/15'
                }`}
              >
                አማ
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { Link } from 'react-router-dom';
import { Phone, Mail, Sparkles } from 'lucide-react';
import { useLanguage } from '@/context/app/LanguageContext';

export default function TopBar() {
  const { lang, setLang, t } = useLanguage();
  return (
    <div className="hidden md:block bg-[#0c5944] text-[#d1fae5] text-[11px] border-b border-[#34d399]/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-9">
          {/* Left: Official Zonal Crest / Tag */}
          <div className="flex items-center gap-3">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#094736]/70 border border-[#34d399]/40 text-[10px] font-semibold text-[#d1fae5]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#34d399] animate-pulse" />
              {t('topBarOfficial')}
            </div>
            <span className="text-white font-medium">
              {t('topBarDept')}
            </span>
            <span className="text-white/40">•</span>
            <span className="text-[#d1fae5]/90">{t('topBarRegion')}</span>
          </div>

          {/* Right: Hotline, Email & Language Switcher */}
          <div className="flex items-center gap-5">
            <div className="hidden lg:flex items-center gap-4 text-[#d1fae5]/90">
              <a
                href="mailto:contact@hadiyast.gov.et"
                className="flex items-center gap-1.5 hover:text-white transition-colors"
              >
                <Mail className="w-3 h-3 text-[#34d399]" />
                <span>contact@hadiyast.gov.et</span>
              </a>
              <span className="text-white/30">|</span>
              <a
                href="tel:+251465551234"
                className="flex items-center gap-1.5 hover:text-white transition-colors"
              >
                <Phone className="w-3 h-3 text-[#34d399]" />
                <span>{t('topBarHelpline')}</span>
              </a>
            </div>

            {/* Language Segmented Toggle */}
            <div className="flex items-center bg-[#094736] rounded-full p-0.5 border border-[#34d399]/40 text-[10px]">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2.5 py-0.5 rounded-full font-bold transition-all ${
                  lang === 'en'
                    ? 'bg-[#34d399] text-[#094736] shadow-xs'
                    : 'text-[#d1fae5]/80 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('am')}
                className={`px-2.5 py-0.5 rounded-full font-bold transition-all ${
                  lang === 'am'
                    ? 'bg-[#34d399] text-[#094736] shadow-xs'
                    : 'text-[#d1fae5]/80 hover:text-white'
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

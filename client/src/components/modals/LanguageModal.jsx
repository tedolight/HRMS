import { X, Globe, Check } from 'lucide-react';
import { useLanguage } from '@/context/app/LanguageContext';

export default function LanguageModal({ isOpen, onClose, currentLang, onSelectLang }) {
  const { t } = useLanguage();
  if (!isOpen) return null;

  const languages = [
    { code: 'en', label: 'English', native: 'English', region: 'Standard International', available: true },
    { code: 'am', label: 'Amharic', native: 'አማርኛ', region: 'የኢትዮጵያ ፌዴራላዊ ቋንቋ', available: true },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#092f24]/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative border border-[#dbebe3]">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-[#7c988e] hover:text-[#0a4738] hover:bg-[#f4faf7] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="w-12 h-12 rounded-2xl bg-[#e6f7f1] text-[#0d6b52] flex items-center justify-center mb-4">
          <Globe className="w-6 h-6" />
        </div>

        <h3 className="text-xl font-black text-[#0a4738] mb-1">
          {t('selectLanguage')}
        </h3>
        <p className="text-xs text-[#516d63] mb-6">
          Choose your preferred display language for public information and service guidelines.
        </p>

        <div className="space-y-3 mb-6">
          {languages.map((item) => {
            const isSelected = (currentLang || 'en').toLowerCase() === item.code;
            return (
              <button
                key={item.code}
                onClick={() => {
                  onSelectLang(item.code);
                  onClose();
                }}
                className={`w-full p-4 rounded-2xl border text-left flex items-center justify-between transition-all ${
                  isSelected
                    ? 'border-[#00b887] bg-[#e6f7f1]/50 ring-2 ring-[#00b887]/20'
                    : 'border-[#dbebe3] hover:bg-[#f4faf7]'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[#092f24]">{item.label}</span>
                    <span className="text-xs font-semibold text-[#0d6b52]">({item.native})</span>
                  </div>
                  <span className="text-[11px] text-[#7c988e] block mt-0.5">{item.region}</span>
                </div>
                {isSelected && (
                  <div className="w-6 h-6 rounded-full bg-[#0d6b52] text-white flex items-center justify-center">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <div className="p-3.5 rounded-xl bg-[#f4faf7] border border-[#dbebe3] text-[11px] text-[#516d63] text-center">
          Note: Full Amharic documents and localized translations are updated by the zonal communications team.
        </div>
      </div>
    </div>
  );
}

